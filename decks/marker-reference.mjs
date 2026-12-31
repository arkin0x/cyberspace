// Reference implementation of DECK-0010 §8.19, the Region Marker: the checks a reader makes on a
// Marker entry (the title, the description, the tags), the four sealed tiers and their rooms, one
// Marker per owner for a room and its twin, which Markers a reader checks when a room holds more than
// 64, which Marker a viewer sees (the Stack of DECK-0009 §7 without the home), and the private mute
// tag. JavaScript with no dependencies beyond the two reference files it imports. Like
// the other reference code in this repository it is not normative: where it disagrees with
// DECK-0010-blueprints.md, the DECK is right and this file is a bug.

import { xyzToCoord, coordToXyz, sameRoom } from './gravity-well-reference.mjs'
import { regionOf } from './blueprints-reference.mjs'

export { xyzToCoord, coordToXyz, sameRoom }

export const ENTRY_KIND = 3346            // the Marker entry, an item never published on its own
export const ROOM_HEIGHT = 12             // a Grid Marker's room is its height 12 region (4,096 gibsons a side)
export const SUPPORTED_TIERS = ['5', '8', '12', '16']   // the sealed tiers; other heights are reserved
export const TIER_NAMES = { 5: 'Chunk', 8: 'Quarter', 12: 'Grid', 16: 'Strata' }   // arkinox, 2026-12-30
export const TITLE_MAX = 32               // code points
export const DESCRIPTION_MAX = 280        // code points
export const MAX_CHECKED = 64             // Marker entries a reader checks in one room and its twin
export const CHANGE_INTERVAL = 60         // seconds between two changes of one Marker that a reader applies
export const MUTE_TAG = 'marker'          // ["marker", <owner pubkey>, <lookup_id>], a private mute item

const HEX64 = /^[0-9a-f]{64}$/
const SECONDS = /^(0|[1-9][0-9]*)$/
const HEIGHT = /^(0|[1-9][0-9]*)$/        // a decimal with no sign and no leading zeros

// A Marker's room is the aligned region of its tier's height that holds the given gibson (§8.19.1).
export const sameRegion = (a, b, h) => {
  const H = BigInt(h)
  return (a.x >> H) === (b.x >> H) && (a.y >> H) === (b.y >> H) && (a.z >> H) === (b.z >> H)
}
// The lookup_id of the room of height h that holds the gibson (CYBERSPACE_V2.md §7.2): the same for the
// room and its twin. For h = 5 it is the chunk's lookup_id of DECK-0009.
export const regionLookupId = (at, h) => regionOf(at.x, at.y, at.z, h).lookupId
export const roomLookupId = (room) => regionLookupId(room, ROOM_HEIGHT)
// The four rooms a viewer stands in, one per sealed tier, and the one query that finds all their bags
// (§8.19.5).
export const roomsAt = (at) => SUPPORTED_TIERS.map((t) => ({ tier: t, name: TIER_NAMES[t], lookupId: regionLookupId(at, Number(t)) }))
export const bagsQuery = (at) => ({ kinds: [33330], '#d': roomsAt(at).map((r) => r.lookupId) })

// ---------- text (§8.19.4) ----------

const codePoints = (s) => [...s]
// C0 controls, DEL and C1 controls, and the two Unicode line and paragraph separators.
const isControl = (cp) => { const c = cp.codePointAt(0); return c < 0x20 || (c >= 0x7f && c <= 0x9f) || c === 0x2028 || c === 0x2029 }
const isWhite = (cp) => /^\s$/u.test(cp)

// A title: 1 to 32 code points, one line, no control character, not only white space.
export function titleProblem(t) {
  if (typeof t !== 'string') return 'title malformed'
  const cps = codePoints(t)
  if (cps.length === 0) return 'title empty'
  if (cps.length > TITLE_MAX) return 'title too long'
  if (cps.some(isControl)) return 'title has a control character'
  if (cps.every(isWhite)) return 'title empty'
  return null
}

// A description, the entry's content: 0 to 280 code points; line feeds kept, no other control character.
export function descriptionProblem(d) {
  if (typeof d !== 'string') return 'content malformed'
  const cps = codePoints(d)
  if (cps.length > DESCRIPTION_MAX) return 'description too long'
  if (cps.some((cp) => cp !== '\n' && isControl(cp))) return 'description has a control character'
  return null
}

// ---------- the entry (§8.19.4, §8.19.7) ----------

// Checks one entry against its room and the bag that holds it: rules 1 (kind and signer, without the
// signature, which the caller verifies), 2 and 4 of §8.19.7. Rule 3, the bag's clock, is the caller's.
// room: { x, y, z } bigint, any gibson of the room. height: the height of the room whose lookup_id is the
// bag's d, 12 unless given. Returns { ok: true, standing } or { ok: false, reason }.
export function checkEntry(entry, room, bag, height = ROOM_HEIGHT) {
  if (entry.kind !== ENTRY_KIND) return { ok: false, reason: 'kind' }
  if (entry.pubkey !== bag.pubkey) return { ok: false, reason: 'signer is not the bag author' }
  const once = (name) => {
    const t = entry.tags.filter((t) => t[0] === name)
    if (t.length !== 1) return t.length === 0 ? `missing ${name}` : `${name} twice`
    if (t[0].length !== 2 || typeof t[0][1] !== 'string') return `${name} malformed`
    return null
  }
  const val = (name) => entry.tags.find((t) => t[0] === name)[1]
  for (const name of ['version', 'tier', 'C', 'title', 'placed']) {
    const e = once(name); if (e) return { ok: false, reason: e }
  }
  if (val('version') !== '1') return { ok: false, reason: 'unknown version' }
  if (!HEIGHT.test(val('tier'))) return { ok: false, reason: 'tier malformed' }
  if (!SUPPORTED_TIERS.includes(val('tier'))) return { ok: false, reason: 'unsupported tier' }
  if (val('tier') !== String(height)) return { ok: false, reason: "tier is not the room's height" }
  if (!HEX64.test(val('C'))) return { ok: false, reason: 'C malformed' }
  if (!sameRegion(coordToXyz(val('C')), room, height)) return { ok: false, reason: 'C outside the room and its twin' }
  const tp = titleProblem(val('title')); if (tp) return { ok: false, reason: tp }
  const dp = descriptionProblem(entry.content); if (dp) return { ok: false, reason: dp }
  if (!SECONDS.test(val('placed'))) return { ok: false, reason: 'placed malformed' }
  const status = entry.tags.filter((t) => t[0] === 'status')
  if (status.length > 1) return { ok: false, reason: 'status twice' }
  if (status.length === 1 && (status[0].length !== 2 || status[0][1] !== 'out')) return { ok: false, reason: 'status malformed' }
  const placed = Number(val('placed'))
  if (placed > entry.created_at) return { ok: false, reason: 'placed after created_at' }
  if (entry.created_at > bag.created_at) return { ok: false, reason: 'created_at after the bag' }
  return { ok: true, standing: status.length === 0 }
}

const tag = (e, name) => e.tags.find((t) => t[0] === name)?.[1]
const placedOf = (e) => Number(tag(e, 'placed'))
const cmpHex = (a, b) => (a < b ? -1 : a > b ? 1 : 0)

// One owner's standing Marker from the Marker entries of their newest bag of the room (§8.19.7): leave
// out picked-up and failing entries, keep the earliest placed, then the lower entry id. null if none.
export function keepForOwner(entries, room, bag, height = ROOM_HEIGHT) {
  const standing = entries.filter((e) => { const r = checkEntry(e, room, bag, height); return r.ok && r.standing })
  standing.sort((a, b) => placedOf(a) - placedOf(b) || cmpHex(a.id, b.id))
  return standing[0] ?? null
}

// Which Marker a viewer sees (§8.19.8). bags: each author's newest bag of the room, as
// { pubkey, created_at, id, markers: [entry, ...] } (the Marker entries of its list and sealed entries).
// view: { viewer, follows: Set of pubkeys in the viewer's kind 3, mutedOwners: Set, mutedMarkers: Set of
// owner pubkeys muted for this lookup_id with the marker tag, setAside: Set of owner pubkeys the viewer
// set aside for this visit, on the device only }. height: the room's height, the Markers' tier.
// Returns { seen, own, checked, order } where seen is the entry shown, or null.
export function whichMarker(bags, room, view, height = ROOM_HEIGHT) {
  const left = (pk) => view.mutedOwners?.has(pk) || view.mutedMarkers?.has(pk)
  const follows = view.follows ?? new Set()
  // The Stack's ranks without the home (DECK-0009 §7.3): the viewer, then follows, then everyone else.
  const rank = (pk) => (pk === view.viewer ? 0 : follows.has(pk) ? 1 : 2)
  // The 64: followed owners' bags first, then everyone else's; within each, oldest first by created_at,
  // then the lower event id. Muted ones out before counting.
  const ordered = [...bags].sort((a, b) => Math.min(rank(a.pubkey), 2) - Math.min(rank(b.pubkey), 2) ||
    a.created_at - b.created_at || cmpHex(a.id, b.id))
  let count = 0
  const checked = []
  for (const bag of ordered) {
    if (left(bag.pubkey)) continue
    if (bag.markers.length === 0) continue           // a bag with no Marker entry does not count
    if (bag.pubkey === view.viewer) {                 // the viewer's own: always checked, never counted
      const kept = keepForOwner(bag.markers, room, bag, height)
      if (kept) checked.push(kept)
      continue
    }
    if (count >= MAX_CHECKED) continue
    // Count entries as they are checked, and stop inside a bag once 64 are checked.
    const taken = bag.markers.slice(0, MAX_CHECKED - count)
    count += taken.length
    const kept = keepForOwner(taken, room, bag, height)
    if (kept) checked.push(kept)
  }
  const own = checked.find((e) => e.pubkey === view.viewer) ?? null
  // Stack order: rank, then the earliest placed, then the lower owner pubkey, then the lower entry id.
  const order = checked
    .filter((e) => !view.setAside?.has(e.pubkey))
    .sort((a, b) => rank(a.pubkey) - rank(b.pubkey) || placedOf(a) - placedOf(b) ||
      cmpHex(a.pubkey, b.pubkey) || cmpHex(a.id, b.id))
  const seen = own ?? order[0] ?? null
  return { seen, own: own !== null, checked: checked.length, order: order.map((e) => e.pubkey) }
}

// The private mute item that hides one owner's Marker in one room and its twin (§8.19.8). lookupId is the
// lookup_id of the Marker's room at its tier: for tier 12, the room's at height 12; for tier 5, the chunk's.
export const muteTag = (owner, lookupId) => [MUTE_TAG, owner, lookupId]
