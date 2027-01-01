# DECK-0015: Live state

DECK: 0015
Title: Live state
Status: Draft
Mandatory: no
Created: 2026-12-21
Last updated: 2027-01-01
Requires: `CYBERSPACE_V2.md` §2.2 (coordinates and planes), §4.5 (aligned regions), §7.2 (region keys and `lookup_id`), §7.6 (the cipher), §8.7.3 (resolving a chain), §8.11 (virtual brackets), §8.13 (the no-broadcast tag); DECK-0004 (locks); NIP-01, NIP-40

---

## Abstract

Live state is what an identity's body is doing now: its path between movement actions, its facing, what it holds, the ship it flies and the notes it plays. It travels in one ephemeral kind, sealed to the room it happens in, and signed by a session key that the identity vouches for once a day. It is presentation. It never says where an identity stands.

## Terms

- **Room:** the aligned region of height 12 (`CYBERSPACE_V2.md` §4.5) that contains the sender's live position. A room and its twin in the other plane share a key and a `lookup_id`.
- **Room key:** the region key of the room (`CYBERSPACE_V2.md` §7.2). Its `lookup_id` is the lowercase hex of SHA-256 of the key.
- **Session key:** a keypair a device makes for one identity, for a limited time, to sign live messages.
- **Voucher:** the identity's signed statement that a session key speaks for it.
- **Chain position:** where the identity stands by `CYBERSPACE_V2.md` §8.7.3.

## 1. The message: `kind 23335`

| Part | Value |
|---|---|
| `pubkey`, `sig` | the session key's |
| `created_at` | the time of sending |
| `tags` | exactly one `["d", "<lookup_id of the room>"]`, 64 lowercase hex, and `["client", "<name of the app>"]` when the app has a name to give |
| `content` | the plaintext of §2, encrypted with the room key: AES-256-GCM with a 12 byte nonce, the content being base64 of the nonce, the ciphertext and the 16 byte tag, as the payload of `CYBERSPACE_V2.md` §7.6 |

A writer MUST NOT add another tag. A reader MUST ignore every tag but `d`, and MUST ignore an event with no `d`, more than one, or one that is not 64 lowercase hex. The `client` tag names the app only, with no version. In particular a writer MUST NOT add an identity's pubkey, a coordinate, NIP-70's `-` or the no-broadcast tag. The whole event, as NIP-01 JSON, MUST NOT exceed 4,096 bytes, and neither may its `content`. A writer MUST use a fresh random nonce for each message.

## 2. The plaintext

A JSON object in UTF-8, at most 4,096 characters. All numbers are integers.

| Field | Value |
|---|---|
| `v` | `1`. REQUIRED |
| `t` | the start of the span the message covers, Unix milliseconds, 0 or more. REQUIRED |
| `g` | the length of that span, milliseconds, 0 to 5,000. REQUIRED |
| `w` | the sender expects to send again within this many milliseconds, 1,000 to 15,000. REQUIRED |
| `p` | the plane bit, `0` or `1`. REQUIRED |
| `m` | 1 to 8 path points `[dt, x, y, z, mode]`. REQUIRED. `dt` is milliseconds after `t`, 0 to `g`: the first is 0, each is after the one before, and with more than one point the last is `g`. One point with `g` of 0 is a user at rest; one point with a larger `g` stands there for that long. `x`, `y`, `z` are sixteenths of a gibson from the room's base, 0 to 65,535, and give the avatar's origin, the point that stands on the ground. `mode` is 0 to 255: 0 on foot, 1 in the air, 2 flying, 3 aboard a ship. A reader ignores parts after the fifth |
| `l` | 1 to 8 of `[dt, x, y, z]` or `[dt, x, y, z, ux, uy, uz]`, `dt` 0 to `g`, each not before the one before: the direction the body's front faces, along the Cyberspace axes, each -127 to 127, not all zero. Aboard a ship that flies (`mode` 3 with a whole attitude: looping, rolled, upside down), a writer SHOULD add `ux, uy, uz`, the ship's top at that moment in the same form, square to the front; it adds them to every look point of the message or to none. A reader that knows them turns the body by the front and the top of each look point, and `u` does not apply to those points. A reader MUST ignore a top that is malformed or all zero alone and keep the look. A reader that does not know them reads the first four parts, as it reads any array with more parts than it knows (added in ONOSENDAI 2.71.0; 2.70.0 readers take the first four). A reader ignores the whole of `l` when any look point in it is malformed |
| `u` | `[x, y, z]`, the body's up in the same form, not all zero. Absent means +Y. A writer that adds tops to its look points still writes `u`, the ship's latest top, for readers without them |
| `h` | 1 to 4 of `[dt, item]`, `dt` 0 to `g`, each not before the one before: what the hand holds from that moment. `item` is a string of at most 48 characters: `tool:<name>`, `block:<id>` with `id` in decimal digits, or empty for nothing. A reader reads any other string as nothing. Absent means nothing |
| `j` | the path begins after a jump, and does not continue from the message before. `1`: a `hop` or a sidestep. `2`: a respawn, a hyperspace action or a change of plane. A reader ignores any other value |
| `s` | `[kind, step, burn]` or `[kind, step, burn, color]`: the ship flown, a name of 1 to 48 characters; its throttle step, 0 to 255; its afterburner, 0 to 100; and optionally its light as `#rrggbb` in either case. A reader ignores a color that does not read, and parts after the fourth |
| `n` | 1 to 32 notes `[dt, pitch, loudness]`, `[dt, pitch, loudness, length]` or `[dt, pitch, loudness, length, bends]`, `dt` 0 to `g`, each not before the one before. `pitch` is a MIDI number, 0 to 127. `loudness` is 1 to 127. `length` is milliseconds, 0 to 60,000. `bends` is 1 to 8 of `[ms after the note, cents]`, 0 to 60,000 and -9,600 to 9,600. A reader ignores `bends` when there is no `length` or when they do not read, and keeps the note |
| `k` | the voucher (§3), a JSON object |
| `q` | `1`: asks those present to answer |

- A reader MUST ignore a field it does not know. It MUST read the rest of the message when it does not know the value of `h`, the ship in `s` or a `mode`.
- A reader MUST ignore a message whose `v` it does not know, that is not a JSON object, or that lacks a REQUIRED field or has one malformed. It ignores any other malformed field alone.
- Single-letter fields are defined only here. An application's own field MUST have a longer name.
- Each message is complete. No field is relative to an earlier message.
- **Continuing.** While its user moves, a writer starts each message at the moment and the place the one before ended, unless it writes `j`. After a rest, it starts at the moment its user set off, from the place of the rest. Across a room's wall the places may differ by a sixteenth of a gibson. When its user comes to rest, a writer sends a message whose last point is at rest.
- **Choosing points.** At every moment, the place on the straight line between two points SHOULD be within half a gibson of the true place. A line between two points MUST NOT cross a wall that the writer's user went round. A writer that needs more than 8 points for this sends early, but not more than twice a second on average, with at most 3 at once.
- **Fitting.** A writer whose sealed message would exceed §1's size leaves out the notes' bends first, then the voucher, which it then carries in its next message.

## 3. The session key and its voucher: `kind 23336`

A voucher is an event signed by the identity:

| Part | Value |
|---|---|
| `kind` | `23336` |
| `pubkey` | the identity |
| `created_at` | when it was signed |
| `["session", "<session pubkey, 64 lowercase hex>"]` | exactly one |
| `["expiration", "<Unix seconds>"]` | exactly one, after `created_at` and at most 86,400 after it |
| `content` | text for the person signing it. Readers ignore it |

- A reader takes a voucher for a session key only when it is `kind 23336`, names that key in its one `session`, has one `expiration` that is after `created_at`, at most 86,400 after it and after the reader's clock, has a `created_at` no more than 30 seconds after the reader's clock, and its signature verifies.
- A writer SHOULD date a voucher five minutes back, so that one signed under a fast clock is not refused as from the future. It SHOULD make a new session key rather than carry a voucher within a minute of its expiration.
- A voucher MUST NOT be published on its own. It is carried in `k`.
- A writer MUST use a different session key for each identity and each device. It MUST delete the secret when the voucher expires, or its user logs out or changes identity.
- A writer that has a voucher carries `k` when it answers a `q`, in its first message in a room, when somebody comes within 512 gibsons, and at least every 15 seconds while it sends. A message whose only purpose is `q` needs none, and SHOULD carry none while the writer has heard nobody.
- A message from a session key speaks for an identity when that key has sent a message carrying a voucher that names the key, that the reader takes, and that has not expired. The voucher counts only when it arrives in a message signed by the session key it names. A voucher older than the one the reader holds for that key changes nothing. A key vouched for by another identity belongs to that identity from then on.
- When an identity has vouched for several session keys, the voucher with the largest `created_at` counts, then the lower session pubkey. A newer voucher also takes the identity over from one that has expired.
- A message from a session key that does not speak for an identity known to the reader MUST NOT be shown or heard. Its `q` MAY be answered.

## 4. Which room, and listening

- A writer cuts a path that crosses a room's wall at the wall, and seals each part to the room it lies in. A point that opens a part on the wall belongs to the room the path goes on into.
- A reader SHOULD subscribe to `kind 23335` with a `#d` filter naming its own room and every neighboring room whose nearest point is within 512 gibsons. It SHOULD let a room go only when it is a little farther (ONOSENDAI: 64 gibsons), so that walking along the line does not churn the subscription.

## 5. When to send

- A writer sends one message with `q` when it enters a room it has not asked in the last 45 seconds, when it reconnects, when it corrects its clock, and when it has been kept from sending for 20 seconds while somebody is there. It sends questions at least 5 seconds apart.
- A writer that receives a `q` SHOULD answer once with its full state, after a random wait of 0.4 to 3 seconds, at most once every 10 seconds.
- While it has heard another session within 45 seconds, a writer sends at least every 15 seconds. It sends more often only while its state changes and a live identity is within 512 gibsons: every 1 second with at most 10 such identities, 2 seconds with at most 20, and 5 seconds with more. While its user moves, it changes that time by at most 100 milliseconds from one message to the next. A writer whose user is playing MAY keep to 1 second while at most four such identities are playing. In all it sends at most 2 messages a second on average, with at most 6 at once.
- Otherwise it sends nothing but questions.
- It MUST NOT send while its user travels above 96 gibsons a second other than in the air (`mode` 1); it sends again once its user has been slower for a second. It MUST NOT send inside a virtual bracket (`CYBERSPACE_V2.md` §8.11), while its user's public events would carry the no-broadcast tag, while its user is in transit, or while its user's chain is held back or in conflict.
- It MUST send nothing while its page is hidden.
- It MAY send without being asked while its user's actions are public. It MUST offer its user a way to turn sending off, and MUST send nothing from the moment it is off, not even what it had gathered until then.

## 6. Reading

A reader MUST drop a message unless all of these hold:

1. it is `kind 23335`, at most 4,096 bytes with a `content` of at most 4,096 characters, its `created_at` is within 30 seconds of the reader's clock, and it has exactly one `d` of 64 lowercase hex;
2. it decrypts with the key of the room its `d` names, and the plaintext reads (§2);
3. its signature verifies, and its session key speaks for an identity (§3);
4. its span does not overlap one already accepted from the session, and has not already been played. The same span again changes nothing. A message that arrives out of order and passes this is put in its place. A message that comes after the latest one accepted, when that one was a rest (its `w` above 5,000), has not been played even if it begins earlier than the moment being drawn: its user set off from the rest then, and the reader plays it from there.

A reader MUST NOT show an identity because of a live message. It applies live state only to an identity whose chain position it knows, on a valid chain, in the plane `p`. It MUST return the identity to its chain position when:

- a path point is more than 1,024 gibsons from the chain position;
- two points imply more than 128 gibsons a second, or more than 512 when the earlier one's `mode` is 1 (a reader MAY allow a fifth of a gibson for rounding);
- the live position has been more than 8 gibsons from the chain position for 45 seconds without a new movement action from the identity; or
- no message has come for three times the last `w`. In this case only, a reader MAY keep the last live position for up to 12 seconds, until a new movement action brings the chain position near it.

After a failed check, a reader SHOULD go back to live state only once messages have passed every check for 2 seconds. A message with `j` whose path is beyond that distance is not a failed check. The reader draws the identity where it was until the chain brings a movement action for the jump. When only messages of moments already played arrive for about 2 seconds, the sender's clock has been put back: the reader SHOULD begin that session's path anew.

A reader SHOULD bound the messages it reads from one session to about 2 a second with a burst of about 10, since a slow network delivers several seconds of honest messages at once. It SHOULD check the cheap parts first and the signature last, and bound all it reads from sessions it does not yet know. It SHOULD honor its user's mutes before it draws or sounds anything, and ignores its own session and its identity's other devices.

### 6.1 Joining smoothly

- A reader draws the path along the straight lines between points. It MAY smooth the speed along them. While `mode` is not 0 it MAY curve the path by at most half a gibson, where that crosses no wall it knows of.
- It SHOULD NOT draw a place beyond the last point it holds. When it runs out, it SHOULD slow to a stop on the path.
- It interpolates directions along the shorter arc.
- When it changes between live state and the chain, or between two parts of a path that do not meet, it SHOULD blend from the place it is drawing. It MUST NOT show the identity passing through a wall it knows of that the path did not cross: it fades the identity out and in instead.
- It shows a spawn, a hyperspace action, a change of plane and a long hop as a jump, with nothing drawn between. `j` = `2` is always shown so, however near. `j` = `1` MAY be drawn as a glide when it is short.
- When the chain shows a jump and no live message has shown it within the reader's delay and one gap, the reader shows the chain's.

## 7. Live state decides nothing (normative)

A live message is not a chain event. It never moves an identity and never affects any chain's validity. No client, game or DECK may use one to decide where an identity stands or stood, or whether it may open, take, sight, enter, claim or win anything, or to count, rank or prove anything.

## 8. Playing in time

- A reader plays each point, look and note at a fixed delay behind the sender: at least the longer of `g` and the usual gap, plus 750 milliseconds.
- It relates the sender's `t` to its own clock by the least delay among recent messages, not by assuming the clocks agree.
- It MUST NOT play a note early. It SHOULD drop a note whose moment has passed. While notes are sounding or waiting, it SHOULD change its delay only in a rest of at least 300 milliseconds. Movement may be played up to a tenth faster or slower to change the delay, and faster still to recover from a late message.
- The voice is that of the instrument in `h`, or the reader's own plain voice.

## 9. Locks that ask for a melody

Playing at a lock (DECK-0004) is not playing in the world. A writer MUST NOT put a note played at a lock in a message, then or afterwards. It keeps sending what it would send for the same user standing or moving there without playing: `h` keeps its value from before, and neither a field, a pause, nor the time or size of a message shows that the lock is being played.

## 10. Audiences

A broadcaster (`CYBERSPACE_V2.md` §8.13) MUST NOT show live state, sound it or keep it. A reader SHOULD NOT store live messages.

## 11. Relays

A relay that carries live state accepts `kind 23335`, SHOULD cap it at 4,096 bytes and SHOULD limit each connection to about 3 a second. It SHOULD refuse `kind 23336`.

## 12. Test vectors

`decks/live-state-vectors.json` holds 12 vouchers (one good, one dated 30 seconds ahead, and one refused by each rule of §3), 30 plaintexts read alone (at rest, standing for a while, every field, a ship flying a loop with its tops, tops on some look points only, tops that do not read, unknown fields and values, malformed optional fields, too many held items, bends without a length, and one refused by each rule of §2), 18 sealed events (a full message with its voucher, the loop with its tops, a loop written by ONOSENDAI 2.71.0's own writer from a looping ship, a question, a voucher carried by another session, an extra tag, the clock's edge, and one refused by each rule of §1 and §6: kind, `d` missing, doubled or not lowercase, too old, too new, too big, sealed to another room, a broken seal, a bad signature, a plaintext that does not read), and 6 sequences of spans (in order, repeated, overlapping, out of order, already played, setting off after a rest). Every look point with a top also carries what a 2.70.0 reader takes of it. Keys are SHA-256 of labels, nonces come from the case names, and signatures use zero auxiliary randomness, so the file is the same each time it is made.

The cases are in `decks/live-state-cases.mjs`. ONOSENDAI's own code writes every expectation, through `decks/live-state-vectors-onosendai.test.ts` (its header says how to run it in an ONOSENDAI checkout). `decks/live-state-vectors.mjs` checks the file with `decks/live-state-reference.mjs`, a reader written from this DECK alone: it derives every key from its label, seals and signs every event again and compares the bytes, then reads every voucher, plaintext, event and span (Node 18 or later, with `@noble/curves` 2.x installed):

```
node decks/live-state-vectors.mjs
```

The file is not normative: where it disagrees with this DECK, the DECK is right.

## 13. Security considerations

- **The seal is a place, not a secret.** Chains are public and a height 12 key costs milliseconds, so anyone who follows an identity can read its live state from anywhere.
- **A relay learns** which session keys share a room and when. It does not learn the identity from the event, but may from the connection.
- **A leaked voucher** links a session key to an identity. It lets nobody speak for that identity without the session secret.
- **A stolen session secret** can fake live state within the bounds of §6 until the voucher expires.
- **One key, many messages.** AES-GCM with random nonces is held safe to about 2^32 messages under one key. A room that never falls below 10 messages a second takes over 13 years to reach that.

## 14. Implementations (non-normative)

- ONOSENDAI 2.71.0 (`src/lib/live`): writes and reads all of this DECK except notes, which it reads but neither writes nor plays.
- `decks/live-state-reference.mjs`: the reference reader and sealer of §1 to §3 and §6, and `decks/live-state-vectors.mjs`, the checker of `decks/live-state-vectors.json` (§12).
