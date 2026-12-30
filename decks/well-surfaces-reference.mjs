// Reference implementation of DECK-0014, well surfaces: the grid on a gravity well's curved surface
// (its sizes, its faces, a point's cell and a cell's points, the neighbor across a seam, the chunk
// of a cell), the well id W, the chunk key and its lookup id d, and the frame a shard stands in.
// Node 18 or later, no dependencies beyond node:crypto. Like the other reference code in this
// repository it is not normative: where it disagrees with DECK-0014-well-surfaces.md, the DECK is
// right and this file is a bug.
//
// Units. Points are in gibsons in the well frame (DECK-0014 §2): the origin at the center of the
// well's core, the axes Cyberspace's X, Y and Z. Every floating-point step is written in the order
// the DECK gives it, so that a port that keeps the same order gets the same doubles.

import { createHash } from 'node:crypto'

const enc = new TextEncoder()

// ---------- constants (§3) ----------

export const SMALL_RADIUS = 16    // below it, N = 2r: one chunk a face
export const CHUNK = 32           // cells along a chunk's side
export const SHELL = 32           // layers in a shell
export const MIN_CAP = 8          // the least height cap, layers
export const WELL_CHUNK_DOMAIN = 'cyberspace:well-chunk'

const QUARTER = Math.PI / 2

// Each face's outward normal n, across direction s (i grows) and down direction t (j grows), in the
// order 0 +x, 1 -x, 2 +y, 3 -y, 4 +z, 5 -z (§3.1). On every face s x n = t.
export const FACES = [
  { name: '+x', n: [1, 0, 0], s: [0, 0, -1], t: [0, -1, 0] },
  { name: '-x', n: [-1, 0, 0], s: [0, 0, 1], t: [0, -1, 0] },
  { name: '+y', n: [0, 1, 0], s: [1, 0, 0], t: [0, 0, 1] },
  { name: '-y', n: [0, -1, 0], s: [1, 0, 0], t: [0, 0, -1] },
  { name: '+z', n: [0, 0, 1], s: [1, 0, 0], t: [0, -1, 0] },
  { name: '-z', n: [0, 0, -1], s: [-1, 0, 0], t: [0, -1, 0] },
]

const dot3 = (a, x, y, z) => a[0] * x + a[1] * y + a[2] * z

// ---------- sizes (§3.2) ----------

// Cells per face edge: 2r below SMALL_RADIUS, else 32 x round(3r / 64), halves up, at least 32.
// Every core radius r is a power of two from 1 to 256; 0 (no grid) for anything else.
export function cellsPerFace(r) {
  if (!(Number.isInteger(r) && r >= 1 && r <= 256 && (r & (r - 1)) === 0)) return 0
  if (r < SMALL_RADIUS) return 2 * r
  return CHUNK * Math.max(1, Math.floor((3 * r + 32) / 64))
}

export const heightCap = (r) => Math.max(MIN_CAP, Math.floor(r / 4))

// The grid of a core of radius r, one shell built (this revision), or null when r is not a core
// radius. layers = min(cap, 2r, 32); a face has ceil(N / 32) chunk columns (one when N < 32).
export function gridOf(r) {
  const N = cellsPerFace(r)
  if (N === 0) return null
  const delta = QUARTER / N
  const h = r * delta
  const cap = heightCap(r)
  const layers = Math.min(cap, 2 * r, SHELL)
  return { r, N, delta, h, cap, layers, top: r + layers * h, columns: Math.ceil(N / CHUNK) }
}

// ---------- faces and cells (§3.1, §3.3) ----------

// The face of a point: the axis of the largest of |x|, |y|, |z|, ties x before y before z; its sign
// gives + or -, and 0 counts as +.
export function faceOf(x, y, z) {
  const ax = Math.abs(x), ay = Math.abs(y), az = Math.abs(z)
  if (ax >= ay && ax >= az) return x >= 0 ? 0 : 1
  if (ay >= az) return y >= 0 ? 2 : 3
  return z >= 0 ? 4 : 5
}

// The index 0..N-1 of an angle in radians.
export function indexOfAngle(N, angle) {
  const i = Math.floor((angle / QUARTER + 0.5) * N)
  return i < 0 ? 0 : i >= N ? N - 1 : i
}

// The angle of a continuous cell coordinate u (u = i + 0.5 is the middle of cell i).
export const angleOf = (N, u) => (u / N - 0.5) * QUARTER

// The cell (f, i, j, k) of a point p (not the origin). k < 0 is inside the core; k >= layers is
// above the layers built.
export function cellOf(g, x, y, z) {
  const f = faceOf(x, y, z)
  const F = FACES[f]
  const m = dot3(F.n, x, y, z)
  const rho = Math.sqrt(x * x + y * y + z * z)
  const i = indexOfAngle(g.N, Math.atan(dot3(F.s, x, y, z) / m))
  const j = indexOfAngle(g.N, Math.atan(dot3(F.t, x, y, z) / m))
  const k = Math.floor((rho - g.r) / g.h)
  return { f, i, j, k }
}

// The unit direction of face f at continuous coordinates u (across) and v (down).
export function directionAt(N, f, u, v) {
  const F = FACES[f]
  const a = Math.tan(angleOf(N, u))
  const b = Math.tan(angleOf(N, v))
  const x = F.n[0] + a * F.s[0] + b * F.t[0]
  const y = F.n[1] + a * F.s[1] + b * F.t[1]
  const z = F.n[2] + a * F.s[2] + b * F.t[2]
  const l = Math.sqrt(x * x + y * y + z * z)
  return [x / l, y / l, z / l]
}

// point(f, u, v, w): the point at continuous coordinates u, v and w (outward, in layers), gibsons.
export function pointAt(g, f, u, v, w) {
  const d = directionAt(g.N, f, u, v)
  const rho = g.r + w * g.h
  return [d[0] * rho, d[1] * rho, d[2] * rho]
}

// ---------- neighbors across a seam (§3.4), in whole numbers ----------

// For each face, the face and the (i, j) reached by stepping off each edge, in the order +i, -i,
// +j, -j. q is the index along the edge (j for the i edges, i for the j edges); 'Q' stands for
// N - 1 - q, 'E' for N - 1.
export const SEAMS = [
  [[5, 0, 'q'], [4, 'E', 'q'], [3, 'E', 'q'], [2, 'E', 'Q']],
  [[4, 0, 'q'], [5, 'E', 'q'], [3, 0, 'Q'], [2, 0, 'q']],
  [[0, 'Q', 0], [1, 'q', 0], [4, 'q', 0], [5, 'Q', 0]],
  [[0, 'q', 'E'], [1, 'Q', 'E'], [5, 'Q', 'E'], [4, 'q', 'E']],
  [[0, 0, 'q'], [1, 'E', 'q'], [3, 'q', 0], [2, 'q', 'E']],
  [[1, 0, 'q'], [0, 'E', 'q'], [3, 'Q', 'E'], [2, 'Q', 0]],
]

// The cell beside c one step across (di = +-1, dj = 0) or down (di = 0, dj = +-1); k is kept.
export function neighbor(g, c, di, dj) {
  const N = g.N
  if ((di === 0) === (dj === 0) || Math.abs(di + dj) !== 1) throw new Error('one step across or down')
  const ni = c.i + di, nj = c.j + dj
  if (ni >= 0 && ni < N && nj >= 0 && nj < N) return { f: c.f, i: ni, j: nj, k: c.k }
  const edge = ni >= N ? 0 : ni < 0 ? 1 : nj >= N ? 2 : 3
  const q = edge < 2 ? c.j : c.i
  const [f, a, b] = SEAMS[c.f][edge]
  const val = (x) => (x === 'q' ? q : x === 'Q' ? N - 1 - q : x === 'E' ? N - 1 : x)
  return { f, i: val(a), j: val(b), k: c.k }
}

// ---------- chunks (§3.5) ----------

export function chunkOf(c) {
  const ci = Math.floor(c.i / CHUNK), cj = Math.floor(c.j / CHUNK), shell = Math.floor(c.k / SHELL)
  const x = c.i - ci * CHUNK, z = c.j - cj * CHUNK, y = c.k - shell * SHELL
  return { f: c.f, ci, cj, shell, x, y, z, index: x + 32 * z + 1024 * y }
}

// ---------- the well id and the chunk key (§5) ----------

const HEX64 = /^[0-9a-f]{64}$/
const DEC = /^(0|[1-9][0-9]*)$/

// W of a placed well: its C (64 lowercase hex digits) and its cores.
export function placedWellId(cHex, cores) {
  if (!HEX64.test(cHex)) throw new Error('C is 64 lowercase hex digits')
  if (![1, 2, 4, 8, 16, 32].includes(cores)) throw new Error('a placed well has 1, 2, 4, 8, 16 or 32 cores')
  return `placed:${cHex}:${cores}`
}

// W of a wild well: its DECK-0013 id (`<n>:<bx>,<by>,<bz>:<plane>`) and the member, 0 or 1.
export function wildWellId(deckId, member) {
  if (member !== 0 && member !== 1) throw new Error('member is 0 or 1')
  return `wild:${deckId}:${member}`
}

export function sha256(...parts) {
  const h = createHash('sha256')
  for (const p of parts) h.update(p)
  return new Uint8Array(h.digest())
}
export const hex = (b) => Buffer.from(b).toString('hex')

// The bytes the chunk key hashes: domain || L || W || byte(f) || u16be(ci) || u16be(cj) || byte(shell).
export function chunkPreimage(L, W, f, ci, cj, shell) {
  if (!(L instanceof Uint8Array) || L.length !== 32) throw new Error('L is 32 bytes')
  if (![f, ci, cj, shell].every(Number.isInteger)) throw new Error('whole numbers')
  if (f < 0 || f > 5 || ci < 0 || ci > 65535 || cj < 0 || cj > 65535 || shell < 0 || shell > 255) throw new Error('chunk out of range')
  const dom = enc.encode(WELL_CHUNK_DOMAIN)
  const w = enc.encode(W)
  const msg = new Uint8Array(dom.length + 32 + w.length + 6)
  let o = 0
  msg.set(dom, o); o += dom.length
  msg.set(L, o); o += 32
  msg.set(w, o); o += w.length
  msg[o++] = f
  msg[o++] = ci >> 8; msg[o++] = ci & 255
  msg[o++] = cj >> 8; msg[o++] = cj & 255
  msg[o++] = shell
  return msg
}

// The chunk key (32 bytes) and its lookup id d (64 lowercase hex).
export function chunkKey(L, W, f, ci, cj, shell) {
  const key = sha256(chunkPreimage(L, W, f, ci, cj, shell))
  return { key, d: hex(sha256(key)) }
}

// ---------- a shard on a well (§6) ----------

const unit = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l] }
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]

// The foot of a shard in cell c, and east, up and north there.
export function standingFrame(g, c) {
  const foot = pointAt(g, c.f, c.i + 0.5, c.j + 0.5, c.k)
  const up = unit(foot)
  const p1 = pointAt(g, c.f, c.i + 1, c.j + 0.5, c.k)
  const p0 = pointAt(g, c.f, c.i, c.j + 0.5, c.k)
  const a = [p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]]
  const along = a[0] * up[0] + a[1] * up[1] + a[2] * up[2]
  const east = unit([a[0] - up[0] * along, a[1] - up[1] * along, a[2] - up[2] * along])
  const north = unit(cross(east, up))
  return { foot, east, up, north }
}

// A spin as the wire carries it: whole degrees 0..359.
export const wrapSpin = (spin) => ((Math.round(spin) % 360) + 360) % 360

// Where the shard's +X, +Y and +Z (its axes in Cyberspace, DECK-0003 §1.7) point, at a spin:
// +Z along the facing, cos(spin) north + sin(spin) east; +X to its right, cos(spin) east - sin(spin) north.
export function shardAxes(frame, spin) {
  const s = (wrapSpin(spin) * Math.PI) / 180
  const c = Math.cos(s), k = Math.sin(s)
  const { east: e, up: u, north: n } = frame
  const x = [c * e[0] - k * n[0], c * e[1] - k * n[1], c * e[2] - k * n[2]]
  const z = [c * n[0] + k * e[0], c * n[1] + k * e[1], c * n[2] + k * e[2]]
  return { x, y: [u[0], u[1], u[2]], z }
}

// ---------- the well tag (§6.3) ----------

export const wellTag = (W, c, spin) => ['well', W, `${c.f}:${c.i}:${c.j}:${c.k}`, String(spin)]

// Reads a well tag found in a bag opened with the key of chunk `at` ({ f, ci, cj, shell }) of the
// well W with grid g; null when the tag is malformed or names a cell outside that chunk or past the
// layers built.
export function readWellTag(tag, W, g, at) {
  if (!Array.isArray(tag) || tag.length !== 4 || tag[0] !== 'well' || tag[1] !== W) return null
  if (typeof tag[2] !== 'string' || typeof tag[3] !== 'string') return null
  const parts = tag[2].split(':')
  if (parts.length !== 4 || !parts.every((p) => DEC.test(p)) || !DEC.test(tag[3])) return null
  const [f, i, j, k] = parts.map(Number)
  const spin = Number(tag[3])
  if (f > 5 || i >= g.N || j >= g.N || k >= g.layers || spin > 359) return null
  const c = chunkOf({ f, i, j, k })
  if (c.f !== at.f || c.ci !== at.ci || c.cj !== at.cj || c.shell !== at.shell) return null
  return { cell: { f, i, j, k }, spin }
}
