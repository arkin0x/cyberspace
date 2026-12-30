// Reference implementation of DECK-0013, wild wells: the roll of a region, the odds and the terrain
// read, the elements read from the region's digest, where a well is at a moment and how fast it
// moves, the well's id, and the 27 regions of each size a reader looks at round a point.
// Node 18 or later, no dependencies beyond node:crypto (through blocks-reference.mjs, whose
// coordinate and terrain functions it reuses). Like the other reference code in this repository it is
// not normative: where it disagrees with DECK-0013-wild-wells.md, the DECK is right and this file is a
// bug.
//
// Units. Distances are in gibsons, measured from the region's base corner, as continuous numbers
// (gibson g spans g to g + 1). Times are Unix milliseconds. Speeds are gibsons a second. Region bases
// are bigints; offsets inside a region are below 65,536 and exact enough as doubles.

import { sha256, xyzToCoord, be, terrainK, hardness } from './blocks-reference.mjs'

const enc = new TextEncoder()

// ---------- constants (§2) ----------

export const WILD_DOMAIN = enc.encode('CYBERSPACE_WILD_WELL_V1')
export const T0_MS = 1231006505000                  // the genesis block's header time
export const T_HABITAT = [1, 1, 1, 1, 1, 2, 2, 4, 4]  // DECK-0011 §3.8, by hardness
export const GIBSONS_PER_CORE = 32                  // DECK-0010 §8.12: the core's radius is reach / 32

export const TIERS = [
  { tier: 0, name: 'small', n: 12, shift: 3, reaches: [128, 256, 512], strengths: [0.5, 1], a: [256, 1024], v: [2, 6], pairs: 32, flat: false },
  { tier: 1, name: 'large', n: 14, shift: 3, reaches: [1024, 2048], strengths: [1], a: [1024, 4096], v: [1.5, 4], pairs: 32, flat: false },
  { tier: 2, name: 'giant', n: 16, shift: 2, reaches: [4096, 8192], strengths: [1], a: [4096, 16384], v: [1, 2.5], pairs: 0, flat: true },
]

const u16 = (d, i) => (d[i] << 8) | d[i + 1]
const lerp = (lo, hi, t) => lo + (hi - lo) * t

// ---------- the roll (§3.1) ----------

// D = SHA256(WILD_DOMAIN || byte(n) || coord_bytes(base, plane)).
export function digestOf(n, bx, by, bz, plane) {
  return sha256(WILD_DOMAIN, new Uint8Array([n]), be(xyzToCoord(bx, by, bz, plane), 32))
}

export const rollOf = (d) => ((d[0] << 24) >>> 0) + (d[1] << 16) + (d[2] << 8) + d[3]

// The threshold under which a region of `tier` holds a well, at hardness h. Every value is an exact
// integer: at most 4 x 2^29 = 2^31.
export function thresholdOf(tier, h) {
  const T = TIERS[tier]
  return (T.flat ? 1 : T_HABITAT[h]) * 2 ** (32 - T.shift)
}

// ---------- the elements (§3.2) ----------

export function elementsOf(tier, d) {
  const T = TIERS[tier]
  const side = 2 ** T.n
  const ri = d[4] < 128 ? 0 : d[4] < 224 ? 1 : 2
  const reach = T.reaches[Math.min(ri, T.reaches.length - 1)]
  const core = reach / GIBSONS_PER_CORE
  const strength = T.strengths[d[5] % T.strengths.length]
  const a = lerp(T.a[0], T.a[1], u16(d, 6) / 65535)
  const b = a * (0.55 + (0.45 * d[8]) / 255)
  const v = lerp(T.v[0], T.v[1], d[9] / 255)
  const P = Math.max(60, Math.round((2 * Math.PI * a) / v))
  const Pp = P * (6 + (d[10] % 15)) * (d[10] & 128 ? -1 : 1)
  const tilt = (Math.PI / 6) * (d[11] / 255)
  const node = (2 * Math.PI * u16(d, 12)) / 65536
  const sense = d[14] & 1 ? -1 : 1
  const pair = d[15] < T.pairs
  const phase = u16(d, 16) / 65536
  const m = a + core + 1
  const c = (i) => m + (u16(d, 18 + 2 * i) / 65536) * (side - 2 * m)
  const C = [c(0), c(1), c(2)]
  const U0 = [Math.cos(node), 0, Math.sin(node)]
  const V0 = [-Math.sin(node) * Math.cos(tilt), Math.sin(tilt), Math.cos(node) * Math.cos(tilt)]
  return { reach, core, strength, pair, a, b, v, P, Pp, tilt, node, phase, sense, C, U0, V0, hue: d[24] }
}

// ---------- the well of a region (§3.1, §3.3) ----------

// The wild well of the region of `tier` whose base is (bx, by, bz) in `plane`, or null. The base must
// be a multiple of 2^n on each axis. `k` reads terrain K at a gibson (CYBERSPACE_V2.md §5.2).
export function wellOf(tier, bx, by, bz, plane, k = terrainK) {
  const T = TIERS[tier]
  const side = 1n << BigInt(T.n)
  if (bx % side || by % side || bz % side) throw new Error('the base is not aligned')
  const d = digestOf(T.n, bx, by, bz, plane)
  const roll = rollOf(d)
  if (roll >= thresholdOf(tier, 8)) return { digest: d, roll, well: null }
  let h = null
  if (!T.flat) {
    const half = side / 2n
    h = hardness(k(bx + half, by + half, bz + half, plane))
    if (roll >= thresholdOf(tier, h)) return { digest: d, roll, hardness: h, well: null }
  }
  return { digest: d, roll, hardness: h, well: elementsOf(tier, d), id: idOf(tier, bx, by, bz, plane) }
}

export const idOf = (tier, bx, by, bz, plane) => `${TIERS[tier].n}:${bx},${by},${bz}:${plane}`

// ---------- where it is now (§4) ----------

const mod = (x, m) => ((x % m) + m) % m

// Member 0 at p[0..2] with velocity vel[0..2]; the other member of a pair at p[3..5], vel[3..5].
// For a well that is not a pair, p[3..5] is the opposite point of the same ellipse and means nothing.
export function stateAt(w, tMs) {
  const Pms = w.P * 1000, Ppms = Math.abs(w.Pp) * 1000
  const dt = tMs - T0_MS
  const th = w.sense * 2 * Math.PI * (mod(dt, Pms) / Pms + w.phase)
  const ps = Math.sign(w.Pp) * 2 * Math.PI * (mod(dt, Ppms) / Ppms)
  const thd = (w.sense * 2 * Math.PI) / w.P
  const psd = (2 * Math.PI) / w.Pp
  const cp = Math.cos(ps), sp = Math.sin(ps), ct = Math.cos(th), st = Math.sin(th)
  const k = w.pair ? 0.5 : 1
  const A = w.a * k, B = w.b * k
  const p = new Array(6), vel = new Array(6)
  for (let i = 0; i < 3; i++) {
    const U = cp * w.U0[i] + sp * w.V0[i]
    const V = -sp * w.U0[i] + cp * w.V0[i]
    const e = A * ct * U + B * st * V
    const de = A * (-st * thd * U + ct * psd * V) + B * (ct * thd * V - st * psd * U)
    p[i] = w.C[i] + e
    vel[i] = de
    p[3 + i] = w.C[i] - e
    vel[3 + i] = -de
  }
  return { p, vel }
}

// ---------- finding them (§5) ----------

// The regions of every size round the gibson (x, y, z): 27 of each (fewer at the low edge of an axis).
export function regionsAround(x, y, z) {
  const out = []
  for (const T of TIERS) {
    const s = BigInt(T.n)
    const rx = x >> s, ry = y >> s, rz = z >> s
    for (let i = -1n; i <= 1n; i++) for (let j = -1n; j <= 1n; j++) for (let l = -1n; l <= 1n; l++) {
      const ax = rx + i, ay = ry + j, az = rz + l
      if (ax < 0n || ay < 0n || az < 0n) continue
      out.push({ tier: T.tier, bx: ax << s, by: ay << s, bz: az << s })
    }
  }
  return out
}
