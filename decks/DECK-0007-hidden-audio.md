# DECK-0007: Hidden audio

DECK: 0007
Title: Hidden audio
Status: Draft
Mandatory: no
Created: 2026-10-23
Last updated: 2026-12-03
Requires: `CYBERSPACE_V2.md` §2 (coordinates), §7.2 (region keys), §7.6 (the bag) and §7.7 (contents); DECK-0004 §3 (chests); NIP-01, NIP-70, NIP-94; Blossom BUD-01 and BUD-02

## Abstract

**Hidden audio** is a sound file hidden at a place. Its item is a NIP-94 file event, `kind 1063`, sealed in a bag or a chest like any other item. The file itself lives on a Blossom server, encrypted with a key that exists only inside the item, so the file is noise to everyone who has not reached the place, the server included. Whoever opens the bag can play the file and save it.

The item says how the sound is heard where it is hidden: whether it plays by itself, whether it loops or plays once, how far from its source it stays at full volume, how far it fades to silence, and whether it is heard only in first person. A client that places it in space plays it at full volume inside an inner sphere about its source and fades it smoothly to silence at an outer sphere. Both spheres may reach past the walls of the region the item is hidden in, up to caps that depend only on the region's size: a sound hidden at the region's centre can fill the whole region, corners included, and no sound can be heard across the map. A one-shot, a sound that does not loop, starts when the listener walks into its inner sphere.

The item is written as an unsigned **rumor** (`CYBERSPACE_V2.md` §7.6), the way a message is: a signed copy lifted out of the bag would be a valid file post by the hider, with the key that plays it and the coordinate it was hidden at (§3).

This DECK writes down the item format of ONOSENDAI's hidden audio, the first of its three steps, and the hearing rules its next two steps implement (arkinox's rulings of 2026-10-23).

## Terms

- **Source:** the point a hidden audio item is heard from, the centre of the gibson its `C` tag names (§4.1).
- **Region:** the aligned region of the bag that holds the item, at that bag's height (`CYBERSPACE_V2.md` §7.2). For an item inside a chest, the region of the bag that holds the chest.
- **Listener:** the point a client hears from (§4.3).
- **Sphere:** the sphere about the source inside which the sound is at full volume, also called the inner sphere. Its radius is the item's `fade`, never past its cap, and it may reach past the region's walls (§4.1).
- **Outer sphere:** the sphere about the source at which the sound reaches silence. Its radius is the item's `fade-end`, always larger than the sphere's and never past its cap, and it may reach past the region's walls (§4.1).
- **Caps:** the largest radii the two spheres may have, the same wherever in the region the source is: for the sphere, the distance from the region's centre to its corners, rounded down; for the outer sphere, a tenth more (§4.1).
- **Step:** the side of the largest cell, up to the region's height, whose centre is the item's coordinate, read back from the coordinate itself (§4.1). For an item snapped to cells of some side when it was placed, that is usually the side it was snapped to; it can be larger than placed (§4.1).
- **One-shot:** an item without the `loop` tag. It plays once through each time it is started.
- **Trigger:** what starts a one-shot by itself: the listener entering the sphere (§5.2).

## 1. Overview (non-normative)

| What | Where it lives | Who can read it |
|---|---|---|
| the item, `kind 1063` | inside a bag (`kind 33330`) or a chest (`kind 3341`), as a rumor | whoever opens the bag, or the chest |
| the file, encrypted | on a Blossom server, by the hash of its ciphertext | anyone can fetch the bytes; only a holder of the item's key can decrypt them |

A hider picks a file, and their client encrypts it with a fresh AES-256-GCM key and nonce, uploads the ciphertext to a Blossom server, and seals an item naming the ciphertext's URL and hash, together with the key and the nonce, into the bag at the place. A finder opens the bag, fetches the ciphertext, checks it against the hash, decrypts it, and plays it where it stands, or saves it.

Everything in Cyberspace v2 is encrypted to a bag unless there is a reason otherwise. There is no unencrypted form of hidden audio: ambience that everyone in an area hears is a bag hidden at a low height where people go, since being there is what yields the key.

## 2. The item: `kind 1063` (normative)

### 2.1 Shape

The item is a NIP-94 file metadata event carried inline in a bag's list of entries (`CYBERSPACE_V2.md` §7.6) or a chest's (DECK-0004 §3). It MAY instead be carried in a sealed entry that a bag names (`CYBERSPACE_V2.md` §7.6, Sealed entries), still as a rumor. It is never referenced as a `kind 1063` event of its own, which feed clients would show as a file post. Its file tags are NIP-94's. Its encryption tags are the ones NIP-17 gives an encrypted file message (`kind 15`), so a client that knows either NIP reads most of it.

| Field | Value |
|---|---|
| `kind` | `1063` |
| `content` | the hider's caption, at most 280 characters, or empty |
| `["C", "<coord_hex>"]` | exactly one. The source's coordinate, under the rules of `CYBERSPACE_V2.md` §7.6. |
| `["title", "<name>"]` | the sound's name, at most 64 characters. SHOULD be present. |
| `["url", "<https URL>"]` | exactly one. Where the encrypted file is: a Blossom URL whose last path segment is the `x` hash, optionally followed by `.` and an extension (BUD-01). |
| `["m", "<MIME type>"]` | exactly one. The type of the file once decrypted. It MUST begin with `audio/`. |
| `["x", "<64 lowercase hex>"]` | exactly one. The SHA-256 of the bytes at `url`: the ciphertext, which is what Blossom names the blob by. |
| `["ox", "<64 lowercase hex>"]` | the SHA-256 of the decrypted file. SHOULD be present. |
| `["size", "<bytes>"]` | the length of the bytes at `url`, a decimal integer. SHOULD be present. |
| `["encryption-algorithm", "aes-gcm"]` | exactly one. |
| `["decryption-key", "<64 lowercase hex>"]` | exactly one. The 32-byte AES-256 key. |
| `["decryption-nonce", "<24 lowercase hex>"]` | exactly one. The 12-byte nonce. |
| `["autoplay"]` | OPTIONAL. The sound plays by itself where it is heard (§5). |
| `["loop"]` | OPTIONAL. The sound plays over and over. Without it the item is a one-shot. |
| `["retrigger", "once" \| "auto"]` | OPTIONAL, and only on a one-shot. `once`, the default, plays it the first time the listener enters its sphere; `auto` plays it every time (§5.2). |
| `["fade", "<gibsons>"]` | OPTIONAL. The sphere's radius in gibsons, a decimal integer (§4.1). |
| `["fade-end", "<gibsons>"]` | OPTIONAL. The outer sphere's radius in gibsons, a decimal integer (§4.1). |
| `["walk"]` | OPTIONAL. The sound is heard only in first person (§4.5). |
| `["-"]` | the NIP-70 protected marker. MUST be present (`CYBERSPACE_V2.md` §7.6, Protected items). |
| `["d", "<64 lowercase hex>"]` | present only on an item that has been moved: the event id of its first version (DECK-0006 §2.2). |

Decimal integers here follow `CYBERSPACE_V2.md` §10: no sign, no leading zeros. Hex is written in lowercase; a reader MAY accept uppercase. The flag tags carry no value; a reader looks only at the tag's name. Where the table says "exactly one" and an item carries more, a reader uses the first.

A writer writes `retrigger` only on a one-shot. A writer MAY leave out `fade`; the sphere's radius is then half the distance to the region's nearest wall (§4.1). A writer MAY leave out `fade-end`; the outer sphere's radius is then the sphere's plus one step (§4.1). A writer SHOULD NOT write a `fade-end` that is not larger than the sphere's radius at the place it hides the item, and SHOULD NOT write a `fade` or a `fade-end` larger than its cap (§4.1). The item MUST NOT be published on its own: its `decryption-key` tag is the file, and an item published to a relay is the file given to everyone who reads the relay.

### 2.2 The file

- The file MUST be encrypted before it is uploaded: AES-256-GCM, with a key of 32 bytes and a nonce of 12 bytes, both fresh and random for every file, a 16-byte tag, and no additional authenticated data.
- The bytes uploaded, and the bytes at `url`, are the ciphertext with the tag appended, exactly as WebCrypto's `encrypt` returns them. The nonce is not prefixed: it travels in `decryption-nonce`.
- The key and the nonce are written into the item and nowhere else. A writer MUST NOT upload the file unencrypted, and MUST NOT reuse a key or a nonce across files.
- A writer MUST NOT reuse a key, a nonce or a ciphertext across placements. The same sound placed twice is encrypted twice and uploaded twice, so no two placements share an `x`: a shared `x` would tell a finder of one place that another bag holds the same sound, and one leaked key would open both. (ONOSENDAI's PLACE AGAIN opens the first copy with its key and seals a fresh one.)
- A writer SHOULD upload the ciphertext with the type `application/octet-stream`, so that the server is not told it holds audio.
- The upload is an ordinary Blossom upload (BUD-02): a `kind 24242` authorization signed by the uploader, naming the ciphertext's hash. The hider chooses the server.
- The item's `url` MUST satisfy rule 2 of §2.3. A server may answer an upload with a URL that does not (an `http` address behind a proxy, a path of its own); the writer then writes the server's own address followed by `/` and the `x` hash, where BUD-01 serves the blob.

### 2.3 Reading the item

A reader MUST skip, as an item it cannot read (`CYBERSPACE_V2.md` §7.6), a `kind 1063` whose:

1. `m` does not begin with `audio/`, or is absent;
2. `url` is absent, or is not a URL of all of these: scheme `https`; a host that is a public name, not an IP address (IPv4 or IPv6, which covers loopback, private and link-local addresses alike), not `localhost`, not a name without a dot, and not a name under `.local`, `.localhost`, `.internal`, `.lan` or `.home.arpa`; no user name or password; no query and no fragment; and a last path segment that is the `x` hash, optionally followed by `.` and an extension of one to eight letters or digits. So the item itself can name only a blob by its hash on a public server, never an endpoint with arguments or a machine on the reader's own network (the server it names can still redirect, §7). A reader MAY accept `http` to its own machine while it is being developed, and MUST NOT otherwise;
3. `x` is not 64 hex characters;
4. `encryption-algorithm` is absent or is not `aes-gcm`;
5. `decryption-key` is not 64 hex characters, or `decryption-nonce` is not 24.

A `kind 1063` without the encryption tags is not hidden audio. This DECK defines no unencrypted form, and a reader that knows only this DECK skips one.

A reader reads a `fade` or a `fade-end` that is not a decimal integer as absent, and MAY read one larger than 2^53 as absent, a `retrigger` of any value but `auto` as `once`, and a `retrigger` on an item that loops as nothing. A missing `title` reads as "audio".

### 2.4 Fetching the file

1. Fetch the bytes at `url`. A reader MAY instead ask another Blossom server for the blob by its `x` hash (BUD-01 `GET /<sha256>`), since the next step checks the bytes whatever server sent them.
2. The SHA-256 of the bytes MUST equal `x`. Bytes that do not match are not the file, and a reader MUST NOT decrypt or play them.
3. Decrypt with the item's key and nonce. A failure of the GCM tag means the bytes are not this item's file; a reader MUST NOT play anything.
4. When the item carries `ox`, the SHA-256 of the decrypted file MUST equal it.

A reader SHOULD set a limit on how many bytes it takes from a server (ONOSENDAI takes at most 25 MiB and 16 bytes, the largest file it hides, sealed), and SHOULD refuse more than the item's `size` (plus 16, for a writer that gave the decrypted file's size) when it gives one, reading no further than that, so that a found item cannot make a reader download without end.

A reader MAY keep the decrypted file in memory while it is heard, and SHOULD fetch a file only once while it is kept. A file kept in memory belongs to its `x` together with its key and nonce: a second item that names the same `x` with another key opens only with its own.

A client that shows an item's raw event (ONOSENDAI's event data on the item's card) SHOULD hide `decryption-key` and `decryption-nonce`, since the key is the file and a picture of the card would hand it to anyone.

## 3. Written as a rumor (normative)

A writer MUST write hidden audio as a rumor (`CYBERSPACE_V2.md` §7.6, Rumors): its `pubkey` is the key that signs the bag, or the chest, that holds it, its `id` is its canonical id, and it carries no `sig`. A writer MUST NOT sign hidden audio it hides, in a bag or in a chest.

A reader accepts the rumor as `CYBERSPACE_V2.md` §7.6 says for a message: vouched for by the bag when its `pubkey` is the bag's and its `id` is canonical, and inside a chest vouched for by the chest under the rule of that section ("Inside an item") and DECK-0004 §3.4. A reader MUST still accept a signed `kind 1063` whose signature verifies, from a writer that signs one.

**Why a rumor (non-normative).** The question is what a finder can do with a copy. A finder holds every item of an opened bag as JSON, the audio item's key among them, and can always share the key, whatever the item's form: that is the price of being found. What the form decides is whether a copy carries the hider's name with it.

- `kind 1063` is a kind other clients show. Feed clients render file events as posts, with a player. A signed item lifted out of the bag is a valid file post by the hider. Published anywhere, it shows the hider's name beside a sound that plays for anyone (the key is in the event), with the exact coordinate of the hiding place in its `C` tag. The hider never posted it, and the place it marks is the secret the bag was guarding.
- NIP-70's `-` makes a relay that honours it refuse such a copy from anyone but the hider. A relay that does not honour it accepts the copy anyway.
- A rumor is not a valid event. No relay or client accepts a copy of it as the hider's post, while the bag, which the hider does sign, still tells everyone who reached the place who hid the sound.

That is the same reasoning that made messages rumors on 2026-10-20 (`CYBERSPACE_V2.md` §7.6, "Why messages are rumors and items are protected"), and it applies more strongly here, because the copy plays. A shard, a key item or a chest stays signed because its own signature is the only proof of who made it once it is taken elsewhere. Hidden audio needs no such proof: the file is the hider's to share, and a finder who wants to re-hide it seals a copy of their own. A side benefit: the hider's signer is asked once, for the bag, rather than once more for the item.

## 4. Hearing it in space (normative for a client that plays it in space)

### 4.1 The source, the region and the two spheres

- The source is the centre of the gibson the item's `C` tag names: half a gibson past its coordinate on each axis.
- Distances in this section are in gibsons. A reader measures them in the region's own frame: the region's aligned base (`CYBERSPACE_V2.md` §7.2) is the origin, so every number is small however far out in cyberspace the region is.
- The caps depend only on the region's height `H`. The sphere's cap `F` is half the region's space diagonal, the distance from its centre to a corner, rounded down to a whole gibson: `F = isqrt(3 · 4^H) >> 1`, the largest integer not more than `√3 · 2^(H-1)`, where `isqrt(n)` is the largest integer whose square is at most `n`. The outer sphere's cap is a tenth more, and always at least one gibson more: `E = max(F + 1, floor(11 · F / 10))`. A reader computes both in integers, as written, so that every reader gets the same whole numbers at every height (a floating-point `√3` can round the other way, and loses whole gibsons past 2^53).
- The sphere's radius `r` is the item's `fade`, but never more than `F`: `r = min(fade, F)`. Without `fade`, `r = w / 2`, where `w` is the distance from the source to the region's nearest wall: half the way to that wall.
- A writer SHOULD NOT write a `fade` larger than `F`. A reader clamps one that is.
- The step is `2^k` gibsons, where `k` is the largest integer from 1 to `H` such that the item's coordinate, on every axis, is a multiple of `2^k` plus `2^(k-1)` (the centre of a cell of side `2^k`, which is where a placement snapped to cells of that side lands); `k = 0`, a step of 1 gibson, when there is none. A placement snapped to cells of side `2^k`, `k` at least 1, reads back exactly that side, since such a centre is the centre of no other cell size. A placement on an exact gibson can read back larger: its coordinate may happen to be the centre of a cell on every axis. A writer that wants the default for such a placement writes `fade-end` itself (ONOSENDAI writes the sphere's radius plus one, rounded up, for every placement on an exact gibson that does not choose one).
- The outer sphere's radius `R` is the item's `fade-end` when it is larger than `r`, and otherwise `r` plus one step; in both cases, a reader MUST then clamp it to `E`: `R = min(fade-end, E)`, or `R = min(r + step, E)`. So an item written before `fade-end` existed, or a writer's `fade-end` that is not past `r`, fades over one step past its sphere, unless that step would carry it past `E`. Neither radius is clamped to the region: both spheres may reach past its walls.
- A writer SHOULD NOT write a `fade-end` larger than `E`, and SHOULD write a `fade` smaller than its `fade-end` (`E` is always larger than `F`, so there is always room). A reader clamps both, wherever they came from: an item written before the caps, or by a client that does not know them, is heard no further than one written to them.
- Examples. In a height-5 region (32 gibsons a side), `F = isqrt(3072) >> 1 = 27` and `E = 29`; the exact half diagonal is 27.71. A source at the region's centre (the side is even, so it sits in the gibson whose low corner is the centre, at `[16.5, 16.5, 16.5]`) with both radii at their caps is at full volume at the nearest corner, 26.85 away, and heard at the farthest, 28.58 away, between the spheres: the whole region hears it. A source against the low x wall, at `[0.5, 16.5, 16.5]`, reaches 28.5 gibsons past that wall and does not reach the far wall, 31.5 away: placed at an edge, it does not fill the region. At height 34, `F = 14878203147` and `E = 16366023461`. The source in the gibson beside the centre is `(2^33 - 0.5) · √3`, about 14878203146.2, from the nearest corner, inside `F`, and `(2^33 + 0.5) · √3`, about 14878203147.9, from the farthest, inside `E`: again the whole region hears it. A source against a wall at that height reaches 16366023460.5 gibsons, about 0.95 of a side, past that wall.

### 4.2 Loudness

The loudness `g` at the listener, from 0 (silent) to 1 (as recorded), is a gain on the amplitude, and depends only on the listener's distance `d` from the source:

1. `g = 1` when `d` is at most `r`.
2. `g = 0` when `d` is at least `R`.
3. Otherwise, with `t = (d - r) / (R - r)`, a reader SHOULD use `g = (1 - t² (3 - 2t))^(5/3)`. Any other curve a reader uses MUST be 1 at `d = r`, 0 at `d = R`, and never rise between.

So the sound is full inside the sphere, falls smoothly to the outer sphere, and is silent from there out, in every direction.

**Why this curve (non-normative).** Perceived loudness goes roughly as the amplitude to the power 0.6 (Stevens' power law), so a fall that sounds even is a fall in loudness, not in amplitude. The curve above lets the loudness follow a smoothstep, `1 - t² (3 - 2t)`, which has no audible edge at either sphere, and turns it into an amplitude by the power 5/3: half way between the spheres the sound is half as loud, -10 dB. A smoothstep on the amplitude itself, the curve of earlier drafts of this DECK, is -6 dB half way and -16 dB three quarters of the way, clearly heard almost to the end.

**The region and the outer sphere (non-normative).** The region does not cut the sound. Only whoever has opened the bag holds the item and its key, so only they hear it, and a finder who walks out of the region hears it fade as anywhere else. The spheres reaching past the walls exist for the region's own edges and corners: a sound hidden near a wall can fill the space up to that wall and into the corners, which a fade bound to the region's walls could not.

**Why the caps (non-normative).** Without them, `fade` and `fade-end` have no bound: a single item with a `fade-end` of millions of gibsons would be heard, by everyone who opened its bag, across the whole map, over every sound hidden near it. A hider should be able to give a sound to the whole region, so the sphere's cap is the distance from the centre to a corner: hidden at the centre, at its largest, the sound is at full volume through all of the region and some way past it, and the outer sphere a tenth larger lets it fade out past the corners instead of stopping at them. It is still a thing of its place: it is heard only by whoever opened the bag, and the bag must still be found, at its own coordinate, before anyone hears anything. The caps depend only on the height, not on where the source is, so a hider near a wall is not held to a smaller sphere than one at the centre; a source at an edge simply reaches farther outside and does not fill the far side. They are written in integers so that two readers never disagree by a gibson about where a sound falls silent. They are rules for the reader, not only the writer, since a reader cannot trust what another client, or an older one, wrote.

### 4.3 The listener

The listener is the point a client hears from. It is the client's choice, and a client SHOULD say what it uses:

- ONOSENDAI hears from the camera: in first person (WALK mode) that is the avatar's eyes, and in an orbiting view it is the camera itself, so zooming out takes the ear away from what it hears.
- A client with no camera, such as an agent, hears from its avatar's coordinate.

A client that draws the world at a scale, such as one scene unit to `2^k` gibsons, converts its scene distances to gibsons, so that the spheres and the fade stay the same size in gibsons at every scale.

### 4.4 Direction

A client SHOULD place the sound by its direction from the listener (stereo panning or a 3D panner). It MUST NOT add a distance attenuation of its own on top of §4.2: the loudness of §4.2 is the only effect distance has.

### 4.5 First person only

An item with the `walk` tag is heard in space only while the client is in first person (ONOSENDAI's WALK mode). Outside first person its loudness is 0, and its trigger does not fire (§5.2). A client with no first-person mode never plays such an item in space. The `walk` tag says nothing about playing the file by hand (§5.4).

## 5. When it plays (normative for a client that plays it in space)

### 5.1 A loop

An item with `autoplay` and `loop` plays over and over while it is heard, at the loudness of §4.2.

### 5.2 A one-shot

An item with `autoplay` and without `loop` is a one-shot, and its sphere (§4.1), the inner one, is its trigger zone. The listener is **in the zone** when it is within distance `r` of the source (the source is inside the region; the zone may reach past its walls), and, for an item with `walk`, in first person. The trigger fires on an **entry**: the first moment the listener is in the zone after a moment it was not. The first moment a client knows of the item counts as an entry when the listener is in the zone then, so finding the bag while standing in the sphere plays the sound.

- With `retrigger` `once`, or without `retrigger`, the trigger fires the first time only. Later entries do not fire it.
- With `retrigger` `auto`, the trigger fires on every entry: leaving the zone and entering it again plays the sound again.
- An entry while the sound is still playing does not start it over.
- Once started, the sound plays through to its end at the loudness of §4.2 as the listener moves, from the sphere to silence at the outer sphere.
- Whether a `once` trigger has fired is the reader's own record, kept on the device and never published. A client SHOULD let its user reset it (ONOSENDAI: RESET TRIGGER on the item's card), so that the next entry plays the sound once more. A reset while the listener is in the zone waits for the listener to leave and enter again.

### 5.3 Without autoplay

An item without `autoplay` never plays by itself, loop or not, and has no trigger. It plays only by hand (§5.4).

### 5.4 By hand

A reader SHOULD offer to play the file and to save it, whatever the item's tags say. Playing by hand plays the file as it is, not placed in space. Saving saves the decrypted file, named by its `title` and the extension its `m` type has.

Note (non-normative): browsers hold sound back until the page has been touched. A client that would start a sound by itself before then can say so and start it on the first tap (ONOSENDAI shows a tap-to-hear chip).

## 6. Contents (normative)

A bag that publishes its contents (`CYBERSPACE_V2.md` §7.7) counts hidden audio under the kind `audio`: `["contents", "audio", "<count>"]`, one per hidden audio item in the bag's plaintext, written after the kinds §7.7 listed before it. A reader that does not know the kind ignores it, as §7.7 requires.

## 7. Privacy (non-normative)

- The Blossom server sees a blob of a given size, uploaded by a given key at a given time, and nothing else: not that it is audio (§2.2), not what it says, not where it is hidden.
- Many Blossom servers list the blobs a key has uploaded. A hider who does not want their uploads counted can upload from another key or use a server that does not list them; the item does not need the uploader to be the hider.
- A finder can share the key. Hiding a sound is giving it to whoever finds it. The rumor (§3) keeps a copy from carrying the hider's name; it does not keep the sound from spreading.
- The URL rule of §2.3 limits what the item can name, not where its server sends the reader: a server that answers with a redirect can point the reader's fetch anywhere, its own network included, and so can a public name whose DNS answers with a private address. ONOSENDAI follows redirects, because Blossom servers commonly redirect to a CDN; a reader that refuses redirects closes this, at the cost of those servers. What any fetch can return is still checked against `x` before anything is decrypted or played (§2.4).
- Fetching the file tells its server that someone is opening it, from the reader's network address, at that moment. A reader that fetches only once the listener is inside the item's outer sphere (ONOSENDAI) tells it no more than that someone who opened the bag is near the place.

## 8. Vectors

`kinds-vectors.json`, beside this DECK, holds under `audio` a generated test tone (a 40-sample sine, never a recording), the key and nonce it is sealed with, the ciphertext as it would sit on a server, and the item that names it, written as a rumor by the vectors' hider with `autoplay`, `retrigger` `once`, `fade` `6`, `fade-end` `14`, `walk` and `-`. Under `audio.gain` it gives the loudness of §4.2 at nine listeners about a source at `[10.5, 16.5, 16.5]` in a height-5 region (32 gibsons a side), with a sphere of radius 6 and an outer sphere of radius 14, two of them past or on the region's low x wall; under `audio.gain.no_fade_end`, four listeners for the same source without `fade-end`, on an exact gibson (a step of 1), so the outer sphere is 7, with the coordinate that source would carry; under `audio.gain.capped`, seven listeners for the same source with a `fade` and a `fade-end` of 100, past their caps at height 5, so the spheres are 27 and 29, each with the loudness a reader that did not clamp would wrongly give (`unclamped_gain`); under `audio.caps`, `F` and `E` at ten heights from 0 to 85, as decimal strings (they pass 2^53); and under `audio.steps`, the step of §4.1 read back from six coordinates: an exact gibson, a snap to cells of 8, mixed axes, an exact placement that reads back larger than placed, and one coordinate at two heights. `kinds-vectors.mjs` produces all of them.

## 9. Implementations (non-normative)

- ONOSENDAI, the caps (2026-12-03): FADE START and FADE END each stop at their cap wherever the item lands, a deploy writes neither past it (an automatic FADE END that would pass its cap is written out at the cap, so the hide bar shows the whole number every reader hears), and every item heard or drawn in the world, its own or anyone's, is clamped to them.
- ONOSENDAI, two spheres (2026-11-29): FADE START and FADE END on the hide bar, both spheres drawn on the placement ghost and in the world, the outer one fainter; FADE END defaults to one step past FADE START and may reach past the region's walls.
- ONOSENDAI, step 1 (2026-10-23): the item, PLACE AUDIO (the file encrypted and uploaded through the Blossom server picker the profile uses), audio inside chests, the world mark (a music note in the note's blue box) with a legend entry, and the item's card with PLAY, DOWNLOAD and RESET TRIGGER. Step 2 plays sources in space (§4, §5); step 3 adds the fade sphere on the placement ghost and a limit on how many sources sound at once.
- cyberspace-mcp drops a `kind 1063` rumor today, as `CYBERSPACE_V2.md` §7.6 allowed before this DECK. A reader that only lists what a bag holds needs §2.3 and §3.
