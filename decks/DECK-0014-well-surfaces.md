# DECK-0014: Well surfaces

DECK: 0014
Title: Well surfaces
Status: Draft
Mandatory: no
Created: 2026-12-29
Last updated: 2026-12-30
Requires: `CYBERSPACE_V2.md` §2 (coordinates), §4.5 to §4.7 (aligned regions, Cantor roots and region integers), §7.2 (region keys and lookup ids), §7.6 (the bag: its cipher, items, planes and sealed entries) and §8.6 (the bag event); DECK-0003 §1.7 (standing on Earth: `up` and `spin`); DECK-0009 (blocks: builder keys, the block layer `kind 33339`, validity and the Stack); DECK-0010 §8.12 (the gravity well); DECK-0013 (wild wells, under the domain `CYBERSPACE_WILD_WELL_V1`); FIPS 180-4 (SHA-256)

---

## Abstract

Every gravity well, placed (DECK-0010 §8.12) or wild (DECK-0013), whatever its size, carries a grid of cells on its curved surface. Blocks are built into those cells and shards stand in them, all oriented to the well: "up" is away from the core's center, everywhere on it. Nothing is built world-aligned beside a well. A small well has little room, and that is part of the game: builders who want more go looking for larger wells, or build them.

The grid is an equiangular cube-sphere fixed to the world's axes: six faces, each cut into `N` by `N` cells of equal angle, and layers of cells stacked outward from the core's surface, about one gibson each. A well's builds move with it: every cell is fixed relative to the core's center, so a wild well carries its builds along its orbit.

This DECK defines no event kind and one tag, `well`. Blocks on a well are DECK-0009 block layers (`kind 33339`), exactly as DECK-0009 defines them, except for what a chunk is, its key and lookup id, and that a well has no home. Shards on a well are bag entries, as every placed object is, sealed with the same key, with one new tag, `well`, inside the sealed entry, that names the cell and the spin in place of a world coordinate.

**Defined here:**

| Thing | Value |
|---|---|
| The well frame | origin at the core's center, Cyberspace's axes, unscaled (§2) |
| The grid | an equiangular cube-sphere of `N` cells per face edge: `2r` for a core radius `r < 16`, else `32 × max(1, floor((3r + 32) / 64))` (§3) |
| A cell | `(f, i, j, k)`: face, across, down, layer (§3.3) |
| A well chunk | 32 by 32 columns of one face, or the whole face when `N < 32`, and one shell of 32 layers (§3.5) |
| Height | `min(max(8, floor(r / 4)), 2r, 32)` layers from the core's surface (§4) |
| The well id `W` | `placed:<C hex>:<cores>` or `wild:<DECK-0013 id>:<member>` (§5.1) |
| The location key `L` | the region key of the placed well's room, or of the wild well's own region (§5.2) |
| The chunk key | `SHA-256("cyberspace:well-chunk" ‖ L ‖ W ‖ byte(f) ‖ u16be(ci) ‖ u16be(cj) ‖ byte(shell))`, and `d = hex(SHA-256(key))` (§5.3) |
| A shard on a well | DECK-0003 §1.7's `up` and `spin` with the well in the Earth's place, north the face's own down direction (§6) |
| The `well` tag | `["well", "<W>", "<f>:<i>:<j>:<k>", "<spin>"]`, inside the sealed entry (§6.3) |
| Vectors | `decks/well-surfaces-vectors.json`, written and checked by `decks/well-surfaces-vectors.mjs` from `decks/well-surfaces-reference.mjs` (§9) |

---

## Terms

- **Well:** a gravity well, placed (DECK-0010 §8.12) or wild (DECK-0013). Each member of a wild pair is a well of its own.
- **Core radius `r`:** the radius of a well's solid core, in gibsons. For a placed well it is `r_c = cores` (DECK-0010 §8.12.1); for a wild well it is its `core`, `reach / 32` (DECK-0013 §3.2).
- **Well frame:** the frame every cell of a well is fixed in (§2).
- **Face `f`:** one of the six faces of the grid, 0 to 5 (§3.1).
- **Cell `(f, i, j, k)`:** one place of the grid: face `f`, across `i`, down `j`, layer `k` (§3.3).
- **Layer `k`:** the cells at one height above the core, `k = 0` on the core's surface.
- **Shell:** 32 layers. This revision builds one shell.
- **`layers`:** how many layers a well builds: `min(cap, 2r, 32)` (§3.2).
- **Well chunk:** 32 by 32 columns of one face (the whole face when `N < 32`) and one shell of layers (§3.5). Where this DECK says chunk, it means a well chunk.
- **`W`:** a well's id, as text (§5.1).
- **`L`:** a well's location key, 32 bytes (§5.2).
- **Chunk key, `d`:** the 32-byte key a well chunk's layers and bags are sealed with, and its public lookup id (§5.3).
- **Foot, up, east, north, spin:** where a shard stands in its cell and the frame it stands in (§6.2).

---

## 1. Purpose (non-normative)

A well's core is a place to stand: walkers land on it and walk round it (DECK-0010 §8.12.7, DECK-0013 §6.2). This DECK lets them build there too. Blocks on a well's curved surface stand on it the way blocks stand on the ground, and a wild well, which moves, takes its builds with it.

Everything a reader needs follows from the well itself: its center, its core radius and its id. The grid is fixed to the world's axes and never turns, and every client derives every cell, every chunk key and every shard's frame from the cell alone.

---

## 2. The well frame (normative)

Every cell of a well is fixed in the **well frame**:

- **Origin:** the center of the well's core.
  - A placed well: the center of the gibson its entry's `C` names, `C + (0.5, 0.5, 0.5)` (DECK-0010 §8.12.1).
  - A wild well: the member's center at the moment, as DECK-0013 §4 computes it from its id and the reader's clock (`base + C + e` for member 0, `base + C − e` for member 1).
- **Axes:** Cyberspace's X, Y and Z, unscaled: one unit is one gibson. The frame never turns. A wild well's frame moves along its orbit and keeps its axes.

A cell's place in the world is the core's center now plus the cell's fixed offset in the well frame. The address of a cell never changes as a wild well moves (§5), and a reader draws a moving well's builds with one translation a frame. A client keeps the center's whole gibsons as integers and works in offsets from them, as DECK-0010 §8.12.5 and DECK-0013 §4 do.

Every well has a grid, whatever its size. Every `r` is a power of two from 1 to 256: a placed well's `r` is its cores, 1, 2, 4, 8, 16 or 32, and a wild well's core is 4, 8 or 16 (small), 32 or 64 (large) or 128 or 256 (giant).

---

## 3. The grid (normative)

### 3.1 Faces

The grid is an **equiangular cube-sphere** with its six faces fixed to the world's axes. Each face `f` has an outward normal `n`, an across direction `s` and a down direction `t` (the GL cube map's convention; on every face `s × n = t`):

| f | name | n | s (i grows) | t (j grows) |
|---|---|---|---|---|
| 0 | +x | (1, 0, 0) | (0, 0, −1) | (0, −1, 0) |
| 1 | −x | (−1, 0, 0) | (0, 0, 1) | (0, −1, 0) |
| 2 | +y | (0, 1, 0) | (1, 0, 0) | (0, 0, 1) |
| 3 | −y | (0, −1, 0) | (1, 0, 0) | (0, 0, −1) |
| 4 | +z | (0, 0, 1) | (1, 0, 0) | (0, −1, 0) |
| 5 | −z | (0, 0, −1) | (−1, 0, 0) | (0, −1, 0) |

**The face of a point** `p = (x, y, z)`, `p` not the origin, is the axis of the largest of `|x|`, `|y|` and `|z|`, its sign giving + or −. **Ties** go to x before y before z, and a component of 0 counts as +. So a point on an edge or a corner of the cube has exactly one face.

### 3.2 Sizes

Everything follows from `r` alone:

| Name | Value |
|---|---|
| `N`, cells along a face's edge | `2r` when `r < 16`; otherwise `32 × max(1, floor((3r + 32) / 64))`, 32 times `3r / 64` rounded, halves rounded up. `r` 16 and 32 give `2r` too |
| `Δ`, a cell's angle | `(π / 2) / N` radians |
| `h`, a cell's height | `r × Δ` gibsons: the width of a ground cell at the middle of a face, so ground cells are close to cubes. Wherever `N = 2r`, `h = π / 4`, about 0.785 |
| `cap`, the layers allowed | `max(8, floor(r / 4))` |
| `layers`, the layers built | `min(cap, 2r, 32)`: never more than one shell of 32, the only one this revision builds, and never more than `2r`, so that the top cells of a small well are at most about 2.57 times as wide as its ground cells |
| `top`, the top of the layers | `r + layers × h` gibsons from the center |
| chunk columns along a face's edge | `N / 32`, or 1 when `N < 32` |

Every value is a double-precision number computed in the order written, with `π / 2` computed once as the double nearest to π, divided by 2.

### 3.3 Cells

A cell is **(f, i, j, k)**: face `f` (0 to 5), across `i` (0 to `N − 1`), down `j` (0 to `N − 1`) and outward `k` (0 to `layers − 1`). `k = 0` sits on the core's surface. The core itself is never a cell and is never dug.

**Point to cell.** For a point `p` in the well frame, with `f` its face (§3.1):

- `m = p · n`, `a = (p · s) / m`, `b = (p · t) / m`, each of `a` and `b` from −1 to 1;
- `i = clamp(floor((atan(a) / (π / 2) + 0.5) × N), 0, N − 1)`, and `j` the same from `b`;
- `k = floor((|p| − r) / h)`, with `|p| = sqrt(x² + y² + z²)`. A `k` below 0 is inside the core; a `k` of `layers` or more is above the layers built.

**Cell to point.** For continuous coordinates `u` (across), `v` (down) and `w` (outward), where cell `(f, i, j, k)` spans `u` from `i` to `i + 1`, `v` from `j` to `j + 1` and `w` from `k` to `k + 1`:

- `α = (u / N − 0.5) × π / 2`, `β = (v / N − 0.5) × π / 2`;
- `d = n + tan(α) s + tan(β) t`, divided by its length `sqrt(d_x² + d_y² + d_z²)`;
- `point(f, u, v, w) = d × (r + w h)`.

A cell's middle is `point(f, i + 0.5, j + 0.5, k + 0.5)`, and its 8 corners are the whole numbers round it. Its 4 sides lie on planes through the center (constant `u`, constant `v`), and its floor and roof on the spheres of radius `r + k h` and `r + (k + 1) h`.

### 3.4 Neighbors across the seams

Inside a face, the cells beside `(f, i, j, k)` are one step in `i` or in `j`. Across an edge of the face, the neighbor is given by this table, in whole numbers, for every `N`, down to `N = 2`, where `q` is 0 or 1 and every cell touches a corner of the cube. `q` is the index that runs along the edge (`j` for the ±i edges, `i` for the ±j edges), and `k` is kept.

| From face | step | to face | i | j |
|---|---|---|---|---|
| 0 (+x) | +i | 5 | 0 | q |
| 0 | −i | 4 | N − 1 | q |
| 0 | +j | 3 | N − 1 | q |
| 0 | −j | 2 | N − 1 | N − 1 − q |
| 1 (−x) | +i | 4 | 0 | q |
| 1 | −i | 5 | N − 1 | q |
| 1 | +j | 3 | 0 | N − 1 − q |
| 1 | −j | 2 | 0 | q |
| 2 (+y) | +i | 0 | N − 1 − q | 0 |
| 2 | −i | 1 | q | 0 |
| 2 | +j | 4 | q | 0 |
| 2 | −j | 5 | N − 1 − q | 0 |
| 3 (−y) | +i | 0 | q | N − 1 |
| 3 | −i | 1 | N − 1 − q | N − 1 |
| 3 | +j | 5 | N − 1 − q | N − 1 |
| 3 | −j | 4 | q | N − 1 |
| 4 (+z) | +i | 0 | 0 | q |
| 4 | −i | 1 | N − 1 | q |
| 4 | +j | 3 | q | 0 |
| 4 | −j | 2 | q | N − 1 |
| 5 (−z) | +i | 1 | 0 | q |
| 5 | −i | 0 | N − 1 | q |
| 5 | +j | 3 | N − 1 − q | N − 1 |
| 5 | −j | 2 | N − 1 − q | 0 |

Along every edge of the cube both faces cut the edge into the same `N` equal angles, so a cell meets exactly one cell across it, and the table is the geometry's: the point of the edge level with the cell's middle, taken in the next face's coordinates, lies in the cell the table names. At each of the 8 corners of the cube three cells meet, and each is the neighbor of the other two.

### 3.5 Chunks

A face is cut into chunks of 32 by 32 columns and one shell of 32 layers: cell `(f, i, j, k)` is in chunk `(f, ci, cj, shell)` with `ci = floor(i / 32)`, `cj = floor(j / 32)` and `shell = floor(k / 32)`. In this revision `shell` is always 0.

**When `N < 32`** (every `r` below 16), each face is one chunk, `ci = cj = 0`, of which only the columns with `i` and `j` below `N` are cells. The rest of the chunk's columns are always empty (§5.4).

Inside a chunk, DECK-0009's cell index (DECK-0009 §2.2) is used as it is, with **`x = i mod 32` (across), `y = k mod 32` (outward) and `z = j mod 32` (down)**: `index = x + 32 z + 1024 y`. Every list of cells of a well chunk is in this order. A chunk's layers at or past `layers` are always empty (§5.4).

For each `r`, one shell:

| r | N | h | cap | layers | chunks | ground cells |
|---|---|---|---|---|---|---|
| 1 | 2 | 0.785 | 8 | 2 | 6 | 24 |
| 2 | 4 | 0.785 | 8 | 4 | 6 | 96 |
| 4 | 8 | 0.785 | 8 | 8 | 6 | 384 |
| 8 | 16 | 0.785 | 8 | 8 | 6 | 1,536 |
| 16 | 32 | 0.785 | 8 | 8 | 6 | 6,144 |
| 32 | 64 | 0.785 | 8 | 8 | 24 | 24,576 |
| 64 | 96 | 1.047 | 16 | 16 | 54 | 55,296 |
| 128 | 192 | 1.047 | 32 | 32 | 216 | 221,184 |
| 256 | 384 | 1.047 | 64 | 32 | 864 | 884,736 |

---

## 4. Height and the core (normative)

Builds start on the core's surface (`k = 0`) and go up to `layers − 1`. The core is solid and is never a cell: nothing digs it and nothing is placed inside it, and a cell with `k < 0` cannot be named, because `k` is an index from 0. Above `top` there are no well cells, and the world is the world again: what is placed there is placed in world chunks and bags, world-aligned, as anywhere.

Cells widen with height. The roof of the top layer is `top / r` times as wide as the core's surface: 2.57 times on `r` 1, 2 and 4, 1.79 on 8, 1.39 on 16, 1.20 on 32, 1.26 on 64 and 128, and 1.13 on 256. The `2r` in `layers` keeps the smallest wells at 2.57: 8 layers on `r` 1 would make its top cells 7.3 times as wide as its ground cells.

---

## 5. Address and key (normative)

### 5.1 The well id `W`

| Well | `W` (UTF-8 text) |
|---|---|
| placed | `placed:<C hex>:<cores>`: `<C hex>` is the `C` of the well's entry (DECK-0010 §8.12.4), its coordinate and plane as 64 lowercase hex digits, and `<cores>` its `cores` in decimal |
| wild | `wild:<n>:<bx>,<by>,<bz>:<plane>:<member>`: DECK-0013's id (DECK-0013 §3.3) and the member, `0` or `1`. A well that is not a pair is member `0` |

**`W` names the spot, not the owner.** A placed well's owner is not in its `W`, so a well placed again in the same gibson with the same cores, by whoever places it, has the same builds. A wild well's id names its home region, which holds its whole orbit (DECK-0013 §3.2), so its address never moves. DECK-0013 is fixed under the domain `CYBERSPACE_WILD_WELL_V1` (DECK-0013 §10), so wild well ids are stable; a later domain would name other wells, and their builds would be other builds.

### 5.2 The location key `L`

| Well | `L` (32 bytes) |
|---|---|
| placed | the region key (`location_decryption_key`, `CYBERSPACE_V2.md` §7.2) of the room, the region of height 12 that holds `C`: the key of the room's bags (DECK-0010 §8.12.1) |
| wild | the region key of the well's own region: height `n`, base `(bx, by, bz)` (DECK-0013 §3.3), derived the same way |

A placed well's builds can rise past its room's walls: a core 4 gibsons from a wall with 8 layers on top reaches into the next room. Every cell of a well is keyed by its well's `L`, never by the room the cell itself lies in.

### 5.3 The chunk key and its lookup id

```
key = SHA-256( UTF-8 "cyberspace:well-chunk" || L || UTF-8 W || byte(f) || u16be(ci) || u16be(cj) || byte(shell) )
d   = lowercase hex of SHA-256(key)
```

`byte(x)` is one unsigned byte, and `u16be(x)` two bytes, big-endian. `f` is 0 to 5, `ci` and `cj` are 0 to the chunk columns less one (0 when `N < 32`), and `shell` is 0 in this revision. `W` needs no length in front: it is printable text, and the byte after it is 0 to 5, never a printable character.

`d` is public, as a region's lookup id is (`CYBERSPACE_V2.md` §7.2), and `key` is not. A reader who knows the well, because it is near or named, derives every chunk's key; nobody else can open one. A well chunk has no twin: `W` names the well's one plane.

### 5.4 The block layer

Blocks on a well are `kind 33339` layers, exactly as DECK-0009 defines them: the event and its tags (§5.1), builder keys (§4), runs (§5.3), limits (§5.5), writing, replacing and removing (§5.6), validity (§6), co-builders (§8) and relays (§10). These things differ:

1. **The address.** The layer's `d` is the chunk's `d` (§5.3), and it is sealed with the chunk's `key` under the cipher of `CYBERSPACE_V2.md` §7.6, in place of a world chunk's region key and lookup id (DECK-0009 §5.1, §5.2). A reader finds a well chunk's layers with `{"kinds": [33339], "#d": ["<d>"]}`.
2. **The plaintext.** DECK-0009 §5.4, with exactly one plane object: the well's plane (the plane bit of a placed well's `C`, or a wild well's `plane`), `survey` `false` and `ground` `0`. Its cells are in the order of §3.5.
3. **The base.** There is no generated ground on a well, and a well chunk is never surveyed or developed. The base of every well chunk is all empty, as DECK-0009 §7.5 has it for a plane that is not surveyed.
4. **Validity.** To DECK-0009 §6, a reader adds two checks: it drops a well layer that changes a cell with `y` (DECK-0009's outward coordinate, `k mod 32`) at or past `layers`, and, on a well with `N < 32`, one that changes a cell with `x` or `z` at or past `N`.
5. **No home.** A well's cells are never in a home (DECK-0009 §7.2), so no layer has own rank 1 there (§7).

---

## 6. Shards on a well (normative)

### 6.1 Where a shard stands

A shard placed on a well stands in one cell of it, oriented to the well. **Any valid cell within the well's height will do:** a cell of the shell, `k` from 0 to `layers − 1`, on the core, on a build or in the air, that holds no block and no other shard. It need not touch anything. A shard placed above `top` is placed as anywhere in the world (DECK-0003), in world axes.

A shard does not fill its cell for building. A writer MUST NOT place a shard in a cell that holds a block or another shard in its user's view, and MUST NOT place a block into a cell that holds a shard. These are rules for the placing client: a reader does not drop a shard because its own view of the cell differs.

### 6.2 Its frame and its spin

A shard on a well stands as DECK-0003 §1.7 stands an object with `up` true on the Earth, with the well in the Earth's place. For cell `(f, i, j, k)`:

- **Its foot:** the middle of the cell's floor, `foot = point(f, i + 0.5, j + 0.5, k)`.
- **Up:** the unit vector from the well's center to the foot, `foot / |foot|`.
- **East:** the face's across direction at the foot, `a = point(f, i + 1, j + 0.5, k) − point(f, i, j + 0.5, k)`, with its part along up removed, `a − up (a · up)`, divided by its length.
- **North:** `east × up`, divided by its length. On every face this is close to the face's own down direction `t`, as east is close to `s`, because `s × n = t`.
- **Spin:** a whole number of degrees from 0 to 359, the bearing the shard's `+Z` faces, measured clockwise from north as seen from above: 0 north, 90 east, 180 south, 270 west, exactly as on the Earth (DECK-0003 §1.7). It turns the frame about up and nothing else.

With `σ = spin × π / 180`, the shard's axes land on:

```
+X = cos σ × east − sin σ × north      (to the right of its facing)
+Y = up
+Z = cos σ × north + sin σ × east      (its facing)
```

and its origin is the foot. These are the shard's axes in Cyberspace, after the reader has placed it into Cyberspace, as DECK-0003 §1.7 (Which axes) says: the `+Z` that faces the bearing is Cyberspace's `+Z`, the payload's `−Z`.

`(east, up, north)` has the handedness of Cyberspace's `(X, Y, Z)`: `east · (up × north) = +1`. So a shard on a well is the shard on the bench, turned and never mirrored, exactly as on the Earth.

**Why the face's own north (non-normative).** A pole's north is undefined at the pole itself, and on a well the poles would be the middles of the top and bottom faces, where building starts. A face's across and down directions are defined at every cell, and every client derives them from the cell alone. North turns by a quarter across a seam, and nothing shows it, because a shard's facing is chosen from where the player stands and kept as its spin.

### 6.3 Where it is kept: the `well` tag

A shard on a well is a bag entry, as every placed object is (`CYBERSPACE_V2.md` §7.6): a shard item (`kind 3330`) in its author's bag of the chunk its cell is in. That bag is the `kind 33330` event whose `d` is the chunk's `d` (§5.3), the same `d` as the chunk's block layers, sealed with the chunk's `key`. The bag carries none of the optional tags of `CYBERSPACE_V2.md` §8.6 (`H`, `hint`, sector tags, `contents`), as a room bag carries none: they describe a place in the world, and nothing public may say where a well's builds are.

The item carries exactly one **`well` tag**, in place of a `C` tag:

```
["well", "<W>", "<f>:<i>:<j>:<k>", "<spin>"]
```

- `<W>` is the well's id (§5.1), the `W` of the key that opened the bag.
- `<f>:<i>:<j>:<k>` is the cell, four decimal numbers with no sign and no leading zeros except `0`, joined by `:`. The cell MUST lie in the chunk whose key opened the bag, with `i` and `j` below `N` and `k` below `layers`.
- `<spin>` is the spin (§6.2), decimal, with no sign and no leading zeros except `0`, from `0` to `359`.

The `well` tag is on the item, inside the bag's sealed payload, or inside a sealed entry (`kind 33335`) sealed with the same key. It is never on the bag, on a sealed entry's public tags, or on any other public event. A writer writes no `C` tag on the item. A reader MUST NOT drop the item for lacking a `C`: its plane is the well's plane, and its place is its cell. A reader drops an item whose `well` tag is malformed, names another well, or names a cell outside the chunk, past `N` or past the layers, and only that item.

The shard stands by the `well` tag's spin. The payload's own `up` and `spin` (DECK-0003 §1.7) are not read on a well.

---

## 7. Conflicts (normative)

- **Two builders, one cell:** DECK-0009's Stack (DECK-0009 §7): the reader, then follows, then everyone else, newest first, mutes removed first, **with no home rank on a well**. A home is a cube of world chunks round a spawn, and a well's cells are never in one.
- **A well's cells and the world's blocks** (or two wells' cells) may overlap in space. Neither pushes the other: both are drawn. Aim takes whichever is nearer along the ray.
- **Collision:** a walker collides with static blocks (world chunks, a placed well's builds) and with the builds of the wild well carrying it. Other wild wells' builds are see-through to it, so nothing moving ever shoves a walker.
- **Standing on a well's build is standing on that well:** the walker is held and carried as on its core. For a wild well's own builds this replaces DECK-0013 §6.2's "blocks win where you stand": a walker on a wild well's build is carried by that well. World blocks still win.
- **A placed well picked up, muted or resized** (DECK-0010 §8.12.8, §8.12.9) hides its builds until it stands again as it was, with the same `C` and cores: its `W` and `L` come back with it.

---

## 8. Client notes (non-normative)

- **Aim:** an exact ray walk in the well frame. Each cell is bounded by 4 planes through the center and 2 spheres, so the next crossing is the nearest of the 6. The reference client checks it against a fine march on 300 random rays.
- **Collision:** a straight step across the curved floor dips under the floor's sphere by about `l² / (8r)`, for a step of length `l`. The sweep is lifted by that much, or a walker catches on the floor it is crossing. A cell is stepped up onto when it is one layer high and there is a body's height above it. The walker's point maps to `(f, i, j, k)`, stands on a cell's outer sphere and stops at its side planes.
- **Drawing:** DECK-0009's greedy mesh per chunk, with merges capped at 4 cells, bent onto the sphere in the vertex shader. The ghost of PLACE is the bent cell. How big a shard is drawn is the client's; the reference client scales it to about one cell.
- **Placing in the air:** where the aim meets nothing in reach (no build, no core, no world block), the target is the well cell at arm's length along the ray, the same distance world air placing uses, as long as that point is in the shell. The ghost is that bent cell, colored as world air placing's ghost, and refused in its words. A face met still wins, and the nearer of a well cell and a world block wins. Above the shell, world air placing goes on as anywhere.
- **Which well carries:** the one whose core the walker stands on, or the one that carried it off that core (a jump, a step off an edge). Followed exactly, a walker falling onto a wild well from outside is not yet carried, so it falls through that well's roofs to the core, is carried from there, and is then lifted onto the build round it.
- **A shard's default facing:** while placing, the ghost faces the player: its `+Z` along the player's sight flattened onto the ground there, its `−Z` to the player, held to the nearest quarter, so it turns to face them in 90-degree steps as they walk round it. Quarter turns the player asks for add on top. Only the final spin is kept.
- **Mining a shard's cell:** the reference client picks up its user's shard in the cell first.

---

## 9. Test vectors

`decks/well-surfaces-vectors.json` holds the constants and faces, the sizes of the grid for every core radius, 1 to 256, the layer of points straight up through the middle of +y (on `r` 1, 8 and 32), points to cells (ties, cube corners, the core and above the layers included), cells to points (every face's middle, seams and corners from both sides, layers above the core), a step off every edge of every face for `r` 16 and 32, every edge cell of every face for `r` 1 (`N` 2, `q` 0 and 1) and `r` 2, and the three cells of a cube corner on `r` 1 and 32, cells to chunks and DECK-0009 indexes, `W` for placed and wild wells (wild ones from DECK-0013's vectors), eleven chunk keys with their preimages and `d`, the standing frame and the shard's axes at spins 0, 90, 180 and 270 for eighteen cells (face middles, the top and bottom faces, both sides of a seam, a seam three layers up, the three cells of a cube corner, and a top layer on `r` 16, with cells on `r` 1, 2, 4 and 8 among them), and `well` tags read and refused, on `r` 32 and on `r` 1. `decks/well-surfaces-vectors.mjs` writes it from `decks/well-surfaces-reference.mjs`, and checks it (Node 18 or later, no dependencies):

```
node decks/well-surfaces-vectors.mjs > decks/well-surfaces-vectors.json
node decks/well-surfaces-vectors.mjs --check
```

Integers, ids and hex are exact. The other numbers are the doubles the reference computes; a port agrees when each is within `1e-9`. The generator checks that every step off a seam leads back, that each neighbor's middle lies on its face, that the seam table agrees with the geometry (a point just past the edge, level with the cell's middle, lies in the neighbor), that cell middles map back to their cells, that every standing frame is orthonormal with the handedness of `(X, Y, Z)`, and that spins 0, 90, 180 and 270 face north, east, south and west.

**Sizes:**

| r | N | Δ | h | cap | layers | top |
|---|---|---|---|---|---|---|
| 1 | 2 | 0.7853981633974483 | 0.7853981633974483 | 8 | 2 | 2.5707963267948966 |
| 2 | 4 | 0.39269908169872414 | 0.7853981633974483 | 8 | 4 | 5.141592653589793 |
| 4 | 8 | 0.19634954084936207 | 0.7853981633974483 | 8 | 8 | 10.283185307179586 |
| 8 | 16 | 0.09817477042468103 | 0.7853981633974483 | 8 | 8 | 14.283185307179586 |
| 16 | 32 | 0.04908738521234052 | 0.7853981633974483 | 8 | 8 | 22.283185307179586 |
| 32 | 64 | 0.02454369260617026 | 0.7853981633974483 | 8 | 8 | 38.283185307179586 |
| 64 | 96 | 0.016362461737446838 | 1.0471975511965976 | 16 | 16 | 80.75516081914556 |
| 128 | 192 | 0.008181230868723419 | 1.0471975511965976 | 32 | 32 | 161.51032163829112 |
| 256 | 384 | 0.0040906154343617095 | 1.0471975511965976 | 64 | 32 | 289.51032163829115 |

**Point to cell (r = 32):**

| p | (f, i, j, k) |
|---|---|
| (0, 40, 0) | (2, 32, 32, 10) |
| (33.2, 33.2, 0.1) | (0, 31, 0, 19): x and y tie, x wins |
| (0, 33.2, 33.2) | (2, 32, 63, 19): y and z tie, y wins |
| (20, 20, 20) | (0, 0, 0, 3): a cube corner goes to x |
| (-20, -20, -20) | (1, 0, 63, 3) |
| (5, -3, 34) | (4, 37, 35, 3) |
| (31.9, 0, 0) | (0, 32, 32, -1): inside the core |

**Cell to point (r = 32):**

| f, u, v, w | point |
|---|---|
| 2, 32, 32, 0 | (0, 32, 0) |
| 2, 0, 0, 0 | (-18.475208614068023, 18.475208614068027, -18.475208614068023) |
| 2, 64, 32, 0 | (22.62741699796952, 22.627416997969522, 0) |
| 0, 32, 0, 0 | (22.627416997969522, 22.62741699796952, 0) |
| 4, 10.5, 20.5, 3.5 | (-16.972784347998335, 8.445212074727262, 29.121960596083433) |

The seam's point from +y and from +x differ in the last bit: a port compares within `1e-9`, and a cell is named by its whole numbers, never by a point.

**Chunk of a cell (r = 32):** cell (3, 40, 7, 5) is in chunk (f 3, ci 1, cj 0, shell 0), at x 8, y 5, z 7, DECK-0009 index 8 + 32 × 7 + 1024 × 5 = 5352.

**Chunk keys** (`L1` is the bytes 0 to 31, `L2` is 32 bytes of `ff`):

| L | W | f, ci, cj, shell | d |
|---|---|---|---|
| L1 | `placed:` + `a` × 64 + `:32` | 2, 1, 0, 0 | `dc15de2b95bb6f070683f95352a37b7f38420e29e760ed1f96b0a8686e8523d7` |
| L2 | `wild:17:5,9,2:0:1` | 5, 3, 2, 1 | `2c5b36018b025775f3b3e692f36b1f250a264bc0ebd12d49c83ae81a913604e9` |
| L1 | `wild:14:2022716293120,16181723136,514718580736:1:0` | 3, 1, 1, 0 | `7043f70003da91ed55d26d4176ad71c5746e712feb434dc96dac798e425c02ea` |
| L1 | `wild:14:2022716293120,16181723136,514718580736:1:1` | 3, 1, 1, 0 | `c350b9acd3a502edd480bf002cda7d2ef3d1e717291e965dda0af743bcc2815c` |

The second tests the layout only: `wild:17:...` is no well, and shell 1 is past this revision's one shell. The last two are the two members of one pair.

**A shard across a seam (r = 32).** Cell (2, 63, 32, 0), on +y at its edge with +x, and the cell across it, (0, 31, 0, 0):

| | (2, 63, 32, 0) | (0, 31, 0, 0) |
|---|---|---|
| foot | (22.347177901867155, 22.902502907284855, 0.28107010532756066) | (22.902502907284855, 22.347177901867155, 0.28107010532756066) |
| east | (0.7157571110467327, -0.6982967250147136, -0.0085698202875174) | (0.006286579326521436, 0.006134146436864566, -0.9999614248399096) |
| up | (0.6983493094333486, 0.7157032158526517, 0.00878344079148627) | (0.7157032158526517, 0.6983493094333486, 0.00878344079148627) |
| north | (-7.806255641895633e-18, -0.012271538285719918, 0.9999247018391445) | (0.6983762494089728, -0.7157308252838187, -8.448103328007054e-16) |

North turns by a quarter across the seam, as §6.2 says.

---

## 10. Security and privacy considerations

- **Nothing public says where a well's builds are.** A well layer and a well bag carry only `d`, which is a hash of the key, and a relay cannot tell them from a world chunk's layer or a room bag. Reading one takes `W` and `L`.
- **Who can read.** A wild well's `W` and `L` follow from its region, which anyone can find (DECK-0013 §5), so a wild well's builds are as open as a world chunk's: anyone who goes there, or does the work for the place, reads them. A placed well's `W` names its `C`, which only its room's bags say, and its `L` is the room's key: a reader who can open the room's bags can read its builds, as for everything else in the room.
- **Same spot, same builds.** Because `W` names the spot and not the owner, a well placed where a well stood before, with the same cores, shows the builds made on the earlier one, whoever placed either. That is the design: builds belong to the place, as world blocks do. Who wins a cell is still each reader's Stack (§7).
- **Client physics only.** Nothing a verifier reads depends on a well's builds. Standing on them and being carried are client physics, as for the cores (DECK-0010 §8.12.10, DECK-0013 §6.3).
- **Compute.** A cell, a point and a frame are a few tangents, a square root and a cross product. A chunk key is one SHA-256 of under 200 bytes. A well smaller than `r` 16 has 6 chunks, and a giant 864, in its one shell.

---

## 11. Implementations (non-normative)

- `decks/well-surfaces-reference.mjs`: the reference implementation of §3 to §6, and `decks/well-surfaces-vectors.mjs`, the generator and checker of `decks/well-surfaces-vectors.json` (§9).
- ONOSENDAI's building sandbox (`?wellbuild=1` on preview hosts, branch `well-build-sandbox`) implements the grid, the ray walk, collision, the key recipe and the shard's frame in `src/lib/wellGrid/` (`wellGrid.ts`, `wellKey.ts`, `shardPose.ts`). It keeps builds on the device and publishes nothing yet. For `r` 16 and up, its functions give every vector of §9 to the last bit, and agree with the reference on every seam and on random points, cells, frames, spins and keys. It does not build on wells smaller than `r` 16 yet; the app follows this DECK there.
