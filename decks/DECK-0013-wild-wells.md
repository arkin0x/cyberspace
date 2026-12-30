# DECK-0013: Wild wells

DECK: 0013
Title: Wild wells
Status: Draft
Mandatory: no
Created: 2026-12-25
Last updated: 2026-12-30
Requires: `CYBERSPACE_V2.md` §2.2 and §2.3 (coordinates and planes), §4.5 (aligned regions), §5.2 (terrain `K`), §8 (the movement chain) and §10 (sector tags, for finding sightings); DECK-0003 §1.14 (the reader's clock); DECK-0009, Terms (hardness); DECK-0010 §8.12 (the gravity well: its falloff, its pull, its solid core, the walker's up); DECK-0011 §3.2 (the layout of a region digest), §3.8 (`T_HABITAT`) and §8 (sightings and firsts); FIPS 180-4 (SHA-256)

---

## Abstract

A **wild well** is a gravity well that nobody placed. It is geology, as sprites are (DECK-0011 §1): every wild well follows from the coordinates and terrain `K` alone, and where it is at a given moment follows from that and the wall clock. No event announces one, no relay holds one, nobody owns one and nobody can move, change or remove one. This DECK defines no event kind and no tag.

There are three sizes, small, large and giant, each rolled once by every aligned region of its own height. A region whose roll passes holds one wild well forever, or for some small and large regions a **pair**: two wells circling each other. Terrain raises the odds of small and large wells in hard ground and never lowers them, so wells appear in deep empty space too. Giants ignore terrain.

Each wild well moves like a celestial body. It rides a tilted ellipse inside its region, and the ellipse itself turns slowly in its own plane. Its position at any moment takes one step: two sines and two cosines of the time since the genesis block. It pulls as a placed well does (DECK-0010 §8.12), with a solid core to stand on that carries whoever stands on it.

**Defined here:**

| Thing | Value |
|---|---|
| The domain | `CYBERSPACE_WILD_WELL_V1` (§2, §10) |
| A wild well's region | an aligned region of height 12 (small), 14 (large) or 16 (giant), in one plane (§3.1) |
| The roll | `D = SHA256(WILD_DOMAIN \|\| byte(n) \|\| coord_bytes)`, its first 4 bytes against a threshold (§3.1) |
| The odds | `2^-3` a region for small and large wells, times `T_HABITAT` at the region's middle; `2^-2` for giants (§3.1) |
| What it is | its reach, core, strength, ellipse, speed, tilt, phase and pair, all from the same digest (§3.2) |
| Its id | `<n>:<bx>,<by>,<bz>:<plane>`, the size and the region (§3.3) |
| Where it is | the ellipse at the wall clock's time since `T0`, the genesis block's header time (§4) |
| Its pull | DECK-0010 §8.12.6, with no room walls, and a core that carries (§6) |
| Sightings | DECK-0011 §8, within its reach (§7) |
| Vectors | `decks/wild-wells-vectors.json`, written by `decks/wild-wells-vectors.mjs` from `decks/wild-wells-reference.mjs` (§12) |

---

## The owner's rulings this DECK writes down

1. **What they are** (arkinox, 2026-12-25). Not every dense ground gets one; they appear in deep empty space too, outside nebulas; they move like a celestial body, more orderly than sprites; their place at any moment comes from a little information and one calculation, on a smooth path through space (§3, §4).
2. **Wall clock time from the genesis block** (arkinox, 2026-12-25). Wild wells keep wall clock time counted from the genesis block's timestamp, not Bitcoin block time, so they glide smoothly and never jump (§4).
3. **The core carries you** (arkinox, 2026-12-25: "jumping should keep you relative to it until you turn off gravity") (§6.2).
4. **Carried moves are ordinary moves** (arkinox, 2026-12-26: "ordinary - same batched moves just like in everything else"). A walker carried by a wild well's core publishes its movement as ordinary actions, batched as every other walk is, with no tag (§6.3).
5. **Nobody changes one** (arkinox, 2026-12-26: "obviously you can't change the options nor pick up wild wells"). A wild well has no owner, no strength to set and nothing to pick up (§8).
6. **The V1 name** (arkinox, 2026-12-30: "ship wells v1"). The domain string is `CYBERSPACE_WILD_WELL_V1`. Before this ruling it was `CYBERSPACE_WILD_WELL_DRAFT`, and every wild well moved when it changed (§10).

Where the rulings leave something open, the choice made in drafting is listed in §13, and each is the owner's to change.

---

## Terms

- **Gibson, region of height `n`, base:** as DECK-0011, Terms: an aligned cube `2^n` gibsons on a side in one plane, whose base is a multiple of `2^n` on each axis (`CYBERSPACE_V2.md` §4.5).
- **Hardness:** `|K - 8|`, from 0 to 8 (DECK-0009, Terms), where `K` is terrain `K` at a gibson (`CYBERSPACE_V2.md` §5.2).
- **Size, tier:** small (tier 0), large (tier 1) or giant (tier 2), each with its own region height `n` (§2).
- **Reach:** how far a wild well pulls, `R` of DECK-0010 §8.12, in gibsons.
- **Core:** the solid sphere at a wild well's center, of radius `reach / 32`, `r_c` of DECK-0010 §8.12.
- **Pair:** two wild wells of one region, opposite each other on one ellipse at half size. Each **member** is a whole well, with the same reach, core and strength.
- **Member 0, member 1:** the two of a pair; a well that is not a pair is member 0 alone.

---

## 1. Purpose (non-normative)

Placed wells (DECK-0010 §8.12) are things players make. Wild wells are the same pull found in the world: something on the horizon to steer toward, ride or slingshot past, that nobody had to build and nobody can take away. Like sprites they sit wholly on the geology side of the line DECK-0011 §1 draws, so they need no event, no key and no server, and every client agrees on them without talking to any other.

They are client physics only. Nothing valid depends on them, and two readers whose clocks differ see a well in slightly different places without either one publishing anything different.

---

## 2. Constants (normative)

| Name | Value |
|---|---|
| `WILD_DOMAIN` | the UTF-8 bytes of `CYBERSPACE_WILD_WELL_V1` |
| `T0` | 1231006505000 ms (2009-01-03 18:15:05 UTC, the genesis block's header time) |
| `T_HABITAT` | `[1, 1, 1, 1, 1, 2, 2, 4, 4]`, indexed by hardness (DECK-0011 §3.8) |
| `GIBSONS_PER_CORE` | 32 (DECK-0010 §8.12): a core's radius is its reach divided by 32 |

The sizes:

| tier | name | `n` | `shift` | reaches | strengths | `a` (from, to) | `v` (from, to) | pairs (of 256) | terrain |
|---|---|---|---|---|---|---|---|---|---|
| 0 | small | 12 | 3 | 128, 256, 512 | 0.5, 1 | 256, 1024 | 2, 6 | 32 | raises the odds |
| 1 | large | 14 | 3 | 1024, 2048 | 1 | 1024, 4096 | 1.5, 4 | 32 | raises the odds |
| 2 | giant | 16 | 2 | 4096, 8192 | 1 | 4096, 16384 | 1, 2.5 | 0 | not read |

`a` is the ellipse's long radius in gibsons and `v` the speed along it in gibsons a second. Strengths are in units of `g`, as DECK-0010 §8.12 has them.

---

## 3. Where they are (normative)

### 3.1 The roll

For each size and each plane, every region of height `n` rolls once:

```
D = SHA256(WILD_DOMAIN || byte(n) || coord_bytes)
```

- `byte(n)` is one unsigned byte with the value `n`.
- `coord_bytes` is `xyz_to_coord(bx, by, bz, plane)` (`CYBERSPACE_V2.md` §2.3) as exactly 32 big-endian bytes, where `(bx, by, bz)` is the region's base. This is the layout of DECK-0011 §3.2, under its own domain.

`roll` is the unsigned 32-bit big-endian integer of `D[0..3]`. For a size with shift `shift`,

```
threshold(h) = M(h) × 2^(32 − shift)
```

where `M(h)` is 1 for a giant and `T_HABITAT[h]` for a small or large well. Every threshold is an exact integer, the largest `2^31`.

- If `roll ≥ threshold(8)`, the region holds no wild well, and the reader reads no terrain.
- For a giant, the region holds one when `roll < threshold(0)`.
- For a small or large well, the reader reads terrain `K` at the region's **middle gibson**, `(bx + 2^(n−1), by + 2^(n−1), bz + 2^(n−1))` in the region's plane, takes `h = |K − 8|`, and the region holds one when `roll < threshold(h)`.

Terrain raises the odds and never lowers them: deep empty space keeps its full share, and dense ground alone never makes a well. A region holds at most one wild well, or one pair, and nothing in the roll reads time: a region holds a well always or never.

### 3.2 The elements

Everything else a wild well is comes from the same `D`. Here `u16(i) = D[i] × 256 + D[i+1]`, `lerp(lo, hi, t) = lo + (hi − lo) × t` and `side = 2^n`. Every value is a double-precision number computed in the order written.

| Element | Bytes | Value |
|---|---|---|
| reach | `D[4]` | the tier's reaches at index 0 when `D[4] < 128`, 1 when `D[4] < 224`, else 2 (1 for a tier with two reaches) |
| core | | `reach / 32` |
| strength | `D[5]` | the tier's strengths at index `D[5] mod` their count |
| `a`, the long radius | `D[6..7]` | `lerp(a_from, a_to, u16(6) / 65535)` |
| `b`, the short radius | `D[8]` | `a × (0.55 + 0.45 × D[8] / 255)` |
| `v`, the speed | `D[9]` | `lerp(v_from, v_to, D[9] / 255)` |
| `P`, seconds a lap | | `max(60, round(2π × a / v))`, rounded half up |
| `Pp`, seconds a turn of the ellipse | `D[10]` | `P × (6 + (D[10] mod 15))`, negated when `D[10] & 128` is set |
| tilt | `D[11]` | `(π / 6) × D[11] / 255`, at most 30 degrees off level |
| node | `D[12..13]` | `2π × u16(12) / 65536` |
| sense | `D[14]` | −1 when `D[14]` is odd, else 1 |
| pair | `D[15]` | true when `D[15] <` the tier's pairs |
| phase | `D[16..17]` | `u16(16) / 65536`, a share of a lap |
| `C`, the ellipse's center | `D[18..23]` | on axis `i` (x, y, z): `m + (u16(18 + 2i) / 65536) × (side − 2m)`, with `m = a + core + 1` |
| hue | `D[24]` | for the look only (§11) |

The ellipse's axes at time zero are the unit vectors

```
U0 = (cos node, 0, sin node)
V0 = (−sin node × cos tilt, sin tilt, cos node × cos tilt)
```

`C` is kept `a + core + 1` gibsons from every wall of the region, so the whole orbit and its core stay inside the region at every moment (§4). Bytes 25 to 31 are unused and reserved.

### 3.3 The id

A wild well's **id** is its size and its region, as text:

```
<n>:<bx>,<by>,<bz>:<plane>
```

`n` is 12, 14 or 16; `bx`, `by` and `bz` are the region's base on each axis and `plane` is 0 or 1, all in decimal with no sign and no leading zeros. For example `12:505679716352,4045430784,128679632896:1` (§12). The id names the region of a pair; its members are member 0 and member 1 of that id.

An id is **valid** when `n` is one of the three heights and each base is a multiple of `2^n`. A valid id **names a wild well** when its roll passes (§3.1); one that does not names an empty region, and a reader says so rather than drawing anything. Within one domain string an id that names a wild well names it forever, so it can be kept, shared and followed as the well drifts: where the well is now always comes from the id and the clock (§4), and no place need be stored. An id is never where the well is: a well may be anywhere on its ellipse inside the region, and a reader MUST NOT show the base as its place.

---

## 4. Where it is now (normative)

`t` is Unix time in milliseconds and `dt = t − T0`. `x mod m` is always non-negative.

```
θ  = sense × 2π × ((dt mod 1000P) / 1000P + phase)
ψ  = sign(Pp) × 2π × ((dt mod 1000|Pp|) / 1000|Pp|)
U  = cos ψ × U0 + sin ψ × V0
V  = −sin ψ × U0 + cos ψ × V0
k  = 1/2 for a pair, else 1;   A = a × k;   B = b × k
e  = A × cos θ × U + B × sin θ × V
```

Member 0 is at `base + C + e`. For a pair, member 1 is at `base + C − e`. Positions inside the region are continuous gibsons from its base corner: gibson `g` spans `g` to `g + 1`.

**Velocity** in gibsons a second is the exact derivative, never a difference of two positions. With `θ' = sense × 2π / P` and `ψ' = 2π / Pp`:

```
e' = A × (−sin θ × θ' × U + cos θ × ψ' × V) + B × (cos θ × θ' × V − sin θ × ψ' × U)
```

Member 1 has `−e'`. A client needs the velocity wherever motion is relative to the well, such as a walker carried by its core (§6.2).

**Time base.** `t` is the reader's own wall clock, as for the motion of SNO objects (DECK-0003 §1.14). It is not Bitcoin block time (ruling 2): a wild well keeps moving smoothly forever, needs no header loaded, and no reorganization can move it. Readers MAY differ by under 0.001 gibsons from the rounding of their sines and cosines.

**Precision.** The base is an 85-bit integer on each axis, more than a double holds. A client keeps the base as an integer and works in offsets from it, which are under 65,536 and exact enough as doubles, as DECK-0010 §8.12.5 does for distances.

---

## 5. Finding them (normative for what counts, non-normative for cost)

A reach is never more than its region's side, and a wild well never leaves its region, so every wild well that can pull a point, or be seen within one region's width of it, belongs to one of the 27 regions of each size around the point's own: the region holding the point and its 26 neighbors in the point's plane, 81 rolls for the three sizes, fewer at the low edge of an axis. A reader SHOULD look again only when the point crosses into another region of some size. Most rolls end at the first comparison (§3.1) with no terrain read.

---

## 6. The pull (normative for clients that implement it)

### 6.1 As a placed well, with no room walls

A wild well pulls exactly as DECK-0010 §8.12.6 and §8.12.7 say a placed well does: its falloff from 1 inside the core to 0 at its reach, pulls summed as vectors, the world's gravity faded under them, the walker's up following the pull, the core solid, and the core a walker stands on holding it alone. Where those sections read a well's radius `R`, core `r_c` and strength `s`, a wild well gives its reach, core and strength (§3.2), and its center is member 0's or member 1's position at the moment (§4). Each member of a pair is a well of its own. Two differences:

1. **No room walls.** The room wall rule (DECK-0010 §8.12.5, rule 2) is for placed wells only. A wild well is no room's entry and pulls as a plain sphere that crosses rooms. It pulls only in its own plane. It does not count toward the 64 wells a reader applies in a room (DECK-0010 §8.12.8).
2. **Its center moves.** The distance rule of DECK-0010 §8.12.5 still holds: a client subtracts in integers from the region's base before anything becomes a float.

The ramps of DECK-0010 §8.12.6 apply when a reader turns wild wells on or off. Nothing about a wild well changes, so "one change a minute" never applies, and because §5 finds every well before its pull can reach the walker, crossing into a well's reach gives the pull the field gives there at once.

Wild wells pull nothing while the walker's gravity is off, and a client MUST let its user turn gravity off at once, as DECK-0010 §8.12.7 requires.

### 6.2 The core carries

A wild well's core is solid, and it moves. A walker standing on it is carried with it: each moment, the core's own movement is the walker's too, and the walker's walking and jumping are its own on top. A walker that leaves the core by a jump or by walking off stays in the core's moving frame (ruling 3) until one of these:

- its gravity is turned off;
- it lands on another core, which carries it from then on if it is a wild well's, and does not if it is a placed well's;
- it stands on a block or on a shard's face: blocks win where you stand, and nothing carries it there;
- it leaves the reach of every wild well.

### 6.3 Carried moves on the chain

A carried walker moves without input: a small core carries it across one to six gibsons a second while it stands still. Those moves go on the chain as **ordinary actions**, batched exactly as the client batches every other walk, with no tag that names the well (ruling 4). A verifier never reads a wild well, and a reader MUST NOT reject, hide or mark another avatar's movement for following or not following one. This is DECK-0010 §8.12.10, applied to wild wells.

How a client integrates motion under wild wells, and what they do to ships or other vehicles, is the client's own (non-normative).

---

## 7. Sightings and firsts (normative where a client derives them)

As DECK-0011 §8.2 and §8.3, with no new event. A **sighting** of a wild well is a movement action (`kind 3333`) whose `C` lies in the well's plane and inside its reach, from either member of a pair, at the action's own time, `t = 1000 × created_at`. The earliest sighting, by `created_at` and then by the lowest event id compared as lowercase hex, is its **first**, and its author is **first sighted by**. Nobody posts a claim.

A well's **territory** is its region widened by its reach on every side. A giant's is under `2^17` gibsons wide and a sector is `2^30` (`CYBERSPACE_V2.md` §10), so every territory meets at most two sectors per axis: eight sector queries at most. A client MAY derive firsts; one that shows them derives them this way.

---

## 8. Nobody changes one (normative)

A wild well has no owner (ruling 5). No event, tag or entry can place one, move one, change its strength, pick it up or remove it, and a reader MUST NOT apply any event that claims to. This revision defines no mute tag for wild wells. A client MAY let its user turn wild wells off on their own device, and gravity off always lets a walker go (§6.1).

---

## 9. Saved references (normative)

A client that saves a reference to a wild well, such as a bookmark or a watched list, saves its id (§3.3), never its place. A client SHOULD also save, with each reference, the name the wells were worked out under when it was made, so that a reference made under one domain string is never read under another (§10). ONOSENDAI saves `"v1"` with every watch it makes under `CYBERSPACE_WILD_WELL_V1`.

A reader that finds a saved reference under another name, or with none, MUST NOT resolve it as a wild well of the current name: the same id may now name a different well, or none. It SHOULD tell its user once that the well has moved, and MAY then drop the reference.

---

## 10. The name, and renaming (normative)

The domain string is `CYBERSPACE_WILD_WELL_V1` (ruling 6). Everything about every wild well, whether a region holds one and what it is, comes from a digest that hashes this string, so **any later change of the domain moves every wild well**: each region rolls again, and the wells of the new name have nothing to do with those of the old. The same holds for a change to any constant of §2 or to the byte map of §3.2. A revision that changes any of them MUST give the domain a new name, so that a reader can tell which wells a reference was made for (§9).

Before this revision the drafts used `CYBERSPACE_WILD_WELL_DRAFT`. Its wells are not the wells of this DECK, and a reference made under it names nothing here.

---

## 11. Drawing (non-normative)

A client may draw a wild well's core as it draws a placed well's (DECK-0010 §8.12.11), with a faint lensing ring that bends what lies behind it, and use `hue` (§3.2) to vary its look. Far off, a wild well might be a pale point a few pixels across, never brighter than the brightest stars, and past a few reaches a thin line of where it goes next, fading to nothing. Readable distances in the reference client are about 2,048 gibsons for a small well, 8,192 for a large one and 32,768 for a giant, faintly to twice that. On each new Bitcoin block a client may brighten the ring for a few seconds; the pull never changes with blocks. As for placed wells, a client SHOULD NOT label a wild well with text in the scene.

---

## 12. Test vectors

`decks/wild-wells-vectors.json` holds the constants, the thresholds of every size at every hardness, and twelve regions: for each, `D`, the roll, the hardness when it was read, and for those that hold a well its id, its elements and both members' positions and velocities at two times, t1 = 2026-12-26T00:00:00Z (1798243200000) and t2 = 2027-01-22T12:00:00Z (1800619200000). `decks/wild-wells-vectors.mjs` writes it from `decks/wild-wells-reference.mjs` (Node 18 or later, no dependencies):

```
node decks/wild-wells-vectors.mjs > decks/wild-wells-vectors.json
```

Digests, rolls and ids are exact. The other numbers are the doubles the reference computes; a port agrees when each is within `1e-9`. The generator checks, for every well, that the core stays inside the region and that the velocity matches the change in position over one millisecond.

In the table, `D` is shown by its first 8 bytes and positions are member 0's, gibsons from the base corner.

| tier | plane | base (x, y, z) | `D[0..7]` | roll | h | well | at t1 | at t2 |
|---|---|---|---|---|---|---|---|---|
| 0 | 0 | 505679007744, 4045430784, 128679632896 | 697f304ce340167d | 1769943116 | 2 | none |  |  |
| 0 | 1 | 505679716352, 4045430784, 128679632896 | 0b40c4555f21339f | 188793941 | 0 | reach 128, pair | 3121.269703, 2234.097776, 1152.791430 | 3016.406959, 2212.134572, 1084.664274 |
| 0 | 1 | 505679024128, 4045430784, 128679641088 | 0963adf6136e7b4e | 157527542 | 1 | reach 128 | 2206.266410, 2747.102731, 1578.520301 | 2263.181339, 2750.392323, 1460.381240 |
| 0 | 1 | 505679028224, 4045430784, 128679645184 | 00234384a4af3b43 | 2311044 | 1 | reach 256 | 700.957144, 2989.661864, 3187.849257 | 735.229879, 2992.731276, 3167.653469 |
| 1 | 1 | 2022716342272, 16181723136, 514718564352 | 1a0b1f8ab8cd0161 | 436936586 | 0 | reach 2048 | 5250.499786, 10953.938887, 5566.335886 | 5020.598755, 10684.205981, 5077.922092 |
| 1 | 1 | 2022716293120, 16181723136, 514718580736 | 06efe8400aac68cc | 116385856 | 3 | reach 1024, pair | 5392.134525, 9552.143200, 7794.043880 | 6069.570910, 9979.883654, 6683.502327 |
| 1 | 0 | 2022716112896, 16181723136, 514718613504 | 0bbe274ae558aa02 | 197011274 | 3 | reach 2048 | 10904.749567, 9222.831631, 6530.730230 | 5415.406458, 8444.931693, 7479.774560 |
| 2 | 0 | 8090864517120, 64726892544, 2058874454016 | 1305ace3ca2e3991 | 319139043 |  | reach 8192 | 26931.265279, 56497.785279, 38956.452622 | 38324.425881, 55417.814473, 31688.085949 |
| 2 | 0 | 8090864713728, 64726892544, 2058874257408 | 0d3b54a3a0e04ace | 221992099 |  | reach 8192 | 29624.038505, 51690.369450, 20735.517841 | 25818.399010, 51702.036110, 7237.873663 |
| 2 | 1 | 8090864713728, 64726892544, 2058874257408 | 321c2d31bce14473 | 840707377 |  | reach 8192 | 17052.662647, 34760.829696, 14579.069238 | 7038.259201, 33751.035452, 10262.419345 |
| 0 | 0 | 505679011840, 4045430784, 128679632896 | 960e97614933d8c7 | 2517538657 |  | none |  |  |
| 0 | 0 | 505680576512, 4045434880, 128679632896 | 3ffe10373d298689 | 1073614903 | 5 | reach 128 | 2887.481656, 1965.515929, 1622.256346 | 2268.216704, 2169.885163, 1120.512273 |

The first row is a region the terrain turns down: its roll is under `threshold(8)` and over `threshold(2)`. The eleventh is at or over `threshold(8)`, so no terrain is read. The last is a well that only hardness 5 makes: its roll is over `threshold(0)` and under `threshold(5)`. A giant reads no terrain, so its `h` is blank.

---

## 13. Choices made in drafting (non-normative)

Each of these is the owner's to change. Any change to one moves every wild well and needs a new domain name (§10).

- **Three sizes, with pairs.** Small wells to meet often, large ones now and then, giants as landmarks. One in eight small and large wells is a pair, which is a different thing to fly through; giants are never pairs.
- **Terrain raises the odds, up to 4x, and nothing lowers them.** The `T_HABITAT` of DECK-0011 §3.8, the sprites' table, read at one gibson per region, so that nebulas hold more wells and empty space keeps its share (ruling 1).
- **Giants ignore terrain.** A landmark is as likely anywhere.
- **Orbits within 30 degrees of level.** Paths stay readable from a walker's point of view.
- **No room walls.** A wild well is not in any bag, so nothing ties it to a room, and a pull that stopped at a wall it never belonged to would be a surprise.
- **Firsts as for sprites.** One rule for every piece of geology a player can find.
- **The region is the id.** Nothing about a wild well reads time but its position, so the region names it forever, as a sprite's home does (DECK-0011 §4).
- **No mute.** Ruling 5 leaves nothing to change about a wild well, and turning gravity off, or wild wells off on one's own device, already frees a walker. A private mute could be added later without moving any well.

---

## 14. Security and fairness considerations

- **Nobody can make, move or remove a wild well.** Everything is a hash of a place and of terrain, which is itself a hash of a place. There is nothing to grind.
- **Knowing the future.** Where every wild well will be at any time is known today. That is reading the sky, and it is allowed: reaching a well still costs real movement.
- **Client physics only.** Nothing a verifier or a game verdict checks reads a wild well (§6.3). A reader with a wrong clock sees wells in the wrong place, for itself only.
- **Backdating a first.** `created_at` is whatever the signer writes, so "first sighted by" can be claimed early, exactly as for sprites (DECK-0011 §12), and the same argument holds: the whole chain must validate and its work is real.
- **Compute.** Finding every wild well near a point costs at most 81 rolls, and for most regions one SHA-256 and one comparison (§5). A position costs two sines and two cosines. Nothing grows with time.
- **Privacy.** Wild wells carry none. A sighting reveals nothing the action did not already reveal.

---

## 15. Implementations (non-normative)

- `decks/wild-wells-reference.mjs`: the reference implementation of §3 to §5, and `decks/wild-wells-vectors.mjs`, the generator of `decks/wild-wells-vectors.json` (§12). It reuses the coordinate and terrain functions of `decks/blocks-reference.mjs`.
- ONOSENDAI implements this DECK from version 2.66.0 (`src/lib/wildWells/wildWells.ts`), with the V1 name, on for everyone. Its test fixture holds the first ten regions of §12, and its digests, rolls, elements, positions and velocities equal the vectors to the last bit. Its code gives the same for all twelve.
