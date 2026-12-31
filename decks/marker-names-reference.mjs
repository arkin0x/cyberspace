// Reference implementation of DECK-0010 §8.19.12, public name records (`kind 33346`) for the Region
// Marker's Lattice (h20), Nexus (h24) and Sector (h30) tiers: the name lookup, the seed, the name proof
// (the residue openings of CYBERSPACE_V2.md §5.9 to §5.11 under the NAME domains), the record's checks,
// which name a viewer sees (the Stack of DECK-0009 §7 without the home, verified in order), and the sign
// (the placed Marker of a public tier, a sealed entry in the Grid's bag).
//
// The residue machinery is written once, generic over its four domains and its 32-byte context: under
// the hop domains, with previous_event_id as the context, it is the hop proof of §5.9 to §5.11, and
// marker-names-vectors.mjs checks it against hop-residue-vectors.json before it writes any name vector.
// The prover reduces the exact axis roots with a product tree and a remainder tree, combining them in
// residue space modulo the product of all the primes, and never builds region_n.
//
// JavaScript with no dependencies beyond node:crypto and this directory's other reference files. Like
// the other reference code in this repository it is not normative: where it disagrees with
// DECK-0010-blueprints.md or CYBERSPACE_V2.md, the text is right and this file is a bug.

import { createHash } from 'node:crypto'
import { xyzToCoord, coordToXyz } from './gravity-well-reference.mjs'
import { subtreeCantor } from './blueprints-reference.mjs'
import * as M from './marker-reference.mjs'

export { xyzToCoord, coordToXyz, subtreeCantor }

// ---------- constants ----------

export const RECORD_KIND = 33346                 // the public name record, addressable
export const ENTRY_KIND = M.ENTRY_KIND           // 3346: the Marker entry, and the sign of a public tier
export const PUBLIC_TIERS = ['20', '24', '30']
export const TIER_NAMES = { 20: 'Lattice', 24: 'Nexus', 30: 'Sector' }   // arkinox, 2026-12-30
export const SIGN_ROOM_HEIGHT = 12               // a sign stands in its owner's bag of the Grid
// Paid failures (records that pass the form and the price, then fail a residue or a path) a reader
// tries in one region before it stops: each costs it about one sample, and its author the whole price.
export const MAX_FAILED = { 20: 4096, 24: 256, 30: 64 }
export const STRANGER_LIMIT = 256                // strangers' records that pass the price a reader holds for one region
export const PAGE_LIMIT = 256                    // the limit of one page of strangers' records
export const FETCH_BUDGET = 1024                 // strangers' records a reader downloads for one region, at most
export const MAX_SIGNS = 64                      // signs a reader checks in one Grid, for each tier
export const ALT_MAX_BYTES = 280
export const CLOCK_SLACK = 300                   // a record at most 300 s ahead of the reader's clock
export const FACE_REACH = 64                     // gibsons from a face within which the far side is asked for

const enc = new TextEncoder()
const domainSet = (word) => ({
  prime: enc.encode(`CYBERSPACE_${word}_RESIDUE_PRIME_V1`),
  leaf: enc.encode(`CYBERSPACE_${word}_RESIDUE_LEAF_V1`),
  grind: enc.encode(`CYBERSPACE_${word}_RESIDUE_GRIND_V1`),
  sample: enc.encode(`CYBERSPACE_${word}_RESIDUE_SAMPLE_V1`),
})
export const HOP_DOMAINS = domainSet('HOP')      // CYBERSPACE_V2.md §5.9: 31, 30, 31 and 32 bytes
export const NAME_DOMAINS = domainSet('NAME')    // this section: 32, 31, 32 and 33 bytes
export const NAME_LOOKUP_DOMAIN = enc.encode('CYBERSPACE_NAME_LOOKUP_V1')   // 25 bytes
export const NAME_SEED_DOMAIN = enc.encode('CYBERSPACE_NAME_SEED_V1')       // 23 bytes

export const SAMPLES = 16                        // residues a verifier recomputes
export const RESIDUE_BLOCK = 8                   // residues per Merkle leaf
export const PRIME_BITS = 61
export const WIDTH_DIVISOR = 4
export const GRIND_HEIGHT = 12
export const REROLL_BUDGET = [0, 0, 0, 0, 0, 0, 1, 2, 4, 7, 14, 30, 65, 149, 355, 782, 1753, 4016,
  8959, 20028, 44826, 99974, 223681].map(BigInt)                         // heights 0 to 22
export const SMALL_ODD_PRIMES = [3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71,
  73, 79, 83, 89, 97]
export const PAD_LEAF = new Uint8Array(32)
const AXIS_BITS = 85n
const AXIS_MASK = (1n << AXIS_BITS) - 1n
const TERRAIN_DOMAIN_V2 = enc.encode('CYBERSPACE_TERRAIN_K_V2')
const TERRAIN_CELL_BITS = [3, 7, 9, 11]

// ---------- bytes ----------

export const sha256 = (...parts) => { const h = createHash('sha256'); for (const p of parts) h.update(p); return new Uint8Array(h.digest()) }
export const hex = (b) => Buffer.from(b).toString('hex')
export const unhex = (s) => new Uint8Array(Buffer.from(s, 'hex'))
export const be32 = (n) => { const b = new Uint8Array(4); new DataView(b.buffer).setUint32(0, Number(n)); return b }
export const be64 = (n) => { const b = new Uint8Array(8); new DataView(b.buffer).setBigUint64(0, BigInt(n)); return b }
export const bytesToBig = (b) => (b.length ? BigInt('0x' + hex(b)) : 0n)
export const big32 = (n) => unhex(n.toString(16).padStart(64, '0'))
const LOWER_HEX = /^[0-9a-f]*$/

// ---------- Cantor modulo p (CYBERSPACE_V2.md §5.9) ----------

// pi(a, b) mod p for odd p and a, b already below p: halving is a multiplication by (p + 1) / 2.
export function pairMod(a, b, p, inv2 = (p + 1n) >> 1n) {
  let s = a + b; if (s >= p) s -= p
  let t = (s * (s + 1n)) % p
  t = (t * inv2) % p
  t += b; if (t >= p) t -= p
  return t
}

// compute_subtree_cantor(base, h) mod p, by the same tree carried modulo p.
export function residueTree(base, h, p) {
  const inv2 = (p + 1n) >> 1n
  const vals = [], levels = []
  let leaf = base % p
  const n = 1 << h
  for (let i = 0; i < n; i++) {
    let cur = leaf, level = 0
    while (levels.length && levels[levels.length - 1] === level) {
      levels.pop(); cur = pairMod(vals.pop(), cur, p, inv2); level++
    }
    vals.push(cur); levels.push(level)
    leaf += 1n; if (leaf === p) leaf = 0n
  }
  return vals[0]
}

// The same value by Babbage's method of differences at level k (hop-residue-reference.py's engine).
export function residueEngine(base, h, p, k = Math.max(0, Math.min(h, Math.floor((h - 2) / 2)))) {
  const inv2 = (p + 1n) >> 1n
  const d = 1 << k, nodes = 1 << (h - k)
  const n0 = Math.min(nodes, d + 1)
  const D = new Array(d + 1).fill(0n)
  for (let j = 0; j < n0; j++) D[j] = residueTree(base + (BigInt(j) << BigInt(k)), k, p)
  for (let i = 1; i < n0; i++) for (let j = n0 - 1; j >= i; j--) { let v = D[j] - D[j - 1]; if (v < 0n) v += p; D[j] = v }
  const vals = [], levels = []
  for (let c = 0; c < nodes; c++) {
    let cur = D[0], level = 0
    while (levels.length && levels[levels.length - 1] === level) {
      levels.pop(); cur = pairMod(vals.pop(), cur, p, inv2); level++
    }
    vals.push(cur); levels.push(level)
    for (let i = 0; i < d; i++) { let v = D[i] + D[i + 1]; if (v >= p) v -= p; D[i] = v }
  }
  return vals[0]
}

// The value a left fold of pi over the roots gives, modulo p: region_n = pi(pi(cx, cy), cz) for a
// name, hop_n = pi(pi(pi(cx, cy), cz), ct) for a hop. roots: [{ base, h }].
export function foldResidue(roots, p) {
  const inv2 = (p + 1n) >> 1n
  let acc = null
  for (const r of roots) {
    const v = residueEngine(r.base, r.h, p)
    acc = acc === null ? v : pairMod(acc, v, p, inv2)
  }
  return acc
}

// ---------- the primes (§5.9), from the context and j alone ----------

function sprp2(n) {
  let d = n - 1n, r = 0
  while ((d & 1n) === 0n) { d >>= 1n; r++ }
  let x = 1n
  for (let i = BigInt(d.toString(2).length) - 1n; i >= 0n; i--) {
    x = (x * x) % n
    if ((d >> i) & 1n) { x <<= 1n; if (x >= n) x -= n }
  }
  if (x === 1n || x === n - 1n) return true
  for (let i = 1; i < r; i++) { x = (x * x) % n; if (x === n - 1n) return true }
  return false
}

export function primeAt(domains, ctx, j) {
  const digest = sha256(domains.prime, ctx, be64(j))
  const x = new DataView(digest.buffer, digest.byteOffset).getBigUint64(0) >> 4n
  let n = ((1n << BigInt(PRIME_BITS)) + x) | 1n
  const rs = SMALL_ODD_PRIMES.map((q) => Number(n % BigInt(q)))
  for (;;) {
    let small = false
    for (let i = 0; i < rs.length; i++) if (rs[i] === 0) { small = true; break }
    if (!small && sprp2(n)) return n
    n += 2n
    for (let i = 0; i < rs.length; i++) { const q = SMALL_ODD_PRIMES[i]; rs[i] += 2; if (rs[i] >= q) rs[i] -= q }
  }
}
export const primesOf = (domains, ctx, m) => { const ps = new Array(m); for (let j = 0; j < m; j++) ps[j] = primeAt(domains, ctx, j); return ps }

// ---------- sizes and the price (§5.9, §5.10) ----------

export function residueCount(hMax) {
  const raw = ((AXIS_BITS << BigInt(hMax)) + BigInt(WIDTH_DIVISOR * PRIME_BITS) - 1n) / BigInt(WIDTH_DIVISOR * PRIME_BITS)
  const m = Number((raw + BigInt(RESIDUE_BLOCK) - 1n) / BigInt(RESIDUE_BLOCK)) * RESIDUE_BLOCK
  return Math.max(RESIDUE_BLOCK, m)
}
export function merkleDepth(m) { const blocks = m / RESIDUE_BLOCK; let d = 0; while (2 ** d < blocks) d++; return d }
export function rerollBudget(h) {
  if (h < REROLL_BUDGET.length) return REROLL_BUDGET[h]
  const n = BigInt(h - (REROLL_BUDGET.length - 1))
  return (REROLL_BUDGET[REROLL_BUDGET.length - 1] * 9n ** n) / 4n ** n
}
export const price = (heights) => { const a = heights.reduce((s, h) => s + rerollBudget(h), 0n); return a < 1n ? 1n : a }
export const openingWidth = (depth) => 16 * RESIDUE_BLOCK + 64 * depth
export const mpLength = (depth) => SAMPLES * openingWidth(depth)

// ---------- the seal (§5.10) ----------

export const leafHash = (domains, ctx, block, residues) =>
  sha256(domains.leaf, ctx, be64(block), ...residues.map(be64))

export function commit(domains, ctx, residues) {
  const B = RESIDUE_BLOCK
  let level = []
  for (let b = 0; b < residues.length / B; b++) level.push(leafHash(domains, ctx, b, residues.slice(b * B, (b + 1) * B)))
  const depth = merkleDepth(residues.length)
  while (level.length < (1 << depth)) level.push(PAD_LEAF)
  const levels = [level]
  while (level.length > 1) {
    const next = []
    for (let i = 0; i < level.length; i += 2) next.push(sha256(level[i], level[i + 1]))
    level = next; levels.push(level)
  }
  return { seal: levels[levels.length - 1][0], levels }
}
export function openBlock(levels, residues, block) {
  const path = []; let i = block
  for (const level of levels.slice(0, -1)) { path.push(level[i ^ 1]); i >>= 1 }
  return { block: residues.slice(block * RESIDUE_BLOCK, (block + 1) * RESIDUE_BLOCK), path }
}
export function verifyPath(leaf, position, siblings, root) {
  let cur = leaf, i = position
  for (const sib of siblings) { cur = i % 2 === 0 ? sha256(cur, sib) : sha256(sib, cur); i = Math.floor(i / 2) }
  return hex(cur) === hex(root)
}

// ---------- the re-roll price and the draw (§5.10) ----------

export function attemptDetail(domains, ctx, seal, nonce, p0 = primeAt(domains, ctx, 0)) {
  const seed = sha256(domains.grind, ctx, seal, be64(nonce))
  const gBase = ((bytesToBig(seed) & AXIS_MASK) >> BigInt(GRIND_HEIGHT)) << BigInt(GRIND_HEIGHT)
  const rg = residueEngine(gBase, GRIND_HEIGHT, p0)
  return { seed, gBase, rg, G: sha256(domains.grind, seed, be64(rg)) }
}
export const attempt = (domains, ctx, seal, nonce, p0) => attemptDetail(domains, ctx, seal, nonce, p0).G
export const meetsPrice = (G, A) => bytesToBig(G) * A < (1n << 256n)
export function findNonce(domains, ctx, seal, A, start = 0n) {
  const p0 = primeAt(domains, ctx, 0)
  for (let nonce = BigInt(start); ; nonce++) {
    const G = attempt(domains, ctx, seal, nonce, p0)
    if (meetsPrice(G, A)) return { nonce, G }
  }
}
export const sampleIndices = (domains, G, m) =>
  Array.from({ length: SAMPLES }, (_, i) => Number(bytesToBig(sha256(domains.sample, G, be32(i))) % BigInt(m)))

// ---------- tags (§8.4 for hops; §8.19.12 for names) ----------

export function encodeTags(seal, nonce, openings) {
  const mp = openings.map(({ block, path }) => block.map((r) => hex(be64(r))).join('') + path.map(hex).join('')).join('')
  return { proof: hex(seal), mn: hex(be64(nonce)), mp }
}
export function decodeTags(tags, depth) {
  const { proof, mn, mp } = tags
  const ok = (s, n) => typeof s === 'string' && s.length === n && LOWER_HEX.test(s)
  if (!ok(proof, 64) || !ok(mn, 16) || !ok(mp, mpLength(depth))) return null
  const w = openingWidth(depth)
  const openings = []
  for (let k = 0; k < SAMPLES; k++) {
    const o = mp.slice(k * w, (k + 1) * w)
    const block = Array.from({ length: RESIDUE_BLOCK }, (_, i) => BigInt('0x' + o.slice(16 * i, 16 * (i + 1))))
    const off = 16 * RESIDUE_BLOCK
    const path = Array.from({ length: depth }, (_, d) => unhex(o.slice(off + 64 * d, off + 64 * (d + 1))))
    openings.push({ block, path })
  }
  return { seal: unhex(proof), nonce: BigInt('0x' + mn), openings }
}

// ---------- the prover: exact roots, a product tree and a remainder tree ----------

export function productTree(primes) {
  const levels = [primes]
  let cur = primes
  while (cur.length > 1) {
    const next = new Array(Math.ceil(cur.length / 2))
    for (let i = 0; i < cur.length; i += 2) next[i >> 1] = i + 1 < cur.length ? cur[i] * cur[i + 1] : cur[i]
    levels.push(next); cur = next
  }
  return levels
}
// X mod every prime, given X mod the top of the tree.
export function remainderTree(levels, xModTop) {
  let rems = [xModTop]
  for (let L = levels.length - 2; L >= 0; L--) {
    const lv = levels[L], next = new Array(lv.length)
    for (let i = 0; i < lv.length; i++) { const r = rems[i >> 1]; next[i] = r < lv[i] ? r : r % lv[i] }
    rems = next
  }
  return rems
}
// Every residue of the fold of pi over the exact roots, modulo each prime. The roots are reduced
// modulo Q, the product of all the primes, and combined there with pi_Q, so region_n (or hop_n) is never
// built; then one remainder tree gives each residue.
export function foldResidues(exactRoots, primes) {
  const levels = productTree(primes)
  const Q = levels[levels.length - 1][0]
  let acc = null
  for (const root of exactRoots) {
    const v = root % Q
    acc = acc === null ? v : pairMod(acc, v, Q)
  }
  return remainderTree(levels, acc)
}

// The honest prover: roots is [{ base, h }], heights the heights the price sums. Returns every value a
// prover computes on the way to its tags. exactRoots MAY be given, to avoid building them twice.
export function prove(domains, ctx, roots, heights, { exactRoots = null, residues = null, primes = null, nonceStart = 0n, log = null } = {}) {
  const hMax = Math.max(...heights)
  const m = residueCount(hMax), depth = merkleDepth(m), A = price(heights)
  const t0 = Date.now()
  primes = primes ?? primesOf(domains, ctx, m)
  log?.(`primes ${m} in ${Date.now() - t0} ms`)
  if (!residues) {
    const t1 = Date.now()
    const ex = exactRoots ?? roots.map((r) => subtreeCantor(r.base, r.h))
    log?.(`roots in ${Date.now() - t1} ms`)
    const t2 = Date.now()
    residues = foldResidues(ex, primes)
    log?.(`residues in ${Date.now() - t2} ms`)
  }
  const { seal, levels } = commit(domains, ctx, residues)
  const t3 = Date.now()
  const { nonce, G } = findNonce(domains, ctx, seal, A, nonceStart)
  log?.(`nonce ${nonce} in ${Date.now() - t3} ms`)
  const indices = sampleIndices(domains, G, m)
  const openings = indices.map((i) => openBlock(levels, residues, Math.floor(i / RESIDUE_BLOCK)))
  return { m, depth, A, primes, residues, seal, levels, nonce, G, indices, openings, tags: encodeTags(seal, nonce, openings) }
}

// Level 1 (CYBERSPACE_V2.md §5.11): the tags' form, the price, then for each sample in ascending i its
// residue and its path. Returns { ok, failure }, failure naming the first step that fails.
export function verify(domains, ctx, roots, heights, tags) {
  const hMax = Math.max(...heights)
  const m = residueCount(hMax), depth = merkleDepth(m), A = price(heights)
  const decoded = decodeTags(tags, depth)
  if (!decoded) return { ok: false, failure: { step: 'form' } }
  const { seal, nonce, openings } = decoded
  const G = attempt(domains, ctx, seal, nonce)
  if (!meetsPrice(G, A)) return { ok: false, failure: { step: 'price' } }
  const indices = sampleIndices(domains, G, m)
  for (let i = 0; i < SAMPLES; i++) {
    const idx = indices[i], { block, path } = openings[i]
    const p = primeAt(domains, ctx, idx)
    if (block[idx % RESIDUE_BLOCK] !== foldResidue(roots, p)) return { ok: false, failure: { step: 'residue', sample: i } }
    const b = Math.floor(idx / RESIDUE_BLOCK)
    if (!verifyPath(leafHash(domains, ctx, b, block), b, path, seal)) return { ok: false, failure: { step: 'path', sample: i } }
  }
  return { ok: true, failure: null }
}

// Level 1's form and price alone (steps 1 to 3): one attempt, microseconds. A relay checks this much, and
// a reader checks it before a record may take a place among the strangers' records it holds.
export function checkPrice(domains, ctx, heights, tags) {
  const m = residueCount(Math.max(...heights)), depth = merkleDepth(m)
  const decoded = decodeTags(tags, depth)
  if (!decoded) return { ok: false, failure: { step: 'form' } }
  return meetsPrice(attempt(domains, ctx, decoded.seal, decoded.nonce), price(heights)) ? { ok: true, failure: null } : { ok: false, failure: { step: 'price' } }
}

// Level 2: Level 1, then every residue recomputed and the seal rebuilt.
export function audit(domains, ctx, roots, heights, tags) {
  const v = verify(domains, ctx, roots, heights, tags)
  if (!v.ok) return v
  const m = residueCount(Math.max(...heights))
  const residues = foldResidues(roots.map((r) => subtreeCantor(r.base, r.h)), primesOf(domains, ctx, m))
  return hex(commit(domains, ctx, residues).seal) === tags.proof ? v : { ok: false, failure: { step: 'seal' } }
}

// ---------- the hop, for checking this machinery against hop-residue-vectors.json ----------

const bitLength = (v) => (v === 0n ? 0 : v.toString(2).length)
export function terrainK(x, y, z, plane) {
  let word = 0
  for (const bits of TERRAIN_CELL_BITS) {
    const B = BigInt(bits)
    const cell = xyzToCoord((x >> B) << B, (y >> B) << B, (z >> B) << B, plane)
    const digest = sha256(TERRAIN_DOMAIN_V2, Uint8Array.of(bits), unhex(cell))
    word = (word << 4) | (digest[0] & 0x0f)
  }
  let k = 0; while (word) { k += word & 1; word >>= 1 }
  return k
}
export function hopGeometry(prevHex, cHex, CHex) {
  const a = coordToXyz(cHex), b = coordToXyz(CHex)
  const roots = ['x', 'y', 'z'].map((ax) => { const h = bitLength(a[ax] ^ b[ax]); return { base: (a[ax] >> BigInt(h)) << BigInt(h), h } })
  const K = terrainK(b.x, b.y, b.z, b.plane)
  const tBase = ((bytesToBig(unhex(prevHex)) & AXIS_MASK) >> BigInt(K)) << BigInt(K)
  const heights = [...roots.map((r) => r.h), K]
  return { roots: [...roots, { base: tBase, h: K }], heights, K, tBase }
}

// ---------- names: the region, the lookup and the seed ----------

export const isPublicTier = (t) => PUBLIC_TIERS.includes(String(t))

// The region of a public tier that holds a gibson, and its base as a coordinate with plane bit 0, which
// the region and its twin share.
export function tierRegion(at, tier) {
  const H = BigInt(tier)
  const x = (at.x >> H) << H, y = (at.y >> H) << H, z = (at.z >> H) << H
  return { tier: Number(tier), x, y, z, base: xyzToCoord(x, y, z, 0) }
}
// d = SHA256(CYBERSPACE_NAME_LOOKUP_V1 || u8(tier) || base as 32 bytes), lowercase hex.
export const nameLookup = (tier, baseHex) => hex(sha256(NAME_LOOKUP_DOMAIN, Uint8Array.of(Number(tier)), unhex(baseHex)))
// seed = SHA256(CYBERSPACE_NAME_SEED_V1 || pubkey (32 bytes) || u8(tier) || base (32 bytes) || title as UTF-8).
export const nameSeed = (pubkey, tier, baseHex, title) =>
  sha256(NAME_SEED_DOMAIN, unhex(pubkey), Uint8Array.of(Number(tier)), unhex(baseHex), enc.encode(title))
// What a verifier derives from the record's tier and base: the three roots, the heights the price sums,
// m, depth and A.
export function nameGeometry(tier, baseHex) {
  const h = Number(tier), b = coordToXyz(baseHex)
  const roots = [{ base: b.x, h }, { base: b.y, h }, { base: b.z, h }]
  const heights = [h, h, h]
  const m = residueCount(h)
  return { roots, heights, m, depth: merkleDepth(m), A: price(heights) }
}
// The lookups where a viewer stands: one per public tier, and the far side of every face of those
// regions within FACE_REACH gibsons (§8.19.12.2). At either end of an axis there is no region beyond, so
// no far side: nothing wraps. at: { x, y, z } bigint.
export function nameLookupsAt(at) {
  const here = PUBLIC_TIERS.map((t) => { const r = tierRegion(at, t); return { tier: t, name: TIER_NAMES[t], base: r.base, d: nameLookup(t, r.base) } })
  const far = []
  for (const t of PUBLIC_TIERS) {
    const H = BigInt(t), side = 1n << H, r = tierRegion(at, t)
    for (const ax of ['x', 'y', 'z']) {
      const off = at[ax] - r[ax]
      const step = off < BigInt(FACE_REACH) ? -side : off >= side - BigInt(FACE_REACH) ? side : 0n
      if (step === 0n) continue
      const n = { x: r.x, y: r.y, z: r.z }; n[ax] = n[ax] + step
      if (n[ax] < 0n || n[ax] > AXIS_MASK) continue
      const base = xyzToCoord(n.x, n.y, n.z, 0)
      far.push({ tier: t, axis: ax, toward: step > 0n ? '+' : '-', base, d: nameLookup(t, base) })
    }
  }
  return { here, far, query: { kinds: [RECORD_KIND], '#d': [...here.map((r) => r.d), ...far.map((r) => r.d)] } }
}
export const proveName = (pubkey, tier, baseHex, title, opts) => {
  const g = nameGeometry(tier, baseHex)
  return prove(NAME_DOMAINS, nameSeed(pubkey, tier, baseHex, title), g.roots, g.heights, opts)
}
export const priceName = (pubkey, tier, baseHex, title, tags) =>
  checkPrice(NAME_DOMAINS, nameSeed(pubkey, tier, baseHex, title), nameGeometry(tier, baseHex).heights, tags)
export const verifyName = (pubkey, tier, baseHex, title, tags) => {
  const g = nameGeometry(tier, baseHex)
  return verify(NAME_DOMAINS, nameSeed(pubkey, tier, baseHex, title), g.roots, g.heights, tags)
}

// ---------- the record (§8.19.12.3, §8.19.12.6) ----------

const SECONDS = /^(0|[1-9][0-9]*)$/
const HEX64 = /^[0-9a-f]{64}$/
const val = (e, name) => e.tags.find((t) => t[0] === name)?.[1]

// NIP-01's id of an event: SHA-256 of [0, pubkey, created_at, kind, tags, content].
export const eventId = (e) => hex(sha256(enc.encode(JSON.stringify([0, e.pubkey, e.created_at, e.kind, e.tags, e.content]))))

// The alt tag's text: at most 280 bytes of UTF-8 on one line, with no control character and neither
// U+2028 nor U+2029 (§8.19.12.3).
export function altProblem(a) {
  if (enc.encode(a).length > ALT_MAX_BYTES) return 'alt too long'
  if (/[\u0000-\u001f\u007f-\u009f\u2028\u2029]/u.test(a)) return 'alt holds a control character'
  return null
}

// Step 3 of §8.19.12.6, the record's shape, and step 4, the clock. Step 1, the signature, is the
// caller's, and step 2, keeping each owner's newest, is whichName's. now: the reader's clock in seconds.
// Returns { ok, standing } or { ok: false, reason }.
export function checkRecord(e, now) {
  if (e.kind !== RECORD_KIND) return { ok: false, reason: 'kind' }
  const once = (name) => {
    const all = e.tags.filter((t) => t[0] === name)
    if (all.length !== 1) return all.length === 0 ? `${name} missing` : `${name} twice`
    if (all[0].length !== 2 || typeof all[0][1] !== 'string') return `${name} malformed`
    return null
  }
  for (const name of ['d', 'version', 'tier', 'base', 'title', 'placed']) { const p = once(name); if (p) return { ok: false, reason: p } }
  const status = e.tags.filter((t) => t[0] === 'status')
  if (status.length > 1) return { ok: false, reason: 'status twice' }
  if (status.length === 1 && (status[0].length !== 2 || status[0][1] !== 'out')) return { ok: false, reason: 'status malformed' }
  const alts = e.tags.filter((t) => t[0] === 'alt')
  if (alts.length > 1) return { ok: false, reason: 'alt twice' }
  if (alts.length === 1) {
    if (alts[0].length !== 2 || typeof alts[0][1] !== 'string') return { ok: false, reason: 'alt malformed' }
    const ap = altProblem(alts[0][1]); if (ap) return { ok: false, reason: ap }
  }
  const standing = status.length === 0
  if (standing) for (const name of ['proof', 'mn', 'mp']) { const p = once(name); if (p) return { ok: false, reason: p } }
  if (val(e, 'version') !== '1') return { ok: false, reason: 'unknown version' }
  const tier = val(e, 'tier')
  if (!/^(0|[1-9][0-9]*)$/.test(tier)) return { ok: false, reason: 'tier malformed' }
  if (!isPublicTier(tier)) return { ok: false, reason: 'not a public tier' }
  const base = val(e, 'base')
  if (!HEX64.test(base)) return { ok: false, reason: 'base malformed' }
  const b = coordToXyz(base)
  if (b.plane !== 0) return { ok: false, reason: 'base plane bit set' }
  const mask = (1n << BigInt(tier)) - 1n
  if ((b.x & mask) || (b.y & mask) || (b.z & mask)) return { ok: false, reason: 'base not aligned to the tier' }
  if (xyzToCoord(b.x, b.y, b.z, 0) !== base) return { ok: false, reason: 'base malformed' }
  if (val(e, 'd') !== nameLookup(tier, base)) return { ok: false, reason: 'd is not the lookup of tier and base' }
  const tp = M.titleProblem(val(e, 'title')); if (tp) return { ok: false, reason: tp }
  const dp = M.descriptionProblem(e.content); if (dp) return { ok: false, reason: dp }
  if (!SECONDS.test(val(e, 'placed'))) return { ok: false, reason: 'placed malformed' }
  if (Number(val(e, 'placed')) > e.created_at) return { ok: false, reason: 'placed after created_at' }
  if (e.created_at > now + CLOCK_SLACK) return { ok: false, reason: 'created_at too far ahead' }
  return { ok: true, standing }
}
export const recordProof = (e) => ({ proof: val(e, 'proof'), mn: val(e, 'mn'), mp: val(e, 'mp') })

// A proof's verdict depends on these values alone, so a reader keeps verdicts under this key: an edit of
// the description, placed or alt, or a new created_at, reuses the verdict (§8.19.12.6).
export const verdictKey = (e) =>
  hex(sha256(enc.encode(JSON.stringify([e.pubkey, val(e, 'tier'), val(e, 'base'), val(e, 'title'), val(e, 'proof') ?? null, val(e, 'mn') ?? null, val(e, 'mp') ?? null]))))
// Level 1 of one record: { ok, failure }.
export const priceRecord = (e) => priceName(e.pubkey, val(e, 'tier'), val(e, 'base'), val(e, 'title'), recordProof(e))
export const verifyRecord = (e) => verifyName(e.pubkey, val(e, 'tier'), val(e, 'base'), val(e, 'title'), recordProof(e))
// A cache of verdicts by verdictKey, as a reader keeps it. verify: (record) => { ok, failure }.
export function verdictCache(verify = verifyRecord) {
  const cache = new Map()
  const of = (e) => { const k = verdictKey(e); if (!cache.has(k)) cache.set(k, verify(e)); return cache.get(k) }
  return { of, size: () => cache.size }
}
// A failure counts toward MAX_FAILED only once the record paid the price: a form or price failure costs
// the reader microseconds, so it never counts.
export const paidFailure = (v) => !v.ok && (v.failure?.step === 'residue' || v.failure?.step === 'path')

// The first query a reader makes for the names where its user stands (§8.19.12.2): its own and its
// follows' records, with an authors filter and no limit.
export function knownQuery(lookups, viewer, follows = []) {
  return { kinds: [RECORD_KIND], '#d': lookups.query['#d'], authors: [viewer, ...follows] }
}

// Whether a record of a stranger takes a place among the strangers' records a reader holds: it is
// signed, valid and standing, not future-dated, not muted, and its proof's form and price pass. Each of
// these costs microseconds. Returns null, or the reason the reader drops it.
export function strangerDrop(e, now, view = {}, { sigOk = () => true, priceOf = priceRecord } = {}) {
  if (!sigOk(e)) return 'signature'
  const c = checkRecord(e, now)
  if (!c.ok) return c.reason
  if (!c.standing) return 'picked up'
  if (view.mutedOwners?.has(e.pubkey) || view.mutedRecords?.has(e.pubkey)) return 'muted'
  const p = priceOf(e)
  return p.ok ? null : `proof ${p.failure.step}`
}

// The strangers' records a reader holds for one region (§8.19.12.2). query({ until, limit }) asks the
// relay for the region's records, newest first, as NIP-01 answers a limit. The reader pages back with
// until past every record it drops before the price check, keeps the newest record of each stranger that
// passes, and stops when it holds STRANGER_LIMIT strangers, when the relay has no more (a page that brings
// no record not already seen, even one second further back), or when it has downloaded FETCH_BUDGET
// records from this relay for this region. Returns { held, downloaded, pages, dropped, ended }.
export function strangerWindow(query, now, view = {}, opts = {}) {
  const known = new Set([view.viewer, ...(view.follows ?? [])])
  const seen = new Set(), held = new Map(), latest = new Map(), dropped = {}
  let until, downloaded = 0, pages = 0, ended = 'history', stepped = false
  for (;;) {
    if (held.size >= STRANGER_LIMIT) { ended = 'held'; break }
    if (downloaded >= FETCH_BUDGET) { ended = 'budget'; break }
    const limit = Math.min(PAGE_LIMIT, FETCH_BUDGET - downloaded)
    const page = query(until === undefined ? { limit } : { until, limit })
    pages++; downloaded += page.length
    let fresh = 0, oldest = Infinity
    for (const e of page) {
      oldest = Math.min(oldest, e.created_at)
      if (seen.has(e.id)) continue
      seen.add(e.id); fresh++
      if (known.has(e.pubkey)) continue                         // fetched in full by the first query
      if (!(opts.sigOk ?? (() => true))(e)) { dropped.signature = (dropped.signature ?? 0) + 1; continue }
      const prev = latest.get(e.pubkey)                         // check 2: only an owner's newest counts
      if (prev && !(e.created_at > prev.created_at || (e.created_at === prev.created_at && e.id < prev.id))) continue
      latest.set(e.pubkey, e)
      const why = strangerDrop(e, now, view, { ...opts, sigOk: () => true })
      if (why) { dropped[why] = (dropped[why] ?? 0) + 1; held.delete(e.pubkey); continue }
      held.set(e.pubkey, e)
      if (held.size >= STRANGER_LIMIT) break
    }
    if (held.size >= STRANGER_LIMIT) { ended = 'held'; break }
    // The relay has no more when a page brings no record not already seen, even one second further back.
    // A short page is not the end: a relay may answer fewer than the limit it was asked.
    if (fresh === 0 && (page.length === 0 || stepped)) break
    stepped = fresh === 0
    until = stepped ? oldest - 1 : oldest                       // a page with nothing new steps past its second
  }
  return { held: [...held.values()], downloaded, pages, dropped, ended }
}

// A relay that accepts kind 33346 (§8.19.12.9): a valid record not more than CLOCK_SLACK ahead whose
// proof's form and price pass; a picked-up record only when it replaces a record of the same owner and d
// the relay holds. holds(pubkey, d) is the relay's.
export function relayAccepts(e, now, holds = () => false, { priceOf = priceRecord } = {}) {
  const c = checkRecord(e, now)
  if (!c.ok) return { ok: false, reason: c.reason }
  if (!c.standing) return holds(e.pubkey, val(e, 'd')) ? { ok: true } : { ok: false, reason: 'picks up nothing this relay holds' }
  const p = priceOf(e)
  return p.ok ? { ok: true } : { ok: false, reason: `proof ${p.failure.step}` }
}

// Each owner's newest record among those whose signature verifies (§8.19.12.6, steps 1 and 2): by
// created_at, then the lower id, as NIP-01 keeps addressable events. sigOk(record) is the caller's.
export function newestPerOwner(records, sigOk = () => true) {
  const newest = new Map()
  for (const r of records) {
    if (!sigOk(r)) continue
    const prev = newest.get(r.pubkey)
    if (!prev || r.created_at > prev.created_at || (r.created_at === prev.created_at && r.id < prev.id)) newest.set(r.pubkey, r)
  }
  return newest
}

// Which name a viewer sees for one region (§8.19.12.7). records: the records the reader holds under its
// d. view: { viewer, follows, mutedOwners, mutedRecords (owners muted for this d with the marker tag),
// setAside }. verdictOf(record) gives Level 1's { ok, failure }, from a cache. Returns { seen, order,
// tried, failed, failedOwners }, failedOwners being the owners whose paid proofs failed, which a client
// MAY offer its user to mute.
export function whichName(records, view, now, verdictOf = verifyRecord, { sigOk = () => true } = {}) {
  const follows = view.follows ?? new Set()
  const rank = (pk) => (pk === view.viewer ? 0 : follows.has(pk) ? 1 : 2)
  const order = [...newestPerOwner(records, sigOk).values()]
    .filter((r) => { const c = checkRecord(r, now); return c.ok && c.standing })
    .filter((r) => !view.mutedOwners?.has(r.pubkey) && !view.mutedRecords?.has(r.pubkey) && !view.setAside?.has(r.pubkey))
    .sort((a, b) => rank(a.pubkey) - rank(b.pubkey) || Number(val(a, 'placed')) - Number(val(b, 'placed')) ||
      (a.pubkey < b.pubkey ? -1 : a.pubkey > b.pubkey ? 1 : 0) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0))
  let failed = 0
  const tried = [], failedOwners = []
  const out = (seen) => ({ seen, order: order.map((x) => x.pubkey), tried, failed, failedOwners })
  for (const r of order) {
    if (failed >= MAX_FAILED[val(r, 'tier')]) break
    const v = verdictOf(r)
    tried.push({ owner: r.pubkey, ok: v.ok, step: v.failure?.step ?? null })
    if (v.ok) return out(r)
    if (paidFailure(v)) { failed++; failedOwners.push(r.pubkey) }
  }
  return out(null)
}

// ---------- the sign (§8.19.12.4) ----------

// A sign is a Marker entry whose tier is public, in its owner's bag of the Grid (height 12) that holds
// its C. Every rule of a Marker entry (§8.19.4, §8.19.7) holds except the tier's: the entry is checked
// with its tier read as the Grid's, after checking that its tier is public and the bag is a Grid's.
export function checkSign(entry, at, bag, bagHeight) {
  const tiers = entry.tags.filter((t) => t[0] === 'tier')
  if (tiers.length !== 1 || tiers[0].length !== 2) return { ok: false, reason: 'tier missing or twice' }
  if (!isPublicTier(tiers[0][1])) return { ok: false, reason: 'not a public tier' }
  if (bagHeight !== SIGN_ROOM_HEIGHT) return { ok: false, reason: 'a sign stands only in a Grid bag' }
  const asGrid = { ...entry, tags: entry.tags.map((t) => (t[0] === 'tier' ? ['tier', '12'] : t)) }
  const r = M.checkEntry(asGrid, at, bag, SIGN_ROOM_HEIGHT)
  return r.ok ? { ...r, tier: tiers[0][1] } : r
}
// One sign per owner and tier in a bag: of the valid standing signs of one tier, the earliest placed,
// then the lower entry id, as §8.19.7 keeps one Marker per owner.
export function keepSign(entries, at, bag, tier) {
  const ok = entries.filter((e) => { const r = checkSign(e, at, bag, SIGN_ROOM_HEIGHT); return r.ok && r.standing && r.tier === String(tier) })
  ok.sort((a, b) => Number(val(a, 'placed')) - Number(val(b, 'placed')) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0))
  return ok[0] ?? null
}
// Whether a reader draws one valid standing sign: its owner is not muted; its owner's newest record for
// the region of its tier that holds its C is valid, standing, not muted and passes its proof; and the
// record carries the same placed. Shows the record's title. view.mutedRecords: Map from d to a Set of
// owners muted there with the marker tag.
export function drawSign(sign, records, now, verdictOf = verifyRecord, view = {}, { sigOk = () => true } = {}) {
  const tier = val(sign, 'tier'), c = coordToXyz(val(sign, 'C'))
  const d = nameLookup(tier, tierRegion(c, tier).base)
  if (view.mutedOwners?.has(sign.pubkey)) return { draw: false, reason: 'owner muted' }
  if (view.mutedRecords?.get(d)?.has(sign.pubkey)) return { draw: false, reason: 'record muted' }
  const mine = newestPerOwner(records.filter((r) => r.pubkey === sign.pubkey && val(r, 'd') === d), sigOk).get(sign.pubkey)
  if (!mine) return { draw: false, reason: 'no record' }
  const chk = checkRecord(mine, now)
  if (!chk.ok) return { draw: false, reason: `record invalid: ${chk.reason}` }
  if (!chk.standing) return { draw: false, reason: 'record picked up' }
  if (val(mine, 'placed') !== val(sign, 'placed')) return { draw: false, reason: 'placed differs from the record' }
  if (!verdictOf(mine).ok) return { draw: false, reason: 'record fails its proof' }
  return { draw: true, title: val(mine, 'title'), description: mine.content }
}
// The signs of one tier a reader draws in one Grid (§8.19.12.4). signs: [{ sign, bag }], one kept sign per
// owner. The viewer's own is always checked and never counted; then followed owners' bags, then everyone
// else's, each oldest first by the bag's created_at, then the lower bag id, mutes left out before
// counting; at most MAX_SIGNS are checked.
export function drawSigns(signs, records, now, verdictOf = verifyRecord, view = {}) {
  const follows = view.follows ?? new Set()
  const d = (s) => nameLookup(val(s, 'tier'), tierRegion(coordToXyz(val(s, 'C')), val(s, 'tier')).base)
  const muted = ({ sign }) => view.mutedOwners?.has(sign.pubkey) || view.mutedRecords?.get(d(sign))?.has(sign.pubkey)
  const rank = (pk) => (pk === view.viewer ? 0 : follows.has(pk) ? 1 : 2)
  const ordered = signs.filter((x) => !muted(x)).sort((a, b) => rank(a.sign.pubkey) - rank(b.sign.pubkey) ||
    a.bag.created_at - b.bag.created_at || (a.bag.id < b.bag.id ? -1 : a.bag.id > b.bag.id ? 1 : 0))
  const drawn = []
  let checked = 0
  for (const { sign } of ordered) {
    if (sign.pubkey !== view.viewer) { if (checked >= MAX_SIGNS) break; checked++ }
    const r = drawSign(sign, records, now, verdictOf, view)
    if (r.draw) drawn.push({ owner: sign.pubkey, title: r.title })
  }
  return { drawn, checked }
}

// The private mute item that hides one owner's record of one region (§8.19.12.7).
export const muteTag = (owner, d) => [M.MUTE_TAG, owner, d]
