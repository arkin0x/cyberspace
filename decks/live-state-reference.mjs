// A reference reader and sealer for DECK-0015 (live state), written from the DECK alone. It shares no code with any
// client. Node 18 or later, with @noble/curves 2.x installed (for BIP-340):
//   import * as L from './live-state-reference.mjs'
// live-state-vectors.mjs checks live-state-vectors.json with it.

import { createCipheriv, createDecipheriv, createHash } from 'node:crypto'
import { schnorr } from '@noble/curves/secp256k1.js'

export const LIVE_KIND = 23335
export const VOUCHER_KIND = 23336
export const MAX_BYTES = 4096
export const CLOCK_S = 30
export const VOUCHER_S = 86_400

const HEX64 = /^[0-9a-f]{64}$/
const int = (v, lo, hi) => typeof v === 'number' && Number.isInteger(v) && v >= lo && v <= hi
const isObject = (v) => typeof v === 'object' && v !== null && !Array.isArray(v)
const sha = (b) => createHash('sha256').update(b).digest()

// ---------- §2: the plaintext ----------

/** A list of 1 to `max` entries, each read by `one`; null when the list or any entry does not read. */
function list(raw, max, one) {
  if (!Array.isArray(raw) || raw.length === 0 || raw.length > max) return null
  const out = raw.map(one)
  return out.includes(null) ? null : out
}
/** dt of each entry not before the one before it. */
const nondecreasing = (xs) => xs.every((e, i) => i === 0 || e[0] >= xs[i - 1][0])
/** Three parts from `at`, each -127 to 127, not all zero. */
function direction(a, at) {
  const d = [a[at], a[at + 1], a[at + 2]]
  return d.every((v) => int(v, -127, 127)) && d.some((v) => v !== 0) ? d : null
}

/** What a reader takes of a plaintext, or null when it ignores the message. */
export function readPlaintext(text) {
  if (typeof text !== 'string' || text.length > MAX_BYTES) return null
  let o
  try { o = JSON.parse(text) } catch { return null }
  if (!isObject(o) || o.v !== 1) return null
  const { t, g, w, p } = o
  if (!int(t, 0, Number.MAX_SAFE_INTEGER) || !int(g, 0, 5_000) || !int(w, 1_000, 15_000) || (p !== 0 && p !== 1)) return null
  const m = list(o.m, 8, (q) => (Array.isArray(q) && q.length >= 5 && int(q[0], 0, g) && int(q[1], 0, 65_535) && int(q[2], 0, 65_535) && int(q[3], 0, 65_535) && int(q[4], 0, 255) ? q.slice(0, 5) : null))
  if (m === null || m[0][0] !== 0) return null
  for (let i = 1; i < m.length; i++) if (m[i][0] <= m[i - 1][0]) return null
  if (m.length > 1 && m[m.length - 1][0] !== g) return null
  const out = { v: 1, t, g, w, p, m }

  const l = list(o.l, 8, (q) => {
    if (!Array.isArray(q) || !int(q[0], 0, g)) return null
    const front = direction(q, 1)
    if (front === null) return null
    const top = q.length >= 7 ? direction(q, 4) : null
    return top ? [q[0], ...front, ...top] : [q[0], ...front]
  })
  if (l && nondecreasing(l)) out.l = l
  const u = Array.isArray(o.u) ? direction(o.u, 0) : null
  if (u) out.u = u
  const h = list(o.h, 4, (q) => (Array.isArray(q) && int(q[0], 0, g) && typeof q[1] === 'string' && q[1].length <= 48 ? [q[0], /^(tool:.+|block:\d+)?$/.test(q[1]) ? q[1] : ''] : null))
  if (h && nondecreasing(h)) out.h = h
  if (o.j === 1 || o.j === 2) out.j = o.j
  const s = o.s
  if (Array.isArray(s) && typeof s[0] === 'string' && s[0].length >= 1 && s[0].length <= 48 && int(s[1], 0, 255) && int(s[2], 0, 100)) {
    out.s = typeof s[3] === 'string' && /^#[0-9a-fA-F]{6}$/.test(s[3]) ? s.slice(0, 4) : s.slice(0, 3)
  }
  const n = list(o.n, 32, (q) => {
    if (!Array.isArray(q) || !int(q[0], 0, g) || !int(q[1], 0, 127) || !int(q[2], 1, 127)) return null
    const note = q.slice(0, 3)
    if (int(q[3], 0, 60_000)) {
      note.push(q[3])
      const bends = list(q[4], 8, (b) => (Array.isArray(b) && int(b[0], 0, 60_000) && int(b[1], -9_600, 9_600) ? b.slice(0, 2) : null))
      if (bends) note.push(bends)
    }
    return note
  })
  if (n && nondecreasing(n)) out.n = n
  if (isObject(o.k)) out.k = o.k
  if (o.q === 1) out.q = 1
  return out
}

// ---------- NIP-01 ----------

export const eventId = (e) => sha(Buffer.from(JSON.stringify([0, e.pubkey, e.created_at, e.kind, e.tags, e.content]), 'utf8')).toString('hex')

export function verifies(e) {
  try {
    if (typeof e.id !== 'string' || eventId(e) !== e.id || !HEX64.test(e.pubkey) || typeof e.sig !== 'string' || !/^[0-9a-f]{128}$/.test(e.sig)) return false
    return schnorr.verify(Buffer.from(e.sig, 'hex'), Buffer.from(e.id, 'hex'), Buffer.from(e.pubkey, 'hex'))
  } catch { return false }
}

/** Signs `template` with `secret`, with `aux` as BIP-340's auxiliary randomness (32 zero bytes in the vectors). */
export function sign(template, secret, aux = new Uint8Array(32)) {
  const pubkey = Buffer.from(schnorr.getPublicKey(secret)).toString('hex')
  const e = { kind: template.kind, created_at: template.created_at, tags: template.tags, content: template.content, pubkey }
  e.id = eventId(e)
  e.sig = Buffer.from(schnorr.sign(Buffer.from(e.id, 'hex'), secret, aux)).toString('hex')
  return e
}

// ---------- §1: the seal ----------

/** The content of §1: AES-256-GCM under the room's key, base64 of the 12 byte nonce, the ciphertext and the 16 byte tag. */
export function seal(key, nonce, text) {
  const c = createCipheriv('aes-256-gcm', key, nonce)
  const body = Buffer.concat([c.update(Buffer.from(text, 'utf8')), c.final()])
  return Buffer.concat([Buffer.from(nonce), body, c.getAuthTag()]).toString('base64')
}

export function open(key, content) {
  try {
    const b = Buffer.from(content, 'base64')
    if (b.length < 28) return null
    const d = createDecipheriv('aes-256-gcm', key, b.subarray(0, 12))
    d.setAuthTag(b.subarray(b.length - 16))
    return Buffer.concat([d.update(b.subarray(12, b.length - 16)), d.final()]).toString('utf8')
  } catch { return null }
}

// ---------- §3: the voucher ----------

/** What a voucher says of `session` at `nowS`: the identity and its day, or null. */
export function readVoucher(k, session, nowS) {
  if (!isObject(k) || k.kind !== VOUCHER_KIND || typeof k.pubkey !== 'string' || !HEX64.test(k.pubkey) || !Number.isInteger(k.created_at) || !Array.isArray(k.tags)) return null
  const one = (name) => {
    const all = k.tags.filter((x) => Array.isArray(x) && x[0] === name)
    return all.length === 1 && typeof all[0][1] === 'string' ? all[0][1] : null
  }
  if (one('session') !== session) return null
  const at = k.created_at, until = Number(one('expiration') ?? NaN)
  if (!Number.isInteger(until) || until <= nowS || until <= at || until - at > VOUCHER_S || at > nowS + CLOCK_S) return null
  return verifies(k) ? { identity: k.pubkey, created_at: at, expiration: until } : null
}

// ---------- §6: reading an event ----------

/** The room an event is filed under when its outside is a live message's (§1, §6 rule 1), else null. */
export function roomOf(e, nowS) {
  if (!isObject(e) || e.kind !== LIVE_KIND || typeof e.content !== 'string' || e.content.length > MAX_BYTES) return null
  if (!Number.isInteger(e.created_at) || Math.abs(e.created_at - nowS) > CLOCK_S) return null
  if (!Array.isArray(e.tags) || !e.tags.every(Array.isArray)) return null
  const d = e.tags.filter((x) => x[0] === 'd')
  if (d.length !== 1 || typeof d[0][1] !== 'string' || !HEX64.test(d[0][1])) return null
  return Buffer.byteLength(JSON.stringify(e), 'utf8') <= MAX_BYTES ? d[0][1] : null
}

/**
 * One event, read without memory of any before it. `rooms` maps a lookup_id to its key. The stage names the first check
 * that refused it, in §6's order (outside, seal, message, signature), or `accepted` with the identity its own voucher
 * speaks for.
 */
export function readEvent(e, nowS, rooms) {
  const id = roomOf(e, nowS)
  if (id === null) return { stage: 'outside' }
  const key = rooms[id]
  if (!key) return { stage: 'room' }
  const text = open(key, e.content)
  if (text === null) return { stage: 'seal' }
  const message = readPlaintext(text)
  if (message === null) return { stage: 'message' }
  if (!verifies(e)) return { stage: 'signature' }
  const v = message.k ? readVoucher(message.k, e.pubkey, nowS) : null
  return { stage: 'accepted', session: e.pubkey, identity: v ? v.identity : null, message }
}

// ---------- §6 rule 4: spans ----------

/**
 * Takes spans from one session in order. `held` is a list of accepted `{ t0, t1, w }`; `played` the moment being drawn,
 * or null. Returns 'used', 'repeat' (the same span again), 'overlap' or 'late'.
 */
export function takeSpan(held, t, g, w, played) {
  const t0 = t, t1 = t + g
  let i = held.length
  while (i > 0 && held[i - 1].t0 > t0) i--
  const before = held[i - 1], after = held[i]
  if (before && before.t0 === t0 && before.t1 === t1) return 'repeat'
  if ((before && before.t1 > t0) || (after && after.t0 < t1) || (after && t0 === t1 && after.t0 === t0)) return 'overlap'
  const afterRest = !after && held.length > 0 && held[held.length - 1].w > 5_000
  if (played !== null && t0 < played && !afterRest) return 'late'
  held.splice(i, 0, { t0, t1, w })
  return 'used'
}
