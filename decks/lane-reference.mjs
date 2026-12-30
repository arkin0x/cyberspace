// Reference implementation of DECK-0003 §1.22, lanes: reading an object's `lanes` (§1.9 rule 26),
// the frame of a lane (its forward, up, right and left), its edges at a point along it (a number,
// or null for no edge), the nearest point on a lane, and which lane a rider is on.
// Node 18 or later, no dependencies. Like the other reference code in this repository it is not
// normative: where it disagrees with DECK-0003-sno.md, the DECK is right and this file is a bug.
//
// Units. Points and half-widths are in ticks of the object's own lattice (§1.2), in the frame of §2
// (right handed, +Y up, +Z toward the viewer), with a version 1 payload's Z already negated. Ups are
// unit vectors in the same frame. Every distance this file returns is in ticks.
//
// The shape of a lane matches ONOSENDAI's `Lane` (src/lib/track/laneData.ts): `points`, `up`,
// `halfWidths` and an optional `strength`; `laneEdges` returns its edges the way that file does,
// as [-left, right], with null where a side has no edge.

export const MAX_LANES = 16       // a reader reads the first 16 entries of `lanes` and ignores the rest
export const MIN_POINTS = 2
export const MAX_POINTS = 4096    // points in one lane
export const BOUND = 491520       // 4096 x 120: the position bound of §1.8, in ticks
export const UP_TOLERANCE = 0.001 // an up's length is within this of 1
export const MIN_SIDEWAYS = 0.5   // |forward x up| at least this: an up stands 30 degrees or more off its segment
export const UP_DECIMALS = 4      // a publisher rounds each component of an up to this many decimal places

// ---------- small vector helpers ----------

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const len = (a) => Math.sqrt(dot(a, a))
const scale = (a, s) => [a[0] * s, a[1] * s, a[2] * s]
const unit = (a) => scale(a, 1 / len(a))
const lerp = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]
// Negating 0 gives -0, which JSON writes as 0 but Object.is tells apart; keep it 0.
const neg = (x) => (x === 0 ? 0 : -x)
const isObject = (x) => x !== null && typeof x === 'object' && !Array.isArray(x)
const isNumber = (x) => typeof x === 'number' && Number.isFinite(x)

// ---------- reading (§1.22, §1.9 rule 26) ----------

// One entry of `lanes`, as written. Returns { lane } with the lane as a reader holds it (Z negated
// for a version 1 payload, every up made exactly unit), or { error } naming the first thing wrong
// with it, in the order §1.22 lists them. A lane with an error is dropped; the others are read.
export function readLane(entry, v = 2) {
  if (!isObject(entry)) return { error: 'not-object' }
  const { points, up, halfWidths } = entry
  if (!Array.isArray(points)) return { error: 'points' }
  const n = points.length
  if (n < MIN_POINTS || n > MAX_POINTS) return { error: 'points-count' }
  for (const p of points) {
    if (!Array.isArray(p) || p.length !== 3 || !p.every(Number.isInteger)) return { error: 'point-shape' }
    if (!p.every((c) => Math.abs(c) <= BOUND)) return { error: 'point-range' }
  }
  if (!Array.isArray(up) || up.length !== n) return { error: 'up-count' }
  for (const u of up) {
    if (!Array.isArray(u) || u.length !== 3 || !u.every(isNumber)) return { error: 'up-shape' }
    if (Math.abs(len(u) - 1) > UP_TOLERANCE) return { error: 'up-unit' }
  }
  if (!Array.isArray(halfWidths) || halfWidths.length !== n) return { error: 'halfwidths-count' }
  for (const h of halfWidths) {
    if (!Array.isArray(h) || h.length !== 2) return { error: 'halfwidth-shape' }
    for (const w of h) {
      if (w === null) continue
      if (!Number.isInteger(w)) return { error: 'halfwidth-shape' }
      if (w < 0 || w > BOUND) return { error: 'halfwidth-range' }
    }
  }
  if (Object.prototype.hasOwnProperty.call(entry, 'strength')) {
    if (!isNumber(entry.strength) || entry.strength < 0) return { error: 'strength' }
  }
  // As the reader holds it: version 1 negates every Z (§2), and every up is made unit.
  const flip = v === 1
  const lane = {
    points: points.map((p) => (flip ? [p[0], p[1], neg(p[2])] : [p[0], p[1], p[2]])),
    up: up.map((u) => unit(flip ? [u[0], u[1], neg(u[2])] : [u[0], u[1], u[2]])),
    halfWidths: halfWidths.map((h) => [h[0], h[1]]),
  }
  if (entry.strength !== undefined) lane.strength = entry.strength
  // The line: no two points in a row the same, every up well off its segment, and both ends of
  // each segment agreeing on which side is right.
  for (let i = 0; i < n - 1; i++) {
    const d = sub(lane.points[i + 1], lane.points[i])
    if (d[0] === 0 && d[1] === 0 && d[2] === 0) return { error: 'points-repeat' }
    const f = unit(d)
    const a = cross(f, lane.up[i]), b = cross(f, lane.up[i + 1])
    if (len(a) < MIN_SIDEWAYS || len(b) < MIN_SIDEWAYS) return { error: 'up-along' }
    if (!(dot(a, b) > 0)) return { error: 'up-flip' }
  }
  return { lane }
}

// An object's `lanes`. `payload` is the parsed SNO payload (only `v` and `lanes` are read).
// Returns { lanes, dropped, ignored }: the lanes read, each with the index of its entry; the
// entries dropped, with the reason; and how many entries past the sixteenth were not read.
// A `lanes` that is absent or not an array, null included, means no lanes. Never a rejection.
export function readLanes(payload) {
  const out = { lanes: [], dropped: [], ignored: 0 }
  const raw = isObject(payload) ? payload.lanes : undefined
  if (!Array.isArray(raw)) return out
  const v = payload.v === 1 ? 1 : 2
  raw.forEach((entry, index) => {
    if (index >= MAX_LANES) { out.ignored++; return }
    const r = readLane(entry, v)
    if (r.error) out.dropped.push({ index, error: r.error })
    else out.lanes.push({ index, lane: r.lane })
  })
  return out
}

// ---------- writing (§1.2, canonical form) ----------

// A lane as a publisher writes it: keys in the order points, up, halfWidths, strength; every up
// rounded to four decimal places (the shortest number that is that value: 1, not 1.0); no strength
// when it has none. A lane already in this form comes back unchanged.
export function canonicalLane(lane) {
  const r = (x) => { const y = Math.round(x * 1e4) / 1e4; return y === 0 ? 0 : y }
  const out = {
    points: lane.points.map((p) => [p[0], p[1], p[2]]),
    up: lane.up.map((u) => [r(u[0]), r(u[1]), r(u[2])]),
    halfWidths: lane.halfWidths.map((h) => [h[0], h[1]]),
  }
  if (lane.strength !== undefined) out.strength = lane.strength
  return out
}

// ---------- the frame, left and right (§1.22) ----------

// The lane at k (0 to 1) of the way from point i to point i + 1: the point; the way along (forward,
// unit); the up (the two ups mixed by k, made unit); right = forward x up, made unit; left = -right.
// i is clamped to 0..n - 2 and k to 0..1, so the last point is (n - 2, 1).
export function laneFrame(lane, i, k) {
  const n = lane.points.length
  const a = Math.max(0, Math.min(n - 2, i)), t = Math.max(0, Math.min(1, k))
  const P = lane.points[a], Q = lane.points[a + 1]
  const point = lerp(P, Q, t)
  const forward = unit(sub(Q, P))
  const up = unit(lerp(lane.up[a], lane.up[a + 1], t))
  const right = unit(cross(forward, up))
  return { point, forward, up, right, left: scale(right, -1) }
}

// The lane's edges at k of the way from point i to point i + 1, as two numbers across from the line
// in ticks, measured across the surface: [-left, right]. A side whose half-width is null at either
// end of the segment has no edge anywhere along it, and comes back null.
export function laneEdges(lane, i, k) {
  const n = lane.halfWidths.length
  const a = Math.max(0, Math.min(n - 2, i)), t = Math.max(0, Math.min(1, k))
  const A = lane.halfWidths[a], B = lane.halfWidths[a + 1]
  const side = (s) => (A[s] === null || B[s] === null ? null : A[s] + (B[s] - A[s]) * t)
  const l = side(0), r = side(1)
  return [l === null ? null : neg(l), r]
}

// The strength that applies: the lane's own (`lane.strength`) when it has one, else the vehicle's.
// The same as ONOSENDAI's laneStrength (src/lib/track/lane.ts).
export const laneStrength = (vehicle, laneOwn) => Math.max(0, laneOwn ?? vehicle)

// ---------- the nearest lane (§1.22) ----------

// The point of a lane's line nearest to p: the segment i and how far along it (k), the point, the
// straight distance to it, and how far p is across from it (positive right, negative left). On a tie
// the first segment wins.
export function nearestOnLane(lane, p) {
  let best = null
  for (let i = 0; i < lane.points.length - 1; i++) {
    const a = lane.points[i], d = sub(lane.points[i + 1], a)
    const k = Math.max(0, Math.min(1, dot(sub(p, a), d) / dot(d, d)))
    const at = lerp(a, lane.points[i + 1], k)
    const distance = len(sub(p, at))
    if (best === null || distance < best.distance) best = { i, k, at, distance }
  }
  best.across = dot(sub(p, best.at), laneFrame(lane, best.i, best.k).right)
  return best
}

// Which lane a rider at p is on: among the lanes whose up, at their nearest point, is on the rider's
// side (dot with the rider's up greater than 0; every lane when riderUp is not given), the one whose
// line is nearest. On a tie the first in the list wins. Returns the lane's place in `lanes` with its
// nearest point, or null when no lane is on the rider's side.
export function nearestLane(lanes, p, riderUp) {
  let best = null
  lanes.forEach((lane, index) => {
    const near = nearestOnLane(lane, p)
    if (riderUp && !(dot(riderUp, laneFrame(lane, near.i, near.k).up) > 0)) return
    if (best === null || near.distance < best.distance) best = { lane: index, ...near }
  })
  return best
}
