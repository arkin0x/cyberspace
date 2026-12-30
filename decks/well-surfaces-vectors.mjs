// Generates well-surfaces-vectors.json for DECK-0014 (well surfaces) from well-surfaces-reference.mjs,
// or checks the file against the reference. Node 18 or later, no dependencies:
//   node well-surfaces-vectors.mjs > well-surfaces-vectors.json
//   node well-surfaces-vectors.mjs --check
// Integers, ids, hex and booleans are exact. Every other number is the double the reference computes,
// written in full; a port agrees when each is within 1e-9. --check compares the file with what the
// reference writes now, value by value and exactly, and runs the checks below.
// Like the other vectors in this repository, the output is not normative: where it disagrees with
// DECK-0014-well-surfaces.md, the DECK is right and the file is a bug.
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import * as S from './well-surfaces-reference.mjs'

const check = (cond, what) => { if (!cond) throw new Error(`vector check failed: ${what}`) }
const unhex = (s) => new Uint8Array(Buffer.from(s, 'hex'))
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const near = (a, b, e = 1e-12) => a.every((v, i) => Math.abs(v - b[i]) < e)

// ---------- sizes and height (§3.2, §4) ----------

const RADII = [4, 8, 16, 32, 64, 128, 256]
const sizes = RADII.map((r) => {
  const g = S.gridOf(r)
  if (!g) return { r, grid: null }
  check(g.N % 32 === 0 && g.columns === g.N / 32, `r ${r}: N is a multiple of 32`)
  return { r, grid: { N: g.N, delta: g.delta, h: g.h, cap: g.cap, layers: g.layers, top: g.top, columns: g.columns, chunks: 6 * g.columns * g.columns, ground_cells: 6 * g.N * g.N, roof_widening: g.top / g.r } }
})

// The layer k of points straight up from the core's center, through the middle of the +y face.
const g32 = S.gridOf(32)
const HEIGHT_RADII = [31.5, 32, 32.5, 32.785398163397446, 38.283185307179586, 38.3]
const height = { r: 32, cases: HEIGHT_RADII.map((rho) => ({ p: [0, rho, 0], k: S.cellOf(g32, 0, rho, 0).k })) }

// ---------- point to cell (§3.1, §3.3) ----------

const POINT_CASES = [
  [32, [0, 40, 0], 'the middle of +y'],
  [32, [10, 33, -5], ''],
  [32, [33.2, 33.2, 0.1], 'x and y tie: x wins'],
  [32, [0, 33.2, 33.2], 'y and z tie: y wins'],
  [32, [20, 20, 20], 'a cube corner: x wins'],
  [32, [-20, -20, -20], 'the opposite corner: -x wins'],
  [32, [0, -33, 0], 'the middle of -y'],
  [32, [-33, 1, 2], ''],
  [32, [5, -3, 34], ''],
  [32, [0, 0, 32.5], 'the middle of +z'],
  [32, [0, 0, -40], 'the middle of -z'],
  [32, [31.9, 0, 0], 'inside the core: k is -1'],
  [32, [0, 50, 0], 'above the layers: k is past 7'],
  [16, [16.2, 0.3, -0.1], ''],
  [128, [-90, 100, 30], ''],
]
const pointToCell = POINT_CASES.map(([r, p, note]) => {
  const out = { r, p, cell: S.cellOf(S.gridOf(r), ...p) }
  if (note) out.note = note
  return out
})

// ---------- cell to point (§3.3) ----------

const POINT_AT = [
  [32, 2, 32, 32, 0, 'the middle of +y, on the core'],
  [32, 3, 32, 32, 0, 'the middle of -y'],
  [32, 0, 32, 32, 0, 'the middle of +x'],
  [32, 1, 32, 32, 0, 'the middle of -x'],
  [32, 4, 32, 32, 0, 'the middle of +z'],
  [32, 5, 32, 32, 0, 'the middle of -z'],
  [32, 2, 0, 0, 0, 'a cube corner, from +y'],
  [32, 0, 64, 64, 0, 'a cube corner, from +x'],
  [32, 2, 64, 32, 0, 'the seam of +y and +x, from +y'],
  [32, 0, 0, 0, 0, 'the corner of +x, +y and +z, from +x'],
  [32, 0, 32, 0, 0, 'the seam of +x and +y, from +x'],
  [32, 4, 10.5, 20.5, 3.5, 'a cell middle, layer 3'],
  [32, 1, 63, 0, 8, 'the top of the layers, near a corner'],
  [16, 3, 16, 16, 8, 'r 16, the top of the layers under -y'],
  [256, 5, 100.5, 300.5, 31.5, 'r 256, the top layer'],
]
const cellToPoint = POINT_AT.map(([r, f, u, v, w, note]) => ({ r, f, u, v, w, point: S.pointAt(S.gridOf(r), f, u, v, w), note }))

// ---------- neighbors (§3.4) ----------

const neighborCases = []
for (const r of [16, 32]) {
  const g = S.gridOf(r)
  const N = g.N
  const q = 5
  for (let f = 0; f < 6; f++) {
    for (const [di, dj, c] of [[1, 0, { f, i: N - 1, j: q, k: 0 }], [-1, 0, { f, i: 0, j: q, k: 0 }], [0, 1, { f, i: q, j: N - 1, k: 0 }], [0, -1, { f, i: q, j: 0, k: 0 }]]) {
      const n = S.neighbor(g, c, di, dj)
      // Stepping back across the seam returns to the cell.
      const back = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => S.neighbor(g, n, a, b))
      check(back.some((b) => b.f === c.f && b.i === c.i && b.j === c.j), `r ${r}: the seam from ${JSON.stringify(c)} does not lead back`)
      // The neighbor's middle lies on the next face, beside the edge.
      const m = S.pointAt(g, n.f, n.i + 0.5, n.j + 0.5, 0.5)
      check(S.faceOf(...m) === n.f, `r ${r}: the neighbor's middle is on its face`)
      neighborCases.push({ r, cell: c, step: [di, dj], neighbor: n })
    }
  }
}
// The corner of +x, +y and +z: three cells, each beside the other two.
const cornerCases = [
  [{ f: 0, i: 0, j: 0, k: 0 }, -1, 0], [{ f: 0, i: 0, j: 0, k: 0 }, 0, -1],
  [{ f: 4, i: 63, j: 0, k: 0 }, 1, 0], [{ f: 4, i: 63, j: 0, k: 0 }, 0, -1],
  [{ f: 2, i: 63, j: 63, k: 2 }, 1, 0], [{ f: 2, i: 63, j: 63, k: 2 }, 0, 1],
].map(([c, di, dj]) => ({ r: 32, cell: c, step: [di, dj], neighbor: S.neighbor(g32, c, di, dj), note: 'the corner of +x, +y and +z' }))
const neighbors = [...neighborCases, ...cornerCases]

// ---------- chunks (§3.5) ----------

const CHUNK_CELLS = [
  [32, { f: 3, i: 40, j: 7, k: 5 }],
  [32, { f: 0, i: 0, j: 0, k: 0 }],
  [32, { f: 5, i: 63, j: 63, k: 7 }],
  [128, { f: 2, i: 191, j: 100, k: 31 }],
  [256, { f: 1, i: 383, j: 255, k: 31 }],
]
const chunks = CHUNK_CELLS.map(([r, cell]) => ({ r, cell, chunk: S.chunkOf(cell) }))

// ---------- well ids (§5.1) ----------

const C_A = 'a'.repeat(64)
const C_B = '00000000000000000000000000000000000000000000000000000000000004c7'
const ids = {
  placed: [[C_A, 32], [C_B, 16]].map(([c, cores]) => ({ c, cores, W: S.placedWellId(c, cores) })),
  // Wild wells of DECK-0013's vectors with a core of 16 or more: reach 2048 (core 64), a pair of
  // reach 1024 (core 32), and a giant of reach 8192 (core 256).
  wild: [
    ['14:2022716342272,16181723136,514718564352:1', 0, 64],
    ['14:2022716293120,16181723136,514718580736:1', 0, 32],
    ['14:2022716293120,16181723136,514718580736:1', 1, 32],
    ['16:8090864517120,64726892544,2058874454016:0', 0, 256],
  ].map(([id, member, core]) => ({ id, member, core, W: S.wildWellId(id, member) })),
}

// ---------- chunk keys (§5.3) ----------

const L1 = Uint8Array.from({ length: 32 }, (_, i) => i)
const L2 = new Uint8Array(32).fill(255)
const KEY_CASES = [
  [L1, ids.placed[0].W, 2, 1, 0, 0],
  [L2, 'wild:17:5,9,2:0:1', 5, 3, 2, 1],
  [L1, ids.placed[1].W, 0, 0, 0, 0],
  [L1, ids.wild[0].W, 4, 2, 1, 0],
  [L1, ids.wild[1].W, 3, 1, 1, 0],
  [L1, ids.wild[2].W, 3, 1, 1, 0],
  [L2, ids.wild[3].W, 1, 11, 7, 0],
]
const keys = KEY_CASES.map(([L, W, f, ci, cj, shell]) => {
  const { key, d } = S.chunkKey(L, W, f, ci, cj, shell)
  check(/^[0-9a-f]{64}$/.test(d), 'd is 64 lowercase hex')
  return { L: S.hex(L), W, f, ci, cj, shell, preimage: S.hex(S.chunkPreimage(L, W, f, ci, cj, shell)), key: S.hex(key), d }
})

// ---------- a shard on a well (§6) ----------

const SPINS = [0, 90, 180, 270]
const N32 = g32.N
const SHARD_CELLS = [
  [32, { f: 0, i: N32 / 2, j: N32 / 2, k: 0 }, 'at the middle of +x (cell N/2, N/2)'],
  [32, { f: 2, i: N32 / 2, j: N32 / 2, k: 0 }, 'at the middle of the top face, +y (cell N/2, N/2)'],
  [32, { f: 3, i: N32 / 2, j: N32 / 2, k: 0 }, 'at the middle of the bottom face, -y (cell N/2, N/2)'],
  [32, { f: 2, i: N32 - 1, j: N32 / 2, k: 0 }, 'a seam, the +y side'],
  [32, S.neighbor(g32, { f: 2, i: N32 - 1, j: N32 / 2, k: 0 }, 1, 0), 'a seam, the +x side: the cell across it'],
  [32, { f: 2, i: N32 - 1, j: N32 / 2, k: 3 }, 'a seam, the +y side, three layers up'],
  [32, { f: 0, i: 0, j: 0, k: 0 }, 'a cube corner, the +x cell'],
  [32, { f: 4, i: N32 - 1, j: 0, k: 0 }, 'a cube corner, the +z cell'],
  [32, { f: 2, i: N32 - 1, j: N32 - 1, k: 0 }, 'a cube corner, the +y cell'],
  [16, { f: 5, i: 16, j: 16, k: 7 }, 'r 16, at the middle of -z (cell N/2, N/2), the top layer'],
]
const shards = SHARD_CELLS.map(([r, cell, note]) => {
  const g = S.gridOf(r)
  const fr = S.standingFrame(g, cell)
  const F = S.FACES[cell.f]
  // north = east x up; on every face north is near the face's own t, east near its s.
  check(dot(fr.north, F.t) > 0.5, `${note}: north follows the face's t`)
  check(dot(fr.east, F.s) > 0.5, `${note}: east follows the face's s`)
  check(Math.abs(dot(fr.east, fr.up)) < 1e-12 && near(cross(fr.east, fr.up), fr.north), `${note}: the frame is orthonormal`)
  check(Math.abs(dot(fr.east, cross(fr.up, fr.north)) - 1) < 1e-12, `${note}: (east, up, north) has the handedness of (X, Y, Z)`)
  const axes = SPINS.map((spin) => ({ spin, ...S.shardAxes(fr, spin) }))
  check(near(axes[0].z, fr.north) && near(axes[1].z, fr.east) && near(axes[2].z, fr.north.map((v) => -v)) && near(axes[3].z, fr.east.map((v) => -v)), `${note}: spin 0, 90, 180, 270 face north, east, south, west`)
  return { r, cell, note, foot: fr.foot, east: fr.east, up: fr.up, north: fr.north, axes }
})

// ---------- the well tag (§6.3) ----------

const tagCell = { f: 2, i: 40, j: 31, k: 2 }
const tagAt = S.chunkOf(tagCell)
const wellTags = [
  { W: ids.placed[0].W, cell: tagCell, spin: 270, tag: S.wellTag(ids.placed[0].W, tagCell, 270) },
  { W: ids.wild[1].W, cell: { f: 3, i: 32, j: 63, k: 0 }, spin: 0, tag: S.wellTag(ids.wild[1].W, { f: 3, i: 32, j: 63, k: 0 }, 0) },
]
const at = { f: tagAt.f, ci: tagAt.ci, cj: tagAt.cj, shell: tagAt.shell }
const W0 = ids.placed[0].W
const rejected = [
  [['well', W0, '2:40:31:2', '360'], 'spin past 359'],
  [['well', W0, '2:40:31:2', '090'], 'a leading zero'],
  [['well', W0, '2:40:31:8', '0'], 'k past the layers (r 32 has 8)'],
  [['well', W0, '2:10:31:2', '0'], 'a cell outside the chunk whose key opened the bag'],
  [['well', ids.placed[1].W, '2:40:31:2', '0'], 'another well'],
  [['well', W0, '2:40:31', '0'], 'three numbers'],
].map(([tag, why]) => {
  check(S.readWellTag(tag, W0, g32, at) === null, `the well tag ${JSON.stringify(tag)} is read`)
  return { tag, why }
})
check(S.readWellTag(wellTags[0].tag, W0, g32, at) !== null, 'the first well tag is not read')
const wellTagVectors = { accepted: wellTags, rejected_in: { W: W0, r: 32, chunk: at }, rejected }

// Round trips: every cell middle of a few cells maps back to its cell.
for (const { r, cell } of chunks) {
  const g = S.gridOf(r)
  const p = S.pointAt(g, cell.f, cell.i + 0.5, cell.j + 0.5, cell.k + 0.5)
  const c = S.cellOf(g, ...p)
  check(c.f === cell.f && c.i === cell.i && c.j === cell.j && c.k === cell.k, `r ${r}: the middle of ${JSON.stringify(cell)} is in it`)
}

const doc = {
  deck: 'DECK-0014',
  note: 'Well surfaces. Points are gibsons in the well frame (§2). sizes: the grid of each core radius r, or null (§3.2). height: the layer k of points straight up through the middle of +y (§4). point_to_cell and cell_to_point: §3.3, with u, v, w continuous cell coordinates. neighbors: one step off a cell, across a seam (§3.4). chunks: a cell\'s chunk and DECK-0009 index (§3.5). ids: W (§5.1). keys: the chunk key and d with test values of L (§5.3); preimage is the bytes hashed. shards: the foot, east, up and north of a cell, and where a shard\'s +X, +Y and +Z point at each spin (§6.2). well_tags: §6.3.',
  constants: { min_radius: S.MIN_RADIUS, chunk: S.CHUNK, shell: S.SHELL, min_cap: S.MIN_CAP, domain: S.WELL_CHUNK_DOMAIN, faces: S.FACES },
  sizes,
  height,
  point_to_cell: pointToCell,
  cell_to_point: cellToPoint,
  neighbors,
  chunks,
  ids,
  keys,
  shards,
  well_tags: wellTagVectors,
}
const text = JSON.stringify(doc, null, 1) + '\n'

if (process.argv.includes('--check')) {
  const file = fileURLToPath(new URL('./well-surfaces-vectors.json', import.meta.url))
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
  // The key vectors again, from their own L and W.
  for (const v of stored.keys) check(S.chunkKey(unhex(v.L), v.W, v.f, v.ci, v.cj, v.shell).d === v.d, `the key of ${v.W}`)
  process.stdout.write(`well-surfaces-vectors.json: ${n} values match the reference\n`)
} else {
  process.stdout.write(text)
}
