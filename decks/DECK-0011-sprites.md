# DECK-0011: Sprites

DECK: 0011
Title: Sprites
Status: Draft
Mandatory: no
Created: 2026-12-17
Last updated: 2026-12-25
Requires: `CYBERSPACE_V2.md` §2.2 and §2.3 (coordinates), §4.4 and §4.5 (LCA height, aligned regions), §5.2 (terrain `K`), §8 (the movement chain, for sightings), §10 (sector tags, for finding sightings); DECK-0001 §2.5 (header times only from verified headers); DECK-0008 §4.1 (the clock), §4.2 (median time past) and §5.1 (fixed-point arithmetic and the sine table); DECK-0009 §2.2 and Terms (chunks, the cube of 8, hardness).

---

## Abstract

**Sprites** are the wildlife of cyberspace. They are geology: every sprite follows from the coordinates, terrain `K` and Bitcoin block headers, and from nothing else. A sprite has no author, no key and no event. Nobody plants one, nobody runs one and nobody can remove one. Every client that looks at a place computes the same sprites there, and they all agree, exactly as they agree on terrain. This DECK defines no event kind.

There are two populations. Most sprites are **travellers**. A traveller has a home and rides a **current**: a movement that everyone on it shares, the way birds share a wind. There are 48 currents, eight for each of six classes, 10 to 15, and the classes are equal in number. A class-10 traveller ranges over 32 chunks at about half a gibson a second, and a class-15 one over 1,024 chunks at about 18. Any of them can pass through any place, and then it is gone. The rest are **residents**: a few small lights of class 3 and 4 that stay in one cube or two, mostly in nebulas. Class says how far and how fast a sprite goes, never how rare it is.

Each settled Bitcoin block sends every current, and every resident, toward a new **target**, drawn from that block's hash around a home that drifts along a closed path, one lap per 2,016 blocks. Between targets a sprite glides, timed by block header times, so it never jumps. Sprite time runs six hours behind the wall clock. A sprite's position at any block, or at any moment, is computed in one step from at most two block hashes and a few headers, with no history replayed.

A traveller's home may be 512 chunks away, and finding the ones near you is still cheap, because everyone on a current has moved by the same amount: a reader takes that one movement off its own place and looks at the few homes there (§7.2).

A sprite is one thing even when it is a swarm: its genome says how many lights it shows, and the lights flock around its centre with boids. The centre is exact and shared. The flocking is look, not fact.

A **sighting** is a chain action that stood within sight of a sprite at the action's own time. Anyone can check one from public data. The **first** sighting of a sprite is derived from the chains that already exist: the earliest sighting wins, and nobody posts a claim.

**The revision of 2026-12-25** adds seasonal visitors, the landfall swarm, wall dwellers and trail followers, kinds within each family, and reactions that each player draws for themselves (rulings 17 to 20). Only trail followers and reactions read players' events, and both are local detail: no fact of this DECK reads them.

**This revision (2026-12-21)** replaces the ladder of thirteen classes, each half as often met as the one below, with travellers and residents (rulings 14 to 16). The DECK is still a draft. Nearly every sprite of the earlier drafts is gone (§4.3).

The name is **sprites** (ruled by arkinox, 2026-12-19). No hash, tag or field depends on it except the draft domain strings, which change anyway when the construction is ratified (§2, §13).

**Defined here:**

| Thing | Value |
|---|---|
| A resident | the sprite of an aligned region of height 3 or 4 whose roll is under its odds, which never leaves it (§3.2, §3.3) |
| A traveller | the sprite of one current and one home cell of 4 chunks a side, whose roll is under its odds (§3.8) |
| A current | one of 48 shared movements: a class from 10 to 15 and a lane from 0 to 7 (§3.8, §5.7) |
| Class | the height `n` of the range: a sprite keeps inside a box `2^n` gibsons on a side (§3.1) |
| Id | a resident's `<base>:<n>`, a traveller's `<base>:<n>.<lane>`: where its home is, never where it is now (§4) |
| Odds | residents `2^-(n + 17)` per region, travellers `2^-12` per home cell and current, each times a habitat multiplier from terrain hardness (§3.3, §3.4, §3.8) |
| Genome | the bytes of its digest (§3.5, §3.8) |
| A resident's position | a smoothstep glide between two targets of its own, timed by median time past, six hours behind the wall clock (§5.2 to §5.6) |
| A traveller's position | its home point plus its current's offset, which glides the same way on a steadier clock (§5.7 to §5.9) |
| Within sight | the same plane, and on every axis within `2^n` gibsons of a resident's centre or 192 of a traveller's (§8.1) |
| A first | the earliest chain action within sight, by `created_at`, then by event id (§8.3) |
| Vectors | `decks/sprites-vectors.json`, written by `decks/sprites-reference.py`; the encounter figures are measured by `decks/sprites-encounters.py` (§11) |

---

## The owner's rulings this DECK writes down

Each of these holds everywhere in this DECK. The rounds named in rulings 1 to 8 are those of the living cyberspace design page of 2026-12-14. Where the rulings leave something open, the choice made in drafting is listed in §14, and each is the owner's to change.

1. Sprites come from terrain plus Bitcoin block time **only**. They are geology: no author, no key, no event (taxonomy, round 3).
2. They use the 6-block clock that seeds use (round 4).
3. One spawn is one sprite. Its lights flock with boids around a centre that everyone computes the same way (round 6).
4. Range classes by doubling, from 1 cube up to 1,024 chunks (round 5). **Changed by rulings 14 to 16:** the ladder's ends stay, classes 5 to 9 are not used, no class is rarer than another by rule, and a traveller's home is a cell of one size whatever its class.
5. Movement: each block sets a target, home plus a vector. Between targets the sprite glides, timed by block header times. It never teleports (round 4). For travellers the vector is their current's, shared by everyone on it (ruling 16).
6. Homes drift along a closed-form path, one lap per 2,016-block period (round 4). For travellers the drift is their current's.
7. Position at any block or time is computable in one step, with no fold and no replay of history (round 4).
8. Sprites are permanent and can be bookmarked, so a sprite has a stable id (round 6). Bookmarking is WATCH (arkinox, 2026-12-19: "WATCH sounds good. proceed").
9. Firsts are derived from chains: the earliest proven chain point within sight of the sprite's computed position. There is no claim event (codex ruling, 2026-12-14).
10. **Withdrawn by ruling 14.** "Each class about half as common" meant half as often **met**: the odds per region halve per class, `2^-n` as first drafted and `2^-(n + 6)` since ruling 13, so the sprites whose range covered any point halved per class (arkinox, 2026-12-16; §3.7).
11. Sprite time runs **six hours** behind the wall clock, `LAG` = 21,600 seconds (arkinox, 2026-12-16; §5.4).
12. Families come from **habitat only**: drifters, nebula flocks and core sprites. It holds for residents and travellers alike, by the hardness at home. Genome byte 24 is reserved as `lineage`, so that a later revision can subdivide a family without moving any sprite. Landfall swarms and wall dwellers come later, each as its own revision with its own domain strings (arkinox, 2026-12-17; §3.5, §13).
13. **Replaced by ruling 16.** Sprites are **rare**: the base odds were `2^-(n + 6)` per region, 64 times below the draft's `2^-n`, for every class alike, so ordinary ground held about one sprite per 7.5 chunks (arkinox, 2026-12-19: "1 sprite per chunk seems like too many even. i was thinking 1 sprite per, idk, 8 chunks. then they feel more special").
14. **Class and rarity do not go together** (arkinox, 2026-12-21): "almost every one ive seen is a class 3 or 4 ... i dont think the rarity and the class should correlate. i want an equal distribution of higher class sprites. in fact, if all sprites were long range travelers, that itself would make them seem more rare and fleeting than even adjusting their overall rarity ... id rather see more that are traveling around a chunk and between chunks and long distances, not essentially stationary ones" (§3.1, §3.6, §3.8).
15. **Mostly travellers, and a few that stay** (arkinox, 2026-12-21, choosing between options): "Yes, a few: mostly travellers, plus a few small ones that stay in one place." (§3.3, §3.4).
16. **Currents, met "now and then"** (arkinox, 2026-12-21). Of three designs he chose shared currents, and of three settings described by what a player meets (often, now and then, rare) the middle one, "now and then": standing still about one on a phone's screen every 20 minutes, walking every 7 (§3.6). It takes the place of ruling 13 and of his ruling of 2026-12-20, which was held and never reached this DECK: "32x rarer. i dont think you should have one in view at all times. they need to feel more rare".
17. **Every remaining sprite idea, and kinds to find** (arkinox, 2026-12-25): "let's finish shipping all of the remaining sprite ideas." and "and having different kinds to find". Seasonal visitors (§3.9), the landfall swarm (§3.10), wall dwellers (§3.11), trail followers (§3.12) and kinds within families (§3.13). The landfall swarm and wall dwellers were promised their own revisions by ruling 12; this is it.
18. **Reactions are local** (arkinox, 2026-12-25): "i think the ideas of being able to interact with sprites will really make them more interesting", and "reactions are unique to the people who observe them, not a global state". Every reaction is drawn on top of the agreed path; the card, WATCH, sightings and firsts read the agreed path (§6.1).
19. **Feeding** (arkinox, 2026-12-25, choosing the recommended option): fed when the player's own hops land within 32 gibsons in 3 of 6 consecutive blocks; it follows for 12 blocks after the last feeding hop; at most 3 followers, the last to join winning; drawn for the feeder and for anyone holding the feeder's hops (§6.1).
20. **Temperament and herding** (arkinox, 2026-12-25, choosing the recommended option): genome byte 18 splits sprites into thirds, shy, curious and ignoring; herding pushes up to 3 chunks and lets go over about 5 minutes; fast travellers fall into formation with a player flying alongside, and the landfall swarm does not react (§6.1).

---

## Terms

- **Gibson:** one step along an axis (`CYBERSPACE_V2.md` §2.1).
- **Cube:** in this DECK, the **cube of 8** of DECK-0009: an aligned region of height 3, 8 gibsons on a side, the cell whose terrain `K` a hop into it pays. "1 cube" in the range ladder means this cube.
- **Chunk:** an aligned region of height 5, 32 gibsons on a side (DECK-0009 §2.2). A chunk holds 64 cubes.
- **Region of height `n`:** an aligned cube `2^n` gibsons on a side in one plane, whose base is a multiple of `2^n` on each axis (`CYBERSPACE_V2.md` §4.5). It is the region a movement whose LCA height is at most `n` on every axis stays inside (§4.4).
- **Class:** the height `n` of a sprite's range: 3 or 4 for a resident, 10 to 15 for a traveller.
- **Resident:** the sprite of a region of height 3 or 4, if the region has one. It never leaves its region.
- **Traveller:** a sprite that rides a current.
- **Current:** one of the 48 shared movements, named by a class `n` from 10 to 15 and a **lane** `j` from 0 to 7. The same currents run in both planes.
- **Home cell:** an aligned region of height 7, 128 gibsons or 4 chunks on a side, that rolls once for each current.
- **Offset:** `O`, how far a current has carried everyone on it from home at a moment (§5.7).
- **Beat:** the steady clock's time of a height, the mean of 13 medians (§5.8).
- **Hardness:** `|K - 8|`, from 0 to 8 (DECK-0009, Terms). ONOSENDAI draws its nebulas where hardness is 5 or more: blue where `K` is low, red where it is high.
- **Clock height:** the height of the reader's best chain tip minus 6 (DECK-0008 §4.1). A reader reads no block hash and no header above it.
- **MTP(h):** the median time past of block `h`, the median of the header times of blocks `h - 10` to `h` (BIP-113, as DECK-0008 §4.2 uses it). It never decreases with height.
- **Sprite unit:** `2^-16` of a gibson. Positions inside a region are integers in sprite units, measured from the region's base, or a traveller's home cell's (§5.1).
- **Target:** `T(h)`, where block `h` sends a resident (§5.3).
- **Sprite time:** the wall clock minus `LAG` (§5.4). Every glide is timed in sprite time.
- **Sighting:** a chain action within sight of a sprite at the action's `created_at` (§8.2).
- **First:** the earliest sighting of a sprite (§8.3).

---

## 1. Purpose and principle (non-normative)

The design talk of 2026-12-14 drew one line for making cyberspace more engaging: **the protocol can have geology, but no authors.** Geology is anything that follows from the coordinates themselves: deterministic, the same for everyone, computable by anyone and owned by no one. Terrain `K`, the rare bands and the Bitcoin landfalls are geology already. Content from a privileged key, events a server runs and quests someone has to host are on the other side of the line.

Sprites are the one kind of life that sits wholly on the geology side. They read coordinates, terrain and Bitcoin headers, and nothing a person chose. That is why they need no event, no key and no server, why they cost nothing to store, and why every client agrees on them without talking to any other. It is also what they give up: a sprite cannot be written, owned, tamed or bred. Feeding and herding (§6.1) are drawn by each player for themselves on top of the agreed path, and move nothing anyone else must agree on. Trail followers (§3.12) read where people travel, so they are the one population that is local detail rather than geology. Life that people write is **animals** (SEEDO plus THERMO, DECK-0012); life that people run is **agents**; independent AIs are **Oni**.

The goal is the one from the talk, something interesting on the horizon, kept rare enough that each sighting feels special (ruling 16). Now and then something crosses your view: a slow drifter you can walk beside, or a streak that is gone in seconds. A few small lights stay where they are, most of them in the bright hearts of nebulas, for those who come back to them.

---

## 2. Constants (normative)

| Name | Value | Meaning |
|---|---|---|
| `RESIDENT_DOMAIN` | ASCII `CYBERSPACE_SPRITE_RESIDENT_DRAFT` | hash domain of a region's roll and genome (§3.2) |
| `STEP_DOMAIN` | ASCII `CYBERSPACE_SPRITE_STEP_DRAFT` | hash domain of a block's vector for a resident (§5.3) |
| `TRAVELLER_DOMAIN` | ASCII `CYBERSPACE_SPRITE_TRAVELLER_DRAFT` | hash domain of a home cell's roll and genome, for one current (§3.8) |
| `CURRENT_DOMAIN` | ASCII `CYBERSPACE_SPRITE_CURRENT_DRAFT` | hash domain of a current's season and of a block's vector for it (§5.7) |
| `CLASS_MIN`, `CLASS_MAX` | `3`, `4` | the residents' classes: 1 cube and 2 cubes (§3.1) |
| `T_CLASS_MIN`, `T_CLASS_MAX` | `10`, `15` | the travellers' classes: 32 chunks to 1,024 (§3.1) |
| `LANES` | `8` | currents per class (§3.8) |
| `HOME_BITS` | `7` | height of a traveller's home cell: 128 gibsons, 4 chunks, on a side (§3.8) |
| `FRAC` | `16` | sprite units per gibson: `2^16` (§5.1) |
| `SEASON` | `2016` | blocks per lap of a home path: one difficulty period (§5.2, §5.7) |
| `CANDIDATES` | `3` | vectors drawn per block for a resident, of which it grazes toward one (§5.3) |
| `LAG` | `21600` seconds | how far sprite time runs behind the wall clock (§5.4) |
| `BEAT` | `13` | median times past averaged by the steady clock (§5.8) |
| `ODDS_SHIFT` | `17` | a region of height `n` holds a resident with odds `2^-(n + ODDS_SHIFT)` on ordinary ground (§3.3) |
| `HABITAT` | `[1, 1, 1, 1, 1, 32, 32, 256, 256]` | residents: odds multiplier by hardness 0 to 8 (§3.4) |
| `T_ODDS_SHIFT` | `12` | a home cell holds a traveller of a given current with odds `2^-T_ODDS_SHIFT` on ordinary ground (§3.8; ruling 16) |
| `T_HABITAT` | `[1, 1, 1, 1, 1, 2, 2, 4, 4]` | travellers: odds multiplier by hardness at home (§3.8) |
| `T_SIGHT` | `192` gibsons | how far off a traveller is within sight, on every axis (§8.1) |
| `LIGHTS` | `[1, 1, 2, 3, 5, 8, 13, 21]` | number of lights by the top three bits of genome byte 4 (§3.5) |
| `VISITOR_DOMAIN` | ASCII `CYBERSPACE_SPRITE_VISITOR_DRAFT` | hash domain of a visitor's roll and genome, and of a season's kind (§3.9) |
| `V_ODDS_SHIFT` | `13` | a home cell holds a season's visitor on a given lane with odds `2^-V_ODDS_SHIFT` on ordinary ground (§3.9) |
| `SWARM_DOMAIN` | ASCII `CYBERSPACE_SPRITE_LANDFALL_DRAFT` | hash domain of the landfall swarm's genome (§3.10) |
| `SWARM_LOOK_BACK`, `SWARM_SIGHT` | `48`, `512` gibsons | how far down a reader looks for the newest landfall, and how far off the swarm is within sight (§3.10) |
| `WALL_DOMAIN` | ASCII `CYBERSPACE_SPRITE_WALL_DRAFT` | hash domain of a wall patch's roll, genome and targets (§3.11) |
| `WALL_MIN_HEIGHT`, `PATCH_BITS`, `W_ODDS_SHIFT`, `WALL_SIGHT` | `8`, `7`, `8`, `256` gibsons | the lowest wall a dweller lives on, a patch's height, one patch in `2^8` holds one, and how far off one is within sight (§3.11) |
| `TRAIL_DOMAIN` | ASCII `CYBERSPACE_SPRITE_TRAIL_LOCAL` | hash domain of a trail follower's roll, from its leg's event id: local detail (§3.12) |
| `TRAIL_LEG_BITS`, `TRAIL_CHUNK_BITS`, `TRAIL_BUSY` | `20`, `10`, `3` | the longest leg, the chunk a busy route is counted in, and how many legs make it busy (§3.12) |

**The domain strings.** They end in `_DRAFT`, as DECK-0008 §9 does for a construction that is not ratified, so that nothing built on this DECK can be mistaken for the final form. Ratifying it gives them `_V1` names and new golden vectors. After that, any change to a constant, a byte position or a formula of this DECK MUST come with new domain strings, as `CYBERSPACE_V2.md` §5.2 requires of terrain.

**Visitors, the swarm and wall dwellers (2026-12-25)** are new populations with strings of their own, so they touch no resident's or traveller's dice. The trail followers' string ends in `_LOCAL`, not `_DRAFT`: it is local detail and never ratified as a fact everyone agrees on (§3.12).

**Why this revision keeps two and adds two.** The rule above binds from ratification, and this DECK is not ratified, so the change of 2026-12-21 does not by itself call for new names. What decides is whether a name would come to mean two things. For residents it does not: the preimages, the byte positions and every formula of their existence and movement are as they were, and only the threshold is lower. Every resident of this revision was a sprite of the earlier drafts, with the same id, genome and path. So `RESIDENT_DOMAIN` and `STEP_DOMAIN` stay, as they stayed when `ODDS_SHIFT` first came in (2026-12-19). Travellers are a new population with a new digest, a new genome layout and a new movement, so they have strings of their own (§3.5, Room to grow), and their dice are never a resident's dice.

---

## 3. Where sprites live (normative)

### 3.1 Classes and their ranges

A sprite of class `n` keeps inside a box `2^n` gibsons on a side.

| Class `n` | Who | Range | In the ladder's words |
|---|---|---|---|
| 3 | residents | 8 gibsons | 1 cube |
| 4 | residents | 16 | 2 cubes |
| 5 to 9 | nobody | | |
| 10 | travellers | 1,024 | 32 chunks |
| 11 | travellers | 2,048 | 64 chunks |
| 12 | travellers | 4,096 | 128 chunks |
| 13 | travellers | 8,192 | 256 chunks |
| 14 | travellers | 16,384 | 512 chunks |
| 15 | travellers | 32,768 | 1,024 chunks |

A **resident's** box is one aligned region of height `n`, its home region. A **traveller's** box is centred on its own home point (§5.7) and is not aligned to anything.

**Walls.** Moving one gibson from `x` to `x + 1` crosses a wall whose LCA height is `find_lca_height(x, x + 1)`, which is one more than the number of trailing zero bits of `x + 1` (`CYBERSPACE_V2.md` §4.4). Every wall inside a region of height `n` has LCA height `n` or less, and every wall on its boundary `n + 1` or more, so a resident never crosses a wall above its own class. A traveller crosses any wall it meets, as light does. (The earlier drafts held every sprite to its own region.)

### 3.2 The resident digest

For each class `n` from `CLASS_MIN` to `CLASS_MAX`, every region of height `n` in each plane has one **resident digest**:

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

where `hardness` is the habitat hardness of §3.4. Without the habitat multiplier, a region of height `n` holds a resident with odds exactly `2^-(n + 17)`. The shift is at least 11 (at class 4), so every threshold is an exact integer, the largest `2^20` (class 3, multiplier 256).

A reader MAY first compare `roll` with `HABITAT[8] << (32 - n - ODDS_SHIFT)`, the largest threshold any hardness gives. A region whose roll is at or above it has no resident, and the reader need not compute its `K`. That skips the four terrain hashes for all but `1` in `2^(n + 9)` regions.

### 3.4 Habitat

The **habitat `K`** of a region is the terrain `K` (`CYBERSPACE_V2.md` §5.2) of the gibson at its centre, `(bx + 2^(n-1), by + 2^(n-1), bz + 2^(n-1))` in its plane. For class 3 the centre lies in the region's own cube of 8, so the habitat `K` is the `K` a hop into the region pays. **Habitat hardness** is `|habitat K - 8|`.

`HABITAT` raises a resident's odds where the ground is extreme: 32 times at hardness 5 and 6 (the faint and soft nebula tiers), 256 times at 7 and 8 (bright and core). This is how nebulas hold their own sprites: a player who wants to find one that stays looks in a nebula. About 1 cube in 47 is nebula ground (`P(|K - 8| ≥ 5)` for a `K` of 16 fair bits is 1,394 in 65,536). Counting it, all of cyberspace holds about one resident per 8,700 chunks, and ordinary ground one per 15,400. Travellers read their own, gentler `T_HABITAT` (§3.8).

The habitat also sets the sprite's **side**, which is part of its look and its codex entry: **blue** when habitat hardness is 5 or more and `K < 8`, **red** when it is 5 or more and `K > 8`, **pale** otherwise. These are the sides of the nebulas ONOSENDAI draws.

### 3.5 The genome

A resident's genome is the bytes of its own digest `D`. (A traveller's differs in bytes 5 to 17: §3.8.) The roll uses bytes 0 to 3; the rest are its traits. Every trait marked "position" decides where the sprite is and MUST be read as written. Every trait marked "look" decides only how it is drawn (§6).

| Bytes of `D` | Trait | Rule | Kind |
|---|---|---|---|
| 0 to 3 | roll | §3.3 | existence |
| 4 | lights | `LIGHTS[D[4] >> 5]`: 1, 1, 2, 3, 5, 8, 13 or 21 | look |
| 5 | reach | `reach_q = 128 + (D[5] >> 1)`, from 128 to 255: how far each block's vector reaches, in 256ths of the most (§5.3), and the flock's speed (§6) | position |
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

A sprite's **family** is not a genome trait. It follows from habitat hardness: **drifters** on ordinary ground (0 to 4), **nebula flocks** in nebulas (5 to 7), **core sprites** in hardness-8 cores. Families are a name for the codex and a hint for drawing; they change no rule. **Room to grow (arkinox, 2026-12-17):** a later revision may split a habitat family into up to 256 by `lineage` (byte 24), for example twenty kinds of drifter, without moving any sprite, because position never reads byte 24 or the family. Whole new populations (landfall swarms, wall dwellers, others) come with their own domain strings and never touch those already here, as travellers did. Either way, adding families does not move anyone.

### 3.6 How many there are, and how often one is met

On ordinary ground (multiplier 1):

| Class | Who | Odds | One per this many chunks | Average speed, gibsons a second |
|---|---|---|---|---|
| 3 | residents | 1 in 1,048,576 per region | 16,384 | 0.003 |
| 4 | residents | 1 in 2,097,152 per region | 262,144 | 0.006 |
| 10 | travellers | 1 in 4,096 per home cell and current | 32,768 | 0.6 |
| 11 | travellers | the same | 32,768 | 1.1 |
| 12 | travellers | the same | 32,768 | 2.3 |
| 13 | travellers | the same | 32,768 | 4.5 |
| 14 | travellers | the same | 32,768 | 9 |
| 15 | travellers | the same | 32,768 | 18 |

Together: one traveller per 5,461 chunks and one resident per 15,420, so on ordinary ground about three sprites in four are travellers. Because a nebula's residents are many more, over all of cyberspace it is about three in five. Travellers are met far more often than that, since they come to you.

**What a player meets (non-normative).** Measured by `decks/sprites-encounters.py` with the reference code over the vectors' own real blocks, for a viewer standing still 30 hours of them: one viewer, looking along the way they go, a phone held upright (120 degrees tall, 77 across), a traveller counted when it is nearer than 154 gibsons (half faded, §10) and on the screen for half a second or more. Nothing hides anything in the measure, so where blocks stand in the way it is rarer.

| The player is | One passes within 154 gibsons every | One is on the screen every | and stays on it for (median) |
|---|---|---|---|
| standing still | 6.5 minutes | 17 minutes | 6 seconds |
| walking, 9.5 gibsons a second | 3.3 | 7 | 6 |
| in a ship at 25 | 1.5 | 3 | 2.5 |
| in a ship at 40 | 1 | 2 | 2 |

A traveller is on the screen about 1.6 percent of the time, however the player moves. A resident, on foot on ordinary ground, comes on the screen about every 85 minutes. (Before the reference existed, a model gave 20 minutes for standing still, which is how the setting was described to the owner; the other rows agree with it.)

**Even in number, not in passing.** The classes are equal in number, and a player who moves meets them about equally. A player who stands still sees the fast ones most, about half of them class 15, because a fast sprite sweeps more ground.

**Nebulas.** Travellers pass through a nebula as often as through any other ground. What a nebula has is residents: a very bright heart, a cell of 128 gibsons whose three coarser terrain digests all pull one way, holds one about 2 times in 5, and the next brightest about 1 time in 7.

### 3.7 Why the classes no longer halve (non-normative)

The earlier drafts gave every region of every height from 3 to 15 one roll, with odds `2^-(n + 6)`, so that each class was half as often met at any point as the one below. By count that made 99.6 percent of all sprites class 3 or 4, which move 2 to 4 gibsons in ten minutes, and a player met almost nothing else (ruling 14).

Changing the odds alone could not have fixed it. With one roll per region a class can never be commoner than its regions, and they grow eightfold per class: with every region full, class 10 is one per 32,768 chunks and class 15 one per 1,073,741,824. And because size, range, speed and sight all doubled together, a class-15 sprite seen from its own distance crossed the view as slowly as a class-3 one.

So a traveller's home is a cell of one size for every class, and its range is no longer its home. That leaves the question of finding it, since the homes that could reach a place fill a box 1,024 chunks wide: for class 15 alone some 17 million home cells. Shared currents answer it (§7.2).

### 3.8 Travellers

**Homes.** A **current** is a class `n` from `T_CLASS_MIN` to `T_CLASS_MAX` and a lane `j` from 0 to `LANES - 1`: 48 in all. For each current, every region of height `HOME_BITS = 7` in each plane, a **home cell**, has one **traveller digest**:

```
D = SHA256(TRAVELLER_DOMAIN || byte(n) || byte(j) || coord_bytes)
```

`coord_bytes` is the home cell's base as in §3.2, a multiple of 128 on each axis.

**The roll.** `roll` is the unsigned 32-bit big-endian integer of `D[0..3]`, and the cell is the home of a traveller of that current when

```
roll < T_HABITAT[hardness] << (32 - T_ODDS_SHIFT)
```

where `hardness` is `|K - 8|` for the terrain `K` of the gibson at the cell's centre, `(bx + 64, by + 64, bz + 64)`. The largest threshold is `2^22`, so a reader MAY skip `K` for a roll at or above it. A cell may be home to travellers of several currents; each is its own sprite.

**The genome.** Bytes 0 to 3, 4, 7, 18, 19, 20 to 23 and 24 mean what they mean for a resident (§3.5). The others:

| Bytes of `D` | Trait | Rule | Kind |
|---|---|---|---|
| 5 | reach | `reach_q = 128 + (D[5] >> 1)`: the flock's speed only (§6) | look |
| 6 | reserved | unused | none |
| 8 to 16 | home point, X, Y, Z | `H[a] = u24 >> 1`, where `u24` is the unsigned 24-bit big-endian integer of bytes `8 + 3a` to `10 + 3a`: a point of the cell, in sprite units from its base, from 0 to `2^23 - 1` | position |
| 17 | reserved | unused | none |
| 25 to 31 | reserved | unused | none |

Side and family follow from the hardness at home, by the rules of §3.4 and §3.5. So a blue or red traveller was born in a nebula, wherever it is now: about 1 in 23.

**What travellers do not do.** They do not graze, and the ground they pass over changes nothing: a movement that everyone shares cannot read the ground under each of them.

### 3.9 Seasonal visitors

A **season** is a difficulty period: season `p` is the blocks `p × 2016` to `p × 2016 + 2015`. A **visitor** is here for one season and then leaves (ruling 17).

**The roll.** For each season `p` and each lane `j` of the class-10 currents (the slowest), every home cell of §3.8 rolls once:

```
D = SHA256(VISITOR_DOMAIN || byte(j) || u32(p) || coord_bytes)
```

`u32(p)` is the season as an unsigned 32-bit big-endian integer and `coord_bytes` the home cell's base, as in §3.8. The class is not hashed: every visitor is class 10. The cell is the home of season `p`'s visitor on lane `j` when

```
roll < T_HABITAT[hardness] << (32 - V_ODDS_SHIFT)
```

with `roll` and `hardness` read as for a traveller. A reader MAY skip `K` for a roll at or above `2^21`.

**What it is.** A visitor is a traveller of current `10.j` in every other way: its genome means what a traveller's does (§3.8), its home point is `D[8..16]`, and it moves on its current (§5.7 to §5.9). Its family is **visitor**, whatever its habitat.

**When it is here.** A visitor is **here** while the block its glide is heading to, the `k` of §5.8, is in its season. Before that, nobody draws it and it is in nobody's sight; after it, it has left. Its id still names it (§4.4), and a reader that shows a visitor which has left SHOULD say so rather than draw it.

**Its kind.** Every visitor of one season is of the season's kind (§3.13), picked by byte 0 of `SHA256(VISITOR_DOMAIN || u32(p))`.

**Reading ahead.** The roll reads the season's number, not a block hash, so an id names its visitor with no header at all, as every other id does (§4.3). The cost is that next season's visitors, and where their homes are, can be worked out today. Where they will be still waits on blocks not yet mined (§12).

### 3.10 The landfall swarm

There is **one landfall swarm** in all of cyberspace. Every Bitcoin block is a landfall or a port (DECK-0001 §1): its merkle root's plane bit says which. A landfall's place is `landfallCoord(hash)` (DECK-0001), on Earth's surface in dataspace. The swarm is at the **newest landfall at or below** `k`, the block the residents' glide is heading to (§5.4), so it keeps the same clock as every resident. When a new block that is a landfall comes under `k`, the swarm leaves its old landfall and gathers at the new one; a port leaves it where it is.

- **Looking back.** A reader looks down from `k` for at most `SWARM_LOOK_BACK = 48` blocks. If none of them is a landfall (odds about `2^-48`), there is no swarm until one is.
- **Its genome.** `D = SHA256(SWARM_DOMAIN || id_bytes)`, with the `id_bytes` of §4.4. Nothing is rolled.
- **Its place.** Its centre is the landfall's gibson. It does not glide: when it moves to a new landfall, a reader fades the old one out and the new one in, which is look.
- **What it is.** Class 7 (no other sprite's), 21 lights, family **swarm**. Its body radius is `(128 + size) / 16` gibsons, 8 to 24 (§6). It is within sight within `SWARM_SIGHT = 512` gibsons on every axis of its landfall.
- **It does not react** to anyone (§6.1).

### 3.11 Wall dwellers

The LCA wall at a coordinate `x` on an axis has height `tz(x) + 1`, where `tz` is the number of trailing zero bits (`CYBERSPACE_V2.md` §4.4). **Wall dwellers** live on walls of height `WALL_MIN_HEIGHT = 8` or more: the walls at the multiples of 128.

- **Patches.** Each such wall is cut into squares `2^PATCH_BITS = 128` gibsons on a side along its other two axes. A patch's base is the wall's place on its axis and the square's low corner on the other two.
- **The roll.** `D = SHA256(WALL_DOMAIN || id_bytes)`, with the `id_bytes` of §4.4, and `roll` the unsigned 32-bit big-endian integer of `D[0..3]`. The patch holds a dweller when `roll < 2^(32 - W_ODDS_SHIFT)`: one patch in 256. Terrain does not change the odds.
- **Habitat.** `K` at the middle of the patch on the wall's plane gives its side, and nothing else.
- **Lights and size.** It shows `min(21, LIGHTS[D[4] >> 5] + height - 8)` lights, so a taller wall's dweller has more. Its body radius is a traveller's, `(128 + size) / 64`, times `1 + min(8, height - 8) / 2`: up to five times as large on walls of height 16 or more.
- **Movement.** It keeps the residents' clock and glide (§5.4, §5.5). Block `h` sends it to `T(h)`: on the wall's axis 0, so it is always on its wall; on each of the other two, in axis order, `u16 × 2^PATCH_BITS` sprite units from the patch's base, where `u16` is bytes `2i` and `2i + 1` of `SHA256(WALL_DOMAIN || id_bytes || block hash)`, big-endian. It never leaves its patch.
- **Sight.** Within `WALL_SIGHT = 256` gibsons on every axis of its centre. Class 6 (no other sprite's), family **wall**.

### 3.12 Trail followers (local detail)

**Trail followers** live on busy routes. Unlike every other sprite here they read players' events, so they are **local detail**: two readers that hold different events may draw different ones, and no rule of this DECK reads them.

- **Legs.** A leg is a hop or a sidestep on a movement chain (`CYBERSPACE_V2.md` §8): from where the chain stood before it to where it put the identity, in one plane, created in the last day, and no longer than `2^TRAIL_LEG_BITS` gibsons on any axis. A reader takes legs only from the public chains it already holds: its player's own and those it has read of people nearby.
- **Busy.** A route is busy where `TRAIL_BUSY = 3` or more held legs land in one chunk of `2^TRAIL_CHUNK_BITS` gibsons, in one plane. A leg held twice counts once.
- **The roll.** On a busy route each leg rolls from `SHA256(TRAIL_DOMAIN || its event id)`: one in 4 has a follower.
- **Movement.** It runs its leg end to end and back by the wall clock, resting a quarter of a run at each end, at a pace and phase from its genome. It reads no block.
- **No id.** A follower has no id anyone can look up or share, no bookmark and no WATCH; it is never a sighting or a first (§8). A reader MAY record that its player has seen the kind. It MUST NOT write, send or publish anything about a follower.
- **Honest by construction.** Everything a follower is comes from signed public events and the wall clock, so any two readers holding the same legs draw the same followers in the same places at the same moment. A reader SHOULD tell its player, in its own words, that someone who has heard of other hops may see others.

### 3.13 Kinds

Every sprite has a **family**, from the rules above (drifter, nebula flock and core sprite by habitat, §3.5; visitor, swarm, wall and trail by population), and within the family a **kind**: what it is, the entry a codex lists and the body a reader draws (ruling 17).

A family has a table of kinds. Each kind has a weight, a whole number of 1 or more, and MAY ask for a habitat: a side, a range of hardness or a range of classes. The kinds of a family whose habitat fits the sprite deal out the 256 values of its **pick byte** in table order, by weight: with fitting weights summing to `W`, the pick byte `b` selects the kind in whose share `floor(b × W / 256)` falls. Every family has one kind that asks for no habitat, so every sprite has a kind.

The pick byte is genome byte 24, `lineage` (ruling 12), for every sprite but a visitor, whose kind is its season's (§3.9). A kind is look: it moves no sprite and changes which exist nowhere.

The table is not fixed in this draft: one placeholder kind per family stands until the designed kinds are ruled. Until ratification a change to the table may change a sprite's kind, never where it is; from ratification a new kind is a new revision.

---

## 4. The sprite id and bookmarks (normative)

A sprite's **id** says where its home is and which dice made it. For a resident that is also where it is, to within its region. For a traveller it is **not where it is now**: a traveller may be up to half its range from home on each axis, 512 chunks for class 15. A reader that wants the sprite computes its position (§5.6, §5.9) and MUST NOT show the id's base as the place it is.

### 4.1 Residents

- As bytes, `id_bytes = byte(n) || coord_bytes`, 33 bytes, with `coord_bytes` exactly as in §3.2. The step digest of §5.3 hashes these bytes.
- As text, `<base>:<n>`: the 64 lowercase hex characters of the region's base coordinate (`CYBERSPACE_V2.md` §2.5), which carries its plane, a colon, and the class in decimal under `CYBERSPACE_V2.md` §10 (no sign, no leading zeros).

It is **valid** when `n` is 3 or 4 and the base's low `n` bits are zero on every axis.

### 4.2 Travellers

- As bytes, `id_bytes = byte(n) || byte(j) || coord_bytes`, 34 bytes, so never the bytes of a resident.
- As text, `<base>:<n>.<j>`: the 64 hex characters of the home cell's base coordinate, a colon, the class, a full stop, and the lane, each number in decimal as above. For example `000000000000000002a40000000000000000000000000000000000c22d800000:10.0` (§11).

It is **valid** when `n` is from 10 to 15, `j` from 0 to 7, and the base's low 7 bits are zero on every axis.

### 4.3 What an id names

A valid id **names a sprite** when its region's or cell's roll passes (§3.3, §3.8). One that names no sprite names an empty place, and a reader says so rather than drawing anything. Existence never depends on time, so within one set of domain strings and constants an id that names a sprite names it for ever, and a bookmark of a traveller finds it again however far it has gone.

**Ids from the earlier drafts.** Those drafts gave residents of classes 3 to 15 the text form of §4.1.

| An id of | Now |
|---|---|
| class 3 or 4, whose roll is under the new threshold | the same sprite: same id, genome, home and path |
| class 3 or 4, whose roll is not | names no sprite |
| class 5 to 15 | not valid, names no sprite |

About 1 in 2,048 of the old class 3 and 4 sprites on ordinary ground is still here, 1 in 128 in faint and soft nebulas (hardness 5 and 6), and 1 in 32 in bright ones and cores (7 and 8). A lower threshold only removes sprites, so nothing took a survivor's place and no old id names a different sprite.

**A bookmark whose sprite is gone (SHOULD).** A reader keeps the entry, marked as gone, with the distance it had last worked out. It does not draw the sprite, does not count the entry toward any limit on bookmarks, and never deletes it unasked: only the player removes it.

**WATCH (non-normative).** A bookmark stores the text id, when it was made, the block then, and where the sprite was then. From the id any client computes the sprite's look, where it is now, how far away it is, and the path it has taken since. For a traveller the path is its current's, moved to its own home: straight glides, one a block, about 340 gibsons each for class 10 and 10,900 for class 15. A bookmark can be shared as `https://www.onosendai.tech/C/<base>?sprite=<n>` or `?sprite=<n>.<j>`: the path opens the base coordinate in any reader (`CYBERSPACE_V2.md` §2.6, An https fallback), and the query is ONOSENDAI's own switch that turns the view onto the sprite. A reader that ignores the switch opens a traveller's home, where the traveller most likely is not. A plain `cyberspace:<base>` link cannot carry the class at all, because §2.6 defines no parameter; carrying it would be a change to §2.6 (§13).

### 4.4 Visitors, the landfall swarm and wall dwellers

| Sprite | `id_bytes` | Text | Valid when |
|---|---|---|---|
| Visitor | `byte(10) \|\| byte(j) \|\| u32(p) \|\| coord_bytes`, 38 bytes | `<base>:v<p>.<j>` | `j` from 0 to 7, `p` under `2^32`, the base a home cell's |
| Landfall swarm | `coord_bytes(landfall) \|\| u32(h)`, 36 bytes | `<landfall>:L<h>` | the base is a place in dataspace |
| Wall dweller | `byte(64 + axis) \|\| coord_bytes`, 33 bytes | `<base>:W<axis>` | `axis` 0, 1 or 2 for X, Y and Z; the base's coordinate on that axis a nonzero multiple of 128 and its others multiples of 128 |

The lengths and first bytes keep every id's bytes apart from every other's. A visitor's digest hashes its `id_bytes` without the class byte (§3.9). Numbers are written in decimal as in §4.1.

A swarm's id names the swarm that was at that landfall. A reader that holds block `h`'s header MUST check that `h` is a landfall and that the id's base is `landfallCoord` of `h`'s hash, and treats an id that fails either as naming no sprite. Until it holds the header it says it does not know yet. A codex lists the swarm once, whichever landfalls it was seen at.

Trail followers have no ids (§3.12).

---

## 5. Movement (normative)

Residents move by §5.2 to §5.6, unchanged since the first draft. Travellers move by §5.7 to §5.9. Both use the units of §5.1 and the sprite time and easing of §5.4 and §5.5.

### 5.1 Sprite units

A sprite's positions are integers in **sprite units**, `2^-FRAC` of a gibson, measured on each axis from its region's base, or for a traveller from its home cell's base, where they may be negative. A resident's region spans `[0, 2^(n + 16))` sprite units on each axis. The region's centre is `C = 2^(n + 15)`, and a quarter of its side is `Q = 2^(n + 14)`.

Every value that decides a position is an integer below `2^53`, as in DECK-0008 §5.1, so a JavaScript reader computes it exactly with plain numbers; a port uses 64-bit integers. `fdiv(a, b)` is `a / b` rounded toward minus infinity (DECK-0008 §5.1). A reader MUST NOT replace the integer steps below with floating point: one difference of one unit moves a target, and two readers then disagree on a sighting. (`fdiv` of a negative number still rounds down: `fdiv(-1, 2)` is `-1`. Rounding toward zero, or a 32-bit shift on these larger numbers, gives a wrong answer.)

### 5.2 A resident's home and seasons

A resident's **home** at block height `h` is, on each axis `a` (0, 1, 2 for X, Y, Z):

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

### 5.3 A resident's step: each block's target

For each block `h` at or below the clock height, a resident has one **step digest**:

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

### 5.6 A resident's position in one step: the whole computation

Given a resident's id and a wall time `t` in milliseconds:

1. From the id: class `n`, base, plane. Compute `D` (§3.2) and the genome (§3.5). The habitat `K` (§3.4) is four SHA-256 calls.
2. Find `k` and `k_lo` from median times past (§5.4): a binary search over `MTP`, which never decreases, then a step or two down for `k_lo`. Each `MTP` reads 11 headers.
3. Compute `home(k_lo - 1)` and `home(k)` (§5.2): integer arithmetic.
4. Compute `T(k_lo - 1)` and `T(k)` (§5.3): one step digest each, and three `K` per target, four SHA-256 calls each, except for class 3.
5. Glide (§5.5).

The inputs are two block hashes, about a dozen headers, and the id. Nothing depends on any earlier target, so nothing is folded and nothing is replayed: the cost is the same at block 1 as at block 10 million. The **position at block `h`** is step 4 alone, `T(h)`.

### 5.7 Currents: the movement travellers share

Each current, class `n` and lane `j`, has one **current digest**, its season:

```
C = SHA256(CURRENT_DOMAIN || byte(n) || byte(j))
```

`amp[a]`, `phase[a]` and `freq` are read from bytes 8 to 17 of `C` exactly as a resident's are read from bytes 8 to 17 of `D` (§3.5). For each block `h` at or below the clock height it has one step digest:

```
S = SHA256(CURRENT_DOMAIN || byte(n) || byte(j) || block_hash)
```

`block_hash` is as in §5.3. The two preimages differ in length, so they never collide. With `Q = 2^(n + 14)`, the current's **offset** at block `h` is, on each axis `a`:

```
q[a]    = ((h mod SEASON) * freq[a] + phase[a]) mod SEASON
A[a]    = fdiv(Q * (amp[a] + 1), 256)
u       = the unsigned 16-bit big-endian integer of S[2a] and S[2a + 1]
O(h)[a] = fdiv(A[a] * fsin(q[a]), 16384) + fdiv((u - 32768) * Q, 32768)
```

`fsin` is §5.2's. The first part is the season, at most `Q` either way, one lap per 2,016 blocks. The second is block `h`'s vector, in `[-Q, Q)`. So `O(h)[a]` is in `[-2Q, 2Q)`: a traveller stays inside a box `2^n` gibsons wide centred on its home point, by construction, and nothing is clamped. The largest product is below `2^45`.

The offset is the same for every traveller of the current, in both planes. Travellers on one current move side by side, but there is only one per 262,144 chunks, so a player sees one at a time.

**Edges.** A traveller carried past either end of an axis, below 0 or at `2^85` and above, is outside cyberspace for that while: it is not drawn, and no coordinate there exists to sight it from.

### 5.8 The steady clock

Blocks come unevenly: one in ten follows the last within a minute. A resident moves 2 gibsons whatever the block, but a class-15 traveller moves some 10,900, and in a one-minute block it would flash by at ten times its speed. So a traveller's glides are timed by a **beat**, the mean of the last `BEAT = 13` medians, in integer milliseconds:

```
beat(h) = fdiv(1000 * (MTP(h) + MTP(h - 1) + ... + MTP(h - 12)), 13)
```

It reads the headers of blocks `h - 22` to `h`, and like `MTP` it never decreases with height. The glide in progress is found by the three steps of §5.4, with the same sprite time `s = t - 1000 × LAG`, reading `beat(h)` wherever they read `1000 × MTP(h)`:

1. `k` is the highest height at or below the clock height with `beat(k) ≤ s`.
2. `k_lo` is the lowest height with `beat(k_lo) = beat(k)`.
3. The current glides from `A = O(k_lo - 1)` to `B = O(k)`, over sprite time from `beat(k)` to `beat(k + 1)`.

**What it costs (non-normative).** The beat runs six blocks, about an hour, behind the median time past, so its glides end nearer the clock: the share of time a reader must rest a traveller because the glide's end is above its clock is 0.02 percent at a lag of six hours, where it is none measurable for residents (`hold_rate_steady` in the vectors). The rule for that rest is §5.4's: the traveller is drawn at `A` until the clock rises. When it rises, a reader SHOULD fade the traveller out and in at its new place rather than run it there, since it may be hundreds of gibsons on. The spread of glide times falls from 100 percent of the mean to 28, and no block in a hundred thousand gives a glide of under a minute.

Animals (DECK-0012) and residents keep §5.4's own clock.

### 5.9 A traveller's position in one step

With `b0 = beat(k)`, `b1 = beat(k + 1)`, and `H` the home point of §3.8:

```
f = floor((s - b0) * 65536 / (b1 - b0))
e = floor(f * f * (3 * 65536 - 2 * f) / 2^32)
O[a] = A[a] + fdiv((B[a] - A[a]) * e, 65536)
P[a] = H[a] + O[a]
```

`P` is its centre at wall time `t`, in sprite units from its home cell's base. The gibson it is in is `base[a] + fdiv(P[a], 65536)`. `|B[a] - A[a]|` is below `4Q = 2^31`, so the product is below `2^47`.

`O` is computed once per current, not per traveller. A reader that moves its lights every frame computes at most 48 glides and adds. The inputs are two block hashes, two dozen headers and the id, and nothing is folded or replayed.

---

## 6. Lights and boids: what is exact and what is look (normative where it says MUST)

**Exact, and MUST be computed as written:** whether a sprite exists, its class, region, id, side, family and genome; its home, its targets, its current's offset and its centre at any time; whether an action is within sight; the first sighting. These are the facts every client must agree on, and §11's vectors lock them.

**Look, which every client SHOULD draw as below so that players standing side by side see the same creature, and which no rule reads:** where each light is, how it flocks, how bright it is, its exact shade and its drawn size. Two clients that run the flock at different frame rates will place lights a little differently. That changes nothing a sighting, a first or a bookmark reads, because they read only the centre.

**The body.** A resident's **body radius** is `rho = 2^(n - 3) × (128 + size) / 384` gibsons, from a third of a gibson to two. A traveller's is `rho = (128 + size) / 64`, from 2 gibsons to 6, whatever its class: its speed and its tail tell the class, not its bulk. (In the earlier drafts the body doubled with the class, to some 8,000 gibsons across, so that a player beside one was inside it and saw nothing.) Its lights stay within about `rho` of its centre.

**The lights.** It shows `LIGHTS[D[4] >> 5]` lights, 1 to 21. Light `j` starts at the offset `(b0, b1, b2) × rho / 128` from the centre, where `b0` to `b2` are the signed bytes `3j` to `3j + 2` of `SHA256("CYBERSPACE_SPRITE_LIGHTS_DRAFT" || id_bytes)`, with `id_bytes` of §4.1 or §4.2 (bytes past 31 continue in `SHA256` of that digest), so every client starts the swarm in the same shape. From there each client runs the flock locally whenever the sprite is in view; it starts again from the same shape when the sprite comes back into view. No client keeps flock history.

**The flock.** Classic boids (Reynolds, 1987) around the moving centre, stepped at a fixed 30 steps a second of wall time. All distances are in units of `rho`, so a large swarm looks like a small one at its own scale:

| Rule | Value |
|---|---|
| Neighbours | the other lights of the same sprite within `0.6 rho` |
| Separation | steer away from neighbours within `0.25 rho`, weight 1.5 |
| Alignment | match the neighbours' mean velocity, weight 1.0 |
| Cohesion | steer toward the neighbours' mean position, weight 0.8 |
| Tether | a spring toward the centre for any light further than `0.8 rho`, 2.0 per second squared, so the swarm is always where everyone sees it |
| Centre drift | every light also moves with the centre's own velocity, from §5.5 or §5.9 |
| Speed limit | `rho × reach_q / 128` per second, relative to the centre |
| Damping | velocity multiplied by 0.985 each step |
| One light | a single light sits on the centre and breathes, its brightness on a 4-second cycle |

**Colour.** Blue and red sprites take the colours of the nebulas ONOSENDAI draws, at the tier of their habitat hardness, and pale sprites a cool white; `hue` picks a shade within that side. Lights are glowing points with a soft halo, never furry, never solid: the design page asks that sprites read as light and code.

### 6.1 Reactions: drawn on top (rulings 18 to 20)

Sprites react to players, and every reaction is **look**: drawn by each reader on top of the sprite's agreed path, for the people who see it, and never a global state (ruling 18). A sprite's card, its WATCH, every sighting and every first read the agreed path of §5 and nothing here. The landfall swarm does not react. A wall dweller's reactions keep it on its wall's plane.

**Temperament.** Genome byte 18 gives it: `floor(D[18] × 3 / 256)` is 0 for **shy**, 1 for **curious** and 2 for one that **ignores** players.

**Herding.** A shy sprite drifts away from a player near it, and a curious one drifts toward them. A reader pushes or pulls a sprite at most 3 chunks from its agreed centre, and lets it drift back over about 5 minutes once nobody is near. A player can drive a shy flock this way (ruling 20).

**Feeding.** A sprite is **fed** by a player when that player's own hops land within 32 gibsons of its agreed centre in 3 of 6 consecutive blocks, by the clock its glide keeps. It then **follows** that player, drawn trailing them, until 12 blocks after the last feeding hop (ruling 19). Following is drawn on the feeder's screen and on any reader that holds the feeder's hops, so it is local detail in the sense of §3.12: a reader holding other hops may not see it.

**Formation.** A traveller is fast, so it reacts while a player is flying: flying alongside a curious one, near its heading, draws it into formation; a shy one peels away. It lets go when the player turns hard or stops (ruling 20).

**At most three.** A player has at most 3 followers at once, fed and in formation together. A fourth takes the place of the one that has followed longest: the last to join wins (ruling 19).

**Afterburner.** While a player's afterburner is on, their followers scatter outward; when it goes off they drift back over a few seconds, each after its own delay from its genome.

**What reacts to what.** A reader reacts to its own player's position at once, and to other players from their published actions, one action behind. Nothing a reaction does is written, sent or published.

---

## 7. Finding the sprites near a place (normative for what counts, non-normative for cost)

### 7.1 Residents

A resident never leaves its region, so the class-`n` residents within `r` gibsons of a point on every axis can only be those of the regions of height `n` that meet the box `[p - r, p + r]`. For the sight distance, `r = 2^n` (§8.1), that is at most three regions per axis, 27 for each of the two classes: 54 SHA-256 calls, and four more for each roll that passes the largest threshold.

### 7.2 Travellers

A traveller's home may be far away, so the homes to look at are not the ones near the point. They are the ones near the point **with the current's offset taken off**, because `P = H + O` with the same `O` for everyone on the current.

For a gibson `p` and a reach of `r` gibsons on every axis, at one moment, and for each of the 48 currents, with its offset `O` at that moment (§5.9), the home cells that can hold a traveller in reach have, on each axis `a`, base `128 × c` with `c` from

```
fdiv((p[a] - r) * 65536 - O[a], 2^23)      to      fdiv((p[a] + 1 + r) * 65536 - O[a], 2^23)
```

kept within the axis, `0` to `2^78 - 1`. A reader rolls each of those cells for that current (§3.8), and keeps the travellers whose centre passes the test it is asking (§8.1 for sight). `p[a] * 65536` passes `2^53`, so this one step needs 64-bit or larger integers, or the cell and the remainder kept apart; everything after it is small.

**It finds every one.** A traveller in reach has `base × 65536 + H + O` between `(p - r) × 65536` and `(p + 1 + r) × 65536` on every axis, and `H` is from 0 to `2^23 - 1`, so its cell number is in the range above. The reference checks this against a current's whole range (`check_search`).

**What it costs.** For `r = 192` it is four cells an axis, at times five: about 3,100 SHA-256 calls for all 48 currents from nothing, 6,000 at the very most, whatever the classes, the time or the age of cyberspace. After that a reader rolls only the cells that come in as its own place or an offset moves: about 80 a second for a player standing still and 370 for one moving at 40 gibsons a second. Rolls never change, so they may be kept. Without shared currents the same question would mean rolling every home within range, some 17 million cells for class 15 alone.

A reader drawing a wide view should not widen `r` with the zoom: a view a thousand chunks wide holds hundreds of thousands of travellers (§10).

---

## 8. Sightings and firsts (normative)

### 8.1 Within sight

A coordinate `(x, y, z)` in plane `p` is **within sight** of a sprite at centre `P` when:

- `p` is the sprite's plane, and
- on every axis, `| (coord[a] - base[a]) × 2^16 + 2^15 - P[a] | ≤ R × 2^16`, where `R` is `2^n` gibsons for a resident of class `n`, and `T_SIGHT = 192` gibsons for a traveller.

That is, the centre of the gibson the coordinate names lies within `R` gibsons of the sprite's centre on every axis, the Chebyshev distance on which the spec's aligned boxes are built. A resident is in sight within 8 or 16 gibsons, a traveller within 6 chunks whatever its class, which is as far as it is drawn (§10): a sprite nobody can see is in nobody's sight. `base` is the region's or the home cell's, and the difference `coord - base` may be tens of thousands of gibsons for a traveller; it is small enough for a plain number once the subtraction is done exactly.

### 8.2 A sighting

A **sighting** of a sprite is a movement action (`kind 3333`, `CYBERSPACE_V2.md` §8) that:

1. is authentic and belongs to a chain that the reader resolves under §8.7.3, checked to the level at which the reader checks any chain; and
2. has a `C` that is within sight (§8.1) of the sprite's centre at the action's own time, `t = 1000 × created_at` (§5.6, §5.9).

Any action that carries a `C` counts: a spawn, a hop, a sidestep, or a hyperspace action. The proof of a sighting is that one event: anyone who fetches it, and the headers, can check it, and nothing new is published. The **block of a sighting**, for display, is the `k` of §5.4 or §5.8 at that time.

A sighting is checked at the instant of an action, never over the time an avatar stood still afterwards. Whether an avatar was still standing there later depends on whether a later action exists, which a reader cannot prove from the events it happens to hold. A player who parks to watch a sprite and wants it counted makes any action while it is in sight.

### 8.3 Firsts

The **first** sighting of a sprite is its sighting with the smallest `created_at`; among sightings with the same `created_at`, the one whose event id is lowest, compared as lowercase hex. Its author is **first sighted by**. Nobody posts a claim.

**Deriving it.** A reader asks relays for movement actions whose sector tags (`CYBERSPACE_V2.md` §10) cover the sprite's **territory**. A resident's is its region widened by the sight distance, `2^n` gibsons, on every side. A traveller's is its home cell widened by half its range and the sight distance, `2^(n - 1) + 192` gibsons, on every side: at most 33,280 gibsons wide. A sector is `2^30` gibsons, so for every class of this DECK the territory meets at most two sectors per axis, eight sector queries at most. It then keeps the actions whose `C` lies inside the territory and in the sprite's plane, sorts them by `created_at` and then by id, and tests them in that order. The first that is a sighting is the first. A far traveller's territory can hold many actions; a reader MAY cache the answer or take it from an index, and anyone can recheck an index's answer from the events it names.

**A first only moves earlier.** A reader that later learns of an earlier sighting, from another relay, takes it. Nothing a later action does can take a first away.

**Firsts may predate sprites.** Sprites have been where this DECK says since the first blocks that give them a clock. An action published before any client drew a sprite is a sighting if it stood within sight, so some firsts will go to people who never saw what they found. That is geology: the ground was there before anyone looked.

### 8.4 Species and the codex (non-normative)

The codex lists sprites by kind: class, family, side and number of lights. "You have seen one of this kind" is your own sightings, derived from your own chain. "First in the world to see one of this kind" would need the earliest sighting of every sprite of that kind anywhere, which no reader can enumerate. This DECK therefore defines firsts for individual sprites only (§13).

---

## 9. Terrain, nebulas and walls (normative where it refers to rules above)

Sprites read the ground in these places, each already defined:

| Where | What it reads | Effect |
|---|---|---|
| Odds (§3.4, §3.8) | hardness at the centre of the region or home cell | residents 32 and 256 times as many in nebulas and cores; travellers' homes twice and four times |
| Side (§3.4) | the same `K`'s side of 8 | blue from low-`K` nebulas, red from high-`K` ones, pale otherwise: the colours of the nebulas they come from |
| Grazing (§5.3) | `K` at each candidate target | residents only: each block a resident picks the candidate nearest its preferred hardness, within its own region. It can only matter for class 4 |
| Walls (§3.1) | the LCA structure of the coordinates | a resident keeps to its region and its walls; a traveller crosses any |

Sprites never change `K`, a hop's cost, a proof, the chain or any rule of the base protocol. They are read from the ground and drawn over it.

**Players' events, as local detail.** **Trail followers** (§3.12) and **reactions** (§6.1) read players' events, which are neither terrain nor block time, and two readers with different relays may disagree about them. So no fact of this DECK reads them: they are drawn by each reader for its own player, never written or sent, and never a sighting, a first or a bookmark (rulings 17 and 18). The **landfall swarm** (§3.10) reads only block data, and **wall dwellers** (§3.11) only coordinates, so they keep ruling 1 whole.

---

## 10. Client rendering guidance (non-normative)

- **Cheap by construction.** A sprite is a few points with a halo, drawn additively, like the nebula puffs, into a low-resolution buffer laid over the scene. No meshes, no textures, no shadows.
- **How far.** Look for travellers out to 192 gibsons (6 chunks), and residents out to 96 (3 chunks), whatever the zoom. A sprite shows whole to 0.6 of that distance (115 and 58 gibsons), eases down to half at 0.8 (154 and 77) and is gone at the end of it. It also fades by time, over about 0.8 seconds, whenever it comes into the list or leaves it, so nothing pops.
- **Zoomed out.** Do not look further because the view is wider: a sprite is met, not mapped. Once the distance is under about three cells of the view, draw none of that kind.
- **Look ahead.** A class-15 traveller crosses the whole 384 gibsons in some twenty seconds, less at the middle of its glide. Ask for the cells the current's offset will need a few seconds on, or it comes in late and near.
- **Far away, one glow.** A sprite whose body covers less than a few pixels is one point, drawn out along its way when it moves fast; its lights and its flock are not run. Only sprites near the camera run boids.
- **Phone budget.** At most about 48 sprites and 256 lights drawn at once on a phone, nearest and largest first. Compute rolls and targets in a worker, and keep them: a roll never changes, nor does `T(h)` or `O(h)` once its block is settled.
- **Per frame**, only the glides (48 for the currents, one for each resident in view) and the boids of near sprites run. Targets change once per block.
- **Smooth drawing.** A glide has 65,536 steps, and one step of a class-15 traveller at its fastest is a quarter of a gibson, which shows as a tremble up close. A reader draws travellers with the fraction left unrounded, and uses the exact integers for every fact (§6).
- **Reduced motion.** With `prefers-reduced-motion`, draw each sprite's centre once a second with no flock.
- **No HUD text.** A sprite is found by seeing it. Tapping one shows its codex card and the bookmark star; nothing tells the player where to look.

---

## 11. Test vectors

`decks/sprites-vectors.json` is written by `decks/sprites-reference.py` (Python 3, no dependencies) from the real Bitcoin blocks 970,400 to 970,619 whose hashes and header times are embedded in `decks/seeds-vectors.json`. From the repository root, run it as `python3 -I decks/sprites-reference.py decks/seeds-vectors.json > decks/sprites-vectors.json`. Like every vector file of the spec, it is not normative: where it disagrees with this text, the text is right and the file is a bug.

| Section | What it holds |
|---|---|
| `constants` | every constant of §2 |
| `expected` | the odds and densities of §3.6, on ordinary ground |
| `hold_rate`, `hold_rate_steady` | the share of time a live reader must rest a resident, and a traveller, for lags of 2, 3, 4, 5 and 6 hours (§5.4, §5.8) |
| `mtp_ties`, `beat_ties` | heights whose median time past, or beat, equals the one before, in the embedded range: none |
| `no_resident` | a region whose roll fails before `K` is needed |
| `gone` | two ids from the earlier drafts' vectors that name no sprite now (§4.3) |
| `scan` | how many regions the walk checked before each resident of `sprites` |
| `sprites` | four residents, classes 3 and 4, for each the first on ordinary ground and the first in a nebula found walking the `z = 0` slab of dataspace, x first (64 regions a row), then y: digest, roll, threshold, habitat, genome; home, step digest, three candidates and `T(h)` for blocks 970,500 to 970,503; its centre at four wall times for a reader at clock 970,600; and three sighting checks |
| `hold_example` | a reader whose clock is too low for a resident's glide in progress |
| `currents` | all 48: digest, season, and `O` at blocks 970,519 and 970,520 |
| `beats` | `beat(h)` for 970,518 to 970,523 |
| `travellers` | seven, far from the ends of the axes: class `10 + i` on lane `i`, and the first of class 10 on lane 7 born in a nebula. For each its digest, roll, home point and look, its current's glide, `O` and `P` at four wall times, and three sighting checks. Whole coordinates in this section and the next two are decimal strings, because they pass `2^53` |
| `outside` | a traveller carried below 0 on Z (§5.7) |
| `search` | a gibson 100 from the first traveller: how many cells §7.2 checks, and what is within sight |
| `traveller_hold_example` | a reader whose clock is too low for the current's glide in progress |

**Encounters.** `python3 -I decks/sprites-encounters.py decks/seeds-vectors.json` prints the measurements of §3.6, made with the reference's own functions. It takes about three and a half minutes.

Single values for a quick check:

- **A resident, class 3,** id `0000000000000000000000000000000000000000000000000824104920108000:3`, base `[16, 745024, 0]`: `D = 000005e1b094e8034d084ab71e2d06ac6c01f6245d8c9fed25b62bb928614ff0`, `roll = 1505`, under `4096` (`2^12`), habitat `K` 5. `T(970500) = [322187, 210266, 203163]`. At wall time `1791502986000` its centre is `[277996, 184737, 354021]`.
- **Current 10.0:** `C = 67f323373b7709af222d849d1054d99b90285e3ff50cf2c8ec57ee562bd2c372`, `amp` `[34, 45, 132]`, `phase` `[1904, 1561, 1520]`, `freq` `[1, 1, 1]`. `O(970519) = [15596836, -13179952, 817664]`, `O(970520) = [-7220176, 3132648, 5223452]`.
- **The steady clock:** `beat(970520) = 1791475464000`, `beat(970521) = 1791476264076`.
- **A traveller, class 10,** id `000000000000000002a40000000000000000000000000000000000c22d800000:10.0`: base `[1152921504606852480, 2305843009213698944, 1729382256910270464]`, `D = 000a8248ae720d655d2523f1ef8e6c5b9dbb3c1d9288193f9183582cf9e5d9d4`, `roll = 688712`, under `1048576`, `K` 8, home point `[3052177, 7927751, 3550670]`. At wall time `1791497201000`: `k = 970520`, `f = 11221`, `e = 5105`, `O = [13819479, -11909264, 1160857]`, `P = [16871656, -3981513, 4711527]`.
- **A traveller, class 15,** id `000000000000000002a40000000000000000000000000000000010930c800000:15.5`: base `[1152921504606854400, 2305843009213711744, 1729382256910270464]`, home point `[544515, 2650209, 3074571]`. At the same moment `O = [153903360, 755877494, -187480100]`: 2,348, 11,534, 2,861 gibsons from home on the three axes.
- **The search:** at gibson `[1152921504606852837, 2305843009213698883, 1729382256910270535]` at that moment, 3,120 cells, and one traveller within sight, `000000000000000002a40000000000000000000000000000000000c22d800000:10.0`.
- **Gone:** the class-3 id `000000000000000000000000000000000000000000000000000000000804d800:3` of the earlier vectors has `roll = 1451887`, above `1048576`, the largest threshold there is at class 3 now.

---

## 12. Security and fairness considerations

- **Nobody can make, move or remove a sprite.** Everything is a hash of a place or of a Bitcoin block. A miner could grind a block hash to steer one block's targets, at the cost of discarding valid blocks (DECK-0001 §9.4 makes the same argument for landfalls); the result is one glide of one resident or one current, which buys nothing.
- **Knowing the future.** A target is known once its block is mined, about six hours of sprite time before the sprite gets there. A player can therefore know where a sprite will be and go there. That is reading the weather, and it is allowed: a sighting still costs real movement. **Next season's visitors can be worked out today** (§3.9): which cells will be their homes, and their genomes. Where they will be still waits on blocks not yet mined.
- **Local detail.** Trail followers and reactions (§3.12, §6.1) come from events a reader happens to hold. Publishing many hops can make followers appear where they did not, for those who read them; it moves no sprite anyone agrees on, and nothing rests on it.
- **Firsts read `created_at` (non-normative).** `decks/README.md` asks a game-mechanic DECK never to let `created_at` decide a game verdict. This DECK is not a game: a first is a codex record, and no rule, cost or ranking of play reads it. A game that wanted to rank players by sprite firsts would need a Bitcoin-anchored time instead, and would define it itself (§13).
- **Backdating a first.** `created_at` is whatever the signer writes. A newcomer could build a chain with old `created_at` values and stand where a sprite was, since past positions are exactly computable. The owner ruled on 2026-12-14 that backdating is not a concern for firsts: the whole chain must validate and its work is real, so faking is an ordeal for little gain. Sprites add nothing to that argument except that the target is known exactly.
- **Relays.** Firsts depend on which actions a reader can fetch. A first can only move earlier as more are found (§8.3); two readers with different relays may show different firsts until they see the same events.
- **Compute.** Finding every sprite in sight of a point costs at most 54 rolls for residents and 6,000 for travellers (§7); a position costs two step digests and one or two dozen headers (§5.6, §5.9). Nothing grows with time.
- **Reorganizations.** Targets read blocks at or below the clock height, and glides headers at or below it, so a reorganization of 6 blocks or fewer changes nothing. A deeper one can change targets and glides, which the spec treats as out of scope (DECK-0008 §12).
- **Privacy.** Sprites carry none. A sighting reveals nothing that the action did not already reveal; deriving a first reads only public chains.

---

## 13. Open questions (non-normative)

1. **The name.** Ruled 2026-12-19 (arkinox): **sprites**.
2. **DECK or client-only.** Answered by this DECK: firsts and bookmarks are only meaningful if every client computes the same positions.
3. **New families.** Ruled for later (arkinox, 2026-12-17), and added on 2026-12-25 (ruling 17): landfall swarms (§3.10) and wall dwellers (§3.11), each with its own domain strings, touching no resident or traveller. Subdividing the families into kinds reads `lineage` (§3.5, §3.13) and moves no sprite. Travellers (2026-12-21) were the first population added this way.
4. **Reactions to hops.** Added as look on 2026-12-25 (rulings 18 to 20, §6.1): never part of the centre, a sighting or a first.
5. **Seasonal visitors.** Added on 2026-12-25 (§3.9). Their roll reads the season's number rather than its first block, so an id names its visitor with no header; the cost is that next season's visitors can be worked out today (§12). A visitor's id names it for ever, and a reader says when it has left.
6. **Firsts by kind.** World firsts per codex kind are not derivable (§8.4). A per-kind first could be defined over a bounded area (for example, the first of a kind within a landfall's neighbourhood), or left personal.
7. **A class in a cyberspace link.** `cyberspace:` links can carry no parameter (`CYBERSPACE_V2.md` §2.6). Sharing a sprite as a link that every reader understands needs a parameter defined there, so that readers that ignore it still open the place.
8. **The dials.** `T_ODDS_SHIFT` is how rare travellers are: one more halves them, and two either way is the next of the settings the owner chose between (ruling 16). `ODDS_SHIFT`, `HABITAT`, `T_HABITAT`, `LANES`, `BEAT`, `LIGHTS`, the reach range, `CANDIDATES`, `LAG` and the sight distances are tunable too. A change to any of them after ratification is a new revision with new domain strings, because it moves sprites or changes which exist. Until then it may keep the strings, on the terms of §2.
9. **Ranked firsts.** If a game ever ranks players by sprite firsts, it needs a Bitcoin-anchored time for a sighting rather than `created_at` (§12).
10. **Classes 5 to 9.** Unused. A traveller that keeps to a chunk or a few would be all but still at one glide a block, so giving them riders needs a faster step of their own.
11. **The kinds.** The table of kinds (§3.13) holds one placeholder per family until the designed kinds are ruled.

---

## 14. Choices made in drafting (non-normative)

The rulings left these open. Rows 1, 4, 6 and 18 were ruled (rulings 10 to 13), and rows 1 and 4 again on 2026-12-21 (rulings 14 to 16). Every other row was decided by Claude while drafting, as recommended, and is the owner's to change.

| # | Choice | Options | Recommendation |
|---|---|---|---|
| 1 | What "half as common" counts (§3.7) | A. sprites in existence (odds rise fourfold per class); B. sprites whose range covers a point (odds `2^-n`) | **Ruled 2026-12-16: half as often met**, odds `2^-n` per region. **Withdrawn 2026-12-21 (ruling 14):** classes are equal in number |
| 2 | What "1 cube" means | A. one gibson; B. the cube of 8 (DECK-0009) | **B**: the design page's table halves twice from 1 cube to 1 chunk, which is 8 gibsons to 32; ladder h3 to h15, of which 3, 4 and 10 to 15 are now used |
| 3 | Residents per region | A. at most one per class; B. several slots | **A**: a sprite's id is then its class and region, as the design page's bookmark says. For travellers, at most one per home cell and current |
| 4 | Overall density | odds `2^-n` per region (8 homebodies a chunk, a legend in 1 region of 32,768), or a higher or lower base | **Ruled 2026-12-19: `2^-(n + 6)`**, about 1 sprite per 8 chunks on ordinary ground, owner: "then they feel more special" (the draft recommended `2^-n`). **Ruled again 2026-12-21: "now and then"** (ruling 16), 1 traveller per 5,461 chunks |
| 5 | Habitat effect | multipliers by hardness (1, 2, 4) at the region's centre, or none | **multipliers**, so nebulas hold flocks and cores their own sprites. Since 2026-12-21, 32 and 256 for residents (row 21) |
| 6 | Glide timing | MTP knots with a lag, or raw header times, or a fixed 600-second schedule | **Ruled 2026-12-16: MTP with `LAG` = 6 hours** (the draft recommended 4): never runs backwards, reads nothing above the clock, no measurable holds. Travellers average 13 medians on the same lag (row 23) |
| 7 | Equal median times past | start the next glide where the last nonzero glide ended (`k_lo`), or allow a jump | **`k_lo`**, so the ruling "never a jump" holds exactly |
| 8 | Home path | a Lissajous loop, frequencies 1 or 2, amplitude up to a quarter of the region, aligned to retarget windows | **as written**: closed, smooth, one lap per period |
| 9 | Keeping targets inside the region | clamp at the walls, or build home and reach so a target cannot leave | **build it in** (home within the middle half, reach under a quarter): no clamps, no pile-ups on walls |
| 10 | Grazing toward hardness | best of 3 candidate vectors by `K` at the target, or plain vectors | **best of 3**: flocks keep to their nebulas at the cost of 12 hashes per target |
| 11 | Precision and easing | `2^-16` gibson units and integer smoothstep | **as written**, everything below `2^53` |
| 12 | Within sight | Chebyshev, `2^n` gibsons (one region width), same plane; or Euclidean; or LCA-based | **Chebyshev `2^n`**: integer, cube-shaped like every spec box. For travellers a fixed 192 (row 24) |
| 13 | What a sighting is | the instant of a chain action, or every moment until the next action | **the instant**: one event is the proof, nothing rests on missing events |
| 14 | Ordering firsts | `created_at`, then lowest event id | **as written**, matching the ruled "earliest arrival" for landfalls |
| 15 | Draft domain strings | `_DRAFT` names until ratified, as DECK-0008 §9 | **`_DRAFT`** |
| 16 | Lights and flock | the `LIGHTS` table, the boid table of §6, a fixed 30 Hz step, a hashed start shape | **as written**, all look |
| 17 | Sharing a bookmark | the https `/C/` form with ONOSENDAI's `?sprite=` switch, or a change to §2.6 | **https form now**; §2.6 parameter only if other readers want sprites |
| 18 | Families | named from habitat hardness only, no genome trait | **Ruled 2026-12-17: habitat only**, with byte 24 reserved as `lineage` for later subdivision; wall dwellers and landfall swarms later, as their own revisions |
| 19 | How a traveller far from home is found (2026-12-21) | A. shared currents; B. homes of its own and a wide search; C. short patrols inside a region of up to 8 chunks | **Ruled 2026-12-21: A.** B is some 17 million cells for class 15; C goes nowhere far, and most places never see one |
| 20 | Classes and lanes | which classes travel, and how many currents each | **10 to 15, eight lanes each**: average speeds from half a gibson a second to 18, slow enough to walk beside and fast enough to need a ship |
| 21 | How few residents, and where | odds and nebula multipliers for classes 3 and 4 | **`2^-(n + 17)`, times 32 and 256 in nebulas**: about one sprite in four on ordinary ground, and most residents in nebulas |
| 22 | Domain strings now | new names for everything; or keep the residents' and add the travellers' (§2) | **keep and add**: nothing the old names mean has changed |
| 23 | The travellers' clock | median time past as residents; or the mean of several medians | **the mean of 13**: no flashes on quick blocks |
| 24 | Body and sight of a traveller | doubling with the class; or one size and one distance | **one size, 2 to 6 gibsons in radius, and 192 gibsons** |
| 25 | A bookmark whose sprite is gone | drop it; keep drawing the old sprite for its owner only; keep the entry marked as gone (§4.3) | **keep it marked as gone** |
| 26 | A visitor's roll (2026-12-25) | the season's number; or the season's first block hash | **the number**: an id names its visitor with no header, as every id does; next season can be read ahead (§12) |
| 27 | The landfall swarm's clock | the residents' glide block; the clock height; the steady clock | **the residents' glide block**, so it keeps time with every resident, six hours behind |
| 28 | Wall dwellers' walls and odds | height 8 or more, patches of 128, one in 256; or taller walls only | **as written**: a dweller every few walls of 128, larger and brighter on taller ones |
| 29 | Trail followers' busy route | 3 legs in a chunk of 1,024 gibsons in a day, 1 in 4 legs | **as written**, low while few people travel; tunable, being local |
| 30 | The follower cap | fed and formation counted together, last to join wins; or separate caps | **together**: one rule, at most 3 lights trailing anyone |
| 31 | A wall dweller's reactions | free; or kept on its wall's plane | **on its wall**: it never leaves its wall in anyone's view |

---

## 15. Implementations (non-normative)

- `decks/sprites-reference.py`: the reference arithmetic for residents, currents, travellers, the search and sightings, and the generator of `decks/sprites-vectors.json` (§11).
- `decks/sprites-encounters.py`: how often a player meets one (§3.6), measured with it.
- ONOSENDAI draws the sprites of the 2026-12-19 draft, lists them in its codex and lets a player WATCH them. It does not have the 2026-12-21 revision yet.
- ONOSENDAI's draft pull requests for the 2026-12-25 additions: kinds and seasonal visitors (#1559), the landfall swarm (#1564), wall dwellers (#1567) and trail followers (#1569). Reactions follow.
