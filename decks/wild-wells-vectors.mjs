// Generates wild-wells-vectors.json for DECK-0013 (wild wells) from wild-wells-reference.mjs.
// Node 18 or later, no dependencies:
//   node wild-wells-vectors.mjs > wild-wells-vectors.json
// Digests, rolls, ids and integers are exact. Every other number is the double the reference computes,
// written in full; a port agrees when each is within 1e-9 (positions within 0.001 gibsons, §4).
// Like the other vectors in this repository, the output is not normative: where it disagrees with
// DECK-0013-wild-wells.md, the DECK is right and the file is a bug.
import * as W from './wild-wells-reference.mjs'

const hex = (b) => Buffer.from(b).toString('hex')
const check = (cond, what) => { if (!cond) throw new Error(`vector check failed: ${what}`) }

// t1 = 2026-12-26T00:00:00Z, t2 = 2027-01-22T12:00:00Z
const TIMES = [Date.UTC(2026, 11, 26), Date.UTC(2027, 0, 22, 12)]

// [tier, plane, bx, by, bz]
const CASES = [
  // a small region the terrain turns down: the roll is under threshold(8) and over threshold(h)
  [0, 0, 505679007744n, 4045430784n, 128679632896n],
  [0, 1, 505679716352n, 4045430784n, 128679632896n],
  [0, 1, 505679024128n, 4045430784n, 128679641088n],
  [0, 1, 505679028224n, 4045430784n, 128679645184n],
  [1, 1, 2022716342272n, 16181723136n, 514718564352n],
  [1, 1, 2022716293120n, 16181723136n, 514718580736n],
  [1, 0, 2022716112896n, 16181723136n, 514718613504n],
  [2, 0, 8090864517120n, 64726892544n, 2058874454016n],
  [2, 0, 8090864713728n, 64726892544n, 2058874257408n],
  [2, 1, 8090864713728n, 64726892544n, 2058874257408n],
  // a small region whose roll is at or over threshold(8): no terrain is read
  [0, 0, 505679011840n, 4045430784n, 128679632896n],
  // a small well that only hardness 5 makes: its roll is over threshold(0)
  [0, 0, 505680576512n, 4045434880n, 128679632896n],
]

const cases = CASES.map(([tier, plane, bx, by, bz]) => {
  const r = W.wellOf(tier, bx, by, bz, plane)
  const out = { tier, plane, base: [String(bx), String(by), String(bz)], digest: hex(r.digest), roll: r.roll }
  if (r.hardness !== undefined && r.hardness !== null) out.hardness = r.hardness
  if (!r.well) {
    check(r.roll >= W.thresholdOf(tier, r.hardness ?? 8), 'a region with none rolled under its threshold')
    out.well = null
    return out
  }
  const w = r.well
  out.id = r.id
  out.well = {
    reach: w.reach, core: w.core, strength: w.strength, pair: w.pair, a: w.a, b: w.b, v: w.v, P: w.P, Pp: w.Pp,
    tilt: w.tilt, node: w.node, phase: w.phase, sense: w.sense, C: w.C, hue: w.hue,
  }
  const side = 2 ** W.TIERS[tier].n
  out.states = TIMES.map((t) => {
    const { p, vel } = W.stateAt(w, t)
    const q = W.stateAt(w, t + 1).p
    const members = w.pair ? 2 : 1
    for (let i = 0; i < 3 * members; i++) {
      check(p[i] - w.core >= 0 && p[i] + w.core <= side, `${r.id}: the core leaves its region`)
      check(Math.abs((q[i] - p[i]) * 1000 - vel[i]) < 1e-3, `${r.id}: the velocity is not the derivative`)
    }
    return { t, p: p.slice(0, 3 * members), vel: vel.slice(0, 3 * members) }
  })
  return out
})

const doc = {
  deck: 'DECK-0013',
  note: 'Wild wells (CYBERSPACE_WILD_WELL_V1). D = SHA256(domain || byte(n) || coord_bytes(base, plane)); roll = D[0..3] big-endian; hardness = |K - 8| at the region\'s middle gibson, given when it was read; well = the elements of §3.2 (C in gibsons from the base); states = member 0 at p[0..2] and vel[0..2], and for a pair member 1 at p[3..5] and vel[3..5], gibsons from the base and gibsons a second, at Unix time t in ms (§4).',
  constants: {
    domain: 'CYBERSPACE_WILD_WELL_V1',
    t0_ms: W.T0_MS,
    t_habitat: W.T_HABITAT,
    gibsons_per_core: W.GIBSONS_PER_CORE,
    tiers: W.TIERS,
    thresholds: W.TIERS.map((T) => Array.from({ length: 9 }, (_, h) => W.thresholdOf(T.tier, h))),
  },
  times: TIMES,
  cases,
}
process.stdout.write(JSON.stringify(doc, null, 1) + '\n')
