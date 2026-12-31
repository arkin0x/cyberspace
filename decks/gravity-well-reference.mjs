// Reference implementation of DECK-0010 §8.12, the gravity well: how held Singularity cores pool into
// one well, its radius and its solid core, the falloff, the room clamp, the summed pull with the
// world's own gravity faded under it, the walker's up, and the checks a reader makes on an entry.
// JavaScript with no dependencies. Like the other reference code in this repository it is not
// normative: where it disagrees with DECK-0010-blueprints.md, the DECK is right and this file is a bug.
//
// Units. Distances are in gibsons. Pulls are in units of g, the client's own walking gravity: a pull
// of 1 is the pull of the world's gravity in that client, whatever its own value of g is.

export const ENTRY_KIND = 3345            // the gravity well entry, an item never published on its own
export const CORE_BLOCK = 196             // the Singularity core (DECK-0009 §2.3)
export const CORE_STEPS = [1, 2, 4, 8, 16, 32]
export const GIBSONS_PER_CORE = 32        // radius = 32 x cores: 2^5 to 2^10
export const STRENGTHS = { '0.5': 0.5, '1': 1, '2': 2 }
export const ROOM_HEIGHT = 12n            // a well's room is its height 12 region (4,096 gibsons a side)
export const MAX_CHECKED = 64             // wells a reader checks in one room and its twin
export const UP_HOLD = 1 / 16             // below this pull, in g, the walker's up holds its last value
export const AXIS_BITS = 85n
const AXIS_MASK = (1n << AXIS_BITS) - 1n

// ---------- pooling (§8.12.3) ----------

// The step a count of held cores places: the largest of 1, 2, 4, 8, 16, 32 that is at most the count.
// The rest stay held. Fewer than one core places nothing.
export function pool(held) {
  if (!Number.isInteger(held) || held < 1) return null
  let cores = 1
  for (const s of CORE_STEPS) if (s <= held) cores = s
  return { cores, radius: radiusOf(cores), core_radius: coreRadiusOf(cores), kept: held - cores }
}
export const radiusOf = (cores) => GIBSONS_PER_CORE * cores
export const coreRadiusOf = (cores) => cores          // the solid core: radius 1 gibson per core

// ---------- falloff (§8.12.6) ----------

// The falloff weight at distance d from the well's centre: 1 within the solid core, falling linearly
// to 0 at the edge of the field, and 0 beyond it.
export function falloff(d, cores) {
  const R = radiusOf(cores), rc = coreRadiusOf(cores)
  if (d >= R) return 0
  if (d <= rc) return 1
  return (R - d) / (R - rc)
}

// ---------- coordinates and the room (§8.12.5) ----------

export function xyzToCoord(x, y, z, plane = 0) {
  let c = BigInt(plane & 1)
  for (let i = 0n; i < AXIS_BITS; i++) {
    c |= ((z >> i) & 1n) << (1n + i * 3n)
    c |= ((y >> i) & 1n) << (2n + i * 3n)
    c |= ((x >> i) & 1n) << (3n + i * 3n)
  }
  return c.toString(16).padStart(64, '0')
}
export function coordToXyz(hex) {
  const c = BigInt('0x' + hex)
  let x = 0n, y = 0n, z = 0n
  for (let i = 0n; i < AXIS_BITS; i++) {
    z |= ((c >> (1n + i * 3n)) & 1n) << i
    y |= ((c >> (2n + i * 3n)) & 1n) << i
    x |= ((c >> (3n + i * 3n)) & 1n) << i
  }
  return { x: x & AXIS_MASK, y: y & AXIS_MASK, z: z & AXIS_MASK, plane: Number(c & 1n) }
}

// Two gibsons are in the same room when they agree above bit 12 on every axis. The plane is checked
// apart: a room and its twin share a key and a bag, but a well pulls only in its own plane.
export const sameRoom = (a, b) =>
  (a.x >> ROOM_HEIGHT) === (b.x >> ROOM_HEIGHT) &&
  (a.y >> ROOM_HEIGHT) === (b.y >> ROOM_HEIGHT) &&
  (a.z >> ROOM_HEIGHT) === (b.z >> ROOM_HEIGHT)

// ---------- the field (§8.12.6, §8.12.7) ----------

// body: { x, y, z: bigint gibson, fx, fy, fz: the body's place inside its gibson, each in [0, 1), plane }
// wells: [{ x, y, z: bigint gibson of the well's C, plane, cores, strength: number }]
// Returns the total gravity G (in g, a vector), the field weight W, and what each well contributes.
export function field(body, wells) {
  let W = 0
  const pull = [0, 0, 0]
  const each = wells.map((w) => {
    if (w.plane !== body.plane) return { felt: false, why: 'other plane' }
    if (!sameRoom(body, w)) return { felt: false, why: 'other room' }
    // Subtract in integers first: both lie in one room, so each difference is under 4,096 and exact.
    const v = [
      Number(body.x - w.x) + (body.fx - 0.5),
      Number(body.y - w.y) + (body.fy - 0.5),
      Number(body.z - w.z) + (body.fz - 0.5),
    ]
    const d = Math.hypot(v[0], v[1], v[2])
    const f = falloff(d, w.cores)
    if (f === 0) return { felt: false, why: 'beyond the radius', d }
    const a = d > 0 ? w.strength * f / d : 0
    const p = [-v[0] * a, -v[1] * a, -v[2] * a]
    pull[0] += p[0]; pull[1] += p[1]; pull[2] += p[2]
    W += f
    return { felt: true, d, f, pull: p }
  })
  W = Math.min(1, W)
  const G = [pull[0], pull[1] - (1 - W), pull[2]]
  return { G, W, wells: each }
}

// The walker's up: away from the total pull, or, when the pull is weaker than UP_HOLD, the last up.
export function upTarget(G, previousUp = [0, 1, 0]) {
  const m = Math.hypot(G[0], G[1], G[2])
  if (m < UP_HOLD) return { up: previousUp, held: true, magnitude: m }
  return { up: [-G[0] / m, -G[1] / m, -G[2] / m], held: false, magnitude: m }
}

// ---------- the entry (§8.12.4, §8.12.8) ----------

const HEX64 = /^[0-9a-f]{64}$/
const SECONDS = /^(0|[1-9][0-9]*)$/

// Checks the shape of one entry against its room: rules 1 (kind and signer, without the signature,
// which the caller verifies), 2 and 4 of §8.12.8. room: { x, y, z } bigint, any gibson of the room.
// Returns { ok: true, standing } or { ok: false, reason }.
export function checkEntry(entry, room, bag) {
  if (entry.kind !== ENTRY_KIND) return { ok: false, reason: 'kind' }
  if (entry.pubkey !== bag.pubkey) return { ok: false, reason: 'signer is not the bag author' }
  const once = (name) => {
    const t = entry.tags.filter((t) => t[0] === name)
    if (t.length !== 1) return t.length === 0 ? `missing ${name}` : `${name} twice`
    if (t[0].length !== 2 || typeof t[0][1] !== 'string') return `${name} malformed`
    return null
  }
  const val = (name) => entry.tags.find((t) => t[0] === name)[1]
  for (const name of ['version', 'C', 'cores', 'strength', 'placed']) {
    const e = once(name); if (e) return { ok: false, reason: e }
  }
  if (val('version') !== '1') return { ok: false, reason: 'unknown version' }
  if (!HEX64.test(val('C'))) return { ok: false, reason: 'C malformed' }
  if (!sameRoom(coordToXyz(val('C')), room)) return { ok: false, reason: 'C outside the room and its twin' }
  if (!CORE_STEPS.map(String).includes(val('cores'))) return { ok: false, reason: 'cores not a step' }
  if (!(val('strength') in STRENGTHS)) return { ok: false, reason: 'strength not a step' }
  if (!SECONDS.test(val('placed'))) return { ok: false, reason: 'placed malformed' }
  const status = entry.tags.filter((t) => t[0] === 'status')
  if (status.length > 1) return { ok: false, reason: 'status twice' }
  if (status.length === 1 && (status[0].length !== 2 || status[0][1] !== 'out')) return { ok: false, reason: 'status malformed' }
  const placed = Number(val('placed'))
  if (placed > entry.created_at) return { ok: false, reason: 'placed after created_at' }
  if (entry.created_at > bag.created_at) return { ok: false, reason: 'created_at after the bag' }
  return { ok: true, standing: status.length === 0 }
}

// Whether an entry was placed from a Well (§8.12.4, §8.21): exactly one ["from", "well"]. Absent, twice, another value
// or another length: placed from cores. No rule of checkEntry reads it; only what the owner's pick-up gives back.
export function placedFromWell(entry) {
  const from = entry.tags.filter((t) => t[0] === 'from')
  return from.length === 1 && from[0].length === 2 && from[0][1] === 'well'
}
