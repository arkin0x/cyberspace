// Generates marker-vectors.json for DECK-0010 §8.19 (the Region Marker) from marker-reference.mjs.
// Node 18 or later, no dependencies:
//   node marker-vectors.mjs > marker-vectors.json
// Signatures are left out: every entry here is checked for its shape, as a reader does after it has
// verified the signature. Like the other vectors in this repository, the output is not normative:
// where it disagrees with DECK-0010-blueprints.md, the DECK is right and the file is a bug.
import * as M from './marker-reference.mjs'

const check = (cond, what) => { if (!cond) throw new Error(`vector check failed: ${what}`) }

// A room whose base is (3, 2, 7) x 4,096, in dataspace: the same room as gravity-well-vectors.json.
const ROOM = { x: 3n * 4096n, y: 2n * 4096n, z: 7n * 4096n }
const at = (dx, dy, dz, plane = 0) => M.xyzToCoord(ROOM.x + BigInt(dx), ROOM.y + BigInt(dy), ROOM.z + BigInt(dz), plane)
const LOOKUP = M.roomLookupId(ROOM)
check(M.roomLookupId({ x: ROOM.x + 4095n, y: ROOM.y, z: ROOM.z }) === LOOKUP, 'one lookup_id for the whole room')

// ---------- constants ----------
const constants = {
  entry_kind: M.ENTRY_KIND,
  room_height: M.ROOM_HEIGHT,
  supported_tiers: M.SUPPORTED_TIERS,
  tier_names: M.TIER_NAMES,
  title_max_code_points: M.TITLE_MAX,
  description_max_code_points: M.DESCRIPTION_MAX,
  max_checked: M.MAX_CHECKED,
  change_interval_seconds: M.CHANGE_INTERVAL,
  mute_tag: M.MUTE_TAG,
}

// ---------- entries ----------
const OWNER = '1'.repeat(64)
const T = 1797600000
const C0 = at(2000, 1000, 2000)
const base = () => ({
  kind: M.ENTRY_KIND, pubkey: OWNER, created_at: T,
  content: 'Old servers, kept warm. Walk in slowly.',
  tags: [['version', '1'], ['tier', '12'], ['C', C0], ['title', 'The Quiet Stacks'], ['placed', String(T)], ['-']],
})
const edit = (fn) => { const e = base(); fn(e); return e }
// The rooms of the other sealed tiers that hold C0: its chunk (h5), Quarter (h8) and Strata (h16).
// AT, the gibson of C0, is in all four; entries are checked against the room of their bag's height there.
const AT = { x: ROOM.x + 2000n, y: ROOM.y + 1000n, z: ROOM.z + 2000n }
const ROOMS = Object.fromEntries(M.SUPPORTED_TIERS.map((t) => [t, M.regionLookupId(AT, Number(t))]))
const setTag = (name, value) => (e) => { e.tags = e.tags.map((t) => (t[0] === name ? [name, value] : t)) }
const BAG = { pubkey: OWNER, created_at: T }
const later = (s) => ({ ...BAG, created_at: T + s })

const title32 = 'Glass Garden '.padEnd(31, '.') + '\u{1F310}' // 31 code points and an emoji: 32 code points, 33 UTF-16 units
check([...title32].length === 32 && title32.length === 33, 'title of 32 code points')
const desc280 = 'a'.repeat(279) + '\u{1F310}'
check([...desc280].length === 280, 'description of 280 code points')

const entryCases = [
  ['standing', 'A standing Marker, the placing entry: placed equals created_at.', base(), BAG],
  ['title edited', 'A later entry of the same placement: a new title, created_at later, placed carried forward.', edit((e) => { e.created_at = T + 600; setTag('title', 'The Loud Stacks')(e) }), later(600)],
  ['description edited', 'A new description, placed carried forward.', edit((e) => { e.created_at = T + 700; e.content = 'Now with a door.' }), later(700)],
  ['picked up', 'The same entry marked picked up.', edit((e) => { e.created_at = T + 900; e.tags.splice(5, 0, ['status', 'out']) }), later(900)],
  ['no description', 'An empty content: the description is optional.', edit((e) => { e.content = '' }), BAG],
  ['description with line breaks', 'Line feeds are kept.', edit((e) => { e.content = 'First line.\n\nThird line.' }), BAG],
  ['title of 32 code points', 'The longest title, counted in code points: 32 code points, 33 UTF-16 code units.', edit(setTag('title', title32)), BAG],
  ['description of 280 code points', 'The longest description.', edit((e) => { e.content = desc280 }), BAG],
  ['one-character title', 'The shortest title.', edit(setTag('title', 'K')), BAG],
  ['unknown tag', 'An unknown tag is ignored.', edit((e) => e.tags.push(['x-later', 'anything'])), BAG],
  ['no protected tag', 'Lacking the - tag is not a reason to drop it.', edit((e) => { e.tags = e.tags.filter((t) => t[0] !== '-') }), BAG],
  ['C in the twin', 'C names the twin room (ideaspace): inside the room or its twin, so it is kept.', edit(setTag('C', at(2000, 1000, 2000, 1))), BAG],
  ['tier 5 in its chunk', 'A Chunk Marker, in the bag of the chunk that holds C (height 5).', edit(setTag('tier', '5')), BAG, 5],
  ['tier 8 in its Quarter', 'A Quarter Marker, in the bag of the height 8 room that holds C.', edit(setTag('tier', '8')), BAG, 8],
  ['tier 16 in its Strata', 'A Strata Marker whose C lies outside this height 12 room but inside the height 16 room that holds it.', edit((e) => { setTag('tier', '16')(e); setTag('C', at(5000, 1000, 2000))(e) }), BAG, 16],
  ['title of 33 code points', 'One code point too many.', edit(setTag('title', title32 + 'x')), BAG],
  ['empty title', 'The title is required.', edit(setTag('title', '')), BAG],
  ['title of spaces', 'A title of white space only.', edit(setTag('title', '   ')), BAG],
  ['title with a line feed', 'A title is one line.', edit(setTag('title', 'Two\nlines')), BAG],
  ['title with a tab', 'No control character in a title.', edit(setTag('title', 'Tab\there')), BAG],
  ['title with a line separator', 'U+2028 breaks a line too.', edit(setTag('title', 'Two\u2028lines')), BAG],
  ['description of 281 code points', 'One code point too many.', edit((e) => { e.content = desc280 + 'x' }), BAG],
  ['description with a carriage return', 'Line breaks are written as a line feed alone.', edit((e) => { e.content = 'One\r\nTwo' }), BAG],
  ['description with a NUL', 'No control character but the line feed.', edit((e) => { e.content = 'a\u0000b' }), BAG],
  ['missing title', 'No title tag.', edit((e) => { e.tags = e.tags.filter((t) => t[0] !== 'title') }), BAG],
  ['title twice', 'Two title tags.', edit((e) => e.tags.push(['title', 'Again'])), BAG],
  ['title with an extra element', 'A title tag has exactly two elements.', edit((e) => { e.tags = e.tags.map((t) => (t[0] === 'title' ? ['title', 'The Quiet Stacks', 'en'] : t)) }), BAG],
  ['version 2', 'An unknown version.', edit(setTag('version', '2')), BAG],
  ['missing tier', 'No tier tag: a reader drops it, never takes it for tier 12.', edit((e) => { e.tags = e.tags.filter((t) => t[0] !== 'tier') }), BAG],
  ['tier 20', 'A height this revision reserves but does not define: a reader drops it.', edit(setTag('tier', '20')), BAG],
  ['tier 12 in a chunk bag', 'A tier 12 entry found in the bag of the chunk (d = the chunk\'s lookup_id): it counts only in the bag of its own tier\'s room.', base(), BAG, 5],
  ['tier 16 in a Grid bag', 'A tier 16 entry found in the bag of the height 12 room.', edit(setTag('tier', '16')), BAG],
  ['tier 5 with C outside the chunk', 'A Chunk Marker whose C lies in the same Grid but another chunk.', edit((e) => { setTag('tier', '5')(e); setTag('C', at(2032, 1000, 2000))(e) }), BAG, 5],
  ['tier with a leading zero', 'tier is a decimal with no leading zeros.', edit(setTag('tier', '012')), BAG],
  ['tier twice', 'Two tier tags.', edit((e) => e.tags.push(['tier', '12'])), BAG],
  ['C in the next room', 'C names a gibson of the next room on X.', edit(setTag('C', at(4096, 1000, 2000))), BAG],
  ['placed with a leading zero', 'placed is a decimal with no leading zeros.', edit(setTag('placed', '0' + String(T))), BAG],
  ['placed after created_at', 'placed is later than the entry\'s own created_at.', edit(setTag('placed', String(T + 1))), BAG],
  ['created_at after the bag', 'The entry is newer than the bag that holds it.', base(), { ...BAG, created_at: T - 1 }],
  ['status in', 'A status tag other than out.', edit((e) => e.tags.push(['status', 'in'])), BAG],
  ['other signer', 'Signed by someone other than the bag\'s author.', edit((e) => { e.pubkey = '2'.repeat(64) }), BAG],
  ['aurora kind', 'Kind 3344 is the Aurora entry, not a Marker.', edit((e) => { e.kind = 3344 }), BAG],
]
const entries = entryCases.map(([name, note, entry, bag, height = 12]) => {
  const r = M.checkEntry(entry, AT, bag, height)
  return { name, note, bag_height: height, bag_d: ROOMS[String(height)], bag_created_at: bag.created_at, entry, valid: r.ok, ...(r.ok ? { standing: r.standing } : { reason: r.reason }) }
})
const ent = Object.fromEntries(entries.map((e) => [e.name, e]))
check(ent['standing'].valid && ent['standing'].standing, 'standing entry')
check(ent['picked up'].valid && !ent['picked up'].standing, 'picked up')
check(ent['title of 32 code points'].valid && !ent['title of 33 code points'].valid, 'title length')
check(ent['description of 280 code points'].valid && !ent['description of 281 code points'].valid, 'description length')
check(ent['C in the twin'].valid && !ent['C in the next room'].valid, 'C checks')
check(entries.filter((e) => e.valid).length === 15, 'fifteen kept entries')
check(!ent['missing tier'].valid && !ent['tier 20'].valid && ent['tier 20'].reason === 'unsupported tier', 'tier checks')
check(ent['tier 16 in its Strata'].valid && !ent['tier 16 in a Grid bag'].valid && !ent['tier 12 in a chunk bag'].valid, 'a tier counts only in its own room')
check(!ent['tier 5 with C outside the chunk'].valid && ent['tier 5 in its chunk'].valid && ent['tier 8 in its Quarter'].valid, 'the small tiers')
check(entries.filter((e) => !e.valid).length === 27, 'twenty-seven rejected entries')

// ---------- which Marker a viewer sees ----------
const A = 'a'.repeat(64), B = 'b'.repeat(64), Cc = 'c'.repeat(64), D = 'd'.repeat(64), V = 'f'.repeat(64)
let idn = 0
const nextId = () => (++idn).toString(16).padStart(64, '0')
const marker = (owner, placed, title, { created = placed, out = false, c = C0 } = {}) => ({
  kind: M.ENTRY_KIND, pubkey: owner, created_at: created, content: '', id: nextId(),
  tags: [['version', '1'], ['tier', '12'], ['C', c], ['title', title], ['placed', String(placed)], ...(out ? [['status', 'out']] : []), ['-']],
})
const bag = (owner, created, markers) => ({ pubkey: owner, created_at: created, id: nextId(), markers })
const stdBags = () => [
  bag(A, T + 10, [marker(A, T, 'Alpha Hall')]),
  bag(B, T + 120, [marker(B, T + 100, 'Bravo Yard')]),
]
const orderCases = [
  ['a stranger sees the first', 'Two Markers; a viewer with none of their own sees the earliest placed.', stdBags(), { viewer: V }],
  ['your own first', 'The owner of the later Marker sees their own.', stdBags(), { viewer: B }],
  ['the first owner sees their own', 'And the owner of the first sees theirs.', stdBags(), { viewer: A }],
  ['a tie goes to the lower owner key', 'Two Markers placed in the same second: the lower owner pubkey is first.', [
    bag(B, T + 10, [marker(B, T, 'Bravo Yard')]), bag(A, T + 20, [marker(A, T, 'Alpha Hall')]),
  ], { viewer: V }],
  ['the owner muted', 'The viewer muted A as an identity: B is seen.', stdBags(), { viewer: V, mutedOwners: [A] }],
  ['the Marker muted', 'The viewer holds the private tag ["marker", A, lookup_id]: B is seen.', stdBags(), { viewer: V, mutedMarkers: [A] }],
  ['set aside for this visit', 'The viewer set A aside on the device for this visit: B is seen.', stdBags(), { viewer: V, setAside: [A] }],
  ['the first picked up', 'A picked up its Marker: the next in order, B, takes over.', [
    bag(A, T + 500, [marker(A, T, 'Alpha Hall', { created: T + 500, out: true })]), bag(B, T + 120, [marker(B, T + 100, 'Bravo Yard')]),
  ], { viewer: V }],
  ['an edit keeps its place', 'A changed its title after B placed: placed is carried forward, so A stays first.', [
    bag(A, T + 900, [marker(A, T, 'Alpha Hall, renamed', { created: T + 900 })]), bag(B, T + 120, [marker(B, T + 100, 'Bravo Yard')]),
  ], { viewer: V }],
  ['placing again starts over', 'A picked up and placed again after B: its new placed is later than B\'s, so B is first.', [
    bag(A, T + 900, [marker(A, T + 900, 'Alpha Hall')]), bag(B, T + 120, [marker(B, T + 100, 'Bravo Yard')]),
  ], { viewer: V }],
  ['two entries in one bag', 'A bag written against the rules holds two standing Markers of one owner: the earliest placed is kept, the other ignored.', [
    bag(A, T + 300, [marker(A, T + 200, 'Alpha Later'), marker(A, T + 50, 'Alpha Early')]), bag(B, T + 120, [marker(B, T + 100, 'Bravo Yard')]),
  ], { viewer: V }],
  ['a backdated placed', 'C wrote a placed before everyone else\'s in a newer bag. Nothing can tell; it is first. The remedy is a mute.', [
    ...stdBags(), bag(Cc, T + 5000, [marker(Cc, T - 1000, 'Charlie Was Here', { created: T + 5000 })]),
  ], { viewer: V }],
  ['a follow before an earlier stranger', 'The viewer follows B: B\'s later Marker comes before the stranger A\'s earlier one (DECK-0009 §7.3, rank 3 before rank 4).', stdBags(), { viewer: V, follows: [B] }],
  ['the earliest among follows', 'The viewer follows B and D. D placed after B, so B is first; the stranger A, earliest of all, comes last.', [
    ...stdBags(), bag(D, T + 300, [marker(D, T + 200, 'Delta Dock')]),
  ], { viewer: V, follows: [B, D] }],
  ['your own before a follow', 'The viewer owns a Marker and follows an earlier one: the viewer sees their own.', [
    ...stdBags(), bag(V, T + 400, [marker(V, T + 300, 'Mine')]),
  ], { viewer: V, follows: [A] }],
  ['a muted follow', 'The viewer follows B and has muted B as an identity: mutes come first, so the stranger A is seen.', stdBags(), { viewer: V, follows: [B], mutedOwners: [B] }],
  ['nothing standing', 'Only a picked-up Marker: nothing is seen.', [
    bag(A, T + 500, [marker(A, T, 'Alpha Hall', { created: T + 500, out: true })]),
  ], { viewer: V }],
]
const view = (v) => ({ viewer: v.viewer, follows: new Set(v.follows ?? []), mutedOwners: new Set(v.mutedOwners ?? []), mutedMarkers: new Set(v.mutedMarkers ?? []), setAside: new Set(v.setAside ?? []) })
const titleOf = (e) => e?.tags.find((t) => t[0] === 'title')[1] ?? null
const order = orderCases.map(([name, note, bags, v]) => {
  const r = M.whichMarker(bags, ROOM, view(v))
  return { name, note, viewer: v, bags, seen: r.seen ? { owner: r.seen.pubkey, title: titleOf(r.seen) } : null, own: r.own, order: r.order }
})
const ord = Object.fromEntries(order.map((o) => [o.name, o]))
check(ord['a stranger sees the first'].seen.owner === A, 'first wins')
check(ord['your own first'].seen.owner === B && ord['your own first'].own, 'own first')
check(ord['a tie goes to the lower owner key'].seen.owner === A, 'tie')
check(['the owner muted', 'the Marker muted', 'set aside for this visit', 'the first picked up', 'placing again starts over'].every((n) => ord[n].seen.owner === B), 'next in order')
check(ord['an edit keeps its place'].seen.owner === A, 'edit keeps placed')
check(ord['two entries in one bag'].seen.title === 'Alpha Early', 'earliest within a bag')
check(ord['a backdated placed'].seen.owner === Cc, 'backdating is not caught')
check(ord['nothing standing'].seen === null, 'nothing')
check(ord['a follow before an earlier stranger'].seen.owner === B, 'follows rank before strangers')
check(ord['the earliest among follows'].seen.owner === B && ord['the earliest among follows'].order.join() === [B, D, A].join(), 'earliest within a rank')
check(ord['your own before a follow'].seen.owner === V, 'own before follows')
check(ord['a muted follow'].seen.owner === A, 'mutes before ranks')

// ---------- the 64 a reader checks ----------
// 70 strangers, one Marker each. Bag i was written at T + 2000 + i; its Marker was placed at T + 1000 - i, so
// the newest bags hold the earliest placements. A reader opens the bags oldest first and stops after 64
// Marker entries, so bags 65 to 70 are not checked, and the first it finds is bag 64's. The viewer's own
// bag is the newest of all, and is checked anyway.
const pk = (i) => (i + 0x100).toString(16).padStart(64, '0')
const crowd = Array.from({ length: 70 }, (_, k) => k + 1).map((i) => bag(pk(i), T + 2000 + i, [marker(pk(i), T + 1000 - i, `Stall ${i}`, { created: T + 2000 + i })]))
const crowdNoBag = bag(pk(0), T, [])
const crowdOwn = bag(V, T + 99999, [marker(V, T + 99999, 'Mine', { created: T + 99999 })])
const cap = M.whichMarker([crowdNoBag, ...crowd], ROOM, view({ viewer: '0'.repeat(64) }))
const capOwn = M.whichMarker([crowdNoBag, ...crowd, crowdOwn], ROOM, view({ viewer: V }))
const capMuted = M.whichMarker([crowdNoBag, ...crowd], ROOM, view({ viewer: '0'.repeat(64), mutedOwners: [pk(1), pk(2)] }))
check(titleOf(cap.seen) === 'Stall 64' && cap.checked === 64, 'the 64')
check(titleOf(capOwn.seen) === 'Mine' && capOwn.checked === 65, 'own always checked')
check(titleOf(capMuted.seen) === 'Stall 66' && capMuted.checked === 64, 'mutes before counting')
// A followed owner's bag is opened before the strangers', so a follow whose bag is the newest of all is
// checked within the 64 and seen first.
const capFollow = M.whichMarker([crowdNoBag, ...crowd], ROOM, view({ viewer: '0'.repeat(64), follows: [pk(70)] }))
check(titleOf(capFollow.seen) === 'Stall 70' && capFollow.checked === 64, 'follows opened first')
const checked = {
  note: 'Seventy strangers each hold one Marker; bag i was written at T + 2000 + i and its Marker placed at T + 1000 - i. A bag with no Marker entry (owner ' + pk(0) + ', written at T) does not count. Bags are opened oldest first by created_at.',
  T,
  cases: [
    { name: 'the first 64 bags', viewer: '0'.repeat(64), checked: cap.checked, seen: titleOf(cap.seen), note: 'Bags 1 to 64 are checked; bags 65 to 70, whose Markers were placed earlier, are not. Stall 64 is seen.' },
    { name: 'your own is always checked', viewer: V, checked: capOwn.checked, seen: titleOf(capOwn.seen), note: 'The viewer\'s own bag, the newest, is checked beyond the 64 and does not count; the viewer sees their own.' },
    { name: 'mutes before counting', viewer: '0'.repeat(64), muted_owners: [pk(1), pk(2)], checked: capMuted.checked, seen: titleOf(capMuted.seen), note: 'Two muted owners are left out before counting, so bags 3 to 66 are checked and Stall 66 is seen.' },
    { name: 'follows are opened first', viewer: '0'.repeat(64), follows: [pk(70)], checked: capFollow.checked, seen: titleOf(capFollow.seen), note: 'The viewer follows the owner of bag 70, the newest. Followed owners\' bags are opened before the strangers\', so bag 70 and then bags 1 to 63 are checked, and Stall 70, a follow, is seen.' },
  ],
}

// ---------- the mute tag ----------
const mute = {
  owner: A,
  tier: '12',
  room_lookup_id: LOOKUP,
  tag: M.muteTag(A, LOOKUP),
  private_items_plaintext: JSON.stringify([M.muteTag(A, LOOKUP)]),
  note: 'The tag goes in the private items of the viewer\'s NIP-51 mute list (kind 10000), the JSON array of tags that NIP-51 encrypts to the viewer in content, never in the list\'s public tags. Its lookup_id is that of the Marker\'s tier region, for tier 12 the room\'s at height 12. It mutes owner A\'s Marker in this room and its twin, and any A places there later.',
}
check(M.roomLookupId({ x: ROOM.x + 17n, y: ROOM.y + 4000n, z: ROOM.z + 9n }) === mute.room_lookup_id, 'any gibson of the room')

// ---------- the four rooms a viewer stands in ----------
const rooms = {
  at: { x: AT.x.toString(), y: AT.y.toString(), z: AT.z.toString(), plane: 0 },
  note: 'A viewer at this gibson stands in one room of each sealed tier. Each tier\'s lookup_id is that of the aligned region of its height holding the gibson (CYBERSPACE_V2.md §7.2); one query finds the bags of all four (§8.19.5).',
  tiers: M.roomsAt(AT).map((r) => {
    const H = BigInt(r.tier)
    return { ...r, base: { x: ((AT.x >> H) << H).toString(), y: ((AT.y >> H) << H).toString(), z: ((AT.z >> H) << H).toString() } }
  }),
  query: M.bagsQuery(AT),
}
check(rooms.tiers.find((r) => r.tier === '12').lookupId === LOOKUP, 'the Grid is the room')
check(new Set(rooms.tiers.map((r) => r.lookupId)).size === 4, 'four rooms')

console.log(JSON.stringify({
  about: 'Test vectors for DECK-0010 §8.19, the Region Marker, with its four sealed tiers. Not normative: where they disagree with the DECK, the DECK is right. Signatures are left out; ids in order and checked are stand-ins for event ids.',
  room: { base: { x: ROOM.x.toString(), y: ROOM.y.toString(), z: ROOM.z.toString() }, height: M.ROOM_HEIGHT, lookup_id: LOOKUP, note: 'Every case is in this height 12 room, in dataspace, unless it says otherwise: the room of gravity-well-vectors.json.' },
  rooms, constants, entries, order, checked, mute,
}, null, 2))
