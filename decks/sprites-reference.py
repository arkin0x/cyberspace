#!/usr/bin/env python3
"""
sprites-reference.py - reference arithmetic and test vectors for DECK-0011,
Sprites. Draft only: every domain string ends in _DRAFT, as DECK-0008 §9 does
for constructions not yet ratified.

Inputs, and nothing else:
  - coordinates (CYBERSPACE_V2.md §2.2, §2.3)
  - terrain K (CYBERSPACE_V2.md §5.2)
  - Bitcoin block hashes and header times: the real blocks 970,400 to 970,619
    embedded in the cyberspace repo's decks/seeds-vectors.json (read-only).

Two populations: residents (§3.1 to §5.6), which stay in their own region, and
travellers (§3.8, §5.7 to §5.9), which ride shared currents.

Usage, from the repository root:
  python3 -I decks/sprites-reference.py decks/seeds-vectors.json > decks/sprites-vectors.json

decks/sprites-encounters.py measures, with this code, how often a player meets one.
"""

import functools
import hashlib
import json
import random
import sys

# ---------------------------------------------------------------- spec reuse

AXIS_BITS = 85


def xyz_to_coord(x, y, z, plane=0):  # CYBERSPACE_V2.md §2.3
    coord = plane & 1
    for i in range(AXIS_BITS):
        coord |= ((z >> i) & 1) << (1 + i * 3)
        coord |= ((y >> i) & 1) << (2 + i * 3)
        coord |= ((x >> i) & 1) << (3 + i * 3)
    return coord


# The same interleave from an 8-bit spread table, for the long slab scans of
# main(). It MUST equal xyz_to_coord (checked at start-up in main()).
_SPREAD8 = [sum(((b >> i) & 1) << (3 * i) for i in range(8)) for b in range(256)]


@functools.lru_cache(maxsize=1 << 16)
def _spread(v):
    out, shift = 0, 0
    while v:
        out |= _SPREAD8[v & 0xFF] << shift
        v >>= 8
        shift += 24
    return out


def xyz_to_coord_fast(x, y, z, plane=0):
    return (plane & 1) | (_spread(z) << 1) | (_spread(y) << 2) | (_spread(x) << 3)


def coord32(x, y, z, plane):
    return xyz_to_coord_fast(x, y, z, plane).to_bytes(32, "big")


TERRAIN_DOMAIN_V2 = b"CYBERSPACE_TERRAIN_K_V2"
TERRAIN_CELL_BITS = [3, 7, 9, 11]


def terrain_k(x, y, z, plane):  # CYBERSPACE_V2.md §5.2
    word = 0
    for bits in TERRAIN_CELL_BITS:
        bx, by, bz = (x >> bits) << bits, (y >> bits) << bits, (z >> bits) << bits
        d = hashlib.sha256(TERRAIN_DOMAIN_V2 + bytes([bits]) + coord32(bx, by, bz, plane)).digest()
        word = (word << 4) | (d[0] & 0x0F)
    return bin(word).count("1")


# DECK-0008 §5.1: the fixed sine table, sin(d degrees) x 16384, d = 0..90.
SIN = [0, 286, 572, 857, 1143, 1428, 1713, 1997, 2280, 2563, 2845, 3126, 3406, 3686, 3964, 4240, 4516, 4790, 5063, 5334,
       5604, 5872, 6138, 6402, 6664, 6924, 7182, 7438, 7692, 7943, 8192, 8438, 8682, 8923, 9162, 9397, 9630, 9860, 10087,
       10311, 10531, 10749, 10963, 11174, 11381, 11585, 11786, 11982, 12176, 12365, 12551, 12733, 12911, 13085, 13255,
       13421, 13583, 13741, 13894, 14044, 14189, 14330, 14466, 14598, 14726, 14849, 14968, 15082, 15191, 15296, 15396,
       15491, 15582, 15668, 15749, 15826, 15897, 15964, 16026, 16083, 16135, 16182, 16225, 16262, 16294, 16322, 16344,
       16362, 16374, 16382, 16384]


def isin(d):  # DECK-0008 §5.1
    d = ((d % 360) + 360) % 360
    if d <= 90:
        return SIN[d]
    if d <= 180:
        return SIN[180 - d]
    if d <= 270:
        return -SIN[d - 180]
    return -SIN[360 - d]


def fdiv(a, b):  # DECK-0008 §5.1: rounded toward minus infinity
    return a // b


# ---------------------------------------------------------------- constants

RESIDENT_DOMAIN = b"CYBERSPACE_SPRITE_RESIDENT_DRAFT"
STEP_DOMAIN = b"CYBERSPACE_SPRITE_STEP_DRAFT"
CLASS_MIN, CLASS_MAX = 3, 4   # the residents' classes; the travellers' are T_CLASS_MIN to T_CLASS_MAX
FRAC = 16                     # sprite units per gibson = 2^16
LAG = 21600                   # seconds (6 hours, arkinox 2026-12-16): sprite time runs this far behind the wall clock
SEASON = 2016                 # blocks per lap of the home path (one difficulty period)
CANDIDATES = 3
ODDS_SHIFT = 17               # residents: base odds 2^-(n + 17) per region (a few that stay in one place, 2026-12-21)
HABITAT = [1, 1, 1, 1, 1, 32, 32, 256, 256]  # residents: odds multiplier by hardness |K - 8|
LIGHTS = [1, 1, 2, 3, 5, 8, 13, 21]         # by the top 3 bits of genome byte 4

TRAVELLER_DOMAIN = b"CYBERSPACE_SPRITE_TRAVELLER_DRAFT"
CURRENT_DOMAIN = b"CYBERSPACE_SPRITE_CURRENT_DRAFT"
T_CLASS_MIN, T_CLASS_MAX = 10, 15           # the travellers' classes, equal in number
LANES = 8                                   # currents per class
HOME_BITS = 7                               # a traveller's home cell: 128 gibsons, 4 chunks, a side
T_ODDS_SHIFT = 12                           # base odds 2^-12 per home cell and current ("now and then", 2026-12-21)
T_HABITAT = [1, 1, 1, 1, 1, 2, 2, 4, 4]     # travellers: odds multiplier by hardness
T_SIGHT = 192                               # gibsons: how far off a traveller is within sight
BEAT = 13                                   # median times past averaged by the steady clock


def threshold(n, hardness):
    return HABITAT[hardness] << (32 - n - ODDS_SHIFT)


def t_threshold(hardness, shift=T_ODDS_SHIFT):
    return T_HABITAT[hardness] << (32 - shift)


# ---------------------------------------------------------------- residents

def side_of(k):
    hard = abs(k - 8)
    return "blue" if (hard >= 5 and k < 8) else ("red" if hard >= 5 else "pale")


def resident(n, bx, by, bz, plane):
    """The class-n resident of the aligned height-n region at base (bx, by, bz), or None."""
    assert CLASS_MIN <= n <= CLASS_MAX
    side = 1 << n
    assert bx % side == 0 and by % side == 0 and bz % side == 0
    d = hashlib.sha256(RESIDENT_DOMAIN + bytes([n]) + coord32(bx, by, bz, plane)).digest()
    roll = int.from_bytes(d[0:4], "big")
    if roll >= threshold(n, 8):                 # cannot pass at any hardness: no K needed
        return None
    half = side >> 1
    k = terrain_k(bx + half, by + half, bz + half, plane)
    hard = abs(k - 8)
    if roll >= threshold(n, hard):
        return None
    pref = min(8, max(0, hard + (d[6] % 3) - 1))
    return {
        "class": n, "base": [bx, by, bz], "plane": plane,
        "id": f"{xyz_to_coord(bx, by, bz, plane):064x}:{n}",
        "digest": d.hex(), "roll": roll, "habitat_K": k, "hardness": hard,
        "threshold": threshold(n, hard),
        "side": side_of(k),
        "lights": LIGHTS[d[4] >> 5], "reach_q": 128 + (d[5] >> 1), "pref": pref,
        "size": d[7], "amp": [d[8], d[9], d[10]],
        "phase": [int.from_bytes(d[11 + 2 * i:13 + 2 * i], "big") % SEASON for i in range(3)],
        "freq": [1, 1 + (d[17] & 1), 1 + ((d[17] >> 1) & 1)],
        "shy": d[18], "hue": d[19], "boid_seed": d[20:24].hex(), "lineage": d[24],
        "id_bytes": bytes([n]) + coord32(bx, by, bz, plane),
    }


# ---------------------------------------------------------------- movement

def fine_sin(q):
    """sin of q/2016 of a turn, x16384, from the DECK-0008 table with linear steps between whole degrees."""
    num = q * 360
    d, rem = num // SEASON, num % SEASON
    a, b = isin(d), isin(d + 1)
    return a + fdiv((b - a) * rem, SEASON)


def home(s, h):
    """Home at block height h, in sprite units from the region's base, per axis."""
    n = s["class"]
    centre = 1 << (n + FRAC - 1)
    r_home = 1 << (n + FRAC - 2)
    out = []
    for ax in range(3):
        amp = fdiv(r_home * (s["amp"][ax] + 1), 256)
        q = ((h % SEASON) * s["freq"][ax] + s["phase"][ax]) % SEASON
        out.append(centre + fdiv(amp * fine_sin(q), 16384))
    return out


def target(s, h, block_hash_hex):
    """T(h): where block h sends the sprite, in sprite units from its base. Also returns the candidates."""
    n = s["class"]
    st = hashlib.sha256(STEP_DOMAIN + s["id_bytes"] + bytes.fromhex(block_hash_hex)).digest()
    hm = home(s, h)
    reach = (1 << (n + FRAC - 2)) * s["reach_q"]
    cands = []
    for i in range(CANDIDATES):
        v = []
        for ax in range(3):
            u = int.from_bytes(st[6 * i + 2 * ax:6 * i + 2 * ax + 2], "big")
            v.append(fdiv((u - 32768) * reach, 32768 * 256))
        t = [hm[ax] + v[ax] for ax in range(3)]
        assert all(0 <= c < (1 << (n + FRAC)) for c in t)
        g = [s["base"][ax] + (t[ax] >> FRAC) for ax in range(3)]
        k = terrain_k(*g, s["plane"])
        cands.append({"v": v, "t": t, "K": k, "score": abs(abs(k - 8) - s["pref"])})
    best = min(range(CANDIDATES), key=lambda i: (cands[i]["score"], i))
    return cands[best]["t"], best, cands, st.hex(), hm


def mtp(times, h):  # BIP-113, as DECK-0008 §4.2 uses it
    w = sorted(times[str(x)] for x in range(h - 10, h + 1))
    return w[5]


def ease(f16):
    """Smoothstep on 0..65536 -> 0..65536, integers only."""
    return (f16 * f16 * (3 * 65536 - 2 * f16)) >> 32


def position(s, t_ms, clock, hashes, times):
    """The sprite's centre at wall time t_ms (milliseconds), for a reader whose clock height is `clock`."""
    s_ms = t_ms - LAG * 1000
    lo_h = min(int(h) for h in times) + 10
    k = None
    for h in range(clock, lo_h - 1, -1):
        if 1000 * mtp(times, h) <= s_ms:
            k = h
            break
    if k is None:
        raise ValueError("before the embedded blocks")
    k_lo = k
    while k_lo - 1 >= lo_h and mtp(times, k_lo - 1) == mtp(times, k):
        k_lo -= 1
    A = target(s, k_lo - 1, hashes[str(k_lo - 1)])[0]
    if k == clock:  # the end of this glide is above the clock: rest at its start
        return {"k": k, "k_lo": k_lo, "hold": True, "f16": 0, "e16": 0, "A": A, "B": None, "P": A}
    B = target(s, k, hashes[str(k)])[0]
    m0, m1 = 1000 * mtp(times, k), 1000 * mtp(times, k + 1)
    f16 = ((s_ms - m0) * 65536) // (m1 - m0)
    e16 = ease(f16)
    P = [A[ax] + fdiv((B[ax] - A[ax]) * e16, 65536) for ax in range(3)]
    return {"k": k, "k_lo": k_lo, "hold": False, "mtp_k": m0 // 1000, "mtp_k1": m1 // 1000,
            "f16": f16, "e16": e16, "A": A, "B": B, "P": P}


def in_sight(s, P, x, y, z, plane):
    """Chebyshev test: the centre of the gibson (x, y, z) within 2^n gibsons of P on every axis, same plane."""
    if plane != s["plane"]:
        return False, None
    n = s["class"]
    r = 1 << (n + FRAC)
    d = []
    for ax, c in enumerate((x, y, z)):
        here = ((c - s["base"][ax]) << FRAC) + (1 << (FRAC - 1))
        d.append(here - P[ax])
    return all(abs(v) <= r for v in d), d


def to_gibsons(s, P):
    """A position in sprite units from the base, as absolute gibsons with 16 fractional bits shown as a decimal string."""
    out = []
    for ax in range(3):
        whole = s["base"][ax] + (P[ax] >> FRAC)
        frac = P[ax] & ((1 << FRAC) - 1)
        out.append(f"{whole}+{frac}/65536")
    return out


# ---------------------------------------------------------------- travellers (§3.8, §5.7 to §5.9)

def current_index(n, j):
    """The current's place in lists of all of them: classes from T_CLASS_MIN, LANES to a class."""
    return (n - T_CLASS_MIN) * LANES + j


ALL_CURRENTS = [(n, j) for n in range(T_CLASS_MIN, T_CLASS_MAX + 1) for j in range(LANES)]


def traveller_digest(n, j, bx, by, bz, plane):
    return hashlib.sha256(TRAVELLER_DOMAIN + bytes([n, j]) + coord32(bx, by, bz, plane)).digest()


def traveller(n, j, bx, by, bz, plane, shift=T_ODDS_SHIFT):
    """The traveller of current (n, j) whose home is the cell at base (bx, by, bz), or None. `shift` is only ever
    changed by sprites-encounters.py, to measure a denser world and scale the answer down."""
    assert T_CLASS_MIN <= n <= T_CLASS_MAX and 0 <= j < LANES
    side = 1 << HOME_BITS
    assert bx % side == 0 and by % side == 0 and bz % side == 0
    d = traveller_digest(n, j, bx, by, bz, plane)
    roll = int.from_bytes(d[0:4], "big")
    if roll >= t_threshold(8, shift):
        return None
    half = side >> 1
    k = terrain_k(bx + half, by + half, bz + half, plane)
    hard = abs(k - 8)
    if roll >= t_threshold(hard, shift):
        return None
    return {
        "class": n, "lane": j, "base": [bx, by, bz], "plane": plane,
        "id": f"{xyz_to_coord_fast(bx, by, bz, plane):064x}:{n}.{j}",
        "digest": d.hex(), "roll": roll, "habitat_K": k, "hardness": hard,
        "threshold": t_threshold(hard, shift), "side": side_of(k),
        "lights": LIGHTS[d[4] >> 5], "reach_q": 128 + (d[5] >> 1), "size": d[7],
        # the home point inside the cell, in sprite units from its base: 23 bits an axis
        "home": [int.from_bytes(d[8 + 3 * i:11 + 3 * i], "big") >> 1 for i in range(3)],
        "shy": d[18], "hue": d[19], "boid_seed": d[20:24].hex(), "lineage": d[24],
        "id_bytes": bytes([n, j]) + coord32(bx, by, bz, plane),
    }


@functools.lru_cache(maxsize=None)
def current_genome(n, j):
    """The season of a current: amplitudes, phases and frequencies, read as a resident's are."""
    c = hashlib.sha256(CURRENT_DOMAIN + bytes([n, j])).digest()
    return {"class": n, "lane": j, "digest": c.hex(), "amp": [c[8], c[9], c[10]],
            "phase": [int.from_bytes(c[11 + 2 * i:13 + 2 * i], "big") % SEASON for i in range(3)],
            "freq": [1, 1 + (c[17] & 1), 1 + ((c[17] >> 1) & 1)]}


@functools.lru_cache(maxsize=1 << 16)
def current_offset(n, j, h, block_hash_hex):
    """O(h): how far block h carries everyone on the current from home, in sprite units, per axis."""
    c = current_genome(n, j)
    q_side = 1 << (n + FRAC - 2)
    s = hashlib.sha256(CURRENT_DOMAIN + bytes([n, j]) + bytes.fromhex(block_hash_hex)).digest()
    out = []
    for ax in range(3):
        amp = fdiv(q_side * (c["amp"][ax] + 1), 256)
        q = ((h % SEASON) * c["freq"][ax] + c["phase"][ax]) % SEASON
        u = int.from_bytes(s[2 * ax:2 * ax + 2], "big")
        out.append(fdiv(amp * fine_sin(q), 16384) + fdiv((u - 32768) * q_side, 32768))
    return tuple(out)


def beat(times, h):
    """The steady clock: the mean of the last BEAT median times past, in milliseconds."""
    return fdiv(1000 * sum(mtp(times, h - i) for i in range(BEAT)), BEAT)


def current_glide(t_ms, clock, times):
    """§5.4's steps on the steady clock: (k, k_lo, hold, f16, e16)."""
    s_ms = t_ms - LAG * 1000
    lo_h = min(int(h) for h in times) + 10 + BEAT - 1
    k = None
    for h in range(clock, lo_h - 1, -1):
        if beat(times, h) <= s_ms:
            k = h
            break
    if k is None:
        raise ValueError("before the embedded blocks")
    k_lo = k
    while k_lo - 1 >= lo_h and beat(times, k_lo - 1) == beat(times, k):
        k_lo -= 1
    if k == clock:
        return k, k_lo, True, 0, 0
    b0, b1 = beat(times, k), beat(times, k + 1)
    f16 = ((s_ms - b0) * 65536) // (b1 - b0)
    return k, k_lo, False, f16, ease(f16)


def offset_at(n, j, glide, hashes):
    """O at a moment of a glide (current_glide), in sprite units."""
    k, k_lo, hold, _, e16 = glide
    a = current_offset(n, j, k_lo - 1, hashes[str(k_lo - 1)])
    if hold:
        return list(a)
    b = current_offset(n, j, k, hashes[str(k)])
    return [a[ax] + fdiv((b[ax] - a[ax]) * e16, 65536) for ax in range(3)]


def traveller_position(s, t_ms, clock, hashes, times):
    """A traveller's centre at wall time t_ms, in sprite units from its home cell's base."""
    g = current_glide(t_ms, clock, times)
    o = offset_at(s["class"], s["lane"], g, hashes)
    k, k_lo, hold, f16, e16 = g
    return {"k": k, "k_lo": k_lo, "hold": hold, "f16": f16, "e16": e16, "O": o,
            "P": [s["home"][ax] + o[ax] for ax in range(3)]}


def t_in_sight(s, P, x, y, z, plane):
    """The centre of the gibson (x, y, z) within T_SIGHT gibsons of P on every axis, same plane."""
    if plane != s["plane"]:
        return False, None
    d = [((c - s["base"][ax]) << FRAC) + (1 << (FRAC - 1)) - P[ax] for ax, c in enumerate((x, y, z))]
    return all(abs(v) <= T_SIGHT << FRAC for v in d), d


def home_cells(at, r, o):
    """§7.2: per axis, the first and last home cell (as cell numbers) that can hold a traveller within r gibsons of
    `at` when its current stands at offset o. Clipped to the axis."""
    out = []
    for ax in range(3):
        lo = ((at[ax] - r) << FRAC) - o[ax]            # the least and greatest home point, in sprite units on the axis
        hi = ((at[ax] + 1 + r) << FRAC) - o[ax]
        out.append((max(0, lo >> (HOME_BITS + FRAC)), min((1 << (AXIS_BITS - HOME_BITS)) - 1, hi >> (HOME_BITS + FRAC))))
    return out


def travellers_near(at, r, plane, t_ms, clock, hashes, times, shift=T_ODDS_SHIFT):
    """Every traveller whose centre is within r gibsons of the centre of the gibson `at`, on every axis: with r = T_SIGHT,
    every one within sight. Also how many cells were checked."""
    g = current_glide(t_ms, clock, times)
    found, checked = [], 0
    for n, j in ALL_CURRENTS:
        o = offset_at(n, j, g, hashes)
        X, Y, Z = home_cells(at, r, o)
        for x in range(X[0], X[1] + 1):
            for y in range(Y[0], Y[1] + 1):
                for z in range(Z[0], Z[1] + 1):
                    checked += 1
                    s = traveller(n, j, x << HOME_BITS, y << HOME_BITS, z << HOME_BITS, plane, shift)
                    if not s:
                        continue
                    P = [s["home"][ax] + o[ax] for ax in range(3)]
                    if all(abs(((at[ax] - s["base"][ax]) << FRAC) + (1 << (FRAC - 1)) - P[ax]) <= r << FRAC for ax in range(3)):
                        found.append((s, P))
    return found, checked


# ---------------------------------------------------------------- expected numbers

def expected_tables():
    chunk = 2.0 ** 15                                # gibsons^3
    residents = [{
        "class": n, "range_gibsons": 1 << n, "odds_per_region": f"1 in {1 << (n + ODDS_SHIFT)}",
        "chunks_per_sprite": 1 / (2.0 ** -(n + ODDS_SHIFT) * chunk / 2.0 ** (3 * n)),
    } for n in range(CLASS_MIN, CLASS_MAX + 1)]
    per_class = LANES * 2.0 ** -T_ODDS_SHIFT * chunk / 2.0 ** (3 * HOME_BITS)
    travellers = [{
        "class": n, "range_gibsons": 1 << n, "odds_per_cell_and_current": f"1 in {1 << T_ODDS_SHIFT}",
        "chunks_per_sprite": 1 / per_class,
    } for n in range(T_CLASS_MIN, T_CLASS_MAX + 1)]
    return {"residents": residents, "travellers": travellers,
            "chunks_per_resident": 1 / sum(1 / r["chunks_per_sprite"] for r in residents),
            "chunks_per_traveller": 1 / sum(1 / r["chunks_per_sprite"] for r in travellers)}


def hold_rate(lag, trials=20000, seed=7, steady=False):
    """Monte Carlo: the share of wall time a reader must rest a sprite because the glide's end is above its clock."""
    rnd = random.Random(seed)
    held = 0.0
    total = 0.0
    before = BEAT - 1 if steady else 0
    for _ in range(trials):
        gaps = [rnd.expovariate(1 / 600) for _ in range(40 + before)]
        t = [0.0]
        for g in gaps:
            t.append(t[-1] + g)
        tip = 35 + before             # the reader's tip; clock = tip - 6
        c = tip - 6
        m = sum(sorted(t[c - i - 10:c - i + 1])[5] for i in range(before + 1)) / (before + 1)   # MTP(c), or beat(c); header times in order here
        wait = t[tip + 1] - t[tip]       # until the next block arrives
        start = t[tip]
        # during [start, start + wait) the reader rests while start' - lag >= m
        a = max(start, m + lag)
        held += max(0.0, start + wait - a)
        total += wait
    return held / total


# ---------------------------------------------------------------- main

DEEP = (1 << 60, 1 << 61, 3 << 59)      # where the travellers of the vectors are looked for: far from the axis ends


def main():
    src = json.load(open(sys.argv[1]))
    hashes = src["blocks"]
    times = src["clamp"]["header_times"]
    lo, hi = min(map(int, times)), max(map(int, times))

    out = {"note": "Draft vectors for DECK-0011, Sprites. Not normative: where they disagree with the text, the text is right. Blocks are mainnet 970,400 to 970,619 as embedded in cyberspace decks/seeds-vectors.json.",
           "constants": {"RESIDENT_DOMAIN": RESIDENT_DOMAIN.decode(), "STEP_DOMAIN": STEP_DOMAIN.decode(),
                         "TRAVELLER_DOMAIN": TRAVELLER_DOMAIN.decode(), "CURRENT_DOMAIN": CURRENT_DOMAIN.decode(),
                         "CLASS_MIN": CLASS_MIN, "CLASS_MAX": CLASS_MAX, "T_CLASS_MIN": T_CLASS_MIN, "T_CLASS_MAX": T_CLASS_MAX,
                         "LANES": LANES, "HOME_BITS": HOME_BITS, "FRAC": FRAC, "LAG": LAG, "SEASON": SEASON, "BEAT": BEAT,
                         "CANDIDATES": CANDIDATES, "ODDS_SHIFT": ODDS_SHIFT, "HABITAT": HABITAT,
                         "T_ODDS_SHIFT": T_ODDS_SHIFT, "T_HABITAT": T_HABITAT, "T_SIGHT": T_SIGHT, "LIGHTS": LIGHTS}}

    out["expected"] = expected_tables()
    lags = (7200, 10800, 14400, 18000, 21600)
    out["hold_rate"] = {str(l): round(hold_rate(l), 5) for l in lags}
    out["hold_rate_steady"] = {str(l): round(hold_rate(l, trials=200000, steady=True), 5) for l in lags}

    # MTP ties in the embedded range, and beat ties
    out["mtp_ties"] = [h for h in range(lo + 11, hi + 1) if mtp(times, h) == mtp(times, h - 1)]
    out["beat_ties"] = [h for h in range(lo + 11 + BEAT - 1, hi + 1) if beat(times, h) == beat(times, h - 1)]

    # the fast interleave used by the scans must be the spec's
    rnd = random.Random(11)
    for _ in range(2000):
        x, y, z, pl = rnd.getrandbits(85), rnd.getrandbits(85), rnd.getrandbits(85), rnd.getrandbits(1)
        assert xyz_to_coord_fast(x, y, z, pl) == xyz_to_coord(x, y, z, pl)

    # residents: walk the regions of each class along the z = 0 slab of plane 0, x first (64 regions a row), then y,
    # and take the first resident on ordinary ground and the first in a nebula
    found = {}
    for n in range(CLASS_MIN, CLASS_MAX + 1):
        side = 1 << n
        i = 0
        while not all((n, w) in found for w in ("ordinary", "nebula")):
            r = resident(n, (i % 64) * side, (i // 64) * side, 0, 0)
            i += 1
            if r:
                found.setdefault((n, "nebula" if r["hardness"] >= 5 else "ordinary"), (i, r))
    out["scan"] = {f"{n} {w}": c for (n, w), (c, _) in sorted(found.items())}

    # a region with no resident, for a negative vector: it fails at every hardness, before any K
    d = hashlib.sha256(RESIDENT_DOMAIN + bytes([3]) + coord32(0, 0, 0, 0)).digest()
    roll = int.from_bytes(d[:4], "big")
    assert roll >= threshold(3, 8)
    out["no_resident"] = {"class": 3, "base": [0, 0, 0], "plane": 0, "roll": roll, "max_threshold": threshold(3, 8), "resident": False}

    # the residents that earlier drafts' vectors named (odds 2^-(n + 6), classes 3 to 15): none of them is a sprite now
    out["gone"] = []
    for n, base in ((3, (312, 24, 0)), (15, (1835008, 753664000, 0))):
        d = hashlib.sha256(RESIDENT_DOMAIN + bytes([n]) + coord32(*base, 0)).digest()
        out["gone"].append({"id": f"{xyz_to_coord(*base):064x}:{n}", "roll": int.from_bytes(d[:4], "big"),
                            "max_threshold": threshold(n, 8) if n <= CLASS_MAX else None, "names_a_sprite": False})
        assert n > CLASS_MAX or resident(n, *base, 0) is None

    clock = 970600
    vectors = []
    for _, (_, s) in sorted(found.items()):
        v = {k: s[k] for k in ("class", "base", "plane", "id", "digest", "roll", "threshold", "habitat_K", "hardness",
                                "side", "lights", "reach_q", "pref", "size", "amp", "phase", "freq", "lineage")}
        v["targets"] = []
        for h in (970500, 970501, 970502, 970503):
            T, best, cands, st, hm = target(s, h, hashes[str(h)])
            v["targets"].append({"height": h, "block_hash": hashes[str(h)], "step_digest": st, "home": hm,
                                 "candidates": [{"v": c["v"], "t": c["t"], "K": c["K"], "score": c["score"]} for c in cands],
                                 "chosen": best, "T": T, "T_gibsons": to_gibsons(s, T)})
        # positions at four wall times, for a reader at clock 970,600
        base_t = 1000 * (mtp(times, 970520) + LAG)
        v["positions"] = []
        for dt in (0, 137_000, 301_500, 1_500_000):
            p = position(s, base_t + dt, clock, hashes, times)
            p["t_ms"] = base_t + dt
            p["P_gibsons"] = to_gibsons(s, p["P"])
            v["positions"].append(p)
        # a sighting: an action standing on the gibson under the sprite at the second time, and one just out of sight
        P = v["positions"][1]["P"]
        gx = [s["base"][ax] + (P[ax] >> FRAC) for ax in range(3)]
        far = [gx[0] + (1 << s["class"]) + 1, gx[1], gx[2]]
        v["sightings"] = sightings(s, in_sight, v["positions"][1]["t_ms"], P, gx, far)
        vectors.append(v)
    out["sprites"] = vectors

    # a hold: a reader whose clock is too low for the glide's end
    s = found[(3, "ordinary")][1]
    t_hold = 1000 * (mtp(times, 970560) + LAG) + 5000
    out["hold_example"] = {"sprite": s["id"], "clock": 970560, "t_ms": t_hold,
                           **{k: val for k, val in position(s, t_hold, 970560, hashes, times).items()}}

    # the currents: every one's season and its offset at two blocks, and the steady clock at a few heights
    out["currents"] = [{**current_genome(n, j),
                        "O": {str(h): list(current_offset(n, j, h, hashes[str(h)])) for h in (970519, 970520)}} for n, j in ALL_CURRENTS]
    out["beats"] = {str(h): beat(times, h) for h in range(970518, 970524)}

    # travellers: for class 10 + i on lane i, walk the home cells from DEEP, x first (64 a row), then y, and take the
    # first found; and for class 10 on lane 7 the first whose home is in a nebula
    side = 1 << HOME_BITS
    riders = []
    for n, j, nebula in [(T_CLASS_MIN + i, i, False) for i in range(6)] + [(T_CLASS_MIN, LANES - 1, True)]:
        i = 0
        while True:
            s = traveller(n, j, DEEP[0] + (i % 64) * side, DEEP[1] + (i // 64) * side, DEEP[2], 0)
            i += 1
            if s and (s["hardness"] >= 5 or not nebula):
                break
        riders.append((i, s))
    base_t = beat(times, 970520) + 1000 * LAG
    out["travellers"] = []
    for i, s in riders:
        v = {"cells_checked": i, "base": words(s["base"]), **{k: s[k] for k in ("class", "lane", "plane", "id", "digest", "roll", "threshold",
             "habitat_K", "hardness", "side", "lights", "reach_q", "size", "home", "hue", "lineage")}}
        v["positions"] = []
        for dt in (0, 137_000, 301_500, 1_500_000):
            p = traveller_position(s, base_t + dt, clock, hashes, times)
            v["positions"].append({"t_ms": base_t + dt, **p, "P_gibsons": to_gibsons(s, p["P"])})
        P = v["positions"][1]["P"]
        gx = [s["base"][ax] + (P[ax] >> FRAC) for ax in range(3)]
        far = [gx[0] + T_SIGHT + 1, gx[1], gx[2]]
        v["sightings"] = [{**c, "action_C": words(c["action_C"])} for c in sightings(s, t_in_sight, v["positions"][1]["t_ms"], P, gx, far)]
        out["travellers"].append(v)

    # a home cell at the end of the axes: the traveller is outside space at this moment, so nobody can be in sight of it
    t1 = base_t + 137_000
    g1 = current_glide(t1, clock, times)
    j = next(j for j in range(LANES) if offset_at(T_CLASS_MAX, j, g1, hashes)[2] < -(side << FRAC))   # carried down z by more than a cell
    i, s = 0, None
    while not s:
        s = traveller(T_CLASS_MAX, j, (i % 64) * side, (i // 64) * side, 0, 0)
        i += 1
    P = traveller_position(s, t1, clock, hashes, times)["P"]
    assert P[2] < 0
    out["outside"] = {"id": s["id"], "base": words(s["base"]), "home": s["home"], "t_ms": t1, "P": P, "outside": True}

    # the search: standing 100 gibsons from the first traveller of the vectors, everything within sight, and the same
    # answer from every home cell near it with no use of the current's offset (the check of §7.2)
    s = riders[0][1]
    P = traveller_position(s, t1, clock, hashes, times)["P"]
    at = [s["base"][0] + (P[0] >> FRAC) + 100, s["base"][1] + (P[1] >> FRAC), s["base"][2] + (P[2] >> FRAC)]
    near, checked = travellers_near(at, T_SIGHT, 0, t1, clock, hashes, times)
    assert s["id"] in [x["id"] for x, _ in near]
    out["search"] = {"at": words(at), "plane": 0, "t_ms": t1, "cells_checked": checked, "found": sorted(x["id"] for x, _ in near)}
    check_search(at, t1, clock, hashes, times)

    # a hold on the steady clock
    t_hold = beat(times, 970560) + 1000 * LAG + 5000
    out["traveller_hold_example"] = {"sprite": s["id"], "clock": 970560, "t_ms": t_hold,
                                     **traveller_position(s, t_hold, 970560, hashes, times)}

    json.dump(out, sys.stdout, indent=1)
    sys.stdout.write("\n")


def words(v):
    """Whole coordinates as decimal strings: past 2^53 a JSON number is not exact in every reader."""
    return [str(c) for c in v]


def sightings(s, test, t_ms, P, gx, far):
    ok, d = test(s, P, *gx, 0)
    ok2, d2 = test(s, P, *far, 0)
    ok3, _ = test(s, P, *gx, 1)
    return [
        {"t_ms": t_ms, "action_C": gx, "plane": 0, "delta_units": d, "in_sight": ok},
        {"t_ms": t_ms, "action_C": far, "plane": 0, "delta_units": d2, "in_sight": ok2},
        {"t_ms": t_ms, "action_C": gx, "plane": 1, "in_sight": ok3},
    ]


def check_search(at, t_ms, clock, hashes, times):
    """§7.2 finds every traveller: compared with every home cell in a class-10 current's whole range, in a world made
    64 times denser so that there is something to find."""
    n, j, shift, r = 10, 0, T_ODDS_SHIFT - 6, T_SIGHT
    g = current_glide(t_ms, clock, times)
    o = offset_at(n, j, g, hashes)

    def within(cells):
        ids = []
        for x in range(cells[0][0], cells[0][1] + 1):
            for y in range(cells[1][0], cells[1][1] + 1):
                for z in range(cells[2][0], cells[2][1] + 1):
                    s = traveller(n, j, x << HOME_BITS, y << HOME_BITS, z << HOME_BITS, 0, shift)
                    if s and all(abs(((at[ax] - s["base"][ax]) << FRAC) + (1 << (FRAC - 1)) - s["home"][ax] - o[ax]) <= r << FRAC for ax in range(3)):
                        ids.append(s["id"])
        return ids

    whole = [((at[ax] - r - (1 << (n - 1))) >> HOME_BITS, (at[ax] + r + (1 << (n - 1))) >> HOME_BITS) for ax in range(3)]
    few, every = within(home_cells(at, r, o)), within(whole)
    assert few == every and few, (len(few), len(every))


if __name__ == "__main__":
    main()
