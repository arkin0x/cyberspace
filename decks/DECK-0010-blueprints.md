# DECK-0010: Blueprints

DECK: 0010
Title: Blueprints
Status: Draft
Mandatory: no
Created: 2026-11-27
Last updated: 2026-12-31
Requires: `CYBERSPACE_V2.md` §2 (coordinates and planes), §4.6 and §4.7 (Cantor roots and region integers), §5.9 to §5.11 (residue openings), §7.2 (region keys), §7.4 (discovery scanning), §7.6 (the bag, its items, rumors, protected items and sealed entries), §7.7 (contents), §8.2 (event ids), §8.6 (the height tag), §8.13 (the no-broadcast tag) and §11 (visualization); DECK-0003 (SNO object payloads, §1.1, §1.4a runs, §1.9 validation, §1.10 the objects table, §1.12 constraint); DECK-0004 §3 (chests and doors, taking); DECK-0005 (rooms, the chat height); DECK-0009 (blocks: block ids, §2.3; the block layer, §5; the Stack, §7; inventory, §9); NIP-01, NIP-09, NIP-31, NIP-51 (mute lists), NIP-70; WCAG 2.x (relative luminance), OKLab; RFC 8018 (PBKDF2), FIPS 180-4 (SHA-256), NIST SP 800-38D (AES-GCM)

## Abstract

A **blueprint** is a recipe that anyone can make: an arrangement of specific blocks, isolated in cyberspace (it touches no other block through a face, an edge or a corner), that yields a specific thing. Its creator seals a **prize**, usually a SNO shard (DECK-0003), with a key that only the finished arrangement can produce. **The arrangement is the key.** Whoever builds the arrangement exactly, in the world's own axes, with nothing touching it, and smashes it with the **Compiler**, makes that key, finds the creator's record by a hash of it, and unseals the prize.

There is one blueprint and one data model. Each blueprint has three settings: how much of the recipe is revealed (the shape always, and anywhere from none to all of its blocks), how much of the prize is revealed (nothing, a description, or flat pictures of it), and what locks it (the blocks alone, or the blocks inside one region, whose region key then becomes part of the key).

The **blueprint record**, `kind 33343`, is public and signed by its creator. It carries the lookup, the revealed parts of the recipe and the prize, and the prize sealed with the key. It never carries a hidden block. A **card**, `kind 3343`, is a copy of a record that someone left at a place or sealed into a chest or behind a door, so that people find it as they find key items. Taking a card removes nothing, and anyone who holds one may leave a copy somewhere else. The copy keeps the creator's signed record, so the creator keeps the credit.

A smash always deletes the blocks it takes, whether or not they made a blueprint. It is an edit in the smasher's own block layer (DECK-0009), so it changes the world only for the smasher and for readers who rank the smasher first. What a player carries stays on the player's device, on the honor system (DECK-0009 §9).

This DECK writes down arkinox's rulings of 2026-11-26 and 2026-11-27: the arrangement as the key, PBKDF2-SHA256 at 500,000 rounds with a fixed versioned salt, fixed world axes, touching through faces, edges and corners, the reach of a smash (16 cells with the Compiler, 3 bare-handed) and that striking any block of a correct construction compiles it, the Compiler's silence before a smash, one data model with three settings, cards found like key items, re-hiding by finders with the creator's credit kept, and the Compiler's own recipe. Its §8.7 and §8.8 write down arkinox's rulings of 2026-12-11 and 2026-12-15 on the **Aurora**, a game recipe of the owner's design with an Auroric at its heart, whose prize, placed, sets the sky of the room it stands in: placing needs no proof of presence, the first Aurora placed in a room is the one everyone sees, and a mute is the remedy for abuse. It writes down as well arkinox's ruling of 2026-12-16 that an Aurora, like every object placed in cyberspace, is encrypted to its location: a placed Aurora is an entry in its owner's bag of the room, and publishes no event of its own.

Its §8.9 to §8.11 write down arkinox's rulings of 2026-12-14 and 2026-12-17 on the **Swarm Pod** and its **missiles**: two more game recipes, each too large for a bare hand, so each needs the Compiler. The pod is a held tool that fires missiles; one compile of the missile's recipe makes fifty.

Its §8.12 writes down arkinox's rulings of 2026-12-13 and 2026-12-16 on the **gravity well**. A well holds 1, 2, 4, 8, 16 or 32 Singularity cores, for a radius of 32 to 1,024 gibsons, and a player places one from a Well of that size (§8.21), at a strength of 0.5x, 1x or 2x. Within its radius, down points at a small solid core, so a player walks all the way round it, and the walker's up follows the pull. The pull fades smoothly to nothing at the edge, stops at the walls of the well's height 12 room, and adds up where wells overlap. Like the Aurora, a placed well is an entry in its owner's bag of the room, with no event of its own. A faint lensing ring shows where it is. A well is client physics, never a rule of the space: it moves no chain, and no verifier reads it.

Its §8.13 writes down arkinox's ruling of 2026-12-18 on the **Missile Battery**: four Missile columns built touching in a square of two by two, a sixth game recipe, which only the Compiler compiles. One compile makes four hundred missiles.

Its §8.17 writes down arkinox's rulings of 2026-12-24 on **Quarry Charge+**: the Quarry Charge's recipe in the middle of a full cube of 27, a seventh game recipe. One compile makes seven charges, each of which clears 15 by 15 by 15 cells centred on it.

Its §8.18 writes down arkinox's rulings of 2026-12-21, 2026-12-22 and 2026-12-25 on **made blocks**: a third kind of prize, `"block"`, honoured only from a game recipe, and nine game recipes that yield the eight made blocks of DECK-0009 §2.3. Mossweave's recipe, a layer of Mossveil on a layer of Umberslate, is a shape the ground makes by itself, so it compiles only where every one of its blocks was placed.

Its §8.19 writes down arkinox's rulings of 2026-12-28 on the **Region Marker**, which names the room it stands in: a Chunk (height 5), a Quarter (8), a Grid (12) or a Strata (16), as its owner chooses. Like the Aurora, a placed Marker is an entry in its owner's bag of the room, with no event of its own: a title of 1 to 32 characters and a description of up to 280, sealed to the room, so that whoever reaches the room reads its name and whoever reads a relay does not. Each viewer sees their own Marker, else the first by the Stack of DECK-0009 without the home (follows, then everyone, the earliest placed first among equals); an edit keeps its place in that order, and a private mute is the remedy. The three largest tiers, the Lattice (height 20), the Nexus (24) and the Sector (30), are named instead by a public record, `kind 33346`, found by a lookup from the tier and the region and carrying a name proof, the residue openings of `CYBERSPACE_V2.md` §5.9 to §5.11 over the region's integer, while the placed Marker stays a sealed sign in its owner's Grid bag (§8.19.12). Its recipe follows once the made blocks it uses are merged.

Its §8.20 writes down arkinox's rulings of 2026-12-30 and 2026-12-31 on the **Well Cores**: six game recipes, each a full box of Singularity cores standing upright on a square footprint, that yield the six Well Cores of DECK-0009 §2.3, one block each. A Well Core x holds x cores, 1, 2, 4, 8, 16 or 32, the six steps of a gravity well, and each size is its own block. Turned about Y it is the same recipe; on its side it is another arrangement and compiles nothing. A Well Core is a block, not a well.

Its §8.21 writes down arkinox's ruling of 2026-12-31 on the **Wells**, the second step of the gravity well's blueprint: six game recipes, each a Well Core x in a 5 by 5 by 5 build of Coil, Cobaltine and Chromeblade, the same from every side, that yield one Well x, made blocks 78 to 83 of DECK-0009 §2.3. A Well x is what a gravity well of x cores is placed from (§8.12.3), and picking the well up gives the Well x back, because its entry carries `["from", "well"]` (§8.12.4). Otherwise the well is unchanged: the same entry in its owner's bag of the room, read the same way by every reader. The six are shown and taught as one blueprint, the **Gravity Well**, whose middle cell is a slot for any Well Core (arkinox, 2026-12-31); each keeps its own arrangement, key and yield.

**Defined here:**

| Thing | Value |
|---|---|
| The arrangement | what a smash compiles: the group of occupied cells connected to the block hit, through faces, edges and corners, gathered within a window of `2N − 1` cells on each axis around it, where the reach `N` is 16 with the Compiler and 3 bare-handed (§4.1). It counts only when no other block touches it (faces, edges or corners) and it is at most `N` cells on every axis, and then whichever of its blocks was struck (§4.2) |
| The encoding | `CYBERSPACE_BLUEPRINT_V1`, the box's size along X, Z and Y (one byte each), then two bytes per cell of the box in scan order (Y outermost, then Z, then X fastest), 0 for empty; a location lock appends the 32-byte region key (§3) |
| The key | PBKDF2-HMAC-SHA256 of the encoding, salt `CYBERSPACE_BLUEPRINT_V1`, 500,000 rounds, 32 bytes (§3.4) |
| The lookup | SHA-256 of the key, 64 lowercase hex (§3.4) |
| The record | `kind 33343`, addressable, `d` = the lookup, signed by the creator; `content` the public sheet (shape, revealed blocks, settings, prize hints); the prize sealed with the key in an `encrypted` tag (§5) |
| The card | `kind 3343`, a bag item or chest entry, signed by whoever placed it, whose `content` is the creator's signed record (§7) |
| The Compiler | a held tool, kept on the device, made only from its own recipe; it extends a smash's reach from 3 to 16 (§8) |
| A starter recipe | a blueprint whose record reveals every block, so that its arrangement is public (§8.4) |
| A game recipe | a starter recipe this DECK defines, which every client knows built in and which alone may yield a tool or a made block: the Compiler's (§8.3), the Quarry Charge's (§8.5), the Aurora's (§8.7), the Swarm Pod's (§8.9), the Missile's (§8.10), the Missile Battery's (§8.13), Quarry Charge+'s (§8.17), the nine materials' (§8.18), the six Well Cores' (§8.20) and the six Wells' (§8.21) |
| The Aurora | a held item from its own recipe; placed, it sets the sky of its height 12 room to a gradient in its owner's colour until its owner picks it up (§8.8) |
| The Aurora entry | `kind 3344`, an item signed by the owner in the owner's bag of the room (`kind 33330`, `d` = the room's height 12 `lookup_id`, sealed with the room's region key), never published on its own; at most one per owner for a room and its twin together, replaced in the bag by every colour change, marked picked up by a pick-up and never removed (§8.8.4, §8.8.6). Placing is publishing the bag with the entry added, and nothing else (§8.8.3) |
| The placement time | `placed`, the `created_at` of the entry that placed an Aurora, carried forward by every colour change; the signer's own claim, which can be backdated (§8.8.4) |
| The first Aurora | of a room's standing, valid Auroras that the viewer has not muted, the one with the earliest placement time, then the lower owner pubkey; the sky every viewer without an Aurora of their own in the room sees (§8.8.8) |
| The Swarm Pod and missiles | a held tool and a count of missiles for it: the pod from its own recipe, and missiles from the Missile's or the Missile Battery's, recipes which only the Compiler compiles; how they behave is the client's (§8.9 to §8.11, §8.13) |
| The gravity well | a well of 1, 2, 4, 8, 16 or 32 Singularity cores (block 196) in one cell of a height 12 room, placed from a Well of that size, its entry then carrying the optional `["from", "well"]` (§8.12.4, §8.21), pulling walkers in its plane and room toward its centre: radius `32 × cores` gibsons, a solid core of radius `cores` gibsons, a strength of 0.5, 1 or 2 times the client's gravity, a linear fade from the core's surface to 0 at the radius, summed over wells, with the world's gravity faded under them; the walker's up follows the pull (§8.12) |
| The gravity well entry | `kind 3345`, an item signed by the owner in the owner's bag of the room, never published on its own, with `C`, `cores`, `strength` and `placed`, and `["from", "well"]` when placed from a Well; marked picked up and never removed; an owner may have many (§8.12.4) |
| A Well Core | a made block, 72 to 77 (DECK-0009 §2.3), compiled from a full box of 1, 2, 4, 8, 16 or 32 Singularity cores standing upright on a square footprint, one block per compile; a block, not a well (§8.20) |
| A Well | a made block, 78 to 83 (DECK-0009 §2.3), compiled from a Well Core in its build of 6 Coil, 20 Cobaltine and 90 Chromeblade, one per compile; placed, it is a gravity well of its size, and picked up it is a Well again (§8.21) |
| The Gravity Well | the six Wells' recipes as one blueprint, its middle cell a slot that takes any Well Core; how the Wells are shown and taught, never a key or a lookup of its own (§8.21) |
| The Region Marker | a held item; placed, it names the room of its tier and that room's twin with its owner's title until its owner picks it up: a Chunk (height 5), a Quarter (8), a Grid (12) or a Strata (16). A viewer sees their own, else by the Stack without the home: follows first, then everyone, the earliest placed first among equals (§8.19) |
| The Marker entry | `kind 3346`, an item signed by the owner in the owner's bag of the room, never published on its own, with `tier` (`"5"`, `"8"`, `"12"` or `"16"`, the height of the room whose bag holds it), `C`, `title` (1 to 32 characters) and `placed`, and the description (up to 280 characters) in `content`; at most one per owner for a room and its twin; an edit keeps `placed`; marked picked up and never removed (§8.19.4). Muted one owner and room at a time with the private mute tag `["marker", <owner>, <lookup_id>]` (§8.19.8). With a `tier` of `"20"`, `"24"` or `"30"` in its owner's Grid bag it is a sign, drawn only beside a verified name record (§8.19.12.4) |
| The name record | `kind 33346`, the one placed thing published on its own: addressable, signed by the owner, `d` = `SHA256("CYBERSPACE_NAME_LOOKUP_V1" \|\| u8(tier) \|\| base)`, with `tier` (`"20"`, `"24"` or `"30"`), `base`, `title`, `placed`, the description in `content`, and a name proof in `proof`, `mn` and `mp`: residue openings over the region's integer, seeded by the claimant, the region and the title. Readers order a region's records by the Stack and show the first whose proof passes (§8.19.12) |

## Terms

- **Cell, block id:** as DECK-0009 §2.1 and §2.3 define them. A cell is one gibson. A block id is a global id from 0 to 65535, and 0 is empty.
- **Changed:** a cell whose value, as the smasher's client resolves it, differs from the generated ground's value there (DECK-0009 §3), the ground of an unsurveyed chunk being empty: a block placed in empty space, or a block put in place of the ground's. A cell whose value is the ground's own is **natural**.
- **Occupied:** a cell whose block id, as the smasher's client resolves it, is not 0. That is the cell's value under the Stack (DECK-0009 §7), with the smasher's own changes that are not yet published applied on top. Every nonzero id is occupied, liquids and unknown ids included. A cell of an unsurveyed chunk with no placed block is empty.
- **Touching:** two cells touch when they differ by at most 1 on each axis and are not the same cell: through a face, an edge or a corner. Each cell touches 26 others.
- **Hit cell:** the occupied cell the Compiler is aimed at when a smash strikes.
- **Reach:** `N`, the most cells on each axis an arrangement a smash compiles may have: 16 with the Compiler, 3 with a bare hand (§4.1, §8.2).
- **Window:** the `2N − 1` by `2N − 1` by `2N − 1` cells centred on the hit cell (§4.1).
- **Group:** the occupied cells connected to the hit cell through touching occupied cells inside the window (§4.1).
- **Box:** the smallest axis-aligned box of cells that holds the group, or that holds an arrangement. An arrangement's box is at most 16 cells on each axis.
- **Isolated:** a group is isolated when no block outside it touches any of its blocks, through a face, an edge or a corner (§4.2).
- **Arrangement:** a box and the block id of every cell in it, 0 for the cells it leaves empty. A smash produces one when its group is the arrangement (§4.2); a creator composes one in BUILD mode.
- **Scan order:** the order in which the cells of a box are read: Y outermost, from the lowest layer to the highest; within each layer Z from minus to plus; within each row X from minus to plus (§3.2).
- **Encoding, key, lookup:** the bytes, the 32-byte secret and the public 32-byte hash of §3.
- **Lock:** a blueprint's third setting, `standard` or `location` (§3.5).
- **Record:** a `kind 33343` event (§5).
- **Sheet:** the public JSON object in a record's `content`: the shape, the revealed blocks and the settings (§5.3).
- **Prize:** the thing a record seals with the key: a SNO object, or a tool (§5.5).
- **Creator:** the identity whose signature a record carries.
- **Card:** a `kind 3343` item that carries a record (§7).
- **Placer:** whoever placed a card: the signer of the bag, room bag or chest that holds it (§7.2). A client shows the placer as "left here by" when the placer is not the creator.
- **Smasher:** the identity whose client performs a smash.

## 1. Overview (non-normative)

| Kind | Name | Published? | Signed by |
|---|---|---|---|
| `33343` | blueprint record | yes, in public, addressable by `(creator, 33343, lookup)` | the creator |
| `3343` | card | never on its own: inline in a bag, a room bag or a chest, or in a sealed entry (`kind 33335`) | the placer |
| `3344` | the Aurora entry (§8.8) | never on its own: inline in its owner's bag of the room (`kind 33330`), sealed with the room's key | the owner |
| `3345` | the gravity well entry (§8.12) | never on its own: inline in its owner's bag of the room (`kind 33330`), sealed with the room's key | the owner |

The life of a blueprint, in the client this DECK was written for:

1. **Make.** A creator opens the BLUEPRINT tool in BUILD mode. They compose an arrangement in a 16 by 16 by 16 cage marked with the world's axes, or capture an isolated build from TERRAIN. They pick a prize, usually a shard from the workshop. They set the three settings. The client makes the key and the lookup, seals the prize with the key, and publishes the record. Nothing about the hidden blocks leaves the device.
2. **Place.** Creating and placing are separate steps. The creator leaves cards for the blueprint wherever they like: at a place, like a message, sealed to that region as all v2 content is; inside a chest; or behind a door. A blueprint may have no card at all, and then people learn of it only from a feed (§5.7) or by building its shape.
3. **Find.** Someone walks up to a card, or opens the chest or the door, and takes a copy. The card stays for the next person. It shows the shape as smoke, the blocks the creator revealed, the prize as far as the creator revealed it, and the lock.
4. **Build.** The finder gathers the blocks and builds the arrangement in open air, facing the way it must face, with nothing touching it.
5. **Smash.** The finder smashes it with the Compiler. The blocks always shatter. The client gathers what it smashed, checks that it is isolated, makes the key and the lookup, and asks relays for records with that lookup. Every prize that opens appears where the build was, as a floating toy to collect, the way a chest's contents appear. If none does, the blocks are spent.
6. **Again.** The key never changes, so anyone can build the same arrangement again, as many times as they like, and each time it yields again.

Nothing here changes the movement chain, and nothing is checked by a server. A record proves that its creator knew the arrangement, because only the arrangement's key can seal a prize that opens with it. A client that does not implement this DECK skips both kinds.

## 2. One blueprint, three settings (normative)

There is one blueprint data model. Blueprints have no categories and no types: every record has the same fields (§5) and is found, built and unsealed the same way. A blueprint differs from another only in its arrangement, its prize and its three settings:

| Setting | Choices | Where it is written |
|---|---|---|
| **1. Recipe reveal** | The shape is always shown: every occupied cell of the box, as smoke. The creator reveals anywhere from none to all of the blocks, each block on its own. | the sheet's `pal` and `cells` (§5.3) |
| **2. Prize reveal** | `hidden`: nothing beyond the blueprint's title (and the prize's name, if the creator shows it). `description`: a line or two of text. `silhouette`: flat outlines of the prize. `render`: flat pictures of the prize. Silhouettes and renders are drawn at publish time, along X, along Y, along Z, or isometric, in any of those views the creator picks. | the sheet's `prize` (§5.3) |
| **3. Lock** | `standard`: the blocks are the lock. `location`: the blocks must be built inside one region of a stated height, and that region's key is part of the key. | the sheet's `lock` and `height` (§5.3), and the encoding (§3.5) |

A client MAY offer its user any way of choosing which blocks to reveal. ONOSENDAI's BLUEPRINT tool offers an eye toggle per block type, a tap per block, and a "reveal about N% at random" shortcut, with everything revealed at the start (arkinox, 2026-11-27). Whatever the controls, what is written is one choice per occupied cell: revealed or hidden.

Paid blueprints, locks shared with a crew, and a turnable model of the prize are not part of this revision (§13).

## 3. The arrangement is the key (normative)

### 3.1 World axes

An arrangement is read in cyberspace's absolute axes, X, Y and Z of `CYBERSPACE_V2.md` §2, with no search over turns or mirror images. The same shape turned a quarter turn about any axis, or mirrored, is a different arrangement with a different key. Position never matters: every cell is taken relative to the box (§3.2), so a standard blueprint can be built anywhere in either plane.

The black sun lies along +Z. A player's frame of gravity, such as walking up a wall, never changes the world axes. A client that shows a blueprint SHOULD show the XYZ compass, with the black sun past +Z, on every view of it: the card, the sheet, the stencil, the build cage and the HUD while a blueprint or the Compiler is in hand. The puzzle is which blocks go where, never which way the build faces (arkinox, 2026-11-26).

### 3.2 The box and the scan

The **box** of an arrangement is the smallest axis-aligned box of cells that holds every occupied cell. Its size is `sx`, `sy` and `sz` cells along X, Y and Z, each from 1 to 16. A cell of the box is named by its offsets `(x, y, z)` from the box's lowest corner, each from 0 to its side minus 1. Every face of the box holds at least one occupied cell, because the box is the smallest one.

The cells of the box are read in **scan order**: Y outermost, then Z, then X fastest.

```
for y in 0 .. sy - 1:
  for z in 0 .. sz - 1:
    for x in 0 .. sx - 1:
      read cell (x, y, z)
```

The cell `(x, y, z)` is therefore the `x + sx * (z + sz * y)`-th cell read, counting from 0. This is the order DECK-0009 §2.2 uses for the cells of a chunk, with the box's sides in place of 32. **Every cell of the box is read, the empty ones included**, as 0, so that a hollow arrangement and a solid one differ.

### 3.3 The encoding

The **encoding** of an arrangement is these bytes, in this order:

| Bytes | Value |
|---|---|
| 23 | the domain label and version: the ASCII bytes of `CYBERSPACE_BLUEPRINT_V1` |
| 1 | `sx`, the box's size along X, 1 to 16 |
| 1 | `sz`, the box's size along Z, 1 to 16 |
| 1 | `sy`, the box's size along Y, 1 to 16 |
| 2 per cell | the block id of every cell of the box in scan order (§3.2), as an unsigned 16-bit big-endian integer; 0 for an empty cell |
| 32 | a location lock only (§3.5): the region key |

The sizes are written in the order X, Z, Y, from the fastest axis of the scan to the slowest. A standard encoding is `26 + 2 × sx × sy × sz` bytes long and a location encoding 32 bytes longer, so the two can never be equal. The shortest encoding, one block, is 28 bytes; the longest, a full 16 by 16 by 16 box with a location lock, is 8,250 bytes.

Every block id is written as it is, natural, made, special or unknown (DECK-0009 §2.3). An implementation MUST NOT map an id it does not know to another id.

For example, the Compiler's recipe (§8.3) has a box of 3 by 3 by 1 (`sx` 3, `sy` 3, `sz` 1) and encodes to 44 bytes:

```
435942455253504143455f424c55455052494e545f5631   CYBERSPACE_BLUEPRINT_V1
03 01 03                                         sx, sz, sy
0000 0028 0000                                   y = 0, z = 0: x = 0, 1, 2
0000 0028 0000                                   y = 1, z = 0
0005 002a 0005                                   y = 2, z = 0
```

### 3.4 The key and the lookup

```
key    = PBKDF2-HMAC-SHA256(password = encoding,
                            salt     = ASCII("CYBERSPACE_BLUEPRINT_V1"),
                            rounds   = 500000,
                            length   = 32 bytes)
lookup = SHA-256(key)
```

- PBKDF2 is the function of RFC 8018 §5.2 with HMAC-SHA256 as its pseudorandom function. The encoding is its password and the 23 bytes of the domain label are its salt. WebCrypto's `deriveBits` with `{name: "PBKDF2", hash: "SHA-256", salt, iterations: 500000}` and a length of 256 bits computes it, and so does `hashlib.pbkdf2_hmac("sha256", encoding, salt, 500000, 32)`.
- There is no per-blueprint salt. The salt is the domain label and version, the same for every blueprint of this version, because the arrangement alone must find the blueprint.
- The round count is fixed by the version. A different count, a different salt or a different encoding is a new version, with a new domain label, and the two versions' keys never meet.
- The lookup is the SHA-256 of the 32 key bytes, written as 64 lowercase hex characters wherever a tag carries it.
- The key is a secret. It is the AES-256-GCM key of the prize (§5.5) and nothing else in this DECK. A client MUST NOT publish it.

This is the shape of `CYBERSPACE_V2.md` §7.2: a key that takes work to compute from its preimage, and a lookup that is safe to publish because it does not give the key back.

For the Compiler's recipe: key `593eabd69f12d642d07764e4a7599d1ce1aa1f75912928ef892dfdead5821e77`, lookup `84b131f9c9fd4fe30f118e8c115e7dfd86c7debd3d2f7cef26ddddae053f8564`.

### 3.5 The location lock

A blueprint with a **location lock** must be built inside one aligned region (`CYBERSPACE_V2.md` §4) of a height `h` that its record states (§5.3), from 1 to 85: the cube of `2^h` cells on each axis, the same height on all three axes, as a bag's region is (`CYBERSPACE_V2.md` §7.6). Its encoding is the standard encoding followed by the 32 bytes of that region's key, the `location_decryption_key` of `CYBERSPACE_V2.md` §7.2. The key and the lookup are then made from that longer encoding exactly as §3.4 says. The region key is the same in a region and its twin, so a location-locked blueprint can be built in either plane of its region.

- **Where the box must be.** The region is the region of height `h` that holds every cell of the box, in world coordinates. For a smashed group, a cell at window offset `o` on an axis has the world coordinate `(hit − (N − 1) + o) mod 2^85` on that axis (§4.1). A box that crosses a border of the regions of height `h` lies in no single region of that height, and has no location encoding at that height. A box that wraps past the end of an axis crosses a border at every height below 85.
- **Making one.** A creator's client takes the region of height `h` that holds the box where the creator composed or captured it, or one the creator names, and makes the key from the standard encoding and that region's key.
- **Smashing.** A smasher's client computes the standard key of every arrangement it smashes. It SHOULD also compute a location key at every height `h` named by a location-locked record its user holds a card for, when the box lies in one region of that height, and MAY compute one at other heights. Each costs one more PBKDF2 (§3.6), and the region key itself costs work that grows with the height (`CYBERSPACE_V2.md` §7.1). A client MAY bound how many heights it tries for one smash, and MAY decline a height whose region key it cannot compute in reasonable time; a card that names such a height is still read and shown. A creator SHOULD choose a height that builders' clients can compute.
- **What the record says.** The record states the height and never the region. A creator who wants finders to know where to build says so in the prize's description, or leaves the card near the place.

A location lock asks whether the builder knows the region's key and built there. Like every region key, the key costs the same to compute from anywhere (`CYBERSPACE_V2.md` §7.1), so a location lock proves knowledge, not travel (§12).

### 3.6 Why these choices (non-normative)

- **Slow on purpose.** The lookup is public, so anyone can test a guess at home: guess an arrangement, make its key and its lookup, and ask a relay. The only brake on guessing is the time a key takes. PBKDF2-SHA256 at 500,000 rounds is built into every browser (WebCrypto), so it needs no dependency. Measured on 2026-11-26: 110 to 130 milliseconds per key in headless Chrome on an AMD Ryzen 7 6800H, and about 90 milliseconds in Node 22 on the same machine; a phone should take roughly 0.3 to 0.8 seconds. An honest builder pays that once per smash, under the shatter. A guesser pays it for every guess.
- **Not memory-hard.** A graphics card runs PBKDF2 far faster than a phone. Public password-cracking benchmarks scaled to 500,000 rounds put one high-end GPU at roughly 15,000 to 20,000 keys a second, and a rented rig of eight at roughly 140,000. §12 has what that means for how much a creator hides.
- **No per-blueprint salt.** Nothing but the arrangement can go into the key, or the build could not find its blueprint. So two creators who publish the same arrangement share a key and a lookup, and a smasher unseals both (§6.2). And someone may compute the keys of small, common shapes once and keep a table. Both are accepted (arkinox, 2026-11-26: "allow all").
- **World axes, no turns.** Searching all 24 turns and keeping the first encoding would make orientation a guess for the creator and cost 24 times the work for every smash. One fixed frame keeps one simple rule, and the compass on every surface keeps it fair.
- **Empty cells are read.** Without them, a hollow cube and a solid one with the same outer cells would share a key.
- **Two bytes per id.** Block ids run to 65535 (DECK-0009 §2.3), so one byte could not carry the extension space.

## 4. The smash (normative)

A **smash** is the Compiler, or a bare hand (§8.2), striking a block. It always deletes blocks, and it unseals a prize only when what it gathered was an arrangement whose lookup finds a record. The owner's rule (arkinox, 2026-11-27): "you shouldn't have to strike a specific block in your construction to compile it properly. if the construction is correct, hitting any block should succeed".

### 4.1 The reach, the window and the group

1. The **hit cell** `(hx, hy, hz)`, in plane `P`, is the occupied cell the smash strikes.
2. The **reach** `N` is 16 for a smash with the Compiler and 3 for a bare-hand smash (§8.2). It is the most cells on each axis that an arrangement the smash compiles may have.
3. The **window** is every cell of plane `P` whose coordinate on each axis is within `N − 1` of the hit's: `hx − (N − 1)` to `hx + (N − 1)`, and likewise for Y and Z. That is `2N − 1` cells on each axis, 31 with the Compiler and 5 bare-handed, with the hit cell at its centre. Coordinates are taken modulo 2^85 on each axis, so a window may cross the end of an axis, as the ground does (DECK-0009 §3.4). An implementation works in **window offsets**, `(coordinate − (hit − (N − 1))) mod 2^85`, which run from 0 to `2N − 2` inside the window.
4. The **group** is the set of occupied cells that can be reached from the hit cell by steps from a cell to a touching occupied cell (through a face, an edge or a corner), every step staying inside the window. The hit cell is in the group. Natural blocks of the ground and placed blocks count alike, whoever placed them (arkinox, 2026-11-26).

**Why the window is big enough.** A connected set of occupied cells that holds the hit cell and is at most `N` cells long on an axis reaches at most `N − 1` cells from the hit on that axis, in either direction. So the window holds every such set whole, wherever in it the hit cell is, and the group contains it.

The group's box (§3.2) is computed in window offsets.

### 4.2 The arrangement

The group is the 26-connected component (through faces, edges and corners) of occupied cells that holds the struck block, as far as the window reaches (§4.1). It is **isolated** when no other block touches any of its blocks on a face, an edge or a corner. A block near the group that touches none of its blocks does not matter, even inside the box around the group grown by one cell (arkinox: isolated means touching no other block, through faces, edges or corners). Inside the window the group already holds every block that touches it, so a block that spoils isolation is always one just outside the window; those cells are read too.

The group is the **arrangement** when both of these hold:

1. it is isolated;
2. its box is at most `N` cells on every axis; and
3. at least one of its blocks is changed (Terms): it differs from the generated ground (arkinox, 2026-11-28).

Whichever of its cells was struck, a construction that is isolated (no other block touches it) and is at most `N` cells on every axis is gathered whole (§4.1), and nothing else joins it, because nothing else touches it. Its group, its box and its arrangement are therefore the same from every one of its cells, and so are its key and its lookup: striking any block of a correct construction compiles it.

**Natural ground is never a construction.** A group made only of natural blocks, such as a floating island of the ground that nobody has edited, is not an arrangement, however it is shaped: the smash compiles nothing and breaks the connected blocks within reach, as a smash without an arrangement does (§4.3). One game recipe asks for more: Mossweave's is a construction only where every one of its cells is changed (§8.18). Natural blocks still count as part of a construction that holds at least one changed block: a recipe built so that one of its cells is a natural block of the ground, the rest placed around it, is an arrangement, and the natural block is read with its own id like any other.

Otherwise there is no arrangement: no encoding, no key, no lookup, and nothing compiles. This covers every way a build can fail:

- **Something touches it.** A block that touches the build through a face, an edge or a corner is in the group whenever it is inside the window. It is written into the arrangement, which is then a different arrangement, and its key will not match. A build that rests on the ground takes some ground into its group in the same way, and is usually no longer isolated or no longer within the reach.
- **Something sits close, but touches nothing.** That is no failure. A block in a notch of the build, or one a cell away from a face of it, that touches none of its blocks is not in the group, and the build is still isolated and still compiles.
- **It is too large.** A group longer than `N` cells on an axis is not an arrangement, even when it is isolated. A build that runs past the window leaves an occupied cell just outside the window touching the group, so that group is not isolated either.

Blueprints are therefore built in open air: above surveyed ground, inside a chunk nobody has surveyed, or on a scaffold mined away before the smash. TERRAIN keeps placed blocks where they are without support, so a floating build stays put.

A smasher's client decides occupancy from what it resolves (Terms, Occupied). Two smashers whose Stacks differ can see different blocks around the same build, and one of them may find an arrangement where the other does not. Each smash is decided by its own smasher's view.

### 4.3 What a smash writes

1. **With an arrangement, the arrangement goes.** Every cell of the arrangement becomes empty for the smasher, written in the smasher's own block layer under the writing rules of DECK-0009 §5.4. A cell that the smasher's own change decides, and that would resolve to empty without that change, goes back to no change (`null`); when the smasher's block there was never published, its placing and the smash fold together and nothing about the cell is published at all. Every other cell becomes a change to 0: a cell of the ground, a block someone else placed, or the smasher's block over something else. An arrangement that spans several chunks changes the smasher's layer in each of them. Nothing changes anyone else's layer (DECK-0009 §7): the blocks disappear for the smasher and for readers who rank the smasher above whoever placed them.
2. **Without an arrangement, nothing compiles, and the smash still deletes.** A smash always deletes blocks (arkinox, 2026-11-26), but which blocks a smash without an arrangement deletes is the client's, and not part of this DECK. Whatever it deletes is written as point 1 says. (Non-normative: a client might delete the part of the group near the hit, so that a mistaken build is spent; ONOSENDAI's fallback is described in its own code.)
3. **The prize, if any, is the smasher's.** What a smash yields is kept on the smasher's device (§6.3, §9). A smash publishes nothing beyond the layer change.
4. **Always.** Blocks are deleted whether or not there was an arrangement and whether or not a record was found. A client MUST NOT restore them because nothing compiled.

A client SHOULD let its user cancel before the strike (letting go of the hold) with nothing spent, and MUST NOT offer to undo a smash after the strike.

### 4.4 Nothing before the smash

A client MUST NOT tell its user, before a smash strikes, anything about what the smash would take or yield: not whether the group is isolated, not whether its arrangement matches a record or a card, not a count of missing or wrong blocks, not an outline of the group (arkinox, 2026-11-26). The user commits the blocks before learning.

A client MAY show, at any time, the build cage and stencil of a card its user holds (§7.4), which draw only what the card already reveals.

**Makers are not solvers.** This rule governs a smash, which is how a solver tests a build. It does not govern a maker's authoring tool. A client's BLUEPRINT tool (§1) MAY tell a maker whether a build they are capturing from the world is isolated, and what its group, box and arrangement are, because capturing leaves the blocks in place, smashes nothing and unseals nothing, and the maker is making the arrangement, not guessing it. A client MUST NOT offer that check as a way to test a build against a record or a card, and MUST NOT make the key or the lookup of a captured build before its maker chooses to publish it, so that the authoring tool cannot serve as the pre-check this section forbids.

### 4.5 Finding the record

After the strike, when the group is the arrangement (§4.2), the smasher's client:

1. makes the encoding (§3.3), the key and the lookup (§3.4), and any location keys and lookups it tries (§3.5);
2. looks for each lookup among the game recipes (§8.4), the records of the cards its user holds and the starter recipes it knows;
3. asks the relays it reads for `{"kinds": [33343], "#d": ["<lookup>", ...]}`;
4. unseals what it finds, as §6 says.

The key takes a fraction of a second to make. ONOSENDAI makes it during the shatter animation, and shows COMPILING if the answer has not come by the end of it.

**Offline.** When no relay can be reached, the blocks are still gone. The client SHOULD keep the lookup, the key and the place in a log on the device, never published, ask again when a relay answers, and say so to its user. It MAY drop the log entry once a relay has answered with no record.

## 5. The blueprint record: `kind 33343` (normative)

### 5.1 The event

| Field or tag | Value |
|---|---|
| `kind` | `33343`. NIP-01 addressable: a relay keeps the newest event per `(pubkey, kind, d)`, so one creator has at most one record per lookup, and publishing again revises it |
| `pubkey` | the creator |
| `content` | the sheet (§5.3), serialized as JSON |
| `["d", "<lookup>"]` | exactly one. The lookup of §3.4, 64 lowercase hex |
| `["version", "1"]` | exactly one. The encoding, key and record rules of this revision. A reader MUST ignore a record whose version it does not know |
| `["encrypted", "aes-256-gcm", "<payload>", "cyberspace:blueprint"]` | exactly one. The prize, sealed with the key (§5.5). The fourth element says that the key is made by building, and a reader MUST NOT make a network request for it |
| `["title", "<name>"]` | OPTIONAL, at most one. The blueprint's name, at most 64 characters. A reader shows `blueprint` when it is absent or empty |
| `["alt", "<text>"]` | OPTIONAL, at most one. A NIP-31 description for clients that do not know the kind, at most 280 bytes, such as `A Cyberspace blueprint. Build it to find out what it makes: https://onosendai.tech` |
| `["no-broadcast"]` | OPTIONAL. The creator asks feeds not to list the record (`CYBERSPACE_V2.md` §8.13, and §5.7 below) |

A writer MUST NOT add a `C`, a height tag (`H` or `h`), a `hint`, sector tags, `contents` or NIP-70's `-`. A record is public and says nothing about where it may be built or where its cards are.

**No other tags (normative).** A record carries the tags of the table above and no others, each at most once, each with exactly the elements the table shows: two for `d`, `version`, `title` and `alt`, four for `encrypted`, and one for `no-broadcast`. A writer MUST NOT add any other tag, a `client` tag included, and a reader MUST drop a record that carries one, or that carries a listed tag with more or fewer elements. Every tag a reader would ignore is room that nothing bounds, and a record padded there could grow past every limit below once it is copied into a card (§5.2). A `no-broadcast` tag with further elements still means what `CYBERSPACE_V2.md` §8.13 says it means wherever else it appears; on a record, this DECK's stricter rule makes it invalid.

The record is signed by the creator's identity. Records are made rarely, and the signature is the creator's credit wherever the record travels, so a builder key (DECK-0009 §4) does not sign one.

### 5.2 Size

**The canonical serialization.** A record's **canonical serialization** is the serialization of DECK-0009 §5.5: the event object as compact JSON in UTF-8, with exactly the keys `id`, `pubkey`, `created_at`, `kind`, `tags`, `content` and `sig` in that order, no whitespace, and strings escaped as NIP-01 escapes them for the id. Because the free text of a record holds no control characters (§5.3), that escaping writes only `\"` for a quotation mark and `\\` for a backslash, and every other character as itself, non-ASCII characters as their UTF-8 bytes. That is what JavaScript's `JSON.stringify` writes. A library that escapes non-ASCII characters by default, such as Python's `json` with `ensure_ascii`, must be told not to.

**The cap.** A writer MUST NOT sign a record whose canonical serialization is longer than 98,304 bytes. A reader MUST drop a longer one. A writer that cannot fit a record MUST refuse it and say why, for example that the prize or its pictures are too large.

**Why every card fits (non-normative arithmetic).** A card carries its record's canonical serialization, byte for byte, as its `content` (§7.1). When the card is itself serialized, NIP-01 escapes each quotation mark and backslash of that `content` once more, adding one byte for each. The rules above bound how many there can be:

- The structure of a record with every tag and every field present, a full palette and four views, holds 148 quotation marks and backslashes once serialized.
- Free text adds the most when it is made entirely of quotation marks. A `title` (64 characters) or `alt` (280 bytes) quotation mark is written `\"` in the record, 2 escapable bytes. A prize `text` (280 characters) or `name` (64 characters) quotation mark sits inside the sheet inside `content`, and is written `\\\"` in the record, 4 escapable bytes. That is at most 2 × (64 + 280) + 4 × (280 + 64) = 2,064 bytes.
- So a card adds at most 148 + 2,064 = 2,212 bytes of escapes to its record, plus at most 496 bytes of its own fields (`id`, `pubkey`, `created_at`, `kind`, `sig`, `C`, `-` and a lineage `d`).
- A card of a record at the cap is therefore at most 98,304 + 2,212 + 496 = 101,012 bytes. That fits a chest, whose contents may be 131,072 bytes (DECK-0004 §3.2), with 30,058 to spare.
- Sealed alone in a sealed entry, those 101,012 bytes become 101,040 with the AES-GCM nonce and tag, 134,720 in base64, and a `kind 33335` event of 135,342 bytes with the fixed preview sentence: under the 240,000-byte guard (`CYBERSPACE_V2.md` §7.6) by 104,658.

The arithmetic holds because nothing in a record is unbounded free text: unknown tags and fields are forbidden (§5.1, §5.3), the four free-text values are bounded, every other value is hex, digits, a fixed word, base64 or a base64 data URI, and the sheet and the card's `content` are written without needless escapes (§5.3, §7.1). The `size_bounds` section of `blueprints-vectors.json` builds this worst case and gives each of these numbers.

### 5.3 The sheet

The sheet is a JSON object, UTF-8, with the fields below and no others. A reader MUST drop a record whose sheet, `size` or `prize` has a field not listed here (§5.1 gives the reason).

| Field | Value |
|---|---|
| `size` | an object `{"x": sx, "y": sy, "z": sz}`: the box's size along each axis, each an integer from 1 to 16 |
| `pal` | the palette: an array of 1 to 256 distinct entries. `0` is an empty cell. `null` is an occupied cell whose block is hidden, drawn as smoke. Any other entry is a revealed block id, an integer from 1 to 65535 |
| `cells` | a runs array (below) of `sx × sy × sz` palette indices, one per cell of the box in scan order (§3.2) |
| `lock` | `"standard"` or `"location"` |
| `height` | present exactly when `lock` is `"location"`: the region height of §3.5, an integer from 1 to 85 |
| `prize` | the prize reveal: an object with the fields below |

**Integers.** Every integer in the sheet (in `size`, `pal`, `cells` and `height`) MUST be a JSON number written as an optional `-` and decimal digits, with no leading zero, no fraction, no exponent and not `-0`. A reader whose parser reads `1.0` and `1` alike MUST check the text, or reject what its parser cannot tell apart.

**Free text.** The record's free text is the `title` and `alt` tags and the prize's `text` and `name`. It MUST NOT contain a control character (U+0000 to U+001F, or U+007F) or a lone surrogate, and a reader MUST drop a record whose free text does.

**Written plainly (normative).** `content` MUST be the sheet written as compact JSON: no whitespace outside strings, each field at most once, and in strings no escape other than `\"` and `\\`. A reader checks this by parsing the sheet and writing it back compactly, with its fields in the order they appeared and strings escaped that way: the result MUST equal `content` byte for byte, and a reader MUST drop the record otherwise. JavaScript's `JSON.stringify` writes exactly this form for any sheet that obeys the free-text rule.

**Runs.** `cells` is a runs array in the encoding DECK-0003 §1.4a uses for `facecolors`: a non-negative entry is a value, and a negative entry `−N` means N more copies of the value expanded just before it, so two negative entries in a row repeat the same value. The first entry MUST be non-negative; every non-negative entry MUST be below the length of `pal`; and the array MUST expand to exactly `sx × sy × sz` values. A reader MUST check the length while it expands and MUST reject the sheet at the first entry that would pass it, so that an array such as `[0, -1000000000]` costs nothing. A writer MUST write the shortest form, as DECK-0003 §1.4a requires: every run of two or more equal values as the value followed by one negative entry, never a value written twice in a row and never two negative entries in a row, so that a sheet has one spelling. A reader MUST accept any well-formed array.

**The recipe reveal.** Each cell of the box reads as `pal[index]`: empty, hidden or revealed. The occupied cells (hidden or revealed) are the shape, which is always public. A writer:

- MUST write every cell that the arrangement leaves empty as `0`, and every occupied cell as either `null` or its own block id. The shape is therefore exactly the arrangement's occupied cells.
- MUST NOT put in `pal` an id that no cell uses, and MUST NOT write a hidden cell's id anywhere in the record. A palette entry for an unused id would tell finders that a hidden block is of that kind.
- SHOULD order `pal` as `0` (if any cell is empty), then `null` (if any cell is hidden), then the revealed ids in ascending order, so that the palette's order says nothing about where the hidden cells are.

A fully revealed sheet has no `null`, and its cells are the whole arrangement (§8.4).

**The prize reveal.** The `prize` object:

| Field | Value |
|---|---|
| `reveal` | `"hidden"`, `"description"`, `"silhouette"` or `"render"` |
| `text` | the creator's words about the prize, at most 280 characters. Required for `description`, OPTIONAL for `silhouette` and `render`, absent for `hidden` |
| `name` | OPTIONAL, with any `reveal`: the prize's name as the creator chooses to show it: at most 64 characters, and not empty after trimming |
| `views` | required for `silhouette` and `render`, absent otherwise: an object with one to four of the keys `"x"`, `"y"`, `"z"` and `"iso"`, each a picture of the prize as a data URI |

**The prize's name.** A writer writes `name` only when its creator chooses to show the prize's name (ONOSENDAI's BLUEPRINT tool: "Show the prize's name", off by default), and leaves it out otherwise. A reader that finds it trims it, collapses runs of whitespace to one space, and shows it as the prize's name. A `name` that is not a string, or is empty after trimming, fails the record (§5.4), as does one longer than 64 characters. When `name` is absent, a reader shows no name for the prize, and MUST NOT fill one in from anything else: the name is never derived from the sealed prize, which a reader cannot open before building, and a client that can open it (its creator's, or a smasher's after the smash) still shows the sheet's choice on the card. 

The views are drawn by the creator's client at publish time, and each is a picture of the prize in its own axes, at the orientation it will have when collected. Cyberspace is left-handed: a viewer facing the black sun, looking along +Z with +Y up, has +X on screen-right (`CYBERSPACE_V2.md` §9.4, §11.1, §11.3). Each view is fixed in both where it looks from and how it lies on the picture (normative):

| Key | View | Looking along | Screen-right | Screen-up |
|---|---|---|---|---|
| `z` | facing the sun | +Z | +X | +Y |
| `y` | from above | −Y | +X | +Z |
| `x` | from +X | −X | +Z | +Y |
| `iso` | isometric, from the (+X, +Y, −Z) octant toward the origin | the direction (−1, −1, +1) | +X runs down and to the right, +Z up and to the right | +Y straight up |

`z` is the camera of `CYBERSPACE_V2.md` §11.3 itself. `y` is that camera tipped forward a quarter turn about X so that it looks straight down. `x` is that camera turned a quarter turn about Y so that it looks along −X. `iso` is that camera turned an eighth of a turn about Y toward −X and then tipped down until it looks along (−1, −1, +1), with the three axes at equal angles to the picture.

**No mirror images (normative).** This is the rule `CYBERSPACE_V2.md` §11.1 (Drawings) sets for every picture of Cyberspace geometry, applied to prize views. Every picture MUST be a view that a viewer oriented as `CYBERSPACE_V2.md` §11.3 says could actually see after turning, never a reflection: a writer MUST NOT flip a picture left to right or top to bottom, and MUST NOT draw with a camera whose screen-right, screen-up and looking direction are mirrored from those of §11.3. A client whose graphics engine is right-handed adapts as `CYBERSPACE_V2.md` §11.4 requires, and checks its pictures against the table above. A reader draws each view as it is, and MUST NOT flip it.

A `silhouette` is a flat outline in one colour on a clear background. A `render` is a shaded picture. Each view MUST be `data:image/<png|jpeg|webp>;base64,<base64>` and at most 16,384 characters. A reader MUST NOT fetch anything a view names, and draws a view that breaks these rules as absent. A data URI travels inside the record and fetches nothing, as DECK-0004 §2.4 says of item pictures. ONOSENDAI draws 256-pixel views, a few kilobytes each.

### 5.4 Validity for readers

A reader that holds a `kind 33343` event checks it in this order, and drops it if any check fails:

1. it is authentic: its `id` and `sig` are valid (`CYBERSPACE_V2.md` §8.2);
2. it is within 98,304 bytes serialized (§5.2);
3. its tags are as §5.1 requires: exactly one `d` of 64 lowercase hex, exactly one `version` of `1`, exactly one `encrypted` whose second element is `aes-256-gcm` and whose fourth is `cyberspace:blueprint`, at most one `title` of at most 64 characters, at most one `alt` of at most 280 bytes, at most one `no-broadcast`, each with exactly the elements §5.1 gives, and no other tag;
4. its `content` parses as a JSON object with no field but those of §5.3, and writing it back as §5.3 says (Written plainly) gives `content` byte for byte;
5. its free text holds no control character and no lone surrogate (§5.3);
6. `size`, `pal` and `cells` are well formed (§5.3), and the runs expand to the box;
7. no entry of `pal` goes unused;
8. at least one cell is occupied, and the occupied cells touch every face of the box (the box is the smallest);
9. the occupied cells are connected through faces, edges and corners;
10. `lock` and `height` are as §5.3 says;
11. `prize` is as §5.3 says: `reveal` is one of the four; `text` is present, OPTIONAL or absent as `reveal` requires, and at most 280 characters; `name`, when present, is a string of at most 64 characters that is not empty after trimming; `size` and `prize` have no field but those §5.3 lists; `views` is present exactly for `silhouette` and `render`, as an object with one to four keys, each one of `x`, `y`, `z` and `iso`. A view whose value breaks the picture rules of §5.3 is drawn as absent and does not fail the record.

A record that fails is dropped alone. A reader SHOULD say that a blueprint was found and could not be read, rather than show a guess.

Checks 8 and 9 hold for every arrangement a smash can produce (§4.1, §4.2), so a record that fails them could never be built. Nothing else about a record can be checked without the key: whether its shape and its revealed blocks are true, and what its prize is, are known only to someone who has built it (§12).

### 5.5 The prize

The prize is a JSON object, UTF-8, sealed with the key under the cipher of `CYBERSPACE_V2.md` §7.6: AES-256-GCM with the 32-byte key of §3.4, a fresh 12-byte nonce for every encryption, a 16-byte tag, no additional authenticated data, and `nonce || ciphertext || tag` in standard base64 with padding, as the third element of the `encrypted` tag.

| `type` | Fields | The prize |
|---|---|---|
| `"sno"` | `payload`: a SNO object payload (DECK-0003 §1.1) | the object. A reader validates the payload as DECK-0003 §1.9 says. The pubkey that counts for its objects table (DECK-0003 §1.10) is the record's creator |
| `"tool"` | `tool`: `"compiler"`, `"quarry-charge"`, `"aurora"`, `"swarm-pod"`, `"missile"` or `"quarry-charge-plus"`; `count`: OPTIONAL, a positive integer, 1 when absent | that many of the tool: the Compiler (§8.3), Quarry Charges (§8.5), Auroras (§8.7, §8.8), Swarm Pods (§8.9), missiles (§8.10, §8.13), or Quarry Charge+ (§8.17). A tool prize is honoured only from a game recipe (§8.4) |
| `"block"` | `block`: a made block id (DECK-0009 §2.3, 64 to 191); `count`: OPTIONAL, a positive integer, 1 when absent | that many blocks of that id, into the smasher's inventory. A block prize is honoured only from a game recipe (§8.4) |

A reader MUST keep a prize whose `type` or `tool` it does not know, and say that it holds a prize it cannot show, because a later revision may define it. Other tools, and other made blocks, are for later revisions (§13).

**Tools and blocks come only from game recipes (normative).** A tool or a made block is game equipment, and anyone can publish a record. A reader MUST NOT give its user a tool or a block from a record it read from a relay or from a card, whatever the record's prize says; it treats such a prize as one it cannot show. A tool or a block comes only from a smash whose lookup is a game recipe's, out of the client's own copy of that recipe (§6.1, §8.4).

A writer MUST seal a fresh nonce every time it publishes a record, a revision included. Writers seal prizes only with the key of the record's own arrangement. A prize that does not open with the key of the lookup in `d` is not this blueprint's prize, and a reader ignores the record when unsealing (§6.1).

### 5.6 Revising and removing

A creator revises a record by publishing a newer one at the same address: the same `d`, so the same arrangement and lock. A revision may change the title, the recipe reveal, the prize reveal and the prize. A different arrangement, or a different lock, is a different blueprint with a different lookup. Cards that carry an older version keep it, and a reader MAY show the newer version it can fetch from relays at the same address, signed by the same creator (§7.2).

A creator removes a record from relays by publishing a NIP-09 deletion request with `["a", "33343:<creator>:<lookup>"]` and `["k", "33343"]`. Cards carry the record with them, so a deletion does not remove the copies people hold, and anyone who builds the arrangement and holds a card still unseals it (§6.1). Every copy of a public event outlives a deletion request.

**A deletion is not permanent (non-normative).** Everyone who holds a card holds the creator's signed record, and can publish it again to any relay that will take it; the signature still verifies, because the creator did sign it. Nothing can stop that. What a deletion request does is say what the creator wants, and clients honour it as follows:

- A client that sees a valid NIP-09 deletion request from a record's creator naming that record (by its address, or by its id) SHOULD stop listing the record in feeds (§5.7), and SHOULD NOT unseal from a copy of it that it fetched from a relay, when the copy's `created_at` is not later than the deletion request's.
- Cards a user already holds keep working. Their records still unseal, and the client MAY say that the creator has withdrawn the blueprint.
- A creator who wants a blueprint gone for good cannot have that. A creator who wants its prize to stop being given out publishes a revision (§5.6) whose prize is different, and a newer revision beats a republished older one at the same address on every relay.

### 5.7 Listing (non-normative for writers, normative for feeds)

A record is public: anyone can ask a relay for `kind 33343` and read every record's title, shape, revealed blocks and prize hints. Hidden blocks are never in a record, so this gives away exactly what the creator chose to reveal, and nothing more.

The FEED of a client that lists blueprints is a broadcaster in the sense of `CYBERSPACE_V2.md` §8.13. It SHOULD NOT list a record that carries `["no-broadcast"]`. A creator who wants a blueprint found only through its cards, or by building it, adds the tag. That is a courtesy, not privacy: the record is still on relays, and the smasher's lookup still finds it.

## 6. Unsealing (normative)

### 6.1 Which records

For each lookup it computed, the smasher's client gathers the candidate records: the records of the cards its user holds whose `d` is that lookup, the records the relays returned for it, and any record a starter recipe of its own carries (§8.4). Then it:

1. keeps only valid records (§5.4) whose `d` is the lookup;
2. keeps, per creator, the newest record by `created_at` (then the lower event id);
3. drops every record whose creator is in the smasher's mute list (`kind 10000`);
4. orders the rest (§6.2);
5. opens each record's prize with the key (§5.5), and drops a record whose prize does not open.

Every prize that opens is the smasher's. A client SHOULD show all of them, in the order of §6.2 (arkinox, 2026-11-27: several prizes from one smash should feel abundant). It MAY present them in a picker when there are more than 8. It MAY bound how many records it fetches for one lookup, to bound the work of one smash, and SHOULD then say that there are more.

The lookups of the game recipes (§8.4) are the exception. A smash whose lookup is a game recipe's yields that recipe's prize from the client's own copy of the recipe: the Compiler (§8.3), seven Quarry Charges (§8.5), an Aurora (§8.7), a Swarm Pod (§8.9), fifty missiles (§8.10) or four hundred missiles (§8.13). The client SHOULD ignore records from relays under a game recipe's lookup, so that nobody can attach a stranger's prize to every player's game recipe.

### 6.2 Order

Records are ordered by the smasher's relationship to the creator: the smasher's own records first, then those of people the smasher follows (`kind 3`), then everyone else. Within one of those, the newer `created_at` first, then the lower creator pubkey, then the lower event id, compared as lowercase hex. This is the order of the Stack (DECK-0009 §7.3) without the home, which has no meaning for a record.

Two creators publish the same lookup only when they made the same arrangement (or, for a location lock, the same arrangement in the same region). Each prize is the work of a creator who knew the arrangement, so the smasher collects each one.

### 6.3 The yield

Each unsealed prize appears to the smasher where the arrangement was, exactly as something taken from a chest appears: a small floating toy at the centre of the box (or at eye height above that spot, when the box was taller than the smasher), turning slowly, with its name. A client SHOULD keep an uncollected toy on the device, where only its user sees it, until it is collected.

**Collecting (non-normative).** The owner's rule for ONOSENDAI (2026-11-27): the smasher walks into a prize to take it, or taps it and presses TAKE, or presses COLLECT ALL to take every prize of the smash at once. Several prizes appear together, each with its creator's name, and more than 8 may open in a picker with the same three ways to take them.

A collected prize is kept on the smasher's device with the record it came from, its creator, the time and the place (§9). Nothing about it is published. A shard collected this way keeps its creator as its author, as a copied shard does. A client that later hides it, or places it, under its user's key re-keys its objects table as DECK-0004 §3.4 (Taking an object that carries its parts) says.

**Repeatable.** A blueprint yields every time its arrangement is built and smashed, by anyone, as often as they like. "One of one" is not offered, because the key never changes and the record cannot know who has built it.

## 7. The card: `kind 3343` (normative)

### 7.1 Shape

A card is a nostr event carried inline in a bag's list of entries (`CYBERSPACE_V2.md` §7.6), in a room bag (DECK-0004 §3.7.2), or in a chest (DECK-0004 §3.2), or carried in a sealed entry (`kind 33335`) of a bag or room bag. It MUST NOT be published on its own, because its `C` says where it is, and that belongs inside the key of its place.

| Field | Value |
|---|---|
| `kind` | `3343` |
| `pubkey` | the key whose signature the card carries: its placer, the signer of the bag, room bag or chest the writer puts it in |
| `content` | the record (§5), the whole signed event with its `id` and `sig`, as its canonical serialization (§5.2), byte for byte |
| `["C", "<coord_hex>"]` | the card's exact coordinate, under the rules of `CYBERSPACE_V2.md` §7.6 |
| `["-"]` | the NIP-70 protected marker. A writer MUST add it (`CYBERSPACE_V2.md` §7.6, Protected items) |
| `["d", "<64 lowercase hex>"]` | present only on a card that has been moved: the event id of its first version, its lineage (DECK-0006 §2.2) |

The card is signed by its placer, as `CYBERSPACE_V2.md` §7.6 says every item that is not a message SHOULD be. The record inside keeps the creator's own signature, so the card carries two facts that anyone can check: who made the blueprint (the record's signer) and who left this copy (the card's signer and its container's).

### 7.2 Reading a card

A reader that finds a `kind 3343` item:

1. verifies it as an item of the bag or chest it is in (`CYBERSPACE_V2.md` §7.6; DECK-0004 §3.4);
2. parses its `content` as one JSON object, and MUST drop the card when that object is not a record that passes every check of §5.4, its signature included, or when `content` is not that record's canonical serialization (§5.2) byte for byte;
3. reads the **creator** from the record's `pubkey`, and the **placer** from the bag, room bag or chest that holds the card: placement is attributed to the container's signer (`CYBERSPACE_V2.md` §7.6, Items; DECK-0004 §3.4);
4. shows the card with its title, the creator ("by"), the placer ("left here by") when the placer is not the creator, the shape as smoke with the revealed blocks, the prize as far as the record reveals it, and the lock;
5. MAY fetch the newest record at the address `33343:<creator>:<lookup>` from the relays it reads, and show it in place of the card's when it is newer and passes §5.4. The card itself is never changed by this.

A card whose record is newer or older than another card's for the same address is still the same blueprint. A reader identifies a blueprint by its address, `33343:<creator>:<lookup>`, and SHOULD show a user who holds several cards of one blueprint one blueprint.

### 7.3 Where cards are found

Like a key item, a card must be found (arkinox, 2026-11-27). There are three places, all of them already defined:

- **Left at a place.** A card in a bag (`kind 33330`), sealed with the region key like everything hidden at a place. ONOSENDAI draws it in the world as a holo-schematic: a small wireframe cube of cyan lines with the XYZ compass beside it, a smoke model of the shape inside, holding still so that its axes stay true. It lists it in DISCOVERED NEARBY under BLUEPRINTS.
- **In a chest.** A card among a chest's entries, sealed to the chest's lock (DECK-0004 §3). Whoever opens the chest sees a blueprint row.
- **Behind a door.** A card in a door's room bag (DECK-0004 §3.7.4). Whoever opens the door finds it in the room, at its `C`.

A blueprint is found, not handed over, so a client SHOULD NOT send a card in a direct message. A chest sealed to a person's public key (DECK-0004 §3) is still a chest that its person finds at its place, and MAY hold a card. A client MAY show a record it learned of from a feed (§5.7), and its user can build it from there, but the user holds a card only once they have found one.

### 7.4 Taking

Taking a card copies its record into the taker's own keeping, on the device, with where it was found and who left it (§9). It removes nothing: the card stays where it is, for the next finder, however many people take it, exactly as taking from a chest removes nothing (DECK-0004 §3.4). Many people can take the same card from the same spot.

What a held card gives its holder is the record: its shape and revealed blocks for the build cage and stencil, its prize hints, and a lookup the client checks first after a smash (§4.5). A client keeps held cards apart from other loot. ONOSENDAI keeps them in ITEMS under BLUEPRINTS.

### 7.5 Leaving a copy

Anyone who holds a card MAY leave a copy of it: at a place, in a chest, or behind a door, under §7.3 (arkinox, 2026-11-27). The copy:

1. is a new `kind 3343` item written and signed by the person leaving it, with its own `C` and `-`, under the rules for the items a writer puts its own signature on (`CYBERSPACE_V2.md` §7.6);
2. carries in its `content` the creator's record unchanged, as its canonical serialization (§5.2): the same event, with the same `id` and `sig`, as the writer holds it or as the newest version at its address the writer has fetched. A writer MUST NOT alter the record, and cannot re-sign it, so the creator keeps the credit;
3. shows its writer as "left here by", because the container it is placed in carries its writer's signature (§7.2).

A copy is the same blueprint as the card it came from: the same address, the same lookup, the same prize. Leaving a copy publishes nothing new about the blueprint, only the container it is placed in.

A card that someone took and wants to place unchanged, with its original signer's signature, MAY also be carried as it is (`CYBERSPACE_V2.md` §7.6, Items: an item signed by another key is carried unchanged). Its `C` must still lie inside the new container's region, so in practice a card moved to a new place is a new copy.

### 7.6 Contents

A bag that publishes its contents (`CYBERSPACE_V2.md` §7.7) counts a card as `blueprint`, wherever it is in the bag: inline, in a sealed entry, or inside a chest the bag holds. `blueprint` is written after `dna`. This DECK adds `blueprint` to the list of §7.7.

## 8. The Compiler, game recipes and starter recipes

### 8.1 The Compiler (normative for clients that implement smashing)

The **Compiler** is a held tool: a techy hammer whose head is a small lattice cage (arkinox, 2026-11-26). It is kept on the device, like every item of the inventory (§9), kept forever and never used up. **The Compiler extends the reach.** A smash with the Compiler in hand has a reach of 16 (§4.1); a bare hand has a reach of 3 (§8.2). Anything a bare hand can compile, the Compiler compiles too. A client:

- MUST give the Compiler only as the prize of a smash of the Compiler's recipe (§8.3). There is no other way to obtain one: no gift, no tutorial grant, no purchase (arkinox, 2026-11-26).
- SHOULD ask its user to hold before a smash strikes, and SHOULD cancel with nothing spent when the user lets go first. The suggested hold is 4 seconds with the Compiler in hand (arkinox, 2026-11-27: "we'll adjust these to taste"). Hold times are a client's tuning, not protocol: nothing published depends on them, and a client MAY choose its own.

ONOSENDAI keeps the Compiler in hotbar slot 1 once its user has one (arkinox, 2026-11-27). How the Compiler looks, sounds and animates is the client's (§13).

### 8.2 The bare hand (normative for clients that implement smashing)

A **bare-hand smash** is a smash made with no Compiler in hand. A bare hand compiles anything small enough to fit its reach (arkinox, 2026-11-28: "You should be able to compile anything without the compiler as long as it's small enough to fit within the range"):

- A client SHOULD ask for a longer hold before a bare-hand smash strikes than with the Compiler. The suggested hold is 7 seconds (arkinox, 2026-11-27), a client's tuning like the Compiler's (§8.1).
- A bare-hand smash has a reach of 3 (§4.1): its window is the 5 by 5 by 5 cells centred on the hit cell, and its arrangement is at most 3 cells on every axis. Otherwise it gathers, checks and deletes exactly as any smash does (§4.1 to §4.3), and makes the standard key and lookup of an arrangement.
- Its arrangement is unsealed exactly as any smash's is (§6): the game recipes (§8.4) and every record whose arrangement is at most 3 cells on every axis compile bare-handed, player blueprints included. The Compiler's recipe (3 by 3 by 1), the Quarry Charge's, Quarry Charge+'s and the Aurora's (each 3 by 3 by 3) all fit. The Swarm Pod's (11 by 4 by 5), the Missile's (1 by 4 by 1) and the Missile Battery's (2 by 4 by 2) do not: each needs the Compiler.
- A group longer than 3 cells on an axis is not an arrangement for a bare hand (§4.2), so it compiles nothing, even when it would be an arrangement with the Compiler. A client MUST NOT tell its user, after such a smash, that the build would have compiled with the Compiler, which would be the pre-check that §4.4 forbids, after the fact.

The long hold and the short reach are on purpose: they make the Compiler feel like an upgrade the moment a player has one.

### 8.3 The Compiler's recipe (normative)

An upright T hammer (arkinox, 2026-11-27): two Ferrovein (id 40) stacked as the handle, and a head of Rustband (id 5), Glowcore (id 42) and Rustband across the top. In box offsets `(x, y, z)`, the box being 3 cells along X, 3 along Y and 1 along Z:

| Cell | Block | Part |
|---|---|---|
| `(1, 0, 0)` | Ferrovein, 40 | the handle |
| `(1, 1, 0)` | Ferrovein, 40 | the handle |
| `(0, 2, 0)` | Rustband, 5 | the head |
| `(1, 2, 0)` | Glowcore, 42 | the head |
| `(2, 2, 0)` | Rustband, 5 | the head |

Drawn facing the sun (`CYBERSPACE_V2.md` §11.3: looking along +Z, +X to the right, +Y up), with `.` for an empty cell:

```
y = 2   Rustband   Glowcore    Rustband
y = 1      .       Ferrovein      .
y = 0      .       Ferrovein      .
         x = 0      x = 1       x = 2
```

Every other cell of the box is empty. The recipe is standard (no location lock). Its encoding, key and lookup are given in §3.3 and §3.4. Its prize is `{"type": "tool", "tool": "compiler"}`.

The recipe is symmetric across X (the mirror that swaps `x = 0` and `x = 2` swaps the two Rustband), and, being one cell deep, under a half turn about Y, so a builder cannot get those wrong. A builder who builds the T upside down, with its head at the bottom, or turns it a quarter turn about Y so that its head runs along Z, builds a different arrangement.

A client knows this recipe without any relay: it carries the arrangement, computes or stores its lookup, and yields the Compiler from it (§6.1). Ferrovein and Rustband are common in the ground. Glowcore appears in about one chunk in ten (DECK-0009 §3.9), so finding a first Glowcore is a newcomer's first goal.

### 8.4 Game recipes and starter recipes (normative)

A **starter recipe** is a blueprint whose arrangement is public: its record reveals every block, so its sheet has no `null` in `pal`, and its sheet is the whole arrangement. Nothing else distinguishes it. It has the same encoding, key, lookup, record, prize and smash as every blueprint. It is not a category: it is a blueprint with the first setting at 100%.

- A client MAY ship starter recipes built in: each one's record, or its arrangement and its prize, kept with the client's code, so that they work with no relay. A built-in starter recipe whose prize is a SNO object is sealed and unsealed like any other.
- A client MAY show the starter recipes it knows in a recipe book, whether or not its user holds a card for them.
- A record of a starter recipe MAY be published and carried on cards like any record, for example the Compiler's recipe on a card in a tutorial chest. Under a game recipe's lookup, its prize is still the game recipe's own (§6.1).

A **game recipe** is a starter recipe that this DECK defines. Every client that implements smashing knows each one built in: its arrangement, its lookup and its prize. Game recipes are the only blueprints whose prize may be a tool or a made block (§5.5). This revision defines twenty-eight:

| Game recipe | Box (X, Y, Z) | Prize | Section |
|---|---|---|---|
| The Compiler | 3, 3, 1 | `{"type": "tool", "tool": "compiler"}` | §8.3 |
| The Quarry Charge | 3, 3, 3 | `{"type": "tool", "tool": "quarry-charge", "count": 7}` | §8.5 |
| The Aurora | 3, 3, 3 | `{"type": "tool", "tool": "aurora"}` | §8.7 |
| The Swarm Pod | 11, 4, 5 | `{"type": "tool", "tool": "swarm-pod"}` | §8.9 |
| The Missile | 1, 4, 1 | `{"type": "tool", "tool": "missile", "count": 50}` | §8.10 |
| The Missile Battery | 2, 4, 2 | `{"type": "tool", "tool": "missile", "count": 400}` | §8.13 |
| Quarry Charge+ | 3, 3, 3 | `{"type": "tool", "tool": "quarry-charge-plus", "count": 7}` | §8.17 |
| Hullplate | 3, 3, 3 | `{"type": "block", "block": 64, "count": 8}` | §8.18 |
| Bulk Hullplate | 6, 3, 6 | `{"type": "block", "block": 64, "count": 40}` | §8.18 |
| Chromeblade | 3, 3, 3 | `{"type": "block", "block": 65, "count": 4}` | §8.18 |
| Darkglass | 1, 3, 1 | `{"type": "block", "block": 66, "count": 3}` | §8.18 |
| Strut | 1, 3, 1 | `{"type": "block", "block": 67, "count": 3}` | §8.18 |
| Coil | 1, 3, 1 | `{"type": "block", "block": 68, "count": 3}` | §8.18 |
| Thruster | 3, 3, 3 | `{"type": "block", "block": 69, "count": 1}` | §8.18 |
| Lens | 1, 3, 1 | `{"type": "block", "block": 70, "count": 3}` | §8.18 |
| Mossweave | 3, 2, 3 | `{"type": "block", "block": 71, "count": 12}` | §8.18 |
| Well Core 1 | 1, 1, 1 | `{"type": "block", "block": 72, "count": 1}` | §8.20 |
| Well Core 2 | 1, 2, 1 | `{"type": "block", "block": 73, "count": 1}` | §8.20 |
| Well Core 4 | 2, 1, 2 | `{"type": "block", "block": 74, "count": 1}` | §8.20 |
| Well Core 8 | 2, 2, 2 | `{"type": "block", "block": 75, "count": 1}` | §8.20 |
| Well Core 16 | 2, 4, 2 | `{"type": "block", "block": 76, "count": 1}` | §8.20 |
| Well Core 32 | 4, 2, 4 | `{"type": "block", "block": 77, "count": 1}` | §8.20 |
| Well 1 | 5, 5, 5 | `{"type": "block", "block": 78, "count": 1}` | §8.21 |
| Well 2 | 5, 5, 5 | `{"type": "block", "block": 79, "count": 1}` | §8.21 |
| Well 4 | 5, 5, 5 | `{"type": "block", "block": 80, "count": 1}` | §8.21 |
| Well 8 | 5, 5, 5 | `{"type": "block", "block": 81, "count": 1}` | §8.21 |
| Well 16 | 5, 5, 5 | `{"type": "block", "block": 82, "count": 1}` | §8.21 |
| Well 32 | 5, 5, 5 | `{"type": "block", "block": 83, "count": 1}` | §8.21 |

A later revision may add game recipes. Each one needs a prize §5.5 defines (two may yield the same thing, as the Missile's and the Missile Battery's both yield missiles, and Hullplate's two both yield Hullplate), a lookup that no other game recipe has, and a section here. Further recipes whose prizes are made blocks come with the revisions that allocate those blocks (§13).

**Showing game recipes (non-normative).** A client may hold a game recipe back from its recipe book until its user is ready for it. ONOSENDAI shows a game recipe's blueprint to a player once they have collected any one of its block types (arkinox, 2026-11-27), with three exceptions. It shows the Swarm Pod's once the player has collected a Chronite, because Gridstone is everywhere and the usual rule would show it to everyone at once; it shows the Missile Battery's once the player holds the Missile's blueprint, since the battery is four Missiles, so its blueprint never arrives before the Missile's (in practice the two arrive together, from the same blocks); and it shows Quarry Charge+'s once the player has placed 100 Quarry Charges (§8.17). The Missile's follows the usual rule, and its blueprint says that its missiles need the Swarm Pod (ONOSENDAI #1317); the Missile Battery's says the same. Holding a blueprint back hides nothing: the arrangement is in this DECK.

### 8.5 The Quarry Charge's recipe (normative)

A cross of seven blocks in a box of 3 cells on every axis (arkinox, 2026-11-27): a Ferrovein (id 40) at the centre; around it, on the X and Z axes, three Rustband (id 5) and one Cinderrock (id 7), the Cinderrock on +X; and an Umberslate (id 2) below the centre and another above it. In box offsets `(x, y, z)`:

| Cell | Block |
|---|---|
| `(1, 0, 1)` | Umberslate, 2 |
| `(1, 1, 1)` | Ferrovein, 40 |
| `(0, 1, 1)`, `(1, 1, 0)`, `(1, 1, 2)` | Rustband, 5 |
| `(2, 1, 1)` | Cinderrock, 7 |
| `(1, 2, 1)` | Umberslate, 2 |

Every other cell of the box is empty. The middle layer, drawn from above (looking along −Y, +X to the right, +Z up, the `y` view of §5.3), with `.` for an empty cell:

```
z = 2      .        Rustband       .
z = 1   Rustband    Ferrovein   Cinderrock
z = 0      .        Rustband       .
         x = 0       x = 1       x = 2
```

The layers below and above it each hold one Umberslate, at `x = 1, z = 1`.

The recipe is standard (no location lock). Its box is 3 by 3 by 3, within the bare hand's reach, so it compiles with or without the Compiler (§8.2). Its prize is `{"type": "tool", "tool": "quarry-charge", "count": 7}`: seven Quarry Charges.

**Which way it faces.** The Cinderrock on +X is the one block that sets the recipe's facing. Mirrored across X, with the Cinderrock at `x = 0` and a Rustband at `x = 2`, the build is a different arrangement with a different key, and compiles nothing; so is the build turned a quarter turn about Y, which puts the Cinderrock on +Z or −Z. Mirrored across Y or across Z, the build is the same arrangement, because it swaps two Umberslate or two Rustband. The vectors hold the recipe and its mirror image across X (§11).

### 8.6 The Quarry Charge (non-normative)

How a Quarry Charge behaves is the client's, like everything an inventory holds (§9). ONOSENDAI's (arkinox, 2026-11-27 and 2026-11-28):

- **Placed like a block.** The player places a charge in an empty cell, as they would place a block.
- **A fuse.** Once placed, it burns for 10 seconds, then blasts (arkinox, 2026-11-28).
- **The blast.** It clears the 7 by 7 by 7 cells centred on the charge, written in the player's own layer as mining those cells would be (DECK-0009 §5.4), so that it changes the world only for the player and for readers who rank the player first, as any edit does.
- **Pickups.** The blocks it clears are kept as floating pickups for 10 minutes, on the device only. Nobody else sees them, and nothing about them is published. A pickup within 7 gibsons of the player who owns it moves to that player and is collected when it arrives (arkinox, 2026-11-28); a pickup further away floats where it is until the player comes within that distance or walks into it. However a pickup reaches the player, it is collected once, and a pickup collected by one route is gone from the other.
- **How many.** There is no cap on how many charges a player holds. Each compile of the recipe adds 7, and placing one subtracts one. At zero, the charge stays in the inventory, shown at 0 and disabled, until more are compiled.

### 8.7 The Aurora's recipe (normative)

The owner's own design (arkinox, 2026-12-15), crowned with an Auroric as the rulings of 2026-12-11 asked: 22 blocks in a box of 3 cells on every axis, in three layers.

- **The lowest layer**, `y = 0`: a Glowcore (id 42) at the centre, with a ring of eight Driftsilt (id 3) around it, filling the layer.
- **The middle layer**, `y = 1`: the Auroric (id 194) at the centre, with a ring of eight Rimeglass (id 10) around it, filling the layer. The Auroric stands directly on the Glowcore.
- **The top layer**, `y = 2`: a Prismite (id 8) on each of the layer's four corners, and nothing else.

In box offsets `(x, y, z)`:

| Cell | Block | Part |
|---|---|---|
| `(1, 0, 1)` | Glowcore, 42 | the base, its centre |
| `(0, 0, 0)`, `(1, 0, 0)`, `(2, 0, 0)`, `(0, 0, 1)`, `(2, 0, 1)`, `(0, 0, 2)`, `(1, 0, 2)`, `(2, 0, 2)` | Driftsilt, 3 | the base, its ring |
| `(1, 1, 1)` | Auroric, 194 | the heart |
| `(0, 1, 0)`, `(1, 1, 0)`, `(2, 1, 0)`, `(0, 1, 1)`, `(2, 1, 1)`, `(0, 1, 2)`, `(1, 1, 2)`, `(2, 1, 2)` | Rimeglass, 10 | the middle ring |
| `(0, 2, 0)`, `(2, 2, 0)`, `(0, 2, 2)`, `(2, 2, 2)` | Prismite, 8 | the crown |

Each layer drawn from above (looking along −Y, +X to the right, +Z up, the `y` view of §5.3), with `.` for an empty cell:

```
y = 0 (the lowest layer)
z = 2   Driftsilt   Driftsilt   Driftsilt
z = 1   Driftsilt   Glowcore    Driftsilt
z = 0   Driftsilt   Driftsilt   Driftsilt
         x = 0       x = 1       x = 2

y = 1 (the middle layer)
z = 2   Rimeglass   Rimeglass   Rimeglass
z = 1   Rimeglass   Auroric     Rimeglass
z = 0   Rimeglass   Rimeglass   Rimeglass
         x = 0       x = 1       x = 2

y = 2 (the top layer)
z = 2   Prismite       .        Prismite
z = 1      .           .           .
z = 0   Prismite       .        Prismite
         x = 0       x = 1       x = 2
```

The recipe holds 8 Driftsilt, 8 Rimeglass, 4 Prismite, 1 Glowcore and 1 Auroric. Every other cell of the box (the five cells of the top layer that are not corners) is empty. The recipe is standard (no location lock). Its box is 3 by 3 by 3, within the bare hand's reach, so it compiles with or without the Compiler (§8.2); the owner ruled on 2026-12-15 that it stays that way, with no Compiler needed. Its prize is `{"type": "tool", "tool": "aurora"}`: one Aurora (§8.8).

**Which way it faces.** The recipe is the same under every quarter turn about Y and under the mirror across X or across Z, so a builder cannot build it facing the wrong way. Built upside down, with the Prismite at the bottom and the Driftsilt on top, it is a different arrangement with a different key, and compiles nothing. So is any build that swaps two of its layers.

**What it costs.** The Auroric is the cost. Revision 4 of the ground places one in about 1 surveyed chunk in 60, about four hours of surveying on average (DECK-0009 §3.9). The rest asks for a little travel, not luck:

- **Driftsilt** is a strata rock of the dune and karst families, and the top of dune ground (DECK-0009 §3.9).
- **Rimeglass** is a strata rock of the frozen family.
- **Prismite** is a vein in about a quarter of the chunks whose costliest cube is K 9 or more, and the speckle of the crystal family.
- **Glowcore** is a vein in about one chunk in ten, the same block a newcomer hunts for the Compiler (§8.3).

So a player who has found an Auroric gathers the rest from three families of ground and the harder rock.

Its encoding is 80 bytes; its key is `7d2a621d01796534ff928fba303dd18c943705bc9e9033c1e80aff80da0ac07e` and its lookup `7a3cf68036b4b6d9c897a68e3edb979acde394ca5326244965a096815fc6d96d`. Upside down, its lookup is `ef8bd2d068e26a799baaf201841028da7106b3c5c7d3447600f4110a54c21637`. The vectors hold the recipe, the recipe upside down, the recipe turned a quarter turn about Y (the same key) and the recipe struck bare-handed (§11).

**Showing it (non-normative).** A client may hold the Aurora's blueprint back until its user is ready for it, as §8.4 allows. The recommendation for ONOSENDAI is to show it once its user has collected an Auroric, since every other block of the recipe is found without it, and would show the recipe to most players within their first days.

### 8.8 The Aurora (normative for clients that implement it)

The **Aurora** is a held item, kept on the device like every item of the inventory (§9). Its owner places it in a cell, and while it stands it sets the sky of the room it stands in: a gradient in a colour its owner picks, deepest overhead and fading toward near black at the horizon, with a faint, slow shimmer. It stays until its owner picks it up, and has no expiry. Its owner may change its colour at any time, and everyone who sees it watches the sky fade from the old colour to the new one, never jump. An agent can therefore play a sunrise and a sunset by changing the colour through the day. These are arkinox's rulings of 2026-12-11. Placing needs no proof that the owner was in the room, the first Aurora placed in a room is the one everyone sees, and muting an Aurora's owner is the remedy for abuse: arkinox's rulings of 2026-12-15. A placed Aurora is an entry in its owner's bag of the room, encrypted to the room like everything else hidden there, so that people who arrive in the room find it and people who read a relay without knowing where the room is do not: arkinox's ruling of 2026-12-16.

#### 8.8.1 Terms

- **Room:** as DECK-0005 defines it: one aligned region at one height, identified by its `lookup_id` (`CYBERSPACE_V2.md` §7.2). An Aurora's room is always at **height 12**, a cube of 4,096 gibsons a side: the chat height, and the reach of a passive scan, so every client that stands in a room already holds its key (DECK-0005 §4). A room and its twin in the other plane share one `lookup_id` and one key (`CYBERSPACE_V2.md` §2.4), so they share one bag per author (`CYBERSPACE_V2.md` §7.6, Planes), and one sky (§8.8.8).
- **The room's key:** the region key of `CYBERSPACE_V2.md` §7.2 for the room's region at height 12. It is not the room key of a door (DECK-0004 §3.7.2), which needs the door's secret as well, and which this section never uses.
- **The room's bags:** the bags (`kind 33330`, `CYBERSPACE_V2.md` §7.6, §8.6) whose `d` is the room's `lookup_id`, each sealed with the room's key. A bag is addressable, so there is at most one per author. A room bag behind a door (DECK-0004 §3.7.2) is not one of them.
- **Owner:** the identity that placed an Aurora: the author of the bag that holds it, and the only one who may change its colour or pick it up.
- **Viewer:** a client's user, standing in a room, in one plane.
- **Aurora entry:** a `kind 3344` item in the list of entries of one of the room's bags (§8.8.4). A **standing entry** is live: it sets the sky. A **picked-up entry** is the same entry marked `["status", "out"]`, and stands for nothing (§8.8.6).
- **Placement time:** `placed`, the `created_at` of the Aurora entry that placed an Aurora, which every later entry of the same placement carries forward unchanged (§8.8.4).
- **Standing:** an Aurora whose owner's newest bag of the room holds a valid standing entry for it, the one §8.8.7 keeps for that owner.

#### 8.8.2 Overview (non-normative)

| Kind | Name | Published? | Signed by |
|---|---|---|---|
| `3344` | the Aurora entry | never on its own: inline in its owner's bag of the room (`kind 33330`, `d` = the room's `lookup_id`), sealed with the room's key | the owner, who also signs the bag |

Nothing else is published, and no event of an Aurora's own reaches a relay. A relay holds the owner's bag of the room, which looks like every other bag. Placing an Aurora writes nothing to the owner's movement chain.

The life of an Aurora:

1. **Compile.** The player builds the recipe (§8.7) and smashes it. The Aurora joins the inventory. Nothing is published.
2. **Place.** The player places it in a cell near where they stand. Their client adds a standing entry to the player's bag of the room, whose `placed` is the entry's own `created_at`, and publishes the bag. The room's sky starts its fade.
3. **Change the colour.** The owner picks a new colour. The client replaces the entry with a new one that carries the coordinate and the placement time forward unchanged, and publishes the bag again. Viewers fade to the new colour.
4. **Pick up.** The owner picks it up. The client marks the entry picked up, keeps it in the bag, and publishes the bag again. The Aurora returns to the inventory, and viewers fade to the sky they see without it.
5. **Place again, or move.** Placing again, here or at another coordinate in the room or its twin, re-uses the same entry: the client clears the mark and gives it a new placement time.

#### 8.8.3 Placing (normative)

Placing an Aurora is publishing its owner's bag of the room with a standing entry added (§8.8.4), and nothing more. There is no action on the owner's movement chain, no reference to the chain and no proof that the owner was in the room (arkinox, 2026-12-15: "it isnt necessary for the owner to be in the room").

- **Local placement (client guidance).** A client SHOULD let its user place an Aurora only where the user stands: in a cell of the room the user is in, in the user's plane, near the user's avatar, by the client's ordinary way of placing a block. ONOSENDAI places it within 16 gibsons of the avatar on each axis. This is guidance for clients that offer placing, not a rule readers check: a reader cannot tell where the owner stood, and MUST NOT ignore an Aurora because nothing shows that its owner was in the room.
- **The placing entry's time.** The entry that places an Aurora MUST have a `placed` equal to its own `created_at`. A writer SHOULD set that `created_at` to the time of signing, as any Nostr event does, and SHOULD give the bag that first carries the entry the same `created_at`.
- **First one wins.** The order of §8.8.8 puts the earliest placement first, so an Aurora that already stands in a room cannot be pushed aside by a later one: a player who places after it sees their own sky, and every other viewer still sees the first.
- **The remedy is a mute.** A viewer who does not want an Aurora mutes it or its owner (§8.8.8), and sees the next in the order.

#### 8.8.4 The entry: `kind 3344` in the owner's bag of the room (normative)

**Where it stands.** An Aurora stands only as an entry of its owner's bag of the room (arkinox, 2026-12-16): the `kind 33330` bag whose `d` is the room's `lookup_id` at height 12, sealed with the room's key, under every rule of `CYBERSPACE_V2.md` §7.6 and §8.6. The owner's client adds the entry to the bag the owner already has there, carrying every other entry forward as §7.6 requires, or starts that bag if there is none. An Aurora entry anywhere else stands for nothing: in a bag of another region or at another height, in a room bag behind a door, inside a chest, or on its own. A reader ignores it there. A writer MUST NOT publish a `kind 3344` event on its own.

**Inline.** A writer SHOULD carry an Aurora entry inline in the bag's list of entries. It is small, and a reader of the room then reads it with the bag that holds it, with no query of its own. A reader MUST also read one carried in a sealed entry (`kind 33335`, `CYBERSPACE_V2.md` §7.6), as it reads every item there.

**One per owner and region.** An owner has at most one Aurora in a room and its twin together, and it sets the sky of both (arkinox, 2026-12-16). A room and its twin share one bag per author (§8.8.1), so the owner's one Aurora entry for the region is in that bag, whichever plane its `C` names, and a viewer in either plane finds it with the same query (§8.8.5). A writer MUST NOT add a second Aurora entry to a bag that holds one, standing or picked up: placing again re-uses the existing entry (§8.8.6). A reader that finds more than one keeps one, by the rule of §8.8.7, and ignores the rest (arkinox, 2026-12-16: "If you open a bag and it has two auroras by the same person in it, you just ignore the second one").

**The entry** is a nostr event in the bag's list of entries, signed by the owner:

| Field or tag | Value |
|---|---|
| `kind` | `3344`. An item kind, like the card's `3343`: never published on its own |
| `pubkey` | the owner: the bag's `pubkey` |
| `created_at` | when this entry was written: on the entry that places an Aurora, its placement time; on a later entry, the time of the change |
| `content` | empty |
| `["version", "1"]` | exactly one. The rules of this section. A reader MUST ignore an entry whose `version` it does not know |
| `["C", "<coord_hex>"]` | exactly one. The Aurora's coordinate, 64 lowercase hex. It MUST lie inside the room or its twin, as `CYBERSPACE_V2.md` §7.6 requires of every item's `C`, and its plane bit names the plane the Aurora itself stands in. It is where a client draws the Aurora, in that plane only, as for every item; the sky it sets is the sky of the room and its twin alike (§8.8.8) |
| `["color", "#rrggbb"]` | exactly one. The colour the owner picked: `#` and six lowercase hex digits, an sRGB colour. It is the colour of the sky overhead before the cap (§8.8.9) |
| `["placed", "<seconds>"]` | exactly one. The placement time in Unix seconds, a decimal string with no sign and no leading zeros except `"0"`. On the entry that places an Aurora it equals the entry's own `created_at`; every later entry of the same placement, the picked-up entry included, carries it forward unchanged |
| `["status", "out"]` | exactly one on a picked-up entry (§8.8.6), none on a standing entry |
| `["-"]` | NIP-70's protected tag, which `CYBERSPACE_V2.md` §7.6 requires on every item a writer signs into a bag |

The entry carries an `id` and a `sig` as NIP-01 gives them. It is signed, not a rumor, as `CYBERSPACE_V2.md` §7.6 asks of every item that is not a message or hidden audio. It is signed by the owner's identity, not a builder key, so that a viewer who mutes the owner mutes the owner's Auroras with them. A writer writes the tags above and no others. A reader ignores a tag it does not know, because a later revision may add one, and nothing a reader draws depends on such a tag.

**Nothing public says there is an Aurora.** The bag that holds an Aurora is an ordinary bag, and holding one changes none of its public tags. A writer MUST NOT count an Aurora in the bag's `contents` tags: `CYBERSPACE_V2.md` §7.7 names no row for it, and a writer MUST NOT count it as any other kind. A writer MUST NOT add a `hint`, sector tags, an `alt`, a `k` or any other public tag to the bag because it holds an Aurora; a hint the bag's author chose for the bag is the author's, as before. A relay, and anyone who reads it without the room's key, then cannot tell a bag that holds an Aurora from any other bag, and cannot tell where any bag is (`CYBERSPACE_V2.md` §7.7).

**`placed` can be backdated.** It is the time its signer wrote, like every `created_at`, and nothing outside the signer witnesses it: no chain link, no relay stamp and no timestamp proof. An owner can write an entry with any `placed` in the past and claim an earlier placement than someone who placed honestly before them. This DECK does not guard against it (arkinox, 2026-12-15). The remedy is a mute (§8.8.8).

**No broadcast.** An owner who asks broadcasters not to show their Aurora adds `["no-broadcast"]` to the bag that holds it, which is where `CYBERSPACE_V2.md` §8.13 puts the tag for everything a bag holds. The entry carries no such tag.

**An example.** An owner's bag of a room that holds a message and an Aurora has this plaintext (events shortened):

```json
[
  {"kind": 1, "pubkey": "<owner>", "tags": [["C", "<coord>"], ["-"]], "content": "Look up.", "id": "..."},
  {"kind": 3344, "pubkey": "<owner>", "created_at": 1797379200, "tags": [["version", "1"], ["C", "<coord>"], ["color", "#3a2fd0"], ["placed", "1797379200"], ["-"]], "content": "", "id": "...", "sig": "..."}
]
```

The bag around it is the owner's `kind 33330` event with `["d", "<the room's lookup_id>"]`, as every bag of the room is.

#### 8.8.5 Finding a room's Auroras (normative)

A reader finds every Aurora of a room with the query that finds the room's bags, `{"kinds": [33330], "#d": ["<lookup_id>"]}`, which returns the bag of every author who has hidden anything in the room. A client that scans the room for hidden things (`CYBERSPACE_V2.md` §7.4) already makes it, and reads its Auroras from the same bags. The reader keeps per author the newest bag by `created_at`, then the lower event id, as `CYBERSPACE_V2.md` §7.6 requires, opens each with the room's key, and reads the Aurora entries in its list.

- **Every page.** Relays cap how many events one query returns, often at 500. A reader MUST read past the cap: while a query may have been cut short, it asks again with `until` set to the oldest `created_at` it has received, keeps each event once, and stops when a query brings no event it does not already hold. A room flooded with bags therefore cannot hide its first Aurora behind newer bags.
- **Never older.** A reader that has seen a bag of an author in a room MUST NOT go back to an older bag of that author there, even when the older one reaches it later, from the same relay or another. A reader SHOULD remember, for as long as it remembers the room, the `created_at` of the newest bag it has seen of each author there. A republished old bag therefore cannot stand a picked-up Aurora again, or bring back an old colour, for any reader that has seen the newer bag.

#### 8.8.6 Changing the colour and picking up (normative)

Every change is a new version of the owner's bag of the room, with a `created_at` strictly greater than the bag it replaces, as `CYBERSPACE_V2.md` §7.6 requires of every rewrite, and with every other entry carried forward.

**Changing the colour.** The owner's client replaces the standing entry with a new standing entry: the new `color`, the same `C` and the same `placed`, and a `created_at` of the time of the change. A colour change never touches the placement time, so an Aurora keeps its place in the order of §8.8.8 however often its colour changes. An entry that changes `C` is a move: a writer MUST treat it as a new placement, whose `placed` is its own `created_at` (§8.8.3), and MUST NOT carry the old placement time to a new coordinate.

**Picking up.** The owner's client marks the entry picked up: it writes the same entry again, with `["status", "out"]` added, the same `C`, `color` and `placed`, and a `created_at` of the time of the pick-up, signs it, and publishes the bag again (arkinox, 2026-12-16). A reader ignores a picked-up entry (§8.8.7). What happens to the item in the inventory is the client's; ONOSENDAI returns it to the inventory.

**The entry is never removed, only marked.** A writer MUST NOT remove an Aurora entry from a bag, and MUST NOT pick up an Aurora with a NIP-09 deletion request, of the bag or of anything else. A bag that holds an Aurora entry is therefore never empty, so it is never deleted (`CYBERSPACE_V2.md` §7.6, Lifecycle), and its address always holds the owner's newest bag. A deletion would leave the address empty, and anyone who kept an older version of the bag could publish it again: a relay that holds nothing newer at that address would accept it, and the Aurora would stand again there. A writer that rewrites the bag for any other reason carries the entry forward, marked or not, as `CYBERSPACE_V2.md` §7.6 requires of every entry.

**Placing again.** Placing an Aurora in a room where the owner's bag already holds an Aurora entry, picked up or standing, re-uses that entry: the writer writes it again without `["status", "out"]`, with the `C` and `color` of the new placement, and with a new placement time, `placed` equal to the entry's own `created_at`, as for every placement (§8.8.3). It MUST NOT carry the old `placed` into a new placement. Otherwise a picked-up Aurora would keep its claim on the room's first place while it was away, and its owner could place it again at any later time and push aside an Aurora that someone placed in the meantime, which is the griefing that first one wins exists to prevent. Moving a standing Aurora is placing again.

#### 8.8.7 Validity for readers (normative)

For each author's newest bag of the room (§8.8.5), a reader reads the Aurora entries of the bag's list of entries, and of the sealed entries the bag names, in both planes, and checks each:

1. it is an item `CYBERSPACE_V2.md` §7.6 keeps: of `kind 3344`, signed, its signature verifies, and its `pubkey` is the bag's `pubkey`;
2. it carries exactly one of each tag §8.8.4 requires of a standing entry (`version`, `C`, `color` and `placed`) or of a picked-up entry (the same and `status`), and none that §8.8.4 forbids it, each with exactly the elements shown and a well-formed value, and its `C` lies inside the room or its twin. A reader does not drop it for carrying `-` or for lacking it (`CYBERSPACE_V2.md` §7.6), nor for a tag it does not know;
3. the bag's `created_at` is at most 300 seconds ahead of the reader's clock;
4. its `placed` is not later than its own `created_at`, and its `created_at` is not later than the bag's.

An entry that fails any check is ignored alone. A reader SHOULD NOT show an error to its user for it; a client MAY show its own user why their own Aurora does not count.

**One Aurora per owner.** A reader keeps at most one standing Aurora per owner for a room and its twin together. It first leaves out every picked-up entry, then every entry that failed a check. Among the owner's entries that remain, in either plane, it keeps the one with the earliest `placed`, then the lower entry `id`, compared as lowercase hex, and ignores the rest. A writer never writes more than one (§8.8.4), so this matters only for a bag written against the rules. When none remains, the owner has no Aurora in the room.

A picked-up entry, or an entry that failed a check, never makes a reader ignore the owner's other entries.

A reader does not check where the owner stood, does not read the owner's chain, and does not check that `placed` is the true time of the placing entry, which it often cannot see, because a relay keeps only the newest bag. Opening the bag and checking the entry is the whole of the check.

#### 8.8.8 Which Aurora a viewer sees (normative)

A room and its twin have one sky. Among the standing Auroras of a room and its twin, in either plane, one per owner (§8.8.7), leaving out every Aurora the viewer has muted and every Aurora of an owner the viewer has muted, the **first** is the one with the smallest `placed`; between two with the same `placed`, the one whose owner's pubkey is lower, compared as lowercase hex. A reader keeps at most one Aurora per owner for the room and its twin (§8.8.7), so no two of them share an owner, and the order is total and the same for every reader that holds the same bags. First one wins (arkinox, 2026-12-15).

- **A viewer who owns a standing Aurora in the room or its twin sees their own sky there**, in either plane, whatever its place in the order.
- **Every other viewer sees the first.**
- A viewer of a room with no standing, valid Aurora in either plane sees the client's own sky, black in ONOSENDAI.
- Someone watching a place without standing in it, through a spectate, a VIEW or a broadcast such as Cyberspace TV, sees what a viewer with no Aurora of their own sees. A broadcaster SHOULD NOT show an Aurora whose bag carries `["no-broadcast"]` (§8.8.4), and shows the next in the order instead.

**Muting.** A viewer mutes an owner with the owner's pubkey in their mute list (NIP-51, `kind 10000`), as for any identity. A viewer mutes one Aurora, and not its owner, with the tag `["aurora", "<owner pubkey>", "<lookup_id>"]` in the same list, which mutes that owner's Aurora in that room and its twin, including any the owner places there later (arkinox, 2026-12-16). That tag MUST be one of the list's private items, which NIP-51 encrypts to the viewer, or a mute kept on the device only, and MUST NOT be a public tag of the list: a public tag would tell anyone who reads the relay that the owner keeps an Aurora in the room with that `lookup_id`, which the bag keeps from everyone who has not reached the room. NIP-51 names `p`, `t`, `word` and `e` tags in a mute list; the `aurora` tag is this DECK's addition, which clients that do not implement it ignore. A reader MUST leave out both kinds of mute before it orders. Muting is the remedy for every abuse this section does not stop: an Aurora placed in a room its owner never stood in, a backdated `placed` (§8.8.4), or a sky the viewer does not want.

**How many a reader checks.** A reader checks at most **64** Auroras in one room. Because `placed` is sealed, a reader cannot order a room's Auroras before opening the room's bags, so it opens the newest bag of each author in the order of the bags' `created_at`, oldest first, leaving out muted owners and muted Auroras before it counts, and stops after it has checked 64 Aurora entries. A bag that holds no Aurora entry does not count. The first is chosen among those it checked. The viewer's own Aurora is always checked, and does not count toward the 64. Oldest first favours owners who have let their bag of the room stand without a change; any rewrite of the bag, for a colour change or for anything else hidden in it, makes it newer. A room with more than 64 Auroras is one its viewers are expected to clear with mutes.

#### 8.8.9 Drawing the sky (normative for clients that draw it)

**The gradient.** Overhead is +Y of the world axes (`CYBERSPACE_V2.md` §2, §11.1), whatever frame of gravity the viewer walks in, so that every viewer of a room sees the same sky. At elevation `e` above the horizontal plane, from 0 at the horizon to 90 degrees overhead, the sky's colour in linear sRGB is the zenith colour times a factor that rises monotonically from at most **1/16** at the horizon to 1 overhead. The suggested factor is `1/16 + (15/16) × sin(e)²`. Below the horizon the sky keeps the horizon's colour. The zenith colour is the Aurora's `color` after the cap below.

**The brightness cap.** The brightest point of the sky, at any moment of its shimmer, MUST have a relative luminance of at most **0.10**, computed as WCAG 2.x computes it: each sRGB channel linearized, then `0.2126 R + 0.7152 G + 0.0722 B`. That keeps white text over the sky at a contrast of at least 7 to 1, WCAG's highest level, keeps the black sun's ring readable against it, and leaves the scene's glowing blocks the brightest things in view. A reader whose `color` is brighter scales its three linear channels by one factor, which keeps its hue, until the peak, shimmer included, is at the cap. A writer MAY write any colour; the cap is a reader's rule, so that every viewer draws the same sky from the same entry. An owner's colour picker SHOULD show the colour as viewers will draw it.

**No glow.** The sky MUST NOT feed a bloom or glow pass. ONOSENDAI blooms everything above a luminance of 0.001 at an intensity of 2.6, so a sky drawn through it would turn into a glare at any colour. The sky is drawn behind the scene, as the background, and the HUD, the black sun and every object are drawn over it.

**The shimmer.** The sky's brightness drifts slowly: by at most **8%** of the zenith's luminance either way, with no part of it completing a cycle in less than **10 seconds**. Under reduced motion it holds still.

**The fade.** A viewer never sees the sky jump.

- When what a viewer sees changes while they stay in the room (a colour change, a pick-up, a new first, or the viewer placing or picking up their own), the sky fades from the colour drawn at that moment to the new one over **60 seconds**, interpolated in OKLab. A change that arrives during a fade starts a new fade from the colour drawn at that moment.
- When the viewer enters a room, or first opens one, the sky fades from what was drawn to the room's sky over **5 seconds**.
- A viewer whose room has no Aurora fades to the client's own sky the same way.

#### 8.8.10 Limits (normative)

- **One colour change a minute.** A reader applies a change of an Aurora (a new colour, a pick-up, a move) no sooner than **60 seconds** after it applied the previous change of that Aurora. A change that arrives sooner waits; if several arrive, only the newest is applied, when the 60 seconds are up. A new bag whose Aurora entry is the same entry as before, because its owner changed something else in the bag, is no change of the Aurora. A writer SHOULD NOT change one Aurora more often than once every 60 seconds. With the 60-second fade, a script that changes the colour at the fastest rate readers honour gets one continuous, unbroken change, and nothing faster can strobe the sky.
- **The placing entry is drawn at once**, with the fades of §8.8.9, whenever a reader first meets an Aurora.
- **A reader checks at most 64 Auroras in one room** (§8.8.8).
- **A placement is one entry.** An owner who picks up and places again in quick succession publishes a bag for each, and each change of what viewers see is held to the 60 seconds above.

#### 8.8.11 Nothing reveals where a rare block is (normative)

Nothing an Aurora entry carries, and nothing a client publishes for an Aurora, may say anything about where a rare block is or was. The entry carries no block id, no chunk, no survey and no time of the smash. A client publishes nothing when an Aurora is compiled; the smash is an edit in the smasher's own layer like any other (§4.3), and §12 already advises smashing within the session in which the build was placed. The colour is the owner's choice and MUST NOT be derived from a block, a chunk or a place. A client MUST NOT default the place of an Aurora to where its Auroric was found, and SHOULD NOT suggest it. Where an Aurora stands says only that its owner once held an Auroric, from anywhere, at any time, and only to those who have reached the room.

No proof that an Aurora was compiled is carried. The inventory is on the honor system (§9, DECK-0009 §9), so a proof could prove nothing, and any proof of a smash would carry the smash's place and its blocks. The Beacon flare carries none either.

#### 8.8.12 Why these choices (non-normative)

- **An entry in the owner's bag of the room** (arkinox, 2026-12-16: "any object that exists in Cyberspace should be encrypted to its location unless theres a really good reason not to. auroras should be in a bag, and so should gravity wells. people arriving will find them. people scouring the relay wont, because they dont know where the object is"). A bag of the room is sealed with the key every client in the room already holds, and the query by `d` that finds the room's bags returns every author's bag at once, so a reader in the room finds every Aurora with a query it already makes, and with no kind of its own. The bag is addressable per author and room, so it holds an owner's one Aurora of a room and its twin, and a colour change or a pick-up is a rewrite, which every relay replaces as it replaces any bag. To a relay, a bag that holds an Aurora is one ciphertext like every other bag.
- **Kind 33344 is withdrawn.** The revision merged as `56f2aeb` published each Aurora as an event of its own kind, which told anyone who read a relay that an Aurora stood in the room with that `lookup_id`. That is what the owner's location rule of 2026-12-16 forbids. No client was built on it.
- **The entry's kind, 3344.** Every entry of a bag is a nostr event of some kind, and a reader skips a kind it does not know (`CYBERSPACE_V2.md` §7.6), so the entry needs a kind of its own, as the card has `3343`. It is never published on its own, so relays never see it. The census of §14, item 5, found no event of kinds 3343 to 3349 other than 3342, and this specification, its DECKs, ONOSENDAI and cyberspace-mcp use none of 3344.
- **Signed by the owner, in the owner's own bag.** A reader keeps an Aurora entry only when its signer is the bag's signer, so nobody can copy someone else's Aurora into a bag of their own, in that room or in another, and have it stand.
- **Marked, never removed** (arkinox, 2026-12-16). A deletion leaves an address empty, and an empty address takes the next copy anyone publishes there, however old, so an Aurora picked up by deletion could be stood again by anyone who kept the old bag. A rewrite keeps a newer bag at the address, which every relay that has it prefers to any older copy. A bag may not be published empty (`CYBERSPACE_V2.md` §7.6), and an entry that is only ever marked keeps the bag from ever being empty, so the owner's bag of a room is never deleted. This follows the relay review of 2026-12-16.
- **A new placement time on placing again.** A picked-up entry keeps its `placed`, but placing again sets a new one (§8.8.6). An Aurora that could be picked up and placed again under its first time would hold the room's first place while absent, and push aside whoever placed while it was away.
- **Reading every page.** The room's bags are one query, and a relay answers it newest first up to its cap. A flood of new bags in a room would otherwise push the older bags, which may hold the first Aurora, out of every reader's view.
- **One Aurora per owner for a room and its twin, one sky for both** (arkinox, 2026-12-16). A room and its twin share a key, a `lookup_id` and so one bag per author, so no choice of bag is needed: whichever plane an owner stands in, the entry goes into the same bag, and a viewer in either plane reads it with the same query. Only the Aurora itself, as an object, is drawn in the plane its `C` names. When a bag holds more than one anyway, the earliest `placed` is kept, which is the owner's own first-one-wins applied within one bag.
- **Not privacy.** The room's key costs about 30 ms to derive at height 12, and anyone who derives it reads every bag of the room. Sealing keeps the colour and the coordinate, and the fact of an Aurora at all, from relays and from anyone who has not reached the room, as everything hidden in v2 is kept.
- **No proof of presence** (arkinox, 2026-12-15: "it isnt necessary for the owner to be in the room, but the ui limits it so they can only be placed locally by traditional means.. aurora can be muted as well as their owners, and the first one wins so they cant be griefed if they already exist"). An earlier draft signed a marker action on the owner's chain at each placement, so that placing behind one's own head was a fork. It cost a signature per placement, a relay query per Aurora for every reader, and a dependency on the chain for a sky. The ruling trades all of it for three simpler things: clients place locally, the first Aurora cannot be griefed by a later one, and a mute answers the rest.
- **The placement time is the placing entry's own `created_at`.** It needs nothing outside the entry, and a colour change carries it forward, so changing the colour never moves an Aurora in the order. It can be backdated (§8.8.4), and the ruling is that a mute is the remedy. A witness of time, such as an OpenTimestamps proof (NIP-03), would bound it; none is part of this revision.
- **Ties go to the lower pubkey.** Two Auroras of one room with the same `placed` need a tie-break that every reader computes from what it holds. The placing entry's id would be one, but the entry's id changes with every colour change and a relay keeps only the newest bag, so after a colour change most readers never see the placing entry. The owner's pubkey is on every entry, and a reader keeps one Aurora per owner for a room and its twin, so the pubkey decides every tie. It favours some pubkeys over others in ties, but a tie needs two placements in the same second, and anyone can claim an earlier second anyway.
- **60 seconds.** The fade and the limit on colour changes are the same length on purpose: a script that steps the colour once a minute gets a sky that is always moving smoothly, with no pause at each step and no visible corner, and a sunrise over half an hour takes thirty steps. A fade of a few seconds would make every step a visible pulse. A fade longer than the limit would leave the sky always behind its owner's colour. A person who changes the colour by hand sees it settle within a minute; the picker shows the colour at once.
- **A relative luminance of 0.10.** The cap is set by the HUD: white text over the brightest point keeps a contrast of 7 to 1. At the cap a saturated colour still reads plainly as that colour, and a dark one is drawn as written.
- **The numbers.** The 60-second fade, one change a minute, the 0.10 cap, the 1/16 horizon, the 8% shimmer with no cycle under 10 seconds and 64 Auroras per room are arkinox's of 2026-12-15, accepted as proposed and to be tuned in testing before this DECK leaves draft. Every reader should share them, so that viewers of one room see one sky.
- **The recipe** is the owner's own (arkinox, 2026-12-15), the same from every side. It gives Driftsilt its first use in a recipe.

#### 8.8.13 Placeable objects are bag entries (non-normative)

The Aurora is the first object a game recipe yields that a player places in the world, and it sets the pattern for those after it: an object a player places is an entry in the placer's bag of the place where it stands, encrypted to that place, unless there is a really good reason for it not to be (arkinox, 2026-12-16). People who arrive find it; people who read a relay without knowing where it is do not. The gravity well, placed from a Well (§8.21), follows it (§8.12), and so does the Region Marker (§8.19).

### 8.9 The Swarm Pod's recipe (normative)

The owner's design (arkinox, 2026-12-14): 44 blocks in a box of 11 cells along X, 4 along Y and 5 along Z, in four layers. At the centre is a backpack: a frame of Gridstone (id 1) round an open slot, a Chronite (id 195) at its back, and above the cell behind the Chronite a Cobaltine (id 41) and then a Glowcore (id 42). On either side is a launcher, joined to the backpack by an arm of two Gridstone: a Magmaflow (id 12) under a plus of five Basaltine (id 9), capped with a plus of five Prismite (id 8). The backpack's back, with the Chronite, is toward −Z; its front is toward +Z, the sun. In box offsets `(x, y, z)`:

| Cell | Block | Part |
|---|---|---|
| `(4, 0, 2)`, `(5, 0, 2)`, `(6, 0, 2)`, `(5, 0, 3)`, `(5, 0, 4)` | Gridstone, 1 | the backpack, under the frame |
| `(4, 1, 2)`, `(6, 1, 2)`, `(4, 1, 3)`, `(6, 1, 3)`, `(5, 1, 4)` | Gridstone, 1 | the backpack, the frame round the open slot at `(5, 1, 2)` and `(5, 1, 3)` |
| `(5, 1, 1)` | Chronite, 195 | the backpack, at its back |
| `(4, 1, 1)`, `(6, 1, 1)`, `(5, 1, 0)` | Basaltine, 9 | the backpack, either side of the Chronite and behind it |
| `(5, 2, 0)` | Cobaltine, 41 | the backpack, above the Basaltine behind |
| `(5, 3, 0)` | Glowcore, 42 | the backpack, on top |
| `(4, 0, 1)`, `(6, 0, 1)` | Magmaflow, 12 | under the backpack's sides |
| `(3, 1, 1)`, `(3, 2, 1)`, `(7, 1, 1)`, `(7, 2, 1)` | Gridstone, 1 | the arms |
| `(1, 1, 1)`, `(9, 1, 1)` | Magmaflow, 12 | the launchers' thrusters |
| `(1, 2, 0)`, `(0, 2, 1)`, `(1, 2, 1)`, `(2, 2, 1)`, `(1, 2, 2)`, `(9, 2, 0)`, `(8, 2, 1)`, `(9, 2, 1)`, `(10, 2, 1)`, `(9, 2, 2)` | Basaltine, 9 | the launchers, a plus of five each |
| `(1, 3, 0)`, `(0, 3, 1)`, `(1, 3, 1)`, `(2, 3, 1)`, `(1, 3, 2)`, `(9, 3, 0)`, `(8, 3, 1)`, `(9, 3, 1)`, `(10, 3, 1)`, `(9, 3, 2)` | Prismite, 8 | the launchers' caps, a plus of five each |

Each layer drawn from above (looking along −Y, +X to the right, +Z up, the `y` view of §5.3), with `.` for an empty cell and a letter for each block: `G` Gridstone, `B` Basaltine, `P` Prismite, `M` Magmaflow, `C` Chronite, `O` Cobaltine, `W` Glowcore:

```
y = 0 (the lowest layer)
z = 4   . . . . . G . . . . .
z = 3   . . . . . G . . . . .
z = 2   . . . . G G G . . . .
z = 1   . . . . M . M . . . .
z = 0   . . . . . . . . . . .
x =     0 1 2 3 4 5 6 7 8 9 10

y = 1
z = 4   . . . . . G . . . . .
z = 3   . . . . G . G . . . .
z = 2   . . . . G . G . . . .
z = 1   . M . G B C B G . M .
z = 0   . . . . . B . . . . .
x =     0 1 2 3 4 5 6 7 8 9 10

y = 2
z = 4   . . . . . . . . . . .
z = 3   . . . . . . . . . . .
z = 2   . B . . . . . . . B .
z = 1   B B B G . . . G B B B
z = 0   . B . . . O . . . B .
x =     0 1 2 3 4 5 6 7 8 9 10

y = 3 (the top layer)
z = 4   . . . . . . . . . . .
z = 3   . . . . . . . . . . .
z = 2   . P . . . . . . . P .
z = 1   P P P . . . . . P P P
z = 0   . P . . . W . . . P .
x =     0 1 2 3 4 5 6 7 8 9 10
```

The recipe holds 14 Gridstone, 13 Basaltine, 10 Prismite, 4 Magmaflow, 1 Chronite, 1 Cobaltine and 1 Glowcore, and every block is joined to the rest through faces, edges or corners. Every other cell of the box is empty. The recipe is standard (no location lock). Its box is 11 cells along X, more than the bare hand's reach of 3, so it compiles only with the Compiler (§8.1, §8.2). Its prize is `{"type": "tool", "tool": "swarm-pod"}`: one Swarm Pod (§8.11).

**Which way it faces.** The recipe is the same under the mirror across X, which swaps its two launchers, so a builder cannot get that wrong. Mirrored across Z, with the Chronite on the slot's +Z side, the build is a different arrangement with a different key, and compiles nothing; so is the build turned a half turn about Y, which here is the same build as that mirror, and so is the build upside down or turned a quarter turn about Y. The vectors hold the recipe, its mirror image across X (the same key) and its mirror image across Z (§11).

**What it costs.** The Chronite is the cost. Revision 4 of the ground places one in about 1 surveyed chunk in 128, about eight hours of surveying on average (DECK-0009 §3.9). The Glowcore is the block a newcomer hunts for the Compiler (§8.3), Prismite is found as §8.7 says, and Magmaflow lies in volcanic chunks (DECK-0009 §3.9).

Its encoding is 466 bytes; its key is `0a11c4a3c3ccf8a26f11b0052c00f01d2e98633fc3030cfab84183d6676d7be0` and its lookup `11f9dfe72b4f154e3a4164cc76d3d311be0e85bb111fa660022351e98546baaf`. Mirrored across Z, its lookup is `fadcdc358d549c01ea87161c7f181b010294de65d4e8677d61d0a2d5ba1db7cd`. The vectors also hold the recipe struck with the Compiler on its Chronite (§11).

### 8.10 The Missile's recipe (normative)

A column of four blocks (arkinox, 2026-12-14), bottom to top: a Cinderrock (id 7), a Basaltine (id 9), a Frostshale (id 6) and a Prismite (id 8). In box offsets `(x, y, z)`, the box being 1 cell along X, 4 along Y and 1 along Z:

| Cell | Block |
|---|---|
| `(0, 0, 0)` | Cinderrock, 7 |
| `(0, 1, 0)` | Basaltine, 9 |
| `(0, 2, 0)` | Frostshale, 6 |
| `(0, 3, 0)` | Prismite, 8 |

Drawn facing the sun (`CYBERSPACE_V2.md` §11.3: looking along +Z, +X to the right, +Y up):

```
y = 3   Prismite
y = 2   Frostshale
y = 1   Basaltine
y = 0   Cinderrock
        x = 0
```

The recipe is standard (no location lock). Its box is 4 cells along Y, more than the bare hand's reach of 3, so it compiles only with the Compiler (§8.2). Its prize is `{"type": "tool", "tool": "missile", "count": 50}`: fifty missiles, which a Swarm Pod fires (§8.11). The owner ruled fifty on 2026-12-17, in place of the ten of 2026-12-14.

**Which way it faces.** A column one cell wide is the same under every quarter turn about Y and every mirror across X or Z, so a builder cannot build it facing the wrong way. Built upside down, with the Prismite at the bottom and the Cinderrock on top, it is a different arrangement with a different key, and compiles nothing; so is the column laid on its side.

Its encoding is `435942455253504143455f424c55455052494e545f56310101040007000900060008` (34 bytes); its key is `2cfd6f4babc465db642c975cfd16507997958dbfc588cd6108a013ce02b29530` and its lookup `7130c1f0776a53730dfb8961e1269a6d0078008679ee5e57d540eeea0f6b02ae`. Upside down, its lookup is `190bf61af36f41e589e77ca553ad0fbe1720c45f3fa6c4d1aa34abb2803c8531`. The vectors hold the recipe, the recipe upside down, and the recipe struck with the Compiler and bare-handed (§11).

### 8.11 The Swarm Pod and missiles (non-normative)

How the Swarm Pod and its missiles behave is the client's, like everything an inventory holds (§9). ONOSENDAI's, as built in ONOSENDAI #1301 and brought up to date in ONOSENDAI #1342:

- **The pod is kept.** It is built once, like the Compiler, and never spent. It takes a hotbar slot after the Compiler's and the Quarry Charge's.
- **LAUNCH.** With the pod's slot chosen, SMASH reads LAUNCH. Holding it spins the pod up for 3 seconds, and letting go first spends nothing. Once it has spun up, the pod fires missiles for as long as LAUNCH is held, from its left and right launchers in turn, each missile spending one. Each missile locks its target, a block near the reticle, as it launches.
- **How many.** Each compile of the Missile's recipe adds 50 missiles (§8.10), and each compile of the Missile Battery's adds 400 (§8.13). ONOSENDAI #1301 added 10, the count first ruled; its change to 50 is to ship in ONOSENDAI #1304. Missiles have no slot of their own: their count shows on the pod's slot. At zero, the pod stays, shown at 0, and LAUNCH is disabled until more are compiled.
- **The strike.** A missile that reaches its block clears a blast of 31 cells centred on the hit block, as built in ONOSENDAI #1342 (it was a d6 over a plus of six). In the hit block's layer it clears a 3 by 3 square with arms reaching 3 cells along both horizontal axes (17 cells). In the layers just above and below it clears a plus of 5 (10 cells). It also clears a column 2 and 3 cells straight up and straight down (4 cells). Every cell holding a block that may go is cleared, with no roll; an empty cell, or one that resists, is passed over, so fewer go. Like the Quarry Charge's blast, a strike is written in the player's own layer as mining those cells would be (DECK-0009 §5.4), and nothing it destroys is carried or counted as mined.
- **Fly-on.** A missile whose hit cell is already gone flies on through the open space along its way, up to 16 cells (it was 3), to the next block. If it finds none, it bursts in the air and clears nothing.
- **Salvage.** Salvage is rolled once per missile, from the missile's own seed, with a 25% chance. On a success one block the missile cleared comes back as a pickup: the hit block if it was cleared, otherwise a random one of the cleared blocks. If nothing was cleared there is no drop. The rest are destroyed.
- **Rare blocks loosen.** A block of the rare band (DECK-0009 §3.9, Voidpearl to Genesis shard) that a strike takes is never destroyed: it always comes loose as a pickup, besides the one salvage roll, like the blocks a Quarry Charge clears (§8.6).
- **Two profiles.** While LAUNCH is held the player picks how the pod fires, SCATTER (the default) or FOCUS, and may switch mid-volley; a client keeps the choice on the device. A profile fixes how far from the reticle's block a missile may aim (**scatter**, in cells) and how often one leaves (**fire every**). These two decide which blocks a volley clears. The rest only shape the drawn flight, and are informative: another client may draw a missile's path any way it likes, so long as the strike itself is as above.

| | SCATTER (default) | FOCUS |
|---|---|---|
| Scatter (cells) | 8 | 2 |
| Fire every | 50 ms | 150 ms |
| Sweep | 0.6 | 0.05 |
| Whip | 1.6 | 1.0 |
| Flight time base | 0.4 s | 0.3 s |
| Own side | 0.8 | 1.0 |

  Scatter and fire every are the normative numbers. Sweep, whip, flight time base and own side are the informative ones that set the shape and pace of the flight: the sweep is how wide a missile swings out, as a share of its distance; the whip is how hard its pace builds near the end; the flight time base is the seconds a flight lasts before its distance is added (never under 0.7 s or over 2.0 s in all); own side is how often a missile swings out on its own launcher's side. Angle chaos, length chaos, wobble, approach jitter, wobble growth, corrections and speed are purely cosmetic and left out here; SCATTER sets them wilder than FOCUS.
- **Others' homes resist.** In someone else's home (DECK-0009 §7.2), and on a block someone else placed, a missile bursts and writes nothing.

### 8.12 The gravity well (normative for clients that implement it)

A **gravity well** is a pull that a player places in a room. It holds Singularity cores (DECK-0009 §2.3, block id 196), and a player places one from a Well, the item that a well of that many cores is built into (§8.21). Within its radius, down points toward the well, so a player can walk all the way round it, as round a tiny planet. Wells are the owner's design, ruled by arkinox in a discussion of 2026-12-13 and 2026-12-16:

- A player may place many wells, and where wells overlap their pulls add up (2026-12-13).
- A placed well is an entry in its owner's bag of the room, encrypted to the room like the Aurora (2026-12-16).
- Cores pool into one well, in six steps: 1, 2, 4, 8, 16 or 32 cores give a radius of 2^5 to 2^10 gibsons, and the pull stops at the room's walls (2026-12-16).
- The pull fades smoothly to nothing at the edge (2026-12-16).
- The placer picks its strength, 0.5x, 1x or 2x (2026-12-16).
- The well draws a small solid core to stand on (2026-12-16).
- A faint lensing ring shows where it is, with no text (2026-12-16).
- The walker's up, and the first person camera's, follow the pull (2026-12-16).

Like the Aurora, a well needs no proof that its owner stood in the room, and a mute is the remedy for abuse. A well is client physics: it changes how a client moves its own walker, and never what is valid (§8.12.10).

#### 8.12.1 Terms

- **Singularity core:** block id 196 (DECK-0009 §2.3), mined from the ground and held on the device like every block (§9, DECK-0009 §9).
- **Room, the room's key, the room's bags:** as §8.8.1 defines them. A well's room is always at height 12, a cube of 4,096 gibsons a side. A room and its twin in the other plane share one key, one `lookup_id` and one bag per author.
- **Well entry:** a `kind 3345` item in the list of entries of one of the room's bags (§8.12.4). A **standing entry** is live: it pulls. A **picked-up entry** is the same entry marked `["status", "out"]`, and pulls nothing (§8.12.9).
- **Owner:** the author of the bag that holds a well entry, and the only one who may change it or pick it up.
- **Cores:** how many Singularity cores a well holds: 1, 2, 4, 8, 16 or 32. These are the **steps**.
- **Well x:** the made block of DECK-0009 §2.3 (78 to 83) that a well of x cores is placed from, compiled round a Well Core x (§8.21).
- **Radius:** `R = 32 × cores` gibsons, so 32, 64, 128, 256, 512 or 1,024: 2^5 to 2^10.
- **Core radius:** `r_c = cores` gibsons, the radius of the well's solid core: a sphere 2 gibsons across for one core, 64 across for thirty-two.
- **Strength:** `s`, the placer's choice of 0.5, 1 or 2.
- **Centre:** the centre of the gibson the entry's `C` names. Gibson `n` runs from `n` to `n + 1` on each axis, so its centre is at `n + 1/2`.
- **Walker:** a client's own viewer, moved through the scene as a body that walks and falls, as DECK-0003 §1.12 uses the word. A camera that only looks, a spectate and a broadcast are not walkers.
- **g:** the pull of the world's gravity on a walker in its client, along −Y, whatever value the client gives it. This section states every pull in units of `g`.
- **Placement time:** `placed`, the `created_at` of the entry that placed a well, which every later entry of the same placement carries forward unchanged (§8.12.4).

#### 8.12.2 Overview (non-normative)

| Kind | Name | Published? | Signed by |
|---|---|---|---|
| `3345` | the gravity well entry | never on its own: inline in its owner's bag of the room (`kind 33330`, `d` = the room's `lookup_id`), sealed with the room's key | the owner, who also signs the bag |

Nothing else is published, and no event of a well's own reaches a relay. Placing a well writes nothing to the owner's movement chain.

The life of a well:

1. **Gather and build.** The player mines Singularity cores. Each is about 1 surveyed chunk in 536, about 32 hours of surveying on average (DECK-0009 §3.9). They compile cores into a Well Core of 1, 2, 4, 8, 16 or 32 (§8.20), and the Well Core, with Coil, Cobaltine and Chromeblade round it, into a Well of the same size (§8.21). Nothing is published.
2. **Place.** The player places a well from a Well in a cell near where they stand, choosing its strength. The well holds as many cores as the Well's size, and the Well leaves the inventory. Their client adds a standing entry to the player's bag of the room and publishes the bag. Walkers in the room who come within the radius start to feel the pull.
3. **Change the strength.** The client replaces the entry with a new one that carries the coordinate, the cores and the placement time forward, and publishes the bag again.
4. **Pick up.** The client marks the entry picked up, keeps it in the bag, and publishes the bag again. The Well of its size returns to the inventory, or its cores, for a well placed from cores.
5. **Place again.** A new placement re-uses a picked-up entry with a new placement time.

#### 8.12.3 Placing: a Well, or cores pooled into one well (normative)

Placing a well is publishing its owner's bag of the room with a standing entry added (§8.12.4), and nothing more. There is no action on the owner's movement chain, and no proof that the owner was in the room.

- **Local placement (client guidance).** A client SHOULD let its user place a well only where the user stands, exactly as §8.8.3 says of the Aurora: ONOSENDAI places within 16 gibsons of the avatar on each axis. A reader cannot tell where the owner stood, and MUST NOT ignore a well because nothing shows that its owner was in the room.
- **The steps.** A well holds 1, 2, 4, 8, 16 or 32 cores, and no other number (arkinox, 2026-12-16). A writer MUST NOT write any other count.
- **From a Well (arkinox, 2026-12-31).** A client that implements the Wells (§8.21) places a well from a Well x: the well's `cores` is x, its entry carries `["from", "well"]` (§8.12.4), the Well x leaves the inventory, and nothing else does. The client offers no other count for it. Singularity cores in hand are blocks (DECK-0009 §2.3) and place as blocks.
- **From cores (before the Wells).** A client that does not implement the Wells MAY still place a well from held cores, as this section said before 2026-12-31: the largest step that is at most the count offered, the rest kept, so that five cores place a well of four and keep one, and fewer than one places nothing. The entry carries no `from` tag, and every rule of this section reads it exactly as it reads one placed from a Well.
- **Radius.** A well's radius is `R = 32 × cores` gibsons. It is never written: a reader computes it from `cores`. The largest radius, 1,024 gibsons, is a quarter of the room's side, so a well of thirty-two cores at least 1,024 gibsons from every wall has its whole field inside the room.
- **Strength.** The placer picks `s`: 0.5, 1 or 2 (arkinox, 2026-12-16). A client SHOULD offer 1 first.
- **What leaves the inventory.** Placing takes the Well x out of the inventory (or, from cores, the well's cores), and picking it up returns it (§8.12.9). The inventory is on the honor system (§9, DECK-0009 §9), so nothing checks that the owner held it. Placing compiles nothing and needs no Compiler: the Well was compiled before (§8.21).
- **Many wells.** An owner may have any number of wells in a room, each its own entry (arkinox, 2026-12-13). A writer that places a well in a bag that holds a picked-up well entry of its own SHOULD re-use that entry (§8.12.9) rather than add one, so that a bag does not fill with entries that pull nothing.
- **The placing entry's time.** The entry that places a well MUST have a `placed` equal to its own `created_at`, as §8.8.3 requires of the Aurora.

#### 8.12.4 The entry: `kind 3345` in the owner's bag of the room (normative)

**Where it stands.** A well stands only as an entry of its owner's bag of the room (arkinox, 2026-12-16): the `kind 33330` bag whose `d` is the room's `lookup_id` at height 12, sealed with the room's key, under every rule of `CYBERSPACE_V2.md` §7.6 and §8.6. A well entry anywhere else pulls nothing: in a bag of another region or another height, in a room bag behind a door, inside a chest, or on its own. A reader ignores it there. A writer MUST NOT publish a `kind 3345` event on its own. A writer SHOULD carry a well entry inline, and a reader MUST also read one carried in a sealed entry (`kind 33335`), as §8.8.4 says of the Aurora.

**The entry** is a nostr event in the bag's list of entries, signed by the owner:

| Field or tag | Value |
|---|---|
| `kind` | `3345`. An item kind, like the card's `3343` and the Aurora's `3344`: never published on its own |
| `pubkey` | the owner: the bag's `pubkey` |
| `created_at` | when this entry was written: on the entry that places a well, its placement time; on a later entry, the time of the change |
| `content` | empty |
| `["version", "1"]` | exactly one. The rules of this section. A reader MUST ignore an entry whose `version` it does not know |
| `["C", "<coord_hex>"]` | exactly one. The well's coordinate, 64 lowercase hex. It MUST lie inside the room or its twin, as `CYBERSPACE_V2.md` §7.6 requires of every item's `C`. Its plane bit names the one plane the well pulls in (§8.12.5), and the well's centre is the centre of this gibson |
| `["cores", "<n>"]` | exactly one. One of `"1"`, `"2"`, `"4"`, `"8"`, `"16"` or `"32"`, spelled exactly so |
| `["strength", "<s>"]` | exactly one. One of `"0.5"`, `"1"` or `"2"`, spelled exactly so: not `"1.0"`, not `"0.50"` |
| `["placed", "<seconds>"]` | exactly one. The placement time in Unix seconds, a decimal string with no sign and no leading zeros except `"0"`. On the entry that places a well it equals the entry's own `created_at`; every later entry of the same placement, the picked-up entry included, carries it forward unchanged |
| `["from", "well"]` | exactly one on every entry of a well placed from a Well (§8.21), carried forward by every later entry of the same placement, the picked-up entry included; none on a well placed from cores. It says what a pick-up returns (§8.12.9), and nothing else: no rule of this section reads it, and a reader that finds it twice, with another value or with another length reads the well as placed from cores and keeps it. It is the owner's own claim, like the inventory it speaks for (§9), and nothing verifies it |
| `["status", "out"]` | exactly one on a picked-up entry (§8.12.9), none on a standing entry |
| `["-"]` | NIP-70's protected tag, which `CYBERSPACE_V2.md` §7.6 requires on every item a writer signs into a bag |

The entry carries an `id` and a `sig` as NIP-01 gives them. It is signed by the owner's identity, not a builder key, so that a viewer who mutes the owner mutes the owner's wells with them. A writer writes the tags above and no others. A reader ignores a tag it does not know.

**Nothing public says there is a well.** Holding a well changes none of the bag's public tags, exactly as §8.8.4 says of the Aurora: a writer MUST NOT count a well in the bag's `contents` tags, and MUST NOT add a `hint`, sector tags, an `alt`, a `k` or any other public tag to the bag because it holds one. A relay, and anyone who reads it without the room's key, cannot tell a bag that holds wells from any other bag.

**`placed` can be backdated.** It is the time its signer wrote, like every `created_at`, and nothing outside the signer witnesses it. So is the `created_at` of the bag that holds it. An owner can write either with any time in the past. For a well, the only thing either time decides is which wells a reader counts when a room holds more than it checks (§8.12.8). Wells add up, so no well displaces another, and nothing else depends on who placed first. This DECK does not guard against backdating. The remedy is a mute (§8.12.8).

**No broadcast.** An owner who asks broadcasters not to show their wells adds `["no-broadcast"]` to the bag that holds them (`CYBERSPACE_V2.md` §8.13). The entry carries no such tag.

**An example.** An owner's bag of a room that holds an Aurora and two wells has this plaintext (events shortened):

```json
[
  {"kind": 3344, "pubkey": "<owner>", "created_at": 1797379200, "tags": [["version", "1"], ["C", "<coord>"], ["color", "#3a2fd0"], ["placed", "1797379200"], ["-"]], "content": "", "id": "...", "sig": "..."},
  {"kind": 3345, "pubkey": "<owner>", "created_at": 1797600000, "tags": [["version", "1"], ["C", "<coord>"], ["cores", "4"], ["strength", "1"], ["placed", "1797600000"], ["-"]], "content": "", "id": "...", "sig": "..."},
  {"kind": 3345, "pubkey": "<owner>", "created_at": 1797600900, "tags": [["version", "1"], ["C", "<coord>"], ["cores", "1"], ["strength", "0.5"], ["placed", "1797600300"], ["status", "out"], ["-"]], "content": "", "id": "...", "sig": "..."}
]
```

The second well was placed at 1797600300 and picked up at 1797600900. It pulls nothing until its owner places a well again, which re-uses this entry.

#### 8.12.5 Where a well pulls: its plane, its radius and the room's walls (normative)

A well pulls a walker only when all three of these hold:

1. **Its own plane.** The walker is in the plane the well's `C` names. A room and its twin share one bag, but a well pulls, and its core is drawn, in its own plane only, as every entry is shown only in the plane its `C` names (`CYBERSPACE_V2.md` §7.6, Planes).
2. **Its own room.** The walker's gibson lies in the well's room: on each axis, the walker's gibson and the gibson of the well's `C` are equal when both are shifted right by 12. **The pull stops at the room's walls** (arkinox, 2026-12-16). A walker on the far side of a wall feels nothing from a well, however near it is, because a reader there never opens this room's bags. A well placed near a wall is cut off there, not moved.
3. **Within its radius.** The walker's distance `d` from the well's centre is less than `R`.

**Distance.** `d` is the straight-line distance in gibsons from the well's centre to the walker's point, as the client places its walker. Coordinates are 85 bits on each axis, more than a floating-point number holds. A client MUST subtract the gibson of the well's `C` from the walker's gibson in integers on each axis, before anything becomes a float, and add the walker's place inside its gibson after. Rule 2 has already set aside every well in another room, so each difference is under 4,096 and exact. This is the rule DECK-0003 §1.12 gives for faces, for the same reason.

#### 8.12.6 The pull (normative)

**Falloff.** A well's weight at distance `d` from its centre is

- `f = 1` for `d ≤ r_c`, within the solid core;
- `f = (R − d) / (R − r_c)` for `r_c < d < R`, falling in a straight line from 1 at the core's surface to 0 at the edge;
- `f = 0` for `d ≥ R`.

That is the smooth fade of the ruling (arkinox, 2026-12-16: decision 2, A, "fades linearly to 0" at the edge): no step anywhere inside the room, so walking out of a well is gentle.

**One well's pull** is `s × f` in units of `g`, directed from the walker toward the well's centre. At `d = 0` it has no direction, and a well adds no pull there.

**Wells add up** (arkinox, 2026-12-13). The pull of every well that §8.12.5 lets pull the walker, and that the reader keeps (§8.12.8), is summed as vectors.

**The world's gravity fades under the wells.** Let `W = min(1, Σ f)`, summed over the same wells. The world's gravity on the walker is `(1 − W) × g` along −Y. So the total gravity on the walker is

`G = Σ (s × f × toward its centre) + (1 − W) × (0, −1, 0)`, in units of `g`.

- Outside every field, `W = 0` and `G` is the world's own gravity.
- Standing on a well's core at 1x, `W = 1` and `G` is 1 g toward the core: normal gravity, pointing at the planet.
- At the edge of a field, `f` and the well's pull are 0 and the world's gravity is whole, so crossing the edge changes nothing at once.
- Between wells, the pulls can cancel. Where they cancel and `W` is 1, a walker is weightless.

A client that implements wells MUST compute `G` this way for every walker it moves under gravity, except a walker standing on a core, which that core alone holds (§8.12.7), so that a tiny planet behaves alike in every client. The value of `g`, and how a client integrates motion under `G`, are the client's.

**Ramps.** A client SHOULD bring a well in over **2 seconds** when it starts to apply it: when it reads the well for the first time, when the well is placed or its strength changes, and when the viewer unmutes it or turns it back on. It SHOULD take a well out over 2 seconds when it stops applying it: when the well is picked up, muted or turned off. During a ramp, the well's `f`, in its pull and in `W` alike, is multiplied by a factor that moves in a straight line between 0 and 1. The walker's own movement never starts a ramp. Crossing a well's edge, or a room's wall into a room whose wells the reader already holds, gives the pull the field gives there at once.

**One change a minute.** A reader applies a change in another owner's standing wells in a room (a well placed, its strength changed, a well picked up) no sooner than **60 seconds** after it applied the previous change of that owner's wells in that room. A change that arrives sooner waits, and when several wait, only the newest bag is applied. A client applies its own user's changes at once, with the ramp. A writer SHOULD NOT change one well more than once every 60 seconds. With the ramp, nobody's script can yank a room's walkers about faster than that.

#### 8.12.7 Moving a walker, and the walker's up (normative for clients that walk)

**Only under gravity.** A client applies wells only to a walker it moves under gravity. In ONOSENDAI that is GO with gravity on. A walker that flies, or whose client has its gravity off, feels no well, and a client MUST let its user turn gravity off at once, wherever they are, so that a walker can always leave a well (ONOSENDAI: double C, keymap #1297).

**Down is `G`.** A client applies `G` to its walker wherever it would apply its world gravity. Down is the direction of `G`, and up is the opposite. A walker stands on a surface that `G` presses it against, walks across the plane square to up, and jumps along up. Blocks and the faces of objects hold a walker as they always do.

**The core is solid.** A client SHOULD hold its walker at the surface of a well's core, the sphere of radius `r_c` about its centre in the well's plane, as it holds a walker at a face whose `constrain` is `"all"` (DECK-0003 §1.12). A walker that finds itself inside a core, because a well was placed round it, is put on the surface along the line from the centre, or straight up along +Y when it is exactly at the centre. Like `constrain`, the core holds only the client's own walker, and never anyone else's movement.

**The core you stand on holds you alone** (arkinox, 2026-12-18: "stick to my gravity well i was walking on until I jumped"). While a walker stands on a well's core, that is while the core holds it at its surface and that well's pull presses it there, `G` is that well's own pull, `s × f` toward its centre by the falloff of §8.12.6, and nothing else: no other well, and none of the world's gravity. The lock ends when the walker leaves the surface: it jumps, gravity is turned off, the well stops pulling it (picked up, muted, turned off or ramped out), or anything else lifts it off. From then on `G` is the sum of §8.12.6 again, and a walker that lands on any core, the same one or another, is held by that core alone until it leaves it. Without this, wells close together pull a walker off the side of one core toward the others, and a walker cannot walk round its own planet.

- The lock never changes the falloff law, the ramp or which wells a reader keeps. It only chooses, while a walker stands on a core, which of the wells' pulls is `G`.
- A walker on a lone well feels no difference: on its core the world's gravity is already faded out (`W = 1`), and its pull is the whole of `G`.
- The lock holds only the client's own walker, as the core does, and gravity off still frees the walker at once.

**The walker's up follows the pull** (arkinox, 2026-12-16: "will the first person view orient up toward the gravity well's up? that would be ideal"). A client that applies wells MUST turn its walker's up, and the up of its first person camera, to follow `G`:

- The target up is `−G / |G|`.
- When `|G|` is less than **1/16 g**, as at a weightless point, the target up holds its last value.
- A client SHOULD turn the up toward its target along the shortest arc, easing over about **0.4 seconds**, and SHOULD keep the direction the walker faces as nearly unchanged as the turn allows. It SHOULD NOT jump. Under reduced motion it MAY ease more slowly.
- Leaving every field needs no rule of its own. `G` is then the world's gravity again, and the up eases back to +Y.

The sky of a room is drawn about +Y of the world, whatever up the walker has (§8.8.9). Turning the walker's up turns the view, never the sky.

How walking under a well looks, sounds and feels beyond this is the client's. Other blocks that bend down, such as walking on Ferrovein, are not part of this revision (§13).

#### 8.12.8 Finding, validity and how many (normative)

**Finding.** A reader finds every well of a room with the query that finds its Auroras and every other entry of its bags, `{"kinds": [33330], "#d": ["<lookup_id>"]}`, keeping per author the newest bag. It follows **Every page** and **Never older** of §8.8.5 exactly as for Auroras. A client in the room already makes this query.

**Validity.** For each author's newest bag of the room, a reader reads the well entries of the bag's list of entries, and of the sealed entries the bag names, in both planes, and checks each:

1. it is an item `CYBERSPACE_V2.md` §7.6 keeps: of `kind 3345`, signed, its signature verifies, and its `pubkey` is the bag's `pubkey`;
2. it carries exactly one each of `version`, `C`, `cores`, `strength` and `placed`, and at most one `status`, each with exactly the elements shown in §8.12.4 and a well-formed value: `version` is `"1"`, `cores` and `strength` are spelled as §8.12.4 gives them, `status` is `"out"`, and its `C` lies inside the room or its twin. A reader does not drop it for carrying `-` or for lacking it, nor for a tag it does not know;
3. the bag's `created_at` is at most 300 seconds ahead of the reader's clock;
4. its `placed` is not later than its own `created_at`, and its `created_at` is not later than the bag's.

An entry that fails any check is ignored alone. A picked-up entry pulls nothing. Every other entry that passes is a standing well. Unlike the Aurora, an owner may have many: a reader keeps every one of them.

**How many a reader checks.** A reader applies at most **64** standing wells in a room and its twin together, the same number it checks of Auroras (§8.8.8), and counts them as it opens bags. It opens the newest bag of each author in the order of the bags' `created_at`, oldest first, leaving out muted owners and muted wells before it counts. Within one bag, it takes the standing wells in order of `placed`, then the lower entry `id`, compared as lowercase hex. It stops at 64. The viewer's own wells are always applied, and do not count toward the 64. Wells add up, so this order decides nothing about how any well pulls. It decides only which wells a crowded room leaves out.

**Muting.** A viewer mutes an owner with the owner's pubkey in their mute list (NIP-51, `kind 10000`), which mutes that owner's wells with everything else of theirs. A viewer mutes an owner's wells in one room, and not the owner, with the tag `["gravity-well", "<owner pubkey>", "<lookup_id>"]`. That mutes every well of that owner in that room and its twin, including any the owner places there later. That tag MUST be one of the list's private items, which NIP-51 encrypts to the viewer, or a mute kept on the device only. It MUST NOT be a public tag of the list, for the reason §8.8.8 gives for the `aurora` tag. A client MAY also let its user turn a well off for a while, on the device only. A reader leaves out every muted well before it counts, and a muted or turned-off well pulls nothing and is not drawn.

**Watching.** Someone watching a place without walking in it, through a spectate, a VIEW or a broadcast such as Cyberspace TV, feels no pull, and sees the wells a viewer with no wells of their own would. A broadcaster SHOULD NOT show the wells of a bag that carries `["no-broadcast"]`.

#### 8.12.9 Changing, picking up and placing again (normative)

Every change is a new version of the owner's bag of the room, with a `created_at` strictly greater than the bag it replaces and with every other entry carried forward, as §8.8.6 says.

- **Changing the strength.** The owner's client replaces the standing entry with a new standing entry: the new `strength`, the same `C`, `cores`, `placed` and `from`, and a `created_at` of the time of the change.
- **Moving, or changing the cores.** An entry that changes `C` or `cores` is a new placement. A writer MUST give it a new `placed` equal to its own `created_at`, and MUST NOT carry the old placement time to a new coordinate or a new count. A client changes the cores by picking the well up and placing it again.
- **Picking up.** The owner's client writes the same entry again with `["status", "out"]` added, the same `C`, `cores`, `strength`, `placed` and `from`, and a `created_at` of the time of the pick-up, and publishes the bag again. The client returns what the well was placed from, as the entry says: with `["from", "well"]`, a Well of the entry's `cores` (a well of eight cores gives back a Well 8); without it, the cores. The entry decides, so every device of the owner returns the same, and no clock does.
- **The entry is never removed, only marked.** A writer MUST NOT remove a well entry from a bag, and MUST NOT pick up a well with a NIP-09 deletion request, for the reasons §8.8.6 gives: a deletion leaves the bag's address empty, and anyone who kept an older bag could publish it there and stand the well again.
- **Placing again.** A writer that places a well in a bag that holds a picked-up well entry of its owner SHOULD re-use it: it writes it again without `["status", "out"]`, with the `C`, `cores` and `strength` of the new placement, a new `placed` equal to its own `created_at`, and `["from", "well"]` if and only if the new placement is from a Well. A bag therefore holds at most as many well entries as its owner has ever had standing there at once.

#### 8.12.10 The chain: a well never changes what is valid (normative)

A well is client physics. It changes how a client moves its own walker, and nothing else. It is not a rule of the space, and it never changes what is valid:

- **Verifiers never read a well.** A verifier checks each action of a movement chain from its endpoints, its previous event and its proof (`CYBERSPACE_V2.md` §8.7), and reads no bag. A move is valid or invalid the same with a well, without one, or against one. A well never asks a chain for an action, a tag or a proof.
- **A well never moves anyone.** A client that walks its walker under a well records that walking exactly as it records any other: in hops and the other actions of `CYBERSPACE_V2.md` §8, which the walker proves and signs as always. Nothing a well does is published, and no action names a well.
- **Nobody else is held to it.** A reader MUST NOT reject, hide or mark another avatar's movement for not following a well, and MUST NOT apply a well to anyone's movement but its own walker's. Another client may not implement wells, may have its gravity off, may have muted the well, or may not hold the room's key. This is the courtesy rule of DECK-0003 §1.12, applied to gravity.
- **It is not a game verdict.** No game rule of this DECK reads a well, and a well decides nothing about liveness (`decks/README.md`, Game mechanics).

None of the owner's rulings asks a well to do more. It acts on the walking body and never on a chain, and a walker can always leave it (§8.12.7).

#### 8.12.11 Drawing a well: the core and the lensing ring (normative for clients that draw it)

A well's core and its ring are drawn in the well's plane, inside its room, wherever the viewer is in that room. A viewer outside the room never opens its bags, so never sees them. A client SHOULD draw them for every well it applies, and for no other.

- **The core** is a sphere of radius `r_c` about the well's centre, dark, in the Singularity core's look (DECK-0009 §2.3: a base of `#000000` and an accent of `#ffffff`): a black body with at most a thin pale rim. It is the surface walkers stand on (§8.12.7), so a client that holds its walker at the core MUST draw the core where it holds the walker.
- **The lensing ring** (arkinox, 2026-12-16: decision 5, A) SHOULD be drawn as a faint, thin ring about the core that always faces the viewer, at about twice the core's radius, as light bent round a black hole draws a ring. It SHOULD be visible from about twice the well's radius, `2R` from its centre, fading out toward that distance, so that a well can be seen before it is felt and gravity never surprises anyone. It MAY bend what is drawn behind it, as a lens would. It SHOULD NOT feed a bloom or glow pass, and SHOULD stay faint at every strength, so that it never outshines the scene. It holds still under reduced motion, and SHOULD NOT pulse in any case.
- **No text.** A client MUST NOT label a well in the scene, with its owner, its strength, its size or anything else, and MUST NOT show instructions about it in the HUD. What a well is, who placed it, and how to mute it belong to a list the viewer opens. The owner's design for ONOSENDAI lists wells with Auroras in one room chip: a sparkle icon that glows and pulses slowly while at least one is active in the room, still under reduced motion, which opens a list of each well's owner, size and strength with a switch and a mute for each (arkinox, 2026-12-16). A client MAY show a well's strength by how bright its ring is.

#### 8.12.12 Nothing reveals where a rare block is (normative)

Nothing a well entry carries, and nothing a client publishes for a well, may say anything about where a Singularity core is or was, exactly as §8.8.11 says of the Aurora. The entry carries no block id, no chunk, no survey and no time of mining. A client MUST NOT default the place of a well to where its cores were found, and SHOULD NOT suggest it. Where a well stands says only that its owner claims to have held that many cores, from anywhere, at any time, and only to those who have reached the room.

#### 8.12.13 Why these choices (non-normative)

- **An entry in the owner's bag of the room** (arkinox, 2026-12-16: "auroras should be in a bag, and so should gravity wells. people arriving will find them. people scouring the relay wont, because they dont know where the object is"). It follows the pattern of §8.8.13. A reader in the room finds every well with the one query it already makes, and to a relay a bag that holds wells is one ciphertext like every other bag.
- **The entry's kind, 3345.** It is the next item kind after the card's 3343 and the Aurora's 3344. The census of §14, item 5, found no event of kinds 3343 to 3349 other than 3342. On 2026-12-18 neither this specification and its DECKs, ONOSENDAI, cyberspace-mcp nor cyberspace-relay used 3345 anywhere. It is never published on its own, so relays never see it.
- **Pooled cores, six steps** (arkinox, 2026-12-16). Each step doubles the radius and the cost together, so a larger well is a real commitment of rare blocks, and cores must stay rare. Six steps keep a well's size readable at a glance, and make the largest a quarter of the room's side. Counts between the steps would make sizes that differ by a few gibsons.
- **The room's walls.** The room's bags are read only by clients in the room, so a well's pull could not reach past the wall even if this DECK let it: a walker next door never opens the bag. Saying so makes every client cut the field at the same place, and makes the edge a known one.
- **The falloff starts at the core's surface.** Measured from the centre, a walker standing on the core of the largest well would feel only 31/32 of its strength. Measured from the surface, `1x` means what it says: normal gravity where you stand on the planet. The line falls to zero at the edge, as ruled.
- **The world's gravity fades under the wells.** Added at full strength, the world's gravity would pull a walker off a well's underside, so no well of 1x or less could be walked round. Switched off anywhere inside a field, it would come back whole at the edge, a step from almost nothing to 1 g. Faded by `1 − W`, it is whole at every edge, gone on every core, and gone wherever wells together weigh fully, which is what makes a weightless point between two wells.
- **The solid core grows with the steps** (arkinox, 2026-12-16: "a 2-gibson sphere in the Singularity look; may grow with the steps"). A radius of one gibson per core keeps the planet's size and its field in one proportion at every step, so a thirty-two core well is a planet 64 gibsons across, a place to build on.
- **One plane.** A room and its twin share a bag, as the Aurora's sky is shared. But a well is an object in a place, not a sky, and its core must be there to stand on. A pull with no core in sight is the pull toward nothing that the ruling for a solid core set out to prevent.
- **Many wells, no first.** The Aurora needs a first, because a room has one sky. Wells add up, so a later well takes nothing from an earlier one. Order matters only when a room holds more wells than a reader applies, and then the Aurora's order is used, so that one rule serves both.
- **60 seconds and a ramp.** The Aurora's limit is a minute so that a sky is never strobed. A well that a script switches on and off would throw walkers about, which is worse. Two seconds is short enough that a placer feels their well almost at once, and long enough that it never yanks.
- **Client physics.** A chain proves where its signer went. It cannot prove what pulled them there, and no verifier could check a pull without reading every bag of every room the chain crosses. So a well, like a wall (DECK-0003 §1.12), is a courtesy each client applies to its own walker.
- **The core you stand on holds you alone** (arkinox, 2026-12-18, from play: three wells of four cores at 1x in one chunk, and the walker was pulled off the one it walked on toward the others). On a crowded patch of planets, the sum of every pull points between them, so a walker standing on one is dragged across its surface or off it, and the planet it chose cannot be walked round. Holding a standing walker to its own core alone keeps each planet a place to walk. Leaving the surface brings the sum back, so a jump between planets still feels every well and can be caught by another, and landing on that one makes it the walker's ground. The world's gravity is left out while locked because on a core of `1x` or more it is already gone, and on a weaker core it would pull the walker off the underside.
- **The camera's up** (arkinox, 2026-12-16). Without it a walker on a planet's side sees the world on its side. The hold below 1/16 g keeps the view from spinning at a weightless point, where the direction of `G` changes fastest. 0.4 seconds is quick enough to stay under the feet and slow enough not to jar.

### 8.13 The Missile Battery's recipe (normative)

Four Missiles built as one (arkinox, 2026-12-18: "4 missile blueprint builds adjacent in a bundle of four ... 400 missiles in one smash"). A battery is launchers grouped to fire together. Each of its four columns is the Missile's recipe (§8.10), upright: bottom to top a Cinderrock (id 7), a Basaltine (id 9), a Frostshale (id 6) and a Prismite (id 8). The four columns stand side by side in a square of two by two, all with their Cinderrock in the same layer, so that each layer of the build is four of one block. In box offsets `(x, y, z)`, the box being 2 cells along X, 4 along Y and 2 along Z:

| Cell | Block |
|---|---|
| `(0, 0, 0)`, `(1, 0, 0)`, `(0, 0, 1)`, `(1, 0, 1)` | Cinderrock, 7 |
| `(0, 1, 0)`, `(1, 1, 0)`, `(0, 1, 1)`, `(1, 1, 1)` | Basaltine, 9 |
| `(0, 2, 0)`, `(1, 2, 0)`, `(0, 2, 1)`, `(1, 2, 1)` | Frostshale, 6 |
| `(0, 3, 0)`, `(1, 3, 0)`, `(0, 3, 1)`, `(1, 3, 1)` | Prismite, 8 |

Every cell of the box is filled: 16 blocks, four of each. Each column touches two of the others through faces, and the fourth, across the square's diagonal, through edges.

Drawn facing the sun (`CYBERSPACE_V2.md` §11.3: looking along +Z, +X to the right, +Y up), the columns at `z = 0`; the columns at `z = 1` stand directly behind them and look the same:

```
y = 3   Prismite     Prismite
y = 2   Frostshale   Frostshale
y = 1   Basaltine    Basaltine
y = 0   Cinderrock   Cinderrock
          x = 0        x = 1
```

The recipe is standard (no location lock). Its box is 4 cells along Y, more than the bare hand's reach of 3, so it compiles only with the Compiler (§8.2). Its prize is `{"type": "tool", "tool": "missile", "count": 400}`: four hundred missiles, the same missiles as the Missile's prize, which a Swarm Pod fires (§8.11). That is twice what the same sixteen blocks make as four Missiles compiled one at a time.

**Which way it faces.** Each layer is one block type, so the build is the same under every quarter turn about Y and every mirror across X or Z, and a builder cannot build it facing the wrong way. Built upside down, with the Prismite at the bottom and the Cinderrock on top, it is a different arrangement with a different key, and compiles nothing; so is the build laid on its side.

**The columns must touch, in a square.** Four Missile columns with an empty cell between each two touch nowhere. Each is then an arrangement of its own: a smash takes only the column struck, which compiles as a Missile, fifty missiles (§4.2, §8.10). Four columns in a row along X or along Z, each touching the next, are one arrangement 4 cells long, 4 high and 1 deep, a different arrangement from the battery, and compile nothing. So do two or three columns touching, and a square with one column raised or lowered a cell.

Its encoding is `435942455253504143455f424c55455052494e545f56310202040007000700070007000900090009000900060006000600060008000800080008` (58 bytes); its key is `244c1783813cca7df2367de401c99d2f14fb025c4521f59f5ec0ccde16138c0a` and its lookup `3c686803e1915ca9f0a81d01130f57a5e526de7f784e2d280ab5f18f0c004032`. Upside down, its lookup is `c36700e96ee381dd69bc9e9883ae91a5fa54e2157a8498f039c9a27163ce3486`; the four columns in a row along X, `eb6238dfaf22b308758844b2083a53caee7fb78761532bed739c5a031f4d1d6c`. The vectors hold the recipe, the recipe upside down, the columns in a row, the recipe struck with the Compiler and bare-handed, and four columns an empty cell apart (§11).

### 8.17 Quarry Charge+ (its recipe normative, its behaviour non-normative)

A Quarry Charge that clears a larger box (arkinox, 2026-12-24: "an upgraded blueprint of the quarry charge that blasts 14x14x14 ... the recipe adds 20 blocks to make a full 3x3x3 cube"; and later the same day: "a 14 by 14 by 14 area can't be centered on the quarry charge +, so I think we need to change it to a 15 by 15 by 15 so the quarry charge + can be at the center"). Its recipe is the Quarry Charge's cross of seven (§8.5), unchanged, in the middle of a full cube of 27: a Mossveil (id 4) on each of the 8 corners, a Lumenwood (id 13) on each of the 4 upright edges, and a Driftsilt (id 3) on each of the 8 edges that lie flat. None of them is a rare block, and the recipe holds no Glowcore. Each layer from above (looking along −Y, +X to the right, +Z up, the `y` view of §5.3):

```
y = 0 and y = 2
z = 2   Mossveil    Driftsilt    Mossveil
z = 1   Driftsilt   Umberslate   Driftsilt
z = 0   Mossveil    Driftsilt    Mossveil
          x = 0       x = 1        x = 2

y = 1
z = 2   Lumenwood   Rustband     Lumenwood
z = 1   Rustband    Ferrovein    Cinderrock
z = 0   Lumenwood   Rustband     Lumenwood
          x = 0       x = 1        x = 2
```

Every cell of the box is filled: 8 Mossveil (4), 8 Driftsilt (3), 4 Lumenwood (13), 3 Rustband (5), 2 Umberslate (2), 1 Ferrovein (40) and 1 Cinderrock (7).

The recipe is standard (no location lock). Its box is 3 by 3 by 3, within the bare hand's reach, so it compiles with or without the Compiler (§8.2). Its prize is `{"type": "tool", "tool": "quarry-charge-plus", "count": 7}`: seven of them. They are counted apart from Quarry Charges, and neither is ever turned into the other.

**Which way it faces.** As in the Quarry Charge, the Cinderrock on +X is the one block that sets the facing. Mirrored across X, or turned a quarter turn about Y, the build is a different arrangement with a different key, and compiles nothing. Mirrored across Y or across Z it is the same arrangement.

Its encoding is 80 bytes; its key is `fcbe887e51896107ae211ddcab40e807097e635efa2b4fd15daaa82a95f1d2a3` and its lookup `2249a6089a966c2610f619278cce1e0f51b24ae95d665f41229eb44b489c9ee2`. Mirrored across X, its lookup is `09602481b023c750f09d3d1ad30d07abd56fbbd3bc1109d5b1b2c52c27f0d212`. The vectors hold the recipe, its mirror images across X and Z, and the recipe struck bare-handed (§11).

**How it behaves (non-normative).** As a Quarry Charge does (§8.6), but for its blast. ONOSENDAI's (arkinox, 2026-12-24):

- **The blast.** It clears a box of 15 by 15 by 15 cells, 3,375 in all, in the player's own layer, centred on the charge: on each axis it reaches 7 cells to either side of the charge's own cell, as the Quarry Charge's 7 by 7 by 7 box is centred on its. The box is the same whoever placed the charge and from wherever, and moving while the fuse burns does not move it.
- **Pickups.** They float, home in and last as a Quarry Charge's do. So many blocks at once may be shown as fewer pickups that each stand for several blocks of one kind; each block is still collected once.
- **When its blueprint is shown.** Once, when the player has placed 100 Quarry Charges in all, over all their devices.

### 8.18 The materials' recipes (normative)

Nine game recipes yield **made blocks** (DECK-0009 §2.3): blocks a player builds with, as they build with the ground's (arkinox, 2026-12-21 and 2026-12-22 for the first eight; 2026-12-25 for Mossweave). Every one is standard (no location lock). Layers and columns are given from `y = 0` up, and a layer is full: every cell of it holds the block named.

| Recipe | Blocks | Box (X, Y, Z) | Yields |
|---|---|---|---|
| Hullplate | three layers of 3 by 3: Gridstone (1), Ferrovein (40), Umberslate (2) | 3, 3, 3 | 8 Hullplate (64) |
| Bulk Hullplate | three layers of 6 by 6: Gridstone (1), Ferrovein (40), Umberslate (2) | 6, 3, 6 | 40 Hullplate (64) |
| Chromeblade | three layers of 3 by 3: Frostshale (6), Ferrovein (40), Rimeglass (10) | 3, 3, 3 | 4 Chromeblade (65) |
| Darkglass | a column: Canopy glass (14), Cinderrock (7), Canopy glass (14) | 1, 3, 1 | 3 Darkglass (66) |
| Strut | a column: Ferrovein (40), Ferrovein (40), Ferrovein (40) | 1, 3, 1 | 3 Strut (67) |
| Coil | a column: Cobaltine (41), Cinderrock (7), Cobaltine (41) | 1, 3, 1 | 3 Coil (68) |
| Thruster | a Glowcore (42) at `(1, 1, 1)`, a Coil (68) on each of its six faces, the other cells empty | 3, 3, 3 | 1 Thruster (69) |
| Lens | a column: Canopy glass (14), Prismite (8), Canopy glass (14) | 1, 3, 1 | 3 Lens (70) |
| Mossweave | two layers of 3 by 3: Umberslate (2), Mossveil (4) | 3, 2, 3 | 12 Mossweave (71) |

**Which way up.** The layered recipes are the same under every quarter turn about Y; upside down or on their side they are other arrangements and compile nothing. The columns and the Thruster are the same upside down; a column laid flat is another arrangement. Two builds that touch are one group (§4.1), so builds stand a cell apart to compile as separate builds.

**Which hand.** Bulk Hullplate is 6 cells wide, so only the Compiler compiles it (§8.2). The others fit the bare hand's reach and compile with or without the Compiler.

**Mossweave needs every block placed.** The ground makes Mossweave's arrangement by itself: where Mossveil is the surface and Umberslate lies under it (DECK-0009 §3), a patch of 3 by 3 cut free of its neighbours is the recipe. So this one recipe asks for more than §4.2 does. A group that is Mossweave's arrangement is a construction only where every one of its 18 cells is changed (§4.2: a block placed, whoever placed it). Where any of them is natural, a client MUST treat the group as §4.2 treats natural ground: the smash compiles nothing and breaks the blocks. The other recipes here keep the rule of §4.2, one changed block being enough, because no ground generates their arrangements.

Each recipe's key and lookup:

| Recipe | Key | Lookup |
|---|---|---|
| Hullplate | `36077482319a6a4f4e896b680391f68a88ee30071851698cd28af10c2cc9a40a` | `62e92bc0f85f8ff4d9710b910c8ae2ba45a379c5abb5557ecf9e531c056ebc7d` |
| Bulk Hullplate | `a639406e8f7ec5ef84ce00f49fe74f2a52fa47a9d0247820fd04b2a8b266163c` | `5040ee33809b337fcd8ee6b83c07105614de1c22bbaaf0611d5e7fcb236dfccb` |
| Chromeblade | `04488ecdf93dd04953ff673bfbc5504facc774bca95fb8b3b27c715ead599cde` | `4846e21c091af1f961d7666a195b30393e78477b62084e6d95f81a0e526dbf42` |
| Darkglass | `5f295c23853a89ef4183437af0e78fc8331c0b53bf1644fb3157ed8abfbdcc49` | `9a28da2793b5ec18e58b30aa15f25cbd8b4f2611c537cd49218f58f1426ff632` |
| Strut | `081111b384182fdd59bda85ba47992aae4bbbb8632f524ecc29ca84ec277e9f9` | `56e5af7641d86a5073676f96043566f128b7e59dbed600c5ee2b6cfe310c1cb6` |
| Coil | `f83a0f346ea40fefa483c0186984b6de376fc75128c550896c5925fe6c07b674` | `37c73acf796dd35ff5e6b121bc60d8649690204d98aa1a684d9997e61f1b72a7` |
| Thruster | `1ff567acc10d9e215e8b4033610f9761e045013de5cbd8591b91a45c976bf818` | `2cda33308f0cdbea7397586548d9504d4457e8beb48da7cb79471da0f8d461fd` |
| Lens | `b4afd4c7c0be4989cd17d2f85757d8b1ee245805d822dc2649830abebcfa4776` | `619d55c6b5926abd76fc4366ef0bdaa8d38b6a806c4eeb31bf9f70a179f13fdf` |
| Mossweave | `ebb6096bf49c5ba0ad49b364626d3fcab64b31956547572a1c81de799724d2ea` | `d9f4ff75a3390ef56af903b1b93f548e8542f62f7209dcb10f93f0f77b4890e0` |

The vectors hold all nine, with Hullplate and Mossweave upside down and a Strut laid flat, none of which compiles.

**Showing them (non-normative).** ONOSENDAI shows a material's blueprint once its user has collected any block the recipe uses (arkinox, 2026-12-21).

### 8.19 The Region Marker (normative for clients that implement it)

A **Region Marker** names the room it stands in. Its owner places it in a cell of a room and gives it a title, and a description if they like; whoever reaches the room sees the title, and whoever reads a relay without knowing where the room is learns nothing. It stays until its owner picks it up, and has no expiry. It lives as the Aurora lives (§8.8): a placed Marker is an entry in its owner's bag of the room, encrypted to the room, with no event of its own; placing needs no proof that the owner was in the room; the viewer's own Marker is the one they see, and otherwise the first placed (among people of one rank, since the Stack below); a mute is the remedy for abuse. These are arkinox's notes of 2026-12-27 and rulings of 2026-12-28 ("same as Auroric"), on a rule sheet whose every pick he accepted, with one change: a broadcast such as Cyberspace TV shows the Marker's title (§8.19.9).

**Tiers.** A Marker names the room of the tier its owner chooses when placing it: a **Chunk** (height 5), a **Quarter** (height 8), a **Grid** (height 12, the room above) or a **Strata** (height 16). Each tier is kept exactly as the Grid is: an entry in the owner's bag of that tier's room, sealed with that room's key. Markers of different tiers never compete, so a Strata and the Grid inside it can each have a name. Within one room, which Marker a viewer sees is decided by the Stack of DECK-0009 §7, without the home: the viewer's own, then the people the viewer follows, then everyone else, the earliest placed first among equals (§8.19.8). The **Lattice** (height 20), the **Nexus** (height 24) and the **Sector** (height 30) are too large for a sealed name anyone could read, and are named by a public record with a name proof, decided by the same Stack (§8.19.12). These are arkinox's rulings of 2026-12-29 ("sounds like a good plan"), 2026-12-30 (the names) and 2026-12-31 (the Stack: "The rules we developed for chunks is pretty great and can be our universal standard for this kind of contestable stuff").

The Region Marker is a held item from its own game recipe, of 22 blocks: a Lens, three Voidpearl (id 193), two Struts and sixteen Chromeblade, 3 cells wide, 3 deep and 5 high, so that only the Compiler compiles it (arkinox, 2026-12-27 and 2026-12-28). The Lens, the Strut and Chromeblade are made blocks (DECK-0009 §2.3), whose ids are not yet merged, so the recipe, its key and its lookup are not written down in this revision. They follow, as a game recipe of §8.4, once the made blocks are. Everything below holds however the Marker was made.

#### 8.19.1 Terms

- **Room, the room's key, the room's bags:** as §8.8.1 defines them, at the height of the Marker's tier: a Marker's **room** is the aligned region of its tier's height that holds its `C` (`CYBERSPACE_V2.md` §4.5). A Grid Marker's room is at **height 12**, a cube of 4,096 gibsons a side (ONOSENDAI calls it the h12). A Chunk Marker's room is the chunk of DECK-0009 §2.2, and its `lookup_id` is the chunk's. A room and its twin in the other plane share one `lookup_id`, one key and one bag per author, so one Marker names both.
- **Tier:** the height of the region a Marker names, in the entry's `tier` tag (§8.19.4). This revision defines seven tiers, four kept in a sealed bag and three by a public record:

  | `tier` | Name | A side | Kept as |
  |---|---|---|---|
  | `"5"` | Chunk | 32 gibsons | sealed, in the chunk's bag |
  | `"8"` | Quarter | 256 gibsons | sealed, in the Quarter's bag |
  | `"12"` | Grid | 4,096 gibsons | sealed, in the Grid's bag |
  | `"16"` | Strata | 65,536 gibsons | sealed, in the Strata's bag |
  | `"20"` | Lattice | 1,048,576 gibsons | a public name record, and a sign in the Grid's bag (§8.19.12) |
  | `"24"` | Nexus | 16,777,216 gibsons | the same |
  | `"30"` | Sector | 1,073,741,824 gibsons | the same |

  The names are arkinox's (2026-12-30). A client SHOULD call the tiers by them. Every other height is reserved for later revisions of this DECK. Heights 20, 24 and 30 (Lattice, Nexus and Sector) are public records, because a region key at those heights costs far more than a passer-by can spend (`CYBERSPACE_V2.md` §7.3); §8.19.12 defines them, and §8.19.1 to §8.19.11 speak of the four sealed tiers unless they say otherwise. Where this section says the room, its key, its bags or its `lookup_id`, it means those of the region at the Marker's tier.
- **Owner:** the identity that placed a Marker: the author of the bag that holds it, and the only one who may change it or pick it up.
- **Viewer:** a client's user, standing at a place, in one plane. A viewer stands in one room of each tier at once.
- **Marker entry:** a `kind 3346` item in the list of entries of one of the room's bags (§8.19.4). A **standing entry** is live: it names the room. A **picked-up entry** is the same entry marked `["status", "out"]`, and stands for nothing (§8.19.6).
- **Title:** the room's name as the owner gave it, in the entry's `title` tag: 1 to 32 characters on one line (§8.19.4).
- **Description:** the entry's `content`: up to 280 characters, possibly empty (§8.19.4).
- **Character:** one Unicode code point. Lengths in this section count code points, not bytes and not UTF-16 code units.
- **Placement time:** `placed`, the `created_at` of the Marker entry that placed a Marker, which every later entry of the same placement carries forward unchanged (§8.19.4).
- **Standing:** a Marker whose owner's newest bag of the room holds a valid standing entry for it, the one §8.19.7 keeps for that owner.

#### 8.19.2 Overview (non-normative)

| Kind | Name | Published? | Signed by |
|---|---|---|---|
| `3346` | the Marker entry | never on its own: inline in its owner's bag of the room at the Marker's tier (`kind 33330`, `d` = the room's `lookup_id`), sealed with the room's key | the owner, who also signs the bag |

Nothing else is published, and no event of a Marker's own reaches a relay. Placing a Marker writes nothing to the owner's movement chain.

The life of a Marker:

1. **Compile.** The player builds the recipe and smashes it with the Compiler. The Marker joins the inventory. Nothing is published.
2. **Place.** The player places it in a cell near where they stand, chooses its tier, and gives it a title and perhaps a description. Their client adds a standing entry to the player's bag of the room, whose `placed` is the entry's own `created_at`, and publishes the bag.
3. **Edit.** The owner changes the title or the description. The client replaces the entry with a new one that carries the coordinate and the placement time forward unchanged, and publishes the bag again. The Marker keeps its place in the order.
4. **Pick up.** The owner picks it up. The client marks the entry picked up, keeps it in the bag, and publishes the bag again. The Marker returns to the inventory, and viewers who saw it see the next in the order.
5. **Place again.** Placing again, here or at another coordinate in the room or its twin, re-uses the same entry with a new placement time, so it takes a new place in the order.

#### 8.19.3 Placing (normative)

Placing a Marker is publishing its owner's bag of the room with a standing entry added (§8.19.4), and nothing more. There is no action on the owner's movement chain and no proof that the owner was in the room, exactly as §8.8.3 says of the Aurora.

- **Local placement (client guidance).** A client SHOULD let its user place a Marker only where the user stands: in a cell of the room the user is in, in the user's plane, near the user's avatar. ONOSENDAI places it within 16 gibsons of the avatar on each axis, in open cyberspace only, never inside a game (DECK-0002) or its tutorial. A reader cannot tell where the owner stood, and MUST NOT ignore a Marker because nothing shows that its owner was in the room.
- **One per owner, many per room.** An owner has at most one Marker in a room and its twin together (§8.19.4), and may have one in each room of each tier; the signs of the public tiers are the one exception, since an owner's Grid bag may also hold one sign of each public tier beside its Grid Marker (§8.19.12.4): a Chunk Marker and a Grid Marker around it are two Markers in two rooms. Several owners may each have one in the same room; the order of §8.19.8 decides which a viewer sees. A writer cannot refuse a second owner's Marker, since it cannot read every bag of the room first; the mute is the remedy (§8.19.8).
- **The placing entry's time.** The entry that places a Marker MUST have a `placed` equal to its own `created_at`, as §8.8.3 requires of the Aurora.
- **First one wins, within a rank.** A Marker that already stands in a room cannot be pushed aside by a later one of the same rank: a player who places after it sees their own, and every other viewer still sees the first. Only the viewer's own Marker, and a Marker by someone the viewer follows, come before an earlier stranger's (§8.19.8).

#### 8.19.4 The entry: `kind 3346` in the owner's bag of the room (normative)

**Where it stands.** A Marker stands only as an entry of its owner's bag of the region at its tier: the `kind 33330` bag whose `d` is that region's `lookup_id`, sealed with that region's key, under every rule of `CYBERSPACE_V2.md` §7.6 and §8.6. For tier 12 that is the bag of the height 12 room, `d` = the room's `lookup_id` at height 12; for tier 5, the bag of the chunk, `d` = the chunk's `lookup_id`; for tiers 8 and 16, the bag of the room of that height. A Marker entry anywhere else stands for nothing: in a bag of another region or of a height other than its tier (except a sign of a public tier, which stands in a Grid bag, §8.19.12.4), in a room bag behind a door, inside a chest, or on its own. A reader ignores it there. A writer MUST NOT publish a `kind 3346` event on its own. A writer SHOULD carry a Marker entry inline, and a reader MUST also read one carried in a sealed entry (`kind 33335`), as §8.8.4 says of the Aurora.

**One per owner, region and tier.** A writer MUST NOT add a second Marker entry of a tier to a bag that holds one of that tier, standing or picked up: placing again re-uses the existing entry (§8.19.6). A sealed tier's entries stand only in the bag of their own room, so a bag holds one; a Grid bag may also hold its owner's signs of the public tiers, one of each (§8.19.12.4). A reader that finds more than one keeps one, by the rule of §8.19.7, and ignores the rest.

**The entry** is a nostr event in the bag's list of entries, signed by the owner:

| Field or tag | Value |
|---|---|
| `kind` | `3346`. An item kind, like the card's `3343`, the Aurora's `3344` and the gravity well's `3345`: never published on its own |
| `pubkey` | the owner: the bag's `pubkey` |
| `created_at` | when this entry was written: on the entry that places a Marker, its placement time; on a later entry, the time of the change |
| `content` | the description: 0 to 280 characters of plain text, empty when the owner gave none |
| `["version", "1"]` | exactly one. The rules of this section. A reader MUST ignore an entry whose `version` it does not know |
| `["tier", "<height>"]` | exactly one. The height of the region the Marker names, a decimal string with no sign and no leading zeros. In this revision the valid values are `"5"`, `"8"`, `"12"` and `"16"` (§8.19.1), and, for a sign only, `"20"`, `"24"` and `"30"` (§8.19.12.4). Other heights are reserved for later revisions of this DECK, which will say how a Marker of that tier is kept and read. A writer MUST write one of the four sealed tiers and put the entry in the bag of the room of that height, or write a public tier and put the entry, a sign, in the bag of the Grid that holds its `C`. A reader MUST drop an entry whose `tier` is missing, malformed, a height it does not support, or not the height of the room whose bag holds it, except a sign in a Grid bag (§8.19.7) |
| `["C", "<coord_hex>"]` | exactly one. The Marker's coordinate, 64 lowercase hex. It MUST lie inside the room or its twin, as `CYBERSPACE_V2.md` §7.6 requires of every item's `C`, and its plane bit names the plane the Marker itself stands in. It is where a client draws the Marker, in that plane only; the name it gives is the name of the room and its twin alike (§8.19.8) |
| `["title", "<text>"]` | exactly one. The title: 1 to 32 characters of plain text, stored as the owner typed it |
| `["placed", "<seconds>"]` | exactly one. The placement time in Unix seconds, a decimal string with no sign and no leading zeros except `"0"`. On the entry that places a Marker it equals the entry's own `created_at`; every later entry of the same placement, edits and the picked-up entry included, carries it forward unchanged |
| `["status", "out"]` | exactly one on a picked-up entry (§8.19.6), none on a standing entry |
| `["-"]` | NIP-70's protected tag, which `CYBERSPACE_V2.md` §7.6 requires on every item a writer signs into a bag |

The entry carries an `id` and a `sig` as NIP-01 gives them. It is signed by the owner's identity, not a builder key, so that a viewer who mutes the owner mutes the owner's Markers with them. A writer writes the tags above and no others. A reader ignores a tag it does not know.

**The text.** Both are plain text, with no markup of any kind.

- The **title** has 1 to 32 characters. It is one line: it holds no control character (U+0000 to U+001F, U+007F to U+009F) and neither U+2028 nor U+2029. It is not made of Unicode White_Space characters alone. A writer does not trim or change the case of what the owner typed; a client MAY show it in its own letters, ONOSENDAI in its HUD's capitals.
- The **description** has 0 to 280 characters. A line break is written as U+000A alone; it holds no other control character, and neither U+2028 nor U+2029.

A writer MUST NOT write a title or a description outside these rules, and a reader drops an entry whose text breaks them (§8.19.7). The limits keep a title readable on a wall label and, cut with "...", on a phone, and keep a description on one phone screen.

**Nothing public says there is a Marker.** Holding a Marker changes none of the bag's public tags, exactly as §8.8.4 says of the Aurora: a writer MUST NOT count a Marker in the bag's `contents` tags, and MUST NOT add a `hint`, sector tags, an `alt`, a `k`, a title or any other public tag to the bag because it holds one. A relay, and anyone who reads it without the room's key, cannot tell a bag that holds a Marker from any other bag, and cannot read its title.

**`placed` can be backdated.** It is the time its signer wrote, and nothing outside the signer witnesses it, as §8.8.4 says of the Aurora. An owner can claim an earlier placement than someone who placed honestly before them. This DECK does not guard against it. The remedy is a mute (§8.19.8).

**No broadcast.** An owner who asks broadcasters not to show their Marker adds `["no-broadcast"]` to the bag that holds it (`CYBERSPACE_V2.md` §8.13). The entry carries no such tag.

**An example.** An owner's bag of a room that holds an Aurora and a Marker has this plaintext (events shortened):

```json
[
  {"kind": 3344, "pubkey": "<owner>", "created_at": 1797379200, "tags": [["version", "1"], ["C", "<coord>"], ["color", "#3a2fd0"], ["placed", "1797379200"], ["-"]], "content": "", "id": "...", "sig": "..."},
  {"kind": 3346, "pubkey": "<owner>", "created_at": 1797600600, "tags": [["version", "1"], ["tier", "12"], ["C", "<coord>"], ["title", "The Quiet Stacks"], ["placed", "1797600000"], ["-"]], "content": "Old servers, kept warm.\nWalk in slowly.", "id": "...", "sig": "..."}
]
```

The Marker was placed at 1797600000 and edited at 1797600600; its placement time is unchanged.

#### 8.19.5 Finding a room's Markers (normative)

A reader finds every Marker of a room with the query that finds the room's bags, `{"kinds": [33330], "#d": ["<lookup_id>"]}`, keeping per author the newest bag, and reads the Marker entries in each. It follows **Every page** and **Never older** of §8.8.5 exactly as for Auroras. A client in the room already makes this query, and reads its Auroras, wells and Markers from the same bags.

**Four rooms where a viewer stands.** A viewer stands in four rooms at once: the chunk, the Quarter, the Grid and the Strata that hold its position. A reader that implements every tier derives the four rooms' keys and finds their Markers with one query, `{"kinds": [33330], "#d": ["<lookup_id at 5>", "<at 8>", "<at 12>", "<at 16>"]}`. It sorts each bag to its room by its `d`, and reads in each bag only the Marker entries of that room's tier (§8.19.7). A reader MAY implement only some tiers, and then leaves the others' `d` values out.

- **Crossing.** When its user crosses into a new room of any tier, a reader derives that room's key and asks for its bags. A crossing changes the small rooms far more often than the large ones: a Strata changes once in 65,536 gibsons. A reader SHOULD keep each room's key and bags for as long as its user stays in the room, and SHOULD ask for the rooms of several tiers that change at one crossing in one query.
- **Moving fast.** A reader MAY wait until its user slows before it reads the bags of a room the user will leave within about a second, such as a chunk crossed at speed. It never shows a name it has not read.
- **Cost (non-normative).** The four keys cost little more than the height 16 one: `CYBERSPACE_V2.md` §7.3 puts heights up to 16 within sub-second scanning on consumer hardware, and the Chunk, Quarter and Grid keys cost a small fraction of that.

#### 8.19.6 Editing and picking up (normative)

Every change is a new version of the owner's bag of the room, with a `created_at` strictly greater than the bag it replaces and with every other entry carried forward, as §8.8.6 says.

- **Editing.** Only the owner edits a Marker. The owner's client replaces the standing entry with a new standing entry: the new `title` or `content`, or both, the same `C` and the same `placed`, and a `created_at` of the time of the change. An edit never touches the placement time, so a Marker keeps its place in the order of §8.19.8 however often it is edited: an edit can neither jump the queue nor lose the spot. ONOSENDAI offers EDIT only while its user stands in the room.
- **Moving.** An entry that changes `C` is a new placement. A writer MUST give it a new `placed` equal to its own `created_at`, and MUST NOT carry the old placement time to a new coordinate.
- **Picking up.** The owner's client writes the same entry again with `["status", "out"]` added, the same `C`, `title`, `content` and `placed`, and a `created_at` of the time of the pick-up, and publishes the bag again. A reader ignores a picked-up entry (§8.19.7), and the next Marker in the order takes over at once. ONOSENDAI returns the Marker to the inventory. Nobody but the owner can pick a Marker up.
- **The entry is never removed, only marked.** A writer MUST NOT remove a Marker entry from a bag, and MUST NOT pick up a Marker with a NIP-09 deletion request, for the reasons §8.8.6 gives.
- **Placing again.** Placing a Marker in a room where the owner's bag already holds a Marker entry, picked up or standing, re-uses that entry: the writer writes it again without `["status", "out"]`, with the `C`, `title` and `content` of the new placement and a new `placed` equal to its own `created_at`. It MUST NOT carry the old `placed` into a new placement, for the reason §8.8.6 gives.
- **One change a minute.** A reader applies a change of a Marker (an edit, a pick-up, a move) no sooner than **60 seconds** after it applied the previous change of that Marker, as §8.8.10 says of the Aurora: a change that arrives sooner waits, and if several arrive, only the newest is applied. A new bag whose Marker entry is the same entry as before is no change of the Marker. A writer SHOULD NOT change one Marker more often than once every 60 seconds. The placing entry is shown at once.

#### 8.19.7 Validity for readers (normative)

For each author's newest bag of the room (§8.19.5), a reader reads the Marker entries of the bag's list of entries, and of the sealed entries the bag names, in both planes, and checks each:

1. it is an item `CYBERSPACE_V2.md` §7.6 keeps: of `kind 3346`, signed, its signature verifies, and its `pubkey` is the bag's `pubkey`;
2. it carries exactly one each of `version`, `tier`, `C`, `title` and `placed`, and at most one `status`, each with exactly the elements shown in §8.19.4 and a well-formed value: `version` is `"1"`, `tier` is a tier the reader supports (in this revision `"5"`, `"8"`, `"12"` or `"16"`) and is the height of the room whose `lookup_id` is the bag's `d`, or is a public tier (`"20"`, `"24"` or `"30"`) in a bag of height 12, a sign, which §8.19.12.4 then checks, `status` is `"out"`, its `C` lies inside that room or its twin, and its title and its `content` keep the rules of the text in §8.19.4. A reader does not drop it for carrying `-` or for lacking it, nor for a tag it does not know;
3. the bag's `created_at` is at most 300 seconds ahead of the reader's clock;
4. its `placed` is not later than its own `created_at`, and its `created_at` is not later than the bag's.

An entry that fails any check is ignored alone. A reader SHOULD NOT show an error to its user for it; a client MAY show its own user why their own Marker does not count.

**One Marker per owner, per tier.** A reader keeps at most one standing Marker per owner for a room and its twin together. Conflicts, the order of §8.19.8, mutes and picking up all work within one tier's region: Markers of different tiers never compete, and a Marker names only the region at its own tier. It first leaves out every picked-up entry, then every entry that failed a check. Among the owner's entries that remain, in either plane, it keeps the one with the earliest `placed`, then the lower entry `id`, compared as lowercase hex, and ignores the rest. When none remains, the owner has no Marker in the room.

A reader does not check where the owner stood, does not read the owner's chain, and does not check that `placed` is the true time of the placing entry. Opening the bag and checking the entry is the whole of the check.

#### 8.19.8 Which Marker a viewer sees (normative)

A room and its twin have one name. Take the standing Markers of a room and its twin, in either plane, one per owner (§8.19.7), leaving out every Marker the viewer has muted, every Marker of an owner the viewer has muted, and every Marker the viewer has set aside for this visit. They are put in the **Stack order** of DECK-0009 §7.3 without the home, as §6.2 orders records, with the earliest claim first, as DECK-0009 §7.5 orders surveys and §5.6 an author's claims:

1. by the owner's rank: the viewer's own Marker first; then the Markers of owners the viewer follows (`kind 3`, a `p` entry); then everyone else's;
2. within one rank, the smaller `placed` first;
3. then the lower owner pubkey;
4. then the lower Marker entry `id`, each compared as lowercase hex.

The **first** is the first in this order. Steps 3 and 4 break exact ties only, and the order is total. An owner has one Marker in a room (§8.19.7), so step 4 is never reached between two Markers; it is there so that the order is the Stack's.

This order keeps every rule of the first revision (arkinox, 2026-12-28: own first, then the earliest placed, then the lower owner pubkey) and adds the people the viewer follows between them (arkinox, 2026-12-31). A viewer who follows none of a room's owners sees exactly what the first revision showed them. There is no global true name: two viewers with different follows can see different names in one room, as two readers with different follows can see different blocks in one chunk (DECK-0009 §7), and that is the design.

- **A viewer who owns a standing Marker in the room or its twin sees their own there**, in either plane, whatever its place in the order, so that they never wonder whether it worked.
- **Every other viewer sees the first.** A later Marker never pushes aside an earlier one of the same rank. A Marker by someone the viewer follows comes before a stranger's, whenever each was placed. When the first is picked up, muted or set aside, the next in the order is seen at once.
- A viewer of a room with no standing, valid Marker that they have not left out sees no name.
- Someone watching a place without standing in it, through a spectate or a VIEW, sees what a viewer with no Marker of their own sees, ranked by the watcher's own follows. A broadcast such as Cyberspace TV, which has many watchers, orders as a viewer who has no Marker and follows no one, so that every watcher sees one name. A broadcaster SHOULD NOT show a Marker whose bag carries `["no-broadcast"]` (§8.19.4), and shows the next in the order instead.

**No home rank.** The Stack's first rank, the home owner (DECK-0009 §7.2), has no place in this order. A home is the 27 chunks around an identity's spawn: a porch at the scale of blocks, so that an identity's own build shows for everyone. A room of tier 8 or more may hold many identities' homes, so ranking home owners first would hand the name of a Quarter, a Grid or a Strata to whoever's spawn happens to fall inside it, and ranking them first only in a Chunk would give one tier a rule the others lack. A home owner who wants their chunk named places a Chunk Marker; it ranks as anyone's does, and the people who follow them see it first.

**Muting.** A viewer mutes an owner with the owner's pubkey in their mute list (NIP-51, `kind 10000`), as for any identity. A viewer mutes one owner's Marker in one room, and not the owner, with the tag `["marker", "<owner pubkey>", "<lookup_id>"]` in the same list, where `lookup_id` is the `lookup_id` of the Marker's room at its tier: for tier 12 the room's at height 12, for tier 5 the chunk's. It mutes that owner's Marker in that room and its twin, including any the owner places there later (arkinox, 2026-12-28). That tag MUST be one of the list's private items, which NIP-51 encrypts to the viewer, or a mute kept on the device only, and MUST NOT be a public tag of the list: a public tag would tell anyone who reads the relay that the owner keeps a Marker in the room with that `lookup_id`, which the bag keeps from everyone who has not reached the room. The `marker` tag is this DECK's addition to NIP-51, beside `aurora` (§8.8.8) and `gravity-well` (§8.12.8), which clients that do not implement it ignore. A reader MUST leave out both kinds of mute before it orders. Muting is the remedy for every abuse this section does not stop: a spam title, a Marker placed in a room its owner never stood in, or a backdated `placed`.

**Setting aside.** A client MAY let its user set a Marker aside for the rest of a visit, without muting it: on the device only, never published, and forgotten when the user leaves the room. A Marker set aside is left out of the order as a muted one is. The viewer's own Marker is never set aside.

**How many a reader checks.** A reader checks at most **64** Marker entries in one room and its twin, the same number as for Auroras (§8.8.8), and in the same way, for each room of each tier on its own: it opens the newest bag of each author, first the bags of authors the viewer follows and then everyone else's, each group in the order of the bags' `created_at`, oldest first, then the lower event id, leaving out muted owners and muted Markers before it counts, and stops after it has checked 64 Marker entries. A bag that holds no Marker entry does not count. The first is chosen among those it checked. The viewer's own Marker is always checked, and does not count toward the 64. Opening the follows' bags first keeps the order's second rank within reach, as DECK-0009 §7.1 counts the reader's own and its follows before strangers; a viewer who follows none of the owners opens the bags in the first revision's order. A room with more than 64 Markers is one its viewers are expected to clear with mutes.

#### 8.19.9 Showing a Marker (normative for clients that show it)

- **Plain text, never a link.** A client MUST show a title and a description as plain text. It MUST NOT render markup in them, MUST NOT make a link, an address, a nostr entity or any other part of them tappable, and MUST NOT fetch anything they name. A description keeps its line breaks. A Marker is a stranger's sign in a public place, and a sign must not be a way to send a viewer anywhere.
- **Where it is drawn.** A client draws the Marker itself at its `C`, in that plane only, as for every item. The name it gives belongs to the room and its twin alike.
- **What it names.** The room, and only the room, at the Marker's tier. A client MUST NOT show a Marker's title for any other region, nor for a room of another tier, and shows no name for a neighboring room whose key it has not derived: no key means no name, never a wrong one.
- **Several names at once.** A viewer stands in a room of each tier and may see a name in each. They never compete (§8.19.7): a Chunk's name and its Strata's name are both true for that viewer.

**ONOSENDAI (non-normative).** These are the client's, from the owner's rulings of 2026-12-28:

- **The chip.** While its user stands in a room with a Marker they see, a chip in a place of its own at the top left, above the status row so that no other chip moves: a signpost icon and the title, cut with "..." if long. When rooms of several tiers have a name, the chip shows the **smallest** named tier, with a small stack mark when larger ones have names too. It appears once the room's bags are read, however the user arrived (walking, a hop, a jump). Tapping it opens the Marker's sheet.
- **The address.** The sheet starts with the whole address, every named tier from the smallest to the largest, each with its tier's name ("Chunk", "Quarter", "Grid", "Strata", and the public "Lattice", "Nexus" and "Sector" of §8.19.12).
- **The sheet.** The title large, the description, the owner's face and name, "Marked" and its date, "Edited" and its date once changed, and the Marker's place. Then a row for every other Marker standing in the room, each with a switch to set it aside for this visit, and MUTE and BLOCK; muted ones are dimmed, with UNMUTE. The owner's own has EDIT and PICK UP.
- **The walls.** In WALK and the user's own VIEW, near a face of a room with a Marker they see: "NOW ENTERING" over the title from outside, "NOW LEAVING" over the title from inside, on the nearest face on each axis, fading in from 12 gibsons away and full at 2, in the look of the height 13 and higher boundary walls. A face can bound rooms of several tiers at once, since every face of a Strata is also a face of a Grid, a Quarter and a chunk; the wall shows the **largest** tier crossed there that has a name the user sees. Where two named rooms share a face, the two names take turns by rows. The client derives the neighboring room's key in the background once its user is within 64 gibsons of that face. A wall is a sign, never a barrier: it stops nothing (arkinox, 2026-12-28).
- **Cyberspace TV.** The broadcast shows the chip when the avatar on tape stands in a room with a Marker, at the cost of one room key per replayed room and tier, and draws no walls (arkinox, 2026-12-28).
- **On every device.** The owner's client keeps, for each room where it placed a Marker, its newest Marker entry and the room's key, and syncs them as NIP-78 app data (`kind 30078`) sealed to the owner, split into records with `d` = `onosendai/markers/<i>`, `i` from 0 to 15, the way it splits the rest of a player's sync (`onosendai/player/<i>`, `onosendai/hides/<i>`). Each room's entry goes in the record its room's `lookup_id` picks, so placing, editing or picking up one Marker signs again only the record that holds it. Only the `d` tag is public: no title, coordinate or key. Devices merge room by room: for each room they keep the newer entry, by `created_at` and then the lower entry `id`, so two devices that changed things offline agree whichever reads first. This is how every device of the owner counts the Markers still held the same, and never writes a second Marker into a room (§8.19.4). It is the client's own record, not part of this DECK: the bag of the room stays the only place a Marker is found.

#### 8.19.10 Nothing reveals where a rare block is (normative)

Nothing a Marker entry carries, and nothing a client publishes for a Marker, may say anything about where a Voidpearl or any other block of its recipe is or was, exactly as §8.8.11 says of the Aurora. The entry carries no block id, no chunk, no survey and no time of the smash, and a client publishes nothing when a Marker is compiled. A client MUST NOT default the place of a Marker, or its title, to where its blocks were found, and SHOULD NOT suggest it.

#### 8.19.11 Why these choices (non-normative)

- **An entry in the owner's bag of the room**, the pattern of §8.8.13 (arkinox, 2026-12-16 and 2026-12-28). A name is the plainest case for it: people who arrive should read it, and people who scrape a relay should not learn that a room has a name, or what it is. A reader in the room finds every Marker with the one query it already makes. A message entry (`kind 1`) with a marker tag would have needed no new kind, but other clients would show it as a stray message.
- **The entry's kind, 3346.** It is the next item kind after the card's 3343, the Aurora's 3344 and the gravity well's 3345. The census of §14, item 5, found no event of kinds 3343 to 3349 other than 3342. On 2026-12-28 neither this specification and its DECKs, ONOSENDAI, cyberspace-mcp nor cyberspace-relay used 3346 anywhere. It is never published on its own, so relays never see it.
- **The Aurora's order** (arkinox, 2026-12-28), now the Stack's (below). One room has one name for each viewer, as it has one sky, so a first is needed, and the Aurora's rule already gave one that no later Marker can break. Seeing your own first answers the question a placer always has: did it work.
- **An edit keeps `placed`.** A name that can be corrected without losing its place invites corrections, not pick-up-and-place games; a name that could take an earlier place by editing would be a way round first one wins.
- **A `tier` tag from the first revision** (arkinox, 2026-12-29). The owner planned Markers that name regions of other heights. Writing `["tier", "12"]` from the start, and having readers drop any tier they do not support, made a later tier a new value of a tag every reader already checks, not a new entry or a new version: a reader of the first revision ignores a Chunk, Quarter or Strata Marker instead of taking it for a height 12 one.
- **Four sealed tiers, split at height 16** (arkinox, 2026-12-29 and 2026-12-30). A sealed name costs whoever reads it the room's key. That is cheap up to height 16, which `CYBERSPACE_V2.md` §7.3 puts within interactive scanning, so Chunk, Quarter, Grid and Strata stay chalk on the sidewalk, readable by whoever passes and by nobody who only scrapes a relay. Above height 16 a passer-by cannot afford the key, so a sealed name there would be a name nobody reads; those tiers are left to a later revision. Fixed tiers, rather than any height, keep the names few, give each a plain word, and keep a viewer's query to four rooms.
- **The tier names** (arkinox, 2026-12-30) are abstract on purpose. At the Earth mapping of `CYBERSPACE_V2.md` §9 a Grid is about half a micrometer across, and real cities already exist on the globe, so no geographic word fits.
- **The Stack** (arkinox, 2026-12-31). Every contestable claim in Cyberspace is settled the way blocks are: by whom each reader trusts. The order of DECK-0009 §7 already gives every reader a deterministic answer, needs no witness and no timestamp anyone must trust, and lets a reader prefer the people they follow. Earliest-first within a rank is the order of surveys and claims (DECK-0009 §5.6, §7.5): the first to name a room keeps it among equals, as the first to survey a chunk keeps its revision. Newest-first, the order of cells, would let anyone rename a room by placing after it.
- **No anchoring in time.** A claim's `placed` can be backdated (§8.19.4), and the owner ruled against anchoring it, to Bitcoin or anything else (2026-12-31: "I dont think bitcoin helps at all"). A block hash in a claim proves only that it was made after that block, and an attestation that it existed by a later block delays every name by hours. Ranking follows first already gives a viewer names from people they trust, and a mute removes a backdater.
- **The mute is per owner and room**, `["marker", owner, lookup_id]`, as the gravity well's is, because an owner has at most one Marker in a room and the entry's id changes with every edit. It is private for the reason §8.8.8 gives.
- **Setting aside for a visit.** Seeing the other Markers of a room, and stepping past one for a while, is how a viewer gets past a spam name without deciding to mute anyone.
- **32 and 280 characters, counted in code points.** 32 fits a wall label, and a phone chip once cut; 280 fits the sheet on a phone without scrolling. Code points are what every language's string type can count the same way; bytes would give a Japanese title a third of an English one's room.
- **Strict text, never a link.** A reader drops a Marker with a control character or an overlong text rather than cutting it, so that every reader shows the same words. A sign that could carry a tappable link would be a phishing board in every crowded room.
- **One change a minute.** A script that renamed a Marker every second would turn a sign into a ticker. The Aurora's limit serves here too.
- **Walls are signs.** The height 13 and higher boundary walls never stop a walker, and the owner ruled that a Marker's do not either (2026-12-28).
- **No recipe in this revision.** The recipe needs the ids of made blocks that are still in review. The entry, the order and the mute do not depend on how the Marker was made, so they are written down first.

#### 8.19.12 Public name records: Lattice, Nexus and Sector (normative for clients that implement them)

Tiers 20 (**Lattice**), 24 (**Nexus**) and 30 (**Sector**) are named by a **public name record**, `kind 33346`, an event its owner publishes, and not by a sealed entry. A sealed name costs whoever reads it the region's key, and a region key at these heights costs far more than a passer-by can spend (`CYBERSPACE_V2.md` §7.3), so a sealed Lattice name would be a name nobody reads. A public name is found with no Cantor work at all, by a lookup computed from the tier and the region, and it costs its namer the region's Cantor work instead: the record carries a **name proof**, the residue openings of `CYBERSPACE_V2.md` §5.9 to §5.11 over the region's own integer, which only someone holding the region's three Cantor roots can make, and which anyone can check in a fraction of the time. The placed Marker itself still stands as a sealed entry in its owner's bag of the Grid it stands in, its **sign** (§8.19.12.4); the record, not the sign, is the name.

This is the one ruled exception to the rule that a placed object lives in a bag (§8.8, arkinox, 2026-12-16): arkinox ruled option A, public name records for the three top tiers, on 2026-12-31. The rest follows the rulings of 2026-12-29 ("can't we use residue openings to prove the legitimacy of a named area? but require the cantor root to name it?"; "sounds like a good plan"), 2026-12-30 (the names) and 2026-12-31 (conflicts by the Stack, and no Bitcoin anchoring: "I dont think bitcoin helps at all").

##### 8.19.12.1 Terms and overview

- **Public tier:** a `tier` of `"20"`, `"24"` or `"30"`:

  | `tier` | Name | A side | Kept as |
  |---|---|---|---|
  | `"20"` | Lattice | 1,048,576 gibsons | a public name record, with a sign in the owner's Grid bag |
  | `"24"` | Nexus | 16,777,216 gibsons | the same |
  | `"30"` | Sector | 1,073,741,824 gibsons | the same |

- **Region:** the aligned region of the tier's height that holds a gibson (`CYBERSPACE_V2.md` §4.5). A region and its twin in the other plane share one name, as a sealed room and its twin do.
- **Base:** the region's lowest corner, written as a coordinate (`CYBERSPACE_V2.md` §2.2) with plane bit 0: 64 lowercase hex, in which the lowest `tier` bits of each axis are zero. The region and its twin share it.
- **Name record:** a `kind 33346` event, published, addressable, signed by its owner (§8.19.12.3).
- **Sign:** the placed Marker of a public tier, a `kind 3346` entry in its owner's bag of the Grid that holds it (§8.19.12.4).
- **Name proof:** the seal, nonce and openings in a record's `proof`, `mn` and `mp` tags (§8.19.12.5).
- **Claimant:** the record's `pubkey`, its owner.

| Kind | Name | Published? | Signed by |
|---|---|---|---|
| `33346` | the name record | yes, on its own: addressable, `d` = the region's name lookup | the owner |
| `3346` | the sign | never on its own: inline in its owner's bag of the Grid that holds it, as every Marker entry (§8.19.4) | the owner, who also signs the bag |

The life of a public name:

1. **Compile.** The same Region Marker item as every tier (§8.19).
2. **Place.** The player chooses a public tier and a title. Their client makes the name proof, which takes seconds for a Lattice and hours for a Sector (§8.19.12.8), then publishes the record and the player's Grid bag with the sign added, both with the same `placed`.
3. **Edit.** A new description is a new record with the same proof, since the description is not part of the seed. A new title needs a new proof, because the title is. Either way the record and the sign carry `placed` forward unchanged, so the name keeps its place in the order.
4. **Pick up.** The owner publishes the record again with `["status", "out"]` and marks the sign picked up (§8.19.6).
5. **Place again.** A new `placed`, on a new record and a new sign. A new title needs a new proof; the same title may reuse the proof the owner already holds for that region, since `placed` is not part of the seed.

##### 8.19.12.2 The lookup

```
d = SHA256("CYBERSPACE_NAME_LOOKUP_V1" || u8(tier) || base)
```

where `"CYBERSPACE_NAME_LOOKUP_V1"` is those 25 ASCII bytes, `u8(tier)` is the tier as one byte (20, 24 or 30), and `base` is the base's 32 bytes. `d` is written as 64 lowercase hex. It costs one hash: no Cantor work, no key. Anyone can compute it for any region, which is what makes these names public (§12).

A viewer stands in one region of each public tier. A reader asks for their records in two steps, so that a region full of strangers' records cannot keep out the ones the viewer ranks first:

```
{"kinds": [33346], "#d": ["<d at 20>", "<d at 24>", "<d at 30>"], "authors": ["<viewer>", "<follow>", ...]}
{"kinds": [33346], "#d": ["<d at 20>"], "limit": 256}      then with "until", and the same for the d at 24 and at 30
```

- **Own and follows first.** The first query asks for the records of the viewer and of everyone the viewer follows (`kind 3`), with an `authors` filter, and has no limit. A reader MAY split a long list of follows across several queries.
- **Strangers, paged back past junk.** The second asks for everyone's records, one query for each region, in pages with a `limit` of **256**. A relay answers a limit with the newest records by `created_at`, so a reader MUST page back: it asks again with `until` set to the oldest `created_at` of the last page (or one second earlier, when a page brought no record it had not seen), until it **holds 256 strangers' records that pass the price**, the relay has no more, or it has downloaded **1,024** records for the region from that relay, its download budget (about 20 MB for a Lattice and 32 MB for a Sector at worst, spent only when a relay serves junk). The budget is for each region and each relay asked: a reader that asks two relays may download 1,024 records of a region from each. **The relay has no more** when a page brings no record the reader has not already seen, even after stepping one second further back. A page shorter than the limit is not the end, since a relay may answer fewer records than it was asked for. A record **held** is a stranger's newest record of the region whose signature verifies, that passes checks 3 to 5 of §8.19.12.6 (so it is valid, standing, not more than 300 seconds ahead and not muted), and whose proof passes Level 1's form and price (steps 1 to 3, one attempt). A record that fails any of these costs microseconds to drop, takes no place among the 256 and does not stop the paging, so records that cost nothing to make cannot fill the window, and a record dated in the future is dropped wherever it sits. A reader MAY hold more than 256 and MAY spend a larger budget.
- **Beyond the window.** A reader shows no name it has not fetched and verified. When a region holds more than 256 strangers' records that pass the price, a reader holds the newest 256, and an older stranger's record is not seen by a viewer who does not follow its owner. Pushing one out takes 256 newer records that each pay the price (§12). A crowded region is one a viewer settles by following or muting, as a crowded room is (§8.19.8). The viewer's own and its follows' records are always fetched in full, and never compete for the window.

- **Crossing.** When its user crosses into a new region of a public tier, a reader asks for that region's records. A Lattice changes once in 1,048,576 gibsons and a Sector once in 1,073,741,824, so a reader SHOULD keep each region's records and verdicts for as long as its user stays in it.
- **Near a face.** When its user is within **64 gibsons** of a face of a region of a public tier, a reader also asks for the region across that face, in both queries, so that its walls can show the name beyond (§8.19.12.10). Every face of a Sector is also a face of the Nexus and the Lattice inside it, so a reader near one asks for the neighbor of each. A face at either end of an axis, at 0 or at 2^85, has no region beyond it, and a reader asks for nothing there: unlike the wrapping of DECK-0009 §3.4, a region's neighbor never wraps around the axis.

##### 8.19.12.3 The record: `kind 33346` (normative)

| Field or tag | Value |
|---|---|
| `kind` | `33346`. Addressable (NIP-01): a relay keeps the newest record per owner and `d`, so an owner has at most one record per region and tier |
| `pubkey` | the owner, the claimant the seed names |
| `created_at` | when this record was written |
| `content` | the description, under the rules of the text in §8.19.4: 0 to 280 characters, empty when the owner gave none |
| `["d", "<lookup>"]` | exactly one. The region's lookup (§8.19.12.2) |
| `["version", "1"]` | exactly one. The rules of this section. A reader MUST ignore a record whose `version` it does not know |
| `["tier", "<height>"]` | exactly one. `"20"`, `"24"` or `"30"`, with no sign and no leading zeros |
| `["base", "<coord_hex>"]` | exactly one. The region's base (§8.19.12.1) |
| `["title", "<text>"]` | exactly one. The name, under the rules of the text in §8.19.4: 1 to 32 characters on one line, in the clear |
| `["placed", "<seconds>"]` | exactly one. The placement time, as §8.19.4 defines it: on the record that places the name, its own `created_at`; carried forward unchanged by every edit and by the picked-up record. It equals the sign's |
| `["proof", "<seal>"]` | exactly one on a standing record. The seal, 64 lowercase hex (§8.19.12.5) |
| `["mn", "<nonce>"]` | exactly one on a standing record. The nonce, 16 lowercase hex |
| `["mp", "<openings>"]` | exactly one on a standing record. The 16 openings, `16 × (128 + 64 × depth)` lowercase hex: 18,432 characters for a Lattice, 22,528 for a Nexus and 28,672 for a Sector |
| `["status", "out"]` | exactly one on a picked-up record, none on a standing one. A picked-up record MAY leave out `proof`, `mn` and `mp`, and a reader does not check them on it |
| `["alt", "<text>"]` | OPTIONAL, at most one. A NIP-31 description for clients that do not know the kind, such as `A Cyberspace region name`: at most 280 bytes of UTF-8 on one line, holding no control character (U+0000 to U+001F, U+007F to U+009F) and neither U+2028 nor U+2029, as a title |

The record carries an `id` and a `sig` as NIP-01 gives them, signed by the owner's identity, never a builder key, so that a mute of the owner mutes their names. A writer writes the tags above and no others. A reader ignores a tag it does not know.

**What the record does not carry.** A writer MUST NOT add a `C`, a height tag (`H` or `h`), a `hint`, sector tags, `contents` or NIP-70's `-` to a record. It names a region a million gibsons or more across and says nothing about where in it the sign stands or where its owner was. It is public, like the blueprint record (§5.1), so anyone may publish it again, and a relay that honors `-` would refuse that.

**`placed` can be backdated,** exactly as §8.19.4 says. The remedy is a mute.

**An example** (the proof shortened; the full one is in `marker-names-vectors.json`):

```json
{"kind": 33346, "pubkey": "<owner>", "created_at": 1798761600, "content": "Where the long rides end.\nKeep your lights low.",
 "tags": [["d", "<lookup>"], ["version", "1"], ["tier", "20"], ["base", "<base>"], ["title", "Straylight"], ["placed", "1798761600"],
          ["proof", "<64 hex>"], ["mn", "<16 hex>"], ["mp", "<18,432 hex>"], ["alt", "A Cyberspace region name"]],
 "id": "...", "sig": "..."}
```

##### 8.19.12.4 The sign (normative)

The sign is the Marker a player places for a public tier: the object others see where it stands. It is a Marker entry (§8.19.4) whose `tier` is `"20"`, `"24"` or `"30"`, in its owner's bag of the **Grid**, the height 12 room that holds its `C`. Every rule of §8.19.4, §8.19.6 and §8.19.7 holds for it, except the rule on `tier`:

- **Where it stands.** A sign stands only in its owner's bag of the Grid that holds its `C`. A reader drops an entry with a public `tier` found in any other bag, a chunk's, a Quarter's or a Strata's included. This changes §8.19.4's rule that an entry stands in the bag of the room of its own tier, for these three tiers alone: a bag at height 20 or more costs a passer-by too much to open.
- **One entry per tier in a bag.** A bag holds at most one Marker entry of each tier, standing or picked up: a Grid bag may hold its owner's Grid Marker and one sign of each public tier, and they never compete. This replaces §8.19.4's "one per owner, region and tier" for the Grid bag. A reader that finds two entries of one tier in one bag keeps one, by the rule of §8.19.7, and ignores the other.
- **Its text and time.** A writer writes on the sign the record's `title`, `content` and `placed`, and writes the sign again whenever it writes a new record for it.
- **When it is drawn.** A reader draws a valid standing sign, at its `C` in its plane, only when its owner's newest record for the region of the sign's tier that holds `C` is valid and standing (§8.19.12.6), passes its name proof, and carries the same `placed` as the sign. It shows the record's title and description, which win over the sign's own when they differ, as they may between a new record and the bag that follows it. A sign whose `placed` differs is one left over from an earlier placement, and is not drawn.
- **How many a reader checks.** A reader checks at most **64** signs of each tier in one Grid, in the way of §8.19.8: the viewer's own always, not counted; then the signs in the bags of owners the viewer follows; then everyone else's; each group in the order of the bags' `created_at`, oldest first, then the lower event id; leaving out muted owners and muted records before it counts. A sign is drawn only when its owner is not muted and its owner's record of the region is not muted (§8.19.12.7). A reader takes each record's verdict from the cache of §8.19.12.6, so a record already checked for the region's name costs nothing more for its sign.
- **What it names.** Nothing by itself. A sign is never a name: the region's name is decided by the records alone (§8.19.12.7), and a record counts with or without a sign, because no reader could find a sign in a region of 2^60 cells or more. A sign of tier 20 never counts as a Grid Marker, and is never one of the 64 Marker entries of §8.19.8: a Grid's order counts only tier 12.
- **Placing again** at another place in the same region writes the new sign and marks the old one picked up, in its own Grid's bag. A writer that cannot reach the old Grid's key still writes the new record, and the old sign is not drawn once the record's `placed` moves on.

##### 8.19.12.5 The name proof (normative)

The name proof is the hop proof of `CYBERSPACE_V2.md` §5.9 and §5.10, applied to the region's integer `region_n` (§4.7) with its own seed and its own domains. Everything §5.9 and §5.10 define holds as written, with these replacements:

- **The number.** The residues are of `region_n = π(π(cantor_x, cantor_y), cantor_z)`, the three axis roots of the region at the tier's height (§4.6, §4.7), with no temporal axis: `r_j = region_n mod p_j`, which a verifier computes as `pi_p(pi_p(cantor_x mod p, cantor_y mod p), cantor_z mod p)` (§5.9), never building a root.
- **The seed,** in place of `previous_event_id` wherever §5.9 and §5.10 use it (the primes, the leaves and the attempts):

  ```
  seed = SHA256("CYBERSPACE_NAME_SEED_V1" || claimant || u8(tier) || base || title)
  ```

  where `"CYBERSPACE_NAME_SEED_V1"` is those 23 ASCII bytes, `claimant` is the record's `pubkey` as 32 bytes, `base` is the base's 32 bytes and `title` is the record's title as UTF-8, exactly as stored. Every part before the title has a fixed length, so the concatenation is unambiguous.
- **The domains,** in place of the four hop domains:

  ```
  NAME_RESIDUE_PRIME_DOMAIN  = b"CYBERSPACE_NAME_RESIDUE_PRIME_V1"    # 32 bytes
  NAME_RESIDUE_LEAF_DOMAIN   = b"CYBERSPACE_NAME_RESIDUE_LEAF_V1"     # 31 bytes
  NAME_RESIDUE_GRIND_DOMAIN  = b"CYBERSPACE_NAME_RESIDUE_GRIND_V1"    # 32 bytes
  NAME_RESIDUE_SAMPLE_DOMAIN = b"CYBERSPACE_NAME_RESIDUE_SAMPLE_V1"   # 33 bytes
  ```

  so that a name proof never counts as a hop proof, nor a hop proof as a name proof.
- **h_max** is the tier, so `m`, the blocks and `depth` follow from it (§5.9, §5.10).
- **The price** is the sum of the budgets of the three axes, all at the tier's height: `A = max(1, 3 × B(tier))`, with `B` as §5.10 defines it.

Every other constant, encoding and rule of §5.9 and §5.10 is unchanged: the 16 samples, blocks of 8, primes of at least 2^61, a product of a quarter of the widest root, the grind height of 12 (its tree's base comes from the attempt's seed, not from the region), `PAD_LEAF`, the threshold `G × A < 2^256`, the draw, the openings and their widths.

| Tier | `m` | blocks | `depth` | `mp` characters | `A` |
|---|---:|---:|---:|---:|---:|
| 20 | 365,288 | 45,661 | 16 | 18,432 | 134,478 |
| 24 | 5,844,528 | 730,566 | 20 | 22,528 | 3,397,155 |
| 30 | 374,049,408 | 46,756,176 | 26 | 28,672 | 440,768,442 |

**Verification (Level 1)** is §5.11's, with everything derived from the record: the three axis bases and their height from `tier` and `base`; the seed from `pubkey`, `tier`, `base` and `title`; and from those `m`, `depth` and `A`. Then, in order: the form of `proof`, `mn` and `mp`; one attempt and the price; the 16 indices; and for each sample in ascending order its residue of `region_n` and its path to the seal. A record passes if and only if every step passes. **Level 2,** the full audit, rebuilds every root, every residue and the seal, and costs what making the proof cost. As for hops, no verifier is required to perform it: the true seal is a function of the record's public tags, so a false one stays detectable by anyone willing to do the work.

**What it proves.** That whoever made it held the region's three Cantor roots, or spent as much as building them: holding most residues costs most of the trees (§5.9, §5.11). The seed binds the proof to one claimant, one region and one title, so it cannot be copied to another owner, another region or another name, and every new seed is a fresh set of primes, so residues computed for one name are of no use for another. It does not prove when the name was made, nor that the owner stood in the region, and nothing in this DECK does (§8.19.12.11).

##### 8.19.12.6 Validity for readers (normative)

A reader checks each record it holds in this order, cheapest first, and drops a record that fails a check alone:

1. it is authentic: of `kind 33346`, with a valid `id` and `sig` (NIP-01);
2. it is the owner's newest record under that `d` among those that pass check 1: by `created_at`, and among equal times the lower `id`, as NIP-01 keeps addressable events. A record whose signature fails is dropped before this step, so a forged newer record cannot hide its owner's real one. A reader never goes back to an older record than the newest it has seen, so a replayed old record cannot stand a name its owner picked up, and an owner whose newest record fails a later check has no name in that region until it writes a valid one;
3. it carries exactly one each of `d`, `version`, `tier`, `base`, `title` and `placed`, at most one `status` and at most one `alt`, and, when it is standing, exactly one each of `proof`, `mn` and `mp`, each with exactly two elements; `version` is `"1"`; `tier` is a public tier the reader supports; `base` is 64 lowercase hex with plane bit 0 and the lowest `tier` bits of each axis zero; `d` is the lookup of `tier` and `base`; `title` and `content` keep the rules of the text in §8.19.4, and `alt` the rules of §8.19.12.3; `placed` is a decimal with no sign and no leading zeros except `"0"`, and is not later than `created_at`; `status`, if present, is `"out"`;
4. its `created_at` is at most 300 seconds ahead of the reader's clock;
5. its owner is not muted, and it is not muted (§8.19.12.7);
6. it passes its name proof at Level 1 (§8.19.12.5), checked only when §8.19.12.7 reaches it. A picked-up record stands for nothing, and its proof is not checked.

**The verdict cache.** A proof's verdict depends on the owner, the tier, the base, the title and the proof's three tags, and on nothing else: not on the reader, the time, the relay, the description, `placed`, `alt` or `created_at`. A reader SHOULD keep verdicts under the key

```
verdict_key = SHA256(JSON of [pubkey, tier, base, title, proof, mn, mp])
```

the JSON array of those seven tag values as strings, written as NIP-01 serializes an event (`null` for a tag a picked-up record leaves out), and never check one key twice. An edit of the description, of `alt` or of nothing at all reuses the verdict, and so does an owner who picks a name up and places it again with the same title and proof. A reader SHOULD NOT show an error to its user for a record that fails; a client MAY show its own user why their own record does not count.

**One change a minute.** A reader applies a change of an owner's record of one region (an edit, a pick-up, placing again) no sooner than **60 seconds** after it applied the previous change of that record, as §8.19.6 says of a Marker: a change that arrives sooner waits, and if several arrive, only the newest is applied. A writer SHOULD NOT write one record more often than once every 60 seconds. The record that first places a name is applied at once.

##### 8.19.12.7 Which name a viewer sees (normative)

A region and its twin have one name for each viewer. Take the records of the region that pass checks 1 to 5 of §8.19.12.6, one per owner (check 2), leaving out every picked-up record and every record the viewer has set aside for this visit. Put them in the **Stack order** of §8.19.8: the viewer's own first, then the records of owners the viewer follows (`kind 3`, a `p` entry), then everyone else's; within one rank, the smaller `placed` first; then the lower owner pubkey; then the lower event `id`. Unlike a sealed room's Markers, every key of this order is in the public tags, so a reader orders the records before checking a single proof.

The reader then checks proofs **in that order**, and the **first record that passes** is the region's name for that viewer. A record that fails is passed over, and the next is checked. It never shows a name whose proof it has not checked: no key means no name for a sealed room, and no proof means no name here.

- **The cap.** A failure counts toward the cap only when the record pays the price and then fails a residue or a path (step 5 of Level 1, `CYBERSPACE_V2.md` §5.11): a **paid failure**. A record that fails the form of its tags or the price costs the reader microseconds and never counts. A reader stops after **4,096** paid failures in one Lattice, **256** in one Nexus or **64** in one Sector, and shows no name there that it has not verified. A reader MAY offer its user the owners whose records failed, to mute them. Among strangers, a reader can only try the records it holds, at most 256 by default (§8.19.12.2), so the bound that applies is the smaller of the cap and what the reader holds: in a Lattice the window binds before the cap of 4,096 does, which still bounds a reader that holds more, or whose follows' records fail.

- **Your own.** A viewer who owns a standing record of the region sees it, whatever its place among the others, once it passes. A client MAY treat as passed a record whose proof it made and checked itself.
- **Watching.** Someone watching through a spectate or a VIEW sees what a viewer with no record of their own sees, ranked by the watcher's own follows. A broadcast such as Cyberspace TV orders as a viewer who has no record and follows no one, as §8.19.8 says.
- **Muting.** A viewer mutes an owner with the owner's pubkey in their mute list (NIP-51, `kind 10000`). A viewer mutes one owner's name of one region, and not the owner, with the tag `["marker", "<owner pubkey>", "<d>"]`, the same tag as §8.19.8's with the record's `d` in place of a room's `lookup_id`. It mutes that owner's records of that region and its twin, including later ones. A record is public, so this tag tells no one more than the record already does; it SHOULD still be one of the list's private items, as §8.19.8 requires of a sealed room's, so that a mute list does not publish whom its owner silenced. A reader leaves out both kinds of mute before it orders.
- **Setting aside** for a visit works as §8.19.8 says.
- **No global true name.** Two viewers with different follows can see different names for one Sector, as they can for one Grid (§8.19.8). That is the design (arkinox, 2026-12-31).

##### 8.19.12.8 Costs (non-normative)

The proof's work is the region's own. The figures below are estimates, extrapolated from `CYBERSPACE_V2.md` §5.12, measured on one core of a Ryzen 7 6800H with the prover in C and GMP and the verifier in C with 64-bit words: one residue of an h20 root costs 0.23 ms by the method of differences, which grows as `2^h`; one re-roll attempt costs 6.1 µs; an honest hop at h20, with its one tree, costs 4.74 s; and each height costs about 2.24 times the one below. Nobody has yet measured a name prover in C.

| Tier | an axis root | the residue list | the prover, about | of which the price | Level 1 | a junk proof is rejected after |
|---|---:|---:|---:|---:|---:|---|
| Lattice, 20 | 11 MB | 2.9 MB | 15 s | 0.8 s | 11 ms | the price and 1 sample, 0.7 ms |
| Nexus, 24 | 178 MB | 47 MB | 6 minutes | 21 s | 0.18 s | the price and 1 sample, 11 ms |
| Sector, 30 | 11.4 GB | 3.0 GB | 13 hours | 45 minutes | 11 s | the price and 1 sample, 0.7 s |

- **The prover** builds the three axis roots, as making a region's key does, reduces each modulo the product of all `m` primes, combines them there and splits the result down a remainder tree; then it seals the list and pays the price. A Sector's roots are 11.4 GB each, so a Sector prover that holds one root at a time still needs more than 16 GB of memory, and is desktop work for hours. A Lattice is seconds on a laptop, and a Nexus minutes.
- **The verifier** never builds a root: 17 prime derivations, one attempt, 48 axis residues and 16 paths. A junk proof that pays the price fails at its first sample with overwhelming probability, so rejecting one costs the price check and one sample, while making it cost its author the whole price (0.8 s, 21 s or 45 minutes of a core).
- **On a phone.** Level 1 at h30 is 11 s of a desktop core in C; a phone in a browser, with 64-bit words in WebAssembly, takes several times that. A reader checks in the background, keeps verdicts by their key (§8.19.12.6), and checks each region's records only until one passes, so a Sector's name is checked about once per Sector visited. Plain JavaScript BigInt, which `marker-names-reference.mjs` uses for clarity, is hundreds of times slower than word arithmetic, and is no guide to a client's cost.

##### 8.19.12.9 Relays

The record is a public event, so it asks something of a relay where the sign does not. A relay that accepts it keeps the newest per `(pubkey, kind, d)`, as NIP-01 says of addressable events.

- **What a relay checks.** A relay that accepts `kind 33346` SHOULD reject a record that fails check 3 of §8.19.12.6 (its shape), whose `created_at` is more than 300 seconds ahead of the relay's clock, or whose proof fails Level 1's form or price (steps 1 to 3 of `CYBERSPACE_V2.md` §5.11, one attempt: microseconds, no residue). It SHOULD accept a picked-up record, which carries no proof, only when it replaces a record of the same owner and `d` that the relay holds, since there is nothing else for it to pick up. A client whose pick-up a relay refuses because it reached the relay before the standing record it replaces SHOULD send the pick-up again once the relay has accepted that record. Then every record it serves cost its author the price, and a reader's pages (§8.19.12.2) hold no free junk. A reader does not rely on this: it drops the same records itself.

The longest standing record, a Sector's, is 31,165 bytes as a full event in JSON (with its `id`, `pubkey` and `sig`), 31,175 in an `EVENT` message, and 34,791 as a relay that writes a 4-byte character as a pair of `\u` escapes and an `alt` character as a `\u` escape counts that message, so a relay SHOULD cap the kind no lower than **36,864 bytes**, the next multiple of 4,096. A relay SHOULD NOT require NIP-42 authentication to read it, because a reader asks for it on crossing into a region. §10 has the canonical relay.

##### 8.19.12.10 ONOSENDAI (non-normative)

These extend §8.19.9's notes to seven tiers.

- **The chip** shows the smallest named tier where the user stands, sealed or public, with the stack mark when larger ones have names too. A Lattice name reaches the chip only where no Chunk, Quarter, Grid or Strata has one.
- **The address** on the sheet lists every named tier from the smallest to the largest: Chunk, Quarter, Grid, Strata, Lattice, Nexus, Sector.
- **The walls** show the largest tier crossed at a face that has a name the user sees. A Sector's face is also a face of every smaller tier, so it shows the Sector's name.
- **Placing a public tier** starts the proof at once, with a progress bar, and the client publishes the record and the sign when it is done. A Sector proof runs in the background for hours; on a phone the client says plainly that it is desktop work, and does not block the user.
- **Reading** a public name waits for its proof to pass: the chip and walls show a public name only once verified, never a name still being checked. Verdicts are kept by their key (§8.19.12.6) across visits.
- **Cyberspace TV** shows public names on the chip as for sealed ones, ordered as a viewer who follows no one.
- **On every device.** The owner's records are public and addressable, so every device of the owner reads them back from the relay, with their proofs; only a proof still being made is the device's own. The sign is synced with the other Marker entries (§8.19.9).

##### 8.19.12.11 Why these choices (non-normative)

- **Public records for the top three tiers, and only them** (arkinox, 2026-12-31, option A). A sealed name is readable only by whoever can afford the key, and above height 16 no passer-by can (`CYBERSPACE_V2.md` §7.3). The alternatives were names nobody reads or no names at all. The sealed tiers stay sealed, so the chalk on the sidewalk stays private and only the map's large lettering is public.
- **Residue openings as the cost** (arkinox, 2026-12-29). The cost of naming a region grows with the region, in the protocol's own currency of work, and a reader checks it in milliseconds to seconds without a root. NIP-13 difficulty would have needed a growth rate picked by hand and would favor whoever owns a GPU; the Cantor trees are what every Cyberspace client already computes.
- **No Bitcoin block hash, and no timestamp attestation** (arkinox, 2026-12-31). A block hash in the seed proves only that a proof was made after that block, never before, since anyone can use an old hash; an OpenTimestamps attestation proves "before" but delays every name by hours. Neither settles "earliest" without a wait, and the Stack settles it for each reader at once, as for blocks.
- **The Stack for conflicts** (arkinox, 2026-12-31: "our universal standard for this kind of contestable stuff"), the same order as every sealed tier (§8.19.8), so that a client has one rule for all seven.
- **Verify in order, stop at the first that passes.** The public tags give the whole order before any proof is checked, so a reader checks only the record it would show, and the records after it cost nothing. A flood of junk ahead of an honest record costs the reader one sample each and its author the full price each.
- **A cap on paid failures, sized by the reader's work.** A cap bounds a reader's work in a region a stranger floods with junk proofs dated early. Only a failure that paid the price counts: a record that skips the price, or whose tags are malformed, costs a reader microseconds to reject and its author nothing, so counting it would let anyone blank a region for free. A paid failure costs the reader about one sample of Level 1 (one sixteenth of §8.19.12.8's verify time: 0.7 ms, 11 ms and 0.7 s of a desktop core in C) and its author the whole price (0.8 s, 21 s and 45 minutes). The caps of 4,096, 256 and 64 hold a flood to about 3 seconds of a reader's core in a Lattice or a Nexus, and to 44 seconds in a Sector, checked in the background, where 64 is the sealed tiers' number (§8.19.8, DECK-0009 §7.1) and one Sector's flood costs its author 48 core-hours. The reader's own and its follows' records come first in the order, so the cap only ever falls on strangers, and a mute removes the flooder.
- **Paging past junk, a window of 256 and relays that check.** A relay answers a limit with the newest records, so a plain limit would let anyone push an honest record out with free records dated later. Paging back past every record that fails before the price leaves only price-paying records able to fill the window, so pushing a name out costs the price 256 times. The download budget bounds what a relay that does not check can make a reader fetch, and relays that check keep free junk off the network in the first place. The budget is counted for each relay, not shared among them, so that one relay full of junk cannot use up what a reader would spend on a relay that checks; a reader bounds its total by how many relays it asks. 256 is the Nexus's cap, a reader-sized number of records to hold for one region, and the follows rank keeps the window from mattering to anyone the viewer trusts.
- **The seed binds claimant, region and title, and not the description or `placed`.** A proof that could be moved to another owner, region or name would let one person's work name for another. The description can be corrected without redoing hours of work. Leaving `placed` out lets an owner who picks a name up and places it again with the same title reuse the proof they already hold.
- **Three budgets in the price.** Every name proof has three axes at full height, so its divisible residue work is about three times a one-axis hop's, and §5.10's rule of summing the budgets of the axes prices it the same way.
- **New domains, the same construction.** A name proof uses every constant of §5.9 and §5.10, so a verifier needs no new code beyond the seed and the domain strings, and the domains keep a name proof and a hop proof from ever counting as each other.
- **The record names the region by its base, and carries no `C`.** The base is public in the lookup anyway, and a reader needs it to derive the proof. A `C` would tell everyone where in the region the sign stands, which only passers-by should learn.
- **The sign in the Grid's bag.** The placed Marker stays an object that lives in a bag, per the location rule, and the Grid is the bag a reader already opens where it stands (§8.19.5). A sign is drawn only with a verified record of the same placement, so a sign cannot show a name its owner never proved, and an old sign left behind is not drawn.
- **A record counts without a sign.** A region of a public tier holds 2^24 Grids or more, so no reader could look for a sign before believing a name. The record's proof is the cost; the sign is what passers-by see.
- **No NIP-70 `-` on the record.** The record is public and meant to spread, as the blueprint record is (§5.1).
- **The kind, 33346.** It pairs with the entry kind 3346 as 33343 pairs with 3343 and 33340 with 3340. 33344 is withdrawn (§8.8.12). The census of §14, item 5, found no event of kinds 33341 to 33348, and on 2026-12-31 neither this repository, ONOSENDAI, cyberspace-mcp nor cyberspace-relay used 33346.
- **A public map.** Anyone can compute every region's lookup, and every chain is public, so a reader of the relay can list the names around every avatar. That is the trade the owner accepted for names above height 16. The record says only that its owner named the region, not where they stood or where the sign is.

### 8.20 The Well Cores' recipes (normative)

Six game recipes yield the **Well Cores** (DECK-0009 §2.3, made blocks 72 to 77), the first step of the gravity well's blueprint (arkinox, 2026-12-30, with the shapes of 16 and 32 and which way up ruled on 2026-12-31). A Well Core x is made of x Singularity cores (block 196), where x is one of the six steps of a gravity well (§8.12.1: 1, 2, 4, 8, 16 or 32), and each size is a block of its own, so each stacks apart. Every one is standard (no location lock), and every one is a full box: each cell of it holds a Singularity core, and nothing else is in it.

| Recipe | Box (X, Y, Z) | Singularity cores | Yields |
|---|---|---|---|
| Well Core 1 | 1, 1, 1 | 1: one core | 1 Well Core 1 (72) |
| Well Core 2 | 1, 2, 1 | 2: two, one on the other | 1 Well Core 2 (73) |
| Well Core 4 | 2, 1, 2 | 4: a flat square of two by two | 1 Well Core 4 (74) |
| Well Core 8 | 2, 2, 2 | 8: a cube of two by two by two | 1 Well Core 8 (75) |
| Well Core 16 | 2, 4, 2 | 16: four columns of four, a footprint of two by two | 1 Well Core 16 (76) |
| Well Core 32 | 4, 2, 4 | 32: a square slab of four by four, two high | 1 Well Core 32 (77) |

**Which way up.** Each box stands upright on a square footprint: its sides along X and Z are equal, and Y is up. So a quarter turn about Y is the same box, the same arrangement and the same key, whichever way it faces, and so is the box upside down. On its side it is another arrangement and compiles nothing: two cores side by side, the square standing on an edge, the sixteen lying two by two by four, or the slab standing four by four by two. Two builds that touch are one group (§4.1), so builds stand a cell apart to compile as separate builds.

**Which hand.** Well Core 16 is four cells tall and Well Core 32 four cells wide, so only the Compiler compiles them (§8.2). The other four fit the bare hand's reach and compile with or without the Compiler.

**Cores of the ground.** The rule of §4.2 holds, one changed block being enough. The ground places Singularity cores as very rare single blocks (DECK-0009 §2.3), so a core of the ground cut free of every neighbor is Well Core 1's arrangement but natural only: the smash breaks it and compiles nothing. Mined and placed again, it compiles.

**A Well Core is a block.** It is a made block like the others (DECK-0009 §2.3): placed in a layer, it fills its cell and pulls nothing. A recipe may ask for a Well Core in a cell as it asks for any block, as the Thruster's asks for Coil, and the Wells' recipes do (§8.21).

Each recipe's key and lookup:

| Recipe | Key | Lookup |
|---|---|---|
| Well Core 1 | `203a9b71f49b4078311208a7a0cbb0c0d92e22a970bbb918b1074d148d47ab43` | `9daae3ec708c33b6fcce70908d303e795bcf0ae4f6c2eb48a7514c480c183876` |
| Well Core 2 | `8bd225cea0b23d642b95989264ab81aa30e20fa50e6a9332727bf59043209f9c` | `0fa8ce36c1efb7c325ce2d9e0f7700f31d43cc7f1dcb67cd3678cd793d75f02c` |
| Well Core 4 | `e6ec778351d0d4fed5cd552174c64304fd8e31b4e595e7b087c49ec6f8466d53` | `7aea48a59ba044871f919df327c4193d867bec752063e9f12340c47555f9e16a` |
| Well Core 8 | `890ee4ea35c536749ddc779996ea93c64346500fa9a5c5f91bff4e679c143422` | `f9559946b43be9dc535253639f853ee55abe5a14a0d9bb77b202b9401353d951` |
| Well Core 16 | `219f4fdd208730740034203451150524a4e0a36b8cc9545b92593131b5c7ab0c` | `8fa7c320575aa22127f648f42826eb179b383664e0090545abbbb79c37f9e72f` |
| Well Core 32 | `7d1dab42e40b22fdf2c48ed6653d6d4661f5b31d7cf18127bd8878281651f5dc` | `0a732f39680b90392b68578848e179f457b0d8a2b304a346d127e7f6dbb2550b` |

The vectors hold all six, with Well Core 2 laid flat, Well Core 4 on its edge and Well Core 16 and 32 on their sides, none of which compiles; Well Core 16 struck with the Compiler and bare-handed, Well Core 32 struck bare-handed, and a core of the ground cut free beside one placed (§11).

**Showing them (non-normative).** ONOSENDAI shows the Well Cores' blueprints once its user has collected a Singularity core. Compiling any Well Core teaches the one Gravity Well blueprint (§8.21).

### 8.21 The Wells: their recipes, and placing a well from one (normative)

Six game recipes yield the **Wells** (DECK-0009 §2.3, made blocks 78 to 83), the second step of the gravity well's blueprint (arkinox, 2026-12-30, with the build ruled on 2026-12-31). A Well x is a gravity well of x cores, ready to place: placed, it is the well of §8.12 with `cores` = x, and picked up, it is a Well x again. Each size is a block of its own, so each stacks apart. Every recipe is standard (no location lock). The six are one blueprint, the Gravity Well, with a Well Core slot (below).

**The build.** Each recipe fills a box of 5 by 5 by 5 cells with 117 blocks, the same for all six but for its middle cell:

| Cells | Count | Block |
|---|---|---|
| the middle cell, (2, 2, 2) | 1 | the Well Core x (72 to 77) |
| the six cells that share a face with the middle, (1, 2, 2), (3, 2, 2), (2, 1, 2), (2, 3, 2), (2, 2, 1) and (2, 2, 3) | 6 | Coil (68) |
| the other cells of the inner 3 by 3 by 3, from (1, 1, 1) to (3, 3, 3) | 20 | Cobaltine (41) |
| the outer shell, every cell with a coordinate of 0 or 4, less its 8 corners | 90 | Chromeblade (65) |
| the 8 corners, (0 or 4, 0 or 4, 0 or 4) | 0 | empty |

| Recipe | Middle cell | Yields |
|---|---|---|
| Well 1 | Well Core 1 (72) | 1 Well 1 (78) |
| Well 2 | Well Core 2 (73) | 1 Well 2 (79) |
| Well 4 | Well Core 4 (74) | 1 Well 4 (80) |
| Well 8 | Well Core 8 (75) | 1 Well 8 (81) |
| Well 16 | Well Core 16 (76) | 1 Well 16 (82) |
| Well 32 | Well Core 32 (77) | 1 Well 32 (83) |

**One blueprint, a Well Core slot (arkinox, 2026-12-31: "there's only one gravity well recipe and you can just swap in any well core size you want").** The six recipes are one family, the **Gravity Well**: the build above with its middle cell left as a **slot** that takes any Well Core, 72 to 77. A client that shows the Wells' recipes SHOULD show them as this one blueprint, not six. Its picture is the build with the unknown block, 255 (DECK-0009 §2.3's extension marker, never placed), in the slot, read as "any Well Core". The slot is how the family is shown and taught, never how it is matched:

- **Matching.** A reader matches a smash's arrangement against the six arrangements of the table, exactly, as it matches every game recipe; nothing in the matcher takes "any". A build is one of the family exactly when it is the build with a Well Core in the slot, and the Well it yields is the one of that core: a Well Core 2 in the slot makes a Well 2, and a Well Core 16 in the same 116 blocks makes a Well 16. Any other block in the slot, such as a Singularity core or a natural block, or an empty slot, is none of the six and compiles nothing.
- **Keys.** The slot is no block, so the family's picture has no encoding, key or lookup of §3.4. Nothing is published under one, and a smash never asks for one. Each of the six keeps the key, lookup and prize of the table below, so every smash, every record and every vector of the six is unchanged.
- **Teaching.** Any one Well Core is enough to know the family. A client that holds game recipes back (§8.4) shows the Gravity Well once its user has collected any Well Core, 72 to 77, so compiling any Well Core teaches it. A client that knows the family names each build by the core in its slot ("Well 8"), and calls a near miss of the family a near miss of "a Well", its slot "a Well Core", whichever size was meant.

**Every way up.** The build is the same under every quarter turn about X, Y or Z and upside down, so it has one arrangement and one key whichever way it faces. Anything else round a Well Core is another arrangement and compiles nothing: a Singularity core in the middle instead of a Well Core, a filled corner, an empty cell of the shell, or a Coil and a Cobaltine swapped.

**Which hand.** Five cells wide, a Well is beyond the bare hand's reach of 3, so only the Compiler compiles one (§8.2).

**Placing one.** A Well in hand places a gravity well, never a block: the client opens its placing at the cell aimed at, where §8.12.3 allows, with `cores` fixed at x and the strength the placer's choice, and writes the entry of §8.12.4 with `["from", "well"]`. The Well x leaves the inventory when the entry is written, and comes back if the write fails. Picking the well up returns a Well x (§8.12.9), because its entry says it came from one. Every other reader reads it exactly as §8.12.8 says, ignoring `from`, and a client that does not implement the Wells reads it too.

**Not in a block layer.** A client that implements the Wells MUST NOT write a Well into a block layer (DECK-0009 §2.3). One found there is a made block that pulls nothing.

Each recipe's key and lookup:

| Recipe | Key | Lookup |
|---|---|---|
| Well 1 | `55f2126f48b70d8efafc0a6f4b57179cb65df5d2ccc6c00476c11fee06a4e035` | `6cc8795c0956c198de7cb7cb5197b87868755c9234fffedf6eaafbb54de7a9b3` |
| Well 2 | `2bf35bad93b35d103b9030c7e151246b7f54a8abf30c2ebb86018bc58d575ebb` | `cbb4aa681adc1d2a3a30ced746112f6af53ab08e0c94f71a359cc51bc2c4d93a` |
| Well 4 | `0c8a6ff47acc088b129478b1215b66e7ecaaf3f5a120e9c8c4d9fd49936d67ba` | `544a2d5f20ec68b30a6cf1b95aa87a7e779bad2678149251471c585257105546` |
| Well 8 | `8b90be78967d2d8b9df22e68a4489c040c411713372acf2e10b47241c4b9e959` | `0c8ebe955c3902e5a8ab78a0a8e5a4c75d864abd596182e1d1befb165e21cad8` |
| Well 16 | `ff462ef2f86970fcf45c81c8d07e81845c4518d514fc93c6c4af00b89af670b7` | `fb24cef5b95a4d180eae4c3f626abb97e05188e9928a5920ca11236835995a62` |
| Well 32 | `8da8e326fc545028a61816a0450699fddbcb22fae51d217d914bacedcdfabb0d` | `68509d93b44fd29cebf250270451c35cf4aeb115495002cab7b5524757c7939d` |

The vectors hold all six; Well 8's build with a Singularity core in the middle, with a corner filled and with a Coil and a Cobaltine swapped, none of which compiles; Well 8 struck with the Compiler and bare-handed; and the Gravity Well's slot, with each Well Core in it giving that Well's recipe, key and yield, and three other fills giving none (§11).

**Why a tag and not a time (non-normative).** Wells were not released when the Wells came, so a well placed from cores and one placed from a Well can stand in the same weeks, and no cutoff time tells them apart. A time would also give a free Well to whoever placed from cores after it (arkinox, 2026-12-31). The tag is written once by the placing client and carried with the entry, so every device reads the same answer from the entry alone.

**Showing them (non-normative).** ONOSENDAI shows one Gravity Well card, its slot reading "Any Well Core" and cycling through the six cores, and teaches it once its user has collected any Well Core, on any device, so compiling any Well Core teaches it (arkinox, 2026-12-31). It names a Well's build and warns about a near miss only once that card is held, as it does a later recipe's. The card is built in: as the slot has no key, its record is held under stand-in values, the SHA-256 of `CYBERSPACE_GRAVITY_WELL` and the SHA-256 of that, as the Beacon flare's guide is, and nothing is published or asked for under them.

## 9. Inventory (non-normative)

What a player carries is not part of this DECK, exactly as DECK-0009 §9 says of blocks, and as ADR-0001 of the ONOSENDAI project records (arkinox, 2026-11-25). A client keeps, on the device and per identity, on the honor system:

- the blocks its user has mined, which placing spends and a smash does not return;
- the Compiler, once made;
- held cards, each with where it was found and who left it;
- collected prizes, each with its record, creator, time and place;
- uncollected toys, and the smash log of §4.5.

Nothing checks any of it. A modified client can give itself every block, every card and the Compiler, and that is fine: the same is true of the workshop today. A smash's cost is a game cost that makes play feel earned, not security.

## 10. Relays (normative for relays that accept `kind 33343`)

- `kind 33343` is addressable, and a relay keeps the newest event per `(pubkey, kind, d)`, as NIP-01 says.
- A relay MAY refuse a record longer than 98,304 bytes in its own serialization. A relay whose serialization escapes characters that NIP-01's does not (such as `<`, `>` and `&` as six-byte escapes) can count a valid record as somewhat longer, because the title, the alt and the prize text are free text: at most 64 characters, 280 bytes and 280 characters. A relay SHOULD therefore cap the kind no lower than 106,496 bytes.
- A relay SHOULD NOT require NIP-42 authentication to read the kind, because a smasher asks for a lookup at the moment of the smash.
- `kind 3343` is never published on its own (§7.1). A relay MAY refuse it.

The canonical relay, `wss://relay.onosendai.tech`, accepts a kind only once it is on its whitelist. Since cyberspace-relay #52 (merged `d6eaf1e`, 2026-11-27) it accepts `kind 33343` with a cap of 106,496 bytes, and refuses `kind 3343` published on its own, as §7.1 and the rule above say.

**The Aurora and the gravity well** ask nothing of a relay. Each travels as an entry in a `kind 33330` bag (§8.8.4, §8.12.4), which every Cyberspace relay already accepts, and publishes no event of its own. Nor do the Region Marker's entries and signs (§8.19.4, §8.19.12.4).

**The Region Marker's name record (§8.19.12)** is a public event, `kind 33346`. It is addressable, and a relay keeps the newest per `(pubkey, kind, d)`, as NIP-01 says. A relay SHOULD cap the kind no lower than 36,864 bytes (§8.19.12.9), and SHOULD NOT require NIP-42 authentication to read it, because a reader asks for it on crossing into a region. A relay that accepts it SHOULD check each record as §8.19.12.9 says: reject a record whose shape fails, whose `created_at` is more than 300 seconds ahead, or whose proof fails the form or the price, and accept a picked-up record only in place of one it holds. The canonical relay does not accept `kind 33346` yet: whitelisting it there is a follow-up for cyberspace-relay, and that whitelisting MUST include these checks and a cap of at least 36,864 bytes. Until it lands, a client publishes records to the relays that accept them, and readers that ask only the canonical relay see no public names.

**The relay cap (non-normative arithmetic).** A record's canonical serialization is at most 98,304 bytes (§5.2). A relay that escapes characters NIP-01 does not can count it as longer, but only in free text, since every other value is ASCII hex, digits, a fixed word or base64. Free text is at most 64 + 280 + 280 + 64 = 688 characters (§5.3; the `alt` is at most 280 bytes, so at most 280 characters). The worst character costs 4 bytes in UTF-8 and 12 when a relay writes it as a pair of `\u` escapes, 8 bytes more; `<`, `>` and `&` written as six-byte escapes cost 5 more. So a valid record is at most 98,304 + 8 × 688 = 103,808 bytes as any such relay counts it, under 106,496.

## 11. Test vectors

`blueprints-vectors.json`, beside this DECK, is produced by `blueprints-vectors.mjs` (Node 18 or later, with `nostr-tools` 2.x for the signed events only) from `blueprints-reference.mjs`. Like the other vectors in this repository it is not normative: where it disagrees with this text, the text is right and the file is a bug.

| Section | What it holds |
|---|---|
| `constants` | the domain label as text and hex, the rounds, the key length, the reach with the Compiler (16) and bare-handed (3), the largest side, the record cap and the two kinds |
| `arrangements` | arrangements given by their box and cells, each with its encoding (in full, or its length and SHA-256 when it is too long to print), its key and its lookup: the Compiler's recipe; the same T upside down; the same T turned a quarter turn about Y, its head along Z; the Quarry Charge's recipe, its mirror image across X (a different key) and its mirror image across Z (the same key); the Aurora's recipe, the same upside down (a different key) and turned a quarter turn about Y (the same key); the Swarm Pod's recipe, its mirror image across X (the same key) and its mirror image across Z (a different key); the Missile's recipe and the same upside down (a different key); the Missile Battery's recipe, the same upside down and the four columns in a row along X (two different keys); Quarry Charge+'s recipe, its mirror image across X (a different key) and its mirror image across Z (the same key); the materials' recipes (§8.18), with Hullplate and Mossweave upside down and a Strut laid flat; the six Well Cores' recipes (§8.20), with Well Core 2 laid flat, Well Core 4 on its edge, and Well Core 16 and 32 on their sides (four different keys); the six Wells' recipes (§8.21), with Well 8's build round a Singularity core, with a corner filled and with a Coil and a Cobaltine swapped (three different keys); one Gridstone; an L of 4 Ferrovein, the same L turned a quarter turn about Y, and the same L mirrored across X (three different keys); a hollow 3 by 3 by 3 cube of Gridstone and the solid cube (a hollow and a solid differ); two blocks joined only at a corner; an arrangement with a special id (197) and an extension id (300); and a diagonal of 16 blocks through a 16 by 16 by 16 box, each touching the next only at a corner, the longest encoding without a lock |
| `location` | the Compiler's recipe built inside the chunk at (0, 0, 0), the region of height 5 at the origin (DECK-0009's origin chunk, whose lookup id is `3c5d8c49...c649`): the region's base, `region_n`, key and lookup id, the location encoding's length and SHA-256, its key and its lookup. Also the same recipe at height 6, which differs, and a box that straddles a border of height 5 regions and so has no location encoding there |
| `gather` | worlds of occupied cells, each with a hit cell, whether the hand is bare, and what the smash gathers: the reach, the group, its extent, whether it is isolated, the occupied cells that spoil isolation (`intruders`: the occupied cells outside the group that touch one of its blocks, which are always just outside the window), whether the group is the arrangement, and, when it is, the box and the lookup. The cases: the Compiler's recipe struck on each of its five blocks, with the Compiler and bare-handed (ten cases, one arrangement and one lookup); the recipe with a stray block touching it only at a corner (an arrangement with a different lookup); with a block two cells above it (still the recipe); with a block at (-1, 0, 1) relative to its box, and another at (3, 0, 1), each inside the box grown by one but touching nothing (still the recipe); an L with a block in its notch that touches nothing (an arrangement); a floating island of nine natural Gridstone, given with the generated ground it equals (natural only, no arrangement), and the same island with one placed Glowcore (an arrangement); a 16-cell row struck at either end (one arrangement, one lookup); a 17-cell row struck in the middle (isolated, but too long); a 40-cell row struck in the middle (the window holds 31 of it: not isolated, too long); bare-handed, the Quarry Charge's recipe, Quarry Charge+'s struck on a corner Mossveil, the Aurora's recipe struck on a top corner Prismite, and a player's L of four (all arrangements: a bare hand compiles anything within its reach), a 3-cell row struck at an end (an arrangement) and a 4-cell row struck at an end (not isolated); with the Compiler, the Swarm Pod's recipe struck on its Chronite and the Missile's struck on its Prismite (arrangements, the recipes' lookups), and the Missile's struck bare-handed on its Cinderrock (not isolated: it needs the Compiler); the Missile Battery's struck with the Compiler on a Cinderrock (an arrangement, the recipe's lookup) and bare-handed (not isolated: it needs the Compiler); four Missile columns an empty cell apart, struck on one (that column alone, an arrangement with the Missile's lookup); Well Core 16's recipe struck with the Compiler (an arrangement, the recipe's lookup) and bare-handed (not isolated: it needs the Compiler), and Well Core 32's struck bare-handed (not isolated); a Singularity core of the ground cut free (natural only, no arrangement) and the same core placed again (Well Core 1's lookup); Well 8's recipe struck with the Compiler (an arrangement, the recipe's lookup) and bare-handed (not isolated: it needs the Compiler); and two columns joined only by a bridge outside the window |
| `sheets` | the Compiler's recipe with every block revealed, with only the Glowcore revealed, and with nothing revealed: each sheet's `pal` and `cells`, and its expansion. Also sheets a reader MUST reject, each with the check it fails |
| `record` | a record of the Compiler-shaped arrangement with a `sno` prize, signed with a test key, with only the Glowcore revealed and the prize as a description; its sheet, its prize plaintext, the AES-GCM nonce, the prize payload, its serialized length, and that the prize opens with the key and not with the key of the upside-down T. Also a location-locked record of the same arrangement at height 5, with silhouette views and the prize's name shown, whose prize does not open with the standard key; and records a reader MUST drop, each with the check it fails: a missing or unknown version, a `C` tag, a `client` tag, a `title` with an extra element, an unknown sheet field and an unknown prize field, a needless escape and a space in `content`, a tab in the title, a prize name too long and one empty after trimming, a wrong key mark, a hidden prize with text, a location lock with no height, an unused palette id, and one over the size cap (given by its length and hash) |
| `card` | a card carrying that record, signed by the creator; a copy left by another key (§7.5), carrying the same record unchanged; a card whose record was altered, which a reader drops; and a card whose record is right but serialized with its fields in another order, which a reader drops because its `content` is not the canonical serialization |
| `size_bounds` | the worst case of §5.2 and §10, built and measured: a record at the cap with every tag and field, a full palette, four views and all free text made of quotation marks; its 148 structural and 2,212 total escapable bytes, the card of 101,012 bytes, the 30,058 bytes left in a chest, the sealed entry of 135,342 bytes, and the 103,808 bytes a relay that escapes free text could count |
| `rank` | records from the reader, a follow, two strangers and a muted stranger under one lookup, with two versions from one creator, and the order of §6.2 |
| `families` | the Gravity Well (§8.21): its box, its slot and the Well Cores the slot takes, the 116 blocks round the slot, and for each Well Core the encoding's SHA-256, key, lookup and yield of the recipe it makes (the same as that recipe's in `arrangements`); and for an empty slot, a Singularity core and a Glowcore, the encoding's SHA-256 and no recipe |

Some single values, for a quick check:

- The Compiler's recipe: encoding `435942455253504143455f424c55455052494e545f56310301030000002800000000002800000005002a0005` (44 bytes), key `593eabd69f12d642d07764e4a7599d1ce1aa1f75912928ef892dfdead5821e77`, lookup `84b131f9c9fd4fe30f118e8c115e7dfd86c7debd3d2f7cef26ddddae053f8564`.
- The Quarry Charge's recipe: encoding of 80 bytes, key `4a98648039e97902a1e300ec678a4a2d37dfdebf177b8ef5d644343cad3819d9`, lookup `e12e7f66a13349efa89ad831967ef367411d0c9831081b8d420993c4afb46995`. Mirrored across X: lookup `614e4b49781d79c8cc034489eb9dac75963ab121230f0f41c671cc3fbe31fbf1`.
- One Gridstone: encoding `435942455253504143455f424c55455052494e545f56310101010001` (28 bytes), lookup `31ad75408241a3fd7a5300c2196b0b0956e7edcdfa6f87e15e1948c012074e30`.
- The Compiler's recipe with a location lock at height 5, built in the origin chunk: encoding of 76 bytes, lookup `f34610ca40eac005349fc2d088c3a01766bdaf354c89bae876915ae327f7d3b8`.
- The Aurora's recipe (§8.7): encoding of 80 bytes, key `7d2a621d01796534ff928fba303dd18c943705bc9e9033c1e80aff80da0ac07e`, lookup `7a3cf68036b4b6d9c897a68e3edb979acde394ca5326244965a096815fc6d96d`. Upside down: lookup `ef8bd2d068e26a799baaf201841028da7106b3c5c7d3447600f4110a54c21637`.
- The Swarm Pod's recipe (§8.9): encoding of 466 bytes, key `0a11c4a3c3ccf8a26f11b0052c00f01d2e98633fc3030cfab84183d6676d7be0`, lookup `11f9dfe72b4f154e3a4164cc76d3d311be0e85bb111fa660022351e98546baaf`. Mirrored across Z: lookup `fadcdc358d549c01ea87161c7f181b010294de65d4e8677d61d0a2d5ba1db7cd`.
- The Missile's recipe (§8.10): encoding `435942455253504143455f424c55455052494e545f56310101040007000900060008` (34 bytes), key `2cfd6f4babc465db642c975cfd16507997958dbfc588cd6108a013ce02b29530`, lookup `7130c1f0776a53730dfb8961e1269a6d0078008679ee5e57d540eeea0f6b02ae`. Upside down: lookup `190bf61af36f41e589e77ca553ad0fbe1720c45f3fa6c4d1aa34abb2803c8531`.
- The Missile Battery's recipe (§8.13): encoding of 58 bytes, key `244c1783813cca7df2367de401c99d2f14fb025c4521f59f5ec0ccde16138c0a`, lookup `3c686803e1915ca9f0a81d01130f57a5e526de7f784e2d280ab5f18f0c004032`. Upside down: lookup `c36700e96ee381dd69bc9e9883ae91a5fa54e2157a8498f039c9a27163ce3486`.
- Quarry Charge+'s recipe (§8.17): encoding of 80 bytes, key `fcbe887e51896107ae211ddcab40e807097e635efa2b4fd15daaa82a95f1d2a3`, lookup `2249a6089a966c2610f619278cce1e0f51b24ae95d665f41229eb44b489c9ee2`. Mirrored across X: lookup `09602481b023c750f09d3d1ad30d07abd56fbbd3bc1109d5b1b2c52c27f0d212`.
- Hullplate's recipe (§8.18): key `36077482319a6a4f4e896b680391f68a88ee30071851698cd28af10c2cc9a40a`, lookup `62e92bc0f85f8ff4d9710b910c8ae2ba45a379c5abb5557ecf9e531c056ebc7d`.
- Mossweave's recipe (§8.18): key `ebb6096bf49c5ba0ad49b364626d3fcab64b31956547572a1c81de799724d2ea`, lookup `d9f4ff75a3390ef56af903b1b93f548e8542f62f7209dcb10f93f0f77b4890e0`.
- Well Core 1's recipe (§8.20): encoding `435942455253504143455f424c55455052494e545f563101010100c4` (28 bytes), key `203a9b71f49b4078311208a7a0cbb0c0d92e22a970bbb918b1074d148d47ab43`, lookup `9daae3ec708c33b6fcce70908d303e795bcf0ae4f6c2eb48a7514c480c183876`.
- Well Core 16's recipe (§8.20): encoding of 58 bytes, key `219f4fdd208730740034203451150524a4e0a36b8cc9545b92593131b5c7ab0c`, lookup `8fa7c320575aa22127f648f42826eb179b383664e0090545abbbb79c37f9e72f`. On its side, two by two by four: lookup `9ef4fa501a34683896279af3b8ed0a106778cdc98474f4a671e7d5b2b1bc2dc2`.
- Well 8's recipe (§8.21): encoding of 276 bytes (SHA-256 `0d18231836b6ce5f4376186a92ed38a514260bca0294004217b5497977602278`), key `8b90be78967d2d8b9df22e68a4489c040c411713372acf2e10b47241c4b9e959`, lookup `0c8ebe955c3902e5a8ab78a0a8e5a4c75d864abd596182e1d1befb165e21cad8`.

**The gravity well (§8.12).** `gravity-well-vectors.json`, beside this DECK, is produced by `gravity-well-vectors.mjs` (Node 18 or later, no dependencies) from `gravity-well-reference.mjs`. It is not normative either. Pulls are in units of `g`, distances in gibsons, and every number is rounded to 9 decimal places, so a port agrees when it is within 1e-6 of each.

| Section | What it holds |
|---|---|
| `constants` | the entry kind, the core's block id, the six steps, 32 gibsons per core, the three strengths, the room's height, the 64 a reader applies and the hold of the walker's up at 1/16 g |
| `pooling` | counts of held cores from 0 to 100, each with the step it places, the radius, the core radius and the cores kept |
| `falloff` | for each step, the weight `f` and the pull at each strength at the centre, the core's surface, a quarter, half and three quarters of the way to the edge, a gibson inside the edge, the edge and a gibson past it |
| `field` | bodies and wells given by coordinate, each with what each well contributes, `W`, `G` and the walker's up: no well; one core above, below and beside the body; on the core at 1x and 0.5x; four cores at 2x; inside the core and at the very centre (the up holds); two wells with the body half way between them (weightless, the up holds) and off the midpoint; two eight-core wells whose weights sum past 1; beyond the radius; thirty-two cores; a well near a room's wall with the body just outside the room (nothing) and just inside it; the body in the twin's plane (nothing); a room near 2^84 on every axis (the same field); and a weak pull just above the hold |
| `entries` | well entries checked against their room and bag (signatures left out): a standing entry, a changed strength, a picked-up entry, an unknown tag and a missing `-` (all kept), the twin's plane (kept), and fourteen a reader drops, each with the check it fails. Each kept entry has `from_well`, whether it was placed from a Well (§8.12.4): two placed from a Well, one standing and one with its strength changed and picked up, and three kept as placed from cores, `from` twice, `from` with another value and `from` of another length |

Some single values, for a quick check:

- One core at 1x, the body 10 gibsons below its centre: `f` = 22/31, `G` = (0, 13/31, 0), about (0, 0.419, 0), and the walker's up is −Y.
- Four cores at 2x, the body 35 gibsons along +X: `f` = 0.75, `G` = (−1.5, −0.25, 0).
- Two one-core wells at 1x, 16 gibsons apart, the body half way between: `W` = 1, `G` = 0, and the walker's up holds.

**The Region Marker (§8.19).** `marker-vectors.json`, beside this DECK, is produced by `marker-vectors.mjs` (Node 18 or later, no dependencies) from `marker-reference.mjs`, which takes its coordinates from `gravity-well-reference.mjs` and its region keys from `blueprints-reference.mjs`. It is not normative either. Signatures are left out: every entry is checked for its shape, as a reader does once the signature verifies.

| Section | What it holds |
|---|---|
| `constants` | the entry kind, the room's height, the supported tiers (`["5", "8", "12", "16"]`) and their names, the title's 32 and the description's 280 characters, the 64 a reader checks, the 60 seconds between changes and the mute tag's name |
| `room` | the room of the gravity well's vectors, base (3, 2, 7) times 4,096 in dataspace, and its height 12 `lookup_id` |
| `rooms` | a gibson of that room, the four rooms that hold it (its chunk, Quarter, Grid and Strata), each with its base and `lookup_id`, and the one query that finds their bags (§8.19.5) |
| `entries` | Marker entries checked against their room and bag: a standing entry, an edited title and an edited description (`placed` carried forward), a picked-up entry, no description, line breaks in the description, a title of 32 characters that is 33 UTF-16 code units, a description of 280 characters, a title of one character, an unknown tag and a missing `-`, the twin's plane, and a Chunk, a Quarter and a Strata Marker each in the bag of its own room, the Strata's `C` outside the Grid (all fifteen kept); and twenty-seven a reader drops, each with the check it fails: a title of 33 characters, empty, of spaces, with a line feed, a tab or U+2028, twice, missing or with an extra element; a description of 281 characters, with a carriage return or a NUL; an unknown version; a `tier` that is missing, the reserved `"20"`, written with a leading zero, or twice; a tier 12 entry in a chunk's bag and a tier 16 entry in a Grid's bag; a Chunk Marker whose `C` is in another chunk; `C` in the next room, `placed` with a leading zero or after `created_at`, an entry newer than its bag, a status other than `out`, another signer and the Aurora's kind |
| `order` | bags of the room and a viewer, with the Marker the viewer sees: a stranger sees the first; each owner sees their own; a tie goes to the lower owner key; a muted owner, a muted Marker and one set aside for the visit each give the next; the first picked up gives the next; an edit keeps its place; placing again starts over; two entries of one owner in one bag (the earliest kept); a backdated `placed` (first, the remedy being a mute); a follow's later Marker before a stranger's earlier one; the earliest among two follows; the viewer's own before a follow; a muted follow (the stranger is seen); and nothing standing |
| `checked` | seventy strangers' bags, oldest first, whose Markers were placed in the opposite order: the reader checks 64 and sees the 64th; the viewer's own bag, newest of all, is checked anyway; two muted owners are left out before counting; a followed owner's bag, the newest, is opened first and its Marker seen |
| `mute` | the mute tag for one owner and the room, whose `lookup_id` is the tier 12 region's, and the private items' plaintext that NIP-51 encrypts |

Some single values, for a quick check:

- The room's height 12 `lookup_id`: `faa377c86f86f7882d3012570719205a3c7b418a619ce9378e34ae13f0a3cd7f`, so the mute tag for owner `aaaa...aaaa` (64 `a`) there is `["marker", "aaaa...aaaa", "faa377c86f86f7882d3012570719205a3c7b418a619ce9378e34ae13f0a3cd7f"]`.
- A title of 31 ASCII characters and one emoji is 32 characters and is kept; one more character and the entry is dropped.
- At the gibson (14288, 9192, 30672) of that room, in dataspace, a viewer stands in the chunk with `lookup_id` `ab7567040fc61b6ad9015ab9100578e2f281f5c7be665836ff65fc251d8d1d4f`, the Quarter `cd0963b148039b549650b0d05367d6ef6a640262c5260cfd1131b9c4c7b048d1`, the Grid `faa377c86f86f7882d3012570719205a3c7b418a619ce9378e34ae13f0a3cd7f` and the Strata `6f34adf5ef1344bc1305d52ba8f25334b58a4ebd6b3b7a321598e88b5b8be8c4`, whose base is the origin.

**Public name records (§8.19.12).** `marker-names-vectors.json`, beside this DECK, is produced by `marker-names-vectors.mjs` (Node 18 or later, no dependencies) from `marker-names-reference.mjs`. It is not normative either. Before it writes anything, the generator runs the reference's residue machinery under the hop domains against `hop-residue-vectors.json` (`CYBERSPACE_V2.md` §5.10) and stops on any difference: every single value, prover value, verifier verdict and first failure, size and price there, 611 values. It then makes one real Lattice proof, which in plain JavaScript BigInt takes about three minutes of one core and well under 1 GB of memory, and checks it at Level 1. A Nexus's or a Sector's axis roots would take about 180 MB or 11 GB each, so for those tiers it gives derived values only. Signatures are left out; ids are NIP-01 ids of the unsigned events.

| Section | What it holds |
|---|---|
| `constants` | the kinds, the public tiers and their names, the sign's room height, the caps on paid failures (4,096, 256, 64), the strangers' window (256), page limit (256) and download budget (1,024), the 64 signs, the `alt` limit, the clock slack, the 64 gibsons of the far side, the lookup and seed domains, the four NAME and four HOP domains, the residue constants, and for each tier its side, `m`, blocks, `depth`, `B`, `A`, the `mp` length, the list's bytes and the axis root's bits |
| `hop_crosscheck` | the SHA-256 of `hop-residue-vectors.json` the generator checked, and how many values of each section it reproduced |
| `lookups` | a gibson near Earth's center whose Lattice, Nexus and Sector have three different bases on each axis: each region's corner, base and `d`, and the one query; and a gibson 10 gibsons inside its Lattice's low x face and 20 inside its high y face, with the two far sides and their query; and a gibson near the top end of every axis, which has no far side |
| `seeds` | the seed of the Lattice's name, and of the same with another title, another claimant, the Nexus and the Sector holding it, and a title outside ASCII: all different |
| `proof_h20` | the real Lattice proof: the seed, `m`, `depth`, `A`, the first 8 and the last prime and the SHA-256 of all of them, the first 8 residues and the SHA-256 of all of them, each axis root and `region_n` modulo `p_0`, the first leaf, the seal, the nonce, `G`, the attempt that meets the price, the attempt of nonce 0, the 16 indices, the three tags in full and the `mp` tag's SHA-256 |
| `checks_h20` | the 16 Level 1 checks one at a time: each index, block, position, prime, axis roots and residue modulo that prime, the block's residues, its leaf, its siblings and where its opening starts in `mp` |
| `verifier` | the Lattice proof judged under changes, each with the verdict and the first step that fails: unchanged (accepted); another title, another claimant and the next Lattice (the price); read as a Nexus, an opening one sibling short, an uppercase nonce and no `proof` (the form); a sampled residue flipped in the first and the last opening (a residue); another residue of the first opening's block and a sibling of opening 7 flipped (a path); two openings swapped (a residue); a nonce that misses the price; and a seal over junk with a nonce that really meets the price (the first residue) |
| `derived` | the Nexus and the Sector holding the gibson: base, `d`, seed, `m`, `depth`, `A`, the `mp` length, the list's bytes and the first 8 primes; for the Nexus also each axis root and `region_n` modulo `p_0` |
| `records` | records checked before any proof, with the proof's verdict where one was checked: standing, its description edited, its title edited with the old proof (valid, and the proof fails), picked up, without `alt` and with an unknown tag (six valid); and twenty-one a reader drops, each with the check it fails, an `alt` too long and one with a line feed among them; each with its verdict key, the same for the standing record, its description edit and the record without `alt` |
| `order` | stand-in records, each with its proof's verdict, and the name a viewer sees: the earliest; the next when the earliest fails; none when all fail; your own; a follow before earlier strangers; a failing follow; a muted owner, a muted record and one set aside; a newer picked-up record of an owner; a newer record whose signature fails (dropped, so the older one stands); a newer malformed record (no fallback); an edit that keeps its place; placing again; a backdated `placed`; and a tie on `placed` |
| `fetches`, `cap`, `relay` | The first query of a reader that follows two owners, and strangers' Lattice records fetched page by page: an honest record behind 300 records failing the price, 20 dated far ahead and 40 picked up by throwaway keys, all paged past (seen); 600 records failing the price on a relay that answers at most 100 a page, paged past to the honest record (seen); 1,100 records failing the form, which use up the budget of 1,024 (no name); 300 newer records that pay the price and fail a residue, which fill the window of 256 and push the honest record out (no name, 256 tries, under the cap of 4,096); and the same with the honest owner followed (seen at once). Then Sector records a reader holds: seventy paid failures, after 64 of which it stops; 300 form and price failures dropped while fetching, and 63 paid ones, which do not reach the cap; and a follow tried first. Then what a relay accepts of the real Lattice records: the standing record; and not the title edited with the old proof, a proof one block short, a record too far ahead, or a picked-up record of nothing it holds, which it accepts when it holds the owner's standing record |
| `signs`, `draw` | signs checked in their bags (three valid; a sign in a chunk's or a Strata's bag, outside its Grid, with a long title, or of tier 28 dropped), and whether a sign is drawn beside its owner's records: drawn, drawn with the record's title, and not drawn when `placed` differs, the record is picked up, there is no record, the record fails its proof, the owner is muted, or the record is muted; and `sign_bound`, seventy strangers' signs and a follow's in one Grid, of which 64 are checked, the follow's first |
| `mute`, `size_bound` | the mute tag of one owner's Lattice record; and the longest Sector record, 31,165 bytes as a full event in JSON, 31,175 in an `EVENT` message and 34,791 as a relay that escapes 4-byte characters and `alt` characters counts that message |

Some single values, for a quick check:

- At the gibson (2^84 + 5 × 2^30 + 3 × 2^24 + 2^20 + 777, 2^84 + 2 × 2^30 + 9 × 2^24 + 6 × 2^20 + 4242, 2^84 + 7 × 2^30 + 2^24 + 11 × 2^20 + 31337), the Lattice's `d` is `5a0f674bc04339d096433fe7395bbee90a54d70156f5a5c06922d2de001098d1`, the Nexus's `70eac06d506cd1a7c96e05bec8ce4017390a94cb7ebad4d5acce0b332041aa7d` and the Sector's `d4145e657b2483501ae7ac82a7fdf6d1676c9a230affa0b1cbf4eb5272cd78f1`.
- The Lattice proof for the title `Straylight`: `m` = 365,288, `depth` = 16, `A` = 134,478; `p_0` = 2646921403656625957; the seal `adf0ebe2acc344a5fb681f760a822c8c37a2e1a378a6515d650613e535cedc93`, the nonce 114,708, and an `mp` of 18,432 characters whose SHA-256 is `fc5a06ab0f78b6a52b7c2b321bece422e32cf8c85f6ae7fff9f50bbfcc76dc34`.

## 12. Security and privacy considerations

- **Guessing.** The lookup is public, so anyone can test guesses offline; each guess costs one PBKDF2 of 500,000 rounds (§3.6). How hard a blueprint is to guess depends on how many blocks it hides and of how many kinds. For reference, at about half a second a guess on a phone, and about 140,000 guesses a second on a rented rig of eight GPUs: 2 hidden blocks of known kinds, 2 possibilities, a second on a phone; 8 hidden blocks of 4 known kinds, 2 of each, 2,520 possibilities, about 20 minutes on a phone; 16 hidden blocks of 4 known kinds, 4 of each, about 63 million possibilities, about 8 minutes on the rig; 24 hidden blocks of 6 known kinds, 4 of each, about 3.2 quadrillion possibilities, about 700 years on the rig. A large build that hides one or two rare blocks is hardly a secret, and does not need to be: its challenge is gathering the blocks. A small build that hides everything is a puzzle whose misses are cheap. This revision shows creators no strength meter and no warning (arkinox, 2026-11-26: "allow all").
- **Tables.** With no per-blueprint salt (§3.6), anyone can compute the keys of small or common shapes once and keep them. Whoever holds such a table opens any blueprint on it without building. That is accepted.
- **Shared keys.** Two creators who publish the same arrangement share a key, so each can open the other's prize. A creator who wants a prize opened only by builders of their arrangement makes an arrangement nobody else is likely to make.
- **A record's hints are its creator's claims.** Nothing checks, before a build, that a record's shape and revealed blocks are those of the arrangement its prize was sealed with (§5.4). A creator can publish a misleading sheet, and builders spend their blocks on it. The mute list removes such a creator (§6.1). A client that has unsealed a prize MAY check the sheet against the arrangement that opened it, and tell its user whether the hints were true.
- **A record proves its creator knew the arrangement.** A prize that opens with the key was sealed by someone who held the key, which takes the arrangement (or a table, above). Nobody can attach a prize to someone else's lookup without knowing the arrangement, except under the game recipes and other public arrangements; the game recipes' lookups are handled apart (§6.1), and no record can give a tool (§5.5).
- **Solutions in layers.** A smash deletes the blocks in the smasher's layer, but if the build was already published in that layer before the smash, anyone who holds the chunk's region key can read the build's cells from the older version, and with them the solution. A builder who wants a solution private smashes within the session in which they placed the blocks, before the layer publishes (§4.3); ONOSENDAI then publishes nothing at all for those cells.
- **What a lookup query reveals.** A smasher's query names the lookup, so a relay learns that someone, from some network address, just built that blueprint, or tried a guess. A smash of a non-matching group asks for a lookup that names nothing, which also tells the relay that a smash happened. A client SHOULD ask only relays it already reads.
- **Location locks prove knowledge, not travel.** A region key costs the same from anywhere (`CYBERSPACE_V2.md` §7.1). A location lock asks that the builder know the key of a region of the stated height, which takes the region's work, and that the box lie in that region as the smasher's client sees it. A modified client can claim any position. The height is public, and narrows nothing by itself.
- **Pre-checking.** A modified client can make the key and ask the relay before smashing, which skips the gamble (§4.4). That costs the same time as any guess, and is the honor system's usual trade.
- **Cards and credit.** A card's record keeps its creator's signature wherever it is copied (§7.5), so nobody can present a copy as their own blueprint. A copy shows who left it, from the container's signature. A finder who knows the arrangement can still publish a record of their own for it, with their own prize, as any creator can; that is a second blueprint with the same lookup, under that finder's name.
- **Cards are not secret.** The record a card carries is public (§5.7). Finding a card is how blueprints reach people in play, not a lock on the record.
- **Oversized and malformed records** are dropped by every reader (§5.2, §5.4), alone, and the cards that carry them with them.
- **Pictures fetch nothing.** Views are data URIs (§5.3), so drawing a record's prize hints tells no server who looked.
- **Placing from afar.** Nothing proves that an Aurora's owner stood in its room (arkinox, 2026-12-15). Clients place an Aurora only where their user stands (§8.8.3), but a modified client can place one in any room whose key it derives. It still cannot displace an Aurora that already stands there, because the first one wins (§8.8.8). A viewer who does not want it mutes it or its owner.
- **Backdating.** The order of §8.8.8 is as strong as the placement time, which is the placing entry's `created_at` and so whatever its signer wrote. An owner can backdate it and claim to have placed first in a room where someone else did. Nothing in this revision guards against it (arkinox, 2026-12-15). Muting the Aurora or its owner removes it from that viewer's order, and the viewer sees the next.
- **Holding a room.** An Aurora has no expiry (arkinox, 2026-12-11), so the first one placed in a room stays first until its owner picks it up, even if its owner never returns. That is the ruling. A viewer who does not want a stranger's sky mutes the stranger, and anyone may place their own and see that instead.
- **Strobing.** Readers apply at most one change of an Aurora a minute and fade every change over a minute (§8.8.9, §8.8.10), so no script can flash a room's sky, however often it publishes. The brightness cap (§8.8.9) holds at every moment, so no colour can glare.
- **What an Aurora says.** In public, nothing: it has no event and no public tag of its own, and the bag that holds it says only that its author hid something in the room with that `lookup_id` (§8.8.4). Whoever derives the room's key reads the owner, the colour, the coordinate and the placement time. Placing writes nothing to the owner's movement chain, so nothing public says where the owner stood. Nothing an Aurora carries says anything about where a rare block is (§8.8.11). A colour is six hex digits and carries no text.
- **Replays.** Anyone can publish an older version of an owner's bag of the room again. Relays and readers keep the newest bag per author and room, and a reader never goes back to an older bag than one it has seen (§8.8.5). An Aurora entry is never removed, only marked, so a bag that holds one is never deleted (§8.8.6), and no address is left empty for an old bag to fill. A replay can therefore neither stand a picked-up Aurora nor bring back an old colour, wherever the newer bag is held.
- **What a relay sees.** A relay sees the owner's bag of the room, its `d`, its public tags and its size, and when each version was signed. Holding an Aurora adds no public tag (§8.8.4). A bag rewritten every minute for an hour, as a scripted sunrise rewrites it, shows that something in it changes often; it does not show what, or where.
- **Floods.** Anyone can publish many bags with a room's `d`, as they could before Auroras existed. Readers read every page of the room's bags (§8.8.5), so a flood of newer bags cannot hide the first Aurora, and a reader checks at most 64 Auroras (§8.8.8), so a flood of Auroras costs it no more than that.

- **Wells placed to annoy.** A client places a well only where its user stands (§8.12.3), but a modified client can place one in any room whose key it derives: on someone's build, at a spawn, beside a hyperspace port. Every walker there whose client applies wells feels it. A well can never hold anyone. Gravity off always frees a walker (§8.12.7), a walker inside a core is put on its surface, and nothing a well does touches a chain (§8.12.10). A viewer who does not want a well mutes it, its owner or the owner's wells in that room, or turns it off on the device (§8.12.8).
- **Cores on the honor system.** Singularity cores are rare, and placing them is the cost of a well, but the inventory is on the honor system (§9). A modified client can place wells of thirty-two cores without having mined one. The cost paces honest players, as every cost of this DECK does. It is not security. What bounds a reader's work is the 64 wells it applies in a room (§8.12.8), and mutes answer the rest.
- **Backdating wells.** A well's `placed`, and the `created_at` of its bag, are whatever its signer wrote. For a well they decide only which wells a reader leaves out of a room that holds more than 64 (§8.12.8). Wells add up, so a backdated well displaces nobody's pull. Muting removes it before the count.
- **What a well says.** In public, nothing: it has no event and no public tag of its own (§8.12.4). Whoever derives the room's key reads the owner, the coordinate, the cores, the strength and the placement time. Nothing a well carries says where its cores were found (§8.12.12).
- **Comfort.** A view whose up turns can unsettle some people. The up eases rather than jumps, holds at a weightless point, and may ease more slowly under reduced motion (§8.12.7). A user who does not want it turns gravity off, or turns wells off.

- **Public names are a public map.** Anyone can compute the lookup of any region of a public tier (§8.19.12.2), and every chain is public, so whoever reads a relay can list the Lattice, Nexus and Sector names around every avatar. That is the trade arkinox accepted for names above height 16 (2026-12-31). A record says that its owner named the region, and nothing about where in it the sign stands, where its owner was, or whether they were ever there. The sealed tiers keep everything §8.19.4 says.
- **Copying a name proof.** The seed binds the claimant, the tier, the region and the title (§8.19.12.5), so a proof copied to another owner, region or title fails, almost always at the price check. Holding a region's roots saves the trees, a quarter of a proof's work or less, and nothing else: each new claimant or title draws new primes, and its residues and price must be paid again.
- **Junk proofs and floods.** Anyone can publish records with false proofs, under as many throwaway keys as they like. One that fails its shape, its clock, its proof's form or the price costs nothing to make, and nothing to drop: a relay that checks (§8.19.12.9) refuses it, and a reader pages past it (§8.19.12.2) without counting it toward its window or its cap (§8.19.12.7). Against a relay that does not check, a flood of such records can use up a reader's download budget of 1,024 records, which a reader avoids by asking relays that do. A record that pays the price costs its author the whole price (0.8 s of a core for a Lattice, 21 s for a Nexus, 45 minutes for a Sector) and fails a reader's first sample with overwhelming probability, so it costs a reader one sample (§8.19.12.8). **Pushing an honest stranger's name out** takes 256 newer records that pay the price, enough to fill a reader's window: about 256 × 0.8 s, **3.4 minutes of a core, for a Lattice**, **1.5 hours for a Nexus** and **8 days for a Sector**. Then a viewer who follows nobody there sees no name, or the flooder's name if one of its records really verifies. The push-out costs its author once, not again and again: re-signing a record with a newer `created_at` reuses its proof, which binds neither `created_at` nor `placed`, so the flood stays newest as long as its author keeps re-signing, for free. A region also holds an honest record past a reader's paging when more than 256 records share its exact `created_at`, since a page with nothing new steps one second back; on a relay that checks, those records too must each pay the price, so it costs the same 256 paid records. That is the ruled design: the viewer's own and its follows' records are fetched in full, tried first and never pushed out, and a mute removes the flooder (arkinox, 2026-12-31: the Stack for every contestable claim).
- **Backdating names.** A record's `placed`, like a Marker's, is whatever its signer wrote, and nothing in this DECK guards it (§8.19.12.11, no anchoring). A backdated record with a valid proof comes first among strangers; it still cost its author the region's work. Following the people you trust ranks their names first, and a mute removes a backdater.
- **Replays of records.** Anyone can publish an owner's older record again. Relays keep the newest per owner and region, and a reader never goes back to an older record than one it has seen (§8.19.12.6), so a replay cannot stand a name its owner picked up, nor bring back an old title.

## 13. Out of scope (non-normative)

- **Paid blueprints.** A purchase secret, delivered by Fanfares, mixed into the key as a third kind of lock, so that a non-buyer who guesses the shape cannot find or open it. It needs a Fanfares team ruling and its content policy (no adult content).
- **Crew-only locks**, a secret shared with a crew and mixed into the key.
- **The turntable**, a low-detail grey model of the prize that the finder can turn.
- **Made blocks beyond those of DECK-0009 §2.3, and tools beyond those of §5.5, as prizes**, with the recipes that yield them, once their block ids (DECK-0009 §2.3, ids 84 to 191) and tool names are allocated.
- **Wake recipes**, structures that are tapped to start working rather than smashed (a kiln, a cabinet, a beacon). They delete nothing, so they are not blueprints in this DECK's sense.
- **"Built it" notes**, public proof that someone built a blueprint (a hash of the key and the builder's pubkey), for build counts and, later, ratings. Ratings are parked (arkinox, 2026-11-26).
- **More hints**: block counts, a palette, riddles, blocks revealed at a Bitcoin block height, and partial checks that smash part of a build alone. Whatever is added, an automatic "you are getting closer" signal stays out, because it would be an answer key that guessers could climb one cell at a time.
- **Other blocks that act on walkers**: walking on Ferrovein, floating in Tidewater, the updraft over Magmaflow, Voidpearl windows and Chronite motion, and which of them wins where one meets a gravity well. The design notes rank Ferrovein contact above a well, and a well above Tidewater and updrafts. They need a revision of their own.
- **The smash animation**, the Compiler's look and sound, the EXAMINE sheet, the recipe book, the build cage and the stencil. These are the client's. The ONOSENDAI design page for blueprints describes the ones it builds.

## 14. Open questions (non-normative)

Each of these was decided by Claude on delegation while writing this draft, and is the owner's to change.

1. **The window and the reach** (ruled by arkinox, 2026-11-27): striking any block of a correct construction compiles it. A smash of reach `N` gathers within `2N − 1` cells centred on the hit, and the group is the arrangement when it is isolated and at most `N` cells on every axis (§4.1, §4.2). This replaces the first draft's window of the hit's minus 8 to plus 7, under which a 16-cell build compiled only when struck in its ninth cell.
2. **Isolation is touching** (ruled by arkinox): a group is isolated when no other block touches it through a face, an edge or a corner (§4.2). A block in a notch of the build, or anywhere near it, that touches none of its blocks does not matter. This replaces the first draft's rule that every cell of the box grown by one cell must be empty.
3. **The size bytes in the order X, Z, Y** (§3.3), as the design page wrote them, which is the scan's order from fastest to slowest.
4. **The location encoding appends the region key** after the cells (§3.5), so that its length always differs from a standard encoding's, and the record states the height but never the region.
5. **Kinds 33343 and 3343.** A census on 2026-11-27 of `relay.damus.io`, `nos.lol`, `relay.primal.net`, `relay.snort.social`, `offchain.pub`, `nostr.mom`, `relay.nostr.net` and `relay.onosendai.tech` found no event of kinds 3343 to 3349 or 33341 to 33348, except 3342 (a `bcp-size-test` app on damus and primal, from at least six pubkeys). `relay.nostr.band` and `nostr.net` refused connections. The NIP registry (nostr-protocol/nips at `bec0fc8`, 2026-11-16) lists none of them. The pair mirrors DECK-0004's 3340 and 33340: an item inline, a public event beside it.
6. **A card embeds the whole record** (§7.1) rather than naming it by address, so that a card reads with no relay query (readers do not follow references in a chest, DECK-0004 §3.4), and the creator's signature travels with every copy. The cost is size, which is why the record is capped at 98,304 bytes (§5.2).
7. **The record cap of 98,304 bytes** (§5.2), which bounds a prize shard to roughly 70 KB with small pictures.
8. **The order of prizes** is the Stack's without the home (§6.2), and records under a game recipe's lookup are ignored (§6.1). Every prize that opens is shown (arkinox, 2026-11-27).
9. **Unlisted records use `no-broadcast`** (§5.7) rather than a new tag.
10. **Records are signed by the creator's identity**, not a builder key (§5.1).
11. **Makers may check their own build** (§4.4): the rule that the Compiler says nothing before a smash applies to solvers smashing. A maker's authoring tool may say whether a captured build is isolated, but never tests a build against a record and makes no key before publishing.
12. **The relay whitelist** is done: `relay.onosendai.tech` accepts `33343` (cap 106,496) and refuses `3343` alone since cyberspace-relay #52 (§10).
13. **Strict records** (§5.1 to §5.4): unknown tags and fields fail the record, the sheet and a card's record are written without needless escapes, and free text holds no control characters, so that the size of every card is bounded (§5.2). A malformed prize `name` fails the record rather than being ignored.
14. **The bare hand's reach** is 3 (§8.2), so its window is 5 cells on each axis, and it compiles any arrangement at most 3 cells on every axis, from any of its blocks: the game recipes and player blueprints alike (arkinox, 2026-11-27 and 2026-11-28). The Compiler extends the reach to 16 (§8.1).
15. **Natural ground is never a construction** (ruled by arkinox, 2026-11-28): an arrangement holds at least one block that differs from the generated ground (§4.2). Natural blocks still count inside a construction that holds a changed block.
16. **The Aurora's tie-break** (§8.8.8): two Auroras of a room with the same placement time are ordered by the lower owner pubkey. The placing entry's id would also be deterministic, but it changes with every colour change and relays keep only the newest bag, so most readers never hold it once the colour has changed.
17. **Which 64 Auroras a reader checks** (§8.8.8): the Aurora entries of the room's bags, the newest bag of each author taken oldest first by `created_at`, after mutes, until 64 are checked, with the viewer's own always checked. `placed` is sealed, so a reader cannot order a room before opening its bags, and some order has to be fixed for every reader to agree.

18. **The gravity well's kind, 3345** (§8.12.4): the next item kind after 3343 and 3344, unused anywhere as of 2026-12-18 (§8.12.13).
19. **No recipe for a well** (§8.12.3): cores are placed straight from the inventory, with no blueprint and no Compiler, as "odd counts round down, extra cores stay held" (2026-12-16) reads.
20. **The core's radius, `cores` gibsons** (§8.12.1): a 2-gibson sphere at one core, growing in step with the radius to 64 gibsons across at thirty-two. The ruling said only that it "may grow with the steps".
21. **The falloff measured from the core's surface** (§8.12.6), so that 1x is normal gravity where a walker stands on the core. Measured from the centre, the line would be `1 − d / R`.
22. **The world's gravity faded under the wells by `1 − min(1, Σ f)`** (§8.12.6). The rulings did not say how a well's pull meets the world's own. The two other readings, the world's gravity whole everywhere or off inside any field, are set out in §8.12.13.
23. **A well pulls in its own plane only** (§8.12.5), although the room and its twin share one bag, as they share one Aurora sky.
24. **64 wells applied per room and its twin**, counted in the Aurora's order, with no limit per owner beyond it (§8.12.8).
25. **A 2-second ramp, and one change a minute for others' wells** (§8.12.6).
26. **The walker's up holds below 1/16 g, and eases over about 0.4 seconds** (§8.12.7). The 0.4 seconds is from the plan given to the owner on 2026-12-16; the hold threshold is new.
27. **Wells act only under gravity, and gravity off always escapes** (§8.12.7). This was proposed to the owner on 2026-12-13 and 2026-12-16, and not ruled on its own.
28. **Muting an owner's wells per room, not one well**, with the private tag `["gravity-well", "<owner>", "<lookup_id>"]` (§8.12.8). An owner may have many wells in a room, and an entry's id changes with every change, so there is no stable name for one well short of its coordinate.
29. **The strength may change after placing; the cores and the coordinate may not** without a new placement (§8.12.9). A client offers 1x first (§8.12.3).
30. **The ring's size and reach** (§8.12.11): about twice the core's radius, visible from about `2R`, faint, with no bloom.
31. **What ends the core lock** (§8.12.7): leaving the surface for any reason. The ruling of 2026-12-18 names the jump ("until I jumped"); walking off, gravity off and the well going away are added so that no walker is ever held by a core it no longer stands on. Leaving out the world's gravity while locked is new.
32. **The Region Marker's kind, 3346** (§8.19.4): the next item kind after 3343, 3344 and 3345, unused anywhere as of 2026-12-28 (§8.19.11). The owner ruled a new entry kind on 2026-12-28 and left the number to this draft.
33. **Characters are Unicode code points** (§8.19.1), and the text rules (no control character but the line feed in a description, none in a title, U+2028 and U+2029 out of both, a title not of white space alone) are this draft's reading of "one line, plain text" (§8.19.4). A reader drops an entry that breaks them rather than cutting it.
34. **The order of the 64 bags breaks ties by the lower event id** (§8.19.8). §8.8.8 orders bags by `created_at` alone; the tie-break is new here, so that readers agree on which 64 they check.
35. **Setting aside for a visit** is the device's and is forgotten on leaving the room (§8.19.8). The rule sheet named it ("a switch for this visit"); how long a visit lasts is this draft's.
36. **The recipe is left out** of this revision (§8.19) because its made blocks' ids are still in review.
37. **The `tier` tag** (§8.19.4). The owner approved adding it on 2026-12-29 so that later tiers need no new entry kind or version. Tiers 5, 8, 12 and 16 are now defined, with the names ruled on 2026-12-30; every other height stays reserved, and heights 20, 24 and 30 are planned as public records.
38. **The follows rank in the Marker order** (§8.19.8). The owner ruled the Stack for every contestable claim on 2026-12-31. Leaving out the home rank is this draft's reading, for the reasons §8.19.8 gives.
39. **Which bags count toward the 64** (§8.19.8): followed owners' bags first, then everyone else's, so that a follow's Marker is never lost behind 64 strangers. With no follows this is the first revision's rule.
40. **A broadcast orders as a viewer who follows no one** (§8.19.8), so that every watcher of Cyberspace TV sees one name; a spectate or a VIEW uses the watcher's own follows.
41. **One query for the four rooms** (§8.19.5), and the permission to wait until a fast user slows before reading the small rooms they cross.
42. **The public name record's kind, 33346** (§8.19.12.3), addressable, pairing with the entry kind 3346 as 33343 pairs with 3343; unused anywhere as of 2026-12-31. 33344 stays withdrawn.
43. **The lookup** (§8.19.12.2): `SHA256("CYBERSPACE_NAME_LOOKUP_V1" || u8(tier) || base)`, the base written with plane bit 0 so that a region and its twin share it.
44. **What the seed binds** (§8.19.12.5): the claimant, the tier, the region and the title, and not the description or `placed`. Editing the title needs a new proof; editing the description, or placing again with the same title, does not.
45. **The proof's parameters** (§8.19.12.5): `h_max` is the tier, the price is `3 × B(tier)`, and every other constant of `CYBERSPACE_V2.md` §5.9 and §5.10 is unchanged, under four NAME domains.
46. **The sign** (§8.19.12.4): the placed Marker of a public tier is a sealed entry in the owner's Grid bag, drawn only beside a verified record of the same `placed`; a record counts without a sign; a bag holds at most one Marker entry of each tier.
47. **Verifying in order** (§8.19.12.7): the Stack orders a region's records by their public tags, the reader checks proofs in that order and shows the first that passes, and stops after 4,096, 256 or 64 paid failures (a Lattice, a Nexus, a Sector); a form or price failure never counts.
48. **The far side within 64 gibsons** of a face (§8.19.12.2), the distance at which §8.19.9's walls derive a neighbor's key.
49. **No NIP-70 `-` on the record, and an optional `alt`** (§8.19.12.3), as on the blueprint record (§5.1).
50. **The relay cap of 36,864 bytes for `kind 33346`** (§8.19.12.9, §10): above the longest Sector record however a relay escapes it. Whitelisting the kind on the canonical relay is left to cyberspace-relay.
51. **The mute tag of a record** (§8.19.12.7) is §8.19.8's `marker` tag with the record's `d`, private by recommendation rather than requirement, since the record it names is public.
52. **A client may trust a proof it made itself** (§8.19.12.7), so that a placer sees their own public name at once.
53. **Fetching own and follows first, then strangers paged back with `until`** past every record dropped before the price check, holding at most 256 that pass the price within a budget of 1,024 downloaded (§8.19.12.2); no name shown that was not fetched.
54. **The verdict cache key** of §8.19.12.6, and one change a minute for a record, as for a Marker.
55. **At most 64 signs of a tier checked in one Grid**, follows first, mutes honored (§8.19.12.4).
56. **The newest record among those whose signature verifies** (§8.19.12.6, check 2), and no fallback to an older one when the newest is malformed.
57. **No far side at the ends of an axis** (§8.19.12.2): a public region's neighbor never wraps.
58. **Relays check shape, clock, form and price** (§8.19.12.9, §10), and accept a picked-up record only in place of one they hold; the canonical relay's whitelisting of `kind 33346` MUST include these checks.

## 15. Implementations (non-normative)

- `blueprints-reference.mjs` (this directory): the encoding, key and lookup, gathering and isolation, regions for the location lock, the sheet and its runs, the prize seal, the record's own checks and the order of §6.2, in JavaScript with no dependencies beyond `node:crypto`.
- An implementation in Python written by an independent reviewer from the prose of §3, §4 and §5.3 alone, before seeing the reference code, the generator or the vectors, which reproduced every encoding, key and lookup in `arrangements` and `location`, every case in `gather`, and every accepted and rejected sheet in `sheets`: 35 cases, no mismatch (2026-11-27). Its notes on the prose were folded into this draft: the window's coverage (§4.1), one height on all axes and the cost of high heights (§3.5), world coordinates of a smashed box (§3.5), and the spelling of integers and runs (§5.3). Its gathering follows the first draft's window (the hit's minus 8 to plus 7), which the owner's rule of 2026-11-27 replaced (§4.1), so it no longer reproduces the `gather` cases; everything else still matches.
- `gravity-well-reference.mjs` (this directory): the gravity well's pooling, falloff, room clamp, summed pull, walker's up and entry checks (§8.12), in JavaScript with no dependencies.
- `marker-reference.mjs` (this directory): the Region Marker's entry checks, its text rules, its four sealed tiers and the rooms a viewer stands in, one Marker per owner, the 64 a reader checks, which Marker a viewer sees by the Stack and the mute tag (§8.19), in JavaScript with no dependencies beyond this directory's other reference files.
- `marker-names-reference.mjs` (this directory): the public name records of §8.19.12: the lookup, the seed, the residue machinery of `CYBERSPACE_V2.md` §5.9 to §5.11 written once over any four domains and checked against `hop-residue-vectors.json` under the hop domains, a prover that reduces the exact axis roots with a product tree and a remainder tree and combines them modulo the product of the primes, Level 1 and Level 2 verification, the record's checks, which name a viewer sees and the sign, in JavaScript with no dependencies beyond `node:crypto` and this directory's other reference files.
- ONOSENDAI: in progress, in parallel with this draft. The Aurora (§8.7, §8.8) is not built yet. The gravity well (§8.12) is not built yet. The Region Marker's Grid tier (§8.19) is in ONOSENDAI #1663, behind a flag; its other tiers are not built yet. The Swarm Pod and missiles (§8.9 to §8.11) are built (ONOSENDAI #1301, merged 2026-12-16); its tests check both recipes' keys and lookups against the derivation of §3.4. The Missile Battery (§8.13) is in ONOSENDAI #1354, a draft; its tests check the recipe's key and lookup the same way. The Beacon flare (ONOSENDAI #1250, kind 13334) has no section of its own here yet. The Well Cores (§8.20) are in ONOSENDAI #1678, behind a flag until they are released; its tests check all six keys and lookups against the derivation of §3.4, and that each compiles upright, turned about Y, and not on its side. The Wells (§8.21) are in ONOSENDAI #1693, behind a flag until they are released; its tests check all six keys and lookups against the derivation of §3.4, that each compiles turned every way and nothing else round a Well Core does, and that a well placed from a Well x holds x cores and gives the Well x back when picked up. It shows the six as the one Gravity Well blueprint, its slot read as any Well Core, taught by compiling any Well Core.
