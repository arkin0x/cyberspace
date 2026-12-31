// DRAFT, NOT YET RUN: reference for DECK-0010 §8.19.12 (public name records, kind 33346, for the
// Lattice h20, Nexus h24 and Sector h30 tiers). It has not been executed or cross-checked against
// hop-residue-vectors.json yet, and no vectors are generated from it. Like the other reference code in
// this repository it is not normative: where it disagrees with the DECK, the DECK is right.

import { createHash } from 'node:crypto'
import { xyzToCoord, coordToXyz } from './gravity-well-reference.mjs'
import { subtreeCantor } from './blueprints-reference.mjs'

export const RECORD_KIND = 33346
export const PUBLIC_TIERS = ['20', '24', '30']
export const TIER_NAMES = { 20: 'Lattice', 24: 'Nexus', 30: 'Sector' }

const enc = new TextEncoder()
export const NAME_LOOKUP_DOMAIN = enc.encode('CYBERSPACE_NAME_LOOKUP_V1')                 // 25 bytes
export const NAME_SEED_DOMAIN = enc.encode('CYBERSPACE_NAME_SEED_V1')                     // 23 bytes
export const NAME_DOMAINS = {
  prime: enc.encode('CYBERSPACE_NAME_RESIDUE_PRIME_V1'),     // 32 bytes
  leaf: enc.encode('CYBERSPACE_NAME_RESIDUE_LEAF_V1'),       // 31 bytes
  grind: enc.encode('CYBERSPACE_NAME_RESIDUE_GRIND_V1'),     // 32 bytes
  sample: enc.encode('CYBERSPACE_NAME_RESIDUE_SAMPLE_V1'),   // 33 bytes
}

export const sha256 = (...parts) => { const h = createHash('sha256'); for (const p of parts) h.update(p); return new Uint8Array(h.digest()) }
export const hex = (b) => Buffer.from(b).toString('hex')
export const unhex = (s) => new Uint8Array(Buffer.from(s, 'hex'))

// The tier region that holds a gibson, and its base as a coordinate with plane bit 0 (shared with its twin).
export function tierRegion(at, tier) {
  const H = BigInt(tier)
  const x = (at.x >> H) << H, y = (at.y >> H) << H, z = (at.z >> H) << H
  return { tier: Number(tier), x, y, z, baseHex: xyzToCoord(x, y, z, 0) }
}
// d = SHA256(NAME_LOOKUP_DOMAIN || u8(tier) || base as 32 bytes).
export const nameLookup = (tier, baseHex) => hex(sha256(NAME_LOOKUP_DOMAIN, Uint8Array.of(Number(tier)), unhex(baseHex)))
// The seed: SHA256(NAME_SEED_DOMAIN || claimant pubkey || u8(tier) || base || title as UTF-8).
export const nameSeed = (pubkey, tier, baseHex, title) =>
  sha256(NAME_SEED_DOMAIN, unhex(pubkey), Uint8Array.of(Number(tier)), unhex(baseHex), enc.encode(title))

// The exact axis roots of a tier region (the prover's work); residues of region_n follow
// CYBERSPACE_V2.md §5.9 with the seed in place of previous_event_id and the NAME domains.
export const axisRoots = (r) => [subtreeCantor(r.x, r.tier), subtreeCantor(r.y, r.tier), subtreeCantor(r.z, r.tier)]
export { coordToXyz }
