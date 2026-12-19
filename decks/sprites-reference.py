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

Usage, from the repository root:
  python3 -I decks/sprites-reference.py decks/seeds-vectors.json > decks/sprites-vectors.json
"""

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
CLASS_MIN, CLASS_MAX = 3, 15
FRAC = 16                     # sprite units per gibson = 2^16
LAG = 21600                   # seconds (6 hours, arkinox 2026-12-16): sprite time runs this far behind the wall clock
SEASON = 2016                 # blocks per lap of the home path (one difficulty period)
CANDIDATES = 3
ODDS_SHIFT = 6                # base odds 2^-(n + 6) per region (arkinox 2026-12-19: "then they feel more special")
HABITAT = [1, 1, 1, 1, 1, 2, 2, 4, 4]      # odds multiplier by hardness |K - 8|
LIGHTS = [1, 1, 2, 3, 5, 8, 13, 21]         # by the top 3 bits of genome byte 4


def threshold(n, hardness):
    return HABITAT[hardness] << (32 - n - ODDS_SHIFT)


# ---------------------------------------------------------------- residents

def resident(n, bx, by, bz, plane):
    """The class-n resident of the aligned height-n region at base (bx, by, bz), or None."""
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
        "side": "blue" if (hard >= 5 and k < 8) else ("red" if hard >= 5 else "pale"),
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


# ---------------------------------------------------------------- expected numbers

def expected_table():
    rows = []
    for n in range(CLASS_MIN, CLASS_MAX + 1):
        p = 2.0 ** -(n + ODDS_SHIFT)
        per_chunk = p * (2.0 ** (15 - 3 * n))       # chunk = 2^15 gibsons^3
        rows.append({
            "class": n, "range_gibsons": 1 << n,
            "range_words": ("1 cube" if n == 3 else (f"{(1 << n) / 32:g} chunk" + ("" if n == 5 else "s")) if n >= 5 else f"{1 << (n - 3)} cubes"),
            "odds_per_region": f"1 in {1 << (n + ODDS_SHIFT)}",
            "share_of_sprites_covering_a_point": f"1 in {1 << (n - 2)}",
            "expected_per_chunk": per_chunk,
            "chunks_per_sprite": (1 / per_chunk),
            "expected_per_h12_region": p * 2.0 ** (36 - 3 * n),
        })
    return rows


def hold_rate(lag, trials=20000, seed=7):
    """Monte Carlo: the share of wall time a reader must rest a sprite because the glide's end is above its clock."""
    rnd = random.Random(seed)
    held = 0.0
    total = 0.0
    for _ in range(trials):
        gaps = [rnd.expovariate(1 / 600) for _ in range(40)]
        t = [0.0]
        for g in gaps:
            t.append(t[-1] + g)
        tip = 35                      # the reader's tip; clock = tip - 6
        c = tip - 6
        m = sorted(t[c - 10:c + 1])[5]   # MTP(c), header times in order here
        wait = t[tip + 1] - t[tip]       # until the next block arrives
        start = t[tip]
        # during [start, start + wait) the reader rests while start' - lag >= m
        a = max(start, m + lag)
        held += max(0.0, start + wait - a)
        total += wait
    return held / total


# ---------------------------------------------------------------- main

def main():
    src = json.load(open(sys.argv[1]))
    hashes = src["blocks"]
    times = src["clamp"]["header_times"]
    lo, hi = min(map(int, times)), max(map(int, times))

    out = {"note": "Draft vectors for DECK-0011, Sprites. Not normative: where they disagree with the text, the text is right. Blocks are mainnet 970,400 to 970,619 as embedded in cyberspace decks/seeds-vectors.json.",
           "constants": {"RESIDENT_DOMAIN": RESIDENT_DOMAIN.decode(), "STEP_DOMAIN": STEP_DOMAIN.decode(),
                         "CLASS_MIN": CLASS_MIN, "CLASS_MAX": CLASS_MAX, "FRAC": FRAC, "LAG": LAG, "SEASON": SEASON,
                         "CANDIDATES": CANDIDATES, "ODDS_SHIFT": ODDS_SHIFT, "HABITAT": HABITAT, "LIGHTS": LIGHTS}}

    out["expected"] = expected_table()
    out["hold_rate"] = {str(l): round(hold_rate(l), 5) for l in (7200, 10800, 14400, 18000, 21600)}

    # MTP ties in the embedded range
    ties = [h for h in range(lo + 11, hi + 1) if mtp(times, h) == mtp(times, h - 1)]
    out["mtp_ties"] = ties

    # the fast interleave used by the scans must be the spec's
    rnd = random.Random(11)
    for _ in range(2000):
        x, y, z, pl = rnd.getrandbits(85), rnd.getrandbits(85), rnd.getrandbits(85), rnd.getrandbits(1)
        assert xyz_to_coord_fast(x, y, z, pl) == xyz_to_coord(x, y, z, pl)

    # residents: walk the regions of each class along the z = 0 slab of plane 0,
    # x first (64 regions a row), then y, and take the first resident found
    found = {}
    for n in (3, 4, 5, 8, 10, 15):
        side = 1 << n
        got, checked, i = [], 0, 0
        while not got:
            bx, by, bz = (i % 64) * side, (i // 64) * side, 0
            checked += 1
            r = resident(n, bx, by, bz, 0)
            if r:
                got.append(r)
            i += 1
        found[n] = {"regions_checked": checked, "residents": got}

    # a region with no resident, for a negative vector
    neg = None
    for i in range(64):
        d = hashlib.sha256(RESIDENT_DOMAIN + bytes([3]) + coord32(i * 8, 0, 0, 0)).digest()
        roll = int.from_bytes(d[:4], "big")
        if roll >= threshold(3, 8):             # fails at every hardness, before any K
            neg = {"class": 3, "base": [i * 8, 0, 0], "plane": 0, "roll": roll,
                   "max_threshold": threshold(3, 8), "resident": False}
            break
    out["no_resident"] = neg

    sprites = []
    for n, f in found.items():
        sprites.append(f["residents"][0])

    vectors = []
    for s in sprites:
        v = {k: s[k] for k in ("class", "base", "plane", "id", "digest", "roll", "threshold", "habitat_K", "hardness",
                                "side", "lights", "reach_q", "pref", "size", "amp", "phase", "freq", "lineage")}
        v["targets"] = []
        for h in (970500, 970501, 970502, 970503):
            T, best, cands, st, hm = target(s, h, hashes[str(h)])
            v["targets"].append({"height": h, "block_hash": hashes[str(h)], "step_digest": st, "home": hm,
                                 "candidates": [{"v": c["v"], "t": c["t"], "K": c["K"], "score": c["score"]} for c in cands],
                                 "chosen": best, "T": T, "T_gibsons": to_gibsons(s, T)})
        # positions at three wall times, for a reader at clock 970,600
        clock = 970600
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
        ok, d = in_sight(s, P, *gx, 0)
        far = [gx[0] + (1 << s["class"]) + 1, gx[1], gx[2]]
        ok2, d2 = in_sight(s, P, *far, 0)
        ok3, _ = in_sight(s, P, *gx, 1)
        v["sightings"] = [
            {"t_ms": v["positions"][1]["t_ms"], "action_C": gx, "plane": 0, "delta_units": d, "in_sight": ok},
            {"t_ms": v["positions"][1]["t_ms"], "action_C": far, "plane": 0, "delta_units": d2, "in_sight": ok2},
            {"t_ms": v["positions"][1]["t_ms"], "action_C": gx, "plane": 1, "in_sight": ok3},
        ]
        vectors.append(v)
    out["scan"] = {str(n): {"regions_checked": f["regions_checked"], "residents_found": len(f["residents"])} for n, f in found.items()}
    out["sprites"] = vectors

    # a hold: a reader whose clock is too low for the glide's end
    s = sprites[0]
    t_hold = 1000 * (mtp(times, 970560) + LAG) + 5000
    out["hold_example"] = {"sprite": s["id"], "clock": 970560, "t_ms": t_hold,
                           **{k: val for k, val in position(s, t_hold, 970560, hashes, times).items()}}

    json.dump(out, sys.stdout, indent=1)
    sys.stdout.write("\n")


if __name__ == "__main__":
    main()
