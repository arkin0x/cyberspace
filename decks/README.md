# DECKs (Design Extension and Compatibility Kits)
This directory contains protocol extensions for Cyberspace.

The base Cyberspace v2 protocol is specified in `../CYBERSPACE_V2.md`.

Extensions are specified as **Design Extension and Compatibility Kits (DECKs)**. A DECK is a self-contained document that defines additional behavior layered on top of the base spec. Most DECKs are optional. A DECK that defines an action which can change an identity's position is **mandatory**: every verifier implements it, because movement is universal (`../CYBERSPACE_V2.md` §8.9).

## Goals
- Keep `CYBERSPACE_V2.md` focused on the base protocol.
- Allow optional features to be specified, implemented, and discussed independently.
- Provide a stable place to allocate additional Nostr event kinds / tags without bloating the base spec.

## Scope
A DECK MAY:
- Define new Nostr event kinds.
- Define new `A` tag values for movement events (`kind=3333`).
- Define additional validation rules that apply only when the extension is being used.
- Define discovery/indexing conventions for the extension.

A DECK MUST NOT:
- Change consensus-critical rules of the base protocol unless it explicitly defines a new base-protocol version. A mandatory DECK enters the chain rules through a chain rules revision (`../CYBERSPACE_V2.md` §8.12).

## Naming and numbering
DECKs are named:
- `DECK-XXXX-<slug>.md`

Where:
- `XXXX` is a zero-padded decimal integer.
- `<slug>` is a short, lowercase, dash-separated identifier.

## Required header fields
Each DECK MUST include:
- `DECK:` number
- `Title:`
- `Status:` Draft | Proposed | Active | Deprecated
- `Mandatory:` yes | no (yes when any of its actions can change an identity's position)
- `Created:` YYYY-MM-DD
- `Last updated:` YYYY-MM-DD
- `Requires:` base spec and (optionally) minimum versions

## Game mechanics
Some DECKs are game rules rather than protocol extensions: they define what a game's clients do with chains, not what the base protocol says about them. The base protocol has exactly one verdict on a chain, **validity**. A game owns a second, **liveness**. The two never consult each other.

| | Game-alive | Game-dead |
|---|---|---|
| **Protocol-valid** | ordinary play, including play inside a virtual bracket (`../CYBERSPACE_V2.md` §8.11) | a chain the game has ruled out of play, while the protocol still counts it valid |
| **Protocol-invalid** | a chain the protocol rejects that a game still honors; nothing outside that game sees it | an ordinary invalid chain (a bad proof, a base action inside a bracket) |

A game-mechanic DECK MUST, in addition to the rules above:
- never alter the validity of any `kind 3333` chain under the base spec, and never require anything of clients that do not run the game;
- be verifiable from a bounded set of events plus, if it needs a clock, Bitcoin block headers; `created_at` MUST NOT decide any game verdict;
- if it resolves conflict, resolve it by work, with the unit of work stated and the cost of verification bounded;
- specify its effects as a fixed point over the reference graph where events can void one another, and state how verdicts behave under partial views.

The design record for this category, and for why the base protocol defines holding (`CYBERSPACE_V2.md` §7.6) but not domains, is `../docs/territory-conflict-game-layer.md`.

## Registry
- `DECK-0001-hyperspace.md`: Hyperspace, Bitcoin block transit (ports, landfalls, stations, rides). **Mandatory.**
- `DECK-0002-games.md`: Games, **Draft**. How a client enters a game and leaves it (the virtual bracket of `../CYBERSPACE_V2.md` §8.11, with the client's duties), a game's entry point (where a player appears by virtue of entering, marked by an `entry` tag on one item of its world, with no action published for the arrival), a place a game may require its players to enter from (an `enter-from` tag on an item of its world, naming a prefix region that the base position of an entry must lie in), how a game writes positions inside the game, two recommended game actions (`teleport` and `move`), where a game's world is (the bags its pubkey seals to its region), that inside the bracket the game defines every action and leaving is the one thing a player can always do, how rapid game actions go as ephemeral events anchored to the chain (the `anchor` tag, a hash chained over the run), and an optional rules section in which a game declares, on items of its world, the Cyberspace settings it changes (movement modes, gravity, view, facing, finding by being there) and the standard primitives it opts into (controls, an action button, teleport pads, a finish, a clock). No new kind; five tags, `entry`, `enter-from`, `rule`, `optional-rule` and `anchor`; a game is its pubkey. It records which parts of a game it leaves to game logic, and why. It repeats, for game designers, the action names that rule 3 of `../CYBERSPACE_V2.md` §8.11.4 reserves. The number was reserved for it on 2026-10-07; it previously held the Virtual Spawn draft, removed on 2026-10-02 before it was ratified.
- `DECK-0003-sno.md`: SNO (Simple Nostr Objects), the small 3D object format. Defines `kind 33331`, a standalone editable object; `kind 3330` bag items and `kind 11333` avatars carry the same payload. Beside it: `sno-reference.py`, a conformance implementation that runs its own rejection table; `sno-palette.json` and `sno-palette.mjs`, the built-in 256-colour palette and the generator that produces it; `sno-palette.png`, the sheet.

- `DECK-0004-items-and-chests.md`: Items, Chests and Doors. It defines `kind 3340`, an item: a keypair hidden in a bag, where holding its secret is holding the item. It defines `kind 3341`, a chest: a list of entries sealed with NIP-44 v2 to an item's or a person's public key. It defines a door: a chest with a `door` tag, which locks a room. What a door's author hides in its room goes into a room bag, whose key needs both the place and the door's secret. It defines locks that ask for a region key or a room key, through a public key derived from the key. It defines the look, a SNO object that a chest, a door or an item is drawn as. It defines `kind 33340`, an item listing: an item's name, picture and public key in public, with a proof made by the item's own key, never its secret.
- `DECK-0005-local-chat.md`: Local chat. Defines `kind 23330`, the ephemeral chat envelope (a bag in the ephemeral range, sealed to the speaker's room), and `kind 23333`, the chat line inside it, an unsigned rumor bound to the envelope's signer.
- `DECK-0006-sealed-comments.md`: Sealed comments. NIP-22 `kind 1111` comments on hidden things, with the words encrypted to the bag's region key as an FF-1 derived-key event.
- `DECK-0007-hidden-audio.md`: Hidden audio. Defines `kind 1063` as a bag item, a NIP-94 file event naming an encrypted file on Blossom and carrying its key, written as an unsigned rumor; and how it is heard in space: full inside a sphere about its source, fading to silence at the walls of its region, looping or played once on entering the sphere.
- `DECK-0008-seeds.md`: Seeds, programs that grow in cyberspace. Defines SEEDO, a language of genes and growth rules; `kind 3350`, a DNA, written or mixed from two parents by a later block, which pays NIP-13 work for its declared caps; `kind 3351`, a seed, one planting of a DNA hidden in a bag; and `kind 3352`, a tend, work given to a seed and counted as sunlight in attempts. Every client grows the same bloom from the DNA, the place's terrain and the blocks mined since planting, and draws it as SNO. Beside it: `seeds-reference.mjs`, the reference implementation, and `seeds-vectors.json` with `seeds-vectors.mjs`, its golden vectors and their generator (Node, no dependencies).
- `DECK-0009-blocks.md`: Blocks, **Draft**. One block per gibson, in chunks of height 5 (32 by 32 by 32). Block ids are 16-bit global ids with a per-chunk palette of up to 256, with a first registry of 24 blocks with invented names. The generated ground, revisions 2 and 3 (frozen) and 4 (the rare band on a doubling curve, gated by hardness, |K − 8|, at either end of K): a deterministic function of the chunk, empty until surveyed, from terrain digests, integer smooth noise and a ChaCha20 stream seeded by `CYBERSPACE_BLOCKS_SURVEY_V1` and the chunk's Cantor root; rock from weighted strata, then features drawn from the same stream in a fixed order. Builder keys: device-local keys named by a `builder` tag on a `kind 3333` action (with an indexed `b`) and retired, with every layer they signed, by `builder-retire` (with an indexed `R`), tags the chain rules never read. Defines `kind 33339`, a block layer: addressable, signed by a builder key, `d` the chunk's lookup id, `p` the author, sealed with its region key, a diff from the ground or the whole chunk as plain JSON runs. Who wins a cell is each reader's Stack: the home owner inside their home (27 chunks round the spawn), then the reader, then follows, then everyone else, newest first, mutes removed; co-builders count at their lister's rank in the cells it changed. Like shards, no presence, ownership or witness. Beside it: `blocks-reference.mjs`, the reference implementation, and `blocks-vectors.json` with `blocks-vectors.mjs`, its vectors and their generator (Node, no dependencies).
- `DECK-0010-blueprints.md`: Blueprints, **Draft**. A blueprint is a recipe anyone can make: an arrangement of blocks (DECK-0009), standing alone in the world's axes, whose encoding is the key (PBKDF2-SHA256, 500,000 rounds, a fixed versioned salt) that seals a prize, usually a SNO object, and whose SHA-256 is the public lookup. Defines how the Compiler's smash gathers an arrangement and checks that it stands alone; `kind 33343`, the public blueprint record, signed by its creator, with the shape, the blocks the creator revealed and the prize hints, and the prize sealed with the key; and `kind 3343`, a card: a copy of a record left at a place, in a chest or behind a door, which anyone who holds one may leave again with the creator's credit kept. One data model with three settings: recipe reveal, prize reveal and lock (standard, or location, which mixes a region key into the key). Its game recipes yield tools: the Compiler, the Quarry Charge and (drafted 2026-12-11, ruled 2026-12-15) the Aurora, which, placed, sets the sky of its height 12 room until its owner picks it up (a `kind 3344` entry in its owner's bag of the room, encrypted to the room like everything placed there, with no event of its own; placing needs no proof of presence, the first placed in a room is the one everyone sees, and a mute is the remedy). Its gravity well (drafted 2026-12-18 from the rulings of 2026-12-13 and 2026-12-16) is placed with 1, 2, 4, 8, 16 or 32 Singularity cores, for a radius of 32 to 1,024 gibsons: a pull toward a solid core, at 0.5x, 1x or 2x, fading to nothing at the edge and stopping at its room's walls, summed where wells overlap, which turns the walker's up to follow it (a `kind 3345` entry in its owner's bag of the room; client physics, never read by a verifier). Its Region Marker (drafted 2026-12-28 from the rulings of that day) names the height 12 room it stands in: a title of 1 to 32 characters and a description of up to 280, in a `kind 3346` entry in its owner's bag of the room, like the Aurora's, with a `tier` tag (only `"12"` in this revision; other heights reserved); each viewer sees their own, else the first placed, and a private `["marker", <owner>, <lookup_id>]` mute is the remedy. Beside it: `blueprints-reference.mjs`, the reference implementation, and `blueprints-vectors.json` with `blueprints-vectors.mjs`, its vectors and their generator; `gravity-well-reference.mjs` and `gravity-well-vectors.json` with `gravity-well-vectors.mjs`, the gravity well's; `marker-reference.mjs` and `marker-vectors.json` with `marker-vectors.mjs`, the Region Marker's.
- `DECK-0011-sprites.md`: Sprites, **Draft**. The wildlife of cyberspace, and geology: computed by every reader from coordinates, terrain `K` and Bitcoin block headers, with no author, no key and no event. Most sprites are travellers, of six classes (10 to 15) equal in number: each has a home cell of 128 gibsons and rides one of 48 shared currents, which every block sends to a new offset, so its position is its home point plus that offset, and a reader finds those near a place by taking the offset off and looking at a few cells. A few are residents, classes 3 and 4, that keep to a region of 8 or 16 gibsons, mostly in nebulas. About one traveller per 5,461 chunks and one resident per 15,420 of ordinary ground. A sprite's id is its home and its dice (`<base>:<n>`, or `<base>:<n>.<lane>` for a traveller), so it can be bookmarked. Glides are timed by median time past, six hours behind the wall clock, averaged over 13 blocks for travellers, and never jump. Families come from habitat only (drifters, nebula flocks, core sprites), with genome byte 24 reserved as `lineage`. A sighting is a chain action within sight of a sprite at its own time; the first sighting is derived from chains, with no claim. Domain strings end in `_DRAFT`. Beside it: `sprites-reference.py`, the reference arithmetic; `sprites-vectors.json`, the vectors it writes; and `sprites-encounters.py`, which measures with it how often a player meets one (Python 3, no dependencies, run with `-I`).
- `DECK-0012-animals.md`: Animals, **Draft**. SEEDO bodies that walk their own rounds: an animal DNA is a DNA (DECK-0008) with a `walk` line, grown as a second string by the same rules and read by a walking turtle as a round from home and back, unique to each planting through its instance word, and fixed when the animal reaches its generation cap. Defines `kind 3353`, an animal: one planting, an item in a bag or a chest like a seed, never published on its own, paying its DNA's price plus one bit, its walk confined to the bag's region. Bounded THERMO reactions (`flee`, `follow`, `freeze` on a `hop`) interrupt the round and never move it. Timed by DECK-0011's living clock. Tending is shown only; animals are not mixed, for now.
- `kinds-vectors.json` and `kinds-vectors.mjs`: deterministic test vectors for DECK-0004, DECK-0005, DECK-0006 and DECK-0007, and for the sealed entries of `../CYBERSPACE_V2.md` §7.6, and the script that produces them (needs `nostr-tools` 2.x).

## Kinds defined by the base spec
These kinds are defined in `../CYBERSPACE_V2.md`, not in a DECK. They are listed here so that no DECK allocates them.
- `kind 3333`: a movement action (§8.1).
- `kind 33330`: a bag (§7.6, §8.6).
- `kind 33335`: a sealed entry, one bag entry carried by reference as its own event, sealed with the bag's key (§7.6, Sealed entries).
- `kind 11333`: an avatar (§8.10).

## Reserved kinds
- `kind 33332`: public shards, shards published in the open rather than hidden in a bag. Reserved, not yet specified. (The archived v1 spec used 33332 for v1 shards; those events carry v1 tags and are not this.)
