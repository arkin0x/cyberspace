// Checks live-state-vectors.json for DECK-0015 (live state) with live-state-reference.mjs, which was written from the
// DECK alone. The vectors themselves are written by a client's own code (live-state-vectors-onosendai.test.ts, from
// the cases in live-state-cases.mjs), so the two agree only where the client does what the DECK says.
// Run from a directory where @noble/curves (2.x) is installed:
//   node live-state-vectors.mjs
// It re-derives every key, seals and signs every event again from its plaintext, nonce and key and compares the bytes,
// then reads every voucher, plaintext, event and span and compares what it takes with `expect`. It prints one line a
// section and exits non-zero at the first difference.
// Like the other vectors in this repository, the file is not normative: where it disagrees with
// DECK-0015-live-state.md, the DECK is right and the file is a bug.

import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { schnorr } from '@noble/curves/secp256k1.js'
import * as L from './live-state-reference.mjs'
import * as C from './live-state-cases.mjs'

const here = new URL('.', import.meta.url)
const V = JSON.parse(readFileSync(new URL('live-state-vectors.json', here), 'utf8'))
const sha = (s) => createHash('sha256').update(s).digest()
const hex = (b) => Buffer.from(b).toString('hex')
const same = (a, b) => JSON.stringify(sort(a)) === JSON.stringify(sort(b))
function sort(v) {
  if (Array.isArray(v)) return v.map(sort)
  if (v && typeof v === 'object') return Object.fromEntries(Object.keys(v).sort().map((k) => [k, sort(v[k])]))
  return v
}
const fail = (what, got, want) => { console.error(`FAIL ${what}\n  got  ${JSON.stringify(got)}\n  want ${JSON.stringify(want)}`); process.exit(1) }
const check = (cond, what, got, want) => { if (!cond) fail(what, got, want) }

// ---------- Keys ----------

const sk = (label) => new Uint8Array(sha(label))
const pub = (s) => hex(schnorr.getPublicKey(s))
const K = V.keys
const keys = {
  identity_secret: hex(sk(C.LABELS.identity)), identity: pub(sk(C.LABELS.identity)),
  session_secret: hex(sk(C.LABELS.session)), session: pub(sk(C.LABELS.session)),
  other_session_secret: hex(sk(C.LABELS.otherSession)), other_session: pub(sk(C.LABELS.otherSession)),
  region_key: hex(sk(C.LABELS.regionKey)), lookup_id: hex(sha(sk(C.LABELS.regionKey))),
  wrong_region_key: hex(sk(C.LABELS.wrongRegionKey)),
}
check(same(K, keys), 'keys', K, keys)
check(V.now === C.NOW, 'now', V.now, C.NOW)
console.log('keys: derived from their labels')

// ---------- The cases ----------

for (const [list, section] of [[C.VOUCHERS, 'vouchers'], [C.PLAINTEXTS, 'plaintexts'], [C.EVENTS, 'events'], [C.SPANS, 'spans']]) {
  check(list.length === V[section].length, `${section}: count`, V[section].length, list.length)
  list.forEach((c, i) => check(c.name === V[section][i].name && c.rule === V[section][i].rule, `${section} ${i}: name and rule`, V[section][i].name, c.name))
}

// ---------- Vouchers ----------

check(V.vouchers.length === C.VOUCHERS.length, 'voucher count', V.vouchers.length, C.VOUCHERS.length)
for (const v of V.vouchers) {
  const again = L.sign({ kind: v.voucher.kind, created_at: v.voucher.created_at, tags: v.voucher.tags, content: v.voucher.content }, sk(C.LABELS.identity))
  check(again.id === v.voucher.id, `voucher "${v.name}": id`, again.id, v.voucher.id)
  if (!v.name.includes('signature')) check(again.sig === v.voucher.sig, `voucher "${v.name}": signature`, again.sig, v.voucher.sig)
  const got = L.readVoucher(v.voucher, v.session, v.now)
  check(same(got, v.expect), `voucher "${v.name}"`, got, v.expect)
}
console.log(`vouchers: ${V.vouchers.length} read as written (${V.vouchers.filter((v) => v.expect).length} good)`)

// ---------- Plaintexts ----------

check(V.plaintexts.length === C.PLAINTEXTS.length, 'plaintext count', V.plaintexts.length, C.PLAINTEXTS.length)
for (const [i, p] of V.plaintexts.entries()) {
  check(p.text === C.PLAINTEXTS[i].text, `plaintext "${p.name}": text`, p.text, C.PLAINTEXTS[i].text)
  const got = L.readPlaintext(p.text)
  check(same(got, p.expect), `plaintext "${p.name}"`, got, p.expect)
  if ('expect_2_70' in p) {
    // A reader that does not know the tops: the first four parts of each look point.
    const old = p.expect && { ...p.expect, l: p.expect.l?.map((l) => l.slice(0, 4)) }
    if (old && !old.l) delete old.l
    check(same(old, p.expect_2_70), `plaintext "${p.name}": as 2.70.0 reads it`, old, p.expect_2_70)
  }
}
console.log(`plaintexts: ${V.plaintexts.length} read as written (${V.plaintexts.filter((p) => p.expect === null).length} refused)`)

// ---------- Events ----------

const rooms = { [K.lookup_id]: Buffer.from(K.region_key, 'hex') }
check(V.events.length === C.EVENTS.length, 'event count', V.events.length, C.EVENTS.length)
for (const [i, v] of V.events.entries()) {
  const c = C.EVENTS[i], e = v.event
  check(c.name === v.name, `event ${i}: name`, v.name, c.name)
  // The seal: the same bytes from the same key, nonce and plaintext, except where the case breaks it on purpose.
  const key = Buffer.from(c.seal === 'wrong key' ? K.wrong_region_key : K.region_key, 'hex')
  const sealed = L.seal(key, Buffer.from(v.nonce, 'hex'), v.text)
  if (c.seal === 'flipped') check(sealed !== e.content && sealed.length === e.content.length, `event "${v.name}": content`, e.content, sealed)
  else check(sealed === e.content, `event "${v.name}": content`, e.content, sealed)
  // The signature: BIP-340 with zero auxiliary randomness, by the key the case names.
  const signer = sk(c.signer === 'other' ? C.LABELS.otherSession : C.LABELS.session)
  const again = L.sign({ kind: e.kind, created_at: e.created_at, tags: e.tags, content: e.content }, signer)
  check(again.pubkey === e.pubkey && again.id === e.id, `event "${v.name}": id`, again.id, e.id)
  if (c.sig !== 'flipped') check(again.sig === e.sig, `event "${v.name}": signature`, again.sig, e.sig)
  // The tags a writer adds: the room's d and the client's name, nothing else (§1).
  if (!c.tags) check(same(e.tags, [['d', K.lookup_id], ['client', 'ONOSENDAI']]), `event "${v.name}": tags`, e.tags, [['d', K.lookup_id], ['client', 'ONOSENDAI']])
  const got = L.readEvent(e, v.now, rooms)
  check(same(got, v.expect), `event "${v.name}"`, got, v.expect)
  if ('expect_2_70' in v) {
    const old = { ...got.message, l: got.message.l.map((l) => l.slice(0, 4)) }
    check(same(old, v.expect_2_70), `event "${v.name}": as 2.70.0 reads it`, old, v.expect_2_70)
  }
}
const stages = {}
for (const v of V.events) stages[v.expect.stage] = (stages[v.expect.stage] ?? 0) + 1
console.log(`events: ${V.events.length} sealed, signed and read as written (${Object.entries(stages).map(([k, n]) => `${n} ${k}`).join(', ')})`)

// ---------- Spans ----------

check(V.spans.length === C.SPANS.length, 'span count', V.spans.length, C.SPANS.length)
for (const s of V.spans) {
  const held = []
  const got = s.messages.map(([t, g, w], i) => L.takeSpan(held, t, g, w ?? 1_000, s.played?.[i] ?? null))
  check(same(got, s.expect), `spans "${s.name}"`, got, s.expect)
}
console.log(`spans: ${V.spans.length} sequences taken as written`)
console.log('all vectors agree with the reference')
