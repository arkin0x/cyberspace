# DECK-0003: SNO (Simple Nostr Objects)

DECK: 0003
Title: SNO (Simple Nostr Objects)
Status: Draft
Mandatory: no
Created: 2026-09-14
Last updated: 2026-12-30
Requires: `CYBERSPACE_V2.md` (spec version `2026-03-16-h34-corrected`)

## Abstract

A **Simple Nostr Object** (SNO) is a small three-dimensional object written as JSON, small enough to live inside one nostr event alongside everything else a note carries. It is a list of vertices on an integer lattice, one color per vertex, an optional list of triangles, and a word saying how to draw it. There are no textures, no materials, no normals (a face's winding says which way it looks), no bones, no per-frame animation data, and no file to fetch. An object may move, but only as a whole and in a loop, timed by each reader's own clock in Unix seconds (§1.14). An object is the event.

This document codifies a format Cyberspace already depends on but has never written down. The base specification refers to it twice: §7 notes that ONOSENDAI hides `kind 3330` shards whose geometry is in `content`, and §8.10 draws an avatar from that payload. Both passages assume a format defined nowhere. This DECK is that definition, written so that it stands on its own outside Cyberspace as well as inside it.

The design goal is not to compete with glTF or USD. It is to be the three-dimensional equivalent of a text note: something any developer can parse in an afternoon with no library, read with their eyes, diff in a pull request, and render with thirty lines of code. Where a real asset pipeline is needed, SNO is the wrong tool and says so.

**Defined here:**

| Thing | Value |
|---|---|
| Object payload | JSON, described in §1 |
| Event kind for a standalone object | `33331`, addressable, one per author per `d` (§3.1) |
| Event kind for an object hidden in a bag | `3330` inline, as Cyberspace already uses it; by reference, the object's own `33331` event, named by a reference tag (§3.2, §3.4) |
| Model space | X right, Y up, +Z toward the viewer: right handed, the glTF convention (§2) |
| Position lattice | whole units plus 120ths of a unit (§1.2) |
| Size | no ceiling on vertices or faces; the event's size is the relay's concern, as for every other kind (§1.8) |
| Bounce | `bounce` and `springboard`: how high a walker under gravity is thrown when it lands on an object's faces, and whether stepping onto it counts as a landing (§1.13) |
| Motion | `anim`: loops that turn or move a whole object, timed by the reader's own clock in Unix seconds (§1.14) |
| Point size and glow | `pointsize` and `glow`: how wide an object's points are drawn, and a light or a fog around each, in `points` mode (§1.15, §1.16) |
| Eye | `eye`: where a viewer looks from when it wears the object as an avatar and sees in first person (§1.17) |
| Facing | `face`: how an avatar turns as it moves, along its path or upright to the one who sees it (§1.18) |
| Groups | `groups`: named sets of an object's own vertices, faces and placements, for an editor to hand its author a piece of a large object as one thing. Never drawn (§1.19) |
| Portal | `portal`: an object whose own faces are a window (§1.20); where it leads, the `portal` tag on the item that hides it (§3.6) |
| Lanes | `lanes`: lines to ride along, each with an up and a left and right half-width per point, a side's half-width null where there is no edge, and an optional strength that overrides a vehicle's. How a vehicle feels them is the client's (§1.22) |
| Credit for a copy | the NIP-18 `q` tag naming the original's address; a `p` naming its author on a public remix only (§3.5) |
| Reference implementation | `decks/sno-reference.py`, which is §1.9 written as code |
| Conformance vectors | `decks/sno-vectors.json`, events with the result a reader must reach, checked against the reference by `decks/sno-vectors.py` (§9.1) |

**Conformance.** `decks/sno-reference.py` implements §1.9 with no dependencies and carries a rejection case for every numbered rule that rejects. It was checked against [sno-core](https://github.com/arkin0x/sno-core), the independent TypeScript library that ONOSENDAI, snocrash and cyberspace-mcp all read and write objects with, and the two agreed on every case, including the three places where this format is deliberately forgiving rather than strict (checked 2026-10-15, against sno-core 0.1.12: the 35 rejection cases the table then held, and Appendix A). The table now holds 48: the cases added later that day, for a blank `name` (§1.9 rule 1a) and for optional fields written as null (§1.1), are matched by sno-core from 0.1.15 ([#16](https://github.com/arkin0x/sno-core/pull/16)). Since then an opacity of `0` became valid and the floor of `10` was taken away (§1.11); sno-core reads opacity that way from 0.1.29, and the agreement on opacity is owed a fresh check against it. Groups (§1.19) were added on 2026-11-30, before sno-core reads them, and the agreement on them is owed once it does. A third implementation can be checked against the same table, and since 2026-10-15 it does not have to port the table to do so: the same checks, and many more, are published as data in `decks/sno-vectors.json`, which any language can read (§9.1).

---

## Terms

- **Object:** one SNO payload: a list of vertices, colors and faces, and optionally the placements of other objects (§1.10). There is no scene graph beyond that placement.
- **Model unit:** the lattice spacing. One model unit is `2^unit` of the application's base unit (§1.6). In Cyberspace the base unit is the gibson.
- **Tick:** one 120th of a model unit. The sub-unit part of a position (§1.2).
- **Vertex:** a point, its position given as whole units plus ticks, carrying one RGB color.
- **Face:** a triangle, three vertex indices.
- **Mode:** which of the three drawings of the same vertex list a client should produce: `solid`, `points` or `lines` (§1.5).
- **Opacity:** how solid an object is drawn, a whole percent from `0` to `100`. Absent means `100`, fully opaque. At `0` the object draws nothing of its own, and its glow, in `points` mode, still shows (§1.11).
- **Walker:** a viewer that a client moves through a scene a step at a time, as a person walks, rather than by jumping to a place (§1.12).
- **Constraint (`constrain`):** whether an object's faces stop a walker: `"all"`, `"opaque"`, or `"off"` for none. Absent also means none to a reader, and means "not chosen" to an authoring tool, which writes `"opaque"` (§1.12).
- **Bounce (`bounce`):** how high a walker under gravity is thrown when it lands on one of the object's faces: a whole number of gibsons from `1` to `24`, or `"reflect"`, back to the height it fell from. Absent means no bounce (§1.13).
- **Springboard (`springboard`):** `true` makes a fixed `bounce` throw a walker that arrives on the object's top by stepping, not only one that lands from a fall (§1.13).
- **Motion (`anim`):** a loop that turns or moves a whole object, such as a platform that turns or a lift that rises and comes back, timed by the reader's clock in Unix seconds. Absent means the object is still (§1.14).
- **Rest pose:** an object as written, with no motion applied (§1.14).
- **Point size (`pointsize`):** how wide each point of an object in `points` mode is drawn, in ticks of the object's own lattice. `0` means no points. Absent means the reader's own size (§1.15).
- **Glow (`glow`):** a light or a fog around each point of an object in `points` mode, in the point's own color, reaching a radius given in ticks of the object's own lattice. Absent means no glow (§1.16).
- **Glow strength:** how strong a glow is at each point's center, a whole percent from `1` to `100`. It is the glow's own, and the object's opacity never multiplies it (§1.16).
- **Eye (`eye`):** where a viewer's eyes are on an avatar, for a client that shows its viewer the world in first person from inside it, in ticks of the object's own lattice. Absent means the automatic eye, one eighth of the avatar's height below its top (§1.17).
- **Front:** the side of an avatar that a client points along its move, or toward where its viewer looks in first person: its `-Z` in the frame of §2. Its top is its `+Y` (§1.18).
- **Facing (`face`):** the name of the way an avatar turns as it moves: `"path"`, along the way it moved, tilting with the move, or `"upright"`, turning only about the up of the one who sees it. Absent means `"path"` (§1.18).
- **Portal (`portal`):** an object whose own faces are a window that can lead somewhere: `true` makes it one. Absent means it is not one. Where it leads is not in the payload: it is the `portal` tag of the item that places it, a Cyberspace coordinate and a label (§1.20, §3.6).
- **Viewer's up:** the up of the world as the viewer has chosen to see it, which is the up the client's camera turns and orbits about: in ONOSENDAI, the up of the 3D compass. It is the viewer's, not an axis of Cyberspace (§1.18).
- **Extent:** the half-width of the grid the object was built on, in model units. A bound, not a size (§1.8).
- **Address:** the name of an addressable nostr event, written the way a nostr `a` tag writes it: the event's kind, its author's pubkey as 64 lowercase hex characters, and its `d` tag, joined by colons. An object's address is `33331:<pubkey hex>:<d>`, for example `33331:79be667ef9dcbbac55a06295ce870b07029bfcdb2dce28d959f2815b16f81798:5e0a3c91d27f4b68` (§1.10, §3.1).
- **Ref:** one entry in an object's `refs` list. It names one object that this object places, the way a nostr tag names an event. The ref `["a", "33331:<pubkey hex>:<d>"]` names the object by its address. The ref `["e", "<event id hex>"]` names it by event id. Either shape may be followed by one relay URL as a hint, such as `["a", "33331:<pubkey hex>:<d>", "wss://relay.example"]` (§1.9 rule 11, §1.10).
- **Placement:** one entry in an object's `parts` list. It is eight integers, in this order: the index of the ref that is placed; where the placed object's origin stands, as X, Y and Z in ticks; its turn about X, Y and Z, in whole degrees; and its scale step. For example, `[0, 240, 0, 0, 0, 90, 0, 0]` places ref `0` with its origin 240 ticks (two units) along X, turns it 90 degrees about Y, and keeps its own scale (§1.10).
- **Parent:** an object that places other objects through `refs` and `parts`. The objects it places are its parts (§1.10).
- **Root:** the object a reader was asked to render. It is the payload of the event the reader was given: a public object (§3.1), an item in a bag (§3.2), an avatar (§3.3) or a hidden object (§3.4), or the payload in a `look` tag of a chest or a door (DECK-0004 §3.6), or of a key item (DECK-0004 §2.5). An avatar's payload is the root of its own build. Every other object in the build is placed beneath the root, either directly or through other parents (§1.10).
- **Placeholder:** what a reader draws at a placement whose object it cannot draw, for example because the object cannot be fetched or fails §1.9. The reference behavior is a wireframe cube one whole unit on a side, in the reader's accent color (§1.10).
- **Objects table (`objects`):** an optional field of a payload that holds the payloads of objects placed in this build, at any depth beneath this payload, so that a reader can draw them without fetching them. It is a JSON object. Each key is the address that a ref names, such as `"33331:<pubkey hex>:0d4b8f1e2c97a356"`, and each value is the payload of the object at that address. One key and its value are called an entry (§1.10).
- **Group (`groups`):** a named set of an object's own vertices, faces and placements, held by their indices, which an editor offers its author as one thing to pick, such as a kit piece pasted into a level. It changes nothing about how the object is drawn. Absent means the object has no groups (§1.19).
- **Counts:** the first entry of `groups`: the lengths of `vertices`, `faces` and `parts` that the groups were written against, and a topology check of the faces and placements, so that a reader can tell when an editor that does not know groups has changed those lists since (§1.19).
- **Lane:** one entry in an object's `lanes`: a line of points in the object's own frame, an up for each point, how far the lane reaches to its left and right at each point (null for no edge on that side), and optionally a strength of its own. A rider is on the lane whose line is nearest. Absent means the object has no lanes (§1.22).
- **Carried object:** an object whose payload travels as an entry in another object's objects table, instead of as an event of its own. For example, a pool of water that a room places, and that its author never published, can be carried in the room's `objects` (when the room is the object being rendered) under the key `"33331:<pubkey hex>:0d4b8f1e2c97a356"` (§1.10).

---

## 1. The object (normative)

### 1.1 Payload

An object is a JSON object. Fields marked required MUST be present; a reader MUST reject a payload that is missing one or whose value has the wrong shape.

| Field | Type | Required | Meaning |
|---|---|---|---|
| `v` | integer | yes | Format version, `1` or `2`. They differ in one sign and nothing else (§2). A reader MUST support both and MUST reject any other value. |
| `type` | string | no | A legacy field. A reader MUST ignore it wherever it appears, and MUST NOT require it or reject on its value. A publisher SHOULD NOT write it (§1.1a). |
| `name` | string | yes | A name for humans. It MUST contain at least one character that is not whitespace (§1.9 rule 1a). A reader MUST truncate it to 64 characters for display, and MUST NOT reject a payload because its name is long. A character, here and wherever this document counts characters, is one Unicode code point, so a character outside the Basic Multilingual Plane, such as an emoji, counts once and is never cut in half. (Non-normative: sno-core cuts a name with `slice(0, 64)`, which counts UTF-16 code units, and owes a change to cut by code point.) |
| `unit` | integer | yes | Scale exponent, `0` to `84`. One model unit is `2^unit` base units (§1.6). |
| `extent` | integer | no | Grid half-width in model units, `1` to `4096`. Advisory and self-repairing (§1.8). Absent or malformed, which includes null, means `8`. |
| `mode` | string | yes | `"solid"`, `"points"` or `"lines"` (§1.5). A reader MUST reject any other value. |
| `vertices` | array | yes | One `[x, y, z]` triple of **whole units** per vertex (§1.2). |
| `ticks` | array | no | The sub-unit part of each position (§1.2). Absent means every position is whole. |
| `colors` | array | yes | One palette index per vertex, parallel to `vertices` (§1.3). |
| `faces` | array | yes | Triangles as `[a, b, c]` vertex indices (§1.4). MAY be empty. |
| `facecolors` | array | no | One palette index per face, run-length encoded, for hard color seams (§1.4a). Absent means every face interpolates its vertices. |
| `opacity` | integer | no | How solid the object is drawn, a percent, `0` to `100` (§1.11). At `0` the object draws nothing of its own, and its glow, in `points` mode, still shows. Repaired, never rejected: absent or malformed means `100`, fully opaque. |
| `pointsize` | integer | no | How wide each point is drawn in `points` mode, in ticks of the object's lattice, `0` to `491520`; `0` means no points (§1.15). Read rather than validated: absent or malformed means the reader's own size. Kept, not drawn, in `solid` and `lines`. Never a rejection. |
| `glow` | array | no | A light or a fog around each point in `points` mode: the word `"light"` or `"fog"`, a radius in ticks and a glow strength in percent (§1.16). Read rather than validated: absent or malformed means no glow. Kept, not drawn, in `solid` and `lines`. Never a rejection. |
| `eye` | array | no | Where a viewer looks from when it wears the object as an avatar and sees in first person: three whole numbers of ticks of the object's lattice, `-491520` to `491520` each, in the payload's own frame (§1.17). Read rather than validated: absent or malformed means the automatic eye, one eighth of the avatar's height below its top. Kept, not used, by an object that is not worn. Never a rejection. |
| `face` | string | no | How the object turns as it moves when it is worn as an avatar: `"path"` or `"upright"` (§1.18). Read rather than validated: absent, malformed or a name this document does not define means `"path"`. Kept, not used, by an object that is not worn. Never a rejection. |
| `constrain` | string | no | Whether the object's faces stop a walker: `"all"`, `"opaque"` or `"off"` (§1.12). `"off"` and absent mean they stop nothing; a malformed value is repaired to mean the same, never rejected. An authoring tool writes `"opaque"`, and never omits it, unless its author chooses otherwise. |
| `bounce` | integer or string | no | How high a walker under gravity is thrown when it lands on the object's faces: a whole number of gibsons `1` to `24`, or `"reflect"` (§1.13). Read rather than validated: absent or malformed means no bounce, never a rejection. |
| `springboard` | boolean | no | `true` makes a fixed `bounce` throw a walker that steps onto the object's top as well as one that lands on it (§1.13). Anything but `true` means the same as absent. |
| `portal` | boolean | no | `true` makes the object's own faces a portal surface, a window that leads where the item placing it says (§1.20, §3.6). Read rather than validated: anything but exactly `true` means not a portal. Never a rejection. |
| `anim` | array | no | Up to four motions that move the object in a loop, timed in seconds by the reader's clock (§1.14). Read rather than validated: absent or malformed means the object is still, and a malformed motion is ignored while the rest apply. Never a rejection. |
| `palette` | string or array | no | Which 256 colors the indices name (§1.3a). Absent means the built-in. |
| `up` | boolean | no | `true` means the object stands on the Earth's surface where it is placed (§1.7). `false` means the same as absent. |
| `spin` | integer | no | With `up`: the compass bearing the object's `+Z` faces, `0` to `359` (§1.7). |
| `refs` | array | no | Other objects this one places, each named the way a nostr tag names an event (§1.10). Absent means the object places nothing. |
| `parts` | array | no | Where each placed object stands, turns and scales, one entry per placement (§1.10). Absent means the same. |
| `objects` | object | no | The objects table: the payloads of objects placed in this build, at any depth beneath this payload, carried inside this payload instead of as events of their own (§1.10). It is a JSON object. Each key is the address that an `a` entry in `refs` names, such as `"33331:<pubkey hex>:<d>"`, and each value is the payload of the object at that address. A reader never rejects a payload because of this field. A malformed value is read as absent, and each entry is checked on its own. Absent means that every placed object is fetched. |
| `groups` | array | no | Named sets of the object's own vertices, faces and placements, for editors: the counts, then one `[name, vertices, faces, parts]` per group, each list of indices run-length encoded, a reader ignoring any element of a group after the fourth (§1.19). Read rather than validated: absent or malformed means no groups, and a malformed group is ignored while the rest are read. Never drawn. Never a rejection. |
| `lanes` | array | no | Lines to ride along, for vehicles that read them: each lane a JSON object of `points` (ticks), one `up` and one `[left, right]` half-width per point (ticks, or null for no edge on that side), and an optional `strength` (§1.22). Read rather than validated: absent or malformed means no lanes, a malformed lane is dropped while the rest are read, and only the first 16 are read. Ignored by an avatar. Never a rejection. |
| `origin` | string | no | Which point of its gibson an object hidden at a coordinate is drawn from: `"corner"` means its origin is drawn at the low corner of that coordinate's gibson in Cyberspace's axes, the point `(x, y, z)` for the gibson at `(x, y, z)`, and it is cut at its region's walls (§1.21). Read rather than validated: absent, malformed, or a word this document does not define means the center of that gibson, cut half a gibson outside the walls, which is how every object was drawn before this field existed. Ignored by a placed object, an avatar and an item's model. An authoring tool SHOULD write `"corner"` on a new object, and MUST keep whatever an existing object says. Never a rejection. |

`vertices` and `colors` MUST have the same length. Any field not listed here MUST be ignored by a reader, not rejected (§5).

**A name is required, and a writer supplies one.** A payload whose `name` is missing, is not a string, or is empty once leading and trailing whitespace are set aside is invalid, and a reader MUST reject it (§1.9 rule 1a). (Non-normative: a writer should give an object a placeholder name such as `"Untitled"` from the moment it is created, and should put one back if its author clears the name, so that nobody publishes an invalid object by leaving a text box empty.)

**Absent and null are different.** An optional field is either present with a value of the shape the table gives, or absent. A reader MUST reject a payload in which `ticks`, `palette`, `facecolors`, `up`, `spin`, `refs` or `parts` is present with the value null, and each of those fails the rule of §1.9 that checks that field. The exceptions follow from rules stated elsewhere: `extent` is repaired rather than validated, so a null `extent` is malformed and means `8` like any other malformed one (§1.8); every field that §1.9 repairs or reads rather than validates (rules 14 to 26: `opacity`, `constrain`, `objects`, `anim`, `pointsize`, `glow`, `eye`, `face`, `groups`, `portal`, `origin`, `bounce`, `springboard` and `lanes`) reads a null as it reads any other malformed value; and `type` is ignored whatever its value (§1.1a). A required field that is null has the wrong type and fails its rule, as it always has. A publisher MUST omit a field it has no value for and MUST NOT write null.

(Non-normative: the rule is strict because it can be loosened later and could not be tightened. No published object that could be read when this rule was made, on 2026-10-15, carries a null field, so refusing null costs nothing today. If a future revision decided that null means absent, every object valid under this rule would still be valid under that one; going the other way, from a lenient rule to a strict one, would turn objects already published into objects a reader refuses.)

### 1.1a Why there is no `type`

Payloads written before this document carry `type: "shard"`. This format has no such field, and that is worth a paragraph, because dropping a field that existing writers emit looks like carelessness and is the opposite.

The field never said anything the container did not already say. A standalone object is `kind 33331` and an object in a bag is a `kind 3330` item; either way the kind is what a reader dispatches on, and Cyberspace's own client derives "this is a shape, not a message" from the kind and has only ever used `type` as a sanity check on a blob it had already decided was a payload.

What the field did do was carry a parochial word into a format meant for anyone. "Shard" is Cyberspace's name for an object hidden at a place. It is a good word there and it means nothing in a format called Simple Nostr Objects, and a field whose only legal value is another project's vocabulary is exactly what makes a format look like somebody's internal file that escaped.

So there is no `type` in either version, no reader may require one, and no reader may reject on its value. A publisher should not write it. Nothing rejects a payload that carries one, because the field is noise and rejecting on noise would break every object already published.

### 1.2 Positions: the lattice and the ticks

A position is an exact rational, never a float. It is carried in two parts.

`vertices[i]` is the **whole units** part: three integers, the floor of the position on each axis.

`ticks[i]` is the **remainder**: three integers `0` to `119`, the position's fractional part in 120ths of a unit. The position on an axis is therefore `vertices[i][a] + ticks[i][a] / 120` model units, exactly.

`ticks` is run-length encoded, because most objects are built on whole units and a long list of `[0, 0, 0]` is waste. Each entry is either a triple, standing for one vertex, or a **negative integer** `-N`, standing for `N` consecutive vertices whose remainder is `[0, 0, 0]`. The entries, expanded, MUST produce exactly one remainder per vertex; a reader MUST reject a `ticks` array that expands to any other length. `0` and positive integers are not valid entries.

**Why 120.** It is the smallest number divisible by every integer from 1 to 6, and it also divides by 8, 10, 12, 15, 20, 24, 30, 40 and 60. Halves, thirds, quarters, fifths, sixths, eighths and tenths of a unit all land exactly on the lattice, so a modeler snapping to any ordinary fraction never accumulates error, in the same way that 360 degrees was chosen for a circle. A power of two would have made thirds and fifths impossible.

**Why integers at all.** A vertex is at a coordinate, not near one. Two objects built to meet at a shared edge meet exactly, on every implementation, forever, with no dependence on floating point rounding or on the order the file was written in.

**The float hazard (normative).** One 120th is not exactly representable in binary floating point. Two readers that compute `whole + remainder / 120.0`, one in 32-bit and one in 64-bit, will disagree in the last bits. Therefore any operation that depends on exact coincidence, which is at least welding, deduplication, equality, sorting and hashing, MUST be performed on the integer pair before any conversion to a float. A reader that welds on derived floats has given away the one guarantee the lattice makes.

**Canonical form (normative).** There is exactly one way to write a given object. The reason is that a format that allows three spellings of the same thing gets three incompatible readers. A publisher:

- MUST omit `ticks` entirely when every remainder is zero;
- MUST write a run of two or more zero remainders as a single negative integer, rather than as repeated triples;
- MUST omit `extent` when it is `8`;
- MUST omit `opacity` when it is `100` (§1.11);
- MUST omit `objects` when the table holds no entries, and MUST write the table's keys in ascending order of their Unicode code points (§1.10). For example, the key `"33331:<pubkey hex>:0d4b8f1e2c97a356"` is written before `"33331:<pubkey hex>:a7c2e9f04b1d3e68"`, because `0` (U+0030) comes before `a` (U+0061);
- MUST NOT write `constrain` with any value but `"all"`, `"opaque"` or `"off"` (§1.12);
- MUST omit `groups` when the object has no groups, and MUST write the counts as the lengths of the lists and their topology check, each list of indices strictly ascending, and every run of two or more consecutive indices as the first index followed by one negative integer (§1.19);
- MUST omit `anim` when it holds no motions, and MUST write each motion with every integer of its shape and with its cycles and seconds in lowest terms, a positive `c` for a swing or a slide, and a path's leg weights with no common factor greater than 1 (§1.14).

An absent `constrain` and `"off"` are not two spellings of one object. A reader treats them alike, but an authoring tool does not, so each is canonical for what it says (§1.12). The value that authoring tools write by default, `"opaque"`, is not what an absent `constrain` means, so it is written and never omitted. This differs from `extent` `8` and `opacity` `100`, which are what an absent `extent` and an absent `opacity` mean, and so are omitted.

A reader MUST still accept every equivalent spelling. For example, a payload whose four vertices all stand at whole positions may carry `"ticks": [-4]`. A publisher omits that field, but a reader MUST accept it. Not every publisher writes the canonical form, and an object written in another equivalent spelling is still the same object.

### 1.3 Colors

`colors[i]` is a single integer: an index into the object's palette (§1.3a). There is one per vertex, parallel to `vertices`. A reader MUST reject an index that is not an integer, is negative, or is not less than the palette's length.

**In a `v: 1` payload `colors[i]` is a literal `[r, g, b]` triple of numbers from `0` to `1`,** clamped on read, with no palette involved. Version 1 predates the palette and every object written before this document is one of them, so this is not a compatibility shim but what version 1 has always meant, alongside the Z flip of §2. A reader MUST take a `v: 1` color exactly as written rather than snapping it to the nearest palette entry: snapping on read would change objects nobody asked to change. It snaps when it is next published, which is when it becomes a `v: 2` payload. A publisher MUST NOT write triples.

There is one color per vertex and, apart from `facecolors` (§1.4a), no other color anywhere in the format. A face with no color of its own is painted by interpolating its three vertices; a line is painted by interpolating along its length; a point is its own color. **Interpolation happens after the lookup**, between the two resolved colors, so indexing costs nothing in smoothness: a gradient across a triangle is as continuous as it ever was, and the index is only how its endpoints are named.

**Why an index and not three numbers.** Color was the largest cost in this format by a wide margin and it was buying nothing. Three numbers at four decimal places is 21 bytes of the 52 a worst-case vertex costs; an index is 4. Measured over a whole serialized event at the format's ceiling, with a color on every face, that is 62.6 KB against 33.5 KB, on a wire whose tightest common limit is 65,536 bytes (§1.8). Face colors were unaffordable and are now nearly free.

Nothing is lost visually. A palette entry is eight-bit-per-channel color, which is what a screen shows and what PLY, PNG and every common exchange format store. What is given up is an object using more than 256 distinct colors at once, and an object that needs more than 256 distinct colors is not the kind of object this format is for.

| | bytes per vertex | 512 vertices, 1024 faces | with a color on every face |
|---|---|---|---|
| three numbers at full precision | 87 | 57.1 KB | 115.1 KB, over every relay |
| three numbers at four decimals | 52 | 39.6 KB | 62.6 KB |
| **a palette index** | **32** | **29.9 KB** | **33.5 KB** |

At 32 bytes a vertex only about 4 are the color, so this is the last large saving available in color. Anything further would have to change how positions are encoded.

### 1.3a The palette

`palette` says which 256 colors an object's indices refer to.

| `palette` | Meaning |
|---|---|
| absent | the built-in, `cyberspace-neon-256` (Appendix C) |
| a registered name | `"cyberspace-neon-256"` is the only one, and is the default |
| an `nevent1…` or `naddr1…` | a palette published as its own nostr event, fetched if it can be, with the built-in standing in until it is (§1.3b) |
| an array | a palette carried in the object itself: 2 to 256 entries, each `[r, g, b]` of three integers `0` to `255` |

A reader MUST reject a `palette` that is an array of fewer than 2 or more than 256 entries, or any entry that is not three integers in `0..255`, or a string that is neither a name it knows nor a well-formed `nevent` or `naddr`.

**Why a custom palette may be short.** An object with four colors pays for four, not for 256. Two entries cost 40 bytes, sixteen cost 222, and a full 256 costs 3.3 KB, so the cost lands where it is affordable: 3.3 KB is four times the size of a cube and a sixth of an object at the ceiling, and it is large objects that want a palette of their own.

### 1.3b A palette published as its own event

A `palette` of `nevent1…` or `naddr1…` names a nostr event that carries a palette. This is how a group of objects share one set of colors, and how this format meets the palettes that already exist on nostr rather than insisting everyone reuse its own.

**The rule that makes this safe is that a reference is never load-bearing.**

1. A reader MUST render the object without waiting for anything. Until the referenced event is in hand, the indices name the built-in.
2. A reader MAY fetch the event, and SHOULD if it can do so without blocking the first frame. When it arrives and it parses, the reader re-renders with it.
3. A reader that cannot fetch, or fetches an event that is not a palette, MUST keep drawing with the built-in and MUST NOT reject the object.

So the worst case is an object drawn in the wrong colors, never an object that cannot be drawn. That is a real cost and it is stated here rather than buried: a viewer has no way to tell that the colors it sees are the fallback rather than the author's. A publisher who cannot accept that carries the palette inline, which is what the array form is for, and which is what a small palette should do anyway.

**A palette event carries its colors in `c` tags, one tag per color, and the order of the tags is the index.** A publisher MUST write the colors that way and MUST NOT write a second machine-readable copy of them anywhere else in the event. `c` tag `n`, counting from zero in the order the tags appear in `tags`, is the color that index `n` names. A value is `#rrggbb`. Two to 256 of them.

Everything else in the event is for people. `name` is what the author calls the palette, `alt` is NIP-31's line for a client that cannot render it, `client` says what published it, and `content` may hold whatever a color-moment client would want there, an emoji or a sentence, or nothing at all. None of it is read for colors.

**What counts as a palette event (normative).** Given an event it has fetched, a reader MUST take the first of these that succeeds.

1. **The `c` tags**, in the order they appear in `tags`, if there are 2 to 256 of them and every value is a well-formed `#rrggbb`. Their order is the palette's order.
2. Otherwise, **`content`**, if it parses as a JSON array of 2 to 256 entries where every entry is either `[r, g, b]` of three integers `0..255` or a `"#rrggbb"` string. This is a legacy form and a reader accepts it only because an earlier draft of this section described it; nothing SHOULD write it now.
3. Otherwise the event is not a palette event, which counts as a failed fetch, which means the built-in.

The kind is deliberately not constrained. This format does not define a palette kind and does not want one: palettes on nostr are somebody else's problem and partly solved already, and a reader that accepts the shape above will read whatever convention wins without this document being revised. `kind 3367`, the color-moment convention, is what carries them today.

**Why the tags are the encoding and not `content`.** Three reasons, in the order they should be weighed.

1. **A single-letter tag is indexed by relays and `content` is not.** With the colors in `c` tags, `{"#c": ["#FF0000"]}` is a filter that finds every palette containing pure red, on any relay, with no new index and no new kind. A palette in `content` is opaque to every relay that stores it and can only be found by fetching it first. Nothing else in this section buys a capability that did not exist before; this does.
2. **One spelling.** The canonical form rule of §1.2 exists because a format that allows two spellings of one thing gets two incompatible readers, and colors in both the tags and the content would have been exactly that: the same information twice, with a rule needed to say which copy wins when they disagree.
3. **It is what the network already publishes,** which means an SNO palette is a color moment and a color moment is an SNO palette, with no translation and no second audience to write for.

Size does not decide this and should not be read as if it did. A 256-color palette is 4,618 bytes as tags with an empty content, against 3,691 for the dual form that was considered and rejected here, six tags as a preview with a JSON copy of the whole palette in the content, and no relay surveyed advertises a tag limit anywhere near 260 tags: of nos.lol, relay.damus.io, relay.primal.net, relay.nostr.band, ditto.pub and cyberspace.nostr1.com, only cyberspace.nostr1.com advertises `max_event_tags` at all, at 10,000.

**What the survey found, and what this section used to say.** Until 2026-09-16 this section said that a palette event's colors were a JSON array in `content`, and that the reference was an `naddr`. Both were guesses, made before anyone had looked at a real one, and both were wrong. A survey of five relays for `kind 3367` returned 205 unique events from 51 pubkeys, and every one of them carries its colors as `c` tags, one tag per color, in document order, with an emoji or a short note in `content`. All 661 `c` values are well-formed `#rrggbb` and none is malformed. Alongside them are `layout`, `alt` and `client` on all 205, `name` on 152 and `g` on 33. The palettes are small: 178 carry three colors, 14 carry four, 7 carry five, 6 carry six. So the content-only rule would have rejected every palette on the network, which is the opposite of meeting palettes that already exist. Kind 3367 is also in NIP-01's regular range of 1000 to 9999, which is stored and immutable and has no address, so the `naddr` this section asked for could not have named one of these events even in principle.

**Editing a palette publishes a new event.** A regular event cannot be replaced, so a corrected palette is a second event rather than a new version of the first, and the link back is carried in `e` tags. A publisher correcting a palette MUST write `["e", "<previous event id>", "<relay hint>", "previous"]`, and where it knows the first version of the palette SHOULD also write `["e", "<first version id>", "", "genesis"]`. Those two marker words are the ones Cyberspace's own action chain uses, so an implementer who has read anything else in this repository already knows what they mean. Together they make a history a reader MAY walk backward: `previous` gets the step before, `genesis` gets the start without walking at all.

**A reference is pinned to the event it names.** A reader MUST NOT follow the `e` chain forward to a newer version, and MUST render the object with the event the object names. This is the part that is better than the addressable form this section proposed before, and it is worth saying why rather than leaving it as a consequence of the kind. An immutable event means an object renders the same forever, and an author who corrects a palette cannot silently repaint every object that ever named it, including objects belonging to people they have never met. The cost is that an object does not pick up a correction on its own: it picks one up when its own author republishes it pointing at the new event, which is a deliberate act by the one person entitled to change how that object looks.

**Why an event id rather than an address.** An `nevent` carries the id and relay hints, so a reader has somewhere to look, and it names one immutable event, which is what the pinning rule above needs. An `naddr` is still accepted, for a palette somebody publishes as an addressable event of their own; once the event is fetched the shape rules above apply to either, and the pinning rule applies to whatever the reader has in hand. What an `naddr` cannot do is name a `kind 3367`, which is where the palettes are.

**The built-in is not a compromise default.** It is 24 hues of 8 steps, then 32 steels, then 32 signature colors, laid out so that index arithmetic is legible: `hue * 8 + step` for the first 192. The ramps are generated in OKLCH, which spaces them by how different they look rather than by their numbers, and clipped into sRGB by lowering chroma rather than clamping channels, which is what keeps the bright end from turning to mud. Appendix C carries the whole list.

### 1.4 Faces

`faces[i]` is `[a, b, c]`, three integers indexing `vertices`. Every index MUST be at least `0` and less than the vertex count, and the three MUST be distinct. A reader MUST reject a payload containing any face that fails either test, because a face pointing at a vertex that does not exist is a crash in most renderers, far from anything that could explain it.

**Winding order is a face's front.** For a face `[a, b, c]` the front is the side that the normal `(b - a) × (c - a)` points to, computed on the positions in the frame of §2 (after the version 1 negation, for a version 1 object). Seen from the front, the corners run counter-clockwise, which is the glTF, three.js, OpenGL and Blender convention, so an exporter from any of them writes its faces in the order it already holds them. This is how an object says which way each face looks, at a cost of zero bytes: the order of three indices is on the wire whatever it means.

A reader MUST take a face's front from its winding and MUST NOT infer it: not from the object's shape, not from where the origin sits, not from the side the viewer is on. Inference cannot be right for an open sheet, which has no inside to point away from, and two readers that infer differently show one object as two.

A reader MUST still draw both sides of every triangle and MUST NOT cull a face on the basis of its winding. It MAY draw a back darker than a front, and a reader that lights an object SHOULD, so that an author can see a face that looks the wrong way. Culling is refused because an object is often an open shell, and culling would make it vanish from behind.

This section was, until 2026-09-24, the opposite rule: winding carried no meaning and a face had no front. That was chosen so that no author would ever have to think about winding. It was reversed because readers that light objects had to guess each face's front, and a guess that is wrong for a flat plate turned half of a published object dark on one reader and not on another. Authoring tools carry the burden instead: they SHOULD wind new faces outward by default and SHOULD give the author a way to turn a face round. (Non-normative: sno-core's `orient.ts` is one such default. It splits the faces into solids, the faces reachable from each other across shared edges, and winds each solid outward on its own, so two solids pushed through each other never decide each other's winding. That is an authoring heuristic; a reader still takes the front from the winding as written.)

This is stated because leaving it unsaid is the most common way a small format fails. STL left color unspecified and two vendors filled the hole incompatibly; PLY never registered its property names and cost the ecosystem years of colors that did not import; Niantic's SPZ shipped in 2024 without saying which axis is up and someone had to file an issue to ask.

`faces` MAY be empty. An object with no faces is a point cloud or a polyline, depending on `mode`.

### 1.4a Face colors, and hard seams

A face with no color of its own takes one by interpolating its three vertices, which is a gradient across the triangle. That is the right default for a lit, rounded object and the wrong one for the blocky work this format suits best, and until now the only way to get a flat triangle was to give all three of its vertices the same color. Two flat triangles meeting at an edge then need six vertices where the geometry needs four, and a flat-shaded 500-triangle object spends 1,500 vertices to express 500 colors: three times over the budget of §1.8. The format made its own best style its most expensive.

`facecolors` is one entry per face, in the order `faces` gives them.

**When a face has a color, that color fills the whole triangle** and its vertices contribute nothing to the fill. Vertex colors are untouched and still color the points and the lines (§1.5), so an object may carry both without contradiction and `points` and `lines` mode behave exactly as they always did.

**Run-length, as `ticks` does it (§1.2), because the common case is a run.** A stamped block is twelve triangles of one color. An entry is either a **palette index**, a non-negative integer read exactly as §1.3 reads one, or a **negative integer** `-N` standing for N further faces of the index before it. A solid cube whose color is index 7 is therefore `[7, -11]`. The first entry MUST be an index, since a run has nothing to repeat before one. The entries, expanded, MUST produce exactly one color per face; a reader MUST reject a `facecolors` array that expands to any other length.

The sign is what separates the two kinds of entry, and it works because an index is never negative. This is the same trick `ticks` uses and it is why color had to become a single number before face colors could be affordable: a list of triples interleaved with run markers cost more than it saved.

The canonical form of §1.2 extends unchanged: a publisher MUST write a run of two or more as the shorthand, so there is still exactly one way to write a given object.

**What this does not do, deliberately.** It gives a hard seam between faces, not a gradient inside a face with a hard edge along one of its sides. That would need a color per face corner, three per face, which triples the color data to buy a case this format's audience does not have. Lines keep interpolating along their length; per-edge color would be a third mechanism and is not worth one.

### 1.5 Mode

`mode` says which drawing of the vertex list is the intended one. All three are drawings of the same data, so mode is a property of the object and not of the viewer.

| Mode | Drawing |
|---|---|
| `solid` | the triangles in `faces`, colors interpolated across each face |
| `points` | the vertices, each at its own color |
| `lines` | the edges of the faces, each drawn once, colors interpolated along each edge; with no faces, one polyline through the vertices in order |

A client SHOULD also draw the vertices as points in every mode, so that an object remains visible when it is smaller on screen than a triangle. There are two exceptions, both chosen by the object's author: an object at an opacity of `0` draws nothing of its own (§1.11), and an object in `points` mode with a `pointsize` of `0` draws no points (§1.15).

### 1.6 Scale

`unit` is an exponent, not a size. One model unit is `2^unit` base units, and the application decides what a base unit is. In Cyberspace a base unit is one gibson, the smallest addressable length, so a `unit` of `0` builds on a lattice one gibson wide and a `unit` of `33` builds on a lattice of meters.

This is why the same geometry serves a trinket and a monument: an object is written once and scaled by changing one integer, with no re-quantization and no loss.

An application outside Cyberspace that has no natural base unit MAY treat `unit` as a relative scale only, and SHOULD render an object at a size that suits its context rather than refusing it.

### 1.7 Standing on Earth

`up`, when present, MUST be a boolean; a reader MUST reject any other type. `true` means the object is oriented against the surface of the Earth at the point where it is placed: the object's `+Y` axis points along the geodetic normal (local up), its `+X` points local east, and its `+Z` points local north. Absent, an object's axes are the application's axes.

**Which axes (normative).** The `+X`, `+Y` and `+Z` of this section are the object's axes in Cyberspace, after the reader has placed it into Cyberspace as §2 says, with every Z negated. The `+Z` that points local north, and that faces the bearing `spin`, is therefore Cyberspace's `+Z`, which is the payload's `-Z`. A reader MUST stand an object in those axes. A reader that stood the payload's own axes instead, before the §2 negation, would draw every standing object mirrored north to south: east stays east, but every asymmetric object faces the other way and turns into its own mirror image. This is how ONOSENDAI stands every object, and DECK-0008 §5.7 says the same of a seed's bloom, which stands on Earth by the tags `up` and `spin` (arkin0x/cyberspace#98).

`spin` is a whole number from `0` to `359`: the compass bearing the object's `+Z` faces, measured clockwise from north as seen from above. `0` faces north, `90` east, `180` south, `270` west. Absent with `up` true means `0`.

A reader MUST reject a `spin` that is present and is not an integer in range, whether or not `up` is present, because a payload carrying a nonsense bearing is malformed even where the bearing is unused. A reader MUST ignore the value of `spin` when `up` is not `true`.

The `+X`, `+Y` and `+Z` of this section are the object's axes after the flip that places it into Cyberspace (§2, §1.18), not the payload's own axes in the frame of §2. The `+Z` that points local north, and that faces the bearing `spin`, is therefore Cyberspace's `+Z`, which is the payload's `-Z`: at `spin` `0` an object's §2 `-Z` faces north. This is what ONOSENDAI does (`src/lib/pose.ts`). A reader that applied this section to the payload's axes before the flip would stand every object mirrored north to south.

The frame has the same handedness as Cyberspace's axes. This is not obvious and is worth stating: the canonical GPS mapping (`CYBERSPACE_V2.md` §9.4) swaps the ECEF Y and Z axes, which mirrors the frame, so (east, up, north), which has the opposite handedness to ECEF's axes, has the same handedness as Cyberspace's. Both are left-handed (`CYBERSPACE_V2.md` §11.1).

A reader that does not implement `up` draws the object in the application's axes and is not wrong, only unoriented.

### 1.8 Limits

| Limit | Value | Why |
|---|---|---|
| vertices, faces, refs, parts | **none** | the size of an event is the relay's concern, as it is for every other kind of event; see below. An avatar is the one exception: `CYBERSPACE_V2.md` §8.10 limits its content to 131,072 bytes, and a larger payload is still valid SNO but is not drawn as an avatar |
| nesting depth | 4 | how far a reader follows placements (§1.10). A bound on the reader's work, not on the object |
| `extent` | 1 to 4,096 model units | a hint at the lattice size, so a reader can size a grid before it reads the data |
| position | 4,096 model units (`491520` ticks) from the origin on any axis | a bound on publishers, set by the 32-bit floats a graphics processor draws in; see below |
| `unit` | 0 to 84 | the Cyberspace address space is `2^85` gibsons on a side |
| `name` | 64 characters | truncated, not rejected. An empty name is rejected, which is a different thing (§1.9 rule 1a) |

**There is no ceiling on vertices or faces.** A reader MUST NOT reject a payload for its vertex or face count. Until 2026-09-24 this format set 512 vertices and 1,024 faces, sized so that the worst object it permitted fit a stock relay. It was removed because no other event kind bounds its own content: a long-form article, a file header, a wiki page are as large as their author makes them, and the relay that stores an event decides what it will take. That is a different class of problem from the one a format solves, and a format that solves it anyway puts a number between the author and the thing they were making. The number did that: a 129-square floor pasted square by square reached 516 vertices, deployed, and was opened as nothing by every reader (arkinox, 2026-09-24), and a figure or a vehicle at ordinary low-polygon detail needs 600 to 1,000 and was impossible however well it was built.

What replaces the ceiling is a publisher who knows what things cost and a container that stops multiplying: an object of any size can have an event of its own (§3.1, §3.4), so a bag, which is one event shared by everything hidden at a place, need never grow with the objects it names. The rest of this section is the arithmetic, so a publisher can plan against the relays it uses; none of it is a rule.

`extent` is **advisory and self-repairing**, which is one of the places this format is deliberately forgiving rather than strict; `opacity` (§1.11) and `constrain` (§1.12) are others, for the same reason. A reader MUST substitute the default of `8` for an `extent` that is absent, not an integer (null included), or outside `1..4096`, and MUST then grow it until it contains every vertex. An object is therefore never rejected for disagreeing with its own extent; the data wins and the hint is corrected. This is what lets a modeling tool write geometry first and a bounding hint second without the two ever contradicting.

The position bound is stated as an obligation on publishers rather than readers: a publisher MUST NOT write a vertex further than `4096` model units (`491520` ticks) from the origin on any axis. A reader MAY reject such a payload and MAY instead repair it by growing the extent. ONOSENDAI currently repairs. §8 records the consequence.

**Every distance in ticks shares this bound.** `491520` is `4096 × 120`, the position bound written in ticks (§1.2). It is the bound on a placement's offset (§1.9 rule 12, §1.10), on a point's size (§1.15), on a glow's radius (§1.16), on an eye (§1.17), and on how far a motion moves an object (§1.14). It is one number, so that an object never carries a distance that its own grid could not hold.

**Why 4,096 (non-normative).** The bound was `64` model units (`7680` ticks) until 2026-11-23. That number was picked for the first grid panel in ONOSENDAI on 2026-09-05 and was never derived from anything. What does limit an object is the 32-bit floating point number that every graphics processor draws in. A vertex's position, the model-view matrix and the product of the two are each rounded to 32 bits, so near the far corner of a large grid the error adds up to more than the rounding of the position alone. The worst error of a drawn tick, simulated with the camera close to the far corner of a grid of each half-width, is:

| Half-width in model units | Worst error, in ticks | Result |
|---|---|---|
| 64, the former bound | under 0.01 | exact, far from the limit |
| **4,096, this bound** | **0.13** | **inside a quarter of a tick, with room to spare** |
| 8,192 | 0.24 to 0.28, depending on the samples | on the line |
| 16,384 | 0.51 | past it |
| 32,768 | 1.00, and 0.8% of neighbouring ticks draw in the same place | visibly wrong |
| 65,536 | 2.10, and 9.6% of neighbouring ticks draw in the same place | broken |

`4096` is the largest power of two that keeps every tick within a quarter of a tick of where it belongs in every sample, with room to spare; at 8,192 some samples cross that line. A larger bound would need camera-relative rendering, in which a reader subtracts the camera's position from each vertex in 64-bit arithmetic before anything is rounded to 32 bits. That is a change to how readers draw, not to this format, and it is left for later. The bound does not change what a tick is: a position is still an exact pair of integers (§1.2), and welding and equality are still exact at any distance from the origin.

**Readers that enforce the former bound (non-normative).** A reader written before 2026-11-23 knows `64` and `7680`. Such a reader treats an object that uses the larger bound as follows:

| What the object uses | What a reader that knows only `64` does |
|---|---|
| an `extent` above `64` | repairs it to `8` and grows it to contain the vertices, so the object is drawn correctly (rule 9) |
| a vertex further than 64 model units from the origin | accepts it and grows the extent, because the position bound is the publisher's, so the object is drawn correctly |
| a placement offset outside `-7680..7680` | refuses the whole object, as rule 12 says. The object does not open until that reader is updated |
| a `pointsize`, glow radius or `eye` past `7680` | reads the field as absent, as rules 18 to 20 say, so the object opens and is drawn at the reader's own size, with no glow, or with the automatic eye |
| a motion that moves further than `7680` ticks | ignores that motion and keeps the others, as rule 17 says |

So a reader that enforces the former bound refuses a larger object only when one of its placements stands past 64 model units. A publisher that wants such a build to open in older readers keeps every placement within `-7680..7680` until those readers are updated. Objects within 64 model units read exactly as they always have.

**What things cost (non-normative).** strfry's stock `events.maxEventSize` is 65,536 bytes, and strfry is the most deployed relay software in the network; a relay's operator may raise it, and the ones this world runs on have (below). What a full serialized event costs at 512 vertices and 1,024 faces, the format's former ceiling and still a useful yardstick, worst case throughout, with coordinates at the position bound of 4,096 model units and every field at its most expensive:

| At 512 vertices and 1024 faces | No `facecolors` | With `facecolors` |
|---|---|---|
| **palette indices, the built-in (§1.3)** | **32.9 KB** | **36.5 KB** |
| plus a full 256-entry custom palette | 36.1 KB | 39.7 KB |

At the former bound of 64 model units each of these was 3.0 KB smaller: a coordinate at `-4096` is two characters longer than one at `-64`, which is 6 bytes a vertex and 3,072 bytes over 512 vertices.

Both fit with room to spare, and face colors now cost 3.6 KB rather than doubling the object. Two earlier drafts of this section did not: three numbers per color at four decimal places reached 62.6 KB with face colors, and at full double precision 115.1 KB, which is over every relay in the network. §1.3 carries that comparison, because it is the whole reason color is an index.

The cost is now dominated by geometry rather than color. Worst case, a vertex costs 38 bytes, of which about 4 are its color; a face costs 13, and a face that carries its own color 17. A publisher that wants the largest possible object spends its budget on vertices.

A real object is far below that, because the worst case above assumes every position needs its sub-unit part written out and every face carries a color of its own. An object built on whole units, which is what the lattice is for, compresses its `ticks` to a single number and its `facecolors` to one run:

| A typical object, whole units, the built-in palette | Full event, serialized |
|---|---|
| a coloured cube, 8 vertices | about 730 bytes |
| 64 vertices, 128 faces | 2.5 KB |
| 256 vertices, 512 faces | 9.4 KB |
| **512 vertices and 1024 faces** | **18.9 KB** |

One color per face adds almost nothing to these, because a run of identical faces is two numbers whatever its length.

These numbers are the whole argument for the change in §1.3: the same object that cost 29.4 KB with three numbers per color costs 18.9 KB with an index, and the ceiling that fits a 56 KB budget with a color on every face moved from 448 vertices to 832.

Two facts make this margin more comfortable than it looks. Escaping the payload into a JSON string costs about 12 bytes, under 0.05%, because the content is almost entirely integers, so the fear that nesting JSON inside JSON is wasteful does not apply here. And the geometry belongs in `content` rather than tags: strfry caps a tag value at 1,024 bytes and the tag count at 2,000, while content is roomy everywhere.

**The relays in use, measured 2026-09-24** (NIP-11 `max_message_length`): cyberspace.nostr1.com **262,200** bytes; nos.lol 131,072; relay.primal.net and relay.damus.io 1,000,000. Worst case, with every coordinate at the position bound, a vertex costs 38 bytes and a face 13, or 17 with a color of its own; a typical whole-unit object costs about a third of that. So the world's own relay takes a worst-case object of about 3,200 vertices, or a typical one of about 10,000, standing alone; a stock relay takes about 750 worst case. (Within the former bound of 64 model units a vertex costs at most 32 bytes, and those figures were about 3,500 and 800.) A publisher who knows its relays can size to them; one who does not should publish and read the refusal, which names the reason.

**A bag is the one place size still multiplies.** Everything hidden at one place by one author travels in one event, encrypted and base64'd, so three large objects inline are three times the size and the bag fails before any object would alone. §3.2 and §3.4 give every object the option of an event of its own; a publisher SHOULD take it for anything large, and the bag then stays small however much stands at the place.

One trap worth knowing, since it cannot be discovered at runtime: strfry populates NIP-11's advertised `max_message_length` from its WebSocket frame cap, not from `events.maxEventSize`, and never advertises the latter. A relay advertising a one megabyte limit may still reject a 70 KB event. Do not design against advertised numbers; stay under the ceiling and handle the rejection message.

### 1.9 Validation

A reader MUST perform all of the following before rendering, and MUST reject the whole payload if any fails. A partially valid object is not rendered partially: a face index pointing past the end of the vertex list is not a defect that degrades gracefully.

**The one exception is `objects` (rule 16).** A payload's `objects` field holds the payloads of objects placed in this build, at any depth beneath it (§1.10). A reader does not check those payloads together with the payload that carries them. Instead, it checks each one on its own, by these same rules, at the time a placement draws from it. A carried payload that fails is drawn as a placeholder at each placement that names it. This is exactly what happens to an object that is fetched and fails. A failing entry is never a reason to reject the payload that carries it. That payload is unaffected.

"If present" below means present with a value. An optional field present with the value null is not absent: it fails the rule that checks that field, which is rule 7 for `ticks`, 8a for `palette`, 8c for `facecolors`, 10 for `up` and `spin`, 11 for `refs` and 12 for `parts`. `extent` (rule 9) and the fields that rules 14 to 26 repair or read rather than validate are the exception: for them null is malformed, and is read as any other malformed value is (§1.1).

1. `v` is `1` or `2`. A `type` field, if present, is ignored and never rejected on (§1.1a).
1a. `name` is a string, and at least one of its characters is not whitespace. Whitespace means the characters Unicode gives the White_Space property: U+0009 to U+000D, U+0020, U+0085, U+00A0, U+1680, U+2000 to U+200A, U+2028, U+2029, U+202F, U+205F and U+3000. Its length is not checked: a long name is truncated for display, never rejected (§1.8).
2. `vertices`, `colors` and `faces` are arrays, and `vertices.length === colors.length`.
3. There is no bound on `vertices.length` or `faces.length` (§1.8). The number is kept so the rules below keep their names; until 2026-09-24 it read `512` and `1024`.
4. `mode` is one of the three words.
5. `unit` is an integer in `0..84`.
6. Every vertex triple is three integers.
7. `ticks`, if present, expands to exactly one remainder per vertex, and every remainder component is an integer in `0..119`.
8. Every face is three distinct integers in `0..vertices.length - 1`.
8a. `palette`, if present, is the name of a known built-in, a well-formed `nevent` or `naddr`, or an array of 2 to 256 entries of three integers `0..255`. A reference that has not been resolved counts as the built-in for the rules below, and is never a reason to reject (§1.3b).
8b. in a `v: 2` payload, every entry of `colors` is an integer from `0` to one less than the palette's length; in a `v: 1` payload, every entry is three numbers (§1.3).
8c. `facecolors`, if present, expands to exactly one index per face, its first entry is an index, every run entry is a negative integer, and every index is in range.
9. `extent`, if present, is repaired rather than validated (§1.8): out of range, not an integer, or null becomes `8`, then it grows to contain the data.
10. `up`, if present, is a boolean; `spin`, if present, is an integer in `0..359`.
11. `refs`, if present, is an array whose entries are each `["e", <64 lowercase hex>]` or `["a", "33331:<64 lowercase hex>:<d>"]`, optionally followed by one relay URL (§1.10).
12. `parts`, if present, is an array whose entries are each eight integers: a `refs` index in range, three tick offsets each in `-491520..491520`, three whole degrees each in `0..359`, and a scale step such that the placed object's unit stays in `0..84` (§1.10). `parts` without `refs`, or a `refs` index past the end, is a reason to reject.
13. A payload with `parts` and no `vertices` of its own is valid: an object may be nothing but the arrangement of others (§1.10).
14. `opacity`, if present, is repaired rather than validated (§1.11): a value that is not an integer in `0..100`, null included, means `100`. `0` is valid, and there is no floor. It is never a reason to reject.
15. `constrain`, if present, is read rather than validated (§1.12). `"off"` is a valid word, and means the object stops nothing. A value that is not exactly the string `"all"`, `"opaque"` or `"off"`, null included, is repaired to mean the same. It is never a reason to reject.
16. `objects`, if present, is read rather than validated (§1.10). It is never a reason to reject this payload. A value that is not a JSON object, null included, is read as absent. A key that is not an address of the form `33331:<64 lowercase hex>:<d>` is ignored. For example, the key `"glass-tetra"` is ignored, and so is a key whose pubkey is written in uppercase hex. Each value is a payload. It is checked by rules 1 to 15, on its own, when a placement draws from it, and any `objects` field inside it is ignored. A value that fails is a placeholder for each placement that names it.
17. `anim`, if present, is read rather than validated (§1.14). A value that is not an array, null included, means the object is still. Only its first four entries are read, and an entry that is malformed, names an unknown motion, or runs faster than two cycles a second is ignored while the rest apply. A `face` entry turns the path right before it and is ignored anywhere else (§1.14, **Facing a path**). It is never a reason to reject.
18. `pointsize`, if present, is read rather than validated (§1.15): a value that is not a JSON integer in `0..491520`, null included, means the reader's own size. It is never a reason to reject.
19. `glow`, if present, is read rather than validated (§1.16): a value that is not a JSON array of exactly three elements, the word `"light"` or `"fog"`, a JSON integer in `1..491520` and a JSON integer in `1..100`, null included, means no glow. It is never a reason to reject.
20. `eye`, if present, is read rather than validated (§1.17): a value that is not a JSON array of exactly three JSON integers, each in `-491520..491520`, null included, means the automatic eye. It is never a reason to reject.
21. `face`, if present, is read rather than validated (§1.18): a value that is not exactly the JSON string `"path"` or `"upright"`, null included, and a name a later revision may add, means `"path"`. It is never a reason to reject.
22. `groups`, if present, is read rather than validated (§1.19). A value that is not a JSON array, null included, means no groups, and so does an array whose first entry is not an array of three JSON integers equal to the lengths of `vertices`, `faces` and `parts` (`0` when there are no `parts`) followed by the payload's topology check, any element after those four being ignored. A later entry that is not a group, an array whose first four elements are a JSON string and three lists of JSON integers (any element after the fourth being ignored), or whose lists begin with a run, do not ascend strictly, name an index past the end of their list, or are all empty, is ignored while the rest are read, and a reader SHOULD stop once the members of the groups read pass 16 times those three lengths added together. It is never a reason to reject.
23. `portal`, if present, is read rather than validated (§1.20): a value that is not exactly the JSON `true`, null included, means the object is not a portal. It is never a reason to reject.
24. `origin`, if present, is read rather than validated (§1.21): a value that is not exactly the JSON string `"corner"`, null included, and a word a later revision may add, means the center. It is never a reason to reject.
25. `bounce` and `springboard`, if present, are read rather than validated (§1.13). A `bounce` that is not a JSON integer from `1` to `24` and not exactly the string `"reflect"`, null included, means no bounce. A `springboard` that is not exactly `true` means none. Neither is ever a reason to reject.
26. `lanes`, if present, is read rather than validated (§1.22). A value that is not a JSON array, null included, means no lanes. Only its first 16 entries are read, and an entry that is not a well-formed lane, as §1.22 lists, is dropped while the rest are read. It is never a reason to reject.

---

### 1.10 Parts: one object placing others

**An object MAY place other objects.** `refs` names them; `parts` says where each stands. A reader that supports this section draws the parent's own geometry and then each placed object at its placement; a reader that does not, or that cannot fetch a placed object, draws the parent's own geometry and a placeholder where each part would stand, and MUST NOT reject the parent for it.

**`refs` is a list of nostr references, written the way a tag writes them.**

```json
"refs": [
  ["a", "33331:<pubkey hex>:<d>", "wss://relay.example"],
  ["e", "<event id hex>"]
]
```

An `a` reference names an addressable object (§3.1) and follows its author's newest version: fix the tile and every floor built from it changes. An `e` reference names one event, as a palette reference does (§1.3b), but an object is addressable, and NIP-01 lets a relay discard every version but the newest; most do. An `e` to a version its author has since replaced may therefore find nothing and be drawn as a placeholder. A publisher SHOULD write `a`. An author who wants a build no one else can change copies the object, publishes the copy under their own key, and places that. A reader MUST still read both shapes. The relay URL is a hint, as in NIP-01, and MAY be omitted. `refs` names each object once; a reader MUST reject a payload whose `refs` entry is not one of the two shapes above.

**`parts` is a list of placements, eight integers each.**

```json
"parts": [
  [0,  0, 0, 0,   0, 0, 0,   0],
  [0,  240, 0, 0, 0, 90, 0,  0],
  [1,  120, 0, 120, 0, 0, 0, -1]
]
```

| Position | Meaning |
|---|---|
| 0 | index into `refs`: which object |
| 1, 2, 3 | where its origin stands, in the parent's **ticks** (§1.2), so `120` is one whole unit; each in `-491520..491520`, the 4,096-unit position bound of §1.8 |
| 4, 5, 6 | its turn about its own origin, whole degrees `0..359` about the parent's X, then Y, then Z axes, in that order, in the right-handed frame of §2 |
| 7 | scale step: the placed object is drawn at `2^(its unit + step)` base units per model unit. `0` keeps its own size; `1` doubles it; `-1` halves it. The result MUST stay in `0..84` |

Positions are ticks and turns are whole degrees because everything else in this format is an integer and the canonical form of §1.2 depends on it. Multiples of `90` keep a placed object on the lattice exactly; other angles are permitted and are drawn as the renderer's floating point allows, which is what §4 already says of ticks. The scale is a power of two because `unit` is (§1.6): a step is exact, a free multiplier is not.

**Why the placements are in the payload and not in the event's tags.** A copy of the payload is the whole object, on the clipboard, in a bag, in another client; placements carried as tags would fall off it. Inside a bag the tags are encrypted with everything else, so nothing would be gained there. A publisher of a public `kind 33331` SHOULD also write each `refs` entry as an `e` or `a` tag on the event, unchanged, so a relay can answer "what places this object" (`#a`, `#e`); a reader MUST take the placements from the payload and MUST NOT read them from tags. A hidden object (§3.4) is also a `kind 33331`, but it MUST NOT carry these tags, because its tags are not encrypted (§3.4).

**What a placed object keeps and what it loses.** A placed object keeps its own `palette`, `mode`, `opacity`, `constrain`, `pointsize`, `glow`, `facecolors` and geometry. It is drawn as its author drew it, and the parent's `opacity` and `constrain` do not reach it (§1.11, §1.12). It also keeps its own `anim`, so it moves in its own frame wherever it is placed, and a parent's motion carries it (§1.14), and its own `lanes`, turned and scaled with it (§1.22). It loses `up`, `spin` and `origin` (§1.21). The reason is that the parent's placement decides where it stands and which way it faces, and a parent standing on the Earth (§1.7) carries its parts with it. Its `extent` is ignored. Instead, the parent's extent is repaired to contain the placed objects' bounds, in the same way that it is repaired to contain the parent's own vertices (§1.8). A reader can only do this once it has each placed object, either fetched or read from an objects table (below). A parent's advertised extent may therefore be smaller than what is finally drawn.

**How far a placed object reaches.** The offset bounds where a placed object's origin stands, not how far its geometry reaches. On any axis of the parent, a placed object reaches at most

`|offset| / 120 + √3 × 2^(its unit + step - the parent's unit) × r`

model units of the parent from the parent's origin, where `offset` is that axis's tick offset and `r` is how far the placed object's own geometry, its placements included, reaches from its own origin, in its own model units. The `√3` is what a turn can do: a cube turned so that its diagonal lies along an axis reaches √3 times its half-width along that axis. With turns that are all multiples of `90`, the factor is `1`. For example, at the same unit and a step of `0`, an object that reaches `4096` units, placed `491520` ticks (4,096 units) out, reaches 8,192 parent units with quarter turns and about 11,190 with any other turn. Each level of placement adds its own term in the same way, up to the depth bound of `4`. (At the former bound of 64 model units, the same example reached 128 and about 175 units.)

A build may therefore reach past 4,096 units of its root, and this is valid: the position bound is on what one payload writes, and the parent's extent is repaired to contain whatever its parts reach (above). (Non-normative: precision follows each payload and not the build. A reader that draws each placed object with its own transform, composed in 64-bit arithmetic as `partMatrix` in sno-core does, rounds each object's own vertices within its own 4,096 units and keeps every tick within the error of §1.8. A reader that flattens a build into one list of positions in the root's units, for example to test a walker against it (§1.12), SHOULD compute those positions in 64-bit arithmetic, or test against each placed object in its own frame. Otherwise, positions past 4,096 root units lose the precision that §1.8 counts on.)

**Depth and cycles.** A placed object may itself have parts. A reader MUST follow placements no deeper than `4` levels from the object it is rendering. It MUST draw a placeholder in place of anything deeper. A reader MUST also treat a reference to any object already in the chain of parents as missing. For example, if object A places object B, and B places A again, that placement of A inside B is missing, and it is drawn as a placeholder. A reader can enforce both of these bounds by itself, without trusting the author of the object. This section states only bounds of that kind, because a bound that relies on the author's good behavior does not protect a reader from an author who ignores it.

A reader MAY also bound how many placements it draws for one object, counting every depth together, and draw the rest as placeholders. The reason is that placements multiply from one level to the next. Four levels of a few dozen placements each multiply into hundreds of thousands of drawn objects. An objects table (below) of 3.4 KB was measured placing 838,000 objects. (Non-normative: sno-core draws at most 20,000 placements for one object by default, and draws the rest as placeholders.)

A reader MAY also bound how many distinct objects it reads for one object, counting each address or event id once, and counting objects it fetches and objects it reads from an objects table (below) together. An object past that bound is drawn as a placeholder at each of its placements. An object already read is still drawn wherever it is placed. The reason is that a reader's memory grows with the number of different objects it holds, not with how often each one is placed. A floor of 129 placements of one tile is one object, while a build may name hundreds of different objects with one placement each. (Non-normative: sno-core reads at most 1,000 distinct objects by default, counting fetches and table entries together.)

**A missing part is a placeholder, never a rejection.** A reference that cannot be fetched, has been deleted, fails §1.9, or is deeper than the bound is drawn as a placeholder at its placement: a wireframe cube one whole unit on a side in the reader's accent is the reference behavior, and a reader MAY do better. The parent is unaffected. This is the same stance §1.3b takes for a palette that cannot be resolved, and for the same reason: another author's event is not this object's to guarantee.

**An object MAY carry the objects it places (`objects`).** A placed object is normally fetched. The reader reads its ref, asks relays for the event that the ref names, and draws the payload in that event. An object MAY instead carry a copy of a placed object inside its own payload, in a field named `objects`. A reader then draws the placed object from that copy, and does not fetch it. An author carries an object in this way in two cases:

- the object was never published, so there is no event to fetch;
- the object was published, and its author wants this build to keep the object exactly as it was when it was placed.

Whether a placement is carried, or is a reference that follows the object's own event, is the author's choice. The author makes that choice for each placement.

**The objects table.** The value of `objects` is called the objects table, or the table, in this section. It is a JSON object:

- Each key is an address, `33331:<pubkey hex>:<d>`. It is written exactly as the second element of the `a` entry in `refs` that names the object. For example, the key `"33331:<pubkey hex>:0d4b8f1e2c97a356"` belongs to the ref `["a", "33331:<pubkey hex>:0d4b8f1e2c97a356"]`.
- Each value is the payload (§1.1) of the object that the address names.
- One key and its value are called an entry.

The `<d>` part of an address is any string, as NIP-01 allows for a `d` tag. It may contain spaces, colons or line breaks. A reader therefore compares the whole key with the whole address, character for character, line breaks included.

The `refs` entry and the placements are written exactly as they would be without the table. The table only tells a reader where to find the object, so that the reader does not need to fetch it.

**An example.** A flooded room is built as two objects: a stone floor that holds a walker, and the water above it, which lets a walker wade in (§1.12). Both are carried, so neither needs an event of its own:

```json
{
  "v": 2, "name": "Flooded cistern", "unit": 0, "mode": "solid",
  "vertices": [], "colors": [], "faces": [],
  "refs": [
    ["a", "33331:79be667ef9dcbbac55a06295ce870b07029bfcdb2dce28d959f2815b16f81798:a7c2e9f04b1d3e68"],
    ["a", "33331:79be667ef9dcbbac55a06295ce870b07029bfcdb2dce28d959f2815b16f81798:0d4b8f1e2c97a356"]
  ],
  "parts": [[0, 0, 0, 0, 0, 0, 0, 0], [1, 0, 60, 0, 0, 0, 0, 0]],
  "objects": {
    "33331:79be667ef9dcbbac55a06295ce870b07029bfcdb2dce28d959f2815b16f81798:0d4b8f1e2c97a356": {
      "v": 2, "name": "Water", "unit": 0, "mode": "solid",
      "vertices": [[0, 0, 0], [2, 0, 0], [2, 0, 2], [0, 0, 2]],
      "colors": [239, 239, 239, 239],
      "faces": [[0, 2, 1], [0, 3, 2]],
      "opacity": 40, "constrain": "off"
    },
    "33331:79be667ef9dcbbac55a06295ce870b07029bfcdb2dce28d959f2815b16f81798:a7c2e9f04b1d3e68": {
      "v": 2, "name": "Cistern floor", "unit": 0, "mode": "solid",
      "vertices": [[0, 0, 0], [2, 0, 0], [2, 0, 2], [0, 0, 2]],
      "colors": [207, 207, 207, 207],
      "faces": [[0, 2, 1], [0, 3, 2]],
      "constrain": "all"
    }
  }
}
```

In this example:

- The whole payload, named `"Flooded cistern"`, is the parent. It has no geometry of its own (§1.9 rule 13). It is also the root, because it is the object the reader was asked to render.
- `refs` holds two refs. Each names an object by its address. The pubkey in both addresses is that of the secret key `1`, a well-known test key. Each `d` is 16 random hex characters.
- `parts` holds two placements. The first places ref `0`, the floor, at the parent's origin. The second places ref `1`, the water, 60 ticks (half a unit) above the origin.
- `objects` is the objects table. It holds two entries. Each entry's key is the address that one ref names, and its value is the whole payload of that object. These two payloads are the carried objects.
- Each carried object keeps its own fields. The water is drawn at 40 percent opacity, in blue (built-in color `239`), and lets a walker in (`"constrain": "off"`). The floor is drawn opaque, in steel gray (built-in color `207`), and holds a walker (`"constrain": "all"`).
- The keys are written in ascending code point order (§1.2), so the key ending in `0d4b8f1e2c97a356` comes before the key ending in `a7c2e9f04b1d3e68`. The order of `refs` does not need to match.
- Each key uses a `d` that says nothing about the object it names (see **What an older reader asks relays for**, below).

The whole payload is 880 bytes compact. Appendix A carries a second example, in which one carried object is placed twice.

The rules follow. They are listed in the order a reader comes to them when it resolves a placement.

- **One table, at the root.** The table a reader looks in first is the root's table: the `objects` of the object the reader is rendering. That object is the payload of the event the reader was given, whether that event is a public object (§3.1), an item in a bag (§3.2), an avatar (§3.3) or a hidden object (§3.4), or it is the payload in a `look` tag of a chest or a door (DECK-0004 §3.6), or of a key item (DECK-0004 §2.5). A reader looks up every placement's address in the root's table first. This holds at any depth: for the root's own placements, and for the placements of every object placed beneath it. For example, if the root places a wall and the wall places a window, the reader looks for the window's address in the root's table too. Only a placement whose ref is an `a` ref is looked up. The reason is that each key is an address, while an `e` ref names an event id. An object placed by `e` is therefore always fetched.
- **A table entry is never fetched.** When a table holds an address, a reader draws that object from the table, and it MUST NOT fetch that address. This holds whether or not an event exists under that address. It holds for the root's table, and for the table of an object fetched as its own event (two rules below). The reasons are given under **Why a table entry is never fetched**, below.
- **A writer flattens the table into the root.** Every object that a build carries is in the root's table, however deeply it is placed. An object in the table carries no `objects` of its own. A publisher MUST NOT write an `objects` field inside an entry, and a reader MUST ignore one that it finds there. An entry may still place other objects through its own `refs` and `parts`, and those placements are looked up in the root's table like any other. In the example of the wall and the window, both are entries in the root's table, and the wall's entry has no `objects` field. As a result, an object that is placed many times, or at several depths, travels once.
- **An object fetched as its own event keeps its own table.** A placed object that a reader fetches, by `a` or by `e`, is an event of its own, and it is not in the root's table. When that fetched object has an `objects` field, the field is the table of the fetched event. A reader resolving a placement looks up the address in two tables, in this order:
  1. the root's table;
  2. the table of the event that the placing object travels in, if that is a different event from the root's.

  The reader fetches only an address that neither table holds. For example, suppose the root places a published statue by `a`, and the root's table does not hold the statue. The statue's own event carries a table that holds its pedestal. The reader fetches the statue, and then draws the pedestal from the statue's table. If the root's table also held the pedestal's address, the reader would draw the root's entry instead, because the root's table is looked in first.
- **Keys are under the author's own pubkey.** Each table has one pubkey that counts: the pubkey that the reader can verify as the author of the event that the table travels in. It depends on how the event is carried:
  - a public object (§3.1) or a hidden object (§3.4): the event's signer;
  - an avatar (§3.3): its signer;
  - an item in a bag (§3.2) that is signed: the item's signer;
  - an item in a bag that is not signed: the bag's signer, never the pubkey the item claims (§6, "Objects are not attribution");
  - a look on a chest or a door (DECK-0004 §3.6), which travels in a `look` tag of the chest event: the chest's signer, which for a door is the door's signer;
  - a chest whose authorship is not verified (CYBERSPACE_V2.md §7.6): none, so its look's table is honored for no key;
  - a look on a key item (DECK-0004 §2.5), which travels in a `look` tag of the item event: the pubkey that counts for the item itself, by the entries for items in this list;
  - an item in a chest (DECK-0004 §3.4) whose authorship is verified (CYBERSPACE_V2.md §7.6): the item's signer;
  - an item in a chest whose authorship is not verified: none;
  - a placed object fetched by `a`: the pubkey its address names, which is its event's signer;
  - a placed object fetched by `e`: the signer of the event fetched.

  A publisher MUST write only keys under the pubkey that counts, as this list gives it. In most cases that is the event's author. For an item in a bag that is not signed, it is the bag's signer. A publisher writes the table before the event is signed or published, so it uses the pubkey that will count once the event is published. A reader MUST ignore any other key, and fetch that address as though the table did not hold it. For example, in a table carried by a public object signed by `<pubkey A>`, a reader honors the key `"33331:<pubkey A>:<d>"`, and ignores the key `"33331:<pubkey B>:<d>"`. The writer and the reader use the same list, so the keys a publisher writes are the keys a reader honors.

  A reader that does not know the pubkey honors no key in the table. It never honors every key instead. Where the list above says none, there is no pubkey that counts, so a reader honors no key in that table either.

  **Why:** a reader draws an entry in place of the object that the entry's address names. If a key under another author's pubkey were honored, anyone could draw a shape of their own as that author's object, inside a build that author never saw. A copy of another author's object, carried this way, is therefore the copier's object. It is keyed under the copier's own pubkey and a `d` of the copier's choosing. How such a copy credits the original (§3.5) is an open question (§8, question 7).
- **A copy or a link, chosen by the author.** A carried object is a copy. An object placed by an `a` ref whose address is not in the table is a link, which follows its author's newest version (see `refs`, above). A publisher MAY carry an object that also has an event of its own. The table entry is then drawn in this build, and the event is not fetched. (Non-normative: ONOSENDAI decides by where its author took the object from. A piece from the author's own workshop is carried. An object picked from the feed, or by its address, stays a reference, and this includes the author's own published objects.)
- **A key that no placement names is ignored.** A reader draws only what a placement names. A publisher SHOULD NOT write a key that no placement in the build names. Such an entry is carried to every reader and drawn by none. When the table holds no entries at all, the publisher omits the `objects` field, as §1.2 requires.
- **Each entry is checked on its own** (§1.9 rule 16). A reader validates an entry when a placement draws from it, separately from the payload that carries it. An entry that fails §1.9 is drawn as a placeholder at each placement that names it, in the same way as a fetched object that fails (above). A reader MUST NOT fetch that address instead. A table entry is never fetched, even when it fails, for the reasons given under **Why a table entry is never fetched**, below. The parent is unaffected. For example, an entry with `"v": 3` fails rule 1 and is drawn as a placeholder, and the reader still does not ask relays for its address.
- **The field is never a reason to reject.** An `objects` value that is not a JSON object, such as `null`, an array or a string, is read as absent. A key that is not an address of the form above is ignored. A reader MUST NOT reject a payload for anything in `objects`.
- **Depth, cycles and each object's own fields are unchanged.** A placement drawn from the table counts toward the depth bound of `4`, and toward the chain of parents, exactly as a fetched placement does. When an entry places its own address, or the address of any object above it, that placement is therefore missing. An object in the table keeps its own `palette`, `mode`, `opacity`, `constrain`, `pointsize`, `glow`, `facecolors` and `anim`, as every placed object does (above). In the example, the water stays translucent and lets a walker in, and the floor stays opaque and holds one. Nothing is merged into the parent.
- **A reader that does not support the field** ignores it, as §1.1 requires of every field that a reader does not recognize. It fetches each address as usual and draws what it finds. Where nothing was published under the address, it draws a placeholder. Where something was published, it draws the object's newest published version, which need not be the same as the copy the table carries. It MUST NOT reject the parent because of the field.
- **What an older reader asks relays for.** A reader that predates this field fetches every carried address, so it asks public relays for each one. A publisher SHOULD therefore key a carried object that has no event of its own under a `d` that says nothing about the object, such as random hex. This means it SHOULD NOT key the object under its name, or under the path of a kit that the object came from. For example, `33331:<pubkey hex>:5e0a3c91d27f4b68` says nothing about the object, while `33331:<pubkey hex>:dungeon-kit/secret-door` names the piece to every relay that an older reader asks. The reason is that the `d` is sent to public relays by every reader that predates this field, while the name inside the payload stays sealed with the bag.
- **A table taken from a bag stays out of the clear.** A tool that publishes in the clear a payload taken from a bag MUST NOT include that payload's objects table unless its user chose to. A payload taken from a bag is the payload of an item (§3.2) or of a hidden object (§3.4) that the tool decrypted from a bag, including one its user has since edited. Its user chose to only when the tool offered to keep the table and the user accepted. Choosing to publish the object is not that choice. An event published in the clear is, for example, a public object (§3.1) or an avatar (§3.3). Anyone can read such an event, so the carried objects would be published with it. For example, a tool that copies an item out of a bag and publishes it as a public object leaves out the item's `objects` field, unless its user chose to keep it. Inside a bag, the table is encrypted with everything else. An item (§3.2) is sealed with the bag, and a hidden object (§3.4) is encrypted with the bag's region key. Keeping unpublished objects private in this way is what this field is for.

**Size.** The table is part of the payload, so it counts toward the size of the event that carries it (§1.8). The parent travels as any object does: inline in the bag as an item, or, when it is large, as a hidden object of its own (§3.2, §3.4). The space a hidden object has works out as follows:

- A hidden object's payload is encrypted and then written as base64 inside its event. Base64 makes data about 4/3 of its size.
- A relay such as nos.lol accepts events of up to 131,072 bytes (§1.8). Exactly 98,304 bytes of data become 131,072 bytes of base64.
- The cipher's nonce (12 bytes) and authentication tag (16 bytes), and the rest of the event, take some hundreds of those bytes. In an event with the preview that §3.4 gives as an example and a `d` of 16 hex digits, they take 415 bytes.
- A parent and everything it carries therefore have a little under 98,304 bytes between them on such a relay: 97,889 bytes in that event. That figure is for the smallest event. A hidden object as ONOSENDAI publishes it also carries an `alt` tag and a `client` tag, which leave about 100 bytes less.
- A stock strfry relay accepts 65,536 bytes, which leaves about half as much: 48,737 bytes in the same event.

These sizes were measured on the Maze Kit, a kit of 277 dungeon pieces. Sixteen of those pieces place other pieces. For each of the 16, every piece it places was carried in its objects table, under an address whose `d` is 16 random hex digits. Each size counts the UTF-8 bytes of compact JSON, with no spaces and with table keys in code point order.

| Build | Carried payloads alone | The objects table | The whole parent | The parent as a hidden object's event |
|---|---|---|---|---|
| A flooded room (`cistern-atrium-flooded-low`), which places 2 pieces | 17,519 bytes | 17,702 bytes | 18,079 bytes | 24,659 bytes |
| The largest build, a join (`join-across-kits`) that places 16 pieces in 19 placements | 82,996 bytes | 84,453 bytes | 86,621 bytes | 116,047 bytes |

The objects table is larger than the payloads alone by its keys and its own punctuation. The whole parent adds the parent's own fields, such as its `refs` and `parts`. The last column is the whole parent encrypted, written as base64, and wrapped in a `kind 33331` event (§3.4). These are the kit's own pieces, which carry far more geometry than the two flat squares in the example above. The largest build fits in a hidden object on a relay that accepts 131,072 bytes. It does not fit on a stock strfry relay. A build too large to carry its objects is hidden in several pieces, each a hidden object of its own that the parent places (see **Sealed parts**, below).

**Why a table entry is never fetched.** There are two reasons, and the first is the more important.

- **Privacy.** A reader that fetches a placed object asks relays for its address. Suppose the address names an object that nobody published, and it is written in a payload sealed in a bag. Then only that bag's finders know the address. Asking public relays for it tells those relays which addresses from inside bags a reader has seen, and when. A reader that draws from the table asks nobody.
- **Every finder sees what was hidden.** A reader that fetched first would draw whatever the address named at that moment, if anything. Two readers of one bag could then draw two different builds. A reader that draws from the table draws exactly what was hidden.

**Why a field, and not a new kind of reference or a payload inside a placement.** Two other designs were possible, and both would break older readers:

- A ref of another shape, such as `["a", <address>, <relay>, {payload}]`, is a `refs` entry that §1.9 rule 11 rejects. Every reader written before this section would then refuse the whole parent, instead of drawing a placeholder.
- A payload inside a `parts` entry fails rule 12 in the same way.

A new field is ignored by those readers (§5). The `a` ref stays an ordinary ref. A reader that fetches it and finds nothing draws a placeholder, and a placeholder is the one failure this section allows.

**Why one table at the root, and not a table on each object.** One table carries an object once, even when the object is placed in many places and at several depths. One lookup in that table answers for every depth. A reader therefore never has to decide which of two copies of one address to draw inside one build. Only an object fetched as its own event brings a table of its own. The reason for that exception is that its table travelled in a different event, signed or sealed by that event's own author.

**A copy, not a link.** An object in the table is a copy of the object as its author had it when the parent was written. It does not follow later edits, as an `a` ref to a published object does (see `refs`, above). A finder draws what was written, until the parent's author writes the parent again. (Non-normative: the address of a carried object need not name any event. A client MAY key a copy under a `d` of its own, such as random hex. A copy that has since been changed is then never mistaken for the object it was copied from, either by a reader that fetches the address or by the tools of the author who made the copy.)

**Sealed parts.** A placed object MAY be a hidden object (§3.4) of its own. Such an object is called a **sealed part**. A sealed part is how a build too large for one event, or for one signature, is hidden in pieces. Each piece is a hidden object, and a small parent places the pieces. For example, a relay holds each event to a size it chooses, and a remote signer (NIP-46) carries each request in one event of its relay's. A parent whose pieces are in its objects table is one event, signed whole, in one request. A parent whose pieces are sealed parts is signed alone, and so is each piece.

- **The event.** A sealed part is a `kind 33331` hidden object exactly as §3.4 defines it. Its payload is encrypted with the key of the bag that holds the root. For an item in an ordinary bag that key is the bag's region key (`CYBERSPACE_V2.md` §7.2). For an item in a room bag it is the room key (DECK-0004 §3.7.2). It carries nothing that says where it is, and no `a` or `e` tag naming what it places (§3.4). A writer SHOULD give it a `d` of fresh random hex, which says nothing about the build or the piece.
- **Its signer.** A sealed part is signed by the pubkey that counts for the root's table (**Keys are under the author's own pubkey**, above). In most cases that is the root's author. A sealed part names an event of that pubkey, and of no one else.
- **The placement.** The parent places a sealed part by an ordinary `a` ref, `["a", "33331:<pubkey hex>:<d>"]`, with or without a relay hint, and an ordinary placement. The root's table does not hold that address, because a table entry is never fetched. A sealed part MAY itself place sealed parts. Its placements are written the same way.
- **Where it applies.** The root is an item in a bag (§3.2), or a hidden object that a bag references (§3.4). A reader that opened that bag holds its key. A public object (§3.1) and an avatar (§3.3) have no bag key, so a hidden object that either places is missing. A look (DECK-0004 §3.6) uses only the sealed look that section defines.

**Reading a sealed part.** A reader resolving a placement by an `a` ref under the pubkey that counts for the root fetches the event that the ref names, as it fetches any placed object. Then:

1. When the event is signed by that pubkey, carries the `d` that the address names, and carries an `encrypted` tag that opens with the key of the bag the reader read the root from, the reader reads the decrypted payload as the placed object. It checks the payload under §1.9, as it checks any placed object. The key is the one the reader already used to open the bag. A reader MUST NOT ask anyone for it (`cyberspace:region`, §3.4). The sealed part's own placements by `a` refs under the same pubkey open with the same key, at any depth within the bound of four.
2. When the event cannot be fetched, does not open with that key, or opens to a payload that fails §1.9, the placement is missing, and it is drawn as a placeholder (**A missing part is a placeholder, never a rejection**, above). A reader MUST NOT draw the hidden object's public preview as the object.
3. When the event is a public object, one with no `encrypted` tag, it is an ordinary placed object, and the reader draws it as one.

A reader MUST NOT try the bag's key on a hidden object under any other pubkey. Such a placement is missing. The reason is that the bag's key opens what the bag's author sealed, and an object under another pubkey is not the author's to seal.

**Moving and removing sealed parts.** A sealed part is tied to the key of the bag that holds its root (§3.4, "One key opens the place and everything referenced from it"). A writer that moves the root into a bag with another key MUST seal each sealed part again under the new key. It MAY do this under the same address, which replaces the event, or under a new address that the rewritten parent names. A writer that removes the root, or no longer names a sealed part, SHOULD retract that sealed part (NIP-09) once no bag of the writer's names the parent that named it. A copy of the root that a finder takes and hides elsewhere keeps its refs, and in its new bag its sealed parts do not open, so they are drawn as placeholders. A finder who wants the copy whole carries the pieces in the copy's objects table instead.

**Older readers and sealed parts.** A reader that predates sealed parts fetches the event as a placed object. It finds only the preview in the content, which fails §1.9, so it draws a placeholder where the piece would stand. It never rejects the parent.

**Why sealed parts.** An objects table is part of its parent's event, so a build is held to what one event carries and what one signature carries. A sealed part counts toward the size of its own event, not toward the size of its parent's event or of the bag. Sealed parts keep the privacy that a table keeps: each is encrypted with the bag's key, so exactly the readers who can read the bag can draw the build, and nobody else can. Two costs remain. A writer publishes one event for each piece and each placement of the build, and the number and timing of those events tie them to the bag. A reader asks relays for each piece's address, as it does for any hidden object a bag references (§3.2). (Non-normative: ONOSENDAI seals as a sealed part every object a hidden shard places from its author's own workshop, under a `d` of 32 random hex digits, and holds each piece to the size it holds any hidden object to, 240,000 bytes as signed. That is a piece of about 179,000 bytes of payload. A build too large to hide whole is split into pieces under that size, and a parent that places them.)

**What this buys, in bytes.** An `a` reference is about 110 bytes and an `e` reference about 78; a placement is 28 at most. Twelve palm trees as twelve inline copies cost 396 vertices; as one tree and twelve placements they cost 33 vertices and about 450 bytes. The 129-square floor that motivated this cost 516 vertices pasted and 291 welded; as one tile and 129 placements it is about 3.7 KB and 4 vertices of its own, and the tile's author can repaint every floor built from it in one edit.

**Placed objects and groups (non-normative).** A modeling tool wants to select, move and edit a set of vertices as one thing, and every such tool grows a grouping mechanism. This format has two. A piece that is shared, or that keeps settings of its own, is an object, placed. A piece that lives in the object's own geometry, pasted in and welded to its neighbors or stamped block by block, is a group (§1.19): a name for a set of the object's own vertices, faces and placements, which an editor offers its author to pick, and which changes nothing that is drawn. Until 2026-11-30 this paragraph said that the format had no grouping mechanism on purpose, and that a group is an object, placed. Groups were added to the format because an editor's own groups were lost whenever an object left the device it was made on: a level built from pieces pasted into one object reached a relay, a clipboard or another client as one undivided list of vertices, and its author, or anyone who remixed it, had to pick each piece out again a point at a time. For a placed object, a client is expected to show an object's parts as things a person can pick (a tray of what is on the bench), isolate one, and edit it. A part that belongs to the person editing is edited in place, and because it is addressable every parent that places it follows; a part that belongs to someone else is cloned under the editor's own key and the placement repointed, which is what "editing someone else's tile" honestly is. A part carried in the parent's `objects` table (above) is the parent's own copy. Editing it changes that parent and no other. It also changes every placement of that part in the parent together, because all of those placements name the same entry. How a client shows and edits placed objects is not protocol, and need not be.

**Versioning.** `refs`, `parts` and `objects` are fields whose absence has a meaning, so adding them does not bump `v` (§5). A reader older than all three ignores them and draws the parent alone. A reader that places objects but predates `objects` fetches each carried address. It draws a placeholder where the carried object has no event of its own, and the published version where it has one.

### 1.11 Opacity

`opacity` says how solid an object is drawn. It is a whole number of percent from `0` to `100`, and absent means `100`: fully opaque, which is how every object was drawn before this field existed and how every object without it is drawn still.

| `opacity` | Drawn at |
|---|---|
| absent | `100`, fully opaque |
| `1` to `100` | that percent |
| `0` | nothing of the object's own: no faces, no edges, no points. Its glow, if it has one and is in `points` mode, still shows (§1.16) |
| anything else: above `100`, negative, fractional, a string, a boolean, an array, an object, null | `100`, fully opaque, exactly as if it were absent |

**It applies to everything the object draws, except its glow.** The faces of `solid`, the edges of `lines`, the points of `points`, and the vertices a client draws as points in every mode (§1.5) all take the one opacity. A glow (§1.16) does not: it is drawn at its own glow strength whatever the object's opacity is, so that an object can cast a light or a fog without drawing a point. There is no opacity per vertex, per face or per palette entry, and the end of this section says why.

**It is repaired, never a reason to reject.** A reader MUST draw an object whose `opacity` is malformed as fully opaque, and MUST NOT reject the payload for it (§1.9 rule 14). Opacity is a matter of how an object looks, never of what shape it is, and an object drawn opaque is still that object, drawn the way every reader that predates this field draws it anyway. A strict rule would make a reader that knows the field draw less than one that does not: the older reader ignores the field and draws the object, while a strict newer reader would draw nothing. For this field, knowing more must never mean drawing less, so a malformed value means the default, and the default is the value every reader already uses. That is what sets `opacity` apart from fields such as `facecolors` and `spin`, whose malformed values are rejections (§1.9 rules 8c and 10). Those were strict from the day they were added, and a guess at what a broken one meant could draw the object wrongly. `opacity`'s default is exactly the opaque drawing every existing reader already makes, and the field was ruled forgiving from the day it was added. This is the same stance `extent` takes (§1.8), and for the same reason. A publisher MUST NOT write a malformed value; the repair exists for readers.

**Zero, and why there is no floor.** An object at `0` draws nothing of its own. It is there for its glow (§1.16): a mist that is all fog and no specks, the light from a lamp whose bulb is out of sight, a warm haze over a field. Until 2026-11-15 the range was `1` to `100` with a floor of `10`, because an object drawn at one percent is invisible in practice, and an invisible object in a shared space can be a trap: something a camera can be put inside, a selection can land on by accident, or a person can be watched from, with nothing on the screen to say it is there. The floor was taken away so that a glow can be cast without a point, and the trap is answered in other ways instead:

- An object at `0` is still an object. A reader that lists, selects or edits objects SHOULD show such an object to the object's author in a way the author can find and select, for example as an outline in an editor, and a reader MAY do the same for any viewer who asks.
- It encloses nothing and hides nothing (§6): something behind it is drawn as if it were not there.
- Its faces still stop a walker if its `constrain` says so, and a client hints where a walker meets one (§1.12).

A value from `1` to `9` is drawn as written, as faint as the author asked. Values from `1` to `9` written before 2026-11-15, which readers then drew at `10`, are drawn fainter now, and closer to what their authors asked for.

**Canonical form.** A publisher MUST omit `opacity` when it is `100`, as it omits `extent` when it is `8` (§1.2), so an opaque object is written exactly as it was before this field existed and there is still one way to write it. `0` is written as `0`.

**A reader that cannot draw translucency MAY draw any object from `1` to `99` opaque.** That is always a correct drawing of the object, and it is what every reader written before this section does, because a reader ignores a field it does not recognize (§5). An object at `0` is different: a reader that knows the field SHOULD draw nothing of it, which needs no translucency, only that the object be left out. A reader written before this section draws it opaque and shows its geometry, which its author chose not to show; that is the price of a field old readers cannot see. §4 says how a reader that can draw translucency should, and §6 says what translucency does not do: it does not hide anything.

**Placed objects and avatars.** A placed object keeps its own opacity, and its parent's does not reach it (§1.10). A parent at `40` placing a tile drawn opaque draws the tile opaque; an author who wants the tile faint places a faint tile. This is the rule `mode` and `palette` already follow, and it means every object on the screen is drawn at an opacity its own author chose, never at the product of a chain of other people's choices. An avatar ignores `opacity` altogether (§3.3).

**Why it exists.** Water, glass, ice, haze, the ghost of a thing that was there. Until now an object could only be solid, a set of points, or a set of lines. A flooded room built from SNO could have opaque water, which hides the floor of the pool and everything on it, or a lattice of lines in `lines` mode, which shows the floor but reads as a grid laid over water rather than as water. Neither is what the author meant.

**Why one number for the whole object, and not alpha in the colors.** Three other places were considered, and each fails.

1. **A fourth channel in each palette entry**, `[r, g, b, a]`. Every reader written to this document rejects a palette entry that is not three integers (§1.9 rule 8a), so the first object to carry one would be refused by every reader in the world, including readers outside Cyberspace that have never heard of this change. A field the older readers ignore is the only way to add something they can live with, and that is what this is.
2. **`#rrggbbaa` in a palette event's `c` tags** (§1.3b). A reader that finds a value that is not a well-formed `#rrggbb` treats the event as not a palette, so every object naming it would fall back to the built-in colors: wrong colors, silently, which is the worst failure §1.3b allows.
3. **Alpha per vertex or per face**, as a parallel array in the manner of `facecolors`. It works on the wire, but it asks every reader that draws it to sort the triangles of one object against each other every frame: two translucent triangles blend correctly only when drawn back to front, and which is in front changes as the viewer moves. Opacity per object needs only the ordering a renderer already does for whole objects (§4). And the case the field exists for, a sheet of water or a pane of glass, is one object at one opacity. Where an author wants two opacities in one build, they make two objects and place them (§1.10), which is already how one build combines two modes.

**Written as a JSON integer.** A publisher MUST write `opacity` as a JSON integer: digits only, with no fraction and no exponent, so `50` and never `50.0` or `5e1`. A reader whose JSON parser cannot tell `50.0` from `50` (many cannot) MAY read such a value as `50`; a reader whose parser can tell them apart repairs it to `100` like any other malformed value. The two then draw the object differently, but only in how see-through it is and, for an object whose `constrain` is `"opaque"` (§1.12), in whether it holds a walker: no reader rejects it, and nothing about its shape changes.

**Why a percent.** Every number a publisher writes is an integer (§1.2), and this one is read by eye in a payload: `"opacity": 40` says what it means, where a byte `102` or a fraction `0.4` would not, and the fraction would be the only float a publisher writes. One percent is a finer step than anyone can tell apart in a blended surface.

**What it costs.** Thirteen bytes for a two-digit value, `,"opacity":40`, and nothing for an opaque object, which omits it. Appendix A carries an example.

**Versioning.** `opacity` is a field whose absence has a meaning, so its addition does not bump `v` (§5). An older reader ignores it and draws the object opaque. Widening the range to `0` and taking away the floor on 2026-11-15 did not bump `v` either. `0` was a value a publisher MUST NOT write, so no object written to this section said `0` and meant something else by it. The values `1` to `9` always recorded what their author asked for and were never other spellings of `10`, so what changed is only how faint they are drawn, toward what was asked. A reader written before that date draws an object at `0` opaque, which is the fallback this section already allows. One difference reaches walking: such a reader repairs `0` to `100`, so an object at `0` set to `"opaque"` holds its walker there, as a wall it can see, where a newer reader lets the walker through. Every reader that reads opacity as this section now does holds a walker at the same objects (§1.12), and an older reader's drawing stays a correct one, which is what §5 asks of a field added or widened without a bump. Naming `"off"` (§1.12) was done the same way.

(Non-normative: `decks/sno-reference.py` implements the table above as `drawn_opacity`, and its self-test carries a repair case for each kind of value in it; there is no rejection case, because nothing in this section rejects. A reader that edits objects should keep fields it does not recognize when it writes an object back, or the first person to open a translucent object in an older editor and publish it again would make it opaque for everyone after them.)

### 1.12 Constraint

`constrain` says whether an object's faces stop a walker. It is one of three words. Two of them, `"all"` and `"opaque"`, name faces that stop a walker; the third, `"off"`, says that the author chose to have none. Absent means none to a reader as well: the object stops nothing, which is how every object behaved before this field existed and how every object without it is read still. What absent means to an authoring tool is different, and is set out under **Absent and `"off"`** below.

| `constrain` | Which of the object's faces stop a walker |
|---|---|
| absent | none |
| `"off"` | none: the author chose no constraint |
| `"all"` | every face, in every mode, at every opacity, `0` included (below) |
| `"opaque"` | every face while the object is opaque, which is `mode` `solid` with an opacity of `100` (§1.11); none while it can be seen through |
| anything else: `"none"`, `"OFF"`, `"ALL"`, `"Opaque"`, a number, a boolean, an array, an object, null | none, exactly as if it were absent |

**What a walker is.** Some clients move a viewer through a scene a step at a time, the way a person walks: ONOSENDAI's WALK is one, where every press moves the viewer's avatar one step along one axis. A client that walks its viewer SHOULD refuse a step whose straight path would cross a face that stops a walker, or shorten the step so that it ends before the face. A client that never walks a viewer ignores the field. Movement that is not walking is never constrained: a jump to a coordinate, a planned route, or a camera that looks around without moving the avatar, other than the first-person camera of §1.17, all go where they go, which is also what lets a walker that finds itself shut in get out (§6).

**A courtesy, not a rule of the space.** In Cyberspace a move is proved and signed by the one who makes it (`CYBERSPACE_V2.md` §4, §8), and nothing in a chain records what objects stood in the way. A step through a constrained object is a valid step. A reader MUST NOT reject, hide or mark another avatar's movement for passing through one, on the strength of this field alone, and MUST NOT apply the field to anyone's movement but its own viewer's. The field asks a client to hold its own walker the way a wall would; it cannot hold anyone whose client does not, and this document does not try. Walls that hold everyone need every mover to be checked by someone other than the mover, and that is outside this format.

**What crossing means.**

- A walker is a point at the center of its gibson; the avatar's own shape and size are not considered. Where a client draws the avatar is set out in §3.3 (**An avatar stands on the ground**): its origin on the surface under that point, which changes nothing here. An object hidden at a coordinate is drawn with its origin where its `origin` field says (§1.21). Without the field, which is how every object was published before the field existed, its origin is drawn at the center of that coordinate's gibson, in the same way as a walker, so a walker's offset from the object's origin is a whole number of gibsons. With `"origin": "corner"`, its origin is drawn at the low corner of that gibson in Cyberspace's axes, so a walker's offset from the object's origin is a whole number of gibsons and one half, on each axis. An object hidden without a coordinate is drawn at a gibson the reader chooses, and the same holds there.
- In Cyberspace, only objects in the walker's own plane are tested (`CYBERSPACE_V2.md` §2.4): dataspace and ideaspace are not in each other's way.
- A face the step's segment lies in, in the face's own plane, is never crossed, whatever the rules below say: a walker moves along a wall or a floor freely, and a step along a floor that ends on the floor is not held by it.
- Otherwise, a step crosses a face when the straight segment from where the step starts to where it would end meets the triangle. Edges and corners count, so two triangles that share an edge leave no seam to slip through, and a walker cannot squeeze past a wall along its rim.
- A face the walker already stands on, at the very start of the segment, does not hold it, so a walker can always step off a surface it is touching. A step that would end exactly on a face does cross it: a walker never lands on a wall.
- The faces are tested where the object is drawn: after `up` and `spin` (§1.7), through every placement (§1.10), and, where a reader draws only the part of a hidden object inside its region cut (below), only that part, so that a walker is held only where the object is drawn. For an object that moves (§1.14), that is where it is drawn at the moment of the step.

**The region cut.** Where a reader draws only part of a hidden object, it draws the part inside the object's region cut, which its `origin` field chooses (§1.21). For an object without `"origin": "corner"`, the region cut is the region of its bag (`CYBERSPACE_V2.md` §7) grown by half a gibson on every side: on each axis, for a region of height `H` with base `b`, the cut runs from `b - 1/2` to `b + 2^H + 1/2`, in gibsons, where gibson `n` runs from `n` to `n + 1` and its center is `n + 1/2`. For an object whose `origin` is `"corner"`, the region cut is the region itself, cut at its walls: from `b` to `b + 2^H`. A point on the cut is inside it, so geometry that touches the cut is drawn. A reader that cuts MUST cut there. A reader that holds walkers cuts the faces of an object without `"corner"` a little inside the region cut, by no more than 1/64 of a gibson, so that a walker at the center of the first gibson of the next region is not held by a face that only touches it there. It cuts the faces of a `"corner"` object at the walls themselves, with no such allowance: every walker is a point half a gibson from every wall, so no face cut at a wall touches a walker in the next region, and an allowance would cut away a face that lies in the wall itself, which a walker crossing the wall must meet. A walker is still held only where the object is drawn.

**Why half a gibson (non-normative).** An object without `"origin": "corner"` (§1.21) is drawn from the center of its gibson, so a shape built on whole units, such as a tile or a room, ends half a gibson from a wall and never on one. Cut at the walls themselves, two such shapes from neighbouring regions could never meet. One is cut at the wall and the other stops half a gibson short of it, which leaves an empty strip half a gibson wide along every wall a build crosses. The region cut lies on the planes such shapes end on, on both sides of a wall. They therefore meet with no strip whichever region holds the shape that crosses, and every gibson center in the region stays a whole gibson inside its cut. Neighbouring cuts overlap by one gibson. Two shapes that both reach that far into it overlap there, as any two overlapping objects do. (Ruled 2026-11-16, after a bridge hidden at height 12 stood half a gibson off a meadow in the next region.)

**Why the walls, for a `"corner"` object (non-normative).** An object drawn from the low corner of its gibson has a shape built on whole units ending on whole gibsons, where every wall is. Cut at the walls, two such shapes from neighbouring regions meet at the wall whichever region holds the one that crosses, no two regions' cuts overlap, and no face cut at a wall can touch a walker, so neither the half gibson nor the walkers' allowance is needed. A `"corner"` shape that ends short of its wall ends there. A `"corner"` shape beside a shape drawn from the center, across a wall, is half a gibson short of it or half a gibson over it, as a shape drawn from the center always was beside a block; an author who wants the two to meet hides both with the same `origin` (ruled 2026-11-30).

**An object nobody can see still holds a walker** (ruled 2026-11-15). An object that draws nothing of its own, because its opacity is `0` (§1.11) or because it is in `points` mode with a `pointsize` of `0` (§1.15), keeps its `constrain` exactly as the table gives it. Set to `"all"`, its faces stop a walker although nothing of it is drawn: an invisible wall, a floor of glass that cannot be seen, a fence around a garden that only its fog shows. This is a building tool and was ruled one on purpose. `"opaque"` never stops a walker at such an object, since an object at an opacity of `0`, or in `points` mode, is not opaque, and `"off"` and absent never stop one. A glow (§1.16) never stops a walker.

A walker that meets a wall it cannot see should not be left wondering what stopped it. A client that holds its walker at a face of an object that draws nothing of its own SHOULD show, briefly and faintly, where the walker met it, for example by flashing the outline of the face or of the object for a moment, and SHOULD NOT draw anything of the object otherwise. How the hint looks is the client's. Such an object still encloses nothing and hides nothing (§6): stopping a walker is all it does.

`mode` does not change which triangles exist. An object in `lines` or `points` mode still has its faces, and `"all"` makes them walls although the reader draws them as edges or dots. That is deliberate: `"all"` is the author saying the object is solid to a walker however it is drawn. Such an object shows its edges or its points (§1.5), unless its author made it draw nothing of its own (§1.11, §1.15), and then a client hints where a walker meets it (above). An author who wants a walker held only by what looks solid writes `"opaque"`. An object with no faces has nothing to cross, whatever it says.

**Exact where the lattice is exact.** Positions here are exact rationals (§1.2), and a walker's offset from an object is a whole number of gibsons, and one half on each axis for an object whose `origin` is `"corner"` (above). A reader SHOULD subtract the object's coordinate from the walker's in integers before anything becomes a float, adding the half for a `"corner"` object only after (it is a power of two of a model unit, so the sum is exact), and SHOULD first set aside, still in integers, every object whose bounds the step's segment misses, so that nothing far away is ever measured in floats. It SHOULD then test what remains in the object's own frame. For an object at a small `unit`, placed with quarter turns and steps of scale, every number in that test is a whole number of ticks or a power of two of modest size, and double precision decides it exactly, touching cases included. At a large `unit` a gibson is a tiny fraction of a tick, and a turn of any other whole degree, or a pose on the Earth (§1.7), brings in irrational values; there a reader decides a touching case with a small tolerance toward crossing, since a wall that leaks is a worse failure than one a hair thicker than drawn.

**It is repaired, never a reason to reject.** A reader MUST read a malformed `constrain` as absent and MUST NOT reject the payload for it (§1.9 rule 15). The field says how a client moves its own viewer, never what shape the object is, and reading a malformed value as absent is the one reading that agrees with every reader written before this section, which ignores the field. It was ruled forgiving from the day it was added, as `opacity` was (§1.11). A publisher MUST NOT write a malformed value. `"off"` is not malformed: it is the one word for nothing, and a publisher MUST NOT write any other word for nothing, such as `"none"` or `"false"`. An object set to `"opaque"` while it is see-through, or to `"all"` while it has no faces, keeps the field: it stops nothing now, and its setting still says what it does once it is opaque or has faces. The three words are lowercase and exact, as `mode`'s are.

**Absent and `"off"`.** A reader treats the two alike, and an authoring tool does not.

- **A reader** MUST read an absent `constrain`, and `"off"`, as stopping nothing. Every object keeps the meaning it was published with, and every reader written to this section before `"off"` was named on 2026-10-23 already reads `"off"` as nothing, because it was a malformed value then. Nothing a reader does changes.
- **An authoring tool**, for this section, is a client that writes an object's payload: one that makes an object, or opens one and writes its payload again, whether it signs the result or writes it unsigned, and whether as a public object (§3.1), an item in a bag, signed or unsigned (§3.2), a sealed object (§3.4) or a copy (§3.5). A modeling workshop is one; so is a builder that edits or moves a placed object, which writes that placement's payload again (an inline item as a new item, a sealed object encrypted again), an importer, a kit that publishes its pieces, and an agent or a script that publishes objects. Such a tool treats an absent field as not chosen. An authoring tool SHOULD write `"opaque"` for every object whose setting has not been chosen, and SHOULD show `"opaque"` as the object's setting before it writes the payload, so that what its user sees is what is published, and its user can choose otherwise. A tool with no screen, such as an agent's or a batch publisher's, meets this by reporting the setting it will write, or has written, wherever it reports what it publishes. This covers:
  - a new object;
  - an object published without the field, opened and written again, including one that is moved;
  - an object made from a payload without the field, such as a kit piece, an imported file, or a copy of another author's object placed inline (§3.5), whose new payload is the copier's to set;
  - an object that the tool writes into another object's `objects` table (§1.10). The payload in the table is one that the tool writes, so the default applies to it.
- **What is carried, not written.** The default never reaches a payload the tool does not write. An item, signed or unsigned, carried exactly as it was found, such as an item kept as it was hidden (§3.2), keeps its payload exactly as found, field or no field, so that its id keeps meaning what it meant. When a bag's author writes the bag again to add or remove an item, every item it keeps is carried as found, not written: the default reaches only the items that bag write makes new. The same holds for an object in an `objects` table (§1.10) that the tool writes back exactly as it found it, because nobody changed it. That object is carried, not written. An object placed by reference (§1.10) is drawn from its author's own event, and only that author can sign it again, so a tool that writes the reference writes nothing of the object's, and the default does not reach it.
- **A malformed value** is not a choice either. An authoring tool SHOULD treat it as not chosen, and so show and write `"opaque"` in its place.
- **A choice is one of the three words, and it is kept.** An authoring tool MUST write the word its user chose, MUST NOT write any value but `"all"`, `"opaque"` or `"off"` whatever its user typed, and MUST keep one of those three words exactly as it found it when its user has not changed the setting. It MUST NOT write `"off"` for an object whose setting nobody chose, since `"off"` is the record of that choice. A user who wants no constraint therefore gets `"off"`, never an absent field, because the next tool to open an absent field would write `"opaque"` in its place.
- **Avatars.** Every reader ignores the field in an avatar's payload (§3.3), so none of the bullets above applies there: a tool that writes an avatar need not write the field, MAY keep or drop one of the three words it finds, and drops any other value, since a publisher writes no malformed value anywhere.

**Objects published without the field.** Before `"off"` was named, absent was the one way to write "no constraint": the first version of this section told an author who wanted none to omit the field, and clients that supported the field while it was in use omitted it for none. An object published in that window without the field may therefore be a deliberate none, and nothing in it says which. A tool cannot tell the two apart, and that is why it shows `"opaque"` before it writes the payload rather than writing it unseen: whoever writes the object again sees the setting and decides.

**Why `"opaque"`.** A wall a walker can see through is a strange thing to be stopped by. An author building a flooded room wants the stone to hold a walker and the water in the pool to let one wade in, and wants a pane they later make translucent to open with the same edit. `"opaque"` is a wall exactly while the object looks like one. Whether an object can be seen through is read from the payload and never from how a particular reader draws it: an object with an opacity below `100`, or in `lines` or `points` mode, can be seen through for this test even in a reader that draws translucency opaque (§1.11), so every reader that reads opacity the same way (§1.11) holds a walker at the same objects. It is the same line §6 draws for enclosure, for the same reason.

**Why the default is `"opaque"`.** Most objects are built to be solid: walls, floors, furniture, a house. A walker held only by what looks solid meets the world the way it looks, and a see-through object, a pane, a pool of water, a wireframe, still lets it through, as the paragraph above sets out. So a new object holds a walker unless whoever writes it says otherwise. The default could not be made by changing what absent means to a reader: every object already published says nothing, and would grow walls overnight, in places that nobody chose. So the default lives in the authoring tools, where it applies only to what is written from now on, and only by someone who sees the setting and could choose otherwise; and `"off"` exists so that a choice of no walls survives being opened again. Walls by default also make it likelier that a walker is shut in, which is why a client that constrains its walker keeps it a way out (§6).

**Placed objects and avatars.** A placed object keeps its own `constrain`, and its parent's does not reach it (§1.10). A room set to `"all"` that places a pool of water set to `"off"` lets a walker into the water; a parent set to `"off"` that places walls set to `"all"` holds a walker at those walls; an object published without the field and placed in a room set to `"opaque"` stops nothing, because the room's setting does not reach it; and an object that is nothing but placements (§1.9 rule 13) has no faces of its own, so its own setting stops nothing. A placeholder drawn for a part that is missing (§1.10) stops nothing either: it stands for an object the reader does not have. This is the rule `mode` and `opacity` already follow, and it means every face that holds a walker holds it by its own author's choice. An avatar ignores `constrain` altogether (§3.3).

**Why it belongs to the object.** The author knows what an object is for: a wall, a floor, a curtain, a column, a cloud. A setting kept by each viewer would leave every visitor to a maze to find and switch on its walls one by one, and a setting kept by whoever places an object would have to travel beside the reference rather than in it. Someone who places another author's object by reference takes its setting with it, as they take its mode; someone who wants it otherwise places a copy (§3.5).

**One placement, one setting.** Where an object is placed decides whose setting a walker meets, and the format needs nothing more for that. An object hidden inline (§3.2) carries its own payload: the payload in the bag is that placement's own, so a client that changes one placement's setting writes it into that payload, and every other placement, and the object it was taken from, stays as it was. An object hidden as its own sealed event (§3.4) is tied to the region it stands in, and ONOSENDAI and cyberspace-mcp write a fresh one for every placement (§3.4), so in practice it too belongs to one placement; this is a convention, not a rule, and a publisher that references one sealed event from two placements in a region shares its setting between them, exactly as a reference to a public object does. Only a reference, to a public object or to one sealed event placed twice, shares its setting with another placement; an author who wants one placement to differ places a copy there instead.

**Why one setting for the whole object, and not one per face.** A doorway is an opening in a wall, not a face that lets walkers through, so a room needs no passable faces to have a way in. Where an author wants a passable surface inside a solid build, a curtain or a waterfall, they make it its own object and place it (§1.10), which is already how one build combines two modes or two opacities. A per-face list would also be at the mercy of every older editor: one that does not know the list keeps it as written while it adds, removes or reorders faces (the note that closes §1.11), and the list would then name the wrong faces.

**What it costs.** Eighteen bytes for `,"constrain":"all"` or `,"constrain":"off"`, twenty-one for `,"constrain":"opaque"`, and nothing for an object without the field, such as one published before authoring tools wrote the default. Since an authoring tool writes `"opaque"` by default, a new object costs twenty-one bytes more than it did before this section. Appendix A carries an example.

**Versioning.** `constrain` is a field whose absence has a meaning, so its addition does not bump `v` (§5). An older reader ignores it, and its walkers, if it has any, walk through. Naming `"off"` does not bump `v` either: a reader that predates it reads it as nothing, which is what it means.

(Non-normative: `decks/sno-reference.py` implements the table above as `walk_constraint` and `stops_walker`, and the authoring rule as `authored_constraint`, and its self-test carries a repair case for each kind of value in the table and an authoring case for each; there is no rejection case, because nothing in this section rejects. As with `opacity`, a reader that edits objects should keep fields it does not recognize when it writes an object back, or the first person to open a walled room in an older editor and publish it again would take its walls down for everyone after them.)

### 1.13 Bounce

`bounce` says how high a walker (§1.12) is thrown when it lands on one of the object's faces with gravity on. Some clients give their walker gravity: it falls when nothing is under it, lands on the first face that stops it, and jumps. ONOSENDAI's WALK with GRAVITY on is one. A bounce is a launch from such a landing, as off a trampoline or a bounce pad. A client whose walker has no gravity ignores the field.

**Up is the walker's.** Gravity has a direction, and this section's up, down, under and top are all measured along it: down is the way the walker falls, up is the opposite way, which is the way a launch throws it, and an object's top is whichever of its faces looks up, against the walker's gravity, whatever the object's own `+Y` (§2). Which way a walker's gravity points is the client's to choose, not the object's to say, and nothing in this section fixes it to the cyberspace `-Y` axis. A launch goes straight up from where the walker landed, along the walker's own up, and its height is counted in whole gibsons along that one direction. A `"reflect"` launch measures the fall along the same direction. An object whose top looks up under one walker's gravity may present a side to another walker whose gravity points elsewhere; each is thrown, or not, by the faces under it.

(Non-normative: ONOSENDAI points its walker's gravity along the cyberspace axis nearest the viewer's down on the screen, one of the six axis directions and never a diagonal, so that turning the view with its compass turns gravity with it, and JUMP and a launch always go up the screen. In the default view, and in any view turned only left or right, that is `-Y`. A turn of the view in mid-air holds from that moment: the walker falls from rest along the new down, starting at the gibson it has reached.)

| `bounce` | A walker landing on one of the object's faces is thrown |
|---|---|
| a JSON integer from `1` to `24` | that many gibsons up from where it landed |
| `"reflect"` | as many whole gibsons up as it fell, the top of its fall above where it landed, rounded down and at most `24` |
| absent, or anything else | not at all: it lands and stands |

**Only faces that hold a walker throw one.** A face can only be landed on if it stops a walker (§1.12), so an object whose own faces stop nothing (its `constrain` absent, `"off"`, or `"opaque"` while it is see-through) throws nobody, whatever its `bounce` says. An author who wants a trampoline sets both: `"constrain": "all"` (or `"opaque"` on an opaque object) and a `bounce`.

**A landing, not a touch.** A fixed `bounce` throws a walker that lands on the object's faces from a fall or a jump, and one that climbs onto a face from below by a client's step-up (a stair step), since that is a short landing too. A walker that walks level onto the object's top from a floor beside it, flush with it, is not thrown, unless the object is a springboard (below). `"reflect"` throws only what fell: a walker that walked or stepped on fell from nowhere, so it is thrown nowhere, springboard or not.

**`springboard`.** `"springboard": true` makes a fixed `bounce` throw a walker that arrives on the object's top in any way: a landing, a step up or down onto it, or a level walk from a floor beside it. It is for a pad set into a floor, which a walker should not have to jump onto. Touching counts: a walker that walks along the seam between a plain floor and a flush springboard is thrown. With `"reflect"` it adds nothing. Any value but `true`, the string `"true"` and `1` included, means no springboard.

**The walker's own say.** A client MAY let its walker add to a launch or absorb it, with a press just before the landing: ONOSENDAI adds its walker's own jump height for a press of JUMP in the last quarter second before the landing, and absorbs the bounce, landing and standing, for a press of DOWN in that window. Whatever a client adds, a launch is never more than `24` gibsons. The window, the controls and what they add are the client's, since they are how its walker feels, not what the object is; the object says only how high it throws.

**Why the cap is 24.** A launch is a rise, and in Cyberspace every gibson a walker rises is a move it proves (`CYBERSPACE_V2.md` §4). A walker thrown far would owe the work of a long move for one press, and one thrown out of the region it stands in could be thrown across a boundary whose work it cannot afford. Twenty-four gibsons is about three and a half meters at a gibson's 0.147 m, a big trampoline, and stays well inside the work a phone does for a step. A client whose walker cannot afford a rise stops it where it can, as it stops a jump (§1.12 sets out the same courtesy for walls).

**A courtesy, not a rule of the space.** As with `constrain` (§1.12), nothing in a chain records what threw a walker. A launch is a set of ordinary moves, proved and signed by the one who makes them. A reader MUST NOT reject, hide or mark another avatar's movement for rising without a bounce under it, and MUST NOT apply the field to anyone's movement but its own viewer's.

**It is repaired, never a reason to reject** (§1.9 rule 25). A malformed `bounce` or `springboard` is read as absent. A publisher MUST write `bounce` as a JSON integer (digits only: `12`, never `12.0` or `1.2e1`) or as the exact lowercase string `"reflect"`, and MUST write `springboard` only as `true`, omitting it otherwise. A reader whose JSON parser cannot tell `12.0` from `12` MAY read such a value as `12`.

**Placed objects and avatars.** A placed object keeps its own `bounce` and `springboard`, and its parent's do not reach it (§1.10): a floor that places a trampoline throws a walker only from the trampoline's faces. An object that is nothing but placements throws nobody by its own field, since it has no faces. An avatar ignores both fields (§3.3): a person is not a trampoline.

**What it costs.** Thirteen bytes for `,"bounce":12`, eighteen for `,"bounce":"reflect"`, and nineteen more for `,"springboard":true`. Nothing for an object without them.

**Versioning.** Both fields are optional and their absence has a meaning, so their addition does not bump `v` (§5). An older reader ignores them, and its walkers land and stand.

(Non-normative: `decks/sno-reference.py` implements the table as `bounce_of`, `springboard_of` and `launch_height`, and its self-test carries a repair case for each kind of value. ONOSENDAI's WALK has carried both fields as an experiment since 2026-11-10, and Maze Kit's AeroCarnival kit is built to them: bounce pads of 6, trampolines of 12, a rubber floor of `"reflect"`.)
### 1.14 Motion

`anim` makes an object move by itself, in a loop, forever: a platform that turns, a pendulum that swings, a lift that rises and comes back, a shuttle that travels between two islands. It is a list of motions. Absent means the object is still, which is how every object was drawn before this field existed, and how every reader that does not know the field draws it still.

```json
"anim": [["turn", "y", 1, 6, 0]]
```

That object turns about its own `Y` axis once every six seconds.

**Every reader draws roughly the same pose at the same moment.** A motion is a pure function of one number, the time `t` in Unix seconds as the reader's clock reads it. Two readers whose clocks agree draw a moving object in the same place, and two readers whose clocks differ by a fraction of a second draw it a fraction of a second apart. Nothing is published to make an object move, nothing is fetched for the motion itself, nothing is hashed, and the payload never changes: the motion is written once, and each reader's clock does the rest. A reader needs no network data to animate, so a reader that is offline still animates.

The field and the rules for reading and writing it hold for every motion. The motions themselves, their words and their integers, are kept together under **The motions**.

#### The field

`anim` is a list of at most four motions. Each motion is one JSON array: a word, and then integers and, for most words, an axis letter. **The motions** gives every word and its shape. Every motion carries three integers that say how fast it runs: `c` cycles every `b` seconds, starting at a phase offset of `φ` whole degrees. Its phase at the moment `t` is

`u = frac(c × t / b + φ / 360)`

where `t` is the time in Unix seconds, fractions included, and `frac` keeps the part in `[0, 1)`, so that `frac(-0.25)` is `0.75`. A negative `c` runs the cycle backward. `c` is a nonzero integer, `b` is an integer from `1` to `31,536,000` (a year of 365 days), `|c|` is at most `2 × b`, so that no motion runs faster than two cycles a second, and `φ` is an integer from `0` to `359`.

**Computing the phase (non-normative).** A reader that computes in double precision may compute `c × t / b` directly: `c / b` is at most `2`, so the result is below about `4 × 10⁹`, and the phase is good to about a millionth of a cycle. Because `c` is a whole number, `frac(c × t / b)` also equals `frac(c × (t mod b) / b)`, and reducing `t` modulo `b` first keeps the numbers smaller still. Single precision is not enough: at today's `t`, a 32-bit float steps in 128-second increments. A reader that animates on a graphics processor computes each phase in double precision first, or reduces `t` modulo `b` before the value reaches the processor.

**The frame.** A motion acts in the object's own model frame (§2), after the version 1 negation, and about the object's own origin. A turn is right-handed: a positive turn about `Y` takes `+Z` toward `+X`, about `X` takes `+Y` toward `+Z`, and about `Z` takes `+X` toward `+Y`, as a placement's turns do (§1.10). A distance is in ticks of the object's own lattice (§1.2), so it grows with the object's `unit` and with a placement's scale step exactly as the object's vertices do. A point moved by a motion is then carried into its parent, and into the world, exactly as a vertex is.

**The rest pose** is the object as written, with no motion applied. A moving object is one that a reader draws under at least one motion it applies, its own or that of an object above it that places it. An object whose own motions the reader ignores, and that no moving object places, is still. The rest pose is what a reader that does not know `anim` draws, and what every reader draws when its viewer has asked for reduced motion (below).

**Several motions compose in the order written, the first innermost.** A point is moved by the first motion, then the result by the second, and so on. Order has meaning, since a turn followed by a slide is a different motion from a slide followed by a turn, so the order written is the meaning and not a spelling.

**Parts.** Every object's `anim` moves that object, and everything it places, in its own frame, before its placement in its parent. For the root, it is applied before the root is posed in the world (§1.7). For a point `p` of an object placed two levels below the root:

`world(p) = Pose_root ∘ Anim_root ∘ Place_1 ∘ Anim_1 ∘ Place_2 ∘ Anim_2 (p)`

So a turning platform that places a turning sign carries the sign round while the sign turns about its own origin, and a still room that places a turning spinner shows the spinner turning where the room put it. A placed object keeps its own `anim` (§1.10). An author who wants one placement of a tile to move and another to stay still places a wrapper: an object with no geometry of its own that places the tile once and carries the `anim`. A wrapper counts as a level toward the depth bound of `4` (§1.10).

**Why a placed object keeps its motion, when it loses `up` and `spin` (non-normative).** `up` and `spin` say where an object stands in the world, which is the parent's call. `anim` says how the object moves relative to itself, which is its author's call, as `mode`, `opacity` and `constrain` are. A spinner that stopped spinning whenever someone placed it would be a broken kit piece. A ninth integer on each placement would have given every placement its own motion, but §1.9 rule 12 rejects a placement that is not eight integers, so every reader written before this section would have refused the whole parent instead of drawing it still. The wrapper gives per-placement motion with no new mechanism.

#### The motions

Each word below is one motion. In every shape, `axis` is one of the strings `"x"`, `"y"` or `"z"`, and `c`, `b` and `φ` are as set out under **The field**.

| Motion | Shape | What it does at phase `u` | Its own integers |
|---|---|---|---|
| `turn` | `["turn", axis, c, b, φ]` | turns about the axis by `360 × u` degrees | none |
| `swing` | `["swing", axis, reach, c, b, φ]` | turns about the axis by `reach × sin(2πu)` degrees | `reach`: `1` to `180` |
| `slide` | `["slide", axis, reach, c, b, φ]` | moves along the axis by `reach × sin(2πu)` ticks | `reach`: `1` to `491520` |
| `orbit` | `["orbit", axis, radius, c, b, φ]` | moves by an offset of `radius` ticks along the next axis in the order `x`, `y`, `z`, `x`, turned about the axis by `360 × u` degrees. The object travels a circle and does not turn | `radius`: `1` to `491520` |
| `lift` | `["lift", axis, travel, dwell, c, b, φ]` | moves along the axis by `travel × h(u)` ticks, with `h` in the table below: it rests, travels, rests at the far stop, and comes back | `travel`: `-491520` to `491520`, not `0`; `dwell`: `0` to `49` |
| `path` | `["path", c, b, φ, [x, y, z, w], ...]` | moves by a point that travels a closed loop of waypoints, in straight legs | 2 to 32 waypoints; `x`, `y`, `z`: `-491520` to `491520`; `w`: `1` to `1000` |

The bound of `491520` ticks is the 4,096-unit position bound of §1.8. (It was `7680`, the former 64-unit bound, until 2026-11-23; a reader that still knows only `7680` ignores a motion that moves further, and keeps the others, as rule 17 says.) An editor MAY offer familiar names as presets, such as a bob, a pendulum, a spinner or an elevator, but it writes one of the six words above. A path may also carry a `face` entry right after it, which is not a motion (**Facing a path**, below).

**`lift`.** With `d = dwell / 100` and `ease(x) = 3x² - 2x³`, a lift is at the share `h(u)` of its travel:

| `u` | `h(u)` |
|---|---|
| `0 ≤ u < d` | `0`: resting at its rest pose |
| `d ≤ u < 1/2` | `ease((u - d) / (1/2 - d))`: going |
| `1/2 ≤ u < 1/2 + d` | `1`: resting at the far stop |
| `1/2 + d ≤ u < 1` | `1 - ease((u - 1/2 - d) / (1/2 - d))`: coming back |

A lift arrives and leaves at zero speed, so a walker can step on and off at either stop. `dwell` is a share of the cycle rather than a number of seconds, so the rests grow and shrink with the cycle, and can never be longer than it.

**`path`.** Leg `i` runs from the waypoint before it to waypoint `i`, where the waypoint before the first is the last, and takes the share `w_i / Σw` of the cycle, at a steady speed along the leg. A waypoint written twice in a row is a rest. The offsets are from the rest pose, so a path whose last waypoint is `[0, 0, 0, w]` starts each cycle at the rest pose.

**Facing a path.** A path moves its object without turning it. An object with a front, such as a car, therefore travels sideways along every leg that its front does not already point along. An author who wants the object to face the way it goes writes a `face` entry immediately after the path:

```json
"anim": [["path", 1, 20, 0, [1920, 0, 0, 1], [1920, 0, -1920, 1], [0, 0, -1920, 1], [0, 0, 0, 1]], ["face", "path"]]
```

That object drives round a square of 16 units every twenty seconds, nose first, turning at each corner.

A `face` entry is not a motion. It has no rate of its own and moves nothing by itself: it changes how the path right before it moves the object. Its shape is `["face", mode]`, where `mode` is one of two names, the names §1.18 gives an avatar's ways of turning, and the object turns the way an avatar under that name does:

| `mode` | The object |
|---|---|
| `"path"` | turns so that its front points along the leg it is travelling, and tilts with that leg: going up a slope, its front points up the slope |
| `"upright"` | turns about its own `+Y` and about nothing else, to face the part of the leg that runs across `+Y`. A leg straight up or straight down keeps the heading it had. It never tilts |

**The front** is the object's `-Z` and **the top** is its `+Y`, in the frame of §2, as an avatar's are (§1.18). Unlike an avatar's upright, which is upright to each viewer, a path's upright is the object's own `+Y`: the turn is part of the motion, in the object's own frame, so every reader draws the same pose.

**Each leg's heading.** A leg's direction is the way the object travels along it: from the waypoint before it to its own waypoint when `c` is positive, and the other way when `c` is negative, so that an object on a path run backward still goes nose first. Under `"path"`, the leg's heading is the turn that takes `-Z` to the leg's direction `f` and keeps the top toward `+Y` as far as the leg allows: it takes `+X` to the unit vector along `f × +Y`, `+Y` to `(f × +Y) × f` made unit, and `-Z` to `f`. On a leg within about eight degrees of straight up or down, one whose unit direction has a `y` part greater than `0.99` in size, `+Z` takes the place of `+Y` in that rule, so the top turns toward `+Z`, as ONOSENDAI turns an avatar on such a move (§1.18). Under `"upright"`, the leg's heading is the turn about `+Y` alone by the angle `atan2(-x, -z)` of the leg's direction `(x, y, z)`, which takes `-Z` to the leg's direction with its `y` part taken out. A leg whose part across `+Y` is less than a thousandth of its length counts as straight up or down. A leg that has no heading, which is a rest under either mode or a leg straight up or down under `"upright"`, takes the heading of the nearest leg before it, in the order the object travels, round the loop, that has one. When no leg in the loop has a heading, the `face` entry does not turn the object.

**Corners.** Where two legs meet, the object turns from the first leg's heading to the second's over a window centred on the waypoint. The window reaches the same time `h` before the waypoint and after it, where `h` is the least of a quarter of a second, half the time of the leg before, and half the time of the leg after: `h = min(1/4 s, (leg before)/2, (leg after)/2)`. A corner between two legs of at least half a second each therefore turns over the half second around its waypoint, and a corner beside a short leg turns faster, on both sides alike, so that two corners never overlap. In the path's own terms, a leg `i` takes `w_i / Σw × b / |c|` seconds. Across the window, with `τ` going from `0` to `1`, the object is turned by the spherical blend of the two headings, the shorter way round, at `ease(τ)`, the `ease` of `lift`.

**A half turn turns left.** Where the two legs at a corner go in exactly opposite directions, as at both waypoints of a path of two waypoints, the two ways round are equally short, and a reader that left the choice to rounding could turn the object one way while another reader turned it the other. Such a corner instead turns the object to its left as it travels: about the top of the heading it arrives with, a positive turn (§1.10's right-handed sense) by `180 × ease(τ)` degrees, starting from that heading. With its top up, it turns counter-clockwise seen from above, and its front swings through its `-X`. Under `"upright"` the top is `+Y`; under `"path"` it is the top of the arriving leg's heading, which the opposite leg's heading shares. When the object runs backward, the heading it arrives with is the leg after the waypoint in the order written, so it still turns to its own left. Two legs are exactly opposite when their directions, in whole ticks, have a cross product of zero and a negative dot product; under `"upright"` the test uses only their parts across `+Y`, their `x` and `z`. Every product stays below `2^53`, so a reader decides it exactly, in integers or in double precision alike. Legs that are nearly but not exactly opposite turn the shorter way, as every other corner does. The loop's seam is a corner like any other, around `u = 0`, from the last leg's heading to the first's. Between corners the object holds its leg's heading. A path's turn is therefore a pure function of its phase, like every other pose in this section, and readers whose clocks agree turn it alike.

**Where the turn sits in the order.** The turn is about the object's own origin, and comes before the path's offset: the path with a `face` entry moves a point `p` to `Face(u)(p) + offset(u)`. That is a single motion in the order written, so a motion written before the path turns with the object, and a motion written after it moves the whole, as **Several motions compose in the order written** says. A turn written first, for example, spins a car's wheel about the car's own axle wherever the car is heading.

**Why a separate entry (non-normative).** A trailing element on the path, such as `["path", 1, 20, 0, ..., "upright"]`, would have been shorter. But rule 3 below ignores a path with any element its shape does not give, so every reader written before this paragraph would have held the whole path still. An unknown word is ignored on its own, so such a reader still applies the path, and the object travels unturned, exactly as it did before `face` existed. The entry also reads the way a motion reads, a word and then what it says, and it moves with its path when an editor reorders the list.

**Not here.** A one-shot motion, such as a door that swings open when someone arrives, is not a loop on a shared clock, and this field does not describe it. `turn` is not called `spin`, because `spin` is already the bearing of an object standing on the Earth (§1.7).

#### Reading and writing the field

**It is read, never a reason to reject** (§1.9 rule 17). A reader:

1. reads an `anim` that is not a JSON array, null included, as absent;
2. reads only the first four entries, and ignores any after them;
3. ignores an entry that is not a JSON array, whose first element is not one of the words under **The motions** or `face`, that does not have exactly the elements its word's shape gives (for `path`, from 2 to 32 waypoints of four integers each), whose axis is not exactly `"x"`, `"y"` or `"z"`, or any of whose integers is not a JSON integer in its range, including a `c` and `b` faster than two cycles a second;
4. reads a `face` entry that is exactly `["face", "path"]` or `["face", "upright"]`, two elements, onto the entry right before it when that entry is a `path` it applies, and ignores every other `face` entry: one written first, one after a motion that is not a path, one after an entry it ignores, one after another `face` entry, and one with any other mode, including a name of another case, an empty string, or a name this document does not define. A `face` entry counts as one of the four entries read;
5. applies every entry it did not ignore, in order;
6. MUST NOT reject the payload for anything in `anim`.

An ignored entry is held still, and the rest of the list still applies. This is the stance `constrain` (§1.12) takes: the field says how an object moves, never what shape it is, and an object drawn still is drawn the way every older reader draws it anyway.

**A publisher** MUST write every integer as a JSON integer (digits only: `6`, never `6.0` or `6e0`), MUST write every integer of a motion's shape with none omitted, MUST write `c` and `b` with no common factor greater than 1 (so `["turn", "y", 1, 3, 0]` and never `["turn", "y", 2, 6, 0]`), MUST write a positive `c` for a `swing` or a `slide`, since a negative `c` draws exactly what a positive `c` with the phase `(180 - φ) mod 360` draws, MUST write a path's leg weights with no common factor greater than 1, since weights of `2` and `2` are the same path as `1` and `1`, MUST NOT write more than four entries, counting each `face` entry as one, or an entry a reader would ignore, MUST write a `face` entry only immediately after a `path` and at most one there, and MUST omit `anim` when it has no motions (§1.2). A reader whose JSON parser cannot tell `6.0` from `6` MAY read such a value as `6`. Canonical form fixes how each motion's integers are written. It does not make two different waypoint lists one spelling when they trace the same loop, for example a rest split across two repeated waypoints; a publisher SHOULD write each rest as one waypoint repeated once, and SHOULD NOT split a leg in two along a straight line.

**Reduced motion.** A reader whose viewer has asked for reduced motion, in a way the reader can detect, MUST draw every object at its rest pose, and its walker meets each object there. That changes nothing anyone else sees.

**A rate above two cycles a second is ignored.** A faster loop is a strobe, not a platform, and flicker from about three a second upward is a hazard to a viewer with photosensitive epilepsy. Two a second leaves room below that line for a fan or a wheel that should look fast. The cap bounds how often a loop repeats, not how often what a viewer sees flickers: a turning object with many spokes, or a path whose waypoints jump back and forth, can flicker several times in one cycle. An authoring tool SHOULD warn its user about a motion that flickers more than three times a second, such as a turning object with several spokes at more than half a turn a second, a lift with a long dwell at two cycles a second, which jumps four times a second, or a path that jumps back and forth. Reduced motion (above) is the viewer's own backstop.

#### The reader's clock

**The moment `t`** is the time in Unix seconds, fractions included, as the reader reads it: its device clock, plus any correction below. A reader SHOULD correct the `t` it uses when its device clock is grossly wrong, by an offset it measures against a time source it trusts. It SHOULD apply the offset only when the offset, measured against the device clock, is more than 2 seconds, and once it applies one it SHOULD keep it up to date from later measurements, including dropping it when a later measurement falls to 2 seconds or less. Below that threshold the device's own clock is usually the better one: most sources a reader can reach report whole seconds, while a device synced to network time is usually good to a fraction of a second. A reader SHOULD time its frames from a steady clock that never steps, plus an offset to Unix time, and SHOULD treat a step in the device clock (a time sync, or its user setting the clock) as a correction, below. (Non-normative: ONOSENDAI measures the offset from the timestamps in its relay's responses, takes the median of a few samples, corrects each for half its round trip, and adds half a second to a timestamp given in whole seconds, since such a timestamp is cut down rather than rounded.)

**Roughly in sync, not exactly.** This format does not promise that two readers draw the same pose, only that readers whose clocks agree do. In the typical case, a phone's clock is within a fraction of a second of true time, and a clock corrected against a time source is good to about its round trip to that source plus the source's own resolution, so two viewers see a moving object within a fraction of a second of each other. In the worst case this section allows, each reader may be up to 2 seconds off without correcting, so two readers may draw an object up to about 4 seconds apart. How far apart that puts the object depends on its cycle: 4 seconds is a fifth of a 20-second lift's cycle, and a fifteenth of a minute-long shuttle's. That is enough for people to share a ride, and not enough to referee a race (below).

**Catching up without a jump.** When a reader corrects `t`, the true phase of each motion moves under its viewer. A reader SHOULD then ease each motion from where it is drawn to where it should be, by the shorter way round its cycle, rather than jump. With the error `e`, the true phase minus the phase drawn on the frame before the change, wrapped into `[-1/2, 1/2)` of a cycle, the reader draws the phase `u - e × (1 - (3τ² - 2τ³))`, where `τ` goes from `0` to `1` over `L = min(3, max(0.5, |e| × P))` seconds, and `P = b / |c|` is the cycle's length in seconds. No object then moves more than half a cycle extra, and no catch-up lasts longer than three seconds. While `L` is `|e| × P`, the object runs at most two and a half times its own speed, and for an error behind it, briefly backward at up to half its own speed. A cycle longer than six seconds, corrected by more than three seconds, catches up faster than that, since three seconds is the most the catch-up takes. On its first frame a reader has nothing to ease from, and draws the true pose at once.

**Why Unix time (non-normative).** Every reader already has a clock, and a motion timed by it needs no data from anywhere: no headers to fetch, nothing to wait for, and nothing to go stale offline. The agreement between two readers is set by how well their clocks agree, which would be just as true of any other shared clock that a reader must read through its own device. Speeds in seconds are also what a designer thinks in: a platform that turns once every six seconds says so in its payload. Bitcoin's block height remains the clock of seeds (DECK-0008), where every reader must grow exactly the same bloom and be able to prove it. A motion needs no proof.

#### What motion is, and is not

**Shared within clock error, and part of no hash.** The payload, and so the event's id, never changes as an object moves. The pose of an object at a moment is shared only as well as two readers' clocks agree.

**A courtesy, not a rule of the space.** Nothing in a chain records where a moving object stood. A reader MUST NOT reject, hide or mark another avatar's movement on the strength of where a moving object stood, and applies a moving face's push or carry to its own viewer's walker only. Play that needs every party to agree on where a moving object was belongs in a game with an arbiter (DECK-0002), not in this field.

**Walkers.** §1.12 tests an object's faces where the object is drawn. For a moving object, that is where it is drawn at the moment of the step. A client that constrains its walker SHOULD test a moving object's faces there. A moving face can reach a walker that stands still, so such a client SHOULD move its walker out of the way of a face that reaches it, and SHOULD let the face pass through the walker when there is nowhere to go, so that motion never shuts a walker in (§6). A client that does not test moving faces SHOULD let a moving object stop no walker, rather than hold its walker at faces where it does not draw them. (Non-normative: ONOSENDAI plans to carry a walker that stands on a moving face, publish nothing while it rides, as it publishes nothing while it falls, and publish the ride as the walker's own ordinary hops when it ends. The walker keeps no momentum when it leaves, and its facing does not turn with the platform.)

**Bounds and regions.** `extent` is not grown for motion: it describes the lattice the object was built on (§1.8). A reader that culls or tests collisions SHOULD compute, once per object, a box that holds the object through its whole motion: for a turn or a swing, the farthest point from the axis, all the way round; for a slide, an orbit or a lift, the reach added along the axes it moves; for a path, the box of its waypoints added to the object's own, and for a path with a `face` entry, the box of its waypoints added to the box that holds the object turned any way about its origin (for `"upright"`, turned any way about its `+Y`); and for several motions, each in turn, the first innermost. Where a reader draws only the part of a hidden object inside its region cut (§1.12), it cuts the object where it is at each moment, so a platform that swings out of its region vanishes at its region cut.

**Facing paths and walkers.** A path with a `face` entry turns the object, so for a client that tests or carries a walker it is a motion that turns, as `turn` and `swing` are. (Non-normative: ONOSENDAI stands no walker on a turning object, so a facing path stops no walker there, as a turn does.)

**Avatars.** An avatar ignores `anim` (§3.3).

**Blooms and items (non-normative).** DECK-0008 reads a SEEDO line that begins with `anim` as an unknown line today, so it changes no bloom. A later revision of DECK-0008 may let a DNA declare a whole-bloom motion, which a reader would apply outside the bloom's payload so that the bloom's hash stays what DECK-0008 says. An item that wears a model (DECK-0004 §2.5) may carry an `animate` tag as well: both apply, the model's `anim` inside and the item's local `animate` outside. DECK-0004's centre and box for `animate` are measured at the rest pose today; a later amendment there should start them from the box that holds the model through its whole motion, above.

**What it costs.** Twenty-eight bytes for `,"anim":[["turn","y",1,6,0]]`, and nothing for an object that is still.

**Versioning.** `anim` is a field whose absence has a meaning, so its addition does not bump `v` (§5). An older reader ignores it and draws the object still, at its rest pose.

#### Vectors

Each row moves one point, in ticks, by the motions given, at the Unix time `t` given, and shows where it is drawn, in ticks, rounded to six decimals. `T0` is `1795132800`, 2026-11-20 00:00:00 UTC, a whole number of days since the Unix epoch, so every cycle whose `b` divides 86,400 starts at `T0`. The shuttle is `["path", 1, 60, 0, [0, 0, 0, 2], [1920, 0, 0, 2], [1920, 0, 0, 1], [0, 0, 0, 2]]`, a minute out and back with a rest at each end. Its first leg runs from the last waypoint to the first, both at the rest pose, so it is a rest.

| `anim` | `t` | `u` | Point | Drawn at |
|---|---|---|---|---|
| `[["turn", "y", 1, 6, 0]]` | `T0 + 1.5` | `1/4` | `[120, 0, 0]` | `[0, 0, -120]` |
| `[["turn", "y", -1, 6, 0]]` | `T0 + 1.5` | `3/4` | `[120, 0, 0]` | `[0, 0, 120]` |
| `[["turn", "y", 2, 1, 0]]` | `T0 + 0.125` | `1/4` | `[120, 0, 0]` | `[0, 0, -120]` |
| `[["turn", "y", 1, 31536000, 0]]` | `T0` | `337/365` | `[120, 0, 0]` | `[106.328475, 0, 55.626033]` |
| `[["turn", "y", 7, 90, 30]]` | `1795171234.567` | `39469/90000` | `[120, 0, 0]` | `[-111.164515, 0, -45.19348]` |
| `[["swing", "x", 60, 1, 2, 0]]` | `T0 + 0.5` | `1/4` | `[0, 120, 0]` | `[0, 60, 103.923048]` |
| `[["slide", "y", 240, 1, 4, 90]]` | `T0 + 0.5` | `3/8` | `[0, 0, 0]` | `[0, 169.705627, 0]` |
| `[["orbit", "y", 480, 1, 8, 0]]` | `T0 + 2` | `1/4` | `[120, 0, 0]` | `[600, 0, 0]` |
| `[["orbit", "z", 480, 1, 8, 0]]` | `T0 + 1` | `1/8` | `[0, 0, 0]` | `[339.411255, 339.411255, 0]` |
| `[["lift", "y", 1440, 25, 1, 20, 0]]` | `T0 + 2` | `1/10` | `[0, 0, 0]` | `[0, 0, 0]` |
| `[["lift", "y", 1440, 25, 1, 20, 0]]` | `T0 + 7.5` | `3/8` | `[0, 0, 0]` | `[0, 720, 0]` |
| `[["lift", "y", 1440, 25, 1, 20, 0]]` | `T0 + 12` | `3/5` | `[0, 0, 0]` | `[0, 1440, 0]` |
| `[["lift", "y", 1440, 25, 1, 20, 0]]` | `T0 + 16` | `4/5` | `[0, 0, 0]` | `[0, 1290.24, 0]` |
| `[["lift", "y", -480, 0, 1, 8, 0]]` | `T0 + 1` | `1/8` | `[0, 0, 0]` | `[0, -75, 0]` |
| `[shuttle]` | `T0 + 6` | `1/10` | `[0, 0, 0]` | `[0, 0, 0]` |
| `[shuttle]` | `T0 + 30` | `1/2` | `[0, 0, 0]` | `[1440, 0, 0]` |
| `[shuttle]` | `T0 + 54` | `9/10` | `[0, 0, 0]` | `[672, 0, 0]` |
| `[["turn", "z", 1, 8, 0], ["slide", "x", 120, 1, 2, 0]]` | `T0 + 2.5` | `5/16`, `1/4` | `[120, 0, 0]` | `[74.077988, 110.865544, 0]` |
| `[["slide", "x", 120, 1, 2, 0], ["turn", "z", 1, 8, 0]]` | `T0 + 2.5` | `1/4`, `5/16` | `[120, 0, 0]` | `[-91.844024, 221.731088, 0]` |

The last two rows hold the same two motions in the two orders, and land in different places. The fourth row is a cycle a year long, and the fifth an odd moment with a phase offset.

**Facing a path.** The car is `["path", 1, 20, 0, [1920, 0, 0, 1], [1920, 0, -1920, 1], [0, 0, -1920, 1], [0, 0, 0, 1]]`, a square driven every twenty seconds: `+X`, then `-Z`, then `-X`, then `+Z`. The reversed car is the same with `c` of `-1`. The ramp is `["path", 1, 20, 0, [1920, 960, 0, 1], [0, 0, 0, 1]]`, up a slope along `+X` and back down. The climb is `["path", 1, 20, 0, [1920, 0, 0, 1], [1920, 1920, 0, 1], [1920, 1920, 1920, 1], [0, 0, 0, 1]]`: along `+X`, straight up, along `+Z`, and back down to the start. The short path is `["path", 1, 4, 0, [1200, 0, 0, 8], [1200, 0, -1200, 1], [0, 0, 0, 1]]`, whose second leg takes 0.4 seconds. There and back is `["path", 1, 60, 0, [600, 0, 0, 1], [0, 0, 0, 1]]`, a workshop's two-waypoint path, whose two corners are both half turns; back and there is the same with `c` of `-1`; slope and back is `["path", 1, 60, 0, [600, 300, 0, 1], [0, 0, 0, 1]]`. The point `[0, 0, -120]` is one unit in front of the object's origin, its nose.

| `anim` | `t` | `u` | Point | Drawn at |
|---|---|---|---|---|
| `[car, ["face", "path"]]` | `T0 + 2.5` | `1/8` | `[0, 0, -120]` | `[1080, 0, 0]` |
| `[car, ["face", "path"]]` | `T0 + 7.5` | `3/8` | `[0, 0, -120]` | `[1920, 0, -1080]` |
| `[car, ["face", "path"]]` | `T0 + 5` | `1/4` | `[0, 0, -120]` | `[2004.852814, 0, -84.852814]` |
| `[car]` | `T0 + 2.5` | `1/8` | `[0, 0, -120]` | `[960, 0, -120]` |
| `[reversed car, ["face", "path"]]` | `T0 + 2.5` | `7/8` | `[0, 0, -120]` | `[0, 0, -1080]` |
| `[ramp, ["face", "upright"]]` | `T0 + 5` | `1/4` | `[0, 0, -120]` | `[1080, 480, 0]` |
| `[ramp, ["face", "path"]]` | `T0 + 5` | `1/4` | `[0, 0, -120]` | `[1067.331263, 533.665631, 0]` |
| `[climb, ["face", "upright"]]` | `T0 + 7.5` | `3/8` | `[0, 0, -120]` | `[2040, 960, 0]` |
| `[climb, ["face", "path"]]` | `T0 + 7.5` | `3/8` | `[0, 120, 0]` | `[1920, 960, 120]` |
| `[short, ["face", "upright"]]` | `T0 + 3.125` | `25/32` | `[0, 0, -120]` | `[1283.998934, 0, -42.75773]` |
| `[there and back, ["face", "upright"]]` | `T0 + 30` | `1/2` | `[0, 0, -120]` | `[600, 0, -120]` |
| `[there and back, ["face", "upright"]]` | `T0` | `0` | `[0, 0, -120]` | `[0, 0, 120]` |
| `[there and back, ["face", "path"]]` | `T0 + 30` | `1/2` | `[0, 0, -120]` | `[600, 0, -120]` |
| `[back and there, ["face", "upright"]]` | `T0 + 30` | `1/2` | `[0, 0, -120]` | `[600, 0, -120]` |
| `[slope and back, ["face", "path"]]` | `T0 + 30` | `1/2` | `[0, 0, -120]` | `[600, 300, -120]` |

The third row is the first corner, half turned: the nose points between `+X` and `-Z`. The fourth is the car without `face`, nose still toward `-Z` on a leg along `+X`. On the climb's straight-up leg, `"upright"` keeps the heading of the leg before it, and `"path"` points its nose up and its top, `[0, 120, 0]` at rest, toward `+Z`. On the short path, at `u = 25/32` the object is 0.075 seconds before the corner that starts the short leg. That corner's window reaches 0.2 seconds each side, half the short leg, rather than a quarter of a second, so the object is 0.125 seconds into a 0.4-second window and has turned `20.874023` of the corner's 90 degrees. The last five rows are half turns at their middle: each nose points to the object's left of the way it arrived, `-Z` from `+X`, `+Z` from `-X`, the run backward included, and on the slope about the slope's own top.

(Non-normative: `decks/sno-reference.py` implements this section as `motions_of`, `motion_phase`, `path_facing` and `animated_point`. It computes every phase exactly, as fractions, and its self-test carries every row of the table, and a read case for each kind of malformed entry; there is no rejection case, because nothing in this section rejects. As with `opacity` and `constrain`, a reader that edits objects should keep fields it does not recognize when it writes an object back, or the first person to open a moving platform in an older editor and publish it again would stop it for everyone after them.)

### 1.15 Point size

`pointsize` says how wide each point of an object in `points` mode is drawn. It is a whole number of ticks of the object's own lattice (§1.2), from `0` to `491520`, the position bound of §1.8 in ticks, and it is a width: a point of `pointsize` `120` is one model unit across. Absent means the reader's own size, which is how every point was drawn before this field existed and how every point without it is drawn still.

```json
"pointsize": 48
```

That object's points are each 48 ticks across, two fifths of a model unit.

| `pointsize` | Drawn at |
|---|---|
| absent | the reader's own size |
| `1` to `491520` | that many ticks across |
| `0` | no points at all: the object draws its vertices as nothing, and only its glow (§1.16) shows |
| anything else: negative, above `491520`, fractional, a string, a boolean, an array, an object, null | the reader's own size, exactly as if it were absent |

**It is read only in `points` mode.** In `solid` and `lines` the field is kept and not drawn, and the points a client draws under the faces or the edges (§1.5) keep the client's own size, `0` included: a `pointsize` of `0` on a `solid` object does not take away the points §1.5 asks a client to draw under its faces. An object whose mode is changed back to `points` draws at its `pointsize` again.

**It scales with the object.** A tick grows with `unit` (§1.6) and with a placement's scale step (§1.10), exactly as a vertex's position does, so an object scaled up keeps the proportion between its points and the gaps between them. A point is drawn as a round dot facing the viewer, and it keeps its perspective: a near point is larger on the screen than a far one.

**`0` draws no points.** A `pointsize` of `0` is a valid value, not a malformed one. It is how an author makes an object whose vertices exist only to carry a glow (§1.16): a mist that is all fog and no specks, a light with no bulb. It is one of the two exceptions to §1.5's advice that every mode draw its vertices as points; the other is an opacity of `0` (§1.11). An object at `0` with no glow draws nothing at all in `points` mode, exactly as an object at an opacity of `0` draws nothing of its own (§1.11), and a reader treats it the same way: it is still an object, it still has its faces for `constrain` (§1.12), and a reader that lists, selects or edits objects SHOULD show it to the object's author, for example as an outline in an editor, so that it can be found again (§1.11).

**What a reader may do with the screen.** A reader SHOULD keep every point it draws visible however small its `pointsize` makes it on the screen, as §1.5 asks for every object, for example by drawing no point smaller than a pixel or two. A reader MAY limit how large a point is drawn on the screen, so that a point near the viewer does not cover the view. A graphics processor limits the size of a point it draws natively, and the limit can be small: some draw no point wider than 64 device pixels. A reader that needs a point larger than its device draws natively SHOULD draw it as a disc facing the viewer, of the same size, instead of drawing it smaller. None of these changes what the object is.

**It is read, never a reason to reject** (§1.9 rule 18). `pointsize` says how an object looks, never what shape it is, and a malformed value means the size every reader that predates this field already draws. For this field, as for `opacity`, knowing more must never mean drawing less. A publisher MUST write it as a JSON integer (digits only: `48`, never `48.0` or `4.8e1`), MUST NOT write a malformed value, and MUST omit it when its author has not chosen a size; the repair exists for readers. A reader whose JSON parser cannot tell `48.0` from `48` MAY read such a value as `48`.

**Placed objects and avatars.** A point of a placed object is as wide as that object's own `pointsize` says, at that object's own scale; its parent's does not reach it (§1.10), which is the rule `mode` and `opacity` already follow. An avatar ignores `pointsize` (§3.3).

**Why ticks, and not pixels.** Every distance an object carries is in ticks of its own lattice: its positions, a motion's reach, a placement's offset. A size in pixels would be the one number that meant something different on every screen, and an object scaled up by `unit` would keep pixel-sized points, so a forest of points made large would turn to dust.

**Why one number for the whole object.** A size for each point would cost bytes for every vertex, and would go wrong whenever an editor that does not know the field added or removed a point (the note that closes §1.11). An author who wants two sizes of point in one build makes two objects and places them (§1.10), which is already how one build combines two modes or two opacities.

**What it costs.** Fifteen bytes for `,"pointsize":48`, and nothing for an object that leaves it out.

**Versioning.** `pointsize` is a field whose absence has a meaning, so its addition does not bump `v` (§5). An older reader ignores it and draws its points at its own size.

(Non-normative: `decks/sno-reference.py` implements the table above as `drawn_pointsize`, and its self-test carries a read case for each kind of value in it; there is no rejection case, because nothing in this section rejects.)

### 1.16 Glow

`glow` gives each point of an object in `points` mode a light or a fog around it, in that point's own color: a field of grass in morning sun, a lamp, fireflies, a forest in mist, the smog over a ruin. It is one JSON array of exactly three elements, a word and two whole numbers:

```json
"glow": ["fog", 240, 35]
```

That object's points each carry a fog in their own color, strongest at the point, where it is drawn at a glow strength of 35 percent, and fading to nothing 240 ticks (two model units) from the point's center.

| Element | What it says |
|---|---|
| the word | `"light"` or `"fog"`, below |
| the radius | how far from each point's center the glow reaches before it fades to nothing, a whole number of ticks of the object's lattice (§1.2), from `1` to `491520`, the position bound of §1.8 in ticks |
| the glow strength | how strong the glow is at each point's center, a whole percent from `1` to `100` |

Absent means no glow, which is how every point was drawn before this field existed and how every point without it is drawn still.

**The two words.**

| Word | What it does to what is behind it |
|---|---|
| `light` | adds the point's color to it, as light does: a bright color brightens what it reaches, a dark color adds almost nothing, and nothing is ever darkened |
| `fog` | lays the point's color over it, as mist or smoke does: a dark color dims what it covers, a pale color veils it in white or gray, and any color can be a haze |

The words are lowercase and exact, as `mode`'s are.

**Why a word, and not the color's brightness.** Bright light and dark smog are the cases everyone pictures first, and a rule that read the style from the color would draw both. It would also draw pale mist, the commonest fog there is, as glare, a green smog as a neon glow, and an object painted in several colors as a mixture of lights and fogs. Two readers that measured brightness differently would draw the same object two ways, and changing the palette (§1.3a) would change the style. Six bytes buy the author's own choice. An editor MAY suggest the word from the color, and SHOULD let its user change it.

**The color is each point's own.** There is no color of the glow apart from the color of its point (§1.3), so painting a point paints its glow, and an object whose points differ in color has glows that differ in color.

**It is read only in `points` mode.** In `solid` and `lines` the field is kept and not drawn, and the points a client draws under the faces or the edges (§1.5) never glow. An object whose mode is changed back to `points` glows again. An author who wants a glowing lamp places a small object in `points` mode, with a glow, inside a lamp that is `solid` (§1.10).

**The glow strength is its own, and opacity does not reach it.** An object's `opacity` (§1.11) applies to everything the object draws except its glow. The glow is drawn at its own glow strength whatever the object's opacity is: an object at `40` with a glow strength of `50` glows at fifty percent at its points, and its points are drawn at forty. This is what lets an object cast a light or a fog without drawing a point: at an opacity of `0`, the object draws nothing of its own and its glow still shows, which is a mist with no specks in it, or the light of a lamp whose bulb is out of sight. A `pointsize` of `0` (§1.15) does the same for the points alone. The glow strength has no floor beyond its range: a faint glow is a faint glow, and §6 says why that traps nothing.

**With point size.** `pointsize` (§1.15) is the dot; the glow is the halo around it. The point is drawn on top of its own glow. A radius smaller than half the point's width is hidden behind the point, which is allowed and needs no rule.

**With motion.** A glow is drawn around its point wherever the point is drawn, so a motion (§1.14) carries it exactly as it carries the point. Nothing in this field moves the glow away from its point. A reader MAY give a glow a texture that drifts slowly inside it, and MUST draw that texture still for a viewer who has asked for reduced motion (§1.14).

**It scales with the object.** The radius is in ticks, so it grows with `unit` (§1.6) and with a placement's scale step (§1.10), as `pointsize` does and for the same reason.

**What a reader may do.** A reader SHOULD draw a glow strongest at the point and fading smoothly to nothing at the radius; the shape of the fade is the reader's. A glow behind an opaque face is not seen through it. Where a reader draws only the part of a hidden object inside its region cut (§1.12), it SHOULD cut the glow at the same cut, so a glow never leaks out of the region cut its object is confined to. A reader that culls objects by their bounds SHOULD widen an object's bounds by its glow's radius, at the object's scale, so that a glow does not vanish while the edge of its light is still on the screen. A reader MAY limit how many glows it draws, how large a glow is drawn on the screen and how much of the screen glows altogether, drawing the nearest first, and MAY let its viewer turn glows off. A reader that cannot draw a glow, or chooses not to, draws the points without it. That is always a correct drawing of the object, and it is what every reader written before this section does.

**It is read, never a reason to reject** (§1.9 rule 19). A reader reads a `glow` that is not a JSON array of exactly three elements, whose word is not exactly `"light"` or `"fog"`, or whose radius or glow strength is not a JSON integer in its range, null included, as absent, and draws no glow. So `"Light"`, `"smog"` and `"haze"` are malformed, and so is a glow strength of `0`. A reader MUST NOT reject the payload for it. For this field, as for `opacity`, knowing more must never mean drawing less, and no glow is what every older reader already draws. A publisher MUST write the radius and the glow strength as JSON integers, MUST NOT write a malformed value, and MUST omit `glow` when the object has none. A reader whose JSON parser cannot tell `240.0` from `240` MAY read such a value as `240`.

**It encloses nothing, hides nothing, and stops no walker.** A glow is not a face. It never stops a walker (§1.12), and it never counts toward enclosing anything (§6). A fog looks as if it hides what is behind it, and does not: a reader that draws no glow, or draws fewer glows than an object asks for, shows everything behind it. An application MUST NOT rely on a fog to keep anything out of sight.

**Placed objects and avatars.** A placed object keeps its own glow, and its parent's does not reach it (§1.10). An avatar ignores `glow` (§3.3).

**Why one glow for the whole object.** A radius or a glow strength for each point would cost bytes for every vertex, would go wrong whenever an editor that does not know the field added or removed a point (the note that closes §1.11), and would ask an author to select points before setting a glow. An object with two glows is two objects placed together (§1.10), which is already how one build combines two modes or two opacities.

**Why the word comes first.** It reads the way a motion reads (§1.14): what it is, then its numbers. `"glow": ["fog", 240, 35]` says what it means by eye. And a glow is one thing: three separate fields could be two thirds valid, where one array is either a glow or not, and not means no glow.

**A forest.** A tree drawn as points in a dark green, with specks a fifth of a unit across and a fog around each, in mist at its feet:

```json
"mode": "points", "pointsize": 24, "glow": ["fog", 360, 30]
```

and a few mushrooms placed among the trees (§1.10), drawn as points in a pale blue with a light and no specks, so that the fog has something to dim:

```json
"mode": "points", "pointsize": 0, "glow": ["light", 120, 80]
```

**What it costs.** Twenty-two bytes for `,"glow":["fog",240,35]`, and nothing for an object without a glow.

**Versioning.** `glow` is a field whose absence has a meaning, so its addition does not bump `v` (§5). An older reader ignores it and draws the points without a glow.

(Non-normative: `decks/sno-reference.py` implements the table above as `drawn_glow`, and its self-test carries a read case for each kind of value in it; there is no rejection case, because nothing in this section rejects. As with `opacity`, a reader that edits objects should keep fields it does not recognize when it writes an object back, or the first person to open a glowing forest in an older editor and publish it again would put its lights out for everyone after them.)

### 1.17 Eye

`eye` says where a viewer's eyes are on an avatar, when the viewer's client shows them the world in first person from inside it. It is one JSON array of three whole numbers, X, Y and Z, in ticks of the object's own lattice (§1.2), in the payload's own frame (§2), which is the frame its positions are written in. In a version 1 payload its Z is negated on read, as its positions' are (§2).

```json
"eye": [0, 159, 0]
```

That avatar's eyes are 159 ticks above its origin. That is a unit and a little over three tenths.

| `eye` | The viewer looks from |
|---|---|
| absent | the automatic eye, below |
| three JSON integers, each `-491520` to `491520` | that point |
| anything else: two or four elements, a fraction, `159.0`, a number out of range, a string, a boolean, an object, null | the automatic eye, exactly as if it were absent |

**It is read only for an avatar's own viewer.** A client that shows its viewer the world from inside the viewer's own avatar, as ONOSENDAI's WALK does, SHOULD put the camera at the avatar's eye. Nobody else's screen changes: other people draw the avatar where its chain says and turned as their own client turns it, and an eye is never drawn. A view that orbits a point, such as ONOSENDAI's HOP and VIEW, is the client's own and stays on its own point; the eye is used only in first person. An object that is not worn keeps the field and does not use it, so an object made into an avatar later still has its eye. An `eye` on an object an avatar places is not read (§1.10); only the worn payload's own is. An eye does not grow `extent` (§1.8).

**The automatic eye.** Let `bottom` and `top` be the lowest and highest of `vertices[i][1] × 120 + ticks[i][1]` over the avatar's own vertices (§1.2). The automatic eye is at Y `top - floor((top - bottom) / 8)`, one eighth of the avatar's height below its top. It is at `0` on X and on Z, so it is straight above or below the origin. A client that uses the automatic eye MUST compute it in integers, before any conversion to a float, so that every client puts it in the same place. An avatar with no vertices of its own has its automatic eye at its origin.

| Avatar | Lowest and highest Y, in ticks | Automatic eye |
|---|---|---|
| built from its origin up to two units | `0` and `240` | `[0, 210, 0]` |
| a ship built 0.8 to 1.4 units above its origin | `96` and `168` | `[0, 159, 0]` |
| centered on its origin, one unit each way | `-120` and `120` | `[0, 90, 0]` |
| ten ticks tall, from `0` | `0` and `10` | `[0, 9, 0]` |

Placed objects (§1.10) do not count toward it. A placement may turn by any whole degree, which puts its heights off the lattice, and one placed by reference may not have been fetched, so counting them would put the eye in different places for different readers. An author whose avatar is built from placements writes its eye.

(Non-normative: a person's eyes are near the top of the head, and the margin keeps the eye beneath the top face rather than on it, where it would see that face edge-on. X and Z stay on the origin's line, which the avatar turns about, so that an eye never swings round when its viewer turns.)

**The default avatar.** A client's default avatar (empty content, or content it does not draw, `CYBERSPACE_V2.md` §8.10) is the client's own shape, not a payload. A client SHOULD give it an eye by this same rule applied to the shape it draws, so that a viewer without an avatar of their own does not look out from inside the floor. ONOSENDAI draws a wireframe icosahedron one gibson across at true scale, and one step of its grid across at any zoom, with a vertex straight above and below its center. Its lowest vertex is its origin, the point that touches the ground (§3.3), so its top is that whole width above its origin, and its eye is `1 - 1/8` of that width above its origin: 0.875, which is 0.375 above the icosahedron's center. A client that draws a custom avatar as its default shape, for example when it is too small on the screen to draw, SHOULD use the default shape's eye while it does.

**The eye may be anywhere in reach.** A reader does not hold a written eye to the avatar's own shape. An author may put it behind the avatar and a little above, for a view of the avatar from behind (third person), or off to one side, for a cockpit on a wing. Its only bound is the 4,096-unit bound of a position (§1.8). A client that limits how far an avatar may reach, for example by shrinking an avatar that reaches further than it allows, shrinks the eye with it, and then brings the eye straight toward the origin until it too is within that limit, so that it keeps its direction from the origin.

**It never looks through a wall.** A client that looks from the eye and stops its walker at the faces of §1.12 MUST bring the camera nearer the walker's point, along the line from the walker's point to the eye, so that the camera does not look from the far side of a face that stops a walker, or from so near one that the client's own near plane cuts the face away. The faces are those §1.12 tests, where they are drawn. The camera then sits short of a low ceiling over a tall avatar, and short of a wall behind an avatar seen from behind. A face through the walker's own point that is near level against the walker's up, such as the floor it walks along (§1.12), does not hold a camera above it, and holds a camera below it at the walker's point. A steeper face through the walker's point, a wall the walker stands in the plane of, holds the camera at the walker's point whichever way the eye lies, since one side of it or the other is behind the wall. A client MUST NOT move the camera further from the walker than the eye. (Non-normative: a face that stops no walker, such as one of an object whose `constrain` is absent or `"off"`, does not hold the camera, because the walker could walk through it. In open air, with no face between them, a high eye sees further than the walker stands. A maze that does not want to be seen from above has a ceiling.)

**It turns with the avatar.** The eye is in the avatar's own frame, so a client that turns the avatar turns the eye with it. A client that turns its viewer's avatar to face the way the viewer looks SHOULD turn the avatar about its viewer's up only (§1.18), put the eye at the turned point, and turn the camera about the eye when the viewer looks up or down, so that looking down does not tip the avatar or swing the eye about the origin. An avatar's front is its `-Z` in the frame of §2 (§1.18), so a client turns its `-Z` toward the way its viewer looks, and an eye with a positive Z is behind the avatar.

**It scales with the avatar.** A tick grows with `unit` (§1.6), and a client that draws an avatar smaller or larger than true scale draws its eye at the same scale, as it draws its vertices.

**It moves nobody.** The eye is where the camera is, never where the walker is. A walker stays a point at the center of its gibson (§1.12), and every wall, floor and step is tested from that point. An eye placed high on a tall avatar sees over a wall the walker cannot cross, and the walker stays on its own side of it.

**It is read, never a reason to reject** (§1.9 rule 20). A reader reads an `eye` that is not a JSON array of exactly three JSON integers, each in `-491520..491520`, as absent, and uses the automatic eye. A reader MUST NOT reject the payload for it. A publisher MUST write it as three JSON integers (digits only, with a minus sign where negative: `-12`, never `-12.0`, `1.59e2` or `-0`), MUST NOT write a malformed value, and MUST omit it when its author has not chosen an eye. An editor SHOULD show the automatic eye in that case and write nothing, so that the automatic eye follows the shape as it is edited. `[0, 0, 0]` is a choice, not a spelling of absent: it keeps the eye at the origin, where readers written before this section put it. A reader whose JSON parser cannot tell `159.0` from `159` MAY read such a value as `159`.

**Why ticks.** Every distance an object carries is in ticks of its own lattice: its positions, a placement's offset, a point's size, a glow's reach, a motion's travel. An eye in ticks is exact, grows with the avatar, and lands where a vertex would. A fraction of the height would move whenever a vertex was added on top, and a vertex index would name the wrong point after any editor that does not know the field added or removed one (the note that closes §1.11).

**Why `eye` and not `camera`.** In a 3D format a camera reads as a viewpoint for looking at the object from outside, which is what glTF's cameras are, and a thumbnail or a preview could reasonably frame the object from one. `eye` says first person and nothing else.

**What it costs.** Sixteen bytes for `,"eye":[0,159,0]`, and nothing for an avatar that leaves it out.

**Versioning.** `eye` is a field whose absence has a meaning, so its addition does not bump `v` (§5). A reader written before this section puts the camera at the origin, as it always has.

(Non-normative: `decks/sno-reference.py` implements the table above and the automatic eye as `drawn_eye`, and its self-test carries a read case for each kind of value in it; there is no rejection case, because nothing in this section rejects. As with `opacity`, a reader that edits objects should keep fields it does not recognize when it writes an object back, or the first person to open an avatar in an older editor and publish it again would put its eyes back at its feet.)

### 1.18 Facing

`face` says how an avatar turns as it moves. It is one JSON string, the name of a way of turning.

```json
"face": "upright"
```

That avatar turns only left and right as it moves, to face the way it went, and never tilts.

| `face` | The avatar |
|---|---|
| absent | turns along its path, as for `"path"` |
| `"path"` | points its front along the move that brought it to where it is drawn, and tilts with that move: moving up a slope, its front points up the slope |
| `"upright"` | keeps its top on its viewer's up and turns only about it, to face the part of that move that runs across its viewer's up. A move parallel to its viewer's up, straight up or straight down, keeps the heading it had. It never tilts |
| anything else: a name this document does not define, `"Path"`, `"UPRIGHT"`, `""`, a number, a boolean, an array, an object, null | turns along its path, exactly as if it were absent |

**The front.** An avatar's front is its `-Z` in the frame of §2, the payload's own frame, and its top is its `+Y`. A client that turns an avatar to face a direction turns its `-Z` toward that direction. A client that draws an avatar unturned, at rest, draws its front toward Cyberspace `+Z`, since placing an object into Cyberspace flips its Z (§2): toward the black sun, which is the way the canonical view looks. Someone wearing an avatar at rest therefore looks out the way the canonical view does, and a camera in the canonical view behind them sees what they see, over their shoulder. (Ruled 2026-11-16. This is what ONOSENDAI has always done; its code calls the front `+Z`, because it holds an object in Cyberspace's axes, after the flip. It is also the way a camera looks in glTF and three.js, along its own `-Z`: an avatar is a viewer's body, and its front is where its viewer looks from it. three.js's `lookAt` on a mesh, unlike on a camera, points the mesh's `+Z` at its target, so a client that turns an avatar with it turns it backwards.)

Some tools face a model the other way. A glTF asset faces its `+Z` by that format's own convention, and a character built in Blender facing Blender's front view faces its `-Y` there, which the mapping of §2 writes as `+Z`. An importer that makes an avatar of either SHOULD offer to turn it half round about `+Y`.

This front is an avatar's alone. `spin` (§1.7) names the bearing an object's `+Z` faces where it stands on the Earth, which is a rule for placing an object in the world and not a front. A worn avatar is not stood on the Earth: its own `up` and `spin` are not read, as a placed object's are not (§1.10), and its facing turns it instead.

**Along its path.** A move, here, is two consecutive positions at which a client draws an avatar, among those it has: two links of a chain, or the last two places a client has seen someone stand. Under `"path"`, a client turns the avatar so that its front points along its last move: the direction from the position before the move to the position the avatar is drawn at. While a client walks back through a chain's history, the last move is the one that brought the avatar to the link on show, and at the first link a client MAY face the first move out. With no move, or only a move of length zero, the avatar is drawn at rest. The client keeps the avatar's top toward its own up as far as the move allows. Which up that is, and where the top goes on a move along it, are the client's: ONOSENDAI keeps the top toward Cyberspace `+Y`, and on a move within about eight degrees of `+Y` or `-Y` turns the top toward Cyberspace `-Z`, the side away from the black sun. This is the default, and it is how ONOSENDAI turned every avatar before this section.

**Upright.** Under `"upright"`, the avatar's top is its viewer's up, and the avatar turns about that up and about nothing else. Its front points along its last move with the part along the viewer's up taken out: the move projected onto the plane across the viewer's up. A move with no part across the viewer's up, one parallel to it, straight up or straight down, keeps the heading the avatar had: the client turns it as for the latest earlier move, among those it has, that had a part across the viewer's up, and with none earlier it MAY use the first such move after, as `"path"` faces the first move out. A client MAY treat a move whose part across the viewer's up is very small against its length as one with none, so that a hair's breadth sideways on a long climb does not swing the heading. An avatar with no such move at all SHOULD be turned from rest by the smallest turn that brings its top onto the viewer's up. Its front then faces Cyberspace `+Z`, its rest front, whenever the viewer's up lies across `+Z`; it faces Cyberspace `-Y` when the viewer's up is `+Z`, and `+Y` when the viewer's up is `-Z`. An upright avatar never tilts, whatever its move, so a figure climbing a stair or riding a lift stays on its feet.

**Upright is upright to each viewer.** The viewer's up is the up of the view a client shows its viewer, not an axis of Cyberspace. A client that lets its viewer turn the whole world, as ONOSENDAI's 3D compass does, uses the up of the world as that viewer has turned it. A client SHOULD draw every `"upright"` avatar upright against its own viewer's up, and SHOULD turn it again when its viewer turns the world, so that it stays upright on that viewer's screen while the camera is level. In ONOSENDAI's default view the viewer's up is Cyberspace `+Y`. With the world turned a quarter turn by the compass so that Cyberspace `+X` is drawn up, an upright avatar stands along `+X`, and a move along `+X` is then a move straight up that keeps its heading. A camera that orbits a point, or tilts as its viewer looks up and down, does not change the viewer's up: the viewer's up is the up that camera turns and orbits about, which for ONOSENDAI is the compass's up, as it is for WALK's gravity. A camera tilted to look down at an upright avatar sees it from above, as it would see a person.

Two viewers who have turned the world differently see the same upright avatar turned differently, each of them upright on their own screen. That is intended.

**Why viewer-relative, and why that is fine (non-normative).** Facing is presentation, not state. No chain rule reads it, no movement event records which way an avatar faced, and nobody's position, proof or path depends on it. Two clients that draw one avatar turned differently disagree about nothing that counts, any more than two viewers who look at the avatar from different sides do. An up fixed to Cyberspace would fail the person it is for. Cyberspace has no down of its own, and a viewer who turns the world on its side to look along a wall would see every upright avatar lying on its side, which is what `"upright"` exists to prevent: "if you rotate the entire world from the 3D compass menu, the avatar should still look upright to the user, even if the whole world is rotated 90 degrees" (arkinox, 2026-11-16). Each viewer already chooses their own up for what they see; an upright avatar follows that choice.

**In first person.** A client that shows its viewer the world from inside the viewer's own avatar, and turns that avatar to face the way the viewer looks (§1.17), already turns it about up only, under either mode. It SHOULD turn it about the same viewer's up that `"upright"` uses, so that when the viewer has turned the world the eye stays level with their view and their own avatar does not lie on its side around them. The mode says how an avatar turns as it moves; while its own viewer looks out of it, the look decides.

**It is read only for a worn avatar.** Only the worn payload's own `face` is read. An object that is not worn keeps the field and does not use it, so an object made into an avatar later still turns the way its author chose. A `face` on an object an avatar places is not read (§1.10): the placement turns with the avatar. A client's default avatar (`CYBERSPACE_V2.md` §8.10) has no payload and turns along its path; ONOSENDAI's icosahedron has no front to show in any case.

**It is read, never a reason to reject** (§1.9 rule 21). A reader reads a `face` that is not exactly `"path"` or `"upright"` as absent, and turns the avatar along its path. A reader MUST NOT reject the payload for it. Every name, these two and any a later revision adds, is from 1 to 32 characters of lowercase `a` to `z`, digits and hyphens, and starts with a letter. A publisher MUST write one of the two names this section defines, exact, as `mode`'s words are, or a name a later revision defines, and MUST NOT write any other value. A publisher SHOULD leave the field out for `"path"`, as it leaves `opacity` out at `100`; a `"path"` that is written reads the same. An editor that reads a name of that shape that it does not know keeps it when it writes the object back, so that a later mode survives an older editor, and that is not a malformed value. It leaves off any `face` of another shape, such as `"Upright"`, `""` or a number.

**Room for more ways of turning.** A later revision of this document may name more modes, for example one that never turns or one that leans into a turn. A reader that does not know a name reads it as absent, so every reader written before a newer mode still draws an avatar that uses it, and turns it along its path. That is why an unknown name is never a rejection, and why the field is a name and not a boolean: a boolean has two answers, and the next idea needs a third.

**Why `face`.** It says which way the avatar faces. It is singular and a string, and `faces` (§1.4) is plural and an array of triangles, so a reader that confuses the two fails at once on the type.

**What it costs.** Seventeen bytes for `,"face":"upright"`, and nothing for an avatar that turns along its path.

**Versioning.** `face` is a field whose absence has a meaning, so its addition does not bump `v` (§5). A reader written before this section turns every avatar its own way, as it always has.

(Non-normative: `decks/sno-reference.py` implements the table above as `drawn_face`, and its self-test carries a read case for each kind of value in it; there is no rejection case, because nothing in this section rejects. As with `opacity`, a reader that edits objects should keep fields it does not recognize when it writes an object back, or the first person to open an upright avatar in an older editor and publish it again would tip it back onto its path.)

### 1.19 Groups

`groups` names sets of an object's own vertices, faces and placements, so that an editor can hand its author a piece of a large object as one thing: a kit piece pasted into a level, a wall, a tree. It is one JSON array. Its first entry is **the counts**: the lengths of `vertices`, `faces` and `parts` that the groups were written against, and a short **topology check** of the faces and placements (below). Every entry after the counts is one **group**: a name and three lists of indices.

```json
"groups": [[4, 4, 0, "4c7b7980"], ["base", [0, -2], [0], []], ["apex", [3], [], []]]
```

That is the tetrahedron of Appendix A, which has 4 vertices, 4 faces and no placements, and whose topology check is `"4c7b7980"`. Its group `"base"` holds vertices 0, 1 and 2 and face 0, the triangle it rests on, and its group `"apex"` holds vertex 3.

Absent means the object has no groups, which is how every object was written before this field existed, and how every object without it is read still.

**A group is an editor's handle, and nothing else.** It changes nothing about how an object is drawn, walked (§1.12), worn (§3.3), placed (§1.10), moved (§1.14) or compiled, nor how its shape is fingerprinted for likeness (its event id is another matter, below). An object with groups is drawn exactly as the same object without them. A reader that does not edit objects ignores the field, and need not read it at all. A reader that edits objects offers each group to its author as something to pick: selecting a group selects its members, as if the author had gathered them one by one. This promise is permanent, and it is what makes the forgiving rules below safe: no later revision gives a group a meaning that is drawn, walked, worn, placed, moved or compiled. A later feature that needs a set of an object's members to mean something drawn places that set as an object of its own (§1.10), or carries indices of its own, guarded as the counts guard these.

#### The field

| Entry | Shape | What it says |
|---|---|---|
| the counts | `[v, f, p, check]`: three JSON integers and a JSON string | the lengths of `vertices`, `faces` and `parts` when the groups were written, `p` being `0` for an object with no `parts`, and the topology check (below), 8 lowercase hexadecimal digits. Any element after the fourth is for a later revision, and a reader ignores it |
| a group | `[name, vertices, faces, parts, ...]` | `name` is a JSON string. `vertices`, `faces` and `parts` are each a list of indices, run-length encoded (below), into that list of this payload. Any element after the fourth is for a later revision, and a reader ignores it |

A group's indices are the positions in the payload's own lists, counted from `0`: vertex `3` is `vertices[3]`, face `0` is `faces[0]`, and placement `1` is `parts[1]`. A group holds a placement whole, which is the placed object wherever its placement puts it. A group may hold members of all three kinds, of two, or of one. Each list is written even when it is empty, as `[]`, so a group always has at least four elements.

**A group can grow.** A group is a JSON array of at least four elements. A reader reads the first four and ignores any after them. A publisher writes exactly four. An editor that writes a group back keeps the elements after the fourth as it found them, as it keeps a field it does not recognize. A later revision adds after the fourth only what stays true when an older editor renumbers the three lists, such as a note about the group as a whole, or guards it as the counts guard the lists, so that an older editor that keeps it unchanged never leaves it saying something false. A reader that required exactly four elements would drop every group the day a fifth was added; a reader that reads four and ignores the rest keeps them.

**Index lists are run-length encoded, borrowing only the sign trick of `ticks` and `facecolors` (§1.2, §1.4a).** An entry is either an **index**, a non-negative integer, or a **run**, a negative integer `-N`, meaning the N indices that count on from the last index expanded so far. So `[40, -11]` is the twelve indices 40 to 51, `[3, 7, -2, 12]` is 3, 7, 8, 9 and 12, and `[0, -1, -1]` is 0, 1 and 2, since the second run counts on from 1, the last index the first run expanded. The sign separates the two kinds of entry, which works because an index is never negative. What a run means is this field's own: in `ticks` a run is N vertices whose remainder is `[0, 0, 0]`, in `facecolors` it repeats the index before it, and here it counts on, since a group names each member once. The indices of a list ascend strictly, so a list names each member once and in order.

**Why the counts and the check.** A reader that edits objects is asked to keep the fields it does not recognize when it writes an object back (the notes that close §1.11, §1.14 and §1.16), so that an older editor never strips a newer field. For a setting such as an opacity that is right whatever else changes. For a list of indices it is wrong as soon as the geometry changes: for example, an editor that knows nothing of groups deletes vertex 5 and writes the groups back untouched, and from then on every index past 5 names the vertex after the one its author put in the group. The counts and the check are how a reader catches that. An editor that knows this field writes both afresh every time it writes the groups, so in a payload it wrote they always fit its lists. An editor that does not know the field, and adds or removes a vertex, a face or a placement, leaves the counts behind. One that keeps every length but reorders the faces, renumbers a vertex that a face uses, or deletes and adds in one edit so that the lengths come out the same, leaves the check behind, unless what it changed is only loose points (below). Either way, every reader then sees that the groups no longer fit and reads none of them. No groups at all is a better result than groups that hold what their author never put in them. (Non-normative: ONOSENDAI's workshop keeps the same rule when it carries groups onto a new version of an object that is read again from a file. A group whose members it cannot all find goes, and the others stay.)

**The topology check.** The fourth element of the counts is the first 8 hexadecimal digits, in lowercase, of the SHA-256 of a short text: the compact JSON of a two-element array whose first element is `faces` exactly as the payload writes it, in order and with each face's corners in order, and whose second is the list of each placement's `refs` index, its first integer, in order. Compact JSON here means no white space and each integer in plain decimal digits, encoded as UTF-8. The text is serialized afresh from the values as read, never taken from the payload's own text, which may hold white space or spell an integer another way. The faces are taken as written, before any reader reverses one (§2). For the tetrahedron of Appendix A the text is `[[[0,1,2],[0,3,1],[1,3,2],[0,2,3]],[]]` and the check is `4c7b7980`. For the parent in Appendix A that places one object twice, the text is `[[],[0,0]]` and the check is `c12d8905`.

The check reads no position and no color, on purpose. A move, a turn, a change of scale or a recolor changes neither a face's corners nor what a placement places, so an older editor that only moves and paints an object keeps its groups. Any change to the face list changes it: a face added, removed, reordered or turned over, or a vertex that a face uses given another index, as a tool that reorders vertices and faces to make a payload smaller does. So does a placement given another `refs` index, which places another object. An editor computes the check only when it reads or writes groups. A reader that does not edit never computes it.

**What the counts and the check still miss.** Two kinds of edit, by an editor that does not know the field, leave both as they were. The first reorders, removes or adds vertices that no face uses while keeping the vertex count, for example removing one loose point and adding another in the same edit. On an object with faces those are only its loose points. On an object with no faces, such as a point cloud in `points` mode, they are every vertex, so its vertex groups are open to any such edit. The second swaps two placements of the same object, which the check reads as unchanged because each still places the same `refs` entry. After either, a group may hold a member its author did not put in it. That does no harm beyond a wrong selection, since a group changes nothing that is drawn. A later revision can close either gap with another element of the counts.

**The counts can grow.** A reader reads the elements of the counts that it knows, and ignores any after them. A later revision can therefore add a check, for example one over the positions of loose points, and a reader written before it still reads every group, where a reader that compared the whole entry would drop them all. The fourth element is this topology check forever, defined as this section defines it; a new check goes after it, never in its place, and a check that a later revision adds and a payload does not carry is not a mismatch. An editor that writes the groups writes the counts afresh with only the elements it knows how to compute, and leaves off any later check it cannot recompute, since a check copied unchanged past an edit could only go stale. A payload version that changes the shape of a face or a placement (§5) defines its own check.

#### Reading the field

**It is read, never a reason to reject** (§1.9 rule 22). A reader:

1. reads a `groups` that is not a JSON array, null included, as absent;
2. reads no groups at all when the array is empty, or when its first entry, the counts, is not a JSON array whose first three elements are JSON integers equal, in order, to the lengths of `vertices`, `faces` and `parts` (`0` when there are no `parts`), and whose fourth is a JSON string equal to the payload's topology check. It ignores any element of the counts after the fourth;
3. ignores a later entry that is not a JSON array of at least four elements, whose first element is not a JSON string, or any of whose three lists, its second, third and fourth elements, is not a JSON array of JSON integers. It ignores any element of a group after the fourth;
4. ignores a group any of whose lists begins with a run, does not ascend strictly (each index, and the first index of each run, greater than the last index before it), or names an index, the last index of a run included, that is not less than the length of its list. A reader MUST check a run against that length before it expands the run, so that a list such as `[0, -1000000000]` costs nothing;
5. ignores a group whose three lists are all empty;
6. SHOULD stop reading groups once the members of the groups it has read pass 16 times the lengths of `vertices`, `faces` and `parts` added together, ignoring the group that passes that bound and every entry after it (**A bound on the reader's work**, below);
7. reads every entry it did not ignore, in order;
8. MUST NOT reject the payload for anything in `groups`.

An ignored group is ignored whole, never repaired. The reason is that a group with one index out of range was most likely written against other geometry, so its members that are in range are as likely to be wrong as its member that is not. Dropping the group is the only repair that never hands an author a group that holds what they did not put in it. The rest of the list is still read.

**Names.** A group's name is what its author calls it, such as `"north wall"` or `"tree 3"`, and is for people to read. A reader shows at most its first 64 characters, as it does an object's `name` (§1.1), counting each Unicode code point as one character, so a character outside the Basic Multilingual Plane, such as an emoji, counts once and is never cut in half. In what it shows, it shows each control character (U+0000 to U+001F, U+007F, and U+0080 to U+009F) as a space, leaves out each bidirectional override and isolate (U+202A to U+202E and U+2066 to U+2069), which could turn the text around the name backwards, and shows a lone surrogate, which JSON can spell with an escape, as U+FFFD. A name that is empty, or holds only white space, is read like any other, and a reader shows a name of its own in its place, such as `"Group"`. What a reader shows is only how it shows the name: an editor keeps each name as it read it, and writes it back unchanged, unless its author renames the group, or the name breaks the rule for writing one (below), in which case it writes the name as a reader shows it. Two groups may have the same name. A group is told apart from the others by its place in the list, never by its name, so a name repeated is the author's business: two builds merged into one may each have had a `"door"`, and refusing the second would lose it.

**Order.** The groups are in the order their author's editor lists them, oldest first in ONOSENDAI. The order is the author's, and an editor that writes the object back keeps it.

**A bound on the reader's work.** A reader SHOULD stop reading groups once the members of the groups it has read pass 16 times the lengths of `vertices`, `faces` and `parts` added together, and ignore the group that passes that bound and every entry after it. A group's members are the indices its three lists hold, and a reader counts them from the runs, before it expands anything. With the indices of every list strictly ascending and below its list's length, no one group holds more members than the object's lists, but nothing else bounds how many such groups a payload holds. A group that holds every member of an object of 1,000 vertices and 2,000 faces costs 27 bytes, so 512 KB of copies of it would ask a reader for about 58 million members. The bound is on members rather than on a number of groups because a number of groups bounds nothing, since one group may hold the whole object, and it would cut short a real level built of many small groups. A bound on members is a bound on the work itself. The groups a workshop makes hold each member about once: in every object measured below, the groups together held at most 1.08 times the members of the object's lists. Sixteen leaves room for an author who keeps many overlapping groups, and keeps the work of reading groups within a small multiple of the work of reading the object. Every reader that follows the bound stops at the same group, so all of them read the same groups.

**Written as JSON integers.** A reader whose JSON parser cannot tell `4.0` from `4` MAY read such a value as `4`, as for every integer in this format (§1.11). A reader reads `-0`, which JSON allows and most parsers read as `0`, as the index `0`, never as a run.

#### Writing the field

A publisher MUST write the counts as exactly four elements, the lengths of `vertices`, `faces` and `parts` (`0` when there are no `parts`) of the payload it writes and that payload's topology check, computed after every other change to its `faces` and `parts`, MUST write every list strictly ascending, MUST write every run of two or more consecutive indices as the first index followed by one negative entry, never as consecutive indices written out and never as two negative entries in a row, MUST write every group as exactly four elements, unless it is an editor writing back elements after the fourth that it found there (**A group can grow**, above), MUST NOT write a group whose three lists are all empty, MUST write each name as 1 to 64 characters, counting each Unicode code point as one, that are not all white space and include no control character (U+0000 to U+001F, U+007F or U+0080 to U+009F), no bidirectional override or isolate (U+202A to U+202E or U+2066 to U+2069) and no lone surrogate, MUST write every integer as a JSON integer, digits only with a minus sign where negative (`40` and `-11`, never `40.0`, `-1.1e1` or `-0`), and MUST omit `groups` when the object has no groups (§1.2). So `[5, 6, 7]` is written `[5, -2]`, `[5, 6]` is written `[5, -1]`, and an object whose groups have all been deleted is written with no `groups` field, not with the counts alone. A publisher SHOULD NOT write groups whose members, added together, pass 16 times the lengths of `vertices`, `faces` and `parts` added together, since a reader that follows **A bound on the reader's work** ignores the group that passes that bound and every group after it. (Non-normative: a writer in a language whose strings count UTF-16 code units, such as JavaScript, cuts a name to 64 code points by iterating over the string, not by slicing it, or an emoji at the 64th character is cut in half.)

**Carrying groups through an edit.** An editor that knows this field SHOULD carry each group across every edit of the geometry, moving each of its indices to where the edit put that member: a delete renumbers what comes after it, a weld folds stacked points into one, a subdivision cuts one face into several, and inlining a placement replaces that placement with the vertices and faces of the object it places. A group that an edit leaves empty goes. An editor that cannot follow an edit SHOULD drop the groups it cannot follow rather than write indices it is not sure of, and it writes the counts and the check afresh each time it writes the groups. (Non-normative: ONOSENDAI's workshop carries every group across every edit, from the object before and after the edit and, where those two cannot say it, a hint from the edit. A paste, an import and a stamped copy each make a group of what they added.)

#### What groups are not

**A group is not a placement.** Placing an object (§1.10) is still how one piece is shared by many builds and edited once for all of them, and how a piece keeps its own settings, such as an opacity or a motion. A group is the handle on geometry that lives inside one object: a piece pasted in and welded to its neighbors, a wall stamped block by block, a hill picked from a landscape a point at a time. A piece of that kind cannot be placed without first being cut out into an object of its own, and a group lets its author pick it without doing that.

**A group carries no state of an editor.** It has no transform, no color, no visibility and no lock. An editor MAY hide a group on its bench, lock it or color its outline, but that is the editor's own state for the session, and it is never written. A group has no identifier either: an editor that wants a stable handle for a group while it edits, as ONOSENDAI does, makes one when it reads the object and does not write it. An identifier would cost about 40 bytes a group, and the group's place in the list already identifies it within the object.

**A group never reaches into a placed object, or out of one.** The indices of a group are into the lists of the payload that carries the group, and nothing else. A group of a parent may hold a placement whole, and never a vertex or a face of the object placed there. A placed object's own groups are in its own payload, in its own event or in its entry in an objects table (§1.10), and they travel with it. A reader that draws the parent ignores them, as it ignores the parent's. An editor that opens a placed object to edit it (**Placed objects and groups**, §1.10) shows that object's own groups, and they name only its geometry. An entry in an objects table MAY carry `groups` like any other payload: the rule that flattens the table forbids an `objects` field inside an entry (§1.10), and says nothing about this one.

**Avatars.** An avatar's groups are kept, never read: a client draws an avatar exactly as it would without them (§3.3). They count toward the avatar's limit of 131,072 bytes (`CYBERSPACE_V2.md` §8.10).

#### Size, ids and the rest of the format

**What groups cost, measured.** Each size below counts the UTF-8 bytes of the groups field in compact JSON, written in each candidate encoding, without the counts, which add about 25 bytes in every case. The objects were made by replaying what a workshop does to real workshop pieces: a paste appends a piece's vertices and faces and makes a group of them; a stamp adds a block and buries the faces it shares with its neighbors; a weld folds stacked points into the first of them; a subdivision cuts each face in four in place and adds the midpoints at the end; a delete renumbers what comes after it. The sizes of the objects are rough, with no `ticks` and no `facecolors`.

| Object | Groups | Plain indices | **Runs, this section** | Pairs of first and last | Gaps between indices | Gaps, with runs | One JSON object per group, with runs |
|---|---|---|---|---|---|---|---|
| A level of twelve pasted pieces, 2,849 vertices and 4,866 faces, about 112 KB, with one group of four placements | 13 | 36,614 | **484** | 477 | 15,749 | 484 | 926 |
| The same level after a weld, a delete and a subdivision | 12 | 35,870 | **540** | 618 | 15,459 | 511 | 948 |
| A room stamped block by block, 1,664 vertices and 912 faces, about 31 KB, a group for the floor and each wall | 5 | 10,838 | **197** | 189 | 5,265 | 197 | 367 |
| The same room after a weld, 458 vertices, about 17 KB | 5 | 5,723 | **549** | 786 | 3,083 | 440 | 719 |
| A landscape tile with four trees pasted on it, 2,438 vertices and 4,712 faces, about 105 KB, a group for each tree, a hill of the tile's points picked by hand, and a grove of its faces | 7 | 35,369 | **818** | 939 | 15,310 | 669 | 1,056 |
| The worst case: one group of every other vertex and every other face of that tile | 1 | 16,789 | **16,789** | 33,554 | 7,174 | 7,174 | 16,823 |

**Why runs.** On every object a workshop makes, runs are 10 to 75 times smaller than plain indices, and within 150 bytes of the smallest encoding measured, which is under 1% of any of those objects. Runs keep every index absolute, so a person reads `[40, -11]` as 40 to 51 by eye, a diff of two versions shows which members changed, and an error in one entry changes only that entry. Gaps between indices would have saved those 150 bytes at the price of a running sum: every index would depend on every entry before it, a person could not read a member off the list, and one wrong entry would move every member after it. And readers already have runs, written this way, for `ticks` and `facecolors`. Gaps win clearly only in the worst case, a group with no two members next to each other, which no workshop operation makes and in which no encoding is small. Pairs of first and last index lose to runs once groups are welded or picked by hand, since every lone index costs twice. One JSON object per group, with keys such as `"name"` and `"vertices"`, costs about 35 bytes a group more than an array, and the array reads the way a motion (§1.14) and a glow (§1.16) read: what it is, then its numbers.

**The size, and a signer's limit.** Groups are part of the payload, so they count toward the size of every event that carries it, as every field does (§1.8). A dozen groups on an object a workshop made cost well under a kilobyte, from 0.4% to 3.3% of the objects above. There is no bound of their own: in the worst case a group costs about as many bytes per member as the member's index has digits, plus one, so a group of every other vertex and face of an object of 4,700 faces costs about 17 KB, a sixth of the object. A remote signer (NIP-46) carries each request in one NIP-44 message, which holds at most 65,535 bytes. An object near the limit of the relay or the signer it goes to can leave its groups off before anything else, since they change nothing anyone draws. An editor SHOULD show its author what an object's groups add to its size, and SHOULD offer to publish an object without its groups when it is too large for where it is going.

**Groups are part of the object, and so of its id.** Groups are in the payload, so they are in the event's content, and the event's id changes when they do. Renaming a group, or making one, is an edit to the object, and republishing it is a new version, as renaming the object is. That is intended: a copy of the payload is the whole object, on the clipboard, in a bag and in another client (§1.10), and the groups are part of what its author made. A copy or a remix (§3.5) keeps the groups of what it copied, and credits the original exactly as it would without them.

**Comparing objects.** A reader that tells whether two objects are the same shape, for example to treat two identical items as one object, or to recognize an object it has seen before under another name, SHOULD leave the groups out of the comparison, as it leaves the name out. (Non-normative: sno-core's canonical geometry text, which a similarity fingerprint is computed from, reads only the triangles and their corners, so groups never change it. DECK-0010's arrangement keys are made from blocks, never from a payload, so groups change no compile. A blueprint's prize is a payload, and its groups are sealed with it and count toward the size of its record.)

**Groups in a bag.** Inside a bag, a payload's groups are encrypted with everything else, as an item (§3.2) or a hidden object (§3.4). Their names are the author's own words, and can say more than the shape does: a group named `"lever that opens the vault"` says what a finder would otherwise have to work out. A tool that publishes in the clear a payload taken from a bag SHOULD show its user the names of the groups it carries, and MAY offer to leave them off.

**What it costs.** Forty-nine bytes for `,"groups":[[4,4,0,"4c7b7980"],["apex",[3],[],[]]]`, one group of one vertex on the tetrahedron, and nothing for an object without groups. Appendix A carries the example at the top of this section.

**Versioning.** `groups` is a field whose absence has a meaning, so its addition does not bump `v` (§5). A reader written before this section ignores it and draws the object exactly as it would anyway. An editor written before this section that keeps fields it does not recognize carries the groups through its edits unchanged, and the counts and the check tell every later reader whether those edits renumbered anything, except in the cases set out under **What the counts and the check still miss**. A reader written to this section reads the counts a later revision extends, since it ignores the elements it does not know. If this field ever needs replacing, its successor takes a new field name: a reader that knows both prefers the new one, and objects that carry only `groups` are read by this section forever.

#### Vectors

Each row gives a `groups` field on the tetrahedron of Appendix A, which has 4 vertices, 4 faces, no placements and the topology check `4c7b7980`, so its counts are `[4, 4, 0, "4c7b7980"]`, written `C` below. Beside it are the groups a reader reads from it, each as its name and its three lists, expanded. `W` is `["g", [0, -3], [0, -3], []]`, a group of the whole object: 8 members, against a bound of 16 × 8 = 128. Every payload validates.

| `groups` | Read as |
|---|---|
| `[C, ["apex", [3], [], []]]` | `"apex"`: vertex 3 |
| `[C, ["base", [0, -2], [0], []], ["sides", [], [1, -2], []]]` | `"base"`: vertices 0, 1, 2, face 0; `"sides"`: faces 1, 2, 3 |
| `[C, ["g", [0, 2, -1], [], []]]` | `"g"`: vertices 0, 2, 3 |
| `[C, ["g", [0, -1, -1], [], []]]` | `"g"`: vertices 0, 1, 2. The second run counts on from 1. Two runs in a row are not canonical, and are read |
| `[C, ["g", [0, -2, 3], [], []]]` | `"g"`: vertices 0, 1, 2, 3. Not canonical, and read |
| `[C, ["a", [0], [], []], ["a", [1], [], []]]` | two groups, both `"a"`: vertex 0, and vertex 1 |
| `[C, ["", [0], [], []]]` | one group with a blank name, which the reader names itself: vertex 0 |
| `[C, ["🌲 tree", [0], [], []]]` | `"🌲 tree"`: vertex 0. The tree is one character |
| `[C, [<63 × "x"> + "🌲y", [0], [], []]]` | the 63 `x` and the tree, 64 characters: vertex 0 |
| `[C, ["a\u007fb", [0], [], []]]` | `"a b"`: vertex 0. U+007F shows as a space |
| `[C, ["a\u202eb", [0], [], []]]` | `"ab"`: vertex 0. The override is left out |
| `[[4, 4, 0, "4c7b7980", "later"], ["g", [0], [], []]]` | `"g"`: vertex 0. The fifth element of the counts is ignored |
| `[C, W, W, ..., W]`, sixteen `W` | sixteen groups of the whole object: 128 members, at the bound |
| `[C, W, W, ..., W, ["h", [0], [], []]]`, seventeen `W` then `"h"` | sixteen groups of the whole object. The seventeenth passes the bound, and it and `"h"` are ignored |
| `[C, ["g", [0, -1000000000], [], []]]` | no groups: the run passes the end, and is ignored before it is expanded |
| `[C, ["g", [2, 1], [], []]]` | no groups: the indices do not ascend |
| `[C, ["g", [1, 1], [], []]]` | no groups: an index repeated |
| `[C, ["g", [-1], [], []]]` | no groups: a run with no index before it |
| `[C, ["g", [], [], [0]]]` | no groups: the object has no placement `0` |
| `[C, ["g", [], [], []]]` | no groups: the group holds nothing |
| `[C, ["g", [0], []]]` | no groups: three elements, not four |
| `[C, ["g", [0], [], [], {"later": 1}]]` | `"g"`: vertex 0. The fifth element is ignored |
| `[C, "g", ["h", [1], [], []]]` | `"h"`: vertex 1. The malformed entry is ignored, and the rest are read |
| `[[4, 5, 0, "4c7b7980"], ["g", [0], [], []]]` | no groups at all: the counts do not match the object |
| `[[4, 4, false, "4c7b7980"], ["g", [0], [], []]]` | no groups at all: a count that is a boolean |
| `[[4, 4, 0], ["g", [0], [], []]]` | no groups at all: the counts have no check |
| `[[4, 4, 0, "00000000"], ["g", [0], [], []]]` | no groups at all: the check does not match the faces |
| `[C]` | no groups |

The same tetrahedron with its first two faces swapped, `[[0, 3, 1], [0, 1, 2], [1, 3, 2], [0, 2, 3]]`, keeps all three lengths and has the check `3db93ad5`, so `[C, ["apex", [3], [], []]]` on it reads no groups. With its last face turned over, `[0, 3, 2]`, the check is `42c0d744`. Moved one unit along X and painted another color, it keeps `4c7b7980`, and its groups.

The two glass tetrahedra of Appendix A, carried in a parent with no geometry of its own and two placements, read `[[0, 0, 2, "c12d8905"], ["both", [], [], [0, -1]]]` as one group, `"both"`, holding placements 0 and 1.

(Non-normative: `decks/sno-reference.py` implements this section as `read_groups`, `group_check` and `group_counts`, and its self-test carries every row of the table and every check above, and a read case for each kind of entry a reader ignores; there is no rejection case, because nothing in this section rejects.)

### 1.20 Portal

`portal` marks an object as a portal surface: a window that can lead somewhere. Its own faces are the window. A builder usually makes the surface on its own, marks it, and places it inside a frame of its own making (§1.10), so that the frame is drawn as it was built and the opening is the window.

```json
"portal": true
```

| `portal` | The object |
|---|---|
| absent | is not a portal |
| `true` | is a portal surface: its own faces are a window |
| anything else: `false`, `1`, `"true"`, an array, an object, null | is not a portal, exactly as if it were absent |

**The surface says what it is, and the placement says where it goes.** Where a portal leads is not written in the payload. It is written on the event that places the object at a place: in Cyberspace, the hidden item's `portal` tag (§3.6). One surface is placed many times, and each placement can lead somewhere different, or nowhere. A portal whose placement names no destination is a window that leads nowhere: it is drawn as a window and never offers a move.

**How a portal is drawn.** A reader that supports this section draws the portal object's own faces as a window, never in their own colors: through it, a view of the place its placement leads to, seen from that place, when the reader has that place at hand; otherwise an animated surface that says "a portal" at a glance, such as a shimmer. A window that leads nowhere is drawn with the shimmer. The objects a portal places (§1.10) are drawn as any objects are; only the portal's own faces are the window. A reader that does not support this section draws the object as any other, which is why the field needs no new `v` (§5).

**A portal surface never stops a walker.** A reader MUST read the faces of a portal object as stopping nothing, whatever its `constrain` (§1.12) says: a window that held its walker could never be entered. The frame around it keeps its own `constrain`.

**The box.** A portal's box is the box, along the axes of the space, that bounds the portal object's own vertices where it is drawn: through every placement above it (§1.10), after `up` and `spin` (§1.7), and at the object's rest pose (§1.14), or where its motion has taken it for a reader that moves walls with motion. The box is then grown by one base unit, one gibson in Cyberspace, each way along its thinnest axis, so that a flat surface has room to be entered. Where two or three axes are equally thin, the first of X, Y and Z among them is the one grown. A walker on a flat pad, one gibson above its face, is inside its box. A walker who walks past the edge of the pad is not.

**Entering.** A walker (§1.12), or a viewer that moves by other means, enters a portal when the point at which a client draws it comes inside the portal's box, or passes through the box between two consecutive places at which it is drawn. What entering does is the placement's to say (§3.6). A client that shows someone else's chain, or its own viewer's history, never enters a portal for anyone.

**An avatar is never a portal.** A reader MUST ignore `portal` in an avatar's payload and in every object the avatar places, for the reason an avatar never stops a walker (§1.12): a portal worn as an avatar would carry its window, and its offer, about with it.

**Read, never a reason to reject** (§1.9 rule 23). A `portal` that is not exactly `true` means the object is not a portal. It is never a reason to reject.

**The view through the window (non-normative).** A view from the far end is a second picture of the world, and it costs what a second picture costs. A client on a phone keeps it cheap: a small picture, updated a few times a second rather than every frame, drawn only while the portal is near and on screen, and for one or two portals at a time; the other windows shimmer. The view shows only what the reader already has at the far end: a destination whose shapes it has not loaded, or cannot open, shows the shimmer. A view that keeps the viewer's own offset from the near end, applied at the far end, lines up with the world beyond the far end the way a doorway does.

**What it costs.** Fourteen bytes for `,"portal":true`.

**Versioning.** The field is optional, and its absence has a meaning, so its addition does not bump `v` (§5). A reader written before this section draws a portal as the object it is.

(Non-normative: `decks/sno-reference.py` implements the table above as `drawn_portal`, and its self-test carries a read case for each kind of value in it; there is no rejection case, because nothing in this section rejects.)

### 1.21 Origin

`origin` says which point of its gibson an object hidden at a coordinate is drawn from. It has one word, `"corner"`. Absent means the center of the gibson, which is where every object was drawn before this field existed and where every object without it is drawn still.

| `origin` | Where the object's origin is drawn, for the gibson `(x, y, z)` it is hidden at | Its region cut (§1.12) |
|---|---|---|
| absent | the center of the gibson, the point `(x + 1/2, y + 1/2, z + 1/2)` | the region grown by half a gibson on every side |
| `"corner"` | the point `(x, y, z)`, the low corner of the gibson in Cyberspace's axes, whatever `up` and `spin` say | the region itself, cut at its walls |
| anything else: `"center"`, `"centre"`, `"Corner"`, `"CORNER"`, a word a later revision may add, a number, a boolean, an array, an object, null | the center, exactly as if it were absent | as if it were absent |

**The corner.** The low corner is the corner of the gibson that is lowest along Cyberspace's X, Y and Z: for the gibson at `(x, y, z)`, the point `(x, y, z)` itself, the point the gibson's own coordinate names, and the gibson runs from it along Cyberspace's `+X`, `+Y` and `+Z`. Placing an object into Cyberspace flips its Z (§2): the object's `+Z`, after version 1's negation on read, is Cyberspace's `-Z`. So in the object's own frame the gibson runs from its origin along `+X`, `+Y` and `-Z`. A shape built from its origin on whole units therefore fills whole gibsons, the same cells the blocks of DECK-0009 fill (DECK-0009 §2.1), and its lattice points at whole units lie on the corners of those cells; a shape built toward its own `+Z` fills the cells on the other side of its coordinate's gibson along Cyberspace's Z, on the same lattice. For example, take a cube at `unit` `0` with its corners at `[0, 0, 0]` and `[1, 1, -1]`, hidden at `(5, 7, 9)`:

- With `"origin": "corner"`, it is drawn from `(5, 7, 9)` and fills exactly the gibson at `(5, 7, 9)`: from `5` to `6` on X, `7` to `8` on Y and `9` to `10` on Z.
- Without the field, it is drawn from `(5.5, 7.5, 9.5)` and spans `5.5` to `6.5` on X, `7.5` to `8.5` on Y and `9.5` to `10.5` on Z, half a gibson off every block, exactly as it was drawn before this field existed.
- At `unit` `1` with `"corner"`, the same cube spans two gibsons on each axis: `5` to `7` on X, `7` to `9` on Y and `9` to `11` on Z.

**Why Cyberspace's axes (non-normative).** An earlier draft of this section put the corner at `(x, y, z + 1)`, the gibson's low corner in the object's own frame. An editor that builds in Cyberspace's axes, as ONOSENDAI's workshop bench does, puts a block stamped at the origin in the cell from `0` to `1` on every Cyberspace axis, which is `0` to `-1` on the object's own Z. Drawn from `(x, y, z + 1)`, that block landed one gibson past the gibson it was hidden at, along Cyberspace's `+Z`. Drawn from `(x, y, z)`, it fills the gibson it was hidden at, the cell a block placed at that coordinate fills. Corrected on 2026-12-11, before this section was merged (review of ONOSENDAI #988).

**A posed object.** The point is `(x, y, z)` in Cyberspace's axes whatever `up` and `spin` say: an object posed on the Earth (§1.7) is turned about that point, as an object drawn from the center is turned about the center, so a posed object's shape may reach into neighbouring gibsons, and its origin stays on that point.

**Where it counts.** The field counts only where an object is drawn at a coordinate:

- an object hidden at a coordinate, carried in any of the forms of §3.2, or as its own event (§3.4);
- a chest's or a door's look (DECK-0004 §3.6), which is placed the way a hidden object is.

An object hidden without a coordinate is drawn at a gibson the reader chooses (§1.12), and the field says which point of that gibson in the same way. The field counts nowhere else:

- **A placed object** ignores it, as it ignores `up` and `spin` (§1.10). Where a placed object's origin goes is its parent's placement, in the parent's ticks, and nothing in the placed object moves it. The parent's own `origin` decides where the whole build is drawn from, and every part moves with it.
- **An avatar** ignores it (§3.3). Where an avatar's origin is drawn is set out in §3.3: on the ground under the avatar's point.
- **An item's model** (DECK-0004 §2.5) ignores it. A model is placed by its center, never by its origin.
- **An object shown by itself**, in a preview or an editor, has no gibson, and the field changes nothing about how it is shown.

**Why a placed object ignores it.** A placement says, in the parent's own ticks, exactly where the placed object's origin goes, and a build is laid out on those numbers. If a placed object's own field moved it, a build would come apart the day the author of one of its parts lined that part up with blocks, and a reader that knows the field and one that does not would draw the same build in two shapes. Ignoring it keeps every build exactly as its author laid it out, which is the same reason a placed object loses `up` and `spin`.

**What an authoring tool writes.** An authoring tool, as §1.12 defines one (**Absent and `"off"`**), SHOULD write `"corner"` on a new object that it makes, from nothing or from a file in another format, so that what is built on whole units lines up with the blocks. It SHOULD show the setting before it writes the payload, for example as a switch that lines the object up with blocks, so that its user can choose the center instead. This is a default of the tools and never of readers, for the same reason as the default of `constrain` (§1.12, **Why the default is `"opaque"`**): every object already published says nothing, and changing what absent means would move every one of them half a gibson overnight.

(Non-normative: ONOSENDAI's workshop does this. Every new shard it makes, from nothing or from a 3D file, is written with `"corner"`, and its LINE UP WITH BLOCKS switch, near the top of the shard's sheet, takes the field away. A copy, an SNO kit piece and a shard already made keep what they say.)

Unlike the default of `constrain`, this one never reaches an object that already exists:

- A tool that opens an object and writes it again MUST keep `origin` exactly as it found it, the field or its absence, a word it does not know included, unless its user changes the setting. Writing `"corner"` into an object published without it would move the object half a gibson wherever it is hidden from then on, and its author did not ask for that.
- An object made from another payload, such as a copy (§3.5), a kit piece, or an object taken from a bag, keeps that payload's `origin`, field or no field, because its shape was built to be drawn from that point.
- A tool MAY offer to line an existing object up with blocks, which writes `"corner"`. If its user wants the shape drawn where it was, the tool also moves every point half a gibson along each of the object's own `+X`, `+Y` and `-Z`, which are Cyberspace's `+X`, `+Y` and `+Z`. That is `60 / 2^unit` ticks, a whole number of ticks only at `unit` `0`, `1` and `2`.
- Choosing the center removes the field. A tool MUST NOT write a value of its own other than `"corner"`; a word it does not know, kept as found (above), is not its own.
- What is carried, not written, keeps its payload exactly as found, as §1.12 sets out for `constrain`.

**Reading the field.** A reader MUST read a value that is not exactly `"corner"` as absent, and MUST NOT reject the payload for it (§1.9 rule 24). The field never changes what shape an object is, only which point of its gibson it is drawn from: a wrong reading draws the object half a gibson away, never broken. Reading anything but the exact word as absent agrees with every reader written before this section, which ignores the field.

**What an older reader does.** A reader written before this section ignores the field (§5). It draws a `"corner"` object from the center of its gibson, half a gibson off on each axis and cut half a gibson outside its region's walls, and draws its shape, colors and walls otherwise as they are. It draws every object without the field exactly as its author placed it. An updated reader needs one branch on one field, and draws both kinds where their authors placed them.

**Extension.** The field is a word, not a boolean, so that a later revision can add another point of the gibson as a new word. A reader that does not know a word draws the center, which is what every reader did before this field existed.

**Why it is a field, and why absent is the center (non-normative).** On 2026-11-28 the origin of every hidden object was ruled to move to the low corner of its gibson, so that shapes built on whole units would line up with blocks, and the first draft changed the rule itself. That would have changed where every object already hidden is drawn, by every author, in bags that nobody but their authors can open or write again. Nothing in an event says reliably when it was written, since copies, objects tables and bag items carry no trustworthy date and a republish changes `created_at`, so no reader could have drawn both old and new objects where their authors placed them, and a reader that was not updated would have drawn every new object half a gibson off for good. So the corner is a word the object carries, and absent keeps its meaning (ruled 2026-11-30). This is the rule of §5: a change to how existing data is read is made as a new field whose absence keeps the old meaning.

**What it costs.** Eighteen bytes for `,"origin":"corner"`, and nothing for an object without the field. Every reader that draws objects at coordinates keeps both rules, an offset and a region cut chosen by the field, for as long as objects without the field exist, which is for good. That is the price this format already pays for the Z and the colors of version 1, for the same reason: objects that cannot be changed must keep being drawn as they always were.

**Retiring it.** A successor uses a new field name. A reader that knows both prefers the new one, and an object with neither is drawn from the center for good.

**Versioning.** `origin` is a field whose absence has a meaning, so its addition does not bump `v` (§5). An older reader ignores it, as set out above.

(Non-normative: `decks/sno-reference.py` implements the table above as `drawn_origin`, the point an origin is drawn at as `origin_point`, a model point's place in Cyberspace as `placed_point`, a part's as `part_point`, and the cut as `region_cut`. Its self-test carries a read case for each kind of value in the table, the cube above at `unit` `0` and `1` in both rules, a version 1 payload, a part placed by a corner parent and by a center parent, and the cut on both sides of a region's wall. There is no rejection case, because nothing in this section rejects.)

### 1.22 Lanes

`lanes` gives an object one or more lines to ride along: a road down the middle of a track piece, or a line threaded through a ring course for ships. Each lane says where its line runs, which way is up along it, and how far the lane reaches to its left and right, which is where its edges are. A client whose vehicle reads lanes uses them to make riding feel held, a light pull toward the line or a guard rail near an edge, on its own viewer's screen only. Nothing in a lane is published by riding it, and a lane never decides whether a rider stays on the object or falls off it: the object's faces do.

```json
"lanes": [
  {
    "points": [[0, 0, 0], [0, 0, -240], [0, 0, -480]],
    "up": [[0, 1, 0], [0, 1, 0], [0, 1, 0]],
    "halfWidths": [[1440, 1440], [1440, 1440], [1440, null]]
  }
]
```

That is a road four gibsons long at `unit` `0`, twelve gibsons either side of its line. On the stretch to its last point its right side has no edge: the surface carries on round there.

#### The field

`lanes` is a JSON array of lanes. More than one lane is allowed, for a road that splits, a surface ridden on both sides, or several tubes side by side. Each lane is a JSON object:

| Key | What | Units | Needed |
|---|---|---|---|
| `points` | the line, in order: two or more points, each three JSON integers `[x, y, z]`, each `-491520` to `491520` | ticks of the object's own lattice (§1.2), in the payload's own frame (§2) | yes |
| `up` | one up for each point: which side of the surface the lane is on, three JSON numbers making a unit vector | the payload's own frame (§2) | yes, one per point |
| `halfWidths` | one `[left, right]` for each point: how far the lane reaches either side of its line, to its edge, measured across the surface. Each side is a JSON integer `0` to `491520`, never negative, or null: no edge on that side | ticks of the object's own lattice | yes, one per point |
| `strength` | the lane's own strength, used in place of the vehicle's (below) | a JSON number, `0` or more | no |

The points are written in ticks, as a placement's offset is (§1.10), and not as whole units and ticks apart, as a vertex is (§1.2): a lane point is never welded or shared with a vertex, so the split buys nothing. In a version 1 payload every point's Z and every up's Z is negated on read, as its positions' are (§2). A lane scales and turns with its object: one unit of `unit` doubles every point and every half-width, and an object placed by another (§1.10) carries its lanes with it, turned and scaled by its placement.

A lane's points need not lie on the object's faces. A road's lane runs down the middle of its deck, a line through a ring course runs through the air, and the object's faces are what a rider meets either way.

A reader ignores a key of a lane that this section does not name, so that a later revision can add one.

#### Left and right

Left and right are as a rider sees them riding along the lane, from each point toward the next, with that point's `up` up. At a point `i`, the **forward** is the direction from point `i` to point `i + 1`, and at the last point, the direction into it from the point before. Then, computed in the payload's own frame (§2), which is right-handed:

- **right** is `forward × up`, made unit;
- **left** is `up × forward`, which is minus right.

On a road along the object's `-Z` (its front, §1.18) with up `+Y`, right is `+X`, which is the rider's right. The frame matters: in Cyberspace's axes, which are left-handed (§2, §1.7), the same cross product points the other way. A reader that works in Cyberspace's axes computes right as `up × forward` there, or computes it in the payload's frame first.

A rider who goes along a lane the other way, from its last point toward its first, has the lane's left on their own right. A reader that carries an object through a mirror (§2) swaps every lane's left and right in the same step, as it reverses every face. A lane itself is never rewritten for either.

**Between two points.** At a fraction `k` (`0` to `1`) of the way from point `i` to point `i + 1`:

- the line is at the point `k` of the way between the two points;
- the forward is the direction from point `i` to point `i + 1`;
- the up is the two ups mixed by `k`, `(1 - k) × up[i] + k × up[i + 1]`, made unit;
- each half-width runs straight from its value at point `i` to its value at point `i + 1`, so a road narrows or widens smoothly. If either of the two is null, that side has no edge anywhere between the two points.

A half-width is measured across the surface, along the surface's own shape: round a curl, up a wall. On a flat deck it is the straight distance from the line to the edge. Where a road curls into a tube the numbers grow as the curl rises, because the edge is further away round the curve than straight across.

#### No edge: null

A half-width of null means there is no edge on that side: the surface carries on, so there is no lip and no rail there. Round the inside or the outside of a closed tube both sides are null, and a rider can go all the way round. On a road that rolls over one side onto the face beneath, that side is null and the other has its number.

| `[left, right]` | Where |
|---|---|
| `[1440, 1440]` | a flat road twelve gibsons either side: an edge, and a rail near it, on each side |
| `[1440, null]` | a road with an edge on its left that rolls over its right onto the face beneath |
| `[null, null]` | a closed tube, inside or out: no edge, ride all the way round |

Because the half-widths are per point and per side, one lane can start as a road, close into a tube and open again. A number is the edge; null says there is none. A very large number is not a way to say "no edge": it puts the edge, and any rail beside it, at that distance, which is somewhere round the far side of a tube or in empty space.

(Non-normative: a lane whose half-width is null at one end of a stretch and a number at the other has no edge along the whole stretch. That is the safe way round: a missing rail lets a rider ride off an edge the faces also end at, which the faces then decide, while a rail where the surface carries on would turn a rider away from a road that is still there. An author who wants an edge to start at a point puts points close together there.)

#### Lanes that join

Lanes join where the objects that carry them meet. A lane whose end is meant to continue into the next object's lane has its end point on the place where the two objects meet, the join of a kit's pieces: when the two are placed end to end, one lane's last point and the next lane's first point are the same point, with the same up and the same half-widths there. Nothing names the join. A rider who reaches the end of one lane is, by the rule below, on whichever lane is nearest next, which is the one that continues it.

A lane that joins another going the opposite way, its last point on the other's last point, is ridden the other way after the join, so its left and right swap for the rider (above). A reader computes this from the points and needs no field for it.

#### Which lane a rider is on

A rider is on the lane whose line is nearest, across the surface, among the lanes on the rider's side:

1. For each lane, find the point of its line nearest the rider, between two of its points or at an end.
2. A lane counts only if its up there is on the rider's side: its dot product with the rider's own up is greater than `0`. A sheet ridden on both faces carries one lane for each face, and the rider's up picks the face it is on. A reader that does not know the rider's up counts every lane.
3. The rider is on the counted lane whose nearest point is nearest. On a tie, the lane that comes first in `lanes` wins.

The distance is measured across the surface where a client follows the surface, as a half-width is. The straight distance in the payload's frame, which the reference uses, is the same on a flat deck and close to it wherever a lane's points are near one another. Two clients that measure differently may disagree about a rider exactly between two lanes, which changes only how the ride feels on each one's own screen: nothing published depends on it.

How near a lane a rider must be before it acts on them is the vehicle's to say (below). A rider far from every lane is ridden as if the object had none.

#### Vehicles, strength, and what a lane does not do

**Each vehicle decides whether it reads lanes.** A lane is a fact about an object; what it does to a rider is the client's. A client decides, for each kind of vehicle it has, whether that vehicle reads lanes at all, and a client MAY let its player turn lanes off. A vehicle that does not read lanes rides an object with lanes exactly as one without.

**A vehicle's rail is its own.** How a vehicle uses a lane, which is how strong a pull is at which speed, how wide a band beside an edge acts as a guard rail, how hard it pushes back, how much speed each correction costs and how far it may turn a rider in a second, is the client's data for that vehicle, and is not set here. Different vehicles feel different on the same road, and that is the point.

**`strength` overrides the vehicle's.** A vehicle has a strength of its own. A lane that carries `strength` is ridden with that strength in its place, by every vehicle that reads lanes. A very high strength makes a rollercoaster piece, which holds a rider to its line; a strength of `0` makes a lane that pulls nobody and holds no rail, which still counts for which lane a rider is on. Absent, the vehicle's own strength applies.

**A lane never decides whether a rider falls.** The object's faces carry a rider and the object's faces end. A lane holds a rider on nothing, catches nobody, and makes no surface where there is none: a rail is a push back from an edge while a rider is on the surface, never a wall. A half-width of null on a road that really ends lets a rider ride off there with no rail to turn them, exactly as off an open edge; a number where the faces carry on puts a rail where none was needed. Neither changes where the faces are.

**It is how a ride feels on one screen only.** A rider's movement is published as the movement it is (`CYBERSPACE_V2.md`), and no lane appears in it. A reader MUST NOT reject, hide or mark anyone's movement for leaving a lane, for crossing an edge, or for riding where no lane is, and MUST NOT apply a lane to anyone's movement but its own viewer's, for the reason set out for `constrain` (§1.12) and `bounce` (§1.13).

#### Reading the field

`lanes` is read rather than validated (§1.9 rule 26). It is never a reason to reject the payload.

- A `lanes` that is not a JSON array, null included, means the object has no lanes.
- A reader reads the first 16 entries and ignores the rest.
- An entry that is malformed is dropped, and every other lane is read. An entry is malformed when any of the following holds:
  - it is not a JSON object;
  - `points` is not a JSON array of 2 to 4,096 entries, each a JSON array of exactly three JSON integers from `-491520` to `491520`;
  - two points in a row are the same point;
  - `up` is not a JSON array with exactly one entry per point, each a JSON array of exactly three JSON numbers whose length is within `0.001` of `1`;
  - along any stretch from one point to the next, the up at either end stands less than 30 degrees off that stretch's line (the length of `forward × up`, both made unit, is less than `0.5`), or the two ends disagree about which side is right (the right at one end, computed with that stretch's forward, has a dot product of `0` or less with the right at the other);
  - `halfWidths` is not a JSON array with exactly one entry per point, each a JSON array of exactly two elements, each either a JSON integer from `0` to `491520` or null;
  - `strength` is present and is not a JSON number of `0` or more. A null `strength` is malformed: a publisher omits it.
- A reader makes every up unit before using it.

A reader whose JSON parser cannot tell `12.0` from `12` MAY read such a value as `12`. The limits are bounds on a reader's work, as the nesting depth of §1.10 is: a lane longer than 4,096 points is dropped, not shortened, so that two readers never ride different parts of the same lane.

**Where lanes count.** A lane counts where the object is ridden: an object hidden at a place, a standalone object, and an object placed by another, which carries its lanes with it (§1.10). An avatar ignores `lanes`, in its own payload and in every object it places (§3.3): a person is not a road. A lane does not grow `extent` (§1.8), and it is not drawn.

#### Writing the field

A publisher:

- MUST omit `lanes` when the object has no lanes, and MUST NOT write more than 16;
- MUST write each lane's keys in the order `points`, `up`, `halfWidths`, `strength`, and MUST omit `strength` when the lane has none;
- MUST write each component of an up rounded to four decimal places, as the shortest JSON number for that value (`1`, not `1.0`; `0.7071`, not `0.70710678`); an up so written is always within `0.001` of unit length;
- MUST write half-widths and points as JSON integers, and null only for a side with no edge;
- MUST NOT write a lane that a reader would drop.

(Non-normative: a point is needed only where the line bends, the up turns, or a half-width changes its rate. A straight road of one width needs two points, one at each end. A curve needs enough points that the line between them stays on the deck; ONOSENDAI's track kit puts one every two gibsons down the middle of each piece.)

#### What it costs

About fifty bytes a point. A straight road is two points, about a hundred and fifty bytes with its brackets and keys. A curved piece 512 gibsons long with a point every two gibsons is 257 points, about thirteen kilobytes, which counts toward its event's size like everything else in the payload (§1.8). A piece that large is better as an object with an event of its own than inline in a bag (§3.2, §3.4).

#### Versioning

`lanes` is optional and its absence has a meaning, no lanes, so its addition does not bump `v` (§5). A reader written before this section ignores the field, and its riders ride the object's faces with nothing to hold them, which is correct, only less kind.

(Non-normative: `decks/lane-reference.mjs` implements this section: `readLanes` and `readLane` read the field, naming the reason each dropped lane is dropped; `laneFrame` gives the forward, up, right and left at any point along a lane; `laneEdges` gives its edges there as `[-left, right]`, null for no edge; `nearestOnLane` and `nearestLane` find which lane a rider is on; `canonicalLane` writes a lane as a publisher does. `decks/lane-vectors.json` holds the cases, generated from the reference by `decks/lane-vectors.mjs`, which with `--check` checks the file against it: every kind of malformed lane, null edges, left and right on a road, a wall and upside down, a split, and a sheet ridden on both faces. The shape of a lane is the one ONOSENDAI's preview track code holds (`src/lib/track/laneData.ts`), where a kit piece makes its lane from its own sections: a point every two gibsons down the middle of its deck, each half-width the flat plus any curl on that side. That code does not yet read a null half-width. ONOSENDAI's first vehicle to read lanes feels no pull below 32 gibsons a second, fades it in up to 64, and grows it with the square of the speed to full at 128; its guard rail acts in a band half a gibson wide inside each edge, only while a rider slides toward the edge without steering into it, and each correction costs a little speed, so a clean line is the fast one. Those numbers are that vehicle's, not this format's.)

## 2. Model space (normative)

An object is built in a right-handed frame with Y up, which is the glTF and three.js convention:

| Axis | Direction |
|---|---|
| `+X` | right |
| `+Y` | up |
| `+Z` | toward the viewer |

This is stated first and in normative language because being silent about it is the most common way a small format fails. STL never specified color and two vendors filled the hole incompatibly. PLY never registered its property names. glTF left "forward" undefined for years while being an ISO standard. Niantic's SPZ shipped in 2024 without saying which axis is up, and someone had to open an issue to ask.

**Version 1 and version 2 differ by one sign and one color encoding, and by nothing else.**

| `v` | Z points | A reader |
|---|---|---|
| `1` | away from the viewer | MUST negate every Z on read, which renders the object exactly as its author built it. Its colors are literal triples (§1.3) |
| `2` | toward the viewer | reads the positions as written. Its colors are palette indices (§1.3) |

Version 1 is the convention this format had while it lived only inside Cyberspace, where `+Z` is the direction of the black sun. Every object published before this document exists under it, and negating Z on read is what keeps those objects looking as they always have. A publisher MUST write `v: 2`; `v: 1` is for reading what already exists.

The flip was made deliberately and once. Carrying Cyberspace's own axis convention into a format meant for anyone would have charged every exporter and importer, forever, for a mirroring that only Cyberspace needs. Cyberspace applies it where it belongs, in the one renderer that places an object into its world, rather than in every tool that ever writes one.

A mirror turns every front into a back (§1.4). A reader or tool that carries an object through one, whether converting into a left-handed frame or placing an object into a world drawn with an axis negated, MUST reverse the order of every face in the same step, or read the front in the frame of §2 before mirroring. A rotation keeps every front a front. The version 1 negation needs no reversal: §1.4 reads the front after it, and version 1 winding was never authored.

A Blender exporter therefore maps Blender `(x, y, z)` to SNO `(x, z, -y)`: Blender is Z-up and right-handed, SNO is Y-up and right-handed, and the negation is what keeps the frame right-handed rather than mirroring it. §7 returns to this.

---

## 3. Carrying an object in a nostr event (normative)

### 3.1 A standalone object: `kind 33331`

An object stands alone as a `kind 33331` event whose `content` is the payload of §1, serialized as JSON.

| Tag | Required | Meaning |
|---|---|---|
| `d` | yes | the object's identifier, chosen by its author and stable across edits, and never empty. The workshop's own id for the object serves |
| `name` | no | `["name", "<name>"]`, a copy of the payload's name for a client that reads an event's tags without parsing its `content`. It is metadata and nothing more: NIP-01 relays index only single-letter tags, so a relay cannot filter on it |
| `alt` | no | a description for clients that cannot render an object (NIP-31) |

`33331` falls in `30000..39999`, which NIP-01 defines as **addressable**: relays keep the newest event per `(pubkey, kind, d)`, so an author edits an object in place by republishing it under the same `d`. That is the right class for a thing someone iterates on in a modeling tool, which is what an object is.

**The `d` tag is required, and a reader refuses an object without one.** A publisher MUST write a `d` tag with a non-empty value on every `kind 33331`, hidden ones (§3.4) included. A reader MUST refuse a `kind 33331` that has no `d` tag, or whose `d` tag has an empty value, and MUST NOT read its content; where an event carries more than one `d` tag, the first is the one that counts, as NIP-01 reads it. The reason is the address. NIP-01 keys an addressable event by its kind, its author's pubkey and its `d` value, and the former NIP-33 text, which is still how relays such as strfry behave, treats a missing `d` as the empty string. Every `d`-less `kind 33331` from one author would therefore share the single address `33331:<pubkey>:`, and each one published would silently replace the one before: an author who made three objects that way would find one, and nothing would say where the other two went. Refusing them on read makes the mistake visible at the first publish rather than at the second.

It costs something, and the cost is worth stating plainly rather than discovering later. Reactions (NIP-25), zaps (NIP-57) and comments (NIP-22) reference an event id, and an address resolves to whatever its author last published, so a payment made against an object can end up pointing at content that changed after it. An application that needs an object to be immutable, because it was paid for or because it was hidden somewhere and must stay as it was found, uses the bag item of §3.2, whose kind is regular.

**Exactly one kind, never two.** NIP-71 shipped both a regular and an addressable video kind and it is widely regarded as a mistake. There is no regular twin of `33331` and there should never be one.

A client that receives a `kind 33331` event whose content fails §1.9 MUST NOT render it and SHOULD say why rather than failing silently.

### 3.2 Inside a bag

An object hidden at a place is an entry in a `kind 33330` bag, exactly as `CYBERSPACE_V2.md` §7.6 describes entries. It is carried in one of two ways of its own, or in a sealed entry (below):

- **Inline:** an item, a `kind 3330` event, signed or unsigned, with the payload of §1 in its `content`. It MAY carry a `C` tag, which then MUST lie inside the bag's region or its twin in the other plane (`CYBERSPACE_V2.md` §7.6, Planes). This is how every object was carried before 2026-09-24 and it stays the right way for small ones. Its payload MAY carry the objects it places, in its `objects` table (§1.10). Those carried objects are then sealed with the bag, together with the rest of the item.
- **By reference:** a reference entry (`CYBERSPACE_V2.md` §7.6) naming the object's own `kind 33331` event (§3.4): `["a", "33331:<pubkey>:<d>", "<relay hint>", "<coord_hex>"]`, which follows the object as its author edits it. `33331` is addressable, so an `e` reference to it would stop resolving as soon as its author replaced it (`CYBERSPACE_V2.md` §7.6); a reference to an object uses `a`. No `kind 3330` event is involved. A `pubkey` in the address that differs from the bag's author is not a reason to reject: placing another author's object is a placement. A reader MUST fetch the referenced event and read the object from it as §3.4 says; a reference that cannot be fetched is a missing entry, dropped like an item that fails to verify, and a client SHOULD say so rather than say nothing was found.

A third form exists for every kind of entry: a `kind 3330` item carried whole in a sealed entry, a `kind 33335` event that a bag names by an `a` reference (`CYBERSPACE_V2.md` §7.6, Sealed entries). A publisher SHOULD carry an object by reference as its own `kind 33331` event, as above, rather than in a sealed entry, because that form is smaller and every reader that follows references reads it. A publisher MAY use a sealed entry, for example to keep a placed item exactly as it was placed, with its own signature and id. A reader MUST accept all three forms.

A publisher SHOULD carry a large object by reference: a bag is one event shared by everything hidden at a place, and by reference it stays small whatever the object costs. What counts as large is the publisher's judgment against the relays it publishes to (§1.8); the format draws no line. A publisher MAY carry a small object by reference too, when it wants the object to have an event of its own. (Non-normative: ONOSENDAI and cyberspace-mcp carry an object by reference when its serialized payload is over 16,384 bytes, roughly a few hundred vertices, and inline otherwise.)

`3330` is regular, and deliberately so. An item in a bag is a thing someone hid at a place and someone else found there; it must be exactly what it was when it was found, and its id must keep meaning what it meant. The same payload therefore travels under two kinds according to what is being done with it: `33331` for an object its author is still working on, `3330` for one that has been put somewhere. That is two containers for one format, not two ways of writing the format. A reference follows a `kind 33331` object as its author edits it; an object that must stay exactly as it was found is carried inline as a `3330` item, the one form no later edit can reach.

### 3.3 As an avatar

An avatar event (`kind 11333`, `CYBERSPACE_V2.md` §8.10) carries an SNO payload in its `content`, or empty content for the default avatar. That section limits the content to 131,072 bytes; the limit counts the avatar's own content, its objects table included (§1.10), while an object it places by reference is fetched as any placed object is. The rules below say how a reader draws what it carries.

**An avatar is drawn opaque.** A reader MUST ignore `opacity` (§1.11) in an avatar's payload, and in every object the avatar places (§1.10), and draw the avatar fully opaque. An avatar is how one person knows another is present, so a translucent avatar would be a way to move unseen through a shared space.

**An avatar never stops or throws a walker.** A reader MUST ignore `constrain` (§1.12), `bounce` and `springboard` (§1.13) in an avatar's payload, and in every object the avatar places (§1.10). An avatar is a person, not a wall or a trampoline: one standing in a doorway would shut it for every walker whose client honors the field, and one that moves would carry a wall about with it, through which nobody could follow.

**An avatar has no point size and no glow.** A reader MUST ignore `pointsize` (§1.15) and `glow` (§1.16) in an avatar's payload, and in every object the avatar places (§1.10), and draw an avatar's points at its own size, without a glow. A point as large as its author likes, or a light or a fog reaching sixty-four units from every vertex, would let an avatar take far more of everyone's screen than its shape does.

**An avatar has an eye.** A client that shows its viewer the world from inside the viewer's own avatar SHOULD look from the avatar's `eye` (§1.17), or from the automatic eye when it has none, and SHOULD give its default avatar an eye by the same rule. The eye moves only that viewer's camera: nobody else draws it, and it changes neither where the avatar stands nor how it faces.

**An avatar has a front and a facing.** An avatar's front is its `-Z` in the frame of §2 and its top its `+Y` (§1.18). A client that turns an avatar to face the way it moves turns it as its payload's `face` says: along its path, or upright to the client's own viewer. The facing is how one viewer's client draws the avatar, and it changes nothing about where the avatar stands. A `face` on an object an avatar places is not read; only the worn payload's own is.

**An avatar stands on the ground.** An avatar's origin is the point of it that touches the ground. A client SHOULD draw an avatar with its origin on the first face that stops a walker (§1.12) within one gibson under the center of the avatar's gibson, a face exactly one gibson under it included, and, when there is no such face, on the floor of the avatar's gibson, half a gibson under its center. This is where the avatar is drawn and nothing more. The avatar's coordinate is a whole gibson, and a walker is still a point at the center of its gibson, from which every wall, floor and step is tested (§1.12). An author builds an avatar standing on its origin: feet, wheels or the bottom of a hull at Y `0`, the rest above it.

(Non-normative: an avatar drawn at the center of its gibson stands up to a gibson above a floor that is not on a gibson's center, and a whole gibson above the top of anything built on whole units, since a walker never lands on a face. Drawing the origin on the surface keeps every avatar's feet on what it stands on, wherever between gibsons that is. A client that moves its viewer smoothly between gibsons, as ONOSENDAI's WALK does, draws the origin on the surface under the drawn point in the same way. A face that stops no walker holds no avatar up, as it holds no walker. Over an object whose `origin` is `"corner"` (§1.21), the tops of shapes built on whole units lie on the floors of gibsons, and an avatar drawn at the center of its gibson floats half a gibson above them.)

**An avatar has no `origin`.** A reader MUST ignore `origin` (§1.21) in an avatar's payload, and in every object the avatar places (§1.10). Where an avatar's origin is drawn is set by the rule above: on the ground under the avatar's point.

**An avatar's groups are kept, never read.** A client draws an avatar exactly as it would without its `groups` (§1.19), which are for whoever edits it.

**An avatar never moves by itself.** A reader MUST ignore `anim` (§1.14) in an avatar's payload, and in every object the avatar places (§1.10), and draw the avatar at its rest pose. An avatar is how one person knows where another stands, and a slide or an orbit of up to 4,096 units would draw the person somewhere they are not.

### 3.4 A hidden object as its own event

**A hidden object carried by reference is a `kind 33331` event whose payload is encrypted to the place.** It is the standalone container of §3.1 with two differences, and it follows the convention for partially encrypted events that Fanfares' NIP FF-1 sets out, so any client that understands that convention understands this event without knowing what Cyberspace is.

| Field | Content |
|---|---|
| `content` | a **preview** for clients that cannot open it. It SHOULD say that the object is encrypted to a location in cyberspace and name a client that can find it, for example: `This object is hidden at a place in cyberspace. Find it with ONOSENDAI: https://onosendai.tech` |
| `["encrypted", "aes-256-gcm", "<ciphertext>", "cyberspace:region"]` | exactly one. The ciphertext is the payload of §1, serialized as JSON, encrypted with the bag's region key (`CYBERSPACE_V2.md` §7.2) under the bag's own cipher and byte layout (`CYBERSPACE_V2.md` §7.6: AES-256-GCM, 12-byte nonce, 16-byte tag, `nonce || ciphertext || tag`, base64). The fourth element stands where FF-1 puts a key service URL. FF-1 allows a key-derivation marker there instead of a URL, and `cyberspace:region` is such a marker, for a key computed from a place rather than served: a reader MUST NOT make a network request for it |
| `d` | the object's identifier, chosen by its author and stable across edits, as in §3.1. It MUST NOT be derived from the location. (Non-normative: ONOSENDAI and cyberspace-mcp write a fresh random `d` for every placement, so two places holding the same object are two unrelated events and cannot be linked by their tags.) |
| `name`, `alt` | MAY be present, as in §3.1, and MUST NOT reveal the location |

**The event MUST carry nothing that says where the object is.** No `C`, no height tag (`H`, or the `h` of `CYBERSPACE_V2.md` §8.6), no hint and no sector tag: those belong to the bag, which is what the region key protects. The event is a locked box in plain view; the bag is the note that says where the box stands and is readable only there.

**One key opens the place and everything referenced from it.** The object is encrypted with the same region key that opens the bag, so a reader that has opened the bag opens every object it references with the key in hand, and a reader that has not can open neither. The cost is that the object is tied to the region: moving it to another place means re-encrypting it. A per-object key carried inside the bag would lift that and let one event be referenced from several places; §8 records it as open. A chest's sealed look (DECK-0004 §3.6) is a hidden object of this form, encrypted with the key of the bag that holds the chest, and named from the chest's `look` tag instead of from the bag.

**It may carry what it places.** The payload MAY carry the objects it places, in its `objects` table (§1.10). The carried objects are encrypted together with the payload, under the same region key. The table counts toward the size of this event, not toward the size of the bag.

**It may place sealed parts.** The objects it places MAY be hidden objects of their own, sealed with the same key (§1.10, **Sealed parts**). A large build is hidden this way in pieces, each signed and published as its own event.

**No ref tags in the clear.** A hidden object MUST NOT carry `a` or `e` tags that name the objects it places or carries, such as `["a", "33331:<pubkey hex>:<d>"]`. The event's tags are not encrypted. Such tags would reveal the addresses that its encrypted payload and its objects table keep private. A reader takes the placements from the decrypted payload in any case (§1.10).

**Validation is the same.** A reader that decrypts a referenced object and finds it fails §1.9 drops the entry, exactly as it drops an inline item that fails, and SHOULD say that the object was found and refused rather than that nothing was found.

**Why a partially encrypted `kind 33331` and not a wrapper kind.** The object keeps its kind, so a query for `kind 33331` returns hidden objects too, as previews; a client that knows nothing of this DECK shows the preview, which is the sentence above pointing at a client that can find the object; and the shape is already implemented in clients that follow FF-1. A wrapper kind (an application-specific event carrying the ciphertext) would hide the object from every one of those. Entries of other kinds have no such form of their own, and feed clients would show some of them as public notes or files, so `CYBERSPACE_V2.md` §7.6 defines one wrapper kind for them, the sealed entry (`kind 33335`). An object keeps this form.

**An object for sale names a key service instead of a place.** Element [3] MAY instead be an FF-1 key service URL: an `https` URL of an endpoint that issues keys, such as Fanfares' `https://api.fanfares.live/request-key`. Such an object is sold, not hidden at a place. No bag references it, no region key opens it, and a reader obtains its key by requesting it from that service as FF-1's key retrieval describes (a NIP-98 request naming the object's `naddr`), usually after paying for it, then decrypts element [2] and reads and validates the payload exactly as above. The rest of this section holds unchanged: the ciphertext is the payload of §1 under the same byte layout, and the event carries nothing that says where the object is, because it is not anywhere. A reader that does not implement key retrieval treats the object as sealed and shows the preview, as it would for any key source it cannot use. Fanfares defines the full event, including its price, payment tags and preview images, in its NIP FF-2, section "3D Object (kind 33331)".


### 3.5 Crediting a copy

**A copy of someone else's object names the object it was copied from.** Two things make a copy. A placement that carries another author's payload inline (§3.2) instead of referencing it, so that what was built stays exactly as built (the shape stays as built; its `constrain` is the copier's to set, §1.12). And a remix: a copy taken into a workshop, edited, and published under the editor's own key as a new `kind 33331` with a `d` of its own. Either way the original's author made the shape, and the copy says so.

**Every copy and every remix carries the quote tag of NIP-18 naming the original's address, except as below:**

```
["q", "33331:<original author pubkey>:<original d>", "<relay hint>"]
```

The relay hint is a relay the original was seen on, and MAY be empty. A copy carries exactly one `q` tag for the object it was copied from; a copy of a copy names the object it was copied from, not the first one in the line, because that is the one its author saw.

**A public remix also carries a `p` tag naming the original's author.**

```
["p", "<original author pubkey>"]
```

That is what makes the author's clients tell them their object was remixed. "Public" means published as its own `kind 33331` for anyone to read (§3.1). A copy sealed inside a bag (§3.2), an inline item or anything else only the region key opens, MUST NOT carry the `p`: a notification would point the author at a hidden placement, and a hidden placement is only for whoever finds it. The `q` inside the seal is as private as the item it credits.

**A reader MAY show the credit and SHOULD NOT treat it as anything else.** A `q` tag says where a shape came from. It places nothing, it is not fetched to draw the object, and an object whose `q` names something that no longer exists is drawn exactly the same.

**Why `q` and not `a` or `e`.** On a `kind 33331`, an `a` or `e` tag already means "this object places that one" (§1.10): a publisher writes each placement there so a relay can answer "what places this object". A credit written the same way would read as a placement, and a query for everything that places a tile would return everything copied from it. `q` is the standard tag for "this is based on that", relays index it like any single-letter tag, so "what copies my object" is one query (`#q`), and it means nothing else on this kind.

**Why the address and not the event id.** The credit is for the object, which its author may go on editing, not for the version that happened to be copied. The copy's own payload already holds that version.

**A large copy carried as its own hidden event carries no credit in plain view.** A copy too large to carry inline goes out as a hidden object of its own (§3.4), and every tag on that event is public. A `q` there would tell anyone which object is hidden somewhere, which is as much a spoiler as a hint, so it is left off. A rule for carrying the credit inside the seal is open (§8).

### 3.6 Where a portal leads: the `portal` tag

A portal (§1.20) leads where the event that places it says. In Cyberspace that event is the hidden item, the `kind 3330` of §3.2, and it says so with one tag:

```json
["portal", "d3a41f0c9b27e6584c1a0f9e3b72d6c85e1f4a09b3c27d6e8f150a4c9e2b7d61", "Upper deck"]
```

That item's portals lead to that coordinate, and the place is called "Upper deck".

| Element | Meaning |
|---|---|
| `"portal"` | the tag's name |
| destination | a Cyberspace coordinate (`CYBERSPACE_V2.md` §2): 64 lowercase hex characters, whose lowest bit names the plane. A reader MAY accept uppercase hex |
| label | OPTIONAL. What a client calls the destination, at most 32 Unicode code points, which a reader truncates to its first 32 (never inside a code point). Absent or empty means none |

**It covers the whole build.** The tag is on the item, and the item places one object: the tag applies to every portal in that object's build, the object itself or any object it places, at any depth (§1.10). A frame that places a portal surface is hidden as one item with one tag, and its window leads there.

**One way.** A portal leads one way: from where it is to its destination. Nothing at the destination answers it. A walker who comes out at a destination with no portal there has arrived, and that is all. To come back, a builder places a second portal at the destination whose `portal` tag names the first one's place. Two portals that each name the other's coordinate are a pair. They name each other by coordinate and never by event id, since neither event can name the other's id: each id covers the other's tag. A return portal is found the way any hidden object is found, by reaching its place.

**Entering.** A walker that enters a portal (§1.20) whose item has a `portal` tag is offered a move to the destination.

- The move is an ordinary hop, or a route of hops and sidesteps, proved and signed like any other (`CYBERSPACE_V2.md` §4, §6). There is no shortcut and no teleport: a portal saves the walker the aiming, never the work. A client MUST NOT move a walker to a destination without that work, and nothing in a chain says that a move began at a portal.
- A client SHOULD ask before it starts the move, saying where it leads and roughly how long the work will take, since the work costs the walker time and power.
- A walker who arrives through a pair is inside the box of the portal at the far end. A client MUST NOT offer that portal until the walker has left its box, or the two would offer each other forever.
- A portal can only be entered in the walker's own plane. Its destination may be in either plane: the move lands in the plane the destination names.

**Where the tag lives.** The item is sealed in its bag with everything else (`CYBERSPACE_V2.md` §7.6), so only someone who opens the bag learns where its portals lead. An object hidden by reference (§3.4) is a `kind 33331` event whose tags anyone can read, so it has no sealed place for the tag. A client SHOULD hide a portal's placement inline, and MUST NOT write a `portal` tag where anyone can read it.

**Only the hidden item says.** A reader takes the `portal` tag only from the hidden item, the `kind 3330` that places the object at its place (§3.2), sealed in its bag or sealed entry. It never takes one from a public `kind 33331` (§3.1), from an object hidden by reference (§3.4), or from the author's own object that a live link places: those tags are the object's, anyone can read them, and the object is placed in many places. A portal placed any of those ways leads nowhere.

**Read, never a reason to reject.** A `portal` tag whose destination is not a coordinate is read as absent: the portals are windows that lead nowhere. Where an item carries more than one, a reader reads the first and only the first, even when the first is malformed and a later one is not: the item then leads nowhere. A reader that does not know the tag sees an ordinary object.

(Non-normative: `decks/sno-reference.py` reads the tag as `read_portal_tag`, and its self-test carries a read case for each rule above.)

**Why nothing is drawn at the destination (non-normative).** A client could draw the far end of every portal at its destination, so that a walker who arrives sees a way back. It does not, for two reasons. What it drew would be no event: no one hid it, no one can find it, and other clients would not draw it. And it would draw into someone else's place, a window hung in a space whose owner never chose it. A client MAY mark the moment of arrival, for its own walker only, for example with a faint ring that fades, and draw nothing that lasts.

**Why the tag is on the item and not in the payload (non-normative).** A payload goes wherever a copy of it goes: into a workshop, onto the clipboard, into another bag. A destination written in it would follow every copy, and a builder who copied a portal surface for a new course would find it leading to the old one. On the item, the destination belongs to the one placement that was hidden there, which is what it describes.

**What it costs.** About ninety bytes for a tag with a short label, sealed in the bag.

---

## 4. Rendering (normative where it says MUST)

A client MUST NOT render an object that fails §1.9.

A client SHOULD render all three modes; a client that renders only `points` still shows every object, except one whose author made it draw nothing of its own (§1.11, §1.15), which is why the vertex list is the one required part of the format.

**Shading is decided here rather than left to taste**, because per-vertex color forces the question and implementers who are not told will answer it differently, which makes the same object look like two objects.

The default reading of an SNO is **unlit**: a face takes its color by interpolating its three vertices, and no light in the scene changes it. This is not an absence of a material, it is a named one: it is what glTF ratified as `KHR_materials_unlit` with a `COLOR_0` attribute, for exactly this kind of content.

A face that carries its own color (§1.4a) is filled with it flatly, and there is nothing to interpolate or average: the seam between two such faces is exact, which is the whole purpose of the field.

A client MAY light an object instead, and many will, because a lit object sits better in a lit scene. A client that lights an object MUST derive its normals per face, flat, from the triangle's own vertices, pointing out of the face's front as its winding gives it (§1.4); the back is lit as the other side of the same face. A client MUST NOT synthesize smooth normals by averaging across shared vertices: an object with no normals is faceted, an author who wanted a smooth surface has no way to say so today (§7.2), and a reader that smooths one anyway is deciding for them.

A client MUST NOT invent geometry: no subdivision, no smoothing that moves a vertex, no hole filling. The lattice is exact and a renderer that moves a vertex has broken the one guarantee the format makes. A motion (§1.14) does not break it: it moves the whole object, and everything it places, rigidly, so no vertex ever moves relative to another.

**Translucency** (§1.11). A client SHOULD draw an object whose opacity is from `1` to `99` blended over what is behind it at that opacity; a client that cannot draw translucency MAY draw it opaque (§1.11). An object at `0` is left out, below. The default reading stays unlit: opacity changes how much of a face is drawn, not what color it is, and a client that lights objects lights a translucent face exactly as it lights an opaque one.

What follows is advice rather than requirement. It is how renderers in common use draw translucency correctly, and it is written down so an implementer does not have to find each failure on their own.

- A translucent object does not write depth, so what lies behind it and is drawn after it still shows through.
- It is drawn after every opaque object, so nothing opaque behind it is painted over it. Translucent objects are ordered back to front by their distance from the viewer. The triangles inside one object need no sorting: an object has one opacity, and layers of one color at one opacity blend to the same result in any order. An object whose colors vary and which overlaps itself may show its layers in a different order as the viewer moves; that is accepted as the price of not sorting triangles.
- Both sides of every face are still drawn (§1.4), and one draw of both sides together is enough. (Some engines draw a translucent two-sided surface as two passes by default, the backs and then the fronts. For this content the second pass buys almost nothing, and in at least one engine it cost an allocation for every object on every frame, which a scene of a few hundred objects turned into gigabytes a minute.)
- A client that runs a post-processing pass keyed on what was drawn (a glow, an outline) should check that a translucent surface does not change how the things behind it are treated, only how they look.

**Opacity `0`** (§1.11). A client SHOULD skip drawing the faces, edges and points of an object at an opacity of `0` rather than draw them at no opacity: the result is the same, and nothing is spent on it. Its glow is drawn at its own glow strength (§1.16).

**Point size and glow** (§1.15, §1.16). A client SHOULD draw a point of a given `pointsize` as a round disc facing the viewer, and a glow as §1.16 describes, `light` added to what is behind it and `fog` laid over it. What follows is advice, from building one.

- A graphics processor's native points are capped in size, at 64 device pixels on some common devices, which is only about 21 CSS pixels on a screen of three device pixels to the CSS pixel. Large points and every glow are better drawn as quads that face the viewer, one per point, drawn together in one call.
- One blend serves both words: the color times the glow's strength at that pixel, added to what is behind it times one minus an alpha, where the alpha is that strength for `fog` and `0` for `light`.
- A glow's cost is the screen it covers, not how many there are: a few hundred glows the size of a thumbnail cost a phone more than thousands the size of a pixel, and a viewer standing inside a fog cloud can be covered by every glow in it at once. A client SHOULD limit the total screen its glows cover, cap the size of each on screen, draw the nearest first, and fade a glow out as the viewer comes inside it. §1.16 allows all of these.
- A glow is already light. A client that runs a post-processing pass keyed on what was drawn, such as a bloom that brightens whatever is not black, should check that a glow is not counted twice, since a pass of that kind would turn a pale fog into glare.
- A glow that meets an opaque face reads better when it fades out where it touches the face than when it is cut off in a hard line.

A client MUST perform welding, deduplication and any equality test on the integer lattice rather than on floats derived from it (§1.2).

---

## 5. Versioning and extension (normative)

`v` is `1` or `2`, and a reader MUST support both and reject anything else. A version bump means the meaning of an existing field has changed, which is exactly what happened between the two: `v: 2` reads its Z as written and `v: 1` has it negated (§2). Nothing else differs, and nothing else should ever differ by so little: two versions are a cost, and this one buys a format that every other tool can read without a special case.

A reader MUST ignore fields it does not recognize rather than rejecting them. This is what allows an optional field to be added without a version bump, and it is how `extent`, `ticks`, `up`, `spin`, `palette`, `facecolors`, `refs`, `parts`, `opacity`, `constrain`, `objects`, `anim`, `pointsize`, `glow`, `eye`, `face`, `groups`, `portal`, `origin`, `bounce`, `springboard` and `lanes` were each added to a format already in use: an older reader sees an object with whole-unit positions on a grid of 8, unoriented, in the built-in colors, every face interpolating its corners, placing nothing, fully opaque, stopping no walker, carrying no other objects, throwing nobody, at rest, with its points at the reader's own size, with no glow, and, when worn, with its eye at its origin and turned the way that reader always turned avatars, with no groups for an editor to offer, with no window, with no lanes to ride, and, when hidden, drawn from the center of its gibson, and draws something correct rather than nothing.

An extension that changes how an existing field is interpreted MUST bump `v`. An extension that adds a field whose absence has a well-defined meaning MUST NOT.

**`colors` changed meaning inside `v: 2`, once, and that will not happen again.** On 2026-09-16 `colors` went from three numbers per vertex to one palette index (§1.3), which by the rule above should have made a `v: 3`. It did not, and the reason is stated here rather than hidden. Three objects carrying this format existed in the world at that moment, counted by querying five relays for `kind 33331`, and all three were published by the authors of this document. An addressable event is replaced in place by its author, so all three can be reissued by the people who wrote them. The rule protects readers, and there were none but us. A third encoding would have cost every implementer forever to spare two people an afternoon.

The rule applies from that date without exception, because from that date the format has readers who are not its authors.

Anyone implementing this deck should treat `v: 2` as meaning the palette-indexed form. A `v: 2` payload whose `colors` are triples predates this. A reader MAY reject one, and a reader that would rather be generous MAY read the triples literally the way §1.3 reads a `v: 1` payload's; neither is required, because the three that exist belong to the authors and a bag's encrypted shards are readable only by the identity that hid them, whose client is updated in the same release.

**The palette is the extension point that should keep `v` at 2 from now on.** A new set of colors is a new name in the `palette` field, or an `nevent` to one published as its own event (§1.3a, §1.3b), and neither needs a version bump. An older reader meeting a name it does not know rejects rather than drawing wrongly; one meeting a reference it cannot resolve draws in the built-in, which §1.3b makes explicit. That is the shape every future color change should take, and it is why the color space is a field rather than a version.

---

## 6. Security considerations

**Resource exhaustion.** Since 2026-09-24 the format sets no ceiling on vertices or faces (§1.8). The defense has three parts. The relay's event size limit bounds every payload before a reader sees it. The nesting bound of §1.10 bounds how much a reader fetches. The bounds that a reader MAY set on how many placements it draws and how many distinct objects it reads (§1.10) bound how much it draws and holds. A reader MUST size its buffers by counting the arrays it was actually given, never by trusting a length field, and this format has no length fields for exactly that reason. A reader that draws objects from strangers MAY refuse to draw one larger than it can hold, as it would refuse an image too large to decode; that is a client's limit, not a rejection under §1.9.

**Groups cost a reader a bounded amount of work.** A run in a group's list of indices (§1.19) is checked against the length of its list before it is expanded, and the indices of every list ascend strictly, so no one group holds more members than the object's own lists, however its runs are written. A payload can still hold many such groups, so a reader stops once the groups it has read hold 16 times as many members as those lists, counting them from the runs before it expands anything, and an editor keeps groups as runs until its author opens them. Reading groups is therefore never more than a small multiple of reading the object. A malformed group is ignored, so groups can never make an object undrawable, and they change nothing that is drawn.

**Crashes from bad indices.** §1.4 and §1.9 exist because a face index past the end of the vertex list is undefined behavior inside most graphics libraries, surfacing far from the event that caused it. Validate before rendering, always.

**Objects are not attribution.** A `kind 3330` event inside a bag may be unsigned (`CYBERSPACE_V2.md` §7), in which case its `pubkey` is a claim and a client MUST NOT present it as verified authorship.

**Screen real estate is a resource.** An object drawn in a shared space is seen by people who did not ask for it. Cyberspace's answer for avatars is a limit on their size on the wire, relays that limit how often one identity replaces its avatar, and viewers who mute or decline to draw what they do not want (`CYBERSPACE_V2.md` §8.10). Any application that renders objects from strangers without a cost or a filter should expect to be flooded, and the format cannot solve that for it. A glow (§1.16) can cover far more of the screen than the object that casts it, and costs a reader for every pixel it covers. That is why §1.16 lets a reader limit how many glows it draws and how much of the screen they cover, and lets a viewer turn them off, and why an avatar ignores it (§3.3).

**Translucency does not hide** (non-normative). An object with an opacity below `100` does not occlude what is behind it, at any opacity: in a test render at `70`, an object hidden beneath translucent water showed as plainly as if the water were not there, only tinted. No opacity short of `100` hides anything, and an object at `0` hides nothing at all. The same is true of an object drawn in `points` or `lines` mode, which never hid what was behind it, and of a glow (§1.16): a `fog` looks as if it covers what is behind it, and a reader that draws no glow, or fewer glows than an object asks for, shows everything there. An application that relies on enclosure to keep something out of sight, such as a maze whose rooms are sealed so that what is in one cannot be seen from another, or a vault, has to treat every such object as enclosing nothing, whether or not that application's own reader draws translucency, since other readers will, and should check its enclosure against the opaque `solid` objects alone. Each placed object is judged by its own opacity and its own mode, not its parent's (§1.10): a translucent pane placed inside an opaque frame encloses nothing, and an opaque wall placed by a translucent parent still does.

**A constraint is not a wall** (non-normative). A walker held by `constrain` (§1.12) is held by its own client and by nothing else. A visitor whose client ignores the field, or who simply jumps, is through it, so a constrained object protects nothing: a vault whose walls are set to `"all"` is exactly as open to a determined visitor as one without, and what keeps its contents out of sight is enclosure, above, and what keeps them unread is encryption (§3.4). The field is a way to make a space feel built, not a way to keep anyone out.

**An object nobody can see** (non-normative). An object at an opacity of `0` (§1.11), or in `points` mode with a `pointsize` of `0` (§1.15), draws nothing of its own on the screen, and nothing at all without a glow. It is still in the space: it can be placed around a viewer, a selection can land on it, and, if a client honors its `constrain`, it stops a walker (§1.12), which is why a client hints where a walker meets it. It never counts toward enclosure. This is the trap §1.11's old floor of `10` was there to prevent. It was taken away so that a light or a fog can be cast without a point, and a client answers the trap instead by showing such objects to their authors in an editor, by hinting where a walker meets one, by letting a viewer choose whose objects it draws and honors (below), and by keeping a walker a way out that is not walking.

**A walker can be shut in.** An object can be hidden around a place where someone stands, and an object's setting can change while a walker is inside it. A walker inside a closed constrained object can then walk nowhere, since every way out crosses a face. A client that constrains its walker SHOULD therefore always leave it a way out that is not walking: a jump, a planned route, or a way to stop honoring the field for itself. ONOSENDAI's way out is HOP, its jump to a chosen coordinate, which no constraint touches. Because anyone may hide an object anywhere, a client MAY also let its viewer choose whose objects it honors the field on, as it would choose whose objects it draws.

**Motion can harm a viewer.** A motion faster than two cycles a second is ignored (§1.14). That bounds how often a loop repeats, but it does not make strobing impossible, since a turning object with many spokes can flicker several times in one turn. The backstop is the viewer's own: a reader draws every object still for a viewer who has asked for reduced motion. A moving face is also one more way to reach a walker that stands still, which is why §1.14 asks a client to let a moving face pass through a walker that has nowhere to go.

**No code, no fetches.** An SNO payload is data. It names no URL, embeds no script, and requires no network access to render. A reader that keeps it that way inherits none of the attack surface that formats with external references carry.

---

## 7. What SNO leaves out, and why (non-normative)

Every omission here is deliberate, and each one has a reader who will miss it. This section exists so that a person deciding whether to implement SNO knows what they are not getting, and so that a future extension has somewhere to start.

### 7.1 The conversions an exporter must perform

A tool that writes SNO from a modeling package performs four conversions, and each loses something. An exporter author should know all four before starting.

| Conversion | What is lost |
|---|---|
| **Triangulation.** SNO has only triangles; modeling packages work in quads and n-gons. | The authored topology. A round trip returns triangles, so the model is no longer editable the way it was built. |
| **Axis change.** Blender is Z-up and right-handed; SNO is Y-up and right-handed. The map is Blender `(x, y, z)` to SNO `(x, z, -y)`. | Nothing, if the negation is not forgotten. Dropping it turns the map into a reflection and publishes every object mirrored, which is invisible on a symmetric object and obvious on everything else, and turns every face inside out (§1.4), which is obvious on everything. Both frames are right-handed, so no mirroring is required or wanted (§2). |
| **Quantization to the lattice.** Float positions become integers on a 1/120 lattice. | Real precision. See below. |
| **Decimation, if the exporter chooses it.** | The format sets no ceiling (§1.8); an exporter decimates to what its relays take and its readers draw well. When it does, this is the one loss that changes the art rather than the numbers. |

**The precision budget, stated plainly, and it is better than it looks.** One unit is 120 ticks, which is log2(120) = 6.91 bits. A grid at the default extent of 8 is 1,920 ticks across, about 10.9 bits of resolution per axis; at an extent of 64 it is 15,360 ticks, about 13.9 bits; at the maximum extent of 4,096 it is 983,040 ticks, about 19.9 bits.

The instinct is to call that low precision. It is not. Draco's encoder defaults to 11 bits for positions and 14 is the common production setting; gltfpack also defaults to 14. SNO's 13.9 bits at an extent of 64 sits directly on top of the number the rest of the industry ships, and a larger grid has more. At 19.9 bits the format holds more than a 32-bit float draws exactly once a model-view matrix is applied, and that is what sets the maximum (§1.8). SNO is not a low-precision format. It is a **fixed-window** format at industry-standard precision, and what it gives up is dynamic range rather than accuracy, which is exactly what the `unit` exponent exists to recover.

The lattice also buys something the float formats cannot have at any bit depth: exactness. Two objects authored to share an edge share it forever, on every implementation, and welding, deduplication and hashing are integer tuple comparisons rather than an epsilon that is always wrong somewhere.

**What things cost, for a sense of scale.** The budget is the relay's (§1.8), and it is not abstract:

| Object | Vertices | Triangles | Event, roughly |
|---|---|---|---|
| a cube | 8 | 12 | under 1 KB |
| a UV sphere at 32 by 16 segments | 482 | 960 | about 18 KB |
| one subdivision more | thousands | thousands | about 100 KB: the world's relay takes it, a stock relay does not |
| a scanned or sculpted asset | 10^4 to 10^7 | | megabytes; no relay in use takes it |

A few hundred vertices is one recognizable object at low poly; a few thousand is a detailed one. An exporter should show a live estimate of the event's size while modeling rather than let a relay discover it at publish.

### 7.2 What is genuinely absent, and what each would cost

None of these needs a version bump, because each is an optional field whose absence already has a defined meaning (§5).

| Missing | Why it hurts | Cheapest fix | Cost |
|---|---|---|---|
| **Smooth shading** | With no normals every surface is faceted, so a sphere reads as a golf ball | one object-wide boolean telling the renderer to average face normals at shared vertices | one field, no per-vertex data |
| ~~Per-face color~~ | **Added in §1.4a**, and made affordable by §1.3's palette index, which took a color from 21 bytes to 4. It was the one absence that made the format's own best style its most expensive | | |
| **Emission** | The one thing a glowing object needs, and Cyberspace is made of glowing objects. Points can glow now (§1.16), as a light or a fog around each point of an object in `points` mode; faces still cannot | an optional material block with an emissive flag and a strength | one small object |
| **Roughness, metalness** | The sliders every modeler reaches for after base color | two numbers in the same block | included above |
| ~~Alpha~~ | **Added in §1.11** as one opacity for the whole object, a percent, which every older reader ignores and draws opaque. Alpha inside the palette was the obvious place and the one place every existing reader would have rejected | | |

Of these, smooth shading and per-face color are the two that change what is possible rather than what is pretty, and per-face color is the only one that makes the budget go further rather than less far.

One apparent gap is not one. SNO has per-vertex color and no material, which is precisely the shading model glTF ratified as `KHR_materials_unlit` used with a `COLOR_0` attribute: do not light this, take the color from the vertices. That model exists for mobile, photogrammetry and stylized art, and it is named, specified and widely implemented. **SNO is `KHR_materials_unlit` with `COLOR_0`** is the one-sentence bridge to anyone who thinks in glTF.

### 7.3 What is out of scope

| Missing | Why it does not belong |
|---|---|
| **UVs and textures** | A texture is kilobytes to megabytes, so it must live outside the event as a URL or a hash. That ends the property that an SNO renders with no network access and no external attack surface, which is most of what makes it simple. |
| **Hierarchy and transforms** | Since 2026-09-24 these are `refs` and `parts` (§1.10): an object places others, and a scene is an object whose own geometry may be empty. What stays out is a scene graph richer than placement: constraints, parenting by name, per-instance overrides. |
| **Keyframed animation, armatures, shape keys** | Each needs per-frame or per-bone data that dwarfs the geometry. Rigid loops of a whole object on a shared clock are §1.14, and need no per-frame data at all. |
| **Level of detail** | Instancing is §1.10. Level of detail is not: one object is one mesh, and a reader that needs less draws less. |

### 7.4 What SNO has that the large formats do not

1. **Exact positions.** Integer lattice coordinates mean two objects authored to meet actually meet, on every implementation, forever. Float formats only approximately do, and the error depends on the order the exporter wrote the file in.
2. **It is the event.** No file to fetch, no hash to resolve, no second protocol, no host to go down. A relay that has the note has the object.
3. **No parser dependency.** `JSON.parse` and thirty lines of rendering, against a specification of a few pages.
4. **Readable and diffable.** An object can be reviewed in a pull request, hand-edited, and generated by a shell script.
5. **Per-vertex color is first class.** With per-face color it is the only coloring mechanism, so every reader supports both, where in the large formats vertex color is an option that half the pipeline ignores. Indexing it through a palette is what PLY does with `uchar` channels and what every indexed image format has always done, and it is why a color here costs four bytes rather than twenty-one.

---

## 8. Open questions

1. **A base unit outside Cyberspace.** `unit` is an exponent over a base the application defines, which is meaningless to a client with no such base. An optional field giving meters per model unit would make an object's real size portable, at the cost of a field that Cyberspace itself would never write.
2. **Whether a reader's limit is a relay bound or a client bound.** *Settled 2026-09-24: neither. The format sets no limit (§1.8); the relay bounds the event as it does every kind, and a client that cannot draw an object is a client's problem to solve as it solves it for a long article or a large image. Kept for the record; the earlier text follows.* This was once the question of whether 512 and 1024 were derived from anything; §1.8 now measures what fits, and at 32 bytes a vertex about 832 vertices with a color on every face would still clear a 56 KB budget. So the numbers are a deliberate reserve rather than a ceiling the event size forces, and the paragraph there says why the headroom was spent on face colors instead. What is not settled is which bound should set them. The size a relay will accept and the size a client can hold and draw are different limits that happen to be the same number today, and only the first is measured.
3. **There is no hard bound on how far a vertex may lie from the origin.** §1.8 puts the 4,096-unit bound on publishers and lets readers repair instead of reject, which is what ONOSENDAI does today: it grows the extent to fit, without a ceiling. That is safe for a client rendering its own author's work and unsafe as a general rule, since a payload of 512 vertices at 2^50 units is valid under this text and will produce a grid no renderer wants. Making the bound a reader obligation is a one-line change and would make the current client non-conformant until it is updated, which is why it is a question rather than a rule.
4. **A per-object key for a hidden object carried by reference.** §3.4 encrypts the object with the region key, which ties it to the place. A key of its own, carried inside the bag beside the reference, would let one large object be referenced from several places and moved without re-encryption, at the cost of a second key to lose.
5. **Whether `parts` should also allow a mirror.** Eight integers place and turn and scale; a negative scale step halves, it does not mirror. A left glove from a right glove needs one more flag or a second object. Left out until someone needs it.
6. **The rotation order.** §1.10 fixes X then Y then Z about the parent's axes. It is a convention, not a derivation; if a modeling tool in common use disagrees, the cost of matching it is one sentence now and every published object later.
7. **Crediting a large copy privately.** §3.5 leaves the credit off a copy carried as its own hidden event (§3.4), because that event's tags are public. Carrying it inside the seal would need either a field in the payload, which every reader would then have to ignore, or a second encrypted tag on the event. Neither is decided. A copy of another author's object carried in an `objects` table (§1.10) has the same problem in a different place. The copy has no event of its own that could carry a `q` tag. The event that carries the table is the parent's event, and its tags are public whenever the parent is public.
8. **A build too large to carry its objects.** *Settled 2026-11-22: the first alternative below, as sealed parts (§1.10), so that a build too large for one signature can be split into pieces (owner, 2026-11-22). Kept for the record; the earlier text follows.* An `objects` table counts toward the size of the parent's event (§1.10). A build whose carried objects together exceed what a relay accepts therefore cannot carry them. Two alternatives were weighed against the table and kept for later:
   - Seal each object as a hidden object of its own (§3.4), with the bag's region key and under a fresh `d`, and have the parent's `refs` name those events. This removes the size ceiling. Its cost is that it publishes one event per object per placement, and the number and timing of those events tie them to the bag.
   - Give each object a key of its own (question 4). This would let finders follow the object's author's edits without a new seal. Its cost is a key that, once handed out, cannot be taken back.
9. **Which side of an object is its front.** *Settled 2026-11-16: an avatar's front is its `-Z` in the frame of §2 and its top its `+Y` (§1.18), which is what ONOSENDAI already did. An object that is not worn needs no front, since no rule turns it toward anything; `spin` (§1.7) names a bearing for its `+Z` and is not a front. Kept for the record; the earlier text follows.* Nothing in this format says which axis an object faces along, and §2 names an undefined forward as the classic way a format fails. It matters most for an avatar: a client turns an avatar to face the way its owner moves or looks, and an eye written behind the avatar (§1.17) is behind it only if every client agrees which way it faces. ONOSENDAI turns an avatar's `-Z` in the frame of §2 toward the way its viewer looks. Fixing one axis for every reader is a one-line rule; which axis to fix is not decided.

## 9. Conformance and implementations

### 9.1 Conformance vectors

`decks/sno-vectors.json` is a set of test vectors for this document. Each vector is a whole nostr event that carries an object, together with the result a reader arrives at when it reads that event. The vectors exist so that an implementation in any language can check itself against the reference without porting the reference, and so that two implementations that both pass can be expected to draw the same object the same way.

**What a vector holds.** `event` is the event to read: a `kind 33331` (§3.1), a `kind 3330` bag item (§3.2), or a `kind 11333` avatar (§3.3). Events copied from relays keep their signatures. The others are unsigned and carry only their NIP-01 `id`, because the vectors test the object and not the signature. `palette_event`, when present, is the event a reader fetched for the payload's `palette` reference (§1.3b); when it is absent, the fetch failed. `expected` is the result:

| Field | Meaning |
|---|---|
| `valid` | `false` means a reader MUST NOT render the object. `rule` then names the rule of §1.9 that the reference cited, or the section, such as `§3.1`, when it is the event rather than its payload that is refused; `error` is the reference's message, which a reader need not match word for word |
| `status` | `object` when a payload was read; `hidden` for a `kind 33331` whose payload is sealed (§3.4), to a place or for sale; `default-avatar` for a `kind 11333` with empty content (§3.3) |
| `extent` | the extent after repair (§1.8) |
| `remainders`, `positions_ticks`, `positions` | `ticks` expanded to one remainder per vertex (§1.2), and every position in whole ticks and as an exact fraction of a unit, in the frame of §2 (so a version 1 payload's Z is already negated) |
| `colors`, `face_colors` | the color each vertex is drawn in, and the color that fills each face or `null` when faces interpolate, after the palette that applies has been resolved (§1.3, §1.3a, §1.3b, §1.4a) |
| `fronts` | for each face, the normal (b - a) × (c - a) computed on the positions in ticks. Only its direction carries meaning: it points to the face's front (§1.4). The zero vector means the face has no area and no front |
| `refs`, `parts` | the placements as written (§1.10) |

The file's own `conventions` block restates these definitions, so that the file can be read without this section beside it.

**Where the results come from.** Every expected result was produced by `decks/sno-reference.py`; none was written by hand. `python3 decks/sno-vectors.py` recomputes each result from the reference and exits non-zero if any has changed, which catches an unintended change to the reference as surely as an edit to the vectors. After an intended change, `python3 decks/sno-vectors.py --write` regenerates the results, and the diff it produces is the thing to review.

**Strict and not strict.** A vector marked `strict: true` is one this document decides, and a reader MUST reach its result. A vector marked `strict: false` is one where this document leaves a reader room, or does not say clearly what a reader does; its `note` says which. The result shown is still the reference's, but a reader that reaches a different one is not wrong for that reason alone. These vectors are kept in the file so that the room is visible to implementers rather than discovered by them.

Three questions that were open in version 1 of the file, and marked not strict there, were decided on 2026-10-15 and are strict from version 2: a payload with no `name`, or a blank one, is invalid (§1.1, §1.9 rule 1a); a `kind 33331` with no `d` tag, or an empty one, is refused (§3.1); and an optional field written as null is invalid, except `extent`, where null means `8`, and the fields that are repaired or read rather than validated (§1.1). An implementation that was written against version 1 and took the latitude those vectors described should check itself again. Version 3 moved the vectors that test the position bound from 64 units (`7680` ticks) to 4,096 (`491520` ticks), after the bound changed on 2026-11-23 (§1.8).

**What the vectors do not cover.** Following placements (§1.10): the depth bound, the treatment of a cycle, and the placeholder drawn for a part that cannot be fetched, fails §1.9, or scales outside `0..84`. Those need fetched events and rules that the reference does not yet encode, so each client's own tests check them today. The vectors also say nothing about the fields that are repaired or read rather than validated (§1.9 rules 14 to 26) beyond that none of them rejects; the reference's own self-test carries their read cases, and `decks/lane-vectors.json` carries the read cases of `lanes` (§1.22). Nor do they say anything about signatures, about relays, or about how an object looks beyond its positions, faces and colors.

**Versioning.** The file carries an integer `version`, which increases whenever a vector is added, changed or removed, so that an implementation keeping a copy can tell which copy it has.

An implementation that differs from a strict vector has a bug, or the reference does. Either way the difference is worth an issue on this repository.

### 9.2 Implementations

These are the clients known to read SNO objects as of 2026-10-15, with the kinds each one reads and writes as far as its published source shows. The list is informative and is not an endorsement.

| Client | Reads | Writes | What it does with an object |
|---|---|---|---|
| [ONOSENDAI](https://onosendai.tech) | `33331`, `3330`, `11333` | `33331`, including hidden objects (§3.4); `3330`; `11333` | The Cyberspace client. Its shard workshop is where objects are built; it hides them at places in bags, finds them there, places objects inside other objects, and wears one as an avatar. It reads and writes objects through sno-core. |
| [snocrash](https://snocrash.art) | `33331`; `3367` palette events | `33331`; `3367` palette events | The editor: make, publish, browse and remix objects, and publish palettes as color moments (§1.3b). It reads and writes objects through sno-core. |
| [Ditto](https://ditto.pub) | `33331` | none | Draws objects in its feed, on a page of their own, and as quote embeds, and places them as furniture in the rooms of Blobbi, its virtual pet game. A room names an object with a `sno:<naddr>` reference in Ditto's own room event, described in Ditto's `NIP.md`. It skips hidden objects, and draws at most 60,000 vertices and 100,000 faces across an object and its parts, which is a client's limit of the kind §6 allows rather than a rejection under §1.9. |
| [Grimoire](https://grimoire.rocks) | `33331`, `3330`, `11333` | none | Draws objects in its feed and in a detail view, with their placements and fetched palettes. It shows a hidden object as a preview and an avatar with empty content as the default avatar. Its parser is a port of `sno-reference.py`. |

## Appendix A: a worked example (non-normative)

A four-vertex tetrahedron, one color per corner, drawn solid, built on a lattice of gibsons.

```json
{
  "v": 2,
  "name": "tetra",
  "unit": 0,
  "mode": "solid",
  "vertices": [[0, 0, 0], [2, 0, 0], [1, 0, 2], [1, 2, 1]],
  "colors": [238, 235, 239, 225],
  "faces": [[0, 1, 2], [0, 3, 1], [1, 3, 2], [0, 2, 3]]
}
```

This is the canonical form (§1.2). There is no `palette`, so the indices name the built-in (Appendix C): 238 is pure red, 235 pure green, 239 pure blue and 225 white. There is no `ticks`, because every position is whole; `"ticks": [-4]`, four whole remainders run-length encoded, means the same thing and a reader MUST accept it, but a publisher omits it. There is no `extent`, because absent means `8`. There is no `constrain`, so a reader lets a walker through it; an authoring tool publishing it today would add `"constrain": "opaque"` (§1.12), for 21 more bytes (181 compact). Every face is wound so that its front looks out of the solid (§1.4): seen from outside, its corners run counter-clockwise.

The same object with a palette of its own, which for four colors costs less than writing them out did:

```json
{
  "v": 2, "name": "tetra", "unit": 0, "mode": "solid",
  "vertices": [[0, 0, 0], [2, 0, 0], [1, 0, 2], [1, 2, 1]],
  "palette": [[255, 0, 0], [0, 255, 0], [0, 0, 255], [255, 255, 255]],
  "colors": [0, 1, 2, 3],
  "faces": [[0, 1, 2], [0, 3, 1], [1, 3, 2], [0, 2, 3]]
}
```

And the same object again with all four faces one color, which is what `facecolors` is for: adding `"facecolors": [238, -3]` gives four flat red triangles with hard edges between them, for 22 more bytes (160 bytes compact without it, 182 with).

The same object as tinted glass is the first document with `"opacity": 40` added, for 13 more bytes (173 compact). A reader draws it at forty percent, or opaque if it cannot draw translucency (§1.11); a reader written before §1.11 ignores the field and draws it opaque.

The same object as four specks in a mist is the first document with `"mode": "points"` in place of `"solid"`, and `"pointsize": 24, "glow": ["fog", 360, 30]` added, for 38 more bytes (198 compact): four points a fifth of a unit across, each in a fog of its own color reaching three units. With `"opacity": 0, "glow": ["light", 240, 60]` in place of the point size and the fog, still in `points` mode, for 37 more bytes (197 compact), it is four lights with no points: the object draws nothing of its own, and its four lights, red, green, blue and white, each reach two units (§1.11, §1.16). A reader written before §1.15 and §1.16 draws the four points at its own size and no glow, and one written before an opacity of `0` was allowed draws them opaque.

The same object as a solid that a walker whose client honors the field cannot pass through is the first document with `"constrain": "all"` added, for 18 more bytes (178 compact). A client that walks its viewer stops the walker at its faces (§1.12); every other reader, and every reader written before §1.12, ignores the field and draws the object exactly as before.

The same object as glass, placed twice by an object that carries it in its `objects` table (§1.10). Neither the parent nor the glass object is published. The pubkey in the address is that of the secret key `1`, a well-known test key:

```json
{
  "v": 2, "name": "two glass tetras", "unit": 0, "mode": "solid",
  "vertices": [], "colors": [], "faces": [],
  "refs": [["a", "33331:79be667ef9dcbbac55a06295ce870b07029bfcdb2dce28d959f2815b16f81798:5e0a3c91d27f4b68"]],
  "parts": [[0, 0, 0, 0, 0, 0, 0, 0], [0, 360, 0, 0, 0, 90, 0, 0]],
  "objects": {
    "33331:79be667ef9dcbbac55a06295ce870b07029bfcdb2dce28d959f2815b16f81798:5e0a3c91d27f4b68": {
      "v": 2, "name": "glass tetra", "unit": 0, "mode": "solid",
      "vertices": [[0, 0, 0], [2, 0, 0], [1, 0, 2], [1, 2, 1]],
      "colors": [238, 235, 239, 225],
      "faces": [[0, 1, 2], [0, 3, 1], [1, 3, 2], [0, 2, 3]],
      "opacity": 40, "constrain": "off"
    }
  }
}
```

The parent has no geometry of its own (§1.9 rule 13). It has one ref and two placements of that ref. The first placement puts the tetrahedron at the parent's origin. The second puts it three units along X (360 ticks) and turns it a quarter turn (90 degrees) about Y. Both placements name the one entry in `objects`, so the glass tetrahedron travels once.

A reader that supports `objects` draws both placements from that entry, at forty percent opacity. It lets a walker through both (§1.12), and it asks no relay for the address. A reader that predates `objects` fetches the address and finds nothing, since nobody published it, so it draws a placeholder at each placement. The address's `d` is random hex, so that fetch says nothing about the object (§1.10). The whole payload is 548 bytes compact.

Hidden in a bag, as an item (§3.2) or as a hidden object (§3.4), the table is encrypted with the rest of the payload. Written into a public event, the table would publish the glass tetrahedron in the clear. That is why §1.10 forbids a tool to publish a table taken from a bag in the clear, unless its user chose to.

The same object with groups, as an editor would write it after its author picked out its base and its apex, is the first document with `"groups": [[4, 4, 0, "4c7b7980"], ["base", [0, -2], [0], []], ["apex", [3], [], []]]` added, for 83 more bytes (243 compact). `[4, 4, 0, "4c7b7980"]` is the counts: four vertices, four faces, no placements, and the topology check of its faces. `"base"` holds vertices 0 to 2, written as the run `[0, -2]`, and face 0, the triangle the tetrahedron rests on; `"apex"` holds vertex 3. A reader draws it exactly as the first document (§1.19). An editor offers the two groups to its author, and a reader written before §1.19 ignores the field.

The same object one meter across rather than two gibsons is the same document with `"unit": 32`: it spans two model units, and at `unit` 32 two model units are 2^33 gibsons, one meter (`CYBERSPACE_V2.md` puts height 34 at two meters).

---

## Appendix B: relationship to existing formats (non-normative)

The question any reviewer asks first is why this is not glTF. The honest answer has three parts: at this size the measurement favors text, the data model SNO wants already exists elsewhere and is called PLY, and the formats that succeed at this scale are the ones emitted by software rather than the ones specified well.

### B.1 What SNO is, in one line each

| To someone who thinks in | SNO is |
|---|---|
| glTF | `KHR_materials_unlit` with a `COLOR_0` attribute, quantized, with the scene graph and the buffers removed |
| PLY | an ASCII PLY with vertex colors, with the grammar replaced by fixed field names and the positions moved onto an integer lattice |
| MagicaVoxel | the same idea one level up: triangles rather than voxels, and RGB per vertex rather than a 255-color palette |
| nostr | NIP-64 for geometry: a small domain payload in `content`, clients SHOULD render it, relays MAY validate it |

### B.2 The size argument, measured rather than asserted

A colored cube of 8 vertices and 12 triangles, and a 162-vertex sphere, in the formats that can carry per-vertex color:

| Format | Cube, raw | Cube, gzip | Sphere, raw | Sphere, gzip |
|---|---|---|---|---|
| SNO-shaped JSON | 341 | 189 | 8,280 | 2,657 |
| PLY ASCII | 434 | 226 | 10,381 | 2,755 |
| PLY binary | 506 | 249 | 6,823 | 2,602 |
| GLB | 1,044 | 508 | 5,292 | 2,429 |
| glTF with a base64 buffer | 1,129 | 541 | 6,813 | 3,222 |

Raw, the binary formats win at the larger size, as they should. The number that decides the question is what happens inside a nostr event, where a binary payload has to be base64 encoded:

| Inside an event envelope | Raw | gzip |
|---|---|---|
| SNO as `content` | 8,955 | **2,778** |
| a base64 GLB as `content` | 7,393 | 3,495 |

Base64 costs 33% and produces high-entropy output that compresses badly, while decimal JSON compresses well. Once the transport is counted, and relays commonly negotiate WebSocket deflate, the text format is about 20% smaller than the binary one **and** is readable in a terminal. This is the single measurement worth keeping: nobody should be talked into base64 on a raw byte count without measuring after compression.

There is a second, blunter reason to stay out of base64. Khatru's `ApplySaneDefaults` installs a policy that rejects any event whose content contains `data:image/` or `data:video/`. A base64 asset embedded in content trips it; an integer JSON payload does not even come close.

The corollary is that SNO must never acquire a compression extension. Draco's WASM decoder is roughly 100 KB gzipped, against a payload of two to ten kilobytes. Any scheme needing a dedicated decoder is a net loss here by an order of magnitude, and deflate is already in the socket for free.

### B.3 What the neighbors got wrong, and the rule each one teaches

| Format | What happened | Rule for SNO |
|---|---|---|
| **PLY** | Its data model is SNO's, but property names were never registered, so `red`, `green`, `blue` are conventions. Years of colors that silently failed to import across MeshLab, Blender and VTK | Freeze the field names. SNO has fixed keys and no grammar |
| **STL** | Color was left unspecified, so VisCAM packed 15-bit RGB into the attribute bytes and Materialise put `COLOR=` in the header. Mutually incompatible, both widely ignored | A hole in a popular format gets filled by vendors, incompatibly. This is why §1.4 decides winding and §4 decides shading rather than leaving either open |
| **SPZ** (Niantic, 2024) | Shipped MIT, roughly ten times smaller than PLY splats, real adoption, and **without stating its up axis or handedness**. Someone had to open an issue to ask | A brand-new format in 2024 still made the oldest mistake. §2 states the axes in normative language |
| **glTF** | Left "forward" undefined for years while Maya, 3ds Max and Blender each assumed differently, and is an ISO standard | Being a standard does not save you from silence |
| **USD** | `metersPerUnit` falls back to 0.01, and the fallback up axis is configurable per installation, so the same file can read differently on two machines | Conventions belong in the file, never in the environment |
| **COLLADA** | Aimed at full interchange, underspecified, many ways to say one thing, divergent implementations, and **removed from Blender entirely in 5.0** | "No more than one way of doing the same thing", which is also the NIPs repository's fourth acceptance criterion. §1.2 states a canonical form for that reason |
| **OpenCTM** | Technically excellent, one release in January 2010, nothing since | A format is an ecosystem, not a document |
| **Draco on small meshes** | A decoder larger than the data | Measure the decoder, not just the payload |

There is a useful taxonomy from the USD side that classifies glTF and FBX as entirely "last mile" formats, which impose an opinion and conform the data to it, against interchange formats that try to preserve everything and fail. SNO is unapologetically last mile, and that is the side of the split that succeeds.

### B.4 How small formats actually win

Every small format in the survey that succeeded had exactly one thing in common, and it was not a good specification. MagicaVoxel's `.vox` won because MagicaVoxel is a beloved free editor. Litematica's format won because it is what the mod builders use. PGN won because every chess program reads it. SPZ won because Niantic shipped an MIT library with real data in it.

The lesson for SNO is that the deliverable is not this document. It is software that emits the format: the shard workshop that already exists, and an exporter from a tool modelers already use. The specification is what makes the second implementation possible, not what makes the first one matter.

One practical consequence: the first converter worth writing is **to and from PLY with vertex colors**, not glTF. PLY is the format whose data model already matches this one, and it is what Blender, MeshLab and every scanner already speak.

---

## Appendix C: the built-in palette, `cyberspace-neon-256` (normative)

The 256 colors an index names when an object carries no `palette` of its own (§1.3a). Each is sRGB, eight bits a channel.

**The layout is arithmetic, not a list to memorise.**

| Index | What |
|---|---|
| `0` to `191` | 24 hues of 8 steps. Hue `h` step `s` is index `h * 8 + s`. Step 0 is the darkest, step 7 the brightest |
| `192` to `223` | 32 steels, black to white, faintly cyan so they belong to the same world rather than looking dead |
| `224` to `255` | 32 signatures: the client's own instrument colors exactly, the six sRGB gamut corners that evenly spaced ramps cannot reach, six neon staples, and six deep grounds for a scene that is mostly dark |

The ramps are generated in OKLCH rather than HSV, so a step looks like one step rather than measuring as one, and clipped into sRGB by lowering chroma rather than clamping channels, which is what stops the bright end of a saturated hue turning to mud. Shadows drift a little toward the blue that lights this world and highlights drift a little warm, which is what makes a ramp read as lit rather than as a tint. Lightness runs from 0.30 to 0.85 and chroma stays near the gamut edge throughout: an earlier draft ran 0.20 to 0.94 and spent about seventy of its entries on near-blacks and pastels nobody would pick.

The generator is `decks/sno-palette.mjs` and the values are also carried as `decks/sno-palette.json` for implementers who would rather not retype them. The sheet below is `decks/sno-palette.png`.

![The cyberspace-neon-256 palette](sno-palette.png)

| From | +0 | +1 | +2 | +3 | +4 | +5 | +6 | +7 |
|---|---|---|---|---|---|---|---|---|
|   0 | #003632 | #004d49 | #006562 | #007e7d | #009799 | #00b2b8 | #00cdd7 | #00e8f9 |
|   8 | #003538 | #004c51 | #00636d | #007c8a | #0095a9 | #00afca | #00c9ed | #6fdfff |
|  16 | #00343f | #004a5a | #006178 | #007998 | #0092ba | #00abdf | #34c4ff | #93d8ff |
|  24 | #003346 | #004865 | #005e86 | #0075ab | #008dd2 | #00a4fd | #6ebcff | #a7d3ff |
|  32 | #003052 | #004476 | #00589e | #006ccc | #017fff | #5a9bff | #8bb5ff | #b5ceff |
|  40 | #00266d | #002cac | #1902ff | #374fff | #5a73ff | #7e92ff | #a1aeff | #c3c9ff |
|  48 | #220088 | #3700b7 | #5000e7 | #6837ff | #8064ff | #9b86ff | #b6a5ff | #d0c4ff |
|  56 | #350079 | #4f00a3 | #6b00cd | #8b00f8 | #a24bff | #b875ff | #cd9aff | #e1bcff |
|  64 | #420069 | #5f008d | #7f00b1 | #a200d5 | #c600f8 | #dd53ff | #ed84ff | #f9afff |
|  72 | #4b0058 | #6b0076 | #8e0094 | #b200b1 | #d900cd | #ff1ae7 | #ff7de2 | #ffb1e6 |
|  80 | #520046 | #74005f | #980077 | #be008e | #e600a4 | #ff45b4 | #ff87c0 | #ffb5d2 |
|  88 | #570035 | #7a0048 | #9f005a | #c6006b | #ee007b | #ff538d | #ff8ca6 | #ffb7c2 |
|  96 | #5a0024 | #7e0031 | #a3003d | #cb0047 | #f4004e | #ff5b6a | #ff908e | #ffb9b4 |
| 104 | #5c0010 | #800014 | #a60013 | #ce0006 | #f22400 | #ff613e | #ff9375 | #ffbba5 |
| 112 | #561200 | #752200 | #943300 | #b44600 | #d45a00 | #f47000 | #ff9652 | #ffbd93 |
| 120 | #4b1f00 | #683100 | #854300 | #a25700 | #c06d00 | #de8300 | #fc9b00 | #ffc077 |
| 128 | #442600 | #5e3800 | #794c00 | #946100 | #b07800 | #cc8f00 | #e7a800 | #ffc333 |
| 136 | #3e2a00 | #563d00 | #6e5300 | #876900 | #a08100 | #b99900 | #d2b300 | #ebce00 |
| 144 | #372d00 | #4d4200 | #635800 | #797000 | #8f8800 | #a5a300 | #b9be00 | #cdda00 |
| 152 | #2f3000 | #424600 | #555e00 | #677700 | #779100 | #87ad00 | #94ca00 | #9fe800 |
| 160 | #243400 | #314b00 | #3d6400 | #457f00 | #499b00 | #45b900 | #2cd900 | #00f837 |
| 168 | #073900 | #005108 | #006a1f | #008436 | #009f4e | #00ba67 | #00d682 | #00f39e |
| 176 | #00381e | #005030 | #006844 | #00825b | #009c73 | #00b78d | #00d3a9 | #00efc6 |
| 184 | #00372a | #004e3f | #006656 | #00806e | #009a89 | #00b4a5 | #00d0c2 | #00ece1 |
| 192 | #010101 | #020203 | #050606 | #090b0c | #0f1213 | #15191a | #1b2021 | #222728 |
| 200 | #282e30 | #2f3638 | #373e40 | #3e4648 | #454e50 | #4d5658 | #555e60 | #5d6769 |
| 208 | #666f71 | #6e787a | #778083 | #80898c | #899294 | #939b9d | #9ca4a6 | #a6adaf |
| 216 | #b0b6b8 | #babfc1 | #c4c9ca | #ced2d3 | #d8dcdc | #e3e5e6 | #eeefef | #f8f8f8 |
| 224 | #000000 | #ffffff | #00e5ff | #ff3b6b | #f7931a | #52e39f | #c8f5ff | #6f8ea0 |
| 232 | #1d3547 | #05070d | #ff00ff | #00ff00 | #00ffff | #ffff00 | #ff0000 | #0000ff |
| 240 | #39ff14 | #ff6ec7 | #7df9ff | #b026ff | #fffb00 | #ff3300 | #00ff9f | #ff007f |
| 248 | #4d4dff | #ffd300 | #0a0f1a | #12182a | #1a0f24 | #0f1f1c | #241016 | #1c1c0f |
