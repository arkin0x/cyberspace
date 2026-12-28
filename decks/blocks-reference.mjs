// DECK-0009 (Blocks) reference implementation, ground revisions 2, 3, 4 and 5 (revision 2 is the generator of ONOSENDAI #916, src/lib/terrain/generate.ts at 2429f16c). Node 18 or later, no dependencies beyond node:crypto.
//
// Not normative: where this file disagrees with DECK-0009-blocks.md, the DECK is right and this file is a bug.
// Every value that decides a block is an integer, and every intermediate value is below 2^53, so JavaScript
// numbers are exact here. A port uses 64-bit integers (or Python ints) and floor division on non-negative values.

import { createHash } from 'node:crypto'

const enc = new TextEncoder()

// ---------------------------------------------------------------------------------------------------------------
// Constants (DECK-0009 §1, §3)

export const AXIS_BITS = 85n
export const AXIS_MASK = (1n << AXIS_BITS) - 1n
export const CHUNK_HEIGHT = 5
export const N = 32
export const CELLS = 32768
export const TERRAIN_DOMAIN_V2 = enc.encode('CYBERSPACE_TERRAIN_K_V2')
export const SURVEY_DOMAIN = enc.encode('CYBERSPACE_BLOCKS_SURVEY_V1')
export const LAYER_MAX_BYTES = 240000
export const COBUILDERS_MAX = 64
export const ALT_MAX_BYTES = 280
export const FUTURE_SLACK_SECONDS = 600
export const PALETTE_MAX = 256

// §3.6 Smoothstep weights in 512ths, for a lattice spacing of 8 at fractions 0..8.
export const W8 = [0, 22, 80, 162, 256, 350, 432, 490, 512]
// §3.6 Smoothstep weights in 2^21ths, for the 128 lattice at fractions 0..128.
export const W128 = (f) => 384 * f * f - 2 * f * f * f

// §3.8 Open space thresholds (unchanged since revision 1).
export const EMPTY_THR = [1337, 1323, 1308, 1294, 1280, 1266, 1253, 1239, 1225, 1211, 1196, 1182, 1168, 1153, 1138, 1123, 1108]

/** §3.10 Revision 2, the revision this file's layer vectors are written against (`ground: 2`). */
export const GROUND_REVISION = 2
/** §3.10 Every revision this file computes: 2, 3 and 4 (frozen) and 5. A writer surveys a fresh chunk at the newest. */
export const GROUND_REVISIONS = [2, 3, 4, 5]
export const NEWEST_GROUND_REVISION = 5
/** §3.10a Open ground: the `ground` of a developed plane, a base with every cell empty. Not a revision of §3.2 to §3.9. */
export const OPEN_GROUND = 0
/** Every `ground` this file reads on a surveyed plane: open ground and the four revisions. */
export const GROUND_VALUES = [OPEN_GROUND, 2, 3, 4, 5]

// §2.3 Block ids.
export const ID = {
  GRIDSTONE: 1, UMBERSLATE: 2, DRIFTSILT: 3, MOSSVEIL: 4, RUSTBAND: 5, FROSTSHALE: 6, CINDERROCK: 7, PRISMITE: 8,
  BASALTINE: 9, RIMEGLASS: 10, TIDEWATER: 11, MAGMAFLOW: 12, LUMENWOOD: 13, CANOPY: 14,
  FERROVEIN: 40, COBALTINE: 41, GLOWCORE: 42, GIBSONITE: 43,
  RELIC: 192, VOIDPEARL: 193, AURORIC: 194, CHRONITE: 195, SINGULARITY: 196, GENESIS: 197,
}

// §3.9 Families, revision 2: strata as [id, weight], top (over open air), speckle (the fleck).
export const FAMILIES = [
  { name: 'temperate', strata: [[1, 25], [2, 18], [5, 9]], top: 4, speckle: 2 },
  { name: 'dune', strata: [[1, 47], [2, 34], [5, 17], [3, 3]], top: 3, speckle: 5 },
  { name: 'frozen', strata: [[1, 40], [2, 29], [5, 15], [6, 8], [10, 8]], top: 6, speckle: 2 },
  { name: 'volcanic', strata: [[1, 37], [2, 27], [5, 13], [7, 13], [9, 9]], top: 7, speckle: 5 },
  { name: 'crystal', strata: [[1, 43], [2, 31], [5, 16], [6, 10]], top: 6, speckle: 8 },
  { name: 'karst', strata: [[1, 25], [2, 18], [5, 9], [3, 11]], top: 4, speckle: 3 },
]

// §3.9 Feature thresholds: a 32-bit draw below t places the feature; minK is the least K of the costliest cube.
export const FEATURES = {
  magma: { t: 536870912, minK: 11 },
  trees: { t: 1460288880, minK: 0 },
  ferrovein: { t: 3865470566, minK: 0 },
  cobaltine: { t: 2233382993, minK: 6 },
  prismite: { t: 1395864371, minK: 9 },
  glowcore: { t: 429496729, minK: 10 },
}
/** §3.9 Revision 3 changes only these rolls: Glowcore from K 8 at a higher chance, and the cinder vent. */
export const FEATURES_R3 = { ...FEATURES, glowcore: { t: 515396076, minK: 8 }, cinder: { t: 1803886264, minK: 0 } }
/** §3.9 Tidewater's threshold from the sum of the 64 cube K. */
export const poolThreshold = (sumK) => Math.min(2576980377, Math.max(214748364, (768 - sumK) * 4194304))
/** §3.9 The rare band, in order: [id, least K of the costliest cube, threshold]. */
export const RARE = [[193, 11, 22375156], [194, 11, 11187578], [195, 12, 11179861], [43, 12, 7453240], [196, 13, 11799360], [192, 13, 7866240], [197, 14, 22053747]]
/** §3.9 How the rare thresholds were set (non-normative): the target per surveyed chunk, and the measured share of chunks whose costliest cube reaches each K. */
export const RARE_TARGET = { 193: 1 / 500, 194: 1 / 1000, 195: 1 / 2000, 43: 1 / 3000, 196: 1 / 5000, 192: 1 / 7500, 197: 1 / 10000 }
export const MAXK_AT_LEAST = [1, 1, 1, 1, 0.999995, 0.999705, 0.996205, 0.979775, 0.92474, 0.802875, 0.607995, 0.383905, 0.192085, 0.0728, 0.019475, 0.003215, 0.000215]

/** §3.9 Hardness, revision 4: how far a cube's K is from the middle of its range, |K - 8|, 0 to 8. */
export const hardness = (k) => Math.abs(k - 8)
/**
 * §3.9 The rare band, revision 4, in order: [id, least hardness of the most extreme cube, threshold]. The integers are
 * the rule; RARE_HOURS_R4, SURVEYS_PER_HOUR, HUNT_MINUTES and hardnessThreshold below are how they were chosen.
 */
export const RARE_R4 = [[193, 3, 215037240], [194, 3, 93182804], [195, 4, 87424612], [43, 4, 42387690], [196, 5, 55541974], [192, 5, 27565276], [197, 6, 52056572]]
/**
 * §3.9 Revision 5 places the rare band and starts Glowcore by a weighted draw over every tied cube (pickCell in
 * generateChunk): a cell on the chunk's outer layer (x, y or z is 0 or 31) weighs OUTER_WEIGHT_R5, any other cell
 * INNER_WEIGHT_R5. The rare band keeps revision 4's gates and thresholds (RARE_R4), and Glowcore keeps revision 3's roll.
 */
export const OUTER_WEIGHT_R5 = 1
export const INNER_WEIGHT_R5 = 2
/** Whether a cell is on the chunk's outer layer: one of its local coordinates is 0 or 31. */
export const onOuterLayer = (o) => { const x = o & 31, z = (o >> 5) & 31, y = o >> 10; return x === 0 || x === 31 || y === 0 || y === 31 || z === 0 || z === 31 }
/** §3.9 How the revision 4 thresholds were set (non-normative): the owner's doubling curve, average hours of active surveying and hunting to hold one. */
export const RARE_HOURS_R4 = { 193: 2, 194: 4, 195: 8, 43: 16, 196: 32, 192: 64, 197: 128 }
/**
 * The pace the hours were turned into chunks with (non-normative, measured from the owner's own play of 2026-11-25 to
 * 2026-12-06): chunks surveyed per hour of active play, and the minutes a hunt inside a chunk that holds the block takes.
 * Both are re-measured later, once clients time play inside a chunk; new values give new thresholds, which is a new revision.
 */
export const SURVEYS_PER_HOUR = 17
export const HUNT_MINUTES = 30
/** The revision 4 target per surveyed chunk, as "1 in N": N = SURVEYS_PER_HOUR x (hours - the hunt), rounded up. */
export const rareOneInR4 = (id) => Math.ceil(SURVEYS_PER_HOUR * (RARE_HOURS_R4[id] - HUNT_MINUTES / 60))
export const RARE_TARGET_R4 = Object.fromEntries(Object.keys(RARE_HOURS_R4).map((id) => [id, 1 / rareOneInR4(Number(id))]))

// The share of chunks whose most extreme cube reaches each hardness, computed exactly. A cube's K is the popcount of
// 16 bits: 12 come from the 2^7, 2^9 and 2^11 digests, which every cube of a chunk shares (a chunk lies inside one cell
// of 2^7), and 4 from the cube's own 2^3 digest. So K = S + n, S binomial(12) for the chunk and n binomial(4) for each
// of its 64 cubes, independently. As exact fractions over 4096 x 16^64:
const binom = (n, k) => { let r = 1n; for (let i = 0n; i < BigInt(k); i++) r = (r * BigInt(n - Number(i))) / (i + 1n); return r }
function hardnessShareFraction(h) {
  const all = 16n ** 64n
  let num = 0n
  for (let s = 0; s <= 12; s++) {
    let below = 0n // the cube nibbles n (out of 16) whose K = s + n has a hardness under h
    for (let n = 0; n <= 4; n++) if (Math.abs(s + n - 8) < h) below += binom(4, n)
    num += binom(12, s) * (all - below ** 64n)
  }
  return [num, 4096n * all]
}
/** The share of chunks whose most extreme cube has a hardness of at least h (index h, 0..8), exact to double precision. */
export const HARDNESS_AT_LEAST = Array.from({ length: 9 }, (_, h) => { const [n, d] = hardnessShareFraction(h); return Number((n * 10n ** 18n) / d) / 1e18 })
/** floor(2^32 x (1 / oneIn) / share of hardness h), in exact integer arithmetic: the threshold that makes the chance per surveyed chunk 1 in oneIn. */
export function hardnessThreshold(h, oneIn) {
  const [n, d] = hardnessShareFraction(h)
  return Number(((1n << 32n) * d) / (BigInt(oneIn) * n))
}
/** §3.3 Bytes of the feature stream after the fine stream. */
export const FEATURE_BYTES = 8192

// §2.3 The initial registry: global id -> [name, role, suggested base colour, suggested accent colour] (colours non-normative).
export const REGISTRY = {
  0: ['empty', 'no block', null, null],
  1: ['Gridstone', 'common bulk rock', '#555e60', '#80898c'],
  2: ['Umberslate', 'darker rock', '#1d3547', '#6f8ea0'],
  3: ['Driftsilt', 'soft fill', '#946100', '#cc8f00'],
  4: ['Mossveil', 'surface skin', '#00ba67', '#00f39e'],
  5: ['Rustband', 'banded rock', '#943300', '#f47000'],
  6: ['Frostshale', 'pale rock', '#c8f5ff', '#5d6769'],
  7: ['Cinderrock', 'volcanic rock', '#1a0f24', '#ff3300'],
  8: ['Prismite', 'crystalline vein, glows', '#a24bff', '#e1bcff'],
  9: ['Basaltine', 'dark rock round Magmaflow', '#22232b', '#5b6070'],
  10: ['Rimeglass', 'clear frozen rock', '#a9e8ff', '#e6fbff'],
  11: ['Tidewater', 'liquid, clear, walked through', '#1d5fd6', '#6fb4ff'],
  12: ['Magmaflow', 'liquid, glows, walked through', '#ff5a00', '#ffd040'],
  13: ['Lumenwood', 'tree trunk, glows', '#4a3020', '#7dffcf'],
  14: ['Canopy glass', 'tree crown, clear', '#1fa860', '#9dffc8'],
  40: ['Ferrovein', 'common metallic vein', '#555e60', '#e7a800'],
  41: ['Cobaltine', 'uncommon vein', '#1d3547', '#5a9bff'],
  42: ['Glowcore', 'rare vein, glows', '#15191a', '#00e5ff'],
  43: ['Gibsonite', 'very rare single block, glows', '#4b0058', '#ff00ff'],
  192: ['Relic shard', 'very rare single block, glows', '#5c0010', '#ff3b6b'],
  193: ['Voidpearl', 'rare single block, glows', '#0a0614', '#b48cff'],
  194: ['Auroric', 'rare single block, glows', '#103040', '#6dffd8'],
  195: ['Chronite', 'rare single block, glows', '#202836', '#ffe08a'],
  196: ['Singularity core', 'very rare single block, glows', '#000000', '#ffffff'],
  197: ['Genesis shard', 'rarest single block, glows', '#fff4d6', '#ffc23a'],
}

// ---------------------------------------------------------------------------------------------------------------
// Primitives (CYBERSPACE_V2.md §2.3, §4.6, §5.2, §5.5)

export function sha256(...parts) {
  const h = createHash('sha256')
  for (const p of parts) h.update(p)
  return new Uint8Array(h.digest())
}
export const hex = (b) => Buffer.from(b).toString('hex')
export const unhex = (s) => new Uint8Array(Buffer.from(s, 'hex'))

export function xyzToCoord(x, y, z, plane = 0) {
  let c = BigInt(plane & 1)
  for (let i = 0n; i < AXIS_BITS; i++) {
    c |= ((z >> i) & 1n) << (1n + i * 3n)
    c |= ((y >> i) & 1n) << (2n + i * 3n)
    c |= ((x >> i) & 1n) << (3n + i * 3n)
  }
  return c
}
export function coordToXyz(c) {
  const plane = Number(c & 1n)
  let x = 0n, y = 0n, z = 0n
  for (let i = 0n; i < AXIS_BITS; i++) {
    z |= ((c >> (1n + i * 3n)) & 1n) << i
    y |= ((c >> (2n + i * 3n)) & 1n) << i
    x |= ((c >> (3n + i * 3n)) & 1n) << i
  }
  return { x, y, z, plane }
}
export function be(n, len) {
  const b = new Uint8Array(len)
  let v = BigInt(n)
  for (let i = len - 1; i >= 0; i--) { b[i] = Number(v & 0xffn); v >>= 8n }
  return b
}
export function intToBytesBeMin(n) {
  if (n === 0n) return new Uint8Array([0])
  const len = Math.ceil(n.toString(2).length / 8)
  return be(n, len)
}
export const cantorPair = (a, b) => { const s = a + b; return (s * (s + 1n)) / 2n + b }
export function subtreeCantor(base, h) {
  let v = []
  for (let i = 0n; i < (1n << BigInt(h)); i++) v.push(base + i)
  for (let l = 0; l < h; l++) { const n = []; for (let i = 0; i < v.length; i += 2) n.push(cantorPair(v[i], v[i + 1])); v = n }
  return v[0]
}
const popcount4 = (n) => (n & 1) + ((n >> 1) & 1) + ((n >> 2) & 1) + ((n >> 3) & 1)

// The terrain digest of the aligned 2^bits cell containing (x, y, z) on plane (CYBERSPACE_V2.md §5.2 step 1).
const tdCache = new Map()
export function terrainDigest(bits, x, y, z, plane) {
  const s = BigInt(bits)
  const bx = (x >> s) << s, by = (y >> s) << s, bz = (z >> s) << s
  const key = `${bits}:${bx}:${by}:${bz}:${plane}`
  let d = tdCache.get(key)
  if (!d) {
    d = sha256(TERRAIN_DOMAIN_V2, new Uint8Array([bits]), be(xyzToCoord(bx, by, bz, plane), 32))
    if (tdCache.size > 100000) tdCache.clear()
    tdCache.set(key, d)
  }
  return d
}
export function terrainK(x, y, z, plane) {
  let k = 0
  for (const b of [3, 7, 9, 11]) k += popcount4(terrainDigest(b, x, y, z, plane)[0] & 15)
  return k
}

// ---------------------------------------------------------------------------------------------------------------
// ChaCha20 (RFC 8439 §2.3, §2.4): the keystream for a 32-byte key, a 12-byte zero nonce and an initial counter of 0.

function rotl(v, c) { return ((v << c) | (v >>> (32 - c))) >>> 0 }
export function chacha20Keystream(key, length) {
  const k = new Uint32Array(8)
  for (let i = 0; i < 8; i++) k[i] = key[4 * i] | (key[4 * i + 1] << 8) | (key[4 * i + 2] << 16) | (key[4 * i + 3] << 24)
  const out = new Uint8Array(length)
  const st = new Uint32Array(16), x = new Uint32Array(16)
  const qr = (a, b, c, d) => {
    x[a] = (x[a] + x[b]) >>> 0; x[d] = rotl(x[d] ^ x[a], 16)
    x[c] = (x[c] + x[d]) >>> 0; x[b] = rotl(x[b] ^ x[c], 12)
    x[a] = (x[a] + x[b]) >>> 0; x[d] = rotl(x[d] ^ x[a], 8)
    x[c] = (x[c] + x[d]) >>> 0; x[b] = rotl(x[b] ^ x[c], 7)
  }
  for (let block = 0; block * 64 < length; block++) {
    st[0] = 0x61707865; st[1] = 0x3320646e; st[2] = 0x79622d32; st[3] = 0x6b206574
    for (let i = 0; i < 8; i++) st[4 + i] = k[i]
    st[12] = block; st[13] = 0; st[14] = 0; st[15] = 0
    x.set(st)
    for (let r = 0; r < 10; r++) {
      qr(0, 4, 8, 12); qr(1, 5, 9, 13); qr(2, 6, 10, 14); qr(3, 7, 11, 15)
      qr(0, 5, 10, 15); qr(1, 6, 11, 12); qr(2, 7, 8, 13); qr(3, 4, 9, 14)
    }
    for (let i = 0; i < 16; i++) {
      const v = (x[i] + st[i]) >>> 0
      for (let b = 0; b < 4; b++) { const o = block * 64 + 4 * i + b; if (o < length) out[o] = (v >>> (8 * b)) & 0xff }
    }
  }
  return out
}

// ---------------------------------------------------------------------------------------------------------------
// Chunks (§1.2)

/** Cell index: x fastest, then z, then y. */
export const cellIndex = (x, y, z) => x + 32 * z + 1024 * y
export const wrap = (v) => v & AXIS_MASK

/** The h5 chunk containing a coordinate, and its region integer, key and lookup id (CYBERSPACE_V2.md §4.7, §7.2). */
export function chunkOf(x, y, z, plane) {
  return { X: (x >> 5n) << 5n, Y: (y >> 5n) << 5n, Z: (z >> 5n) << 5n, P: plane }
}
export function chunkRegion(X, Y, Z) {
  const n = cantorPair(cantorPair(subtreeCantor(X, 5), subtreeCantor(Y, 5)), subtreeCantor(Z, 5))
  const key = sha256(intToBytesBeMin(n))
  return { regionN: n, key, lookupId: sha256(key) }
}

// ---------------------------------------------------------------------------------------------------------------
// The generated ground (§3)

/** §3.2 The survey seed. Never sha256(root) alone, which is the region key. */
export function surveySeed(X, Y, Z, P) {
  const { regionN } = chunkRegion(X, Y, Z)
  return sha256(SURVEY_DOMAIN, new Uint8Array([P & 1]), intToBytesBeMin(regionN))
}
/** §3.3 The fine stream: 32,768 bytes, one per cell. */
export function fineStream(X, Y, Z, P) { return chacha20Keystream(surveySeed(X, Y, Z, P), CELLS) }

/** §3.4 and §3.5 The lattices. */
export function lattices(X, Y, Z, P) {
  const A = { K16: new Array(125), cave: new Array(125), tun: new Array(125), vein: new Array(125), veinT: new Array(125), d3: new Array(125), K: new Array(125) }
  for (let j = 0; j < 5; j++) for (let k = 0; k < 5; k++) for (let i = 0; i < 5; i++) {
    const cx = wrap(X + BigInt(8 * i)), cy = wrap(Y + BigInt(8 * j)), cz = wrap(Z + BigInt(8 * k))
    const d3 = terrainDigest(3, cx, cy, cz, P)
    const K = terrainK(cx, cy, cz, P)
    const a = i + 5 * (k + 5 * j)
    A.d3[a] = d3; A.K[a] = K; A.K16[a] = 16 * K
    A.cave[a] = d3[1]; A.tun[a] = d3[2]; A.vein[a] = d3[3]; A.veinT[a] = d3[4]
  }
  const B = { veinD: new Array(729), caveD: new Array(729) }
  for (let j = 0; j < 9; j++) for (let k = 0; k < 9; k++) for (let i = 0; i < 9; i++) {
    const d3 = A.d3[(i >> 1) + 5 * ((k >> 1) + 5 * (j >> 1))]
    const sub = (i & 1) | ((j & 1) << 1) | ((k & 1) << 2)
    const b = i + 9 * (k + 9 * j)
    B.veinD[b] = d3[5 + sub]; B.caveD[b] = d3[13 + sub]
  }
  const Ox = (X >> 7n) << 7n, Oy = (Y >> 7n) << 7n, Oz = (Z >> 7n) << 7n
  const G = { big: new Array(8), warp: new Array(8), gx: new Array(8), gy: new Array(8), gz: new Array(8), ox: Number(X - Ox), oy: Number(Y - Oy), oz: Number(Z - Oz) }
  for (let c = 0; c < 8; c++) {
    const d7 = terrainDigest(7, wrap(Ox + BigInt(128 * (c & 1))), wrap(Oy + BigInt(128 * ((c >> 1) & 1))), wrap(Oz + BigInt(128 * ((c >> 2) & 1))), P)
    G.big[c] = d7[1]; G.warp[c] = d7[2]; G.gx[c] = d7[3]; G.gy[c] = d7[4]; G.gz[c] = d7[5]
  }
  return { A, B, G, d9: terrainDigest(9, X, Y, Z, P), d11: terrainDigest(11, X, Y, Z, P) }
}

/** §3.6 lerp: floor((a * (2^sh - w) + b * w) / 2^sh), every value non-negative. */
export const lerp = (a, b, w, sh) => Math.floor((a * (2 ** sh - w) + b * w) / 2 ** sh)

function latt(u, s) {
  const n = 32 / s
  let j = Math.floor(u / s); if (j > n - 1) j = n - 1
  const f = u - s * j
  return [j, s === 8 ? W8[f] : W8[2 * f]]
}
/** §3.6 Trilinear value at local (x, y, z), each 0..32, on a lattice of side m and spacing s. Order: x, then z, then y. */
export function tri(arr, s, x, y, z) {
  const m = 32 / s + 1
  const [i, wx] = latt(x, s), [j, wy] = latt(y, s), [k, wz] = latt(z, s)
  const c = (di, dj, dk) => arr[(i + di) + m * ((k + dk) + m * (j + dj))]
  const a0 = lerp(c(0, 0, 0), c(1, 0, 0), wx, 9), a1 = lerp(c(0, 0, 1), c(1, 0, 1), wx, 9)
  const a2 = lerp(c(0, 1, 0), c(1, 1, 0), wx, 9), a3 = lerp(c(0, 1, 1), c(1, 1, 1), wx, 9)
  const b0 = lerp(a0, a1, wz, 9), b1 = lerp(a2, a3, wz, 9)
  return lerp(b0, b1, wy, 9)
}
/** §3.6 The 128 lattice: corners c = dx | dy << 1 | dz << 2, fractions ox + x etc. in 0..128. */
export function tri128(v, G, x, y, z) {
  const wx = W128(G.ox + x), wy = W128(G.oy + y), wz = W128(G.oz + z)
  const a0 = lerp(v[0], v[1], wx, 21), a1 = lerp(v[4], v[5], wx, 21)
  const a2 = lerp(v[2], v[3], wx, 21), a3 = lerp(v[6], v[7], wx, 21)
  const b0 = lerp(a0, a1, wz, 21), b1 = lerp(a2, a3, wz, 21)
  return lerp(b0, b1, wy, 21)
}

/** §3.7 The fields of one cell, y in 0..32. */
export function cellFields(L, x, y, z, fine) {
  const cave8 = tri(L.A.cave, 8, x, y, z), cave4 = tri(L.B.caveD, 4, x, y, z), tun8 = tri(L.A.tun, 8, x, y, z)
  const big = tri128(L.G.big, L.G, x, y, z)
  const kS = tri(L.A.K16, 8, x, y, z)
  const D = 5 * cave8 + 2 * cave4 + 2 * big + fine
  const k0 = Math.min(15, kS >> 4), t = kS - 16 * k0
  const thr = Math.floor((EMPTY_THR[k0] * (16 - t) + EMPTY_THR[k0 + 1] * t) / 16)
  const tunnel = Math.abs(tun8 - 128) < 9 && Math.abs(cave4 - 128) < 16
  return { cave8, cave4, tun8, big, kS, D, thr, tunnel, solid: D >= thr && !tunnel }
}

/** §3.9 Soft strata borders: the warped cells whose 2^9 and 2^11 digests decide a cell's band and family. */
export function strataWarp(L, x, y, z, fineByte) {
  const gx = tri128(L.G.gx, L.G, x, y, z) - 128, gy = tri128(L.G.gy, L.G, x, y, z) - 128, gz = tri128(L.G.gz, L.G, x, y, z) - 128
  const c = tri(L.B.caveD, 4, x, y, z) - 128, f = fineByte - 128
  return {
    w9: [(gx * 44 + c * 8 + f * 5) >> 8, (gy * 44 - c * 8 + f * 5) >> 8, (gz * 44 + c * 8 - f * 5) >> 8],
    w11: [(gz * 120 + c * 16 + f * 5) >> 8, (gx * 120 + c * 8 + f * 5) >> 8, (gy * 120 - c * 16 - f * 5) >> 8],
  }
}
export function strataAt(L, X, Y, Z, P, x, y, z, fineByte) {
  const { w9, w11 } = strataWarp(L, x, y, z, fineByte)
  const at = (w) => [wrap(X + BigInt(x + w[0])), wrap(Y + BigInt(y + w[1])), wrap(Z + BigInt(z + w[2]))]
  const [a, b, c] = at(w9), [d, e, f] = at(w11)
  return { d9: terrainDigest(9, a, b, c, P), d11: terrainDigest(11, d, e, f, P), w9, w11 }
}

/** §3.9 A band's kind: the hash's high half over the family's total weight. */
export function pickStratum(strata, h) {
  let total = 0
  for (const [, w] of strata) total += w
  let r = (h >>> 16) % total
  for (const [id, w] of strata) { if (r < w) return id; r -= w }
  return strata[0][0]
}

/** §3.3 The feature stream: draws read in a fixed order; a byte past the end reads 0. */
class Draws {
  constructor(b) { this.b = b; this.i = 0; this.log = [] }
  u8() { return this.i < this.b.length ? this.b[this.i++] : 0 }
  u32() { return ((this.u8() << 24) | (this.u8() << 16) | (this.u8() << 8) | this.u8()) >>> 0 }
  chance(t) { return this.u32() < t }
}

const RARE_IDS = new Set([192, 193, 194, 195, 43, 196, 197])

/** §3 The generated ground of one chunk, revision 2, 3, 4 or 5: a Uint8Array of 32,768 global ids (every generated id is below 256). */
export function generateChunk(X, Y, Z, P, detail = false, revision = 2) {
  if (!GROUND_REVISIONS.includes(revision)) throw new Error('ground: revision ' + revision + ' is not implemented')
  const L = lattices(X, Y, Z, P)
  const stream = chacha20Keystream(surveySeed(X, Y, Z, P), CELLS + FEATURE_BYTES)
  const fine = stream.subarray(0, CELLS)
  const draws = new Draws(stream.subarray(CELLS))
  const fineAbove = fineStream(X, wrap(Y + 32n), Z, P)
  const solid = new Uint8Array(32 * 33 * 32)
  const sIdx = (x, y, z) => x + 32 * z + 1024 * y
  for (let y = 0; y <= 32; y++) for (let z = 0; z < 32; z++) for (let x = 0; x < 32; x++) {
    const f = y < 32 ? fine[cellIndex(x, y, z)] : fineAbove[cellIndex(x, 0, z)]
    solid[sIdx(x, y, z)] = cellFields(L, x, y, z, f).solid ? 1 : 0
  }
  const yBase = Number(Y & 0xffffffn)
  const out = new Uint8Array(CELLS)
  // §3.9 Rock.
  for (let y = 0; y < 32; y++) for (let z = 0; z < 32; z++) for (let x = 0; x < 32; x++) {
    const o = cellIndex(x, y, z)
    if (!solid[sIdx(x, y, z)]) continue
    const st = strataAt(L, X, Y, Z, P, x, y, z, fine[o])
    const fam = FAMILIES[st.d11[1] % FAMILIES.length]
    const T = 3 + (st.d9[2] % 8)
    const warp = tri128(L.G.warp, L.G, x, y, z)
    const cave4 = tri(L.B.caveD, 4, x, y, z)
    const veinT = tri(L.A.veinT, 8, x, y, z)
    const warpOff = Math.floor((warp * 18) / 256) + Math.floor((veinT * 8) / 256) + Math.floor((cave4 * 4) / 256)
    const band = Math.floor((yBase + y + warpOff) / T)
    const h = Math.imul(band ^ (st.d9[3] << 8), 0x9e3779b1) >>> 0
    let id = pickStratum(fam.strata, h)
    if (fine[o] < 6) id = fam.speckle
    if (!solid[sIdx(x, y + 1, z)]) id = fam.top
    out[o] = id
  }
  const rock = out.slice() // the rock alone, before features (for the vectors)
  const fam0 = FAMILIES[L.d11[1] % FAMILIES.length]
  // §3.9 Features: the costliest cube, and (revision 4's rare band) the most extreme cube.
  let maxK = -1, maxCube = 0, sumK = 0, maxH = -1, extremeK = -1, extremeCube = 0
  for (let cy = 0; cy < 4; cy++) for (let cz = 0; cz < 4; cz++) for (let cx = 0; cx < 4; cx++) {
    const k = L.A.K[cx + 5 * (cz + 5 * cy)]
    sumK += k
    if (k > maxK) { maxK = k; maxCube = cx + 4 * (cz + 4 * cy) }
    // The greatest hardness; at equal hardness the higher K; at equal K the first cube in order.
    const h = hardness(k)
    if (h > maxH || (h === maxH && k > extremeK)) { maxH = h; extremeK = k; extremeCube = cx + 4 * (cz + 4 * cy) }
  }
  const kOf = (x, y, z) => L.A.K[(x >> 3) + 5 * ((z >> 3) + 5 * (y >> 3))]
  const isRock = (o) => { const id = out[o]; return id !== 0 && id !== ID.TIDEWATER && id !== ID.MAGMAFLOW && id !== ID.LUMENWOOD && id !== ID.CANOPY && !RARE_IDS.has(id) }
  // The first rock from a drawn cell of a cube (the costliest, or revision 4's most extreme), round the cube in index order.
  const rockInCube = (cube) => {
    const cx = 8 * (cube & 3), cz = 8 * ((cube >> 2) & 3), cy = 8 * (cube >> 4)
    const start = ((draws.u8() << 8) | draws.u8()) & 511
    for (let i = 0; i < 512; i++) {
      const c = (start + i) & 511
      const o = cellIndex(cx + (c & 7), cy + (c >> 6), cz + ((c >> 3) & 7))
      if (isRock(o)) return o
    }
    return -1
  }
  const rockInCostliest = () => rockInCube(maxCube)
  const fired = []
  const branches = []
  // Revision 5: a weighted draw among every cell, in index order, that lies in one of the cubes `inCubes` names and
  // passes accept, a cell on the chunk's outer layer weighing 1 and any other 2. It reads one u32 first, whatever the
  // candidates; with none it gives -1. `picks` records each draw for the vectors.
  const cubeOfCell = (o) => ((o & 31) >> 3) + 4 * ((((o >> 5) & 31) >> 3) + 4 * ((o >> 10) >> 3))
  const cubeK = (c) => L.A.K[(c & 3) + 5 * (((c >> 2) & 3) + 5 * (c >> 4))]
  const picks = []
  const pickCell = (inCubes, accept, what) => {
    const r = draws.u32()
    let total = 0, n = 0, outer = 0
    for (let o = 0; o < CELLS; o++) {
      if (!inCubes(cubeOfCell(o)) || !accept(o)) continue
      const w = onOuterLayer(o) ? OUTER_WEIGHT_R5 : INNER_WEIGHT_R5
      total += w; n++; if (w === OUTER_WEIGHT_R5) outer++
    }
    let at = -1
    if (total > 0) {
      let m = r % total
      for (let o = 0; o < CELLS && at < 0; o++) {
        if (!inCubes(cubeOfCell(o)) || !accept(o)) continue
        const w = onOuterLayer(o) ? OUTER_WEIGHT_R5 : INNER_WEIGHT_R5
        if (m < w) at = o
        else m -= w
      }
    }
    picks.push({ what, candidates: n, outer_layer_candidates: outer, total_weight: total, u32: r, r: total > 0 ? r % total : null, cell: at < 0 ? null : { x: at & 31, y: at >> 10, z: (at >> 5) & 31, outer_layer: onOuterLayer(at), cube: cubeOfCell(at) } })
    return at
  }
  const F = revision >= 3 ? FEATURES_R3 : FEATURES
  // 1. Magmaflow.
  if (fam0.name === 'volcanic' && maxK >= F.magma.minK && draws.chance(F.magma.t)) {
    const at = rockInCostliest()
    if (at >= 0) {
      fired.push('magma')
      const cx = at & 31, cz = (at >> 5) & 31, cy = at >> 10
      const rx = 1 + (draws.u8() % 3), ry = 1 + (draws.u8() % 2), rz = 1 + (draws.u8() % 3)
      const inside = (dx, dy, dz, ax, ay, az) => dx * dx * ay * ay * az * az + dy * dy * ax * ax * az * az + dz * dz * ax * ax * ay * ay <= ax * ax * ay * ay * az * az
      for (let dy = -ry - 2; dy <= ry + 2; dy++) for (let dz = -rz - 2; dz <= rz + 2; dz++) for (let dx = -rx - 2; dx <= rx + 2; dx++) {
        const x = cx + dx, y = cy + dy, z = cz + dz
        if (x < 0 || y < 0 || z < 0 || x > 31 || y > 31 || z > 31) continue
        const o = cellIndex(x, y, z)
        if (!isRock(o)) continue
        if (inside(dx, dy, dz, rx, ry, rz)) out[o] = kOf(x, y, z) >= F.magma.minK ? ID.MAGMAFLOW : ID.BASALTINE
        else if (inside(dx, dy, dz, rx + 2, ry + 2, rz + 2)) out[o] = ID.BASALTINE
      }
    }
  }
  // 2. Tidewater.
  if (draws.chance(poolThreshold(sumK))) {
    for (let t = 0; t < 8; t++) {
      const px = draws.u8() & 31, pz = draws.u8() & 31, r = 2 + (draws.u8() % 5)
      let floor = -1
      for (let y = 31; y > 0; y--) if (out[cellIndex(px, y, pz)] === 0 && out[cellIndex(px, y - 1, pz)] !== 0) { floor = y; break }
      if (floor < 0) { branches.push('tidewater:no-floor'); continue }
      const placed = []
      for (let y = floor; y >= Math.max(1, floor - 2) && placed.length < 200; y--) {
        for (let dz = -r; dz <= r; dz++) for (let dx = -r; dx <= r; dx++) {
          if (dx * dx + dz * dz > r * r || placed.length >= 200) continue
          const x = px + dx, z = pz + dz
          if (x < 0 || z < 0 || x > 31 || z > 31) continue
          const o = cellIndex(x, y, z)
          if (out[o] === 0 && out[cellIndex(x, y - 1, z)] !== 0 && out[cellIndex(x, y - 1, z)] !== ID.LUMENWOOD) { out[o] = ID.TIDEWATER; placed.push(o) }
        }
      }
      if (placed.length >= 200) branches.push('tidewater:cap')
      if (placed.length >= 20) { fired.push('tidewater:' + placed.length); break }
      branches.push('tidewater:undone')
      for (const o of placed) out[o] = 0
    }
  }
  // 3. Lumenwood trees.
  const sites = []
  if (fam0.name === 'temperate' || fam0.name === 'karst') {
    for (let tz = 2; tz < 30; tz++) for (let tx = 2; tx < 30; tx++) {
      for (let y = 23; y >= 0; y--) {
        if (out[cellIndex(tx, y, tz)] !== ID.MOSSVEIL) continue
        let air = true
        for (let a = 1; a <= 8 && air; a++) if (out[cellIndex(tx, y + a, tz)] !== 0) air = false
        if (air) { sites.push(cellIndex(tx, y, tz)); break }
      }
    }
  }
  if (sites.length > 0 && draws.chance(F.trees.t)) {
    const n = 1 + (draws.u8() % 4)
    fired.push('trees:' + n)
    for (let t = 0; t < n; t++) {
      const site = sites[draws.u32() % sites.length], h = 4 + (draws.u8() % 3)
      const tx = site & 31, tz = (site >> 5) & 31, ground = site >> 10
      if (out[cellIndex(tx, ground + 1, tz)] !== 0) { branches.push('tree:skipped'); continue }
      for (let y = ground + 1; y <= ground + h; y++) { if (out[cellIndex(tx, y, tz)] === ID.CANOPY) branches.push('tree:trunk-over-canopy'); out[cellIndex(tx, y, tz)] = ID.LUMENWOOD }
      for (let dy = h - 1; dy <= h + 2; dy++) {
        const rr = dy <= h ? 2 : dy === h + 1 ? 1 : 0
        for (let dz = -rr; dz <= rr; dz++) for (let dx = -rr; dx <= rr; dx++) {
          if (rr === 2 && Math.abs(dx) === 2 && Math.abs(dz) === 2) continue
          const o = cellIndex(tx + dx, ground + dy, tz + dz)
          if (out[o] === 0) out[o] = ID.CANOPY
          // Informational only: a crown cell already held by an earlier tree (its own trunk sits at dx = dz = 0).
          else if (out[o] === ID.CANOPY || (out[o] === ID.LUMENWOOD && (dx !== 0 || dz !== 0))) branches.push('tree:overlap')
        }
      }
    }
  }
  // 4. Veins.
  const vein = (id, size, minK, inCube) => {
    for (let t = 0; t < 8; t++) {
      let x, y, z
      if (inCube === null) { x = draws.u8() & 31; y = draws.u8() & 31; z = draws.u8() & 31 }
      else if (typeof inCube === 'function') { const o = inCube(); x = o & 31; z = (o >> 5) & 31; y = o >> 10 } // revision 5: a drawn start
      else { x = 8 * (inCube & 3) + (draws.u8() & 7); z = 8 * ((inCube >> 2) & 3) + (draws.u8() & 7); y = 8 * (inCube >> 4) + (draws.u8() & 7) }
      if (!isRock(cellIndex(x, y, z)) || kOf(x, y, z) < minK) continue
      for (let i = 0; i < size; i++) {
        const o = cellIndex(x, y, z)
        if (isRock(o) && kOf(x, y, z) >= minK) out[o] = id
        const d = draws.u8() % 6
        const a = d >> 1, sgn = d & 1 ? 1 : -1
        if (a === 0) x = Math.min(31, Math.max(0, x + sgn))
        else if (a === 1) y = Math.min(31, Math.max(0, y + sgn))
        else z = Math.min(31, Math.max(0, z + sgn))
      }
      return
    }
  }
  // Revision 3 and later: the cinder vent, in chunks that are not volcanic, drawn just before Ferrovein, anywhere in the chunk.
  if (revision >= 3 && fam0.name !== 'volcanic' && draws.chance(F.cinder.t)) { fired.push('cinder'); vein(ID.CINDERROCK, 3 + (draws.u8() % 6), 0, null) }
  if (draws.chance(F.ferrovein.t)) { const n = 2 + (draws.u8() % 4); fired.push('ferrovein:' + n); for (let i = 0; i < n; i++) vein(ID.FERROVEIN, 4 + (draws.u8() % 9), 0, null) }
  if (maxK >= F.cobaltine.minK && draws.chance(F.cobaltine.t)) { const n = 1 + (draws.u8() % 2); fired.push('cobaltine:' + n); for (let i = 0; i < n; i++) vein(ID.COBALTINE, 3 + (draws.u8() % 6), F.cobaltine.minK, null) }
  if (maxK >= F.prismite.minK && draws.chance(F.prismite.t)) { fired.push('prismite'); vein(ID.PRISMITE, 4 + (draws.u8() % 7), F.prismite.minK, null) }
  // Glowcore. Revisions 2 to 4: each try's start is a drawn cell of the first costliest cube. Revision 5: the vein's cube
  // is the cube of a weighted draw over every cell of every costliest cube (cube K maxK), and each try's start a weighted
  // draw over that cube's cells, the outer layer at half weight; the walk is unchanged.
  const anyCell = () => true
  if (maxK >= F.glowcore.minK && draws.chance(F.glowcore.t)) {
    fired.push('glowcore')
    const size = 2 + (draws.u8() % (revision >= 3 ? 3 : 7))
    let start = maxCube
    if (revision === 5) {
      const vc = cubeOfCell(pickCell((c) => cubeK(c) === maxK, anyCell, 'glowcore:cube'))
      start = () => pickCell((c) => c === vc, anyCell, 'glowcore:start')
    }
    vein(ID.GLOWCORE, size, F.glowcore.minK, start)
  }
  // 5. The rare band. Revisions 2 and 3: gated on the costliest cube's K and placed in it. Revision 4: gated on the most
  // extreme cube's hardness and placed in it, at the doubling curve's thresholds. Revision 5: revision 4's gates and
  // thresholds, placed by a weighted draw over the rock of every most extreme cube (cube K extremeK), the outer layer at
  // half weight.
  if (revision >= 4) {
    for (const [id, minH, t] of RARE_R4) {
      if (maxH < minH || !draws.chance(t)) continue
      const o = revision === 5 ? pickCell((c) => cubeK(c) === extremeK, isRock, 'rare:' + id) : rockInCube(extremeCube)
      if (o >= 0) { out[o] = id; fired.push('rare:' + id) }
    }
  } else {
    for (const [id, minK, t] of RARE) {
      if (maxK < minK || !draws.chance(t)) continue
      const o = rockInCostliest()
      if (o >= 0) { out[o] = id; fired.push('rare:' + id) }
    }
  }
  if (!detail) return out
  return { blocks: out, rock, L, fine, family: fam0.name, T: 3 + (L.d9[2] % 8), bandOff: L.d9[3], solid, maxK, maxCube, sumK, maxH, extremeK, extremeCube, sites: sites.length, fired, branches: [...new Set(branches)], drawBytes: draws.i, picks }
}

// ---------------------------------------------------------------------------------------------------------------
// Layers (§5)

/** §5.3 Expand runs: a non-negative entry is a palette index, -N repeats the entry before it N more times. */
export function expandRuns(runs, length, limit) {
  if (!Array.isArray(runs)) throw new Error('runs: not an array')
  const out = new Int32Array(length)
  let n = 0, last = -1
  for (const e of runs) {
    if (!Number.isInteger(e) || Object.is(e, -0) || e < -CELLS) throw new Error('runs: not an integer in range')
    if (e >= 0) {
      if (e >= limit) throw new Error('runs: index out of range')
      if (n >= length) throw new Error('runs: too long')
      out[n++] = e; last = e
    } else {
      if (last < 0) throw new Error('runs: a repeat with nothing before it')
      if (n - e > length) throw new Error('runs: too long')
      for (let i = 0; i < -e; i++) out[n++] = last
    }
  }
  if (n !== length) throw new Error('runs: wrong length')
  return out
}
/** Encode values as runs (the shortest form: one index, then -N for N more). */
export function encodeRuns(values) {
  const out = []
  let i = 0
  while (i < values.length) {
    let j = i + 1
    while (j < values.length && values[j] === values[i]) j++
    out.push(values[i]); if (j - i > 1) out.push(-(j - i - 1))
    i = j
  }
  return out
}

/**
 * §5.4 Decode one plane against the ground. Returns { plane, values, changed (cell indices), survey }, or, for a whole plane
 * under a revision this reader does not implement, { valuesOnly: true, values } (§3.10). Throws for a malformed plane and for
 * a diff plane under an unknown revision (the plane is set aside).
 */
export function decodePlane(pl, ground) {
  // ground: the revision 2 ground (a Uint8Array, as earlier versions of this file took it), or a function from a
  // revision to its ground, returning null for a revision this reader does not implement.
  const groundFor = typeof ground === 'function' ? ground : (rev) => (rev === GROUND_REVISION ? ground : rev === OPEN_GROUND ? openGround() : null)
  if (!pl || typeof pl !== 'object') throw new Error('plane: not an object')
  if (pl.plane !== 0 && pl.plane !== 1) throw new Error('plane: bad plane')
  if (typeof pl.survey !== 'boolean') throw new Error('plane: bad survey')
  if (pl.form !== 'diff' && pl.form !== 'whole') throw new Error('plane: bad form')
  const pal = pl.pal
  if (!Array.isArray(pal) || pal.length < 1 || pal.length > PALETTE_MAX) throw new Error('plane: bad palette')
  pal.forEach((g, i) => {
    if (pl.form === 'diff' && i === 0) { if (g !== null) throw new Error('plane: a diff palette starts with null'); return }
    if (!Number.isInteger(g) || g < 0 || g > 65535) throw new Error('plane: bad global id')
  })
  const g0 = pl.survey ? (Number.isInteger(pl.ground) ? groundFor(pl.ground) : null) : null
  if (pl.survey && !g0) {
    if (pl.form === 'diff') throw new Error('plane: a diff against a ground revision this reader does not implement')
    const idx = expandRuns(pl.cells, CELLS, pal.length)
    return { plane: pl.plane, survey: pl.survey, values: Int32Array.from(idx, (i) => pal[i]), changed: null, valuesOnly: true }
  }
  const base = pl.survey ? g0 : new Uint8Array(CELLS)
  const idx = expandRuns(pl.cells, CELLS, pal.length)
  const values = new Int32Array(CELLS)
  const changed = []
  for (let o = 0; o < CELLS; o++) {
    const g = pal[idx[o]]
    values[o] = g === null ? base[o] : g
    // §5.4 In a diff a non-null entry is a change even at the base value; in a whole plane only a different value is.
    if (pl.form === 'diff' ? g !== null : values[o] !== base[o]) changed.push(o)
  }
  return { plane: pl.plane, survey: pl.survey, ground: pl.ground, values, changed }
}

/** Encode one plane, choosing whichever form is shorter as compact JSON (§5.4, the writer's rule). explicit: cells marked as changed even at their base value (diff only). */
export function encodePlane(plane, survey, values, ground, explicit = new Set(), revision = GROUND_REVISION) {
  const base = survey ? ground : new Uint8Array(CELLS)
  const mk = (form) => {
    const pal = form === 'diff' ? [null] : []
    const pos = new Map()
    const idx = new Array(CELLS)
    for (let o = 0; o < CELLS; o++) {
      const keep = form === 'diff' && values[o] === base[o] && !explicit.has(o)
      const key = keep ? 'keep' : values[o]
      if (!pos.has(key)) { pos.set(key, keep ? 0 : pal.length); if (!keep) pal.push(values[o]) }
      idx[o] = pos.get(key)
    }
    return { plane, survey, ground: revision, form, pal, cells: encodeRuns(idx) }
  }
  const d = mk('diff')
  if (explicit.size) return d // whole cannot mark a cell explicitly at its base value
  const w = mk('whole')
  return JSON.stringify(d).length <= JSON.stringify(w).length ? d : w
}

// ---------------------------------------------------------------------------------------------------------------
// The home (§7.2)

/** The base of the h5 chunk holding an identity's spawn coordinate (its pubkey read as a coordinate), and its plane. */
export function spawnChunk(pubkeyHex) {
  const c = coordToXyz(BigInt('0x' + pubkeyHex))
  return { X: (c.x >> 5n) << 5n, Y: (c.y >> 5n) << 5n, Z: (c.z >> 5n) << 5n, P: c.plane }
}
/** §7.2 Whether the chunk (X, Y, Z, P) is in the home of an identity: the 3 x 3 x 3 chunks centred on its spawn chunk, modulo 2^85, in its plane. */
export function inHome(pubkeyHex, X, Y, Z, P) {
  const h = spawnChunk(pubkeyHex)
  if (h.P !== P) return false
  const near = (a, b) => { const d = (a - b) & AXIS_MASK; return d === 0n || d === 32n || d === AXIS_MASK + 1n - 32n }
  return near(X, h.X) && near(Y, h.Y) && near(Z, h.Z)
}

// ---------------------------------------------------------------------------------------------------------------
// The Stack (§7) and co-builders (§8)

/**
 * §7.3 A layer's own rank for a chunk: 1 home owner (inside their home), 2 the reader, 3 followed, 4 everyone else.
 * ctx: { reader, follows: Set, chunk: {X, Y, Z, P} }
 */
export function ownRank(author, ctx) {
  const { X, Y, Z, P } = ctx.chunk
  if (inHome(author, X, Y, Z, P)) return 1
  if (author === ctx.reader) return 2
  if (ctx.follows.has(author)) return 3
  return 4
}
/** §7.3 Order within a rank: newer created_at first, then lower author, then lower builder key, then lower event id. -1 when a comes first. */
export function withinRank(a, b) {
  if (a.created_at !== b.created_at) return b.created_at - a.created_at
  for (const k of ['author', 'builder', 'id']) if (a[k] !== b[k]) return a[k] < b[k] ? -1 : 1
  return 0
}

/**
 * §7.4 and §8 Resolve one cell of one chunk plane.
 * layers: counted layers (mutes, the future rule and validity already applied), each
 *   { id, author, builder, created_at, cobuilders: [hex], changed: Map(cellIndex -> value) } for this plane.
 * Returns { value, from: layer id } or null (the cell shows its base).
 */
export function resolveCell(cell, layers, ctx) {
  const touching = layers.filter((l) => l.changed.has(cell))
  if (touching.length === 0) return null
  // §8: in a cell where author A has a placement, the layers of authors A lists (in any of A's counted layers in the chunk)
  // count at A's own rank for that cell, when that is better than their own. No transitivity: only a lister's own rank is used.
  const listers = new Map() // author -> own rank, for authors with a placement in this cell
  for (const l of touching) listers.set(l.author, ownRank(l.author, ctx))
  // §8 A's list: the cobuilders of A's newest counted layer in the chunk (created_at, then lower builder, then lower id).
  const listsOf = (a) => {
    const own = layers.filter((l) => l.author === a).sort(withinRank)
    return new Set((own.length ? own[0].cobuilders || [] : []).filter((c) => c !== a))
  }
  const rankOf = (l) => {
    let r = ownRank(l.author, ctx)
    for (const [a, ar] of listers) if (a !== l.author && ar < r && listsOf(a).has(l.author)) r = ar
    return r
  }
  const ranked = touching.map((l) => ({ l, r: rankOf(l) }))
  ranked.sort((a, b) => (a.r !== b.r ? a.r - b.r : withinRank(a.l, b.l)))
  return { value: ranked[0].l.changed.get(cell), from: ranked[0].l.id, rank: ranked[0].r }
}

// ---------------------------------------------------------------------------------------------------------------
// Builder keys (§4)

/**
 * §4.4 Whether a builder key is valid for an author, from the author's authentic kind 3333 events (tags only needed).
 * events: [{ created_at, tags }]
 */
export function builderKeyValid(k, events) {
  let named = null, retired = false, lastAll = null
  for (const e of events) for (const t of e.tags) {
    if (t[0] === 'builder' && t[1] === k) named = named === null ? e.created_at : Math.max(named, e.created_at)
    if (t[0] === 'builder-retire' && t[1] === k) retired = true
    if (t[0] === 'builder-retire' && t[1] === 'all') lastAll = lastAll === null ? e.created_at : Math.max(lastAll, e.created_at)
  }
  if (named === null || retired) return false
  return lastAll === null || named > lastAll
}

/** §7.1 The counted layers of a chunk plane: mutes removed first, then layers dated more than FUTURE_SLACK_SECONDS past the reader's clock. */
export function countedLayers(layers, ctx, cap = 64) {
  const kept = layers.filter((l) => !ctx.mutes.has(l.author) && l.created_at <= ctx.now + FUTURE_SLACK_SECONDS)
  // The cap: authors by own rank, then the created_at of their newest layer, newest first, then lower pubkey; no lifts.
  const newest = new Map()
  for (const l of kept) newest.set(l.author, Math.max(newest.get(l.author) ?? -Infinity, l.created_at))
  const authors = [...newest.keys()].sort((a, b) => ownRank(a, ctx) - ownRank(b, ctx) || newest.get(b) - newest.get(a) || (a < b ? -1 : a > b ? 1 : 0))
  const allowed = new Set(authors.slice(0, cap))
  return kept.filter((l) => allowed.has(l.author))
}

/**
 * §7.5 The base revision of a chunk plane. surveys: [{ revision, rank, surveyed, author, builder, id }] for the counted
 * plane objects of this plane whose survey is true and whose revision the reader implements; rank is the layer's own
 * rank (§7.3) and surveyed the plane's `surveyed` (§5.4: absent or later than created_at reads as created_at).
 * The first in order (better rank, smaller surveyed, lower author, builder, id) decides. Returns null when there is none.
 */
export function baseRevision(surveys) {
  if (surveys.length === 0) return null
  const cmp = (x, y) => (x < y ? -1 : x > y ? 1 : 0)
  const first = surveys.slice().sort((a, b) => a.rank - b.rank || a.surveyed - b.surveyed || cmp(a.author, b.author) || cmp(a.builder, b.builder) || cmp(a.id, b.id))[0]
  return first.revision
}
/** §5.4 A plane's survey date: its `surveyed`, or the layer's created_at when that is absent or later. */
export const surveyedAt = (plane, createdAt) => (Number.isInteger(plane.surveyed) && plane.surveyed >= 0 && plane.surveyed <= createdAt ? plane.surveyed : createdAt)

// ---------------------------------------------------------------------------------------------------------------
// Open ground and DEVELOP (§3.10a)

/** §3.10a The base of a developed plane: every cell empty (0). */
export const openGround = () => new Uint8Array(CELLS)

/**
 * The ground of a chunk plane for a `ground` value: open ground for 0, the generated ground for a revision. `implemented`
 * lists the values this reader reads (an older reader: [2, 3]); any other value gives null, and its plane is set aside.
 */
export function groundAt(X, Y, Z, P, value, implemented = GROUND_VALUES) {
  if (!implemented.includes(value)) return null
  return value === OPEN_GROUND ? openGround() : generateChunk(X, Y, Z, P, false, value)
}

/**
 * §7.5 The counted surveys of one plane (a develop is a survey whose ground is open ground): for each counted layer whose
 * plane object for this plane surveys and takes part in the Stack, { revision: its ground, rank: the author's own rank,
 * surveyed, author, builder, id }. Inside a home only a home owner's surveys count. Co-builders never lift a survey.
 * layers: [{ id, author, builder, created_at, plane: { survey, ground, surveyed } | null, takesPart }]
 */
export function countedSurveys(layers, ctx) {
  const own = layers.map((l) => ownRank(l.author, ctx))
  const anyHome = own.some((r) => r === 1)
  const out = []
  layers.forEach((l, i) => {
    if (!l.plane || !l.plane.survey || !l.takesPart || (anyHome && own[i] !== 1)) return
    out.push({ revision: l.plane.ground, rank: own[i], surveyed: surveyedAt(l.plane, l.created_at), author: l.author, builder: l.builder, id: l.id })
  })
  return out
}

/**
 * §3.10a Whether a writer may develop a plane: its own view of the plane has no counted survey or develop (viewSurveys, from
 * countedSurveys over the layers its user counts), and its author's own layers at the chunk claim nothing in this plane
 * (authorClaims: the author's plane objects for it whose survey is true, readable or not). In the author's own home
 * (inOwnHome) the view's claims are ignored: only the author's claims will count there.
 */
export function mayDevelop(viewSurveys, authorClaims, inOwnHome = false) {
  // In the author's own home only the author's claims will count (§7.5), so other identities' claims are ignored (rule 1).
  return (inOwnHome || viewSurveys.length === 0) && authorClaims.length === 0
}

/**
 * §3.10 and §3.10a What a writer's first claim on a plane names: the base its own view gives (a revision, or open ground)
 * when a counted layer already claims the plane; otherwise its user's choice, the newest revision to survey or open ground
 * to develop.
 */
export function firstClaimGround(viewSurveys, choice, inOwnHome = false) {
  const base = inOwnHome ? null : baseRevision(viewSurveys)
  if (base !== null) return base
  return choice === 'develop' ? OPEN_GROUND : NEWEST_GROUND_REVISION
}

