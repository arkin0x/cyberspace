# DECK-0011: Sprites

DECK: 0011
Title: Sprites
Status: Draft
Mandatory: no
Created: 2026-12-17
Last updated: 2026-12-19
Requires: `CYBERSPACE_V2.md` §2.2 and §2.3 (coordinates), §4.4 and §4.5 (LCA height, aligned regions), §5.2 (terrain `K`), §8 (the movement chain, for sightings), §10 (sector tags, for finding sightings); DECK-0001 §2.5 (header times only from verified headers); DECK-0008 §4.1 (the clock), §4.2 (median time past) and §5.1 (fixed-point arithmetic and the sine table); DECK-0009 §2.2 and Terms (chunks, the cube of 8, hardness).

---

## Abstract

**Sprites** are the wildlife of cyberspace. They are geology: every sprite follows from the coordinates, terrain `K` and Bitcoin block headers, and from nothing else. A sprite has no author, no key and no event. Nobody plants one, nobody runs one and nobody can remove one. Every client that looks at a place computes the same sprites there, and they all agree, exactly as they agree on terrain. This DECK defines no event kind.

Every aligned region of cyberspace, at every height from 3 to 15, rolls once for a resident. A region that rolls under its odds holds one sprite for as long as cyberspace exists, so a sprite is a permanent resident that can be bookmarked. Its **class** is the height of its region, and it roams that region and never leaves it: a class-3 sprite hovers in its cube of 8, and a class-15 sprite crosses 1,024 chunks. Each class is half as common as the one below it, and all of them are rare: about one chunk in eight of ordinary ground holds a sprite, so each one feels like a find.

Each settled Bitcoin block sends every sprite toward a new **target**, its home plus a vector drawn from that block's hash. Between targets the sprite glides, timed by block header times, so it never jumps. Its home drifts along a closed path, one lap per 2,016 blocks, so herds shift with the seasons. Sprite time runs six hours behind the wall clock. Its position at any block, or at any moment, is computed in one step from at most two block hashes and a few headers, with no history replayed.

A sprite is one thing even when it is a swarm: its genome says how many lights it shows, and the lights flock around its centre with boids. The centre is exact and shared. The flocking is look, not fact.

A **sighting** is a chain action that stood within sight of a sprite at the action's own time. Anyone can check one from public data. The **first** sighting of a sprite is derived from the chains that already exist: the earliest sighting wins, and nobody posts a claim.

The name is **sprites** (ruled by arkinox, 2026-12-19). No hash, tag or field depends on it except the draft domain strings, which change anyway when the construction is ratified (§2, §13).

**Defined here:**

| Thing | Value |
|---|---|
| A sprite | the resident of an aligned region of height `n`, 3 to 15, whose roll is under its odds (§3) |
| Its class | `n`, the height of its region: its range is the region, `2^n` gibsons on a side (§3.1) |
| Its id | its class and the base coordinate of its region, which includes the plane (§4) |
| Its odds | `2^-(n + ODDS_SHIFT)` = `2^-(n + 6)` per region, times a habitat multiplier from terrain hardness (§3.3, §3.4) |
| Its genome | the bytes of its resident digest (§3.5) |
| Its target at block `h` | home at `h` plus a vector from block `h`'s hash, inside its region by construction (§5.2, §5.3) |
| Its position at time `t` | a smoothstep glide between two targets, timed by median time past, six hours behind the wall clock (§5.4 to §5.6) |
| Within sight | the same plane, and within `2^n` gibsons of its centre on every axis (§8.1) |
| A first | the earliest chain action within sight, by `created_at`, then by event id (§8.3) |
| Vectors | `decks/sprites-vectors.json`, written by `decks/sprites-reference.py` (§11) |

---

## The owner's rulings this DECK writes down

Each of these holds everywhere in this DECK. The rounds named in rulings 1 to 8 are those of the living cyberspace design page of 2026-12-14. Where the rulings leave something open, the choice made in drafting is listed in §14, and each is the owner's to change.

1. Sprites come from terrain plus Bitcoin block time **only**. They are geology: no author, no key, no event (taxonomy, round 3).
2. They use the 6-block clock that seeds use (round 4).
3. One spawn is one sprite. Its lights flock with boids around a centre that everyone computes the same way (round 6).
4. Range classes by doubling, from 1 cube up to 1,024 chunks. Each class is about half as common as the one below, and each spawns from cells of its own size (round 5, with round 7's proposal that those cells are the LCA regions).
5. Movement: each block sets a target, home plus a vector. Between targets the sprite glides, timed by block header times. It never teleports (round 4).
6. Homes drift along a closed-form path, one lap per 2,016-block period (round 4).
7. Position at any block or time is computable in one step, with no fold and no replay of history (round 4).
8. Sprites are permanent residents and can be bookmarked in SAVED, so a sprite has a stable id (round 6).
9. Firsts are derived from chains: the earliest proven chain point within sight of the sprite's computed position. There is no claim event (codex ruling, 2026-12-14).
10. "Each class about half as common" means half as often **met**: the odds per region halve per class, `2^-n` as first drafted and `2^-(n + 6)` since ruling 13, so the sprites whose range covers any point halve per class (arkinox, 2026-12-16; §3.3, §3.7).
11. Sprite time runs **six hours** behind the wall clock, `LAG` = 21,600 seconds (arkinox, 2026-12-16; §5.4).
12. Families come from **habitat only**: drifters, nebula flocks and core sprites. Genome byte 24 is reserved as `lineage`, so that a later revision can subdivide a family without moving any sprite. Landfall swarms and wall dwellers come later, each as its own revision with its own domain strings (arkinox, 2026-12-17; §3.5, §13).
13. Sprites are **rare**: the base odds are `2^-(n + 6)` per region, 64 times below the draft's `2^-n`, for every class alike, so the halving ladder and the habitat multipliers stand. Ordinary ground then holds about one sprite per 7.5 chunks (arkinox, 2026-12-19: "1 sprite per chunk seems like too many even. i was thinking 1 sprite per, idk, 8 chunks. then they feel more special"; §2, §3.3, §3.6).

---

## Terms

- **Gibson:** one step along an axis (`CYBERSPACE_V2.md` §2.1).
- **Cube:** in this DECK, the **cube of 8** of DECK-0009: an aligned region of height 3, 8 gibsons on a side, the cell whose terrain `K` a hop into it pays. "1 cube" in the range ladder means this cube.
- **Chunk:** an aligned region of height 5, 32 gibsons on a side (DECK-0009 §2.2). A chunk holds 64 cubes.
- **Region of height `n`:** an aligned cube `2^n` gibsons on a side in one plane, whose base is a multiple of `2^n` on each axis (`CYBERSPACE_V2.md` §4.5). It is the region a movement whose LCA height is at most `n` on every axis stays inside (§4.4).
- **Class:** the height `n` of a sprite's region, from `CLASS_MIN = 3` to `CLASS_MAX = 15`.
- **Resident:** the sprite of a region, if the region has one.
- **Hardness:** `|K - 8|`, from 0 to 8 (DECK-0009, Terms). ONOSENDAI draws its nebulas where hardness is 5 or more: blue where `K` is low, red where it is high.
- **Clock height:** the height of the reader's best chain tip minus 6 (DECK-0008 §4.1). A reader reads no block hash and no header above it.
- **MTP(h):** the median time past of block `h`, the median of the header times of blocks `h - 10` to `h` (BIP-113, as DECK-0008 §4.2 uses it). It never decreases with height.
- **Sprite unit:** `2^-16` of a gibson. Positions inside a region are integers in sprite units, measured from the region's base (§5.1).
- **Target:** `T(h)`, where block `h` sends a sprite (§5.3).
- **Sprite time:** the wall clock minus `LAG` (§5.4). Every glide is timed in sprite time.
- **Sighting:** a chain action within sight of a sprite at the action's `created_at` (§8.2).
- **First:** the earliest sighting of a sprite (§8.3).

---

## 1. Purpose and principle (non-normative)

The design talk of 2026-12-14 drew one line for making cyberspace more engaging: **the protocol can have geology, but no authors.** Geology is anything that follows from the coordinates themselves: deterministic, the same for everyone, computable by anyone and owned by no one. Terrain `K`, the rare bands and the Bitcoin landfalls are geology already. Content from a privileged key, events a server runs and quests someone has to host are on the other side of the line.

Sprites are the one kind of life that sits wholly on the geology side. They read coordinates, terrain and Bitcoin headers, and nothing a person chose. That is why they need no event, no key and no server, why they cost nothing to store, and why every client agrees on them without talking to any other. It is also what they give up: a sprite cannot be written, owned, fed, tamed or bred. Life that people write is **animals** (SEEDO plus THERMO, DECK-0012); life that people run is **agents**; independent AIs are **Oni**.

The goal is the one from the talk, something interesting on the horizon, kept rare enough that each sighting feels special (ruling 13). Now and then a homebody hovers in the ground at your feet; nebulas hold their own tinted flocks; far rangers cross the sky as slow streaks; and once in a long while a legend passes through.

---

## 2. Constants (normative)

| Name | Value | Meaning |
|---|---|---|
| `RESIDENT_DOMAIN` | ASCII `CYBERSPACE_SPRITE_RESIDENT_DRAFT` | hash domain of a region's roll and genome (§3.2) |
| `STEP_DOMAIN` | ASCII `CYBERSPACE_SPRITE_STEP_DRAFT` | hash domain of a block's vector (§5.3) |
| `CLASS_MIN`, `CLASS_MAX` | `3`, `15` | the ladder: 1 cube to 1,024 chunks (§3.1) |
| `FRAC` | `16` | sprite units per gibson: `2^16` (§5.1) |
| `SEASON` | `2016` | blocks per lap of the home path: one difficulty period (§5.2) |
| `CANDIDATES` | `3` | vectors drawn per block, of which the sprite grazes toward one (§5.3) |
| `LAG` | `21600` seconds | how far sprite time runs behind the wall clock (§5.4) |
| `ODDS_SHIFT` | `6` | how far the base odds sit below `2^-n`: a region of height `n` holds a resident with odds `2^-(n + ODDS_SHIFT)` on ordinary ground (§3.3; ruling 13) |
| `HABITAT` | `[1, 1, 1, 1, 1, 2, 2, 4, 4]` | odds multiplier by hardness 0 to 8 (§3.4) |
| `LIGHTS` | `[1, 1, 2, 3, 5, 8, 13, 21]` | number of lights by the top three bits of genome byte 4 (§3.5) |

The two domain strings end in `_DRAFT`, as DECK-0008 §9 does for a construction that is not ratified, so that nothing built on this DECK can be mistaken for the final form. Ratifying it gives them `_V1` names and new golden vectors. Any later change to a constant, a byte position or a formula of this DECK MUST come with new domain strings, as `CYBERSPACE_V2.md` §5.2 requires of terrain.

---

## 3. Residents: where sprites live (normative)

### 3.1 Classes and their regions

A sprite of class `n` lives in one aligned region of height `n`, its **home region**, and never leaves it. The ladder runs from `n = 3`, a cube of 8 gibsons, to `n = 15`, 32,768 gibsons or 1,024 chunks on a side:

| Class `n` | Region side | In the ladder's words |
|---|---|---|
| 3 | 8 gibsons | 1 cube |
| 4 | 16 | 2 cubes |
| 5 | 32 | 1 chunk |
| 6 to 7 | 64 to 128 | 2 to 4 chunks |
| 8 | 256 | 8 chunks |
| 9 to 10 | 512 to 1,024 | 16 to 32 chunks |
| 11 | 2,048 | 64 chunks |
| 12 to 14 | 4,096 to 16,384 | 128 to 512 chunks |
| 15 | 32,768 | 1,024 chunks |

**Walls.** Moving one gibson from `x` to `x + 1` crosses a wall whose LCA height is `find_lca_height(x, x + 1)`, which is one more than the number of trailing zero bits of `x + 1` (`CYBERSPACE_V2.md` §4.4): the step from 7 to 8 has height 4. Every wall inside a region of height `n` has LCA height `n` or less, and every wall on its boundary has LCA height `n + 1` or more. So a class-`n` sprite crosses every wall up to its own class and never a higher one: the walls a player feels are the edge of a homebody's world, and only a legend is seen crossing a region-scale wall.

(Non-normative: round 7 of the design page counts a wall's height as the trailing zeros of `x + 1`, the ruler sequence 0, 1, 0, 2, which is one less than the spec's LCA height. The rule is the same in either count: a class-`n` sprite never crosses a boundary of its own region. This DECK uses the spec's count.)

### 3.2 The resident digest

For each class `n` from 3 to 15, every region of height `n` in each plane has one **resident digest**:

```
D = SHA256(RESIDENT_DOMAIN || byte(n) || coord_bytes)
```

- `byte(n)` is one unsigned byte with the value `n`.
- `coord_bytes` is `xyz_to_coord(bx, by, bz, plane)` (`CYBERSPACE_V2.md` §2.3), encoded as exactly 32 big-endian bytes, where `(bx, by, bz)` is the region's base, a multiple of `2^n` on each axis.

This is the layout of a terrain digest (`CYBERSPACE_V2.md` §5.2: a domain, one byte for the cell's size, the cell's 32-byte coordinate), under its own domain, so a sprite's dice are never terrain's dice. Nothing in it depends on time: a region either holds a sprite always or never.

### 3.3 The roll and its odds

`roll` is the unsigned 32-bit big-endian integer of `D[0..3]`. The region holds a resident when

```
roll < HABITAT[hardness] << (32 - n - ODDS_SHIFT)
```

where `hardness` is the habitat hardness of §3.4. Without the habitat multiplier, a region of height `n` holds a resident with odds exactly `2^-(n + 6)`. The shift is at least 11 (at class 15), so every threshold is an exact integer, the largest `2^25` (class 3, multiplier 4).

A reader MAY first compare `roll` with `HABITAT[8] << (32 - n - ODDS_SHIFT)`, the largest threshold any hardness gives. A region whose roll is at or above it has no resident, and the reader need not compute its `K`. That skips the four terrain hashes for all but `1` in `2^(n + 4)` regions.

### 3.4 Habitat

The **habitat `K`** of a region is the terrain `K` (`CYBERSPACE_V2.md` §5.2) of the gibson at its centre, `(bx + 2^(n-1), by + 2^(n-1), bz + 2^(n-1))` in its plane. For class 3 the centre lies in the region's own cube of 8, so the habitat `K` is the `K` a hop into the region pays. **Habitat hardness** is `|habitat K - 8|`.

`HABITAT` raises the odds where the ground is extreme: twice as likely at hardness 5 and 6 (the faint and soft nebula tiers), four times at 7 and 8 (bright and core). This is how nebulas hold their own flocks and how the bright cores hold more. Ordinary ground (hardness 0 to 4) keeps the base odds. About 1 cube in 38 is nebula ground, so the multipliers raise the overall number of sprites by only a few percent, and the ladder's halving still holds on ordinary ground exactly and everywhere about.

The habitat also sets the sprite's **side**, which is part of its look and its codex entry: **blue** when habitat hardness is 5 or more and `K < 8`, **red** when it is 5 or more and `K > 8`, **pale** otherwise. These are the sides of the nebulas ONOSENDAI draws.

### 3.5 The genome

A resident's genome is the bytes of its own digest `D`. The roll uses bytes 0 to 3; the rest are its traits. Every trait marked "position" decides where the sprite is and MUST be read as written. Every trait marked "look" decides only how it is drawn (§6).

| Bytes of `D` | Trait | Rule | Kind |
|---|---|---|---|
| 0 to 3 | roll | §3.3 | existence |
| 4 | lights | `LIGHTS[D[4] >> 5]`: 1, 1, 2, 3, 5, 8, 13 or 21 | look |
| 5 | reach | `reach_q = 128 + (D[5] >> 1)`, from 128 to 255: how far each block's vector reaches, in 256ths of the most (§5.3) | position |
| 6 | preferred hardness | `pref = min(8, max(0, habitat hardness + (D[6] mod 3) - 1))`: the hardness it grazes toward, within one of its habitat's (§5.3) | position |
| 7 | size | 0 to 255: how large it is drawn within its class (§6) | look |
| 8, 9, 10 | home amplitude, X, Y, Z | `amp[a]`, 0 to 255 (§5.2) | position |
| 11 to 16 | home phase, X, Y, Z | `phase[a]` = the unsigned 16-bit big-endian integer of bytes `11 + 2a` and `12 + 2a`, mod 2016 (§5.2) | position |
| 17 | home frequencies | `freq = [1, 1 + (D[17] & 1), 1 + ((D[17] >> 1) & 1)]` for X, Y, Z (§5.2) | position |
| 18 | shyness | 0 to 255; reserved for reactions, which this DECK does not define (§13) | look |
| 19 | hue | 0 to 255: a shade within its side (§6) | look |
| 20 to 23 | boid seed | the start of its lights (§6) | look |
| 24 | lineage | 0 to 255; reserved for subdividing families later (below). Today every lineage reads as its habitat family | look |
| 25 to 31 | reserved | unused; a later revision may give them meaning, with new domain strings | none |

A sprite's **family** is not a genome trait. It follows from habitat hardness: **drifters** on ordinary ground (0 to 4), **nebula flocks** in nebulas (5 to 7), **core sprites** in hardness-8 cores. Families are a name for the codex and a hint for drawing; they change no rule. **Room to grow (arkinox, 2026-12-17):** a later revision may split a habitat family into up to 256 by `lineage` (byte 24), for example twenty kinds of drifter, without moving any sprite, because position never reads byte 24 or the family. Whole new populations (landfall swarms, wall dwellers, others) come with their own domain strings and never touch these residents. Either way, adding families does not move anyone.

### 3.6 The class table

With the base odds `2^-(n + 6)` (ordinary ground, multiplier 1):

| Class | Range | Odds per region of its own size | Share of the sprites whose range covers a given point | Expected per chunk | One per this many chunks | Expected per height-12 region (128 chunks a side) |
|---|---|---|---|---|---|---|
| 3 | 1 cube | 1 in 512 | 1 in 2 | 0.125 | 8 | 262,144 |
| 4 | 2 cubes | 1 in 1,024 | 1 in 4 | 0.0078 | 128 | 16,384 |
| 5 | 1 chunk | 1 in 2,048 | 1 in 8 | 4.9 × 10^-4 | 2,048 | 1,024 |
| 6 | 2 chunks | 1 in 4,096 | 1 in 16 | 3.1 × 10^-5 | 32,768 | 64 |
| 7 | 4 chunks | 1 in 8,192 | 1 in 32 | 1.9 × 10^-6 | 524,288 | 4 |
| 8 | 8 chunks | 1 in 16,384 | 1 in 64 | 1.2 × 10^-7 | 8.4 million | 0.25 |
| 9 | 16 chunks | 1 in 32,768 | 1 in 128 | 7.5 × 10^-9 | 134 million | 0.016 |
| 10 | 32 chunks | 1 in 65,536 | 1 in 256 | 4.7 × 10^-10 | 2.1 billion | 9.8 × 10^-4 |
| 11 | 64 chunks | 1 in 131,072 | 1 in 512 | 2.9 × 10^-11 | 34 billion | 6.1 × 10^-5 |
| 12 | 128 chunks | 1 in 262,144 | 1 in 1,024 | 1.8 × 10^-12 | 550 billion | 3.8 × 10^-6 |
| 13 | 256 chunks | 1 in 524,288 | 1 in 2,048 | 1.1 × 10^-13 | 8.8 trillion | 2.4 × 10^-7 |
| 14 | 512 chunks | 1 in 1,048,576 | 1 in 4,096 | 7.1 × 10^-15 | 141 trillion | 1.5 × 10^-8 |
| 15 | 1,024 chunks | 1 in 2,097,152 | 1 in 8,192 | 4.4 × 10^-16 | 2.3 quadrillion | 9.3 × 10^-10 |
| All | | | | 0.133 | 7.5 | 279,616 |

"Counts per cell": a region holds at most one resident per class, so the odds column is also the expected count per cell of the class's own size. Every point of cyberspace lies in exactly one region of each height, so it lies in the range of about `sum(2^-(n + 6)) ≈ 1/256` sprites in all, half of them homebodies. The share column is the design page's round 5 table, exactly: 1 in 2 homebodies, 1 in 8 at one chunk, 1 in 64 at 8 chunks, 1 in 512 at 64 chunks, 1 in 8,192 at 1,024 chunks.

**Density.** Summed over the classes, ordinary ground holds about 0.133 sprites per chunk, one in about 7.5 chunks, and nearly all of them homebodies (class 3 alone is one per 8 chunks). The habitat multipliers of §3.4 raise that to about one per 4 chunks in faint and soft nebulas (hardness 5 and 6) and about one per 2 chunks in bright nebulas and cores (7 and 8).

What a player sees (non-normative, on ordinary ground, with ONOSENDAI's view of 19 cells a side at `2^e` gibsons per cell, counting every sprite in view before §10's level of detail): at the closest zoom, a view about 19 gibsons wide holds a homebody about one time in 38; at zoom 1, about one time in 4 or 5; at zoom 2, a view about 76 gibsons wide, about two sprites; a view spanning a height-12 region holds about four class-7 sprites, and a class 8 about one time in four. A legend's range covers one point in 2,097,152, so most players never see one, and nobody sees one twice by chance.

### 3.7 Why "half as common" is measured at a point (non-normative)

Round 7 of the design page says regions of height `n` are half as common as those of height `n - 1`. Along one axis that is true; in three dimensions there are **eight** times fewer, because the region is twice as wide on every axis. So the ruling "each class about half as common as the one below" can be read two ways, and they give opposite worlds:

- **Half as many sprites in existence, by count.** Then the odds per region must rise fourfold per class (`8 / 2`), and a legend's region holds `4^12`, about 16.8 million, times the odds of a homebody's cube. Because a legend's range is `2^36` times the volume, any point would lie in the range of millions of times more legends than homebodies. Legends would be the sprites you meet most, which is the opposite of the design page's "a legend: rarely seen twice". With odds capped at one per region, it also leaves the ground almost empty: about one sprite per 16,000 chunks.
- **Half as often met, at any point.** Then the odds per region halve per class, `2^-n`, and the sprites whose range covers any given point halve per class. This reproduces the design page's share table exactly, makes legends rare to meet, and at the draft's base odds kept eight homebodies in every chunk. Ruling 13 then divided every class's odds by 64 (`ODDS_SHIFT`), which keeps the halving per class and leaves about one sprite per 7.5 chunks (§3.6).

This DECK takes the second reading, as arkinox ruled on 2026-12-16 (ruling 10).

---

## 4. The sprite id and bookmarks (normative)

A sprite's **id** is its class and its home region's base coordinate, which carries its plane:

- As bytes, `id_bytes = byte(n) || coord_bytes`, 33 bytes, with `coord_bytes` exactly as in §3.2. The step digest of §5.3 hashes these bytes.
- As text, `<base>:<n>`: the 64 lowercase hex characters of the base coordinate (`CYBERSPACE_V2.md` §2.5), a colon, and the class in decimal under `CYBERSPACE_V2.md` §10 (no sign, no leading zeros). For example `0000000000000000000000000000000000000000000000000000000000200000:3` is the class-3 resident of the cube whose base is `(64, 0, 0)` in dataspace (§11).

A text id is **valid** when `n` is from 3 to 15 and the base's low `n` bits are zero on every axis. It **names a sprite** when it is valid and the region's roll passes (§3.3). A valid id that names no sprite names an empty region, and a reader says so rather than drawing anything. Because existence never depends on time, an id that names a sprite names it forever: a bookmark never goes stale.

**SAVED (non-normative).** A bookmark stores the text id and nothing else. From it any client computes the sprite's look, where it is now, how far away it is and which way its home is heading this season (§5.2), and can take the player there. A bookmark can be shared as `https://www.onosendai.tech/C/<base>?sprite=<n>`: the path opens the base coordinate in any reader (`CYBERSPACE_V2.md` §2.6, An https fallback), and the query is ONOSENDAI's own switch that turns the view onto the sprite. A plain `cyberspace:<base>` link opens the place but cannot carry the class, because §2.6 defines no parameter and a reader MUST ignore one; carrying the class in a cyberspace link would be a change to §2.6 (§13).

---

## 5. Movement (normative)

### 5.1 Sprite units

A sprite's positions are integers in **sprite units**, `2^-FRAC` of a gibson, measured on each axis from its region's base. A class-`n` region spans `[0, 2^(n + 16))` sprite units on each axis. The region's centre is `C = 2^(n + 15)`, and a quarter of its side is `Q = 2^(n + 14)`.

Every value that decides a position is an integer below `2^53`, as in DECK-0008 §5.1, so a JavaScript reader computes it exactly with plain numbers; a port uses 64-bit integers. `fdiv(a, b)` is `a / b` rounded toward minus infinity (DECK-0008 §5.1). A reader MUST NOT replace the integer steps below with floating point: one difference of one unit moves a target, and two readers then disagree on a sighting.

### 5.2 Home and seasons

A sprite's **home** at block height `h` is, on each axis `a` (0, 1, 2 for X, Y, Z):

```
q[a]      = ((h mod SEASON) * freq[a] + phase[a]) mod SEASON
A[a]      = fdiv(Q * (amp[a] + 1), 256)
home[a]   = C + fdiv(A[a] * fsin(q[a]), 16384)
```

where `fsin(q)` is the sine of `q / 2016` of a turn, times 16,384, from DECK-0008's sine table with a straight line between whole degrees:

```
num = q * 360
d   = floor(num / 2016),  r = num mod 2016
fsin(q) = isin(d) + fdiv((isin(d + 1) - isin(d)) * r, 2016)
```

`isin` is DECK-0008 §5.1's, on whole degrees. The table is the language's and is never computed.

**What this gives.** The home moves along a closed three-dimensional Lissajous loop around the region's centre and returns to its start at every multiple of 2,016 blocks: one lap per difficulty period, aligned to Bitcoin's retarget windows, about two weeks. With all three frequencies 1 the loop is an ellipse; a frequency of 2 on Y or Z folds it into a figure of eight. The amplitude is at most `Q` on each axis, so the home stays inside the middle half of the region. A herd's homes shift visibly over days and come back each fortnight: the seasons of the design page.

### 5.3 The step: each block's target

For each block `h` at or below the clock height, a sprite has one **step digest**:

```
S = SHA256(STEP_DOMAIN || id_bytes || block_hash)
```

`block_hash` is the 32 bytes of block `h`'s hash in its displayed order, the order block explorers show and the order in which DECK-0008 §4.3 and §6.3 read it. From `S` the sprite draws `CANDIDATES = 3` vectors. Candidate `i`, for `i` from 0 to 2, on axis `a`:

```
u    = the unsigned 16-bit big-endian integer of S[6i + 2a] and S[6i + 2a + 1]
v[a] = fdiv((u - 32768) * Q * reach_q, 32768 * 256)
t[a] = home(h)[a] + v[a]
```

`v[a]` lies in `[-Q, Q)`, and `home(h)[a]` in `[C - Q, C + Q]`, so every candidate lies inside the region, `[0, 2^(n + 16))`, on every axis. No target is ever clamped, and no sprite piles up against a wall.

**Grazing.** For each candidate, let `g` be the gibson it stands in, `base[a] + floor(t[a] / 2^16)`, and `K_i` the terrain `K` of `g` in the sprite's plane. The candidate's score is `| |K_i - 8| - pref |`. The sprite's **target** `T(h)` is the candidate with the lowest score, the lowest `i` among equal scores. So each block a sprite drifts toward ground of its preferred hardness: a nebula flock, whose `pref` is within one of its nebula's hardness, keeps to its nebula, and a drifter keeps to ordinary ground. For class 3 the whole region is one cube of 8 with one `K`, so the scores tie and candidate 0 is always the target.

**Its position at block `h`** is `T(h)`. That is the place block `h` sends it, and the place it stands when its glide toward block `h` ends (§5.5).

### 5.4 Sprite time

Glides are timed by header times, read through the median time past, which never decreases. A reader at wall time `t`, in integer milliseconds, uses **sprite time** `s = t - 1000 × LAG`. Then:

1. `k` is the highest height at or below the clock height with `1000 × MTP(k) ≤ s`.
2. `k_lo` is the lowest height with `MTP(k_lo) = MTP(k)`. Almost always `k_lo = k`.
3. The sprite is gliding from `A = T(k_lo - 1)` to `B = T(k)`, over sprite time from `MTP(k)` to `MTP(k + 1)` seconds.

Because `k` is the highest such height, `MTP(k + 1) > MTP(k)`, so a glide never has zero length. Step 2 handles the rare heights whose median time past equals the one before: their glides would have zero length, so the glide that follows starts where the last glide of nonzero length ended, and nothing jumps. (None occurs among the blocks of the vectors.)

**Why six hours behind (non-normative).** The end of a glide, `MTP(k + 1)`, needs the header of block `k + 1`, and the 6-block clock forbids reading above the clock height. Median time past already runs about an hour behind the tip, and the clock six blocks more. A simulation of Poisson blocks (`hold_rate` in the vectors) puts the share of time in which the glide in progress ends above the clock at 46 percent for a lag of 2 hours, 5.5 percent for 3, 0.17 percent for 4, and none measurable for 5 or 6. The draft recommended four hours; arkinox chose six on 2026-12-16, which leaves a margin beyond the last lag at which a hold was measured. Nobody can see the lag: a sprite has no real-time event to be early or late against.

**When the glide's end is above the clock (normative for live drawing).** If `k` is the clock height itself, `MTP(k + 1)` cannot be read. The reader then draws the sprite resting at `A`, where the previous glide ended, until its clock rises. When it rises the sprite may be partway along the glide; a reader MAY ease it there over a moment, which is drawing only (§6). This case never arises for a time that lies well in the past, so it never touches a sighting (§8).

### 5.5 The glide

With `m0 = 1000 × MTP(k)` and `m1 = 1000 × MTP(k + 1)`:

```
f = floor((s - m0) * 65536 / (m1 - m0))          # 0 to 65,535
e = floor(f * f * (3 * 65536 - 2 * f) / 2^32)    # smoothstep, 0 to 65,535
P[a] = A[a] + fdiv((B[a] - A[a]) * e, 65536)
```

`P` is the sprite's **centre** at wall time `t`, in sprite units from its region's base. The glide eases out of `A` and into `B`, so the sprite slows at each target and never jumps. Two glides meet exactly: the glide toward `T(k)` ends at `T(k)` and the next one starts there.

### 5.6 Position in one step: the whole computation

Given a sprite id and a wall time `t` in milliseconds:

1. From the id: class `n`, base, plane. Compute `D` (§3.2) and the genome (§3.5). The habitat `K` (§3.4) is four SHA-256 calls.
2. Find `k` and `k_lo` from median times past (§5.4): a binary search over `MTP`, which never decreases, then a step or two down for `k_lo`. Each `MTP` reads 11 headers.
3. Compute `home(k_lo - 1)` and `home(k)` (§5.2): integer arithmetic.
4. Compute `T(k_lo - 1)` and `T(k)` (§5.3): one step digest each, and three `K` per target, four SHA-256 calls each, except for class 3.
5. Glide (§5.5).

The inputs are two block hashes, about a dozen headers, and the id. Nothing depends on any earlier target, so nothing is folded and nothing is replayed: the cost is the same at block 1 as at block 10 million. The **position at block `h`** is step 4 alone, `T(h)`.

---

## 6. Lights and boids: what is exact and what is look (normative where it says MUST)

**Exact, and MUST be computed as written:** whether a sprite exists, its class, region, id, side, family and genome; its home, its targets and its centre at any time; whether an action is within sight; the first sighting. These are the facts every client must agree on, and §11's vectors lock them.

**Look, which every client SHOULD draw as below so that players standing side by side see the same creature, and which no rule reads:** where each light is, how it flocks, how bright it is, its exact shade and its drawn size. Two clients that run the flock at different frame rates will place lights a little differently. That changes nothing a sighting, a first or a bookmark reads, because they read only the centre.

**The body.** A sprite's **body radius** is `rho = 2^(n - 3) × (128 + size) / 384` gibsons, from a third of a gibson for the smallest homebody to about 4,080 gibsons for the largest legend. Its lights stay within about `rho` of its centre.

**The lights.** It shows `LIGHTS[D[4] >> 5]` lights, 1 to 21. Light `j` starts at the offset `(b0, b1, b2) × rho / 128` from the centre, where `b0` to `b2` are the signed bytes `3j` to `3j + 2` of `SHA256("CYBERSPACE_SPRITE_LIGHTS_DRAFT" || id_bytes)` (bytes past 31 continue in `SHA256` of that digest), so every client starts the swarm in the same shape. From there each client runs the flock locally whenever the sprite is in view; it starts again from the same shape when the sprite comes back into view. No client keeps flock history.

**The flock.** Classic boids (Reynolds, 1987) around the moving centre, stepped at a fixed 30 steps a second of wall time. All distances are in units of `rho`, so a legend's swarm looks like a homebody's at its own scale:

| Rule | Value |
|---|---|
| Neighbours | the other lights of the same sprite within `0.6 rho` |
| Separation | steer away from neighbours within `0.25 rho`, weight 1.5 |
| Alignment | match the neighbours' mean velocity, weight 1.0 |
| Cohesion | steer toward the neighbours' mean position, weight 0.8 |
| Tether | a spring toward the centre for any light further than `0.8 rho`, 2.0 per second squared, so the swarm is always where everyone sees it |
| Centre drift | every light also moves with the centre's own velocity, from §5.5 |
| Speed limit | `rho × reach_q / 128` per second, relative to the centre |
| Damping | velocity multiplied by 0.985 each step |
| One light | a single light sits on the centre and breathes, its brightness on a 4-second cycle |

**Colour.** Blue and red sprites take the colours of the nebulas ONOSENDAI draws, at the tier of their habitat hardness, and pale sprites a cool white; `hue` picks a shade within that side. Lights are glowing points with a soft halo, never furry, never solid: the design page asks that sprites read as light and code.

---

## 7. Finding the sprites near a place (normative for what counts, non-normative for cost)

A sprite never leaves its region, so the class-`n` sprites within `r` gibsons of a point on every axis can only be residents of the regions of height `n` that meet the box `[p - r, p + r]`. For `r = 2^n`, which is the sight distance (§8.1), that is at most three regions per axis, 27 in all. A reader that wants every sprite within sight of a point checks at most `13 × 27 = 351` regions: 351 SHA-256 calls for the rolls, and four more for each region whose roll passes the largest threshold. That takes well under a millisecond, whatever the classes, the time or the age of cyberspace.

A reader drawing a wide view checks, for each class it draws (§10), the regions of that class that meet its view. The cost is the number of regions, never the number of blocks since anything happened.

---

## 8. Sightings and firsts (normative)

### 8.1 Within sight

A coordinate `(x, y, z)` in plane `p` is **within sight** of a class-`n` sprite at centre `P` when:

- `p` is the sprite's plane, and
- on every axis `a`, `| (coord[a] - base[a]) × 2^16 + 2^15 - P[a] | ≤ 2^(n + 16)`.

That is, the centre of the gibson the coordinate names lies within `2^n` gibsons of the sprite's centre on every axis: one region's width, the Chebyshev distance on which the spec's aligned boxes are built. A homebody is in sight within 8 gibsons, a chunk-ranger within 32, and a legend within 32,768. The larger the class, the further it is seen, as the design page asks: wanderers are drawn larger and seen from further out.

### 8.2 A sighting

A **sighting** of a sprite is a movement action (`kind 3333`, `CYBERSPACE_V2.md` §8) that:

1. is authentic and belongs to a chain that the reader resolves under §8.7.3, checked to the level at which the reader checks any chain; and
2. has a `C` that is within sight (§8.1) of the sprite's centre at the action's own time, `t = 1000 × created_at` (§5.4 to §5.6).

Any action that carries a `C` counts: a spawn, a hop, a sidestep, or a hyperspace action. The proof of a sighting is that one event: anyone who fetches it, and the headers, can check it, and nothing new is published. The **block of a sighting**, for display, is the `k` of §5.4 at that time.

A sighting is checked at the instant of an action, never over the time an avatar stood still afterwards. Whether an avatar was still standing there later depends on whether a later action exists, which a reader cannot prove from the events it happens to hold. A player who parks to watch a sprite and wants it counted makes any action while it is in sight.

### 8.3 Firsts

The **first** sighting of a sprite is its sighting with the smallest `created_at`; among sightings with the same `created_at`, the one whose event id is lowest, compared as lowercase hex. Its author is **first sighted by**. Nobody posts a claim.

**Deriving it.** A reader asks relays for movement actions whose sector tags (`CYBERSPACE_V2.md` §10) cover the sprite's **territory**: its region widened by the sight distance, `2^n` gibsons, on every side, which is a box `3 × 2^n` gibsons wide. A sector is `2^30` gibsons, so for every class of this DECK the territory meets at most two sectors per axis, eight sector queries at most. It then keeps the actions whose `C` lies inside the territory and in the sprite's plane, sorts them by `created_at` and then by id, and tests them in that order. The first that is a sighting is the first. A legend's territory can hold many actions; a reader MAY cache the answer or take it from an index, and anyone can recheck an index's answer from the events it names.

**A first only moves earlier.** A reader that later learns of an earlier sighting, from another relay, takes it. Nothing a later action does can take a first away.

**Firsts may predate sprites.** Sprites have been where this DECK says since block 1. An action published before any client drew a sprite is a sighting if it stood within sight, so some firsts will go to people who never saw what they found. That is geology: the ground was there before anyone looked.

### 8.4 Species and the codex (non-normative)

The codex lists sprites by kind: class, family, side and number of lights. "You have seen one of this kind" is your own sightings, derived from your own chain. "First in the world to see one of this kind" would need the earliest sighting of every sprite of that kind anywhere, which no reader can enumerate. This DECK therefore defines firsts for individual sprites only (§13).

---

## 9. Terrain, nebulas and walls (normative where it refers to rules above)

Sprites read the ground in four places, each already defined:

| Where | What it reads | Effect |
|---|---|---|
| Odds (§3.4) | habitat hardness at the region's centre | twice and four times as many sprites in nebulas and cores |
| Side (§3.4) | habitat `K`'s side of 8 | blue in low-`K` nebulas, red in high-`K` ones, pale elsewhere: the colours of the nebulas they live in |
| Grazing (§5.3) | `K` at each candidate target | each block the sprite picks the candidate nearest its preferred hardness, so flocks keep to their nebula and drifters avoid them |
| Walls (§3.1) | the LCA structure of the coordinates | a class-`n` sprite roams its height-`n` region and crosses walls only up to height `n` |

Sprites never change `K`, a hop's cost, a proof, the chain or any rule of the base protocol. They are read from the ground and drawn over it.

**Not in this DECK, by the ruling.** The design page's earlier rounds also proposed **trail-followers** that appear where public hops pass, and sprites that **react** to hops. Both read players' events, which are neither terrain nor block time, and two readers with different relays would disagree about them. They are left out. A **landfall swarm** circling the newest Bitcoin landfall reads only block data, and **wall dwellers** gathering on high walls read only coordinates, so both could be added later without breaking the ruling, each as its own revision (ruling 12, §13).

---

## 10. Client rendering guidance (non-normative)

- **Cheap by construction.** A sprite is a few points with a halo, drawn additively, like the nebula puffs, into a low-resolution buffer laid over the scene. No meshes, no textures, no shadows.
- **Level of detail by class.** At a zoom where the view is `W` gibsons wide (`W ≈ 19 × 2^e` in ONOSENDAI), draw the classes whose range is at least `W / 4`, up to 15. Smaller classes are below a cell and are not drawn (or are drawn as a faint shimmer, which is look only). That keeps at most about `6^3 = 216` regions per drawn class to check, and puts the natural class of each zoom on screen: homebodies close in, far rangers as streaks when zoomed out.
- **Far away, one glow.** A sprite whose body covers less than a few pixels is one point; its lights and its flock are not run. Only sprites near the camera run boids.
- **Phone budget.** At most about 48 sprites and 256 lights drawn at once on a phone, nearest and largest first. Compute rolls and targets in a worker, once per block and per region set, and cache `T(h)` per sprite: a target never changes once its block is settled.
- **Per frame**, only the glide (a few integer operations per sprite) and the boids of near sprites run. Targets change once per block.
- **Reduced motion.** With `prefers-reduced-motion`, draw each sprite's centre once a second with no flock.
- **No HUD text.** A sprite is found by seeing it. Tapping one shows its codex card and the bookmark star; nothing tells the player where to look.

---

## 11. Test vectors

`decks/sprites-vectors.json` is written by `decks/sprites-reference.py` (Python 3, no dependencies) from the real Bitcoin blocks 970,400 to 970,619 whose hashes and header times are embedded in `decks/seeds-vectors.json`. From the repository root, run it as `python3 -I decks/sprites-reference.py decks/seeds-vectors.json > decks/sprites-vectors.json`. Like every vector file of the spec, it is not normative: where it disagrees with this text, the text is right and the file is a bug.

| Section | What it holds |
|---|---|
| `constants` | every constant of §2, `ODDS_SHIFT` among them |
| `expected` | the class table of §3.6 |
| `hold_rate` | the share of time a live reader must rest a sprite, for lags of 2, 3, 4, 5 and 6 hours (§5.4) |
| `mtp_ties` | heights whose median time past equals the one before, in the embedded range: none |
| `no_resident` | a region whose roll fails before `K` is needed |
| `scan` | for each class of `sprites`, how many regions the walk checked before its first resident |
| `sprites` | one resident each of classes 3, 4, 5, 8, 10 and 15, all in dataspace, each the first found walking the `z = 0` slab, x first (64 regions a row), then y: its digest, roll, threshold, habitat, genome (with `lineage`, byte 24); its home, step digest, three candidates with their `K` and scores, the chosen candidate and `T(h)` for blocks 970,500 to 970,503; its centre at four wall times for a reader at clock 970,600, one of them in the next glide; and three sighting checks |
| `hold_example` | a reader whose clock is too low for the glide in progress |

Single values for a quick check:

- **Class 3, id `000000000000000000000000000000000000000000000000000000000804d800:3`**, the cube of 8 at base `(312, 24, 0)` in dataspace, the first class-3 resident of the walk, after 232 regions. `D = 0016276f6bd646826985b02cd046db77aaae389bdae1098708ee0fc96fc9f518`. `roll = 1451887`, under the threshold `8388608` (`2^23`, habitat multiplier 1). Habitat `K` 8, hardness 0, side pale, family drifter, `lineage` 8, 3 lights, `reach_q` 235, `pref` 0, `amp` `[105, 133, 176]`, `phase` `[1392, 2011, 394]`, `freq` `[1, 1, 2]`.
  - At block 970,500 (hash `00000000000000000001190ed1dcc169460315b60f7271ffc8d85dd41b63f363`): home `[291015, 303734, 258189]`, step digest `b9cadac92d72d78d8f4eb413b0243da7d4a9147ad411d3d9c08fea47e2bf8248`, candidate 0's vector `[54321, 85338, -77602]`, `T(970500) = [345336, 389072, 180587]`, that is gibson `(317, 29, 2)` plus `(17656, 61392, 49515) / 65536`.
  - At wall time `1791502849000` ms: `MTP(970520) = 1791481249` is the last at or below sprite time, so `k = 970520`, `f = 0`, and the centre is `T(970519) = [259166, 280121, 276683]`.
  - At `1791502986000` ms: `f = 13360`, `e = 7060`, centre `[264236, 283084, 283988]`.
  - At `1791504349000` ms: `k = 970521`, `f = 41517`, `e = 45579`, centre `[309253, 251662, 352903]`. The glide toward 970,520 ended at `T(970520) = [306235, 307627, 344498]`, and the glide toward 970,521 starts there.
  - Sightings at `created_at` `1791502986`: an action at `(316, 28, 4)` in dataspace is within sight (deltas `[30676, 11828, 10924]` sprite units, each at most `2^19`); `(325, 28, 4)` is not (`620500 > 524288` on X); `(316, 28, 4)` in ideaspace is not (another plane).
- **No resident:** the class-3 cube at base `(0, 0, 0)` in dataspace has `roll = 3412989260`, above `2^25`, the largest threshold at class 3, so no `K` is computed.
- **Grazing, class 8,** id `…061b6c000000:8`, base `(12032, 12032, 0)`: `roll = 2397 < 262144`, habitat `K` 4, `pref` 4. At block 970,501 its candidates stand on `K` 7, 7 and 4, scoring 3, 3 and 0, so it takes candidate 2: `T(970501) = [4791632, 8405053, 8168830]`.
- **A legend, class 15,** id `…020900929b00000000000000:15`, base `(1835008, 753664000, 0)`: `roll = 168 < 2048`, habitat `K` 5, 1 light. Finding it along the slab took 1,472,057 regions.
- **A hold:** a reader at clock 970,560, at sprite time 5 seconds past `MTP(970560)`, rests the class-3 sprite at `T(970559) = [300129, 303976, 174531]`.

---

## 12. Security and fairness considerations

- **Nobody can make, move or remove a sprite.** Everything is a hash of a place or of a Bitcoin block. A miner could grind a block hash to steer one block's targets, at the cost of discarding valid blocks (DECK-0001 §9.4 makes the same argument for landfalls); the result is one glide of one region's sprite, which buys nothing.
- **Knowing the future.** A target is known once its block is mined, about six hours of sprite time before the sprite gets there. A player can therefore know where a sprite will be and go there. That is reading the weather, and it is allowed: a sighting still costs real movement.
- **Firsts read `created_at` (non-normative).** `decks/README.md` asks a game-mechanic DECK never to let `created_at` decide a game verdict. This DECK is not a game: a first is a codex record, and no rule, cost or ranking of play reads it. A game that wanted to rank players by sprite firsts would need a Bitcoin-anchored time instead, and would define it itself (§13).
- **Backdating a first.** `created_at` is whatever the signer writes. A newcomer could build a chain with old `created_at` values and stand where a sprite was, since past positions are exactly computable. The owner ruled on 2026-12-14 that backdating is not a concern for firsts: the whole chain must validate and its work is real, so faking is an ordeal for little gain. Sprites add nothing to that argument except that the target is known exactly.
- **Relays.** Firsts depend on which actions a reader can fetch. A first can only move earlier as more are found (§8.3); two readers with different relays may show different firsts until they see the same events.
- **Compute.** Finding sprites costs at most 351 rolls per point (§7); a position costs two step digests and a dozen headers (§5.6). Nothing grows with time.
- **Reorganizations.** Targets read blocks at or below the clock height, and glides headers at or below it, so a reorganization of 6 blocks or fewer changes nothing. A deeper one can change targets and glides, which the spec treats as out of scope (DECK-0008 §12).
- **Privacy.** Sprites carry none. A sighting reveals nothing that the action did not already reveal; deriving a first reads only public chains.

---

## 13. Open questions (non-normative)

1. **The name.** Ruled 2026-12-19 (arkinox): **sprites**.
2. **DECK or client-only.** Answered by this DECK: firsts and bookmarks are only meaningful if every client computes the same positions.
3. **New families.** Ruled for later (arkinox, 2026-12-17). Landfall swarms (block data only) and wall dwellers (coordinates only) fit the ruling; each will be its own revision with its own domain strings, and touches no resident defined here. Subdividing the three habitat families, for example into twenty kinds of drifter, reads `lineage` (§3.5) and moves no sprite.
4. **Reactions to hops.** Left out by the ruling (§9). If ever wanted, only as look: never part of the centre, a sighting or a first.
5. **Seasonal visitors.** Round 6 mentioned rare sprites that appear for one difficulty period. They would need a roll that reads the period's first block, which the ruling allows (block time), but they would not be permanent and could not be bookmarked for long.
6. **Firsts by kind.** World firsts per codex kind are not derivable (§8.4). A per-kind first could be defined over a bounded area (for example, the first of a kind within a landfall's neighbourhood), or left personal.
7. **A class in a cyberspace link.** `cyberspace:` links can carry no parameter (`CYBERSPACE_V2.md` §2.6). Sharing a sprite as a link that every reader understands needs a parameter defined there, so that readers that ignore it still open the place.
8. **The dials.** The odds `2^-(n + ODDS_SHIFT)`, `HABITAT`, `LIGHTS`, the reach range, `CANDIDATES`, `LAG` and the sight distance are tunable. A change to any of them after ratification is a new revision with new domain strings, because it moves every sprite.
9. **Ranked firsts.** If a game ever ranks players by sprite firsts, it needs a Bitcoin-anchored time for a sighting rather than `created_at` (§12).

---

## 14. Choices made in drafting (non-normative)

The rulings left these open. Rows 1, 4, 6 and 18 are now ruled (rulings 10 to 13). Every other row was decided by Claude while drafting, as recommended, and is the owner's to change.

| # | Choice | Options | Recommendation |
|---|---|---|---|
| 1 | What "half as common" counts (§3.7) | A. sprites in existence (odds rise fourfold per class); B. sprites whose range covers a point (odds `2^-n`) | **Ruled 2026-12-16: half as often met**, odds `2^-n` per region (B in this table), shifted to `2^-(n + 6)` by ruling 13 |
| 2 | What "1 cube" means | A. one gibson; B. the cube of 8 (DECK-0009) | **B**: the design page's table halves twice from 1 cube to 1 chunk, which is 8 gibsons to 32; ladder h3 to h15, 13 classes |
| 3 | Residents per region | A. at most one per class; B. several slots | **A**: a sprite's id is then its class and region, as the design page's bookmark says |
| 4 | Overall density | odds `2^-n` per region (8 homebodies a chunk, a legend in 1 region of 32,768), or a higher or lower base | **Ruled 2026-12-19: `2^-(n + 6)`**, about 1 sprite per 8 chunks on ordinary ground, owner: "then they feel more special" (the draft recommended `2^-n`) |
| 5 | Habitat effect | multipliers by hardness (1, 2, 4) at the region's centre, or none | **multipliers**, so nebulas hold flocks and cores their own sprites |
| 6 | Glide timing | MTP knots with a lag, or raw header times, or a fixed 600-second schedule | **Ruled 2026-12-16: MTP with `LAG` = 6 hours** (the draft recommended 4): never runs backwards, reads nothing above the clock, no measurable holds |
| 7 | Equal median times past | start the next glide where the last nonzero glide ended (`k_lo`), or allow a jump | **`k_lo`**, so the ruling "never a jump" holds exactly |
| 8 | Home path | a Lissajous loop, frequencies 1 or 2, amplitude up to a quarter of the region, aligned to retarget windows | **as written**: closed, smooth, one lap per period |
| 9 | Keeping targets inside the region | clamp at the walls, or build home and reach so a target cannot leave | **build it in** (home within the middle half, reach under a quarter): no clamps, no pile-ups on walls |
| 10 | Grazing toward hardness | best of 3 candidate vectors by `K` at the target, or plain vectors | **best of 3**: flocks keep to their nebulas at the cost of 12 hashes per target |
| 11 | Precision and easing | `2^-16` gibson units and integer smoothstep | **as written**, everything below `2^53` |
| 12 | Within sight | Chebyshev, `2^n` gibsons (one region width), same plane; or Euclidean; or LCA-based | **Chebyshev `2^n`**: integer, cube-shaped like every spec box, larger sprites seen further |
| 13 | What a sighting is | the instant of a chain action, or every moment until the next action | **the instant**: one event is the proof, nothing rests on missing events |
| 14 | Ordering firsts | `created_at`, then lowest event id | **as written**, matching the ruled "earliest arrival" for landfalls |
| 15 | Draft domain strings | `_DRAFT` names until ratified, as DECK-0008 §9 | **`_DRAFT`** |
| 16 | Lights and flock | the `LIGHTS` table, the boid table of §6, a fixed 30 Hz step, a hashed start shape | **as written**, all look |
| 17 | Sharing a bookmark | the https `/C/` form with ONOSENDAI's `?sprite=` switch, or a change to §2.6 | **https form now**; §2.6 parameter only if other readers want sprites |
| 18 | Families | named from habitat hardness only, no genome trait | **Ruled 2026-12-17: habitat only**, with byte 24 reserved as `lineage` for later subdivision; wall dwellers and landfall swarms later, as their own revisions |

---

## 15. Implementations (non-normative)

- `decks/sprites-reference.py`: the reference arithmetic for residents, homes, targets, glides and sightings, and the generator of `decks/sprites-vectors.json` (§11).
- No client draws sprites yet. ONOSENDAI's codex lists them once this DECK is ruled.
