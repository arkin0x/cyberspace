#!/usr/bin/env python3
"""
sprites-encounters.py - how often a player meets a sprite (DECK-0011 §3.6),
measured with the reference code itself: the travellers' own dice, the
currents' own offsets, the steady clock and the search of §7.2, over the real
blocks 970,400 to 970,619 of decks/seeds-vectors.json. Non-normative.

A traveller counts as seen on a phone when, for half a second or more in all,
it is nearer than 154 gibsons (where §10's fade is at half) and inside the view
of a phone held upright: 120 degrees tall and 77 across. The player looks along
x and moves along it. Nothing hides anything, so blocks make the real figure
rarer. So that a few hours give a steady count, the dice are read 16 times
easier (travellers) and 256 times easier (residents), and the answers scaled
back.

Usage, from the repository root (one thread, about three minutes):
  python3 -I decks/sprites-encounters.py decks/seeds-vectors.json
"""

import hashlib
import importlib.util
import json
import math
import os
import statistics
import sys

_spec = importlib.util.spec_from_file_location("sprites_reference", os.path.join(os.path.dirname(os.path.abspath(__file__)), "sprites-reference.py"))
R = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(R)

UNIT = 1 << R.FRAC
DENSER = 4                       # odds shift taken off: 16 times the travellers
RESIDENTS_DENSER = 256
HALF_FADE = 154                  # gibsons, a traveller's; a resident's is half of it
TALL = math.tan(math.radians(60))
ACROSS = TALL * 390 / 844
START = (5 << 70, 3 << 71, 7 << 69)
MODES = [("standing still", 0.0, 30.0), ("walking, 9.5 a second", 9.5, 15.0), ("a ship at 25", 25.0, 8.0), ("a ship at 40", 40.0, 5.0)]


def on_phone(dx, dy, dz):
    return dx > 0.3 and abs(dy) < TALL * dx and abs(dz) < ACROSS * dx


def travellers(speed, hours, hashes, times):
    """Every pass of a traveller by the player: (class, seconds within HALF_FADE, seconds on a phone)."""
    first = min(map(int, times)) + 10 + R.BEAT
    clock = max(map(int, times))
    t0 = R.beat(times, first)
    glides = []
    k = first
    while k < clock and R.beat(times, k) < t0 + hours * 3.6e6:
        glides.append((k, R.beat(times, k), R.beat(times, k + 1)))
        k += 1
    end = min(t0 + int(hours * 3.6e6), glides[-1][2])
    passes, cells = [], 0
    for n, j in R.ALL_CURRENTS:
        top = speed + 1.5 * (1 << n) / 3 / 600             # about the fastest the two come together, gibsons a second
        dt = min(4000, max(200, int(8000 / top)))          # milliseconds
        here, box, live = {}, None, {}
        for k, b0, b1 in glides:
            A = R.current_offset(n, j, k - 1, hashes[str(k - 1)])
            B = R.current_offset(n, j, k, hashes[str(k)])
            check = R.offset_at(n, j, R.current_glide((b0 + b1) // 2 + 1000 * R.LAG, clock, times), hashes)
            e = R.ease((((b0 + b1) // 2 - b0) * 65536) // (b1 - b0))
            assert check == [A[a] + (((B[a] - A[a]) * e) >> 16) for a in range(3)]
            for s in range(b0 + (-(b0 - t0)) % dt, min(b1, end), dt):
                e = R.ease(((s - b0) * 65536) // (b1 - b0))
                o = [A[a] + (((B[a] - A[a]) * e) >> 16) for a in range(3)]
                x = speed * (s - t0) / 1000
                at = (START[0] + int(x), START[1], START[2])
                now = R.home_cells(at, HALF_FADE + 1, o)
                if now != box:
                    fresh = {}
                    for cx in range(now[0][0], now[0][1] + 1):
                        for cy in range(now[1][0], now[1][1] + 1):
                            for cz in range(now[2][0], now[2][1] + 1):
                                c = (cx, cy, cz)
                                if c in here:
                                    fresh[c] = here[c]
                                else:
                                    cells += 1
                                    fresh[c] = R.traveller(n, j, cx << R.HOME_BITS, cy << R.HOME_BITS, cz << R.HOME_BITS, 0, R.T_ODDS_SHIFT - DENSER)
                    here, box = fresh, now
                    riders = [r for r in fresh.values() if r]
                for r in riders:
                    d = [((r["base"][a] - at[a]) * UNIT + r["home"][a] + o[a]) / UNIT for a in range(3)]
                    d[0] -= x - int(x)
                    if d[0] * d[0] + d[1] * d[1] + d[2] * d[2] > HALF_FADE * HALF_FADE:
                        continue
                    p = live.get(r["id"])
                    if p is None or s - p[3] > 2 * dt + 2000:
                        p = live[r["id"]] = [n, 0.0, 0.0, s]
                        passes.append(p)
                    p[1] += dt / 1000
                    p[3] = s
                    if on_phone(*d):
                        p[2] += dt / 1000
    return passes, (end - t0) / 60000, cells


def residents(length, speed):
    """Residents met on a straight walk of `length` gibsons: how many are on a phone for half a second or more, within
    half a traveller's distance."""
    reach = HALF_FADE // 2
    met = 0
    for n in range(R.CLASS_MIN, R.CLASS_MAX + 1):
        side = 1 << n
        m = reach // side + 1
        for ix in range(0, length // side):
            for iy in range(-m, m):
                for iz in range(-m, m):
                    if (abs(iy + 0.5) ** 2 + abs(iz + 0.5) ** 2) * side * side > reach * reach:
                        continue
                    b = (START[0] + ix * side, START[1] + iy * side, START[2] + iz * side)
                    d = hashlib.sha256(R.RESIDENT_DOMAIN + bytes([n]) + R.coord32(*b, 0)).digest()
                    roll = int.from_bytes(d[:4], "big")
                    if roll >= R.threshold(n, 0) * RESIDENTS_DENSER:      # ordinary ground's odds, everywhere
                        continue
                    y, z = (iy + 0.5) * side, (iz + 0.5) * side
                    # on screen from coming within reach until it slips out of the side, the top or the foot of the view
                    into = math.sqrt(max(0.0, reach * reach - y * y - z * z))
                    if into - max(abs(y) / TALL, abs(z) / ACROSS) >= 0.5 * speed:
                        met += 1
    return met / RESIDENTS_DENSER


def main():
    src = json.load(open(sys.argv[1]))
    hashes, times = src["blocks"], src["clamp"]["header_times"]
    scale = 1 << DENSER

    lengths = {}
    for n, j in R.ALL_CURRENTS:
        for h in range(970430, 970600):
            a, b = R.current_offset(n, j, h, hashes[str(h)]), R.current_offset(n, j, h + 1, hashes[str(h + 1)])
            lengths.setdefault(n, []).append(math.dist(a, b) / UNIT)
    print("class  gibsons a block  gibsons a second")
    for n, v in lengths.items():
        print(f"{n:5d}  {statistics.mean(v):15.0f}  {statistics.mean(v) / 600:16.2f}")

    for name, speed, hours in MODES:
        passes, minutes, cells = travellers(speed, hours, hashes, times)
        seen = [p for p in passes if p[2] >= 0.5]
        per = lambda c: minutes * scale / max(1, c)
        print(f"\n{name}: {len(passes)} passes and {len(seen)} on a phone in {minutes:.0f} minutes of a world {scale} times denser; {cells / minutes / 60:.0f} cells a second")
        print(f"  one within {HALF_FADE} gibsons every {per(len(passes)):.1f} minutes, one on a phone every {per(len(seen)):.1f} (counting error {100 / math.sqrt(max(1, len(seen))):.0f}%)")
        print(f"  on the phone for {statistics.median(p[2] for p in seen):.1f} s (median); one is on the phone {100 * sum(p[2] for p in passes) / (minutes * 60 * scale):.1f}% of the time")
        for n in range(R.T_CLASS_MIN, R.T_CLASS_MAX + 1):
            q, w = [p for p in seen if p[0] == n], [p[1] for p in passes if p[0] == n]
            print(f"    class {n}: {100 * len(q) / len(seen):3.0f}% of those seen; within {HALF_FADE} for {statistics.median(w) if w else 0:.0f} s; on the phone for {statistics.median(p[2] for p in q) if q else 0:.1f} s")

    length = 40000
    met = residents(length, 9.5)
    print(f"\nresidents, walking on ordinary ground: {met * RESIDENTS_DENSER:.0f} met in {length} gibsons of a world {RESIDENTS_DENSER} times denser: one on a phone every {length / 9.5 / 60 / met:.0f} minutes")


if __name__ == "__main__":
    main()
