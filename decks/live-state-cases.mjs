// The cases of live-state-vectors.json (DECK-0015, live state), as plain data with no dependencies. Two programs read
// this list: the generator that writes the vectors with a client's own code (live-state-vectors-onosendai.test.ts,
// ONOSENDAI's src/lib/live as released in 2.71.0), and live-state-vectors.mjs, which checks every vector with
// live-state-reference.mjs, written from the DECK alone. Neither shares anything else with the other.
//
// Every key is SHA-256 of a label, every nonce the first 12 bytes of SHA-256 of a label, and every BIP-340 signature
// uses 32 zero bytes of auxiliary randomness, so the file is the same each time it is made. A reader MUST accept any
// valid signature and any nonce; the fixed ones only make the file reproducible.

/** Unix seconds: the moment every case is read at, unless it says otherwise. 2026-12-23T07:46:40Z. */
export const NOW = 1_798_000_000
export const T_MS = NOW * 1000 - 4_000

export const LABELS = {
  identity: 'cyberspace live state identity',
  session: 'cyberspace live state session',
  otherSession: 'cyberspace live state other session',
  otherIdentity: 'cyberspace live state other identity',
  regionKey: 'cyberspace live state room key',
  wrongRegionKey: 'cyberspace live state another room key',
}

const P = (dt, x, y, z, mode = 0) => [dt, x, y, z, mode]

/** A message with one of every field, as a writer writes it. `k` is filled in with the voucher. */
export const FULL = {
  v: 1, t: T_MS, g: 1_000, w: 1_000, p: 1,
  m: [P(0, 32_768, 20_480, 40_960, 2), P(260, 32_806, 20_480, 40_960, 2), P(1_000, 32_860, 20_496, 41_036, 2)],
  l: [[0, 127, 0, 0], [700, 90, 0, 90]],
  u: [0, 127, 12],
  h: [[0, 'tool:compiler'], [640, 'block:7']],
  j: 1,
  s: ['sailfin', 2, 35, '#7de8ff'],
  n: [[10, 69, 100, 240, [[40, -200], [120, 0]]], [500, 72, 90]],
  k: 'VOUCHER',
}

/** Aboard a ship that flies: each look point carries the ship's top (DECK-0015 §2, `l`). A loop, nose up and over. */
export const TOPS = {
  v: 1, t: T_MS, g: 900, w: 1_000, p: 0,
  m: [P(0, 16_000, 16_000, 16_000, 3), P(300, 16_000, 16_090, 16_060, 3), P(600, 16_000, 16_140, 15_990, 3), P(900, 16_000, 16_120, 15_920, 3)],
  l: [[0, 0, 0, 127, 0, 127, 0], [300, 0, 127, 0, 0, 0, -127], [600, 0, 0, -127, 0, -127, 0], [900, 0, -127, 0, 0, 0, 127]],
  u: [0, 0, 127],
  s: ['sailfin', 3, 0],
}

const REST = { v: 1, t: T_MS, g: 0, w: 15_000, p: 0, m: [P(0, 8, 0, 8, 0)], l: [[0, 0, 0, 127]] }
const TWO = { v: 1, t: T_MS, g: 1_000, w: 1_000, p: 0, m: [P(0, 0, 0, 0), P(1_000, 160, 0, 0)] }
const J = (o) => JSON.stringify(o)
const with_ = (base, change) => J({ ...base, ...change })
const without = (base, key) => { const o = { ...base }; delete o[key]; return J(o) }

/** Plaintexts (DECK-0015 §2), read alone. `expect` is written by the generator: the message as read, or null. */
export const PLAINTEXTS = [
  { name: 'at rest', rule: '§2: one path point and g = 0', text: J(REST) },
  { name: 'standing for a while', rule: '§2: one path point with g above 0 stands there for g', text: with_(REST, { g: 2_000, w: 1_000 }) },
  { name: 'every field', rule: '§2: every field, k as any object', text: with_(FULL, { k: { kind: 23336 } }) },
  { name: 'a ship flying a loop', rule: '§2 l: look points with the ship\'s top', text: J(TOPS) },
  { name: 'tops on some look points only', rule: '§2 l: each look point is read alone', text: with_(TOPS, { l: [[0, 0, 0, 127, 0, 127, 0], [300, 0, 127, 0]] }) },
  { name: 'a top that does not read', rule: '§2 l: a malformed or all-zero top is left out alone, and the look stands', text: with_(TOPS, { l: [[0, 0, 0, 127, 200, 0, 0], [300, 0, 127, 0, 0, 0, 0], [600, 0, 0, -127, 0, 1.5, 0]] }) },
  { name: 'unknown fields and values', rule: '§2: unknown fields, parts, modes, held items, ships and jumps are passed by', text: with_(TWO, { zz: 1, app_wave: { a: [] }, m: [P(0, 0, 0, 0, 7).concat(99), P(1_000, 160, 0, 0, 7)], h: [[0, 'charm:moon']], s: ['hovercraft', 1, 0, 'red', 'x'], j: 3, q: 2 }) },
  { name: 'malformed optional fields', rule: '§2: a malformed field other than a required one is left out alone', text: with_(TWO, { l: [[0, 0, 0, 127], [500, 0, 0, 0]], u: [0, 0, 0], h: [[0, 7]], s: ['skiff', 1, 101], n: [[0, 128, 100]], k: 'voucher' }) },
  { name: 'too many held items', rule: '§2 h: 1 to 4', text: with_(TWO, { h: [[0, ''], [100, 'block:1'], [200, 'block:2'], [300, 'block:3'], [400, 'block:4']] }) },
  { name: 'bends without a length', rule: '§2 n: bends are kept only with a length', text: with_(TWO, { n: [[0, 60, 80, null, [[10, 100]]], [20, 61, 80, 300, [[10, 100]]]] }) },
  { name: 'not JSON', rule: '§2: a JSON object', text: '{"v":1,' },
  { name: 'not an object', rule: '§2: a JSON object', text: '[1]' },
  { name: 'another version', rule: '§2 v: 1', text: with_(REST, { v: 2 }) },
  { name: 'no v', rule: '§2: REQUIRED v', text: without(REST, 'v') },
  { name: 'no t', rule: '§2: REQUIRED t', text: without(REST, 't') },
  { name: 'a time that is not whole', rule: '§2: all numbers are integers', text: with_(REST, { t: T_MS + 0.5 }) },
  { name: 'a negative time', rule: '§2 t: Unix milliseconds', text: with_(REST, { t: -1 }) },
  { name: 'a span too long', rule: '§2 g: 0 to 5,000', text: with_(TWO, { g: 5_001, m: [P(0, 0, 0, 0), P(5_001, 160, 0, 0)] }) },
  { name: 'a promise too short', rule: '§2 w: 1,000 to 15,000', text: with_(REST, { w: 999 }) },
  { name: 'a promise too long', rule: '§2 w: 1,000 to 15,000', text: with_(REST, { w: 15_001 }) },
  { name: 'a third plane', rule: '§2 p: 0 or 1', text: with_(REST, { p: 2 }) },
  { name: 'no path', rule: '§2: REQUIRED m', text: without(REST, 'm') },
  { name: 'an empty path', rule: '§2 m: 1 to 8 points', text: with_(REST, { m: [] }) },
  { name: 'nine points', rule: '§2 m: 1 to 8 points', text: with_(TWO, { m: Array.from({ length: 9 }, (_, i) => P(i * 125, i, 0, 0)) }) },
  { name: 'a first point late', rule: '§2 m: the first dt is 0', text: with_(TWO, { m: [P(1, 0, 0, 0), P(1_000, 160, 0, 0)] }) },
  { name: 'points out of order', rule: '§2 m: each dt after the one before', text: with_(TWO, { m: [P(0, 0, 0, 0), P(500, 1, 0, 0), P(500, 2, 0, 0), P(1_000, 160, 0, 0)] }) },
  { name: 'a last point before the end', rule: '§2 m: with more than one point the last dt is g', text: with_(TWO, { m: [P(0, 0, 0, 0), P(900, 160, 0, 0)] }) },
  { name: 'a place outside the room', rule: '§2 m: x, y, z are 0 to 65,535', text: with_(TWO, { m: [P(0, 65_536, 0, 0), P(1_000, 160, 0, 0)] }) },
  { name: 'a mode past 255', rule: '§2 m: mode is 0 to 255', text: with_(TWO, { m: [P(0, 0, 0, 0, 256), P(1_000, 160, 0, 0)] }) },
  { name: 'too long', rule: '§2: at most 4,096 characters', text: with_(REST, { app_pad: 'x'.repeat(4_096) }) },
]

/**
 * Sealed events (DECK-0015 §1 and §6). Each is made from a plaintext and then changed in one way only; a changed event is
 * signed again, so that it breaks one rule. `sign` says who signs: the session, the other session, or nobody new.
 */
export const EVENTS = [
  { name: 'a full message with its voucher', rule: '§1, §3: accepted; the voucher names the session that signed it', plain: 'FULL' },
  { name: 'a ship flying a loop', rule: '§2 l: accepted with the ship\'s tops', plain: 'TOPS', voucher: false },
  { name: 'the loop as a 2.71.0 writer sent it', rule: '§2 l, §5: written by ONOSENDAI 2.71.0 from a looping ship', plain: 'WRITTEN' },
  { name: 'a question, with no voucher', rule: '§3: a message with no voucher is not shown; its q may be answered', plain: 'ASK' },
  { name: 'a voucher carried by another session', rule: '§3: a voucher counts only in a message signed by the session it names', plain: 'FULL', signer: 'other' },
  { name: 'another tag', rule: '§1: a reader ignores every tag but d', plain: 'REST', tags: 'extra' },
  { name: 'a kind that is not 23335', rule: '§1: kind 23335', plain: 'REST', kind: 23330 },
  { name: 'no d', rule: '§1: exactly one d', plain: 'REST', tags: 'none' },
  { name: 'two d', rule: '§1: exactly one d', plain: 'REST', tags: 'two' },
  { name: 'a d that is not lowercase hex', rule: '§1: d is a lookup_id, 64 lowercase hex', plain: 'REST', tags: 'upper' },
  { name: 'too old', rule: '§6 rule 1: created_at within 30 seconds', plain: 'REST', at: -31 },
  { name: 'too new', rule: '§6 rule 1: created_at within 30 seconds', plain: 'REST', at: 31 },
  { name: 'at the edge of the clock', rule: '§6 rule 1: 30 seconds is within', plain: 'REST', at: -30 },
  { name: 'too big', rule: '§1, §6 rule 1: at most 4,096 bytes, the whole event', plain: 'REST', tags: 'padding' },
  { name: 'sealed to another room', rule: '§6 rule 2: decrypts with the key of the room its d names', plain: 'REST', seal: 'wrong key' },
  { name: 'a broken seal', rule: '§6 rule 2: AES-256-GCM, the tag checks', plain: 'REST', seal: 'flipped' },
  { name: 'a bad signature', rule: '§6 rule 3: the signature verifies', plain: 'REST', sig: 'flipped' },
  { name: 'a plaintext that is refused', rule: '§2: a message that lacks a REQUIRED field is ignored', plain: 'NO_W' },
]

/**
 * Vouchers (DECK-0015 §3), read as a reader reads `k` for `session` at `now`. A voucher is dated 300 seconds back and
 * lasts 86,400 seconds; `at` moves its created_at by that many seconds, `span` sets its expiration's distance from
 * created_at, and `readAt` reads it that many seconds after NOW.
 */
export const VOUCHERS = [
  { name: 'good', rule: '§3', change: {} },
  { name: 'dated 30 seconds ahead', rule: '§3: not from more than 30 seconds in the future', change: { at: 30 + 300 } },
  { name: 'from the future', rule: '§3: not from more than 30 seconds in the future', change: { at: 31 + 300 } },
  { name: 'for another session', rule: '§3: session names the key', change: { session: 'other' } },
  { name: 'expired', rule: '§3: expiration after now', readAt: 86_400 - 300 },
  { name: 'a day and a second', rule: '§3: expiration at most 86,400 after created_at', change: { span: 86_401 } },
  { name: 'ends before it begins', rule: '§3: expiration after created_at', change: { span: 0 } },
  { name: 'two sessions', rule: '§3: exactly one session', change: { tags: 'two sessions' } },
  { name: 'no expiration', rule: '§3: exactly one expiration', change: { tags: 'no expiration' } },
  { name: 'an expiration that is not a number', rule: '§3: expiration is Unix seconds', change: { tags: 'bad expiration' } },
  { name: 'another kind', rule: '§3: kind 23336', change: { kind: 23335 } },
  { name: 'a bad signature', rule: '§3: its signature verifies', change: { sig: 'flipped' } },
]

/** Spans `[t, g]` or `[t, g, w]` (w 1,000 when absent) from one session (DECK-0015 §6, rule 4), taken in order; `played[i]` is the moment the reader is drawing when message i comes, ms after the same origin as t, or null before it has drawn anything. */
export const SPANS = [
  { name: 'in order, touching', rule: '§6 rule 4', messages: [[1_000, 1_000], [2_000, 1_000], [3_000, 0]] },
  { name: 'the same span twice', rule: '§6 rule 4: the same message again changes nothing', messages: [[1_000, 1_000], [1_000, 1_000]] },
  { name: 'overlapping', rule: '§6 rule 4: a span that overlaps one accepted is dropped', messages: [[1_000, 1_000], [1_500, 1_000]] },
  { name: 'out of order, in time', rule: '§6 rule 4: put in its place', messages: [[2_000, 1_000], [1_000, 1_000]] },
  { name: 'already played', rule: '§6 rule 4: a span that begins before the moment being drawn is dropped', messages: [[1_000, 1_000], [3_000, 1_000]], played: [null, 3_500] },
  { name: 'setting off after a rest', rule: '§6 rule 4: after a rest (w above 5,000) a span that begins before the moment being drawn is played from the rest', messages: [[1_000, 0, 15_000], [3_000, 1_000]], played: [null, 3_500] },
]
