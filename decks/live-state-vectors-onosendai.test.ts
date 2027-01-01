/**
 * Writes live-state-vectors.json (DECK-0015, live state) with ONOSENDAI's own code, src/lib/live as released in 2.71.0
 * (e40b9b756), and 2.70.0's reader (1c8bff6d1) for what a reader without the look points' tops takes. Nothing here
 * decides a result: every expectation is what that code returns. live-state-vectors.mjs then checks each one with
 * live-state-reference.mjs, written from the DECK alone.
 *
 * To run it, in an ONOSENDAI checkout at e40b9b756:
 *   git show 1c8bff6d1:src/lib/live/message.ts > src/lib/live/message270.ts
 *   cp <cyberspace>/decks/live-state-vectors-onosendai.test.ts src/lib/live/__tests__/liveStateVectors.test.ts
 *   cp <cyberspace>/decks/live-state-cases.mjs src/lib/live/__tests__/
 *   LIVE_VECTORS_OUT=<cyberspace>/decks/live-state-vectors.json npx vitest run src/lib/live/__tests__/liveStateVectors.test.ts
 * and delete the three copies after.
 */
import { createHash } from 'node:crypto'
import { writeFileSync } from 'node:fs'
import { getEventHash, getPublicKey } from 'nostr-tools/pure'
import { schnorr } from '@noble/curves/secp256k1.js'
import { afterAll, expect, it, vi } from 'vitest'
import { bytesToHex, hexToBytes } from '../../events'
import type { EventTemplate, NostrEvent } from '../../events'
import { attributed } from '../../client'
import { verifyFast } from '../../fastVerify'
import { readVoucher, sealLive, voucherTemplate } from '../envelope'
import { LiveInbox } from '../inbox'
import { ABOARD, readLive, writeLive, type LiveMessage } from '../message'
import { readLive as readLive270 } from '../message270'
import { LiveTrack } from '../track'
import { LiveWriter, type LiveOut } from '../writer'

// @ts-expect-error plain JavaScript, no types
import * as C from './live-state-cases.mjs'

const sha = (s: string | Uint8Array): Uint8Array => new Uint8Array(createHash('sha256').update(s).digest())
const keyOf = (label: string): Uint8Array => sha(label)
const identitySk = keyOf(C.LABELS.identity), sessionSk = keyOf(C.LABELS.session), otherSk = keyOf(C.LABELS.otherSession)
const identity = getPublicKey(identitySk), session = getPublicKey(sessionSk), other = getPublicKey(otherSk)
const regionKey = keyOf(C.LABELS.regionKey), wrongKey = keyOf(C.LABELS.wrongRegionKey)
const lookupId = bytesToHex(sha(regionKey))
const NOW: number = C.NOW

/** BIP-340 with 32 zero bytes of auxiliary randomness, so the file is the same each time. */
function signed(t: EventTemplate, sk: Uint8Array): NostrEvent {
  const e = { ...t, pubkey: getPublicKey(sk) } as NostrEvent
  e.id = getEventHash(e)
  e.sig = bytesToHex(schnorr.sign(hexToBytes(e.id), sk, new Uint8Array(32)))
  return e
}
/** As lib/signers.ts signLive does it: the client tag added, signed by the session key. */
const signLiveFixed = (t: EventTemplate, sk: Uint8Array): NostrEvent => signed(attributed(t), sk)

/** The nonce the next seal takes. */
let nextNonce: Uint8Array | null = null
const real = globalThis.crypto.getRandomValues.bind(globalThis.crypto)
vi.spyOn(globalThis.crypto, 'getRandomValues').mockImplementation(<T extends ArrayBufferView | null>(a: T): T => {
  if (a instanceof Uint8Array && a.length === 12 && nextNonce) { a.set(nextNonce); nextNonce = null; return a }
  return real(a as never) as T
})
const nonceFor = (label: string): string => { const n = sha(`cyberspace live state nonce: ${label}`).slice(0, 12); nextNonce = n; return bytesToHex(n) }

// ---------- Vouchers ----------

function voucher(change: { at?: number; span?: number; session?: string; tags?: string; kind?: number; sig?: string } = {}): NostrEvent {
  const t = voucherTemplate(change.session === 'other' ? other : session, NOW - 300 + (change.at ?? 0))
  if (change.span !== undefined) t.tags = t.tags.map((x) => (x[0] === 'expiration' ? ['expiration', String(t.created_at + change.span!)] : x))
  if (change.tags === 'two sessions') t.tags = [...t.tags, ['session', other]]
  if (change.tags === 'no expiration') t.tags = t.tags.filter((x) => x[0] !== 'expiration')
  if (change.tags === 'bad expiration') t.tags = t.tags.map((x) => (x[0] === 'expiration' ? ['expiration', 'tomorrow'] : x))
  if (change.kind) t.kind = change.kind
  const v = signed(t, identitySk)
  if (change.sig === 'flipped') v.sig = v.sig.slice(0, -1) + (v.sig.endsWith('0') ? '1' : '0')
  return v
}
const good = voucher()

const vouchers = C.VOUCHERS.map((c: { name: string; rule: string; change?: object; readAt?: number }) => {
  const ev = voucher(c.change)
  const now = NOW + (c.readAt ?? 0)
  const r = readVoucher(ev, session, now, verifyFast)
  return { name: c.name, rule: c.rule, voucher: ev, session, now, expect: r && { identity: r.identity, created_at: r.at, expiration: r.until } }
})

// ---------- Plaintexts ----------

const shown = (m: LiveMessage | null): unknown => (m === null ? null : JSON.parse(JSON.stringify(m)))
const plaintexts = C.PLAINTEXTS.map((c: { name: string; rule: string; text: string }) => {
  const read = readLive(c.text)
  const out: Record<string, unknown> = { name: c.name, rule: c.rule, text: c.text, expect: shown(read) }
  // What a reader without the tops takes of a message with any look point of more than four parts.
  const raw = (() => { try { return JSON.parse(c.text) as { l?: unknown } } catch { return null } })()
  if (read && Array.isArray(raw?.l) && raw.l.some((l) => Array.isArray(l) && l.length > 4)) out.expect_2_70 = shown(readLive270(c.text))
  return out
})

// ---------- The loop as 2.71.0 writes it ----------

/** A Sailfin looping at 120 degrees a second, 24 gibsons a second along its nose, through LiveWriter as the app runs it (scene/live/ownBody.ts sends the ship's attitude). */
function writtenLoop(): string {
  const sent: LiveOut[] = []
  const writer = new LiveWriter({ send: (o) => sent.push(o) })
  const origin = { x: (1n << 40n) + 1_000n, y: (1n << 40n) + 1_000n, z: (1n << 40n) + 1_000n }
  const w = (120 * Math.PI) / 180, R = 24 / w
  for (let f = 0; f * (1000 / 60) <= 2_500; f++) {
    const ms = f * (1000 / 60), a = w * Math.max(0, ms - 500) / 1_000
    writer.frame({ t: C.T_MS + ms, origin, x: 0.5, y: 10 + R * (1 - Math.cos(a)), z: 0.5 + R * Math.sin(a), mode: ABOARD, plane: 0, look: [0, Math.sin(a), Math.cos(a)], up: [0, Math.cos(a), -Math.sin(a)], attitude: true, item: '', ship: ['sailfin', 2, 0] })
  }
  // The longest message of the loop with its tops: the one that says most of it.
  const loop = sent.filter((o) => o.message.g > 0 && (o.message.l ?? []).some((l) => l.length === 7)).sort((a, b) => b.message.g - a.message.g)[0]
  expect(loop).toBeTruthy()
  // What the host adds as it leaves (lib/live/host.ts): the voucher, in the first message in a room.
  return writeLive({ ...loop!.message, k: good as unknown as Record<string, unknown> }).text
}

// ---------- Sealed events ----------

const PLAINS: Record<string, string> = {
  FULL: JSON.stringify({ ...C.FULL, k: good }),
  TOPS: JSON.stringify(C.TOPS),
  WRITTEN: writtenLoop(),
  ASK: JSON.stringify({ v: 1, t: C.T_MS, g: 0, w: 15_000, p: 0, m: [[0, 8, 0, 8, 0]], l: [[0, 0, 0, 127]], q: 1 }),
  REST: JSON.stringify({ v: 1, t: C.T_MS, g: 0, w: 15_000, p: 0, m: [[0, 8, 0, 8, 0]], l: [[0, 0, 0, 127]] }),
  NO_W: JSON.stringify({ v: 1, t: C.T_MS, g: 0, p: 0, m: [[0, 8, 0, 8, 0]] }),
}
for (const [name, text] of Object.entries(PLAINS)) if (name !== 'NO_W') expect(readLive(text)).toEqual(JSON.parse(text))

const room = { lookupId, key: regionKey }
const flip = (s: string, at: number): string => s.slice(0, at) + (s[at] === 'A' ? 'B' : 'A') + s.slice(at + 1)

type EventCase = { name: string; rule: string; plain: string; signer?: string; tags?: string; kind?: number; at?: number; seal?: string; sig?: string }
const events: unknown[] = []
for (const c of C.EVENTS as EventCase[]) {
  const text = PLAINS[c.plain]
  const sk = c.signer === 'other' ? otherSk : sessionSk
  const nonce = nonceFor(c.name)
  let ev = await sealLive(c.seal === 'wrong key' ? { lookupId, key: wrongKey } : room, text, sk, NOW + (c.at ?? 0), signLiveFixed)
  const again = (change: Partial<EventTemplate>): NostrEvent => signed({ kind: ev.kind, created_at: ev.created_at, tags: ev.tags, content: ev.content, ...change }, sk)
  if (c.kind) ev = again({ kind: c.kind })
  if (c.tags === 'extra') ev = again({ tags: [...ev.tags, ['zz', '1']] })
  if (c.tags === 'none') ev = again({ tags: ev.tags.filter((t) => t[0] !== 'd') })
  if (c.tags === 'two') ev = again({ tags: [['d', lookupId], ...ev.tags] })
  if (c.tags === 'upper') ev = again({ tags: ev.tags.map((t) => (t[0] === 'd' ? ['d', lookupId.toUpperCase()] : t)) })
  if (c.tags === 'padding') ev = again({ tags: [...ev.tags, ['padding', 'x'.repeat(4_096)]] })
  if (c.seal === 'flipped') ev = again({ content: flip(ev.content, 20) })
  if (c.sig === 'flipped') ev = { ...ev, sig: ev.sig.slice(0, -1) + (ev.sig.endsWith('0') ? '1' : '0') }
  // Read by the app's own inbox, fresh for each event, as a relay would hand it over.
  const inbox = new LiveInbox({ room: (id) => (id === lookupId ? { lookupId, key: regionKey, base: { x: 0n, y: 0n, z: 0n } } : undefined), verify: verifyFast, here: () => true, nowS: () => NOW })
  const heard = await inbox.hear(ev, 0, '')
  const stage = heard ? 'accepted' : Object.keys(inbox.dropped)[0]
  const out: Record<string, unknown> = { name: c.name, rule: c.rule, text, nonce, session_signs: c.signer === 'other' ? 'other_session' : 'session', event: ev, now: NOW, expect: heard ? { stage, session: heard.session, identity: heard.identity, message: shown(heard.msg) } : { stage } }
  if (heard && (heard.msg.l ?? []).some((l) => l.length === 7)) out.expect_2_70 = shown(readLive270(text))
  events.push(out)
}

// ---------- Spans ----------

const spans = C.SPANS.map((c: { name: string; rule: string; messages: Array<[number, number, number?]>; played?: Array<number | null> }) => {
  const track = new LiveTrack()
  const taken = c.messages.map(([t, g, w], i) => {
    const m: LiveMessage = { v: 1, t, g, w: w ?? 1_000, p: 0, m: g > 0 ? [[0, 0, 0, 0, 0], [g, 16, 0, 0, 0]] : [[0, 0, 0, 0, 0]] }
    return track.add(m, 0, 0, 0, c.played?.[i] ?? Number.NEGATIVE_INFINITY)
  })
  return { name: c.name, rule: c.rule, messages: c.messages, played: c.played ?? null, expect: taken }
})

it('writes live-state-vectors.json', () => {
  const file = {
    note: 'Vectors for DECK-0015 (live state), written by ONOSENDAI 2.71.0 (e40b9b756, src/lib/live) from live-state-cases.mjs; expect_2_70 by the 2.70.0 reader (1c8bff6d1). Keys are SHA-256 of the labels in live-state-cases.mjs, AES-GCM nonces the first 12 bytes of SHA-256("cyberspace live state nonce: <case name>"), BIP-340 signatures use 32 zero bytes of auxiliary randomness. A reader MUST accept any valid signature and any nonce. Each event breaks at most one rule; its stage says which check refused it: outside (kind, size, clock, d), seal (the room key does not open it), message (the plaintext of §2), signature. An accepted event names the identity its own voucher speaks for, or null. Not normative: where this file and DECK-0015 differ, the DECK is right and the file is a bug.',
    keys: { identity_secret: bytesToHex(identitySk), identity, session_secret: bytesToHex(sessionSk), session, other_session_secret: bytesToHex(otherSk), other_session: other, region_key: bytesToHex(regionKey), lookup_id: lookupId, wrong_region_key: bytesToHex(wrongKey) },
    now: NOW,
    vouchers, plaintexts, events, spans,
  }
  writeFileSync(process.env.LIVE_VECTORS_OUT!, JSON.stringify(file, null, 2) + '\n')
})

afterAll(() => { vi.restoreAllMocks() })
