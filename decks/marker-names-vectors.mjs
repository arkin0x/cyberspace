// Generates marker-names-vectors.json for DECK-0010 §8.19.12 (public name records for the Lattice,
// Nexus and Sector tiers) from marker-names-reference.mjs. Node 18 or later, no dependencies:
//   node marker-names-vectors.mjs > marker-names-vectors.json
// It first checks the residue machinery against ../hop-residue-vectors.json under the hop domains, and
// stops if any value differs. Then it makes one real Lattice (h20) name proof, which takes a few minutes
// of one core and well under 1 GB of memory, and gives derived values only for a Nexus (h24) and a
// Sector (h30): their axis roots would take about 180 MB and 11 GB each, so the reference never builds
// them. Signatures are left out; ids are NIP-01 ids of the unsigned events. Like the other vectors in
// this repository, the output is not normative: where it disagrees with DECK-0010-blueprints.md, the
// DECK is right and the file is a bug.
import { readFileSync } from 'node:fs'
import * as N from './marker-names-reference.mjs'
import * as M from './marker-reference.mjs'

const check = (cond, what) => { if (!cond) throw new Error(`vector check failed: ${what}`) }
const log = (s) => process.stderr.write(`${s}\n`)
const enc = new TextEncoder()
import { createHash } from 'node:crypto'
const sha = (arr) => { const h = createHash('sha256'); for (const v of arr) h.update(N.be64(v)); return h.digest('hex') }
const label = (s) => N.hex(N.sha256(enc.encode(s)))

// ---------- 1. the machinery under the hop domains, against hop-residue-vectors.json ----------
const HV = JSON.parse(readFileSync(new URL('../hop-residue-vectors.json', import.meta.url), 'utf8'))
let hopValues = 0
const same = (a, b, what) => { hopValues++; check(String(a) === String(b), `hop cross-check, ${what}: ${a} != ${b}`) }
{
  const D = N.HOP_DOMAINS
  for (const s of HV.single) {
    const a = s.arguments, ctx = N.unhex(a.previous_event_id)
    if (s.function === 'hop_prime') same(N.primeAt(D, ctx, BigInt(a.j)), s.value, `hop_prime ${a.j}`)
    else if (s.function.startsWith('compute_subtree_cantor')) same(N.residueEngine(BigInt(a.base), a.height, N.primeAt(D, ctx, 0)), s.value, s.function)
    else if (s.function === 'leaf_hash') same(N.hex(N.leafHash(D, ctx, a.block, a.residues.map(BigInt))), s.value, s.function)
    else if (s.function === 'attempt') same(N.hex(N.attempt(D, ctx, N.unhex(a.seal), BigInt(a.nonce))), s.value, s.function)
    else check(false, `unknown single ${s.function}`)
  }
  for (const p of HV.prover) {
    const g = N.hopGeometry(p.previous_event_id, p.c, p.C), ctx = N.unhex(p.previous_event_id)
    same(g.K, p.K, `${p.name} K`); same(g.tBase, p.t_base, `${p.name} t_base`)
    p.axes.forEach((a, i) => { same(g.roots[i].base, a.base, `${p.name} base`); same(g.roots[i].h, a.height, `${p.name} height`) })
    const r = N.prove(D, ctx, g.roots, g.heights)
    same(r.m, p.m, `${p.name} m`); same(r.depth, p.depth, `${p.name} depth`); same(r.A, p.A, `${p.name} A`)
    r.primes.slice(0, 8).forEach((x, i) => same(x, p.primes_first_8[i], `${p.name} p_${i}`))
    same(r.primes[r.m - 1], p.prime_last, `${p.name} last prime`); same(sha(r.primes), p.primes_sha256, `${p.name} primes_sha256`)
    r.residues.slice(0, 8).forEach((x, i) => same(x, p.residues_first_8[i], `${p.name} r_${i}`))
    same(sha(r.residues), p.residues_sha256, `${p.name} residues_sha256`)
    const p0 = r.primes[0]
    ;['x', 'y', 'z', 't'].forEach((ax, i) => same(N.residueEngine(g.roots[i].base, g.roots[i].h, p0), p.roots_mod_p0[ax], `${p.name} ${ax} mod p_0`))
    same(N.foldResidue(g.roots, p0), p.roots_mod_p0.hop_n, `${p.name} hop_n mod p_0`)
    same(N.hex(r.levels[0][0]), p.leaf_0, `${p.name} leaf_0`); same(N.hex(r.seal), p.seal, `${p.name} seal`)
    same(r.nonce, p.nonce, `${p.name} nonce`); same(N.hex(r.G), p.G, `${p.name} G`)
    const at = N.attemptDetail(D, ctx, r.seal, r.nonce)
    same(N.hex(at.seed), p.attempt.seed, `${p.name} attempt seed`); same(at.gBase, p.attempt.g_base, `${p.name} g_base`); same(at.rg, p.attempt.r_g, `${p.name} r_g`)
    same(N.hex(N.attempt(D, ctx, r.seal, 0n)), p.attempt_nonce_0, `${p.name} attempt nonce 0`)
    same(r.indices.join(), p.indices.join(), `${p.name} indices`)
    for (const t of ['proof', 'mn', 'mp']) same(r.tags[t], p.tags[t], `${p.name} ${t}`)
    same(N.verify(D, ctx, g.roots, g.heights, r.tags).ok, true, `${p.name} verifies`)
  }
  for (const c of HV.verifier) {
    const g = N.hopGeometry(c.previous_event_id, c.c, c.C)
    const v = N.verify(D, N.unhex(c.previous_event_id), g.roots, g.heights, c.tags)
    same(v.ok ? 'accept' : 'reject', c.expected, `${c.name} verdict`)
    same(JSON.stringify(v.failure), JSON.stringify(c.first_failure), `${c.name} first failure`)
  }
  for (const s of HV.sizes) { const m = N.residueCount(s.h_max); same(m, s.m, `m at h${s.h_max}`); same(N.merkleDepth(m), s.depth, 'depth'); same(N.mpLength(N.merkleDepth(m)), s.mp_length, 'mp length') }
  for (const b of HV.prices.budgets) same(N.rerollBudget(b.h), b.B, `B(${b.h})`)
  for (const a of HV.prices.attempts) same(N.price(a.heights), a.A, `A of ${a.heights}`)
}
log(`hop cross-check: ${hopValues} values match`)
const hop_crosscheck = {
  note: 'marker-names-reference.mjs computes the hop proof of CYBERSPACE_V2.md §5.9 to §5.11 when given the hop domains and previous_event_id as its context. The generator reproduced these values of hop-residue-vectors.json before writing this file, and stops if any differs.',
  hop_vectors_sha256: N.hex(N.sha256(readFileSync(new URL('../hop-residue-vectors.json', import.meta.url)))),
  values_matched: hopValues,
  sections: { single: HV.single.length, prover: HV.prover.length, verifier: HV.verifier.length, sizes: HV.sizes.length, budgets: HV.prices.budgets.length, attempts: HV.prices.attempts.length },
}

// ---------- 2. constants ----------
const dom = (d) => Object.fromEntries(Object.entries(d).map(([k, v]) => [k, Buffer.from(v).toString('ascii')]))
const tierFacts = (t) => {
  const h = Number(t), m = N.residueCount(h), depth = N.merkleDepth(m)
  return { tier: t, name: N.TIER_NAMES[t], side_gibsons: (1n << BigInt(h)).toString(), m, blocks: m / 8, depth, A: N.price([h, h, h]).toString(), B: N.rerollBudget(h).toString(), mp_length: N.mpLength(depth), list_bytes: 8 * m, axis_root_bits_about: (85n << BigInt(h)).toString() }
}
const constants = {
  record_kind: N.RECORD_KIND, entry_kind: N.ENTRY_KIND, public_tiers: N.PUBLIC_TIERS, tier_names: N.TIER_NAMES,
  sign_room_height: N.SIGN_ROOM_HEIGHT, max_paid_failures: N.MAX_FAILED, stranger_limit: N.STRANGER_LIMIT, page_limit: N.PAGE_LIMIT, fetch_budget: N.FETCH_BUDGET, max_signs: N.MAX_SIGNS, alt_max_bytes: N.ALT_MAX_BYTES, clock_slack_seconds: N.CLOCK_SLACK, face_reach_gibsons: N.FACE_REACH,
  name_lookup_domain: Buffer.from(N.NAME_LOOKUP_DOMAIN).toString('ascii'), name_seed_domain: Buffer.from(N.NAME_SEED_DOMAIN).toString('ascii'),
  name_residue_domains: dom(N.NAME_DOMAINS), hop_residue_domains: dom(N.HOP_DOMAINS),
  samples: N.SAMPLES, residue_block: N.RESIDUE_BLOCK, prime_bits: N.PRIME_BITS, width_divisor: N.WIDTH_DIVISOR, grind_height: N.GRIND_HEIGHT,
  tiers: N.PUBLIC_TIERS.map(tierFacts), mute_tag: M.MUTE_TAG,
}
check(constants.tiers[0].A === '134478' && constants.tiers[1].A === '3397155', 'prices at h20 and h24')
check(constants.tiers[0].m === 365288 && constants.tiers[2].m === 374049408, 'm at h20 and h30')

// ---------- 3. the place: a gibson near Earth's center whose three regions have three different bases ----------
const E = 1n << 84n
const off = (a30, a24, a20, g) => E + (a30 << 30n) + (a24 << 24n) + (a20 << 20n) + g
const AT = { x: off(5n, 3n, 1n, 777n), y: off(2n, 9n, 6n, 4242n), z: off(7n, 1n, 11n, 31337n) }
const OWNER = label('marker-names-vectors owner')
const OTHER = label('marker-names-vectors other claimant')
const TITLE = 'Straylight'
const DESC = 'Where the long rides end.\nKeep your lights low.'
const T = 1798761600                                                  // 2027-01-01T00:00:00Z
const decimal = (o) => ({ x: o.x.toString(), y: o.y.toString(), z: o.z.toString() })
const region = (t) => N.tierRegion(AT, t)
const lookups = (() => {
  const here = N.nameLookupsAt(AT)
  check(here.far.length === 0, 'AT is far from every face')
  // 10 gibsons inside the Lattice's low x face and 20 inside its high y face.
  const L = region(20)
  const NEAR = { x: L.x + 10n, y: L.y + (1n << 20n) - 21n, z: AT.z }
  const near = N.nameLookupsAt(NEAR)
  check(near.far.length === 2 && near.far.every((f) => f.tier === '20'), 'two far sides, both Lattice')
  const twin = N.tierRegion(AT, 20)
  check(N.nameLookup(20, twin.base) === here.here[0].d, 'the twin shares the base')
  // At the top end of every axis, 10 gibsons from the last gibson: no far side, since nothing wraps.
  const TOP = (1n << 85n) - 11n
  const END = { x: TOP, y: TOP, z: TOP }
  const end = N.nameLookupsAt(END)
  check(end.far.length === 0, 'no far side beyond the end of an axis')
  return {
    axis_end: { at: { ...decimal(END), plane: 0 }, far: end.far, note: 'Within 64 gibsons of the top end of every axis: there is no region beyond, so no far side.' },
    note: 'd = SHA256(CYBERSPACE_NAME_LOOKUP_V1 || u8(tier) || base), base being the region\'s low corner as a coordinate with plane bit 0, which a region and its twin share. A viewer at "at" asks for the three; within 64 gibsons of a face of a public-tier region it also asks for the region across that face.',
    at: { ...decimal(AT), plane: 0 },
    here: here.here.map((r) => ({ ...r, ...decimal(region(r.tier)) })),
    query: here.query,
    near_faces: { at: { ...decimal(NEAR), plane: 0 }, far: near.far, query: near.query },
  }
})()

// ---------- 4. seeds ----------
const L20 = region(20), L24 = region(24), L30 = region(30)
const seedCase = (name, pk, t, base, title) => ({ name, pubkey: pk, tier: String(t), base, title, seed: N.hex(N.nameSeed(pk, t, base, title)) })
const seeds = [
  seedCase('the Lattice', OWNER, 20, L20.base, TITLE),
  seedCase('another title', OWNER, 20, L20.base, 'Straylight '),
  seedCase('another claimant', OTHER, 20, L20.base, TITLE),
  seedCase('the Nexus holding it', OWNER, 24, L24.base, TITLE),
  seedCase('the Sector holding it', OWNER, 30, L30.base, TITLE),
  seedCase('a title outside ASCII', OWNER, 20, L20.base, 'Straße 🜁'),
]
check(new Set(seeds.map((s) => s.seed)).size === seeds.length, 'every seed differs')

// ---------- 5. the real Lattice proof ----------
log('proving the Lattice (h20): primes, three exact roots, residues, the price ...')
const SEED20 = N.nameSeed(OWNER, 20, L20.base, TITLE)
const G20 = N.nameGeometry(20, L20.base)
const t0 = Date.now()
const P = N.proveName(OWNER, 20, L20.base, TITLE, { log })
const proveMs = Date.now() - t0
log(`proved in ${proveMs} ms`)
const p0 = P.primes[0]
const rootsModP0 = Object.fromEntries(['x', 'y', 'z'].map((ax, i) => [ax, N.residueEngine(G20.roots[i].base, 20, p0).toString()]))
rootsModP0.region_n = N.foldResidue(G20.roots, p0).toString()
check(rootsModP0.region_n === P.residues[0].toString(), 'r_0 is region_n mod p_0')
const att = N.attemptDetail(N.NAME_DOMAINS, SEED20, P.seal, P.nonce)
const t1 = Date.now()
const v20 = N.verify(N.NAME_DOMAINS, SEED20, G20.roots, G20.heights, P.tags)
const verifyMs = Date.now() - t1
check(v20.ok, 'the Lattice proof verifies')
log(`verified at Level 1 in ${verifyMs} ms`)
const proof_h20 = {
  note: 'A real name proof for the Lattice (tier 20) holding "at", claimed by the owner with the title. Every value a prover computes on the way to its tags, as hop-residue-vectors.json gives them for hops. region_n is never built: each exact axis root is reduced modulo Q, the product of all m primes, combined there with pi_Q, and a remainder tree gives each residue.',
  pubkey: OWNER, tier: '20', title: TITLE, base: L20.base, region: decimal(L20), d: N.nameLookup(20, L20.base), seed: N.hex(SEED20),
  m: P.m, blocks: P.m / 8, depth: P.depth, A: P.A.toString(),
  primes_first_8: P.primes.slice(0, 8).map(String), prime_last: P.primes[P.m - 1].toString(), primes_sha256: sha(P.primes),
  residues_first_8: P.residues.slice(0, 8).map(String), residues_sha256: sha(P.residues), roots_mod_p0: rootsModP0,
  leaf_0: N.hex(P.levels[0][0]), seal: N.hex(P.seal), nonce: Number(P.nonce), G: N.hex(P.G),
  attempt: { nonce: Number(P.nonce), seed: N.hex(att.seed), g_base: att.gBase.toString(), r_g: att.rg.toString(), G: N.hex(att.G) },
  attempt_nonce_0: N.hex(N.attempt(N.NAME_DOMAINS, SEED20, P.seal, 0n)),
  indices: P.indices, tags: P.tags, mp_length: P.tags.mp.length, mp_sha256: N.hex(N.sha256(enc.encode(P.tags.mp))),
}
check(proof_h20.mp_length === 18432, 'mp at h20')
const checks_h20 = {
  note: 'The 16 Level 1 checks of the Lattice proof, one at a time. mp_offset is where opening i starts in the mp tag, in characters; siblings run from the leaf level up.',
  samples: P.indices.map((idx, i) => {
    const p = P.primes[idx], b = Math.floor(idx / 8), o = P.openings[i]
    return {
      i, index: idx, block: b, position: idx % 8, prime: p.toString(),
      roots_mod_prime: Object.fromEntries(['x', 'y', 'z'].map((ax, k) => [ax, N.residueEngine(G20.roots[k].base, 20, p).toString()])),
      residue: P.residues[idx].toString(), block_residues: o.block.map(String),
      leaf: N.hex(N.leafHash(N.NAME_DOMAINS, SEED20, b, o.block)), siblings: o.path.map(N.hex), mp_offset: i * N.openingWidth(P.depth),
    }
  }),
}
checks_h20.samples.forEach((s) => check(N.foldResidue(G20.roots, BigInt(s.prime)).toString() === s.residue, `sample ${s.i}`))

// ---------- 6. the verifier: the Lattice proof's tags changed one way at a time ----------
const W = N.openingWidth(P.depth)
const setChar = (s, at, fn) => s.slice(0, at) + fn(s[at]) + s.slice(at + 1)
const flipHex = (c) => (parseInt(c, 16) ^ 1).toString(16)
const resAt = (i, pos) => i * W + 16 * pos + 15                       // last hex digit of residue pos in opening i
const sibAt = (i, k) => i * W + 128 + 64 * k + 63
const firstMiss = (() => { for (let n = 0n; ; n++) if (!N.meetsPrice(N.attempt(N.NAME_DOMAINS, SEED20, P.seal, n), P.A)) return n })()
log('a fabricated commitment: junk residues, the price paid for real ...')
const junk = P.residues.map((r, j) => BigInt('0x' + N.hex(N.sha256(enc.encode(`junk ${j}`))).slice(0, 15)))
const J = N.prove(N.NAME_DOMAINS, SEED20, G20.roots, G20.heights, { residues: junk, primes: P.primes })
const swapped = (() => { const o = P.tags.mp.match(new RegExp(`.{${W}}`, 'g')); [o[2], o[3]] = [o[3], o[2]]; return o.join('') })()
const NEXT = { ...L20, x: L20.x + (1n << 20n) }
const nextBase = N.xyzToCoord(NEXT.x, NEXT.y, NEXT.z, 0)
const vcase = (name, description, { pubkey = OWNER, tier = '20', base = L20.base, title = TITLE, tags = P.tags } = {}) => {
  const v = N.verifyName(pubkey, tier, base, title, tags)
  return { name, description, pubkey, tier, base, title, tags, expected: v.ok ? 'accept' : 'reject', first_failure: v.failure }
}
const verifier = [
  vcase('accepted', 'The Lattice proof unchanged.'),
  vcase('title changed', 'The same tags under a title with one more character: a new seed, so new primes and a new price draw.', { title: TITLE + '!' }),
  vcase('another claimant', 'The same tags claimed by another pubkey.', { pubkey: OTHER }),
  vcase('another region', 'The same tags for the next Lattice along x.', { base: nextBase }),
  vcase('read as a Nexus', 'The same tags read as tier 24 for the Nexus holding the region: the mp tag has the wrong width for depth 20.', { tier: '24', base: L24.base }),
  vcase('sampled residue flipped', 'The low bit of the sampled residue in opening 0.', { tags: { ...P.tags, mp: setChar(P.tags.mp, resAt(0, P.indices[0] % 8), flipHex) } }),
  vcase('unsampled residue flipped', 'The low bit of another residue of opening 0\'s block: the leaf changes, so the path fails.', { tags: { ...P.tags, mp: setChar(P.tags.mp, resAt(0, (P.indices[0] + 1) % 8), flipHex) } }),
  vcase('last sampled residue flipped', 'The low bit of the sampled residue in opening 15.', { tags: { ...P.tags, mp: setChar(P.tags.mp, resAt(15, P.indices[15] % 8), flipHex) } }),
  vcase('middle sibling flipped', 'The low bit of sibling 8 of opening 7.', { tags: { ...P.tags, mp: setChar(P.tags.mp, sibAt(7, 8), flipHex) } }),
  vcase('two openings swapped', 'Openings 2 and 3 in each other\'s place.', { tags: { ...P.tags, mp: swapped } }),
  vcase('mp one sibling short', 'Opening 0 without its last sibling.', { tags: { ...P.tags, mp: P.tags.mp.slice(0, W - 64) + P.tags.mp.slice(W) } }),
  vcase('mn uppercase', 'The nonce in uppercase hex.', { tags: { ...P.tags, mn: P.tags.mn.toUpperCase() === P.tags.mn ? 'A' + P.tags.mn.slice(1) : P.tags.mn.toUpperCase() } }),
  vcase('proof missing', 'No proof tag.', { tags: { mn: P.tags.mn, mp: P.tags.mp } }),
  vcase('nonce misses the price', `The first nonce counting up from 0 whose G misses the price (${firstMiss}).`, { tags: { ...P.tags, mn: N.hex(N.be64(firstMiss)) } }),
  vcase('fabricated commitment', 'A seal over junk residues, with a nonce that really meets the price: the junk fails the first sampled residue.', { tags: J.tags }),
]
const expect = { 'accepted': 'accept' }
for (const c of verifier) check(c.expected === (expect[c.name] ?? 'reject'), `verifier ${c.name}`)
check(JSON.stringify(verifier.find((c) => c.name === 'mp one sibling short').first_failure) === '{"step":"form"}', 'short mp fails at form')
check(verifier.find((c) => c.name === 'fabricated commitment').first_failure.step === 'residue', 'junk fails at a residue')

// ---------- 7. derived values for the Nexus and the Sector ----------
log('derived values for h24 (one residue of region_n, a few seconds) and h30 (sizes only) ...')
const derived = [24, 30].map((h) => {
  const R = region(h), g = N.nameGeometry(h, R.base), seed = N.nameSeed(OWNER, h, R.base, TITLE)
  const ps = N.primesOf(N.NAME_DOMAINS, seed, 8)
  const out = {
    tier: String(h), name: N.TIER_NAMES[h], pubkey: OWNER, title: TITLE, base: R.base, region: decimal(R), d: N.nameLookup(h, R.base), seed: N.hex(seed),
    m: g.m, blocks: g.m / 8, depth: g.depth, A: g.A.toString(), mp_length: N.mpLength(g.depth), list_bytes: 8 * g.m, axis_root_bits_about: (85n << BigInt(h)).toString(),
    primes_first_8: ps.map(String),
  }
  if (h === 24) {
    out.roots_mod_p0 = Object.fromEntries(['x', 'y', 'z'].map((ax, i) => [ax, N.residueEngine(g.roots[i].base, h, ps[0]).toString()]))
    const r = out.roots_mod_p0
    r.region_n = N.pairMod(N.pairMod(BigInt(r.x), BigInt(r.y), ps[0]), BigInt(r.z), ps[0]).toString()
  }
  return out
})

// ---------- 8. records: the checks of §8.19.12.6, before any proof ----------
const record = (fn = () => {}, { created = T, content = DESC } = {}) => {
  const e = {
    kind: N.RECORD_KIND, pubkey: OWNER, created_at: created, content,
    tags: [['d', N.nameLookup(20, L20.base)], ['version', '1'], ['tier', '20'], ['base', L20.base], ['title', TITLE], ['placed', String(T)],
      ['proof', P.tags.proof], ['mn', P.tags.mn], ['mp', P.tags.mp], ['alt', 'A Cyberspace region name']],
  }
  fn(e)
  e.id = N.eventId(e)
  return e
}
const setTag = (name, value) => (e) => { e.tags = e.tags.map((t) => (t[0] === name ? [name, value] : t)) }
const dropTag = (name) => (e) => { e.tags = e.tags.filter((t) => t[0] !== name) }
const NOW = T + 3600
const unaligned = N.xyzToCoord(L20.x + 4096n, L20.y, L20.z, 0)
const recordCases = [
  ['standing', 'The Lattice record with the real proof.', record()],
  ['description edited', 'A new description, written later, placed carried forward: the description is not in the seed, so the same proof still verifies, and its verdict key is the standing record\'s.', record(() => {}, { created: T + 600, content: 'New lights.' })],
  ['title edited, old proof', 'A new title with the old proof: the record\'s shape is valid, and its proof fails (§8.19.12.7 then passes over it).', record(setTag('title', 'Straylight Point'), { created: T + 600 })],
  ['picked up', 'status out, the proof tags dropped: valid, and stands for nothing.', record((e) => { dropTag('proof')(e); dropTag('mn')(e); dropTag('mp')(e); e.tags.push(['status', 'out']) }, { created: T + 900 })],
  ['no alt', 'The alt tag is optional.', record(dropTag('alt'))],
  ['unknown tag', 'A reader ignores a tag it does not know.', record((e) => e.tags.push(['x-later', 'anything']))],
  ['kind 33345', 'Not the record kind.', record((e) => { e.kind = 33345 })],
  ['version 2', 'An unknown version.', record(setTag('version', '2'))],
  ['tier 16', 'A sealed tier is never a public record.', record(setTag('tier', '16'))],
  ['tier with a leading zero', 'tier is a decimal with no leading zeros.', record(setTag('tier', '020'))],
  ['tier missing', 'No tier tag.', record(dropTag('tier'))],
  ['base in plane 1', 'The base carries plane bit 1; a record names a region and its twin through plane 0.', record(setTag('base', L20.base.slice(0, 63) + (parseInt(L20.base[63], 16) | 1).toString(16)))],
  ['base not aligned', 'The base is 4,096 gibsons along x from the Lattice\'s corner.', record(setTag('base', unaligned))],
  ['base uppercase', 'The base in uppercase hex.', record(setTag('base', L20.base.toUpperCase()))],
  ['d of another tier', 'd is the Nexus\'s lookup.', record(setTag('d', N.nameLookup(24, L24.base)))],
  ['d missing', 'No d tag.', record(dropTag('d'))],
  ['title of 33 characters', 'One code point too many.', record(setTag('title', 'x'.repeat(33)))],
  ['empty title', 'The title is required.', record(setTag('title', ''))],
  ['title twice', 'Two title tags.', record((e) => e.tags.push(['title', TITLE]))],
  ['description of 281 characters', 'One code point too many.', record(() => {}, { content: 'y'.repeat(281) })],
  ['alt of 281 bytes', 'The alt is at most 280 bytes of UTF-8.', record(setTag('alt', 'z'.repeat(281)))],
  ['alt with a line feed', 'The alt is one line, with no control character.', record(setTag('alt', 'A Cyberspace\nregion name'))],
  ['placed after created_at', 'placed one second after the record\'s created_at.', record(setTag('placed', String(T + 1)))],
  ['placed with a leading zero', 'placed is a decimal with no leading zeros.', record(setTag('placed', '0' + String(T)))],
  ['too far ahead', 'created_at 301 seconds after the reader\'s clock.', record(setTag('placed', String(NOW + 301)), { created: NOW + 301 })],
  ['standing without mp', 'A standing record must carry proof, mn and mp.', record(dropTag('mp'))],
  ['status not out', 'A status other than out.', record((e) => e.tags.push(['status', 'gone']))],
]
const records = recordCases.map(([name, note, e]) => {
  const r = N.checkRecord(e, NOW)
  return { name, note, event: e, verdict_key: N.verdictKey(e), valid: r.ok, ...(r.ok ? { standing: r.standing } : { reason: r.reason }) }
})
const rec = Object.fromEntries(records.map((r) => [r.name, r]))
check(records.filter((r) => r.valid).length === 6, 'six valid records')
check(records.filter((r) => !r.valid).length === 21, 'twenty-one invalid records')
check(rec['standing'].verdict_key === rec['description edited'].verdict_key && rec['standing'].verdict_key === rec['no alt'].verdict_key &&
  rec['standing'].verdict_key !== rec['title edited, old proof'].verdict_key, 'verdict keys')
log('verifying the edited records ...')
const cache = N.verdictCache()                                        // a reader caches verdicts by verdict key
const proofOk = (e) => cache.of(e).ok
check(proofOk(rec['standing'].event) && proofOk(rec['description edited'].event) && !proofOk(rec['title edited, old proof'].event), 'edits and proofs')
check(cache.size() === 2, 'the description edit reused the standing record\'s verdict')
rec['standing'].proof = 'accept'; rec['description edited'].proof = 'accept'; rec['title edited, old proof'].proof = 'reject'
rec['title edited, old proof'].first_failure = cache.of(rec['title edited, old proof'].event).failure

// ---------- 9. which name a viewer sees ----------
// Stand-in records: each carries its proof's verdict (ok, or the step that fails) and whether its
// signature verifies, instead of a real proof and signature, since each real proof costs minutes. Their
// proof tags are stand-ins.
const A = 'a'.repeat(64), B = 'b'.repeat(64), Cc = 'c'.repeat(64), D = 'd'.repeat(64), V = 'f'.repeat(64)
const D20 = N.nameLookup(20, L20.base), D30 = N.nameLookup(30, L30.base)
const stand = (owner, placed, title, { created = placed, verdict = 'ok', out = false, sig = true, tier = 20, extra = [] } = {}) => {
  const R = tier === 30 ? L30 : L20
  const e = {
    kind: N.RECORD_KIND, pubkey: owner, created_at: created, content: '',
    tags: [['d', tier === 30 ? D30 : D20], ['version', '1'], ['tier', String(tier)], ['base', R.base], ['title', title], ['placed', String(placed)],
      ...(out ? [['status', 'out']] : [['proof', 'stand-in'], ['mn', 'stand-in'], ['mp', 'stand-in']]), ...extra],
  }
  e.id = N.eventId(e); e.verdict = verdict; e.sig_ok = sig
  return e
}
const verdictOf = (e) => (e.verdict === 'ok' ? { ok: true, failure: null } : { ok: false, failure: { step: e.verdict } })
const sigOk = (e) => e.sig_ok
const std = () => [stand(A, T, 'Alpha Reach'), stand(B, T + 100, 'Bravo Span'), stand(Cc, T + 200, 'Charlie Field')]
const orderCases = [
  ['a stranger sees the earliest', 'Three strangers\' records, every proof good: the earliest placed is seen.', std(), { viewer: V }],
  ['the earliest fails its proof', 'A\'s proof fails at a residue, so the reader tries the next in order and sees B.', [stand(A, T, 'Alpha Reach', { verdict: 'residue' }), ...std().slice(1)], { viewer: V }],
  ['every proof fails', 'Nothing verifies: no name.', std().map((e) => stand(e.pubkey, Number(e.tags[5][1]), 'x', { verdict: 'price' })), { viewer: V }],
  ['your own first', 'The viewer\'s own record, the latest placed, is seen by its owner.', [...std(), stand(V, T + 300, 'Mine')], { viewer: V }],
  ['a follow before an earlier stranger', 'The viewer follows C: C\'s later record comes before the strangers\'.', std(), { viewer: V, follows: [Cc] }],
  ['a follow whose proof fails', 'The viewer follows C, whose proof fails: the strangers follow in order and A is seen.', [...std().slice(0, 2), stand(Cc, T + 200, 'Charlie Field', { verdict: 'path' })], { viewer: V, follows: [Cc] }],
  ['a muted owner', 'The viewer muted A: B is seen.', std(), { viewer: V, mutedOwners: [A] }],
  ['a muted record', 'The viewer muted A\'s record of this region with the marker tag: B is seen.', std(), { viewer: V, mutedRecords: [A] }],
  ['set aside', 'The viewer set A aside for this visit: B is seen.', std(), { viewer: V, setAside: [A] }],
  ['the newest record of an owner wins', 'A\'s newer record is picked up, which replaces its standing one: B is seen.', [...std(), stand(A, T, 'Alpha Reach', { created: T + 500, out: true })], { viewer: V }],
  ['a newer record with a bad signature', 'A newer record claiming to be A\'s, picked up, whose signature fails: it is dropped at step 1, so A\'s older record stands and A is seen.', [...std(), stand(A, T, 'Alpha Reach', { created: T + 500, out: true, sig: false })], { viewer: V }],
  ['a newer malformed record', 'A\'s newer record is signed but malformed (tier 16): it is A\'s newest, so A has no name here and B is seen. A reader never falls back to an older record.', [...std(), (() => { const e = stand(A, T, 'Alpha Reach', { created: T + 500 }); e.tags = e.tags.map((t) => (t[0] === 'tier' ? ['tier', '16'] : t)); e.id = N.eventId(e); return e })()], { viewer: V }],
  ['an edit keeps its place', 'A edited its description later, placed carried forward: A is still first.', [stand(A, T, 'Alpha Reach', { created: T + 900 }), ...std().slice(1)], { viewer: V }],
  ['placing again starts over', 'A placed again (a new placed): A goes behind B and C.', [stand(A, T + 1000, 'Alpha Reach Again'), ...std().slice(1)], { viewer: V }],
  ['a backdated placed', 'D wrote a placed before everyone else\'s in a newer record. Nothing can tell; it is first. The remedy is a mute.', [...std(), stand(D, T - 1000, 'Delta Was Here', { created: T + 3000 })], { viewer: V }],
  ['a tie on placed', 'B and A placed at the same second: the lower pubkey, A, is first.', [stand(B, T, 'Bravo Span'), stand(A, T, 'Alpha Reach')], { viewer: V }],
]
const view = (v) => ({ viewer: v.viewer, follows: new Set(v.follows ?? []), mutedOwners: new Set(v.mutedOwners ?? []), mutedRecords: new Set(v.mutedRecords ?? []), setAside: new Set(v.setAside ?? []) })
const titleOf = (e) => e?.tags.find((t) => t[0] === 'title')[1] ?? null
const order = orderCases.map(([name, note, recs, v]) => {
  const r = N.whichName(recs, view(v), NOW, verdictOf, { sigOk })
  return { name, note, viewer: v, records: recs, seen: r.seen ? { owner: r.seen.pubkey, title: titleOf(r.seen) } : null, order: r.order, tried: r.tried }
})
const ord = Object.fromEntries(order.map((o) => [o.name, o]))
check(ord['a stranger sees the earliest'].seen.owner === A, 'earliest')
check(ord['the earliest fails its proof'].seen.owner === B && ord['the earliest fails its proof'].tried.length === 2, 'verify in order, stop at the first pass')
check(ord['every proof fails'].seen === null, 'nothing')
check(ord['your own first'].seen.owner === V, 'own')
check(ord['a follow before an earlier stranger'].seen.owner === Cc, 'follow')
check(ord['a follow whose proof fails'].seen.owner === A, 'failed follow')
check(ord['a muted owner'].seen.owner === B && ord['a muted record'].seen.owner === B && ord['set aside'].seen.owner === B, 'left out')
check(ord['the newest record of an owner wins'].seen.owner === B, 'newest per author')
check(ord['a newer record with a bad signature'].seen.owner === A, 'a forged newer record does not hide the owner\'s')
check(ord['a newer malformed record'].seen.owner === B, 'no fallback to an older record')
check(ord['an edit keeps its place'].seen.owner === A, 'edit')
check(ord['placing again starts over'].seen.owner === B, 'placing again')
check(ord['a backdated placed'].seen.owner === D, 'backdating')
check(ord['a tie on placed'].seen.owner === A, 'tie')

// Fetching strangers' records, and the cap. Owner i is pk(i). A relay is a list of records answered
// newest first by created_at, then the lower id, at most limit, none newer than until.
const pk = (i) => i.toString(16).padStart(64, '0')
const relay = (recs, clamp = Infinity) => {
  const sorted = [...recs].sort((a, b) => b.created_at - a.created_at || (a.id < b.id ? -1 : 1))
  return ({ until, limit }) => sorted.filter((e) => until === undefined || e.created_at <= until).slice(0, Math.min(limit, clamp))
}
const priceOf = (e) => (e.verdict === 'form' || e.verdict === 'price' ? { ok: false, failure: { step: e.verdict } } : { ok: true, failure: null })
const many = (n, from, { verdict = 'ok', tier = 20, created = (i) => T + 100 + i, placed = (i) => T + 100 + i, out = false } = {}) =>
  Array.from({ length: n }, (_, k) => { const i = from + k; return stand(pk(i), placed(i), `Owner ${i}`, { verdict, tier, created: created(i), out }) })
const honest = stand(pk(99999), T, 'Honest Stranger', { created: T })
const fetchCase = (name, note, recs, v, clamp = Infinity) => {
  const vw = view(v)
  const known = recs.filter((e) => e.pubkey === vw.viewer || vw.follows.has(e.pubkey))
  const w = N.strangerWindow(relay(recs, clamp), NOW, { ...vw, follows: [...vw.follows] }, { sigOk, priceOf })
  const r = N.whichName([...known, ...w.held], vw, NOW, verdictOf, { sigOk })
  return {
    name, note, follows: v.follows ?? [], relay_records: recs.length, ...(clamp === Infinity ? {} : { relay_page_clamp: clamp }), pages: w.pages, downloaded: w.downloaded, ended: w.ended,
    dropped: w.dropped, held: w.held.length, honest_held: w.held.includes(honest), tried: r.tried.length, paid_failures: r.failed,
    seen: r.seen ? { owner: r.seen.pubkey, title: titleOf(r.seen) } : null,
  }
}
const fetchCases = [
  fetchCase('junk ahead, paged past', 'An honest stranger\'s Lattice record, and newer: 300 records that fail the price, 20 dated far ahead and 40 picked-up records of throwaway keys. The reader pages back past all of them, which cost it nothing to drop, holds the honest record and sees it.',
    [honest, ...many(300, 1, { verdict: 'price' }), ...many(20, 301, { created: () => NOW + 86400 }), ...many(40, 321, { out: true })], { viewer: V }),
  fetchCase('a relay that answers 100 at most', 'A relay that clamps every page to 100 records, with 600 records that fail the price ahead of the honest one. A short page is not the end: the reader pages on until a page brings nothing new, reaches the honest record and sees it.',
    [honest, ...many(600, 1, { verdict: 'price' })], { viewer: V }, 100),
  fetchCase('junk past the budget', '1,100 newer records that fail the form: the reader stops at its budget of 1,024 downloaded records without reaching the honest one, and shows no name. A relay that checks the form and price (§8.19.12.9) never holds them.',
    [honest, ...many(1100, 1, { verdict: 'form' })], { viewer: V }),
  fetchCase('a flood that pays the price', '300 newer records that pay the price and fail a residue: the reader holds the newest 256, all of them failing, and not the honest one. It tries all 256 and shows no name: in a Lattice the window, not the cap of 4,096, bounds the tries.',
    [honest, ...many(300, 1, { verdict: 'residue', placed: (i) => T - 1000 + i })], { viewer: V }),
  fetchCase('the same flood, following the honest owner', 'The viewer follows the honest record\'s owner: the first query fetches it in full, it ranks first, and it is seen at once.',
    [honest, ...many(300, 1, { verdict: 'residue', placed: (i) => T - 1000 + i })], { viewer: V, follows: [pk(99999)] }),
]
const fc = Object.fromEntries(fetchCases.map((c) => [c.name, c]))
check(fc['junk ahead, paged past'].seen?.owner === pk(99999) && fc['junk ahead, paged past'].ended === 'history', 'paging past free junk')
check(fc['a relay that answers 100 at most'].seen?.owner === pk(99999) && fc['a relay that answers 100 at most'].pages > 6 && fc['a relay that answers 100 at most'].downloaded < N.FETCH_BUDGET, 'a clamping relay does not end the paging')
check(fc['junk past the budget'].ended === 'budget' && fc['junk past the budget'].downloaded === 1024 && fc['junk past the budget'].seen === null, 'the budget')
check(fc['a flood that pays the price'].held === 256 && !fc['a flood that pays the price'].honest_held && fc['a flood that pays the price'].tried === 256 && fc['a flood that pays the price'].seen === null, 'a paid flood fills the window')
check(fc['the same flood, following the honest owner'].seen?.owner === pk(99999) && fc['the same flood, following the honest owner'].tried === 1, 'follows are fetched in full')
const fetches = {
  note: 'The first query of a reader at "at" that follows two owners; then strangers\' records for one Lattice, paged back with until past every record dropped before the price check, at most 256 held and 1,024 downloaded from one relay; a short page is not the end. Stand-in records carry their verdicts.',
  viewer: V, follows: [A, B], known_query: N.knownQuery(N.nameLookupsAt(AT), V, [A, B]),
  stranger_page: { kinds: [N.RECORD_KIND], '#d': [D20], limit: N.PAGE_LIMIT }, stranger_limit: N.STRANGER_LIMIT, fetch_budget: N.FETCH_BUDGET,
  cases: fetchCases,
}

// The cap, on a Sector (64 paid failures), with records a reader holds. Junk is placed before the good
// record (backdated) and written after it.
const back = { tier: 30, verdict: 'residue', placed: (i) => T - 1000 + i }
const good30 = stand(pk(999), T, 'Late But Real', { tier: 30, created: T })
const capCases = [
  ['70 paid failures ahead', 'The reader holds all 71 records, stops after 64 paid failures and shows no name. It MAY offer the 64 failing owners for muting.', [...many(70, 1, back), good30], { viewer: V }],
  ['300 cheap failures and 63 paid ones ahead', '300 records that fail the form or the price are dropped while fetching and never held; with 63 paid failures the reader still reaches the good record.', [...many(150, 1, { ...back, verdict: 'form' }), ...many(150, 151, { ...back, verdict: 'price' }), ...many(63, 301, back), good30], { viewer: V }],
  ['following the good record\'s owner', 'A follow ranks before every stranger, so its record is tried first and seen.', [...many(70, 1, back), good30], { viewer: V, follows: [pk(999)] }],
]
const cap = {
  note: 'Sector records (cap 64 paid failures) as stand-ins with verdicts, fetched as §8.19.12.2 says and then ordered. A failure counts only when the record paid the price and then failed a residue or a path. The tries a reader makes are bounded by the smaller of the cap and the records it holds; for a Lattice, see fetches.',
  cases: capCases.map(([name, note, recs, v]) => { const c = fetchCase(name, note, recs, v); delete c.honest_held; return c }),
}
check(cap.cases[0].seen === null && cap.cases[0].paid_failures === 64 && cap.cases[0].tried === 64 && cap.cases[0].held === 71, 'stop after 64 paid failures')
check(cap.cases[1].seen?.owner === pk(999) && cap.cases[1].held === 64 && cap.cases[1].tried === 64 && cap.cases[1].paid_failures === 63, 'cheap failures are never held')
check(cap.cases[2].seen?.owner === pk(999) && cap.cases[2].tried === 1, 'a follow is tried first')

// What a relay accepts (§8.19.12.9), on the real Lattice records.
const relayCases = [
  ['standing', 'The real record: valid, and its proof pays the price.', rec['standing'].event, false],
  ['title edited, old proof', 'The seed changed, so the old seal and nonce miss the price.', rec['title edited, old proof'].event, false],
  ['mp one block short', 'The proof\'s form fails.', record((e) => setTag('mp', P.tags.mp.slice(0, -128))(e)), false],
  ['too far ahead', 'created_at 301 seconds ahead of the relay\'s clock.', rec['too far ahead'].event, false],
  ['picked up, nothing held', 'A picked-up record of an owner and region the relay holds no record of.', rec['picked up'].event, false],
  ['picked up, replacing', 'The same picked-up record, when the relay holds the owner\'s standing record of the region.', rec['picked up'].event, true],
].map(([name, note, e, holds]) => ({ name, note, event: e.id, holds_a_record: holds, ...N.relayAccepts(e, NOW, () => holds) }))
check(relayCases.map((r) => r.ok).join() === 'true,false,false,false,false,true', 'what a relay accepts')

// ---------- 10. signs: the placed Marker of a public tier ----------
const GRID = { x: (AT.x >> 12n) << 12n, y: (AT.y >> 12n) << 12n, z: (AT.z >> 12n) << 12n }
const C_AT = N.xyzToCoord(AT.x, AT.y, AT.z, 0)
const BAG = { pubkey: OWNER, created_at: T }
const sign = (fn = () => {}, owner = OWNER) => {
  const e = { kind: N.ENTRY_KIND, pubkey: owner, created_at: T, content: DESC, tags: [['version', '1'], ['tier', '20'], ['C', C_AT], ['title', TITLE], ['placed', String(T)], ['-']] }
  fn(e); e.id = N.eventId(e); return e
}
const signCases = [
  ['a Lattice sign', 'A tier 20 entry in its owner\'s bag of the Grid that holds its C.', sign(), 12],
  ['a Nexus sign', 'A tier 24 entry in the same bag.', sign(setTag('tier', '24')), 12],
  ['a Sector sign in the twin', 'A tier 30 entry whose C is in the twin plane.', sign((e) => { setTag('tier', '30')(e); setTag('C', N.xyzToCoord(AT.x, AT.y, AT.z, 1))(e) }), 12],
  ['a sign in a chunk bag', 'A tier 20 entry in the bag of the chunk that holds its C: a sign stands only in a Grid bag.', sign(), 5],
  ['a sign in a Strata bag', 'A tier 20 entry in the bag of the height 16 room.', sign(), 16],
  ['C outside the Grid', 'A tier 20 entry whose C is in the next Grid along x.', sign(setTag('C', N.xyzToCoord(GRID.x + 4096n, AT.y, AT.z, 0))), 12],
  ['a title of 33 characters', 'Every text rule of §8.19.4 holds for a sign.', sign(setTag('title', 'x'.repeat(33))), 12],
  ['tier 28', 'Not a tier of this revision.', sign(setTag('tier', '28')), 12],
]
const signs = signCases.map(([name, note, e, h]) => {
  const r = N.checkSign(e, AT, BAG, h)
  return { name, note, bag_height: h, entry: e, valid: r.ok, ...(r.ok ? { standing: r.standing, tier: r.tier } : { reason: r.reason }) }
})
check(signs.filter((s) => s.valid).length === 3, 'three valid signs')
// A Grid bag holding the owner's Grid Marker and a Lattice sign: both count, each for its own tier.
const gridMarker = (() => { const e = { kind: N.ENTRY_KIND, pubkey: OWNER, created_at: T, content: '', tags: [['version', '1'], ['tier', '12'], ['C', C_AT], ['title', 'The Quiet Stacks'], ['placed', String(T)], ['-']] }; e.id = N.eventId(e); return e })()
check(M.checkEntry(gridMarker, AT, BAG, 12).ok && N.checkSign(sign(), AT, BAG, 12).ok, 'a Grid Marker and a sign in one bag')
check(M.keepForOwner([gridMarker, sign()], AT, BAG, 12).id === gridMarker.id, 'a sign never counts as a Grid Marker')
const earlier = sign(setTag('placed', String(T - 50)))
check(N.keepSign([sign(), earlier], AT, BAG, 20).id === earlier.id, 'two Lattice signs in one bag: the earliest is kept')
const R = rec['standing'].event
const muteView = (o) => ({ mutedOwners: new Set(o.mutedOwners ?? []), mutedRecords: new Map(Object.entries(o.mutedRecords ?? {}).map(([d, owners]) => [d, new Set(owners)])) })
const draw = [
  ['drawn', 'The owner\'s Lattice record is standing, verifies and carries the same placed: the sign is drawn with the record\'s title.', sign(), [R], {}],
  ['drawn with the record\'s title', 'The sign\'s own title differs from the record\'s (an edit half done): the record\'s title is shown.', sign(setTag('title', 'Old Name')), [R], {}],
  ['placed differs', 'A sign left from an earlier placement: its placed is not the record\'s, so it is not drawn.', sign(setTag('placed', String(T - 50))), [R], {}],
  ['record picked up', 'The owner\'s newest record is picked up.', sign(), [R, rec['picked up'].event], {}],
  ['no record', 'No record of the owner for that region.', sign(), [], {}],
  ['record fails its proof', 'The record\'s title was edited without a new proof.', sign(), [rec['title edited, old proof'].event], {}],
  ['owner muted', 'The viewer muted the owner: the sign is not drawn, whatever its record.', sign(), [R], { mutedOwners: [OWNER] }],
  ['record muted', 'The viewer muted the owner\'s record of this Lattice with the marker tag: its sign is not drawn either.', sign(), [R], { mutedRecords: { [D20]: [OWNER] } }],
].map(([name, note, s, recs, mv]) => ({ name, note, sign: s, records: recs.map((r) => r.id), mutes: mv, ...N.drawSign(s, recs, NOW, cache.of, muteView(mv)) }))
check(draw[0].draw && draw[1].draw && draw[1].title === TITLE && !draw[2].draw && !draw[3].draw && !draw[4].draw && !draw[5].draw && !draw[6].draw && !draw[7].draw, 'drawing signs')
check(cache.size() === 2, 'signs reuse the verdict cache')
// The bound: seventy strangers' Lattice signs in one Grid, plus one by a followed owner in the newest bag.
// The follow's is checked first; 64 are checked in all. Their records are stand-ins whose proofs pass.
const manySigns = Array.from({ length: 70 }, (_, i) => ({ sign: sign(() => {}, pk(i + 1)), bag: { created_at: T + i, id: pk(i + 1) } }))
const followed = { sign: sign(() => {}, pk(500)), bag: { created_at: T + 999, id: pk(500) } }
const signRecords = [...manySigns, followed].map(({ sign: s }) => stand(s.pubkey, T, `Name ${parseInt(s.pubkey, 16)}`))
const bound = N.drawSigns([...manySigns, followed], signRecords, NOW, verdictOf, { viewer: V, follows: new Set([pk(500)]) })
check(bound.checked === 64 && bound.drawn.length === 64 && bound.drawn[0].owner === pk(500), 'at most 64 signs, follows first')
const sign_bound = {
  note: 'Seventy strangers\' Lattice signs in one Grid, bag i written at T + i - 1, and a followed owner\'s (owner 500) in the newest bag; every record\'s proof passes (stand-ins). A reader checks at most 64 signs of one tier in a Grid: the follow\'s first, then the strangers\' oldest bag first.',
  checked: bound.checked, drawn: bound.drawn.length, first_drawn: bound.drawn[0].owner, last_drawn: bound.drawn[bound.drawn.length - 1].owner,
}

// ---------- 11. the mute, and the size bound ----------
const mute = { note: 'The private mute item for one owner\'s record of the Lattice, beside the sealed tiers\' marker tags.', tag: N.muteTag(OWNER, D20), private_items_plaintext: JSON.stringify([N.muteTag(OWNER, D20)]) }
const worst = (() => {
  const R30 = region(30), g = N.nameGeometry(30, R30.base)
  const e = {
    id: 'f'.repeat(64), pubkey: 'f'.repeat(64), created_at: 9999999999, kind: N.RECORD_KIND,
    tags: [['d', 'f'.repeat(64)], ['version', '1'], ['tier', '30'], ['base', 'f'.repeat(64)], ['title', '😀'.repeat(32)], ['placed', '9999999999'],
      ['proof', 'f'.repeat(64)], ['mn', 'f'.repeat(16)], ['mp', 'f'.repeat(N.mpLength(g.depth))], ['alt', '"'.repeat(280)]],
    content: '😀'.repeat(280), sig: 'f'.repeat(128),
  }
  const real = { ...e, created_at: NOW, tags: e.tags.map((t) => (t[0] === 'd' ? ['d', N.nameLookup(30, R30.base)] : t[0] === 'base' ? ['base', R30.base] : t[0] === 'placed' ? ['placed', String(NOW)] : t)) }
  check(N.checkRecord(real, NOW).ok, 'the worst record keeps every rule')
  const json = Buffer.byteLength(JSON.stringify(e))
  const message = json + Buffer.byteLength('["EVENT",]')
  // A relay that escapes more than NIP-01: each 4-byte character as a pair of \u escapes (12 bytes, 8 more),
  // and each alt byte as a 6-byte \u escape (the alt's 280 quotation marks are 560 bytes in NIP-01's JSON).
  const escaped = json + 8 * (32 + 280) + (6 * 280 - 2 * 280)
  return {
    note: 'The longest valid standing Sector record as a full event in JSON (id, pubkey, created_at, kind, tags, content and sig): every value at its longest, the title and description of 4-byte characters, and an alt of 280 quotation marks, each escaped to 2 bytes. A relay that writes a 4-byte character as a pair of \\u escapes and every alt character as a 6-byte escape counts more. An EVENT message, ["EVENT",<event>], adds 10 bytes.',
    event_json_bytes: json, event_message_bytes: message, escaped_relay_bytes: escaped, escaped_event_message_bytes: escaped + (message - json), mp_length: N.mpLength(g.depth), relay_cap_bytes: 36864,
  }
})()
check(worst.escaped_event_message_bytes < 36864 && 36864 - worst.escaped_event_message_bytes < 4096, 'the cap is the next multiple of 4,096 above the worst record')
// An alt of 280 quotation marks keeps the alt rules.
check(N.altProblem('"'.repeat(280)) === null, 'the worst alt is a valid alt')

console.log(JSON.stringify({
  about: 'Test vectors for DECK-0010 §8.19.12, public name records (kind 33346) for the Lattice (h20), Nexus (h24) and Sector (h30) tiers. Not normative: where they disagree with the DECK, the DECK is right. Signatures are left out; ids are NIP-01 ids of the unsigned events. Primes, residues, bases, budgets and prices are decimal strings.',
  constants, hop_crosscheck, lookups, seeds, proof_h20, checks_h20, verifier, derived, records, order, fetches, cap, relay: relayCases, signs, draw, sign_bound, mute, size_bound: worst,
}, null, 2))
log('done')
