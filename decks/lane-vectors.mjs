// Generates lane-vectors.json for DECK-0003 §1.22 (lanes) from lane-reference.mjs, or checks the
// file against the reference. Node 18 or later, no dependencies:
//   node lane-vectors.mjs > lane-vectors.json
//   node lane-vectors.mjs --check
// Integers, nulls and error names are exact. Every other number is the double the reference
// computes, written in full; a port agrees when each is within 1e-9. --check compares the file with
// what the reference writes now, value by value and exactly, and runs the checks below.
// Like the other vectors in this repository, the output is not normative: where it disagrees with
// DECK-0003-sno.md, the DECK is right and the file is a bug.
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import * as L from './lane-reference.mjs'

const check = (cond, what) => { if (!cond) throw new Error(`vector check failed: ${what}`) }
const near = (a, b, e = 1e-12) => a.every((v, i) => Math.abs(v - b[i]) < e)

// A gibson is 120 ticks at unit 0.
const G = 120
const UP = [0, 1, 0]
// A straight road 512 gibsons long, 12 either side, along -Z (the way an object faces, §1.18).
const road = (extra = {}) => ({
  points: [[0, 0, 0], [0, 0, -512 * G]],
  up: [UP, UP],
  halfWidths: [[12 * G, 12 * G], [12 * G, 12 * G]],
  ...extra,
})
// The same road with a point every 128 gibsons, its half-widths given.
const road5 = (halfWidths) => ({
  points: [0, 1, 2, 3, 4].map((k) => [0, 0, -128 * G * k]),
  up: [UP, UP, UP, UP, UP],
  halfWidths,
})
const many = (n) => ({
  points: Array.from({ length: n }, (_, k) => [0, 0, -G * k]),
  up: Array.from({ length: n }, () => UP),
  halfWidths: Array.from({ length: n }, () => [12 * G, 12 * G]),
})

// ---------- reading (§1.9 rule 26) ----------

const READ_CASES = [
  ['no lanes field: no lanes', { v: 2 }],
  ['lanes null: no lanes, never a rejection', { v: 2, lanes: null }],
  ['lanes an object, not an array: no lanes', { v: 2, lanes: road() }],
  ['lanes empty: no lanes (a publisher omits it)', { v: 2, lanes: [] }],
  ['a straight road, a lip either side', { v: 2, lanes: [road()] }],
  ['a rollercoaster piece: its own strength', { v: 2, lanes: [road({ strength: 8 })] }],
  ['strength 0: a lane that pulls nobody, still a lane', { v: 2, lanes: [road({ strength: 0 })] }],
  ['the Brink: a lip on the left, none on the right', { v: 2, lanes: [road({ halfWidths: [[12 * G, null], [12 * G, null]] })] }],
  ['the Barrel: a road that closes into a tube and opens again', { v: 2, lanes: [road5([[12 * G, 12 * G], [20 * G, 20 * G], [null, null], [null, null], [20 * G, 20 * G]])] }],
  ['a road that narrows on its right', { v: 2, lanes: [road({ halfWidths: [[12 * G, 12 * G], [12 * G, 6 * G]] })] }],
  ['version 1: every Z negated, points and ups', { v: 1, lanes: [{ points: [[0, 0, 0], [0, 0, 512 * G]], up: [[0, 0.6, 0.8], [0, 0.6, 0.8]], halfWidths: [[12 * G, 12 * G], [12 * G, 12 * G]] }] }],
  ['an up a little off unit is made unit', { v: 2, lanes: [road({ up: [[0, 1.0005, 0], [0.7071, 0.7071, 0]] })] }],
  ['an unknown key in a lane is ignored', { v: 2, lanes: [road({ banked: true })] }],
  ['two lanes: a split', { v: 2, lanes: [road(), road({ points: [[30 * G, 0, 0], [30 * G, 0, -512 * G]] })] }],
  ['4096 points: the most a lane may hold', { v: 2, lanes: [many(4096)] }],
  ['a bad lane between two good ones: only it is dropped', { v: 2, lanes: [road(), road({ halfWidths: [[12 * G, 12 * G]] }), road({ strength: 2 })] }],
  ['seventeen lanes: the first sixteen are read', { v: 2, lanes: Array.from({ length: 17 }, () => road()) }],
  // One malformed lane each.
  ['a lane that is an array', { v: 2, lanes: [[road()]] }],
  ['a lane that is null', { v: 2, lanes: [null] }],
  ['no points', { v: 2, lanes: [{ up: [UP, UP], halfWidths: [[0, 0], [0, 0]] }] }],
  ['one point', { v: 2, lanes: [{ points: [[0, 0, 0]], up: [UP], halfWidths: [[0, 0]] }] }],
  ['4097 points', { v: 2, lanes: [many(4097)] }],
  ['a point that is not whole ticks', { v: 2, lanes: [road({ points: [[0, 0, 0], [0, 0.5, -512 * G]] })] }],
  ['a point with two numbers', { v: 2, lanes: [road({ points: [[0, 0], [0, 0, -512 * G]] })] }],
  ['a point past the bound', { v: 2, lanes: [road({ points: [[0, 0, 0], [0, 0, -491521]] })] }],
  ['a point at the bound is fine', { v: 2, lanes: [road({ points: [[0, 0, 491520], [0, 0, -491520]] })] }],
  ['two points in a row the same', { v: 2, lanes: [road({ points: [[0, 0, 0], [0, 0, 0]] })] }],
  ['one up too few', { v: 2, lanes: [road({ up: [UP] })] }],
  ['an up that is a string', { v: 2, lanes: [road({ up: [UP, 'up'] })] }],
  ['an up that is null', { v: 2, lanes: [road({ up: [UP, null] })] }],
  ['an up twice too long', { v: 2, lanes: [road({ up: [UP, [0, 2, 0]] })] }],
  ['an up of zero length', { v: 2, lanes: [road({ up: [UP, [0, 0, 0]] })] }],
  ['an up along the line', { v: 2, lanes: [road({ up: [[0, 0, -1], UP] })] }],
  ['an up 20 degrees off the line', { v: 2, lanes: [road({ up: [UP, [0, 0.342, -0.9397]] })] }],
  ['an up 40 degrees off the line is fine', { v: 2, lanes: [road({ up: [UP, [0, 0.6428, -0.766]] })] }],
  ['a segment whose two ends disagree on right', { v: 2, lanes: [road({ up: [UP, [0, -1, 0]] })] }],
  ['halfWidths missing', { v: 2, lanes: [{ points: road().points, up: road().up }] }],
  ['one half-width pair too many', { v: 2, lanes: [road({ halfWidths: [[0, 0], [0, 0], [0, 0]] })] }],
  ['a half-width pair of three', { v: 2, lanes: [road({ halfWidths: [[12, 12, 12], [12, 12]] })] }],
  ['a half-width that is one number', { v: 2, lanes: [road({ halfWidths: [1440, [1440, 1440]] })] }],
  ['a half-width that is not whole ticks', { v: 2, lanes: [road({ halfWidths: [[1440.5, 1440], [1440, 1440]] })] }],
  ['a half-width that is a string', { v: 2, lanes: [road({ halfWidths: [['12', 1440], [1440, 1440]] })] }],
  ['a negative half-width', { v: 2, lanes: [road({ halfWidths: [[-1, 1440], [1440, 1440]] })] }],
  ['a half-width past the bound', { v: 2, lanes: [road({ halfWidths: [[491521, 1440], [1440, 1440]] })] }],
  ['half-widths of 0: a lip on the line itself', { v: 2, lanes: [road({ halfWidths: [[0, 0], [0, 0]] })] }],
  ['a negative strength', { v: 2, lanes: [road({ strength: -1 })] }],
  ['a strength of null', { v: 2, lanes: [road({ strength: null })] }],
  ['a strength that is a string', { v: 2, lanes: [road({ strength: '8' })] }],
]
const summary = (payload) => {
  const r = L.readLanes(payload)
  // A long lane is summed up rather than written out.
  const lanes = r.lanes.map(({ index, lane }) => (lane.points.length > 8 ? { index, points: lane.points.length, strength: lane.strength ?? null } : { index, lane }))
  return { lanes, dropped: r.dropped, ignored: r.ignored }
}
const read = READ_CASES.map(([note, payload]) => {
  const inPayload = JSON.stringify(payload).length > 4000 ? { v: payload.v, lanes: `${payload.lanes.length} lane(s): ${note}` } : payload
  return { note, payload: inPayload, expected: summary(payload) }
})
// The ones whose payload is too long to write out, rebuilt by name in --check.
const LONG = Object.fromEntries(READ_CASES.filter(([, p]) => JSON.stringify(p).length > 4000))

check(L.readLanes({ v: 2, lanes: [road()] }).lanes.length === 1, 'the road reads')
check(L.readLanes({ v: 2, lanes: [many(4096)] }).lanes.length === 1, '4096 points read')
check(L.readLanes({ v: 2, lanes: [many(4097)] }).dropped[0].error === 'points-count', '4097 points dropped')
check(L.readLanes({ v: 2, lanes: Array.from({ length: 17 }, () => road()) }).ignored === 1, 'the seventeenth lane is not read')
for (const [note, payload] of READ_CASES) {
  // Nothing here ever throws, and nothing rejects the payload: at worst, no lanes.
  const r = L.readLanes(payload)
  check(Array.isArray(r.lanes), note)
}

// ---------- canonical form ----------

const canonical = [
  ['already canonical', road({ strength: 2 })],
  ['ups rounded to four places', road({ up: [[0, 0.70710678, 0.70710678], [0, 1, 0]] })],
  ['an up of 1.0 is written 1', road({ up: [[0, 1.0, 0], [-0.00001, 1, 0]] })],
].map(([note, lane]) => ({ note, lane, canonical: L.canonicalLane(lane) }))
check(JSON.stringify(L.canonicalLane(road({ strength: 2 }))) === JSON.stringify(road({ strength: 2 })), 'a canonical lane comes back unchanged')
for (const c of canonical) check(!L.readLane(c.canonical).error, `${c.note}: still a lane`)

// ---------- left and right (§1.22) ----------

const s = Math.SQRT1_2
const FRAME_CASES = [
  ['a road along -Z, up +Y: right is +X, as it is for an object facing its front (§1.18)', road(), 0, 0],
  ['a road along +X, up +Y: right is +Z, toward the viewer', { points: [[0, 0, 0], [G, 0, 0]], up: [UP, UP], halfWidths: [[G, G], [G, G]] }, 0, 0.5],
  ['a wall along -Z, its up +X: right is -Y, down the wall', { points: [[0, 0, 0], [0, 0, -G]], up: [[1, 0, 0], [1, 0, 0]], halfWidths: [[G, G], [G, G]] }, 0, 0.5],
  ['upside down along -Z, up -Y: right is -X', { points: [[0, 0, 0], [0, 0, -G]], up: [[0, -1, 0], [0, -1, 0]], halfWidths: [[G, G], [G, G]] }, 0, 0.5],
  ['banking from flat to 45 degrees: halfway, the ups mixed', { points: [[0, 0, 0], [0, 0, -G]], up: [UP, [s, s, 0]], halfWidths: [[G, G], [G, G]] }, 0, 0.5],
  ['the last point: (n - 2, 1)', road5([[1, 1], [1, 1], [1, 1], [1, 1], [1, 1]]), 3, 1],
]
const frames = FRAME_CASES.map(([note, raw, i, k]) => {
  const lane = L.readLane(raw).lane
  return { note, lane: raw, i, k, frame: L.laneFrame(lane, i, k) }
})
check(near(frames[0].frame.right, [1, 0, 0]), 'right on a road along -Z is +X')
check(near(frames[1].frame.right, [0, 0, 1]), 'right on a road along +X is +Z')
check(near(frames[2].frame.right, [0, -1, 0]), 'right on a wall with up +X is -Y')
check(near(frames[3].frame.right, [-1, 0, 0]), 'right upside down is -X')

// ---------- edges (§1.22) ----------

const EDGE_CASES = [
  ['a road: 12 either side', road(), 0, 0.5],
  ['narrowing on the right: a quarter of the way from 12 to 6', road({ halfWidths: [[12 * G, 12 * G], [12 * G, 6 * G]] }), 0, 0.25],
  ['the Brink: no edge on the right', road({ halfWidths: [[12 * G, null], [12 * G, null]] }), 0, 0.5],
  ['the Barrel, folding: 12 to 20', road5([[12 * G, 12 * G], [20 * G, 20 * G], [null, null], [null, null], [20 * G, 20 * G]]), 0, 0.5],
  ['the Barrel, closing: from 20 to null, no edge all the way along', road5([[12 * G, 12 * G], [20 * G, 20 * G], [null, null], [null, null], [20 * G, 20 * G]]), 1, 0.1],
  ['the Barrel, closed', road5([[12 * G, 12 * G], [20 * G, 20 * G], [null, null], [null, null], [20 * G, 20 * G]]), 2, 0.5],
  ['the Barrel, opening: from null to 20, still no edge', road5([[12 * G, 12 * G], [20 * G, 20 * G], [null, null], [null, null], [20 * G, 20 * G]]), 3, 0.9],
  ['the Barrel, at its last point: still on the segment that starts null, so no edge', road5([[12 * G, 12 * G], [20 * G, 20 * G], [null, null], [null, null], [20 * G, 20 * G]]), 3, 1],
]
const edges = EDGE_CASES.map(([note, raw, i, k]) => ({ note, lane: raw, i, k, edges: L.laneEdges(L.readLane(raw).lane, i, k) }))
check(edges[1].edges[0] === -12 * G && edges[1].edges[1] === 10.5 * G, 'a quarter of the way from 12 to 6 is 10.5')
check(edges[2].edges[1] === null && edges[4].edges[0] === null && edges[6].edges[1] === null, 'null at either end means no edge')

// ---------- which lane (§1.22) ----------

const split = [road(), road({ points: [[30 * G, 0, 0], [30 * G, 0, -512 * G]] })]
// The Pane: one sheet, a lane on top and a lane under it on the same line, the ups opposite. The
// under lane runs the other way, so its right is on the same side of the world as the top's.
const pane = [
  { points: [[0, 0, 0], [0, 0, -256 * G]], up: [UP, UP], halfWidths: [[null, null], [null, null]] },
  { points: [[0, 0, -256 * G], [0, 0, 0]], up: [[0, -1, 0], [0, -1, 0]], halfWidths: [[null, null], [null, null]] },
]
const NEAREST_CASES = [
  ['a split: nearer the left lane', split, [10 * G, 0, -100 * G], UP],
  ['a split: nearer the right lane', split, [20 * G, 0, -100 * G], UP],
  ['a split: exactly between, the first in the list wins', split, [15 * G, 0, -100 * G], UP],
  ['past the end of a lane: its end is its nearest point', split, [2 * G, 0, -600 * G], UP],
  ['the Pane, riding on top', pane, [3 * G, G / 4, -50 * G], UP],
  ['the Pane, riding under it', pane, [3 * G, -G / 4, -50 * G], [0, -1, 0]],
  ['the Pane, no up given: the nearer line, the first on a tie', pane, [3 * G, 0, -50 * G], null],
  ['no lane on the rider\'s side', [road()], [0, -G, -50 * G], [0, 0, 1]],
]
const nearest = NEAREST_CASES.map(([note, raws, p, up]) => {
  const lanes = raws.map((r) => L.readLane(r).lane)
  return { note, lanes: raws, p, rider_up: up, nearest: L.nearestLane(lanes, p, up ?? undefined) }
})
check(nearest[0].nearest.lane === 0 && nearest[1].nearest.lane === 1 && nearest[2].nearest.lane === 0, 'the split')
check(nearest[4].nearest.lane === 0 && nearest[5].nearest.lane === 1, 'the Pane: the rider\'s up picks the face')
check(nearest[4].nearest.across === 3 * G && nearest[5].nearest.across === 3 * G, 'top and under: both see the rider on their right')
check(nearest[7].nearest === null, 'no lane on the rider\'s side')

const doc = {
  deck: 'DECK-0003',
  section: '§1.22',
  version: 1,
  note: 'Lanes. Points, half-widths, distances and across are ticks of the object\'s own lattice (§1.2) in the frame of §2 (a version 1 payload\'s Z already negated); ups and directions are unit vectors in the same frame. read: a payload\'s lanes as a reader holds them (ups made unit), with each dropped lane\'s index and the reference\'s reason (a reader need not use the same words), and how many entries past the sixteenth were not read; a long payload is named rather than written out. canonical: a lane as a publisher writes it. frames: forward, up, right = forward x up, left, at k of the way from point i to i + 1. edges: [-left, right] at the same, null for no edge. nearest: which lane a rider at p with up rider_up is on (null: none), the segment i and k of its nearest point, the straight distance, and across (positive right).',
  constants: { max_lanes: L.MAX_LANES, min_points: L.MIN_POINTS, max_points: L.MAX_POINTS, bound: L.BOUND, up_tolerance: L.UP_TOLERANCE, min_sideways: L.MIN_SIDEWAYS, up_decimals: L.UP_DECIMALS },
  read,
  canonical,
  frames,
  edges,
  nearest,
}
const text = JSON.stringify(doc, null, 1) + '\n'

if (process.argv.includes('--check')) {
  const file = fileURLToPath(new URL('./lane-vectors.json', import.meta.url))
  const stored = JSON.parse(readFileSync(file, 'utf8'))
  let n = 0
  const walk = (a, b, path) => {
    if (typeof a === 'number' || typeof b === 'number') {
      check(Object.is(a, b), `${path}: the file has ${b}, the reference ${a}`)
      n++
      return
    }
    if (a === null || typeof a !== 'object') { check(a === b, `${path}: the file has ${JSON.stringify(b)}, the reference ${JSON.stringify(a)}`); n++; return }
    check(b !== null && typeof b === 'object' && Array.isArray(a) === Array.isArray(b), `${path}: shape`)
    const ka = Object.keys(a), kb = Object.keys(b)
    check(ka.length === kb.length && ka.every((k) => kb.includes(k)), `${path}: keys`)
    for (const k of ka) walk(a[k], b[k], `${path}.${k}`)
  }
  walk(JSON.parse(text), stored, '$')
  // Every read case again, from the payload in the file (or rebuilt by name when it is long).
  for (const c of stored.read) {
    const payload = typeof c.payload.lanes === 'string' ? LONG[c.note] : c.payload
    check(JSON.stringify(summary(payload)) === JSON.stringify(c.expected), `read: ${c.note}`)
  }
  process.stdout.write(`lane-vectors.json: ${n} values match the reference\n`)
} else {
  process.stdout.write(text)
}
