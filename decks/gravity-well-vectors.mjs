// Generates gravity-well-vectors.json for DECK-0010 §8.12 (the gravity well) from gravity-well-reference.mjs.
// Node 18 or later, no dependencies:
//   node gravity-well-vectors.mjs > gravity-well-vectors.json
// Every number is rounded to 9 decimal places; a port agrees when it is within 1e-6 of each.
// Like the other vectors in this repository, the output is not normative: where it disagrees with
// DECK-0010-blueprints.md, the DECK is right and the file is a bug.
import * as W from './gravity-well-reference.mjs'

const r9 = (x) => { const y = Math.round(x * 1e9) / 1e9; return Object.is(y, -0) ? 0 : y }
const vec = (v) => v.map(r9)
const check = (cond, what) => { if (!cond) throw new Error(`vector check failed: ${what}`) }
const near = (a, b) => Math.abs(a - b) < 1e-9

// A room whose base is (3, 2, 7) x 4,096, in dataspace.
const ROOM = { x: 3n * 4096n, y: 2n * 4096n, z: 7n * 4096n }
const at = (dx, dy, dz, plane = 0, base = ROOM) => ({ x: base.x + BigInt(dx), y: base.y + BigInt(dy), z: base.z + BigInt(dz), plane })
const coordOf = (p) => W.xyzToCoord(p.x, p.y, p.z, p.plane)

// ---------- constants ----------
const constants = {
  entry_kind: W.ENTRY_KIND,
  core_block: W.CORE_BLOCK,
  core_steps: W.CORE_STEPS,
  gibsons_per_core: W.GIBSONS_PER_CORE,
  strengths: Object.keys(W.STRENGTHS),
  room_height: Number(W.ROOM_HEIGHT),
  max_checked: W.MAX_CHECKED,
  up_hold: W.UP_HOLD,
}

// ---------- pooling ----------
const pooling = [0, 1, 2, 3, 4, 5, 7, 8, 9, 15, 16, 17, 31, 32, 33, 40, 64, 100].map((held) => {
  const p = W.pool(held)
  return p ? { held, ...p } : { held, places: null }
})
check(W.pool(5).cores === 4 && W.pool(5).kept === 1, 'five cores place four')
check(W.pool(100).cores === 32 && W.pool(100).radius === 1024, 'the top step')

// ---------- falloff ----------
const falloff = W.CORE_STEPS.map((cores) => {
  const R = W.radiusOf(cores), rc = W.coreRadiusOf(cores)
  const ds = [0, rc, rc + (R - rc) / 4, (R + rc) / 2, rc + 3 * (R - rc) / 4, R - 1, R, R + 1]
  return {
    cores, radius: R, core_radius: rc,
    samples: ds.map((d) => {
      const f = W.falloff(d, cores)
      return { d: r9(d), f: r9(f), pull: { '0.5': r9(0.5 * f), '1': r9(f), '2': r9(2 * f) } }
    }),
  }
})
check(W.falloff(16.5, 1) === 0.5, 'half way for one core')

// ---------- the field ----------
function fieldCase(name, note, body, frac, wells, previousUp = [0, 1, 0]) {
  const b = { ...body, fx: frac[0], fy: frac[1], fz: frac[2] }
  const ws = wells.map((w) => ({ ...w.at, cores: w.cores, strength: W.STRENGTHS[w.strength] }))
  const out = W.field(b, ws)
  const up = W.upTarget(out.G, previousUp)
  return {
    name, note,
    body: { coord: coordOf(body), offset_in_gibson: frac },
    wells: wells.map((w, i) => {
      const e = out.wells[i]
      const row = { coord: coordOf(w.at), cores: w.cores, strength: w.strength, felt: e.felt }
      if (e.felt) Object.assign(row, { d: r9(e.d), f: r9(e.f), pull: vec(e.pull) })
      else row.why = e.why
      return row
    }),
    W: r9(out.W),
    G: vec(out.G),
    previous_up: previousUp,
    up: vec(up.up),
    up_held: up.held,
  }
}

const C0 = at(2000, 1000, 2000)                  // a well in the middle of the room
const mid = [0.5, 0.5, 0.5]
const field = [
  fieldCase('no well', 'Nothing pulls: the world gravity alone, down -Y, up +Y.', at(10, 10, 10), mid, []),
  fieldCase('above one core', 'One core at 1x, the body 10 gibsons straight above its centre: f = 22/31, and the well and the faded world gravity both pull down, 1 g in all.',
    at(2000, 1010, 2000), mid, [{ at: C0, cores: 1, strength: '1' }]),
  fieldCase('below one core', 'The same well, the body 10 gibsons below: the well pulls up by 22/31 and the world down by 9/31, so up points to -Y and the walker stands on the underside.',
    at(2000, 990, 2000), mid, [{ at: C0, cores: 1, strength: '1' }]),
  fieldCase('beside one core', 'The same well, the body 10 gibsons along +X: the pull leans toward the core.',
    at(2010, 1000, 2000), mid, [{ at: C0, cores: 1, strength: '1' }]),
  fieldCase('on the core', 'The body on the surface of the solid core, 1 gibson along +X: f = 1, the world gravity is gone, up is +X.',
    at(2001, 1000, 2000), mid, [{ at: C0, cores: 1, strength: '1' }]),
  fieldCase('half strength on the core', 'The same at 0.5x: a pull of 0.5 g toward the core.',
    at(2001, 1000, 2000), mid, [{ at: C0, cores: 1, strength: '0.5' }]),
  fieldCase('four cores at 2x', 'Four cores (radius 128, core radius 4) at 2x, the body 35 gibsons along +X: f = 93/124 = 0.75.',
    at(2035, 1000, 2000), mid, [{ at: C0, cores: 4, strength: '2' }]),
  fieldCase('inside the body\'s own gibson', 'The body inside the gibson of the well\'s C, off its centre by a quarter on X: d = 0.25, inside the solid core, where a client puts the walker back on the surface.',
    at(2000, 1000, 2000), [0.75, 0.5, 0.5], [{ at: C0, cores: 1, strength: '1' }]),
  fieldCase('at the centre', 'The body exactly at the well\'s centre: no direction, so the well adds no pull but still fades the world gravity out. Up holds.',
    at(2000, 1000, 2000), mid, [{ at: C0, cores: 1, strength: '1' }], [1, 0, 0]),
  fieldCase('binary midpoint', 'Two one-core wells at 1x, 16 gibsons apart on X, the body half way: each f = 24/31, W = 1, the pulls cancel. Weightless: up holds its last value.',
    at(2000, 1000, 2000), mid, [{ at: at(1992, 1000, 2000), cores: 1, strength: '1' }, { at: at(2008, 1000, 2000), cores: 1, strength: '1' }], [0, 0, 1]),
  fieldCase('binary off the midpoint', 'The same two wells, the body 3 gibsons along +X from the midpoint: the nearer well wins.',
    at(2003, 1000, 2000), mid, [{ at: at(1992, 1000, 2000), cores: 1, strength: '1' }, { at: at(2008, 1000, 2000), cores: 1, strength: '1' }], [0, 0, 1]),
  fieldCase('two wells, weights capped', 'Two eight-core wells (radius 256) at 1x, 40 gibsons apart on Y, the body 20 gibsons along +Z from their midpoint: the weights sum past 1, so W is 1 and the world gravity is gone.',
    at(2000, 1000, 2020), mid, [{ at: at(2000, 980, 2000), cores: 8, strength: '1' }, { at: at(2000, 1020, 2000), cores: 8, strength: '1' }]),
  fieldCase('beyond the radius', 'One core, the body 40 gibsons away: outside the field, the world gravity alone.',
    at(2040, 1000, 2000), mid, [{ at: C0, cores: 1, strength: '1' }]),
  fieldCase('the top step', 'Thirty-two cores (radius 1,024, core radius 32) at 1x, the body 500 gibsons along -Z.',
    at(2000, 1000, 1500), mid, [{ at: C0, cores: 32, strength: '1' }]),
  fieldCase('the wall, outside', 'A 32-core well 40 gibsons inside the room\'s low X wall; the body 5 gibsons past the wall, in the next room, 45 gibsons from the well and well inside its radius. The field stops at the wall: nothing.',
    at(-5, 1000, 2000), mid, [{ at: at(40, 1000, 2000), cores: 32, strength: '1' }]),
  fieldCase('the wall, inside', 'The same well; the body in the room\'s first gibson on X, 40 gibsons from the well: f = 984/992.',
    at(0, 1000, 2000), mid, [{ at: at(40, 1000, 2000), cores: 32, strength: '1' }]),
  fieldCase('the other plane', 'A well in dataspace; the body at the same X, Y, Z in ideaspace (the room\'s twin). A well pulls only in its own plane.',
    at(2000, 1010, 2000, 1), mid, [{ at: C0, cores: 1, strength: '1' }]),
  fieldCase('far out in the lattice', 'A room near 2^84 on every axis: the offsets are taken in integers first, so the field is the same as in any room.',
    at(2000, 1010, 2000, 0, { x: 1n << 84n, y: 1n << 84n, z: 1n << 84n }), mid,
    [{ at: at(2000, 1000, 2000, 0, { x: 1n << 84n, y: 1n << 84n, z: 1n << 84n }), cores: 1, strength: '1' }]),
  fieldCase('weak, not held', 'Two one-core wells at 0.5x either side of the body on X, 4 gibsons from each, and the body offset so a little pull remains: just above the hold threshold of 1/16 g.',
    at(2000, 1000, 2000), mid, [{ at: at(1996, 1000, 2000), cores: 1, strength: '0.5' }, { at: at(2004, 1001, 2000), cores: 1, strength: '0.5' }], [0, 0, 1]),
]
const byName = Object.fromEntries(field.map((c) => [c.name, c]))
check(near(byName['above one core'].G[1], -1) && near(byName['above one core'].W, 22 / 31), 'above one core')
check(byName['below one core'].up[1] === -1, 'below one core: up is -Y')
check(near(byName['on the core'].G[0], -1) && byName['on the core'].up[0] === 1, 'on the core')
check(near(byName['four cores at 2x'].G[0], -1.5) && near(byName['four cores at 2x'].G[1], -0.25), 'four cores at 2x')
check(byName['binary midpoint'].up_held && byName['binary midpoint'].up[2] === 1, 'binary midpoint holds up')
check(!byName['the wall, outside'].wells[0].felt && byName['the wall, inside'].wells[0].felt, 'the wall')
check(!byName['the other plane'].wells[0].felt, 'the other plane')
check(JSON.stringify(byName['far out in the lattice'].G) === JSON.stringify(byName['above one core'].G), 'far out')
check(!byName['weak, not held'].up_held, 'weak, not held')

// ---------- entries ----------
const OWNER = '1'.repeat(64)
const T = 1797600000
const wellC = coordOf(C0)
const base = () => ({
  kind: W.ENTRY_KIND, pubkey: OWNER, created_at: T, content: '',
  tags: [['version', '1'], ['C', wellC], ['cores', '4'], ['strength', '1'], ['placed', String(T)], ['-']],
})
const edit = (fn) => { const e = base(); fn(e); return e }
const setTag = (name, value) => (e) => { e.tags = e.tags.map((t) => (t[0] === name ? [name, value] : t)) }
const BAG = { pubkey: OWNER, created_at: T }
const entryCases = [
  ['standing', 'A standing well of four cores at 1x, the placing entry: placed equals created_at.', base(), BAG],
  ['strength changed', 'A later entry of the same placement: the strength changed to 2x, created_at later, placed carried forward.', edit((e) => { e.created_at = T + 600; setTag('strength', '2')(e) }), { ...BAG, created_at: T + 600 }],
  ['picked up', 'The same entry marked picked up.', edit((e) => { e.created_at = T + 900; e.tags.splice(5, 0, ['status', 'out']) }), { ...BAG, created_at: T + 900 }],
  ['unknown tag', 'An unknown tag is ignored.', edit((e) => e.tags.push(['x-later', 'anything'])), BAG],
  ['no protected tag', 'Lacking the - tag is not a reason to drop it.', edit((e) => { e.tags = e.tags.filter((t) => t[0] !== '-') }), BAG],
  ['three cores', 'cores is not one of the six steps.', edit(setTag('cores', '3')), BAG],
  ['sixty-four cores', 'cores above the top step.', edit(setTag('cores', '64')), BAG],
  ['strength 1.0', 'strength is spelled exactly 0.5, 1 or 2.', edit(setTag('strength', '1.0')), BAG],
  ['strength 1.5', 'strength between the steps.', edit(setTag('strength', '1.5')), BAG],
  ['placed with a leading zero', 'placed is a decimal with no leading zeros.', edit(setTag('placed', '0' + String(T))), BAG],
  ['placed after created_at', 'placed is later than the entry\'s own created_at.', edit(setTag('placed', String(T + 1))), BAG],
  ['created_at after the bag', 'The entry is newer than the bag that holds it.', base(), { ...BAG, created_at: T - 1 }],
  ['C in the next room', 'C names a gibson of the next room on X.', edit(setTag('C', coordOf(at(4096, 1000, 2000)))), BAG],
  ['C in the twin', 'C names the twin room (ideaspace): inside the room or its twin, so it is kept.', edit(setTag('C', coordOf(at(2000, 1000, 2000, 1)))), BAG],
  ['version 2', 'An unknown version.', edit(setTag('version', '2')), BAG],
  ['missing cores', 'No cores tag.', edit((e) => { e.tags = e.tags.filter((t) => t[0] !== 'cores') }), BAG],
  ['cores twice', 'Two cores tags.', edit((e) => e.tags.push(['cores', '4'])), BAG],
  ['status in', 'A status tag other than out.', edit((e) => e.tags.push(['status', 'in'])), BAG],
  ['other signer', 'Signed by someone other than the bag\'s author.', edit((e) => { e.pubkey = '2'.repeat(64) }), BAG],
  ['aurora kind', 'Kind 3344 is the Aurora entry, not a well.', edit((e) => { e.kind = 3344 }), BAG],
  ['from a Well', 'Placed from a Well 4 (§8.21): ["from", "well"] after placed. A pick-up gives back a Well 4.', edit((e) => e.tags.splice(5, 0, ['from', 'well'])), BAG],
  ['from a Well, picked up', 'The same, its strength changed and then picked up: the from tag carried forward on both.', edit((e) => { e.created_at = T + 900; setTag('strength', '2')(e); e.tags.splice(5, 0, ['from', 'well'], ['status', 'out']) }), { ...BAG, created_at: T + 900 }],
  ['from twice', 'Two from tags: the entry stands, placed from cores.', edit((e) => e.tags.splice(5, 0, ['from', 'well'], ['from', 'well'])), BAG],
  ['from another value', 'A from tag with another value: the entry stands, placed from cores.', edit((e) => e.tags.splice(5, 0, ['from', 'cores'])), BAG],
  ['from another length', 'A from tag with an extra element, ["from", "well", "x"]: the entry stands, placed from cores.', edit((e) => e.tags.splice(5, 0, ['from', 'well', 'x'])), BAG],
]
const entries = entryCases.map(([name, note, entry, bag]) => {
  const r = W.checkEntry(entry, ROOM, bag)
  return { name, note, bag_created_at: bag.created_at, entry, valid: r.ok, ...(r.ok ? { standing: r.standing, from_well: W.placedFromWell(entry) } : { reason: r.reason }) }
})
const ent = Object.fromEntries(entries.map((e) => [e.name, e]))
check(ent['standing'].valid && ent['standing'].standing, 'standing entry')
check(ent['picked up'].valid && !ent['picked up'].standing, 'picked up')
check(ent['C in the twin'].valid && !ent['C in the next room'].valid, 'C checks')
check(entries.filter((e) => !e.valid).length === 14, 'fourteen rejected entries')
check(ent['from a Well'].from_well && ent['from a Well, picked up'].from_well && !ent['from a Well, picked up'].standing && !ent['from twice'].from_well && ent['from twice'].valid && !ent['from another value'].from_well && ent['from another length'].valid && !ent['from another length'].from_well && !ent['standing'].from_well, 'from a Well')

console.log(JSON.stringify({
  about: 'Test vectors for DECK-0010 §8.12, the gravity well. Not normative: where they disagree with the DECK, the DECK is right. Pulls are in g, the client\'s walking gravity; distances in gibsons; every number rounded to 9 decimal places.',
  room: { base: { x: ROOM.x.toString(), y: ROOM.y.toString(), z: ROOM.z.toString() }, note: 'Every case but one is in this height 12 room, in dataspace. Each offset_in_gibson is where the body is inside its gibson, from 0 to 1 on each axis; a well stands at the centre of the gibson its C names.' },
  constants, pooling, falloff, field, entries,
}, null, 2))
