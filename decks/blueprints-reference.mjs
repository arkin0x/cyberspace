// Reference implementation of DECK-0010 (Blueprints): gathering the arrangement a smash takes, the
// isolation check, the encoding, the key and the lookup, the location lock, the public sheet of a
// record, and the sealed prize.
//
// Node 18 or later, no dependencies beyond node:crypto. Signing and verifying events (the record,
// kind 33343, and the card, kind 3343) need BIP-340, which node:crypto does not have; the vectors
// generator, blueprints-vectors.mjs, uses nostr-tools to sign them. Where this file and the DECK disagree,
// the DECK is right and this file is a bug.
import { createHash, pbkdf2Sync, createCipheriv, createDecipheriv } from 'node:crypto'

const enc = new TextEncoder()

// ---------- constants (DECK-0010 §3, §4, §5, §6) ----------
export const DOMAIN = 'CYBERSPACE_BLUEPRINT_V1'   // the domain label and version, 23 ASCII bytes
export const DOMAIN_BYTES = enc.encode(DOMAIN)
export const ITERATIONS = 500000                   // PBKDF2 rounds, fixed by the version
export const KEY_BYTES = 32
export const MAX_SIDE = 16                         // the most cells a box has on one axis
export const REACH_COMPILER = 16                   // the reach N of a smash with the Compiler (§4.1)
export const REACH_BARE = 3                        // and with a bare hand (§8.2)
export const RECORD_KIND = 33343
export const CARD_KIND = 3343
export const RECORD_MAX_BYTES = 98304
export const TITLE_MAX = 64
export const TEXT_MAX = 280
export const VIEW_MAX_CHARS = 16384
export const VIEWS = ['x', 'y', 'z', 'iso']
export const REVEALS = ['hidden', 'description', 'silhouette', 'render']
export const PRIZE_MARK = 'cyberspace:blueprint'
export const TOOLS = ['compiler', 'quarry-charge', 'aurora', 'swarm-pod', 'missile', 'quarry-charge-plus']
export const AXIS_BITS = 85n
export const AXIS_MASK = (1n << AXIS_BITS) - 1n

// The Compiler's recipe (DECK-0010 §8.3, owner 2026-11-27): an upright T hammer in a box 3 (X) by 3 (Y)
// by 1 (Z). Two Ferrovein (40) are the handle; Rustband (5), Glowcore (42), Rustband (5) are the head.
// Cells are [x, y, z, id] relative to the box's lowest corner.
export const COMPILER_RECIPE = [
  [1, 0, 0, 40], [1, 1, 0, 40],
  [0, 2, 0, 5], [1, 2, 0, 42], [2, 2, 0, 5],
]

// The Quarry Charge's recipe (DECK-0010 §8.5, owner 2026-11-27): a cross of seven in a 3 by 3 by 3 box.
// Umberslate (2) below and above a Ferrovein (40); Rustband (5) on -X, -Z and +Z; Cinderrock (7) on +X.
export const QUARRY_CHARGE_RECIPE = [
  [1, 0, 1, 2],
  [1, 1, 0, 5], [0, 1, 1, 5], [1, 1, 1, 40], [2, 1, 1, 7], [1, 1, 2, 5],
  [1, 2, 1, 2],
]
// The Aurora's recipe (DECK-0010 §8.7, owner 2026-12-15): 22 blocks in a 3 by 3 by 3 box. The lowest layer is a
// ring of eight Driftsilt (3) around a Glowcore (42); the middle layer a ring of eight Rimeglass (10) around
// the Auroric (194); the top layer a Prismite (8) on each of its four corners.
export const AURORA_RECIPE = [
  [0, 0, 0, 3], [1, 0, 0, 3], [2, 0, 0, 3], [0, 0, 1, 3], [1, 0, 1, 42], [2, 0, 1, 3], [0, 0, 2, 3], [1, 0, 2, 3], [2, 0, 2, 3],
  [0, 1, 0, 10], [1, 1, 0, 10], [2, 1, 0, 10], [0, 1, 1, 10], [1, 1, 1, 194], [2, 1, 1, 10], [0, 1, 2, 10], [1, 1, 2, 10], [2, 1, 2, 10],
  [0, 2, 0, 8], [2, 2, 0, 8], [0, 2, 2, 8], [2, 2, 2, 8],
]
// The Swarm Pod's recipe (DECK-0010 §8.9, owner 2026-12-14): 44 blocks in a box 11 (X) by 4 (Y) by 5 (Z), the same
// across X. A backpack at the centre: a frame of Gridstone (1) round an open slot, a Chronite (195) at its back,
// Basaltine (9) either side of it and behind it, a Cobaltine (41) and a Glowcore (42) stacked above the one behind, and
// Magmaflow (12) under its sides. A launcher either side, joined to it by an arm of two Gridstone: a Magmaflow under a
// plus of five Basaltine, capped with a plus of five Prismite (8). Rows are the owner's layers y = 0 to 3, each from
// z = 4 (sunward) down to z = 0, x = 0 to 10 left to right.
const POD_LETTERS = { G: 1, B: 9, P: 8, M: 12, C: 195, O: 41, W: 42 }
const POD_LAYERS = [
  ['.....G.....', '.....G.....', '....GGG....', '....M.M....', '...........'],
  ['.....G.....', '....G.G....', '....G.G....', '.M.GBCBG.M.', '.....B.....'],
  ['...........', '...........', '.B.......B.', 'BBBG...GBBB', '.B...O...B.'],
  ['...........', '...........', '.P.......P.', 'PPP.....PPP', '.P...W...P.'],
]
export const SWARM_POD_RECIPE = POD_LAYERS.flatMap((rows, y) => rows.flatMap((row, i) =>
  [...row].flatMap((ch, x) => (ch === '.' ? [] : [[x, y, rows.length - 1 - i, POD_LETTERS[ch]]]))))
// The Missile's recipe (DECK-0010 §8.10, owner 2026-12-14): a column of four, bottom to top Cinderrock (7),
// Basaltine (9), Frostshale (6) and Prismite (8).
export const MISSILE_RECIPE = [
  [0, 0, 0, 7], [0, 1, 0, 9], [0, 2, 0, 6], [0, 3, 0, 8],
]
// The Missile Battery's recipe (DECK-0010 §8.13, owner 2026-12-18): four Missile columns side by side in a square of
// two by two, each column upright, bottom to top Cinderrock (7), Basaltine (9), Frostshale (6) and Prismite (8), so
// every layer of the box is one block type. Box 2 (X) by 4 (Y) by 2 (Z), 16 blocks, every cell of the box filled.
export const MISSILE_BATTERY_RECIPE = [[0, 0], [1, 0], [0, 1], [1, 1]].flatMap(([x, z]) =>
  MISSILE_RECIPE.map(([, y, , id]) => [x, y, z, id]))
// Quarry Charge+'s recipe (DECK-0010 §8.17, owner 2026-12-24): a full 3 by 3 by 3 box, the Quarry Charge's cross in the
// middle, Mossveil (4) on the corners, Lumenwood (13) on the upright edges, Driftsilt (3) on the edges that lie flat.
const PLUS_LAYERS = [[4, 3, 4, 3, 0, 3, 4, 3, 4], [13, 0, 13, 0, 0, 0, 13, 0, 13], [4, 3, 4, 3, 0, 3, 4, 3, 4]]
export const QUARRY_PLUS_RECIPE = [
  ...PLUS_LAYERS.flatMap((l, y) => l.flatMap((id, i) => (id ? [[i % 3, y, Math.floor(i / 3), id]] : []))),
  ...QUARRY_CHARGE_RECIPE,
]
// The materials' recipes (§8.18): each yields made blocks (DECK-0009 §2.3). Full layers from y = 0 up, or a column.
const layersOf = (ids, wide) => ids.flatMap((id, y) => Array.from({ length: wide * wide }, (_, i) => [i % wide, y, Math.floor(i / wide), id]))
const columnOf = (ids) => ids.map((id, y) => [0, y, 0, id])
export const MADE_MIN = 64                         // made block ids (DECK-0009 §2.3)
export const MADE_MAX = 191
export const MATERIAL_RECIPES = [
  { name: 'hullplate', cells: layersOf([1, 40, 2], 3), prize: { type: 'block', block: 64, count: 8 } },
  { name: 'hullplate-bulk', cells: layersOf([1, 40, 2], 6), prize: { type: 'block', block: 64, count: 40 } },
  { name: 'chromeblade', cells: layersOf([6, 40, 10], 3), prize: { type: 'block', block: 65, count: 4 } },
  { name: 'darkglass', cells: columnOf([14, 7, 14]), prize: { type: 'block', block: 66, count: 3 } },
  { name: 'strut', cells: columnOf([40, 40, 40]), prize: { type: 'block', block: 67, count: 3 } },
  { name: 'coil', cells: columnOf([41, 7, 41]), prize: { type: 'block', block: 68, count: 3 } },
  { name: 'thruster', cells: [[1, 1, 1, 42], [0, 1, 1, 68], [2, 1, 1, 68], [1, 0, 1, 68], [1, 2, 1, 68], [1, 1, 0, 68], [1, 1, 2, 68]], prize: { type: 'block', block: 69, count: 1 } },
  { name: 'lens', cells: columnOf([14, 8, 14]), prize: { type: 'block', block: 70, count: 3 } },
  // Compiles only where every one of its cells is changed (§8.18): the ground makes this shape by itself.
  { name: 'mossweave', cells: layersOf([2, 4], 3), prize: { type: 'block', block: 71, count: 12 }, changedOnly: true },
]
// The Well Cores' recipes (§8.20): a full box of Singularity cores (196), standing upright, its footprint square, so the
// same under every quarter turn about Y. Each yields one Well Core (DECK-0009 §2.3, made blocks 72 to 77).
export const SINGULARITY_CORE = 196
const coreBoxOf = ([sx, sy, sz]) => Array.from({ length: sx * sy * sz }, (_, i) => [i % sx, Math.floor(i / (sx * sz)), Math.floor(i / sx) % sz, SINGULARITY_CORE])
export const WELL_CORE_RECIPES = [
  { name: 'well-core-1', box: [1, 1, 1], block: 72 },
  { name: 'well-core-2', box: [1, 2, 1], block: 73 },
  { name: 'well-core-4', box: [2, 1, 2], block: 74 },
  { name: 'well-core-8', box: [2, 2, 2], block: 75 },
  { name: 'well-core-16', box: [2, 4, 2], block: 76 },
  { name: 'well-core-32', box: [4, 2, 4], block: 77 },
].map(({ name, box, block }) => ({ name, box, cells: coreBoxOf(box), prize: { type: 'block', block, count: 1 } }))
// The Wells' recipes (§8.21): in a 5 by 5 by 5 box, the Well Core x in the middle cell, a Coil (68) on each of its six
// faces, Cobaltine (41) in the other 20 cells of the inner 3 by 3 by 3, and Chromeblade (65) in the 98 cells of the outer
// shell less its 8 corners: 117 blocks. The same under every quarter turn about any axis and upside down. Each yields one
// Well x (DECK-0009 §2.3, made blocks 78 to 83).
export const COBALTINE = 41, CHROMEBLADE = 65, COIL = 68
export const wellCellOf = (x, y, z, core) => {
  const edge = (v) => v === 0 || v === 4
  const out = [x, y, z].filter(edge).length
  if (out === 3) return 0
  if (out > 0) return CHROMEBLADE
  const off = [x, y, z].filter((v) => v !== 2).length
  return off === 0 ? core : off === 1 ? COIL : COBALTINE
}
const wellBoxOf = (core) => {
  const cells = []
  for (let y = 0; y < 5; y++) for (let z = 0; z < 5; z++) for (let x = 0; x < 5; x++) { const id = wellCellOf(x, y, z, core); if (id) cells.push([x, y, z, id]) }
  return cells
}
export const WELL_RECIPES = [1, 2, 4, 8, 16, 32].map((x, i) => ({ name: `well-${x}`, box: [5, 5, 5], core: 72 + i, cells: wellBoxOf(72 + i), prize: { type: 'block', block: 78 + i, count: 1 } }))
// The Gravity Well (§8.21): the six Wells' recipes as ONE blueprint, its middle cell a slot for any Well Core. The slot
// is how the family is shown and taught, never how it is matched: a build is matched against the six exact recipes, and
// the Well it yields is the one of the core in the slot. The slot is no block, so the family has no key of its own.
export const WELL_SLOT = [2, 2, 2]
export const WELL_SLOT_TAKES = WELL_RECIPES.map((r) => r.core)
// The 116 blocks round the slot, the same for all six.
export const WELL_FAMILY_SHELL = wellBoxOf(0)
// The build with `block` in the slot (0 leaves it empty).
export const wellFamilyFill = (block) => block ? [...WELL_FAMILY_SHELL, [...WELL_SLOT, block]] : [...WELL_FAMILY_SHELL]
// The Well recipe a set of cells is exactly, or null: compared block for block with the six, nothing taking "any".
const cellsKey = (cells) => cells.map((c) => c.join(',')).sort().join(';')
export const wellRecipeOf = (cells) => WELL_RECIPES.find((r) => cellsKey(r.cells) === cellsKey(cells)) ?? null
// The game recipes (§8.4): the only blueprints whose prize may be a tool or a made block.
export const GAME_RECIPES = [
  { name: 'compiler', cells: COMPILER_RECIPE, prize: { type: 'tool', tool: 'compiler' } },
  { name: 'quarry-charge', cells: QUARRY_CHARGE_RECIPE, prize: { type: 'tool', tool: 'quarry-charge', count: 7 } },
  { name: 'aurora', cells: AURORA_RECIPE, prize: { type: 'tool', tool: 'aurora' } },
  { name: 'swarm-pod', cells: SWARM_POD_RECIPE, prize: { type: 'tool', tool: 'swarm-pod' } },
  { name: 'missile', cells: MISSILE_RECIPE, prize: { type: 'tool', tool: 'missile', count: 50 } },
  { name: 'missile-battery', cells: MISSILE_BATTERY_RECIPE, prize: { type: 'tool', tool: 'missile', count: 400 } },
  { name: 'quarry-charge-plus', cells: QUARRY_PLUS_RECIPE, prize: { type: 'tool', tool: 'quarry-charge-plus', count: 7 } },
  ...MATERIAL_RECIPES,
  ...WELL_CORE_RECIPES,
  ...WELL_RECIPES,
]

// ---------- primitives ----------
export function sha256(...parts) {
  const h = createHash('sha256')
  for (const p of parts) h.update(p)
  return new Uint8Array(h.digest())
}
export const hex = (b) => Buffer.from(b).toString('hex')
export const unhex = (s) => new Uint8Array(Buffer.from(s, 'hex'))
const k3 = (x, y, z) => `${x},${y},${z}`

// ---------- the arrangement (DECK-0010 §3.1 to §3.3) ----------
// An arrangement is { size: {x, y, z}, cells: [[x, y, z, id], ...] } with every cell inside the box,
// every id from 1 to 65535, and no cell given twice. Cells of the box that it does not list are empty.
export function arrangementFrom(cells) {
  let mx = Infinity, my = Infinity, mz = Infinity, Mx = -Infinity, My = -Infinity, Mz = -Infinity
  for (const [x, y, z] of cells) {
    mx = Math.min(mx, x); my = Math.min(my, y); mz = Math.min(mz, z)
    Mx = Math.max(Mx, x); My = Math.max(My, y); Mz = Math.max(Mz, z)
  }
  const size = { x: Mx - mx + 1, y: My - my + 1, z: Mz - mz + 1 }
  const rel = cells.map(([x, y, z, id]) => [x - mx, y - my, z - mz, id])
  return { size, cells: rel, origin: { x: mx, y: my, z: mz } }
}

// Scan order: Y outermost, then Z, then X fastest. index = x + sx * (z + sz * y).
export const scanIndex = (size, x, y, z) => x + size.x * (z + size.z * y)

export function scanIds(arr) {
  const { size } = arr
  const n = size.x * size.y * size.z
  const ids = new Array(n).fill(0)
  for (const [x, y, z, id] of arr.cells) ids[scanIndex(size, x, y, z)] = id
  return ids
}

// The encoding (§3.3): DOMAIN || sx || sz || sy || two bytes per cell, big-endian, in scan order,
// then, for a location lock only, the 32-byte region key.
export function encodeArrangement(arr, regionKey = null) {
  const { size } = arr
  for (const a of ['x', 'y', 'z']) {
    if (!Number.isInteger(size[a]) || size[a] < 1 || size[a] > MAX_SIDE) throw new Error(`box side ${a} out of range`)
  }
  if (regionKey && regionKey.length !== 32) throw new Error('region key must be 32 bytes')
  const ids = scanIds(arr)
  const out = new Uint8Array(DOMAIN_BYTES.length + 3 + 2 * ids.length + (regionKey ? 32 : 0))
  let o = 0
  out.set(DOMAIN_BYTES, o); o += DOMAIN_BYTES.length
  out[o++] = size.x; out[o++] = size.z; out[o++] = size.y
  for (const id of ids) {
    if (!Number.isInteger(id) || id < 0 || id > 65535) throw new Error('block id out of range')
    out[o++] = id >> 8; out[o++] = id & 0xff
  }
  if (regionKey) out.set(regionKey, o)
  return out
}

// The key and the lookup (§3.4).
export const arrangementKey = (encoding) => new Uint8Array(pbkdf2Sync(encoding, DOMAIN_BYTES, ITERATIONS, KEY_BYTES, 'sha256'))
export const lookupOf = (key) => hex(sha256(key))

// ---------- gathering (§4) ----------
// world: a Map from "x,y,z" to a nonzero block id: every occupied cell the smasher's client resolves
// near the hit, in one plane (DECK-0009 §7, plus unpublished changes). Coordinates are plain integers
// here; a client works modulo 2^85 on each axis.
// Gathering (§4.1, §4.2). bare = true is a bare-hand smash. N is the reach; the window is the hit's
// minus (N - 1) to plus (N - 1) on each axis, (2N - 1) cells, the hit at its centre. The group is the
// arrangement when it is isolated (no other block touches it) and at most N cells on every axis,
// whichever of its cells was struck.
// ground: an optional Map from "x,y,z" to the generated ground's id there (absent = 0). A group whose
// every block equals the ground is natural and never an arrangement (§4.2, condition 3). Without a ground
// map, every block counts as changed.
export function gather(world, hit, bare = false, ground = null) {
  const [hx, hy, hz] = hit
  if (!world.get(k3(hx, hy, hz))) throw new Error('the hit cell is empty')
  const N = bare ? REACH_BARE : REACH_COMPILER, r = N - 1
  const inWindow = (x, y, z) =>
    x >= hx - r && x <= hx + r && y >= hy - r && y <= hy + r && z >= hz - r && z <= hz + r
  const seen = new Set([k3(hx, hy, hz)])
  const queue = [[hx, hy, hz]]
  const group = []
  while (queue.length) {
    const [x, y, z] = queue.shift()
    group.push([x, y, z, world.get(k3(x, y, z))])
    for (let dy = -1; dy <= 1; dy++) for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) {
      if (!dx && !dy && !dz) continue
      const nx = x + dx, ny = y + dy, nz = z + dz, key = k3(nx, ny, nz)
      if (seen.has(key) || !inWindow(nx, ny, nz) || !world.get(key)) continue
      seen.add(key); queue.push([nx, ny, nz])
    }
  }
  group.sort((a, b) => a[1] - b[1] || a[2] - b[2] || a[0] - b[0])
  let mx = Infinity, my = Infinity, mz = Infinity, Mx = -Infinity, My = -Infinity, Mz = -Infinity
  for (const [x, y, z] of group) {
    mx = Math.min(mx, x); my = Math.min(my, y); mz = Math.min(mz, z); Mx = Math.max(Mx, x); My = Math.max(My, y); Mz = Math.max(Mz, z)
  }
  const extent = { x: Mx - mx + 1, y: My - my + 1, z: Mz - mz + 1 }
  // Isolation (§4.2): no block outside the group touches a block of the group through a face, an edge or a
  // corner. Inside the window the group already holds every block that touches it, so an intruder is always
  // just outside the window. A block near the group that touches none of its blocks does not matter.
  const members = new Set(group.map(([x, y, z]) => k3(x, y, z)))
  const seenI = new Set(), intruders = []
  for (const [x, y, z] of group) {
    for (let dy = -1; dy <= 1; dy++) for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) {
      const nx = x + dx, ny = y + dy, nz = z + dz, key = k3(nx, ny, nz)
      if (members.has(key) || seenI.has(key) || !world.get(key)) continue
      seenI.add(key); intruders.push([nx, ny, nz])
    }
  }
  intruders.sort((a, b) => a[1] - b[1] || a[2] - b[2] || a[0] - b[0])
  const isolated = intruders.length === 0
  const fits = extent.x <= N && extent.y <= N && extent.z <= N
  const changed = !ground || group.some(([x, y, z, id]) => id !== (ground.get(k3(x, y, z)) ?? 0))
  return { reach: N, group, extent, isolated, intruders, fits, changed, arrangement: isolated && fits && changed ? arrangementFrom(group) : null }
}

// ---------- regions, for the location lock (CYBERSPACE_V2.md §4.6, §4.7, §7.2) ----------
const cantorPair = (a, b) => { const s = a + b; return (s * (s + 1n)) / 2n + b }
export function subtreeCantor(base, h) {
  let v = []
  for (let i = 0n; i < (1n << BigInt(h)); i++) v.push(base + i)
  for (let l = 0; l < h; l++) { const n = []; for (let i = 0; i < v.length; i += 2) n.push(cantorPair(v[i], v[i + 1])); v = n }
  return v[0]
}
function intToBytesBeMin(n) {
  if (n === 0n) return new Uint8Array([0])
  let s = n.toString(16); if (s.length % 2) s = '0' + s
  return unhex(s)
}
// The aligned region of height h holding the cell (x, y, z) (BigInts); its key is plane-free.
export function regionOf(x, y, z, h) {
  const H = BigInt(h)
  const X = (x >> H) << H, Y = (y >> H) << H, Z = (z >> H) << H
  const regionN = cantorPair(cantorPair(subtreeCantor(X, h), subtreeCantor(Y, h)), subtreeCantor(Z, h))
  const key = sha256(intToBytesBeMin(regionN))
  return { base: { X, Y, Z }, h, regionN, key, lookupId: hex(sha256(key)) }
}
// The region of height h that holds the whole box, or null when the box straddles a region border
// (§3.5). lo and hi are the box's lowest and highest cells, as BigInts.
export function regionHoldingBox(lo, hi, h) {
  const a = regionOf(lo.x, lo.y, lo.z, h), b = regionOf(hi.x, hi.y, hi.z, h)
  return a.base.X === b.base.X && a.base.Y === b.base.Y && a.base.Z === b.base.Z ? a : null
}

// ---------- the public sheet (§5.3) ----------
// Runs arrays (DECK-0003 §1.4a): a non-negative entry is a value, -N means N more copies of the
// value before it.
export function toRuns(values) {
  const out = []
  for (let i = 0; i < values.length;) {
    let j = i + 1
    while (j < values.length && values[j] === values[i]) j++
    out.push(values[i]); if (j - i > 1) out.push(-(j - i - 1))
    i = j
  }
  return out
}
export function expandRuns(runs, length, palLength) {
  if (!Array.isArray(runs) || !runs.length) throw new Error('runs: empty')
  const out = []
  for (const e of runs) {
    if (!Number.isInteger(e) || Object.is(e, -0)) throw new Error('runs: not an integer')
    if (e >= 0) {
      if (e >= palLength) throw new Error('runs: index past the palette')
      if (out.length + 1 > length) throw new Error('runs: too long')
      out.push(e)
    } else {
      if (!out.length) throw new Error('runs: starts with a repeat')
      if (out.length - e > length) throw new Error('runs: too long')
      const v = out[out.length - 1]
      for (let i = 0; i < -e; i++) out.push(v)
    }
  }
  if (out.length !== length) throw new Error('runs: too short')
  return out
}

// The recipe reveal: `revealed` is a Set of "x,y,z" (box-relative) cells whose ids the sheet shows.
// Palette order: 0 (if any cell is empty), null (if any cell is hidden), then revealed ids ascending.
export function makeSheetShape(arr, revealed) {
  const ids = scanIds(arr)
  const { size } = arr
  const vals = []
  for (let y = 0; y < size.y; y++) for (let z = 0; z < size.z; z++) for (let x = 0; x < size.x; x++) {
    const id = ids[scanIndex(size, x, y, z)]
    vals.push(id === 0 ? 0 : revealed.has(k3(x, y, z)) ? id : null)
  }
  const shown = [...new Set(vals.filter((v) => v !== null && v !== 0))].sort((a, b) => a - b)
  const pal = [...(vals.includes(0) ? [0] : []), ...(vals.includes(null) ? [null] : []), ...shown]
  const idx = new Map(pal.map((v, i) => [v, i]))
  return { size: { ...size }, pal, cells: toRuns(vals.map((v) => idx.get(v))) }
}
export const revealAll = (arr) => new Set(arr.cells.map(([x, y, z]) => k3(x, y, z)))

// Reads a sheet's shape back: per scan cell, 0 empty, null hidden, or the revealed id. Throws on a
// malformed shape (§5.4, checks 6 to 9).
export function readSheetShape(sheet) {
  const { size, pal, cells } = sheet
  for (const a of ['x', 'y', 'z']) if (!Number.isInteger(size?.[a]) || size[a] < 1 || size[a] > MAX_SIDE) throw new Error('size')
  if (!Array.isArray(pal) || pal.length < 1 || pal.length > 256) throw new Error('pal')
  for (const v of pal) if (v !== null && !(Number.isInteger(v) && v >= 0 && v <= 65535)) throw new Error('pal entry')
  if (new Set(pal.map(String)).size !== pal.length) throw new Error('pal repeats an entry')
  const n = size.x * size.y * size.z
  const vals = expandRuns(cells, n, pal.length).map((i) => pal[i])
  const used = new Set(vals.map(String))
  for (const v of pal) if (!used.has(String(v))) throw new Error('pal names a value no cell uses')
  const occ = []
  for (let y = 0; y < size.y; y++) for (let z = 0; z < size.z; z++) for (let x = 0; x < size.x; x++) {
    if (vals[scanIndex(size, x, y, z)] !== 0) occ.push([x, y, z])
  }
  if (!occ.length) throw new Error('no occupied cell')
  // Tight: every face of the box holds an occupied cell.
  const tight = ['x', 'y', 'z'].every((a, i) => occ.some((c) => c[i] === 0) && occ.some((c) => c[i] === size[a] - 1))
  if (!tight) throw new Error('box not tight')
  // Connected through faces, edges and corners.
  const set = new Set(occ.map((c) => k3(...c)))
  const seen = new Set([k3(...occ[0])]); const q = [occ[0]]
  while (q.length) {
    const [x, y, z] = q.shift()
    for (let dy = -1; dy <= 1; dy++) for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) {
      const key = k3(x + dx, y + dy, z + dz)
      if (set.has(key) && !seen.has(key)) { seen.add(key); q.push([x + dx, y + dy, z + dz]) }
    }
  }
  if (seen.size !== occ.length) throw new Error('shape not connected')
  return vals
}

// Does an arrangement agree with a sheet? (Every occupied cell where the sheet has one, every revealed
// id equal.) A client that has unsealed a prize MAY use this to tell its user the hints were true.
export function arrangementFitsSheet(arr, sheet) {
  const vals = readSheetShape(sheet)
  if (arr.size.x !== sheet.size.x || arr.size.y !== sheet.size.y || arr.size.z !== sheet.size.z) return false
  const ids = scanIds(arr)
  return ids.every((id, i) => (id === 0 ? vals[i] === 0 : vals[i] === null || vals[i] === id))
}

// ---------- the prize (§5.5) ----------
// AES-256-GCM under the arrangement's key: nonce(12) || ciphertext || tag(16), standard base64.
export function sealPrize(key, prize, nonce) {
  const c = createCipheriv('aes-256-gcm', key, nonce)
  const ct = Buffer.concat([c.update(Buffer.from(JSON.stringify(prize), 'utf8')), c.final()])
  return Buffer.concat([Buffer.from(nonce), ct, c.getAuthTag()]).toString('base64')
}
export function openPrize(key, payload) {
  const b = Buffer.from(payload, 'base64')
  if (b.length < 28) return null
  try {
    const d = createDecipheriv('aes-256-gcm', key, b.subarray(0, 12))
    d.setAuthTag(b.subarray(b.length - 16))
    const pt = Buffer.concat([d.update(b.subarray(12, b.length - 16)), d.final()])
    return JSON.parse(pt.toString('utf8'))
  } catch { return null }
}

// ---------- the record's own checks (§5.4), apart from id and signature ----------
const HEX64 = /^[0-9a-f]{64}$/
const DATA_URI = /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/
export function serializedLength(ev) {
  return Buffer.byteLength(JSON.stringify({ id: ev.id, pubkey: ev.pubkey, created_at: ev.created_at, kind: ev.kind, tags: ev.tags, content: ev.content, sig: ev.sig }), 'utf8')
}
export const RECORD_TAGS = { d: 2, version: 2, encrypted: 4, title: 2, alt: 2, 'no-broadcast': 1 }
const SHEET_FIELDS = ['size', 'pal', 'cells', 'lock', 'height', 'prize']
const SIZE_FIELDS = ['x', 'y', 'z']
const PRIZE_FIELDS = ['reveal', 'text', 'name', 'views']
// Free text holds no control character (U+0000..U+001F, U+007F) and no lone surrogate (§5.3).
const BAD_TEXT = /[\u0000-\u001f\u007f]|[\ud800-\udbff](?![\udc00-\udfff])|(?<![\ud800-\udbff])[\udc00-\udfff]/
export const freeTextOk = (s) => typeof s === 'string' && !BAD_TEXT.test(s)
// The canonical serialization (§5.2): what a card's content must be, byte for byte.
export const canonicalRecord = (ev) => JSON.stringify({ id: ev.id, pubkey: ev.pubkey, created_at: ev.created_at, kind: ev.kind, tags: ev.tags, content: ev.content, sig: ev.sig })
export function checkRecord(ev) {
  if (ev.kind !== RECORD_KIND) return 'kind'
  if (serializedLength(ev) > RECORD_MAX_BYTES) return 'too large'
  const seen = new Set()
  for (const t of ev.tags) {
    if (!Array.isArray(t) || !(t[0] in RECORD_TAGS)) return `unknown tag ${Array.isArray(t) ? t[0] : ''}`
    if (seen.has(t[0])) return `tag ${t[0]} twice`
    if (t.length !== RECORD_TAGS[t[0]] || t.some((x) => typeof x !== 'string')) return `tag ${t[0]} elements`
    seen.add(t[0])
  }
  const tag = (n) => ev.tags.find((t) => t[0] === n)
  const d = tag('d'), v = tag('version'), e = tag('encrypted'), ti = tag('title'), alt = tag('alt')
  if (!d || !HEX64.test(d[1])) return 'd'
  if (!v || v[1] !== '1') return 'version'
  if (!e || e[1] !== 'aes-256-gcm' || e[3] !== PRIZE_MARK) return 'encrypted'
  if (ti && [...ti[1]].length > TITLE_MAX) return 'title'
  if (alt && Buffer.byteLength(alt[1], 'utf8') > TEXT_MAX) return 'alt'
  let sheet
  try { sheet = JSON.parse(ev.content) } catch { return 'content' }
  if (!sheet || typeof sheet !== 'object' || Array.isArray(sheet)) return 'content'
  if (Object.keys(sheet).some((k) => !SHEET_FIELDS.includes(k))) return 'unknown sheet field'
  if (sheet.size && typeof sheet.size === 'object' && Object.keys(sheet.size).some((k) => !SIZE_FIELDS.includes(k))) return 'unknown size field'
  if (sheet.prize && typeof sheet.prize === 'object' && Object.keys(sheet.prize).some((k) => !PRIZE_FIELDS.includes(k))) return 'unknown prize field'
  // Written plainly: compact, fields in their order, no escape but \" and \\.
  if (JSON.stringify(sheet) !== ev.content) return 'content not written plainly'
  for (const s of [ti?.[1], alt?.[1], sheet.prize?.text, sheet.prize?.name]) if (s !== undefined && !freeTextOk(s)) return 'free text'
  try { readSheetShape(sheet) } catch (err) { return `shape: ${err.message}` }
  if (sheet.lock === 'location') {
    if (!Number.isInteger(sheet.height) || sheet.height < 1 || sheet.height > 85) return 'height'
  } else if (sheet.lock !== 'standard' || 'height' in sheet) return 'lock'
  const p = sheet.prize
  if (!p || !REVEALS.includes(p.reveal)) return 'prize reveal'
  if ('text' in p && (typeof p.text !== 'string' || [...p.text].length > TEXT_MAX)) return 'prize text'
  if ('name' in p && (typeof p.name !== 'string' || [...p.name].length > TITLE_MAX || !p.name.trim())) return 'prize name'
  if (p.reveal === 'hidden' && ('text' in p || 'views' in p)) return 'hidden prize shows something'
  if (p.reveal === 'description' && (typeof p.text !== 'string' || !p.text.trim() || 'views' in p)) return 'description'
  if (p.reveal === 'silhouette' || p.reveal === 'render') {
    if (!p.views || typeof p.views !== 'object' || Array.isArray(p.views)) return 'views'
    const keys = Object.keys(p.views)
    if (!keys.length || keys.some((k) => !VIEWS.includes(k))) return 'views'
  } else if ('views' in p) return 'views'
  return null
}
// A card's own check (§7.2 step 2), apart from its signature and its record's: its content is a valid
// record's canonical serialization, byte for byte. Returns the record or a reason.
export function readCard(card) {
  let rec
  try { rec = JSON.parse(card.content) } catch { return { error: 'content' } }
  if (!rec || typeof rec !== 'object' || canonicalRecord(rec) !== card.content) return { error: 'content not canonical' }
  const why = checkRecord(rec)
  return why ? { error: why } : { record: rec }
}
// A view that breaks the picture rules is drawn as absent; it does not fail the record (§5.4 check 11).
export const viewOk = (v) => typeof v === 'string' && v.length <= VIEW_MAX_CHARS && DATA_URI.test(v)

// Reading a prize once opened (§5.5). fromGameRecipe: whether it came from the client's own copy of a
// game recipe (§8.4); a tool or a block prize from any record a relay or a card gave is not honoured. Returns a
// short description, or null for one this reader cannot read (it still keeps it).
export function readPrize(prize, fromGameRecipe = false) {
  if (!prize || typeof prize !== 'object') return null
  if ((prize.type === 'tool' || prize.type === 'block') && !fromGameRecipe) return null
  if (prize.type === 'sno' && prize.payload && typeof prize.payload === 'object') return { type: 'sno', name: prize.payload.name ?? null }
  if (prize.type === 'tool' && TOOLS.includes(prize.tool)) {
    const count = prize.count === undefined ? 1 : prize.count
    if (!Number.isInteger(count) || count < 1) return null
    return { type: 'tool', tool: prize.tool, count }
  }
  if (prize.type === 'block' && Number.isInteger(prize.block) && prize.block >= MADE_MIN && prize.block <= MADE_MAX) {
    const count = prize.count === undefined ? 1 : prize.count
    if (!Number.isInteger(count) || count < 1) return null
    return { type: 'block', block: prize.block, count }
  }
  return null
}

// ---------- ordering several records under one lookup (§6.1, §6.2) ----------
// records: verified, valid records; reader: { pubkey, follows: Set, mutes: Set }. Every record is
// kept, in order; a client shows every prize that opens (DECK-0010 §6.1).
export function rankRecords(records, reader) {
  const rank = (r) => (r.pubkey === reader.pubkey ? 1 : reader.follows.has(r.pubkey) ? 2 : 3)
  const newest = new Map()
  for (const r of records) {
    const o = newest.get(r.pubkey)
    if (!o || r.created_at > o.created_at || (r.created_at === o.created_at && r.id < o.id)) newest.set(r.pubkey, r)
  }
  return [...newest.values()]
    .filter((r) => !reader.mutes.has(r.pubkey))
    .sort((a, b) => rank(a) - rank(b) || b.created_at - a.created_at || (a.pubkey < b.pubkey ? -1 : a.pubkey > b.pubkey ? 1 : 0) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0))
}
