"""Reference implementation of DECK-0003: SNO (Simple Nostr Objects).

This is the normative validation of DECK-0003 §1.9 written out as code, plus
the position expansion of §1.2, with no dependencies beyond the standard
library. It is meant to be read, ported, and used as a conformance oracle: a
client that disagrees with this file about whether a payload is valid has a
bug, or this file does.

Run it directly to execute the self-test:

    python3 sno-reference.py

The self-test carries the worked example from Appendix A, and a rejection case
for every numbered rule in §1.9 that rejects, so a port can be checked against
the same table. Rules 9 (`extent`), 14 (`opacity`) and 15 (`constrain`)
repair rather than reject, so they carry repair cases instead: a value in, the
value a reader draws or walks with out. Rule 16 (`objects`) never rejects the
payload that carries it. `objects` is the objects table: a JSON object whose
keys are addresses such as "33331:<pubkey hex>:<d>" and whose values are the
payloads of the objects those addresses name (§1.10). Rule 16 therefore
carries cases of where each placement's object comes from instead: from the
table, as a placeholder, or fetched from relays. Rule 17 (`anim`) never
rejects either: it carries read cases, and the vector table of §1.14, the
pose of each motion at a given Unix time. Rule 22 (`groups`) never rejects:
it carries read cases, the run-length expansion of §1.19, the topology
check, the cap on members, and a case for each kind of group a reader
ignores.
"""

from __future__ import annotations

import hashlib
import json
import math
import os
import re
from fractions import Fraction
from typing import Any, Iterator

# DECK-0003 §1.8. There is no ceiling on vertices or faces (removed 2026-09-24):
# the event's size is the relay's concern, as it is for every other kind.
MIN_EXTENT = 1
#: The position bound of §1.8 in model units: 4,096 since 2026-11-23 (it was 64).
MAX_EXTENT = 4096
DEFAULT_EXTENT = 8
MAX_UNIT = 84
MAX_NAME = 64

#: §1.2. One model unit is this many ticks. 120 is the smallest number
#: divisible by every integer from 1 to 6, so halves, thirds, quarters,
#: fifths and sixths of a unit all land exactly on the lattice.
TICKS_PER_UNIT = 120

MODES = ("solid", "points", "lines")

#: §1.11. Opacity is a whole percent from 0 to 100. Absent or malformed means
#: fully opaque. There is no floor (since 2026-11-15): at 0 an object draws
#: nothing of its own, and its glow (§1.16) still shows.
OPACITY_OPAQUE = 100

#: §1.15 and §1.16. The largest point size and the farthest a glow's radius
#: reaches, in ticks: the 4,096-unit position bound of §1.8, 4096 x 120.
TICK_REACH = MAX_EXTENT * 120
#: §1.16: the two glow words, lowercase and exact.
GLOW_WORDS = ("light", "fog")


#: §1.12. The two words a walker is stopped by; anything else, absent
#: included, stops nothing, and is reported here as "none".
WALK_CONSTRAINTS = ("all", "opaque")
#: §1.12: the three words an author can choose; "off" is a choice of nothing.
AUTHORED_CONSTRAINTS = ("all", "opaque", "off")
#: §1.12: what an authoring tool writes for an object whose setting nobody chose.
AUTHORING_DEFAULT = "opaque"


class SnoError(ValueError):
    """A payload that DECK-0003 §1.9 rejects. The message names the rule."""


def _is_int(x: Any) -> bool:
    # bool is a subclass of int in Python and is never a coordinate.
    return isinstance(x, int) and not isinstance(x, bool)


def _is_num(x: Any) -> bool:
    return isinstance(x, (int, float)) and not isinstance(x, bool)


#: §1.9 rule 1a. Whitespace is the characters Unicode gives the White_Space
#: property, written out rather than left to str.strip(), which also strips
#: four ASCII separators (U+001C to U+001F) that are not whitespace and that
#: JavaScript's trim() keeps. A name made only of these is empty.
_BLANK = re.compile("[\u0009-\u000d\u0020\u0085\u00a0\u1680\u2000-\u200a\u2028\u2029\u202f\u205f\u3000]*")


def _blank(text: str) -> bool:
    return _BLANK.fullmatch(text) is not None


def expand_ticks(ticks: Any, count: int) -> list[list[int]]:
    """§1.2: the run-length encoded remainders, one triple per vertex.

    Each entry is either a triple of integers in 0..119, standing for one
    vertex, or a negative integer -N, standing for N consecutive vertices whose
    remainder is [0, 0, 0]. Absent ticks mean every position is whole.
    """
    if ticks is None:
        return [[0, 0, 0] for _ in range(count)]
    if not isinstance(ticks, list):
        raise SnoError("rule 7: ticks is not an array")
    out: list[list[int]] = []
    for entry in ticks:
        if _is_int(entry):
            if entry >= 0:
                raise SnoError("rule 7: a run-length entry must be negative")
            out.extend([0, 0, 0] for _ in range(-entry))
        elif isinstance(entry, list) and len(entry) == 3:
            if not all(_is_int(c) and 0 <= c <= TICKS_PER_UNIT - 1 for c in entry):
                raise SnoError("rule 7: a tick component is not an integer in 0..119")
            out.append(list(entry))
        else:
            raise SnoError("rule 7: a ticks entry is neither a triple nor a negative integer")
    if len(out) != count:
        raise SnoError(f"rule 7: ticks expand to {len(out)} remainders for {count} vertices")
    return out


def expand_face_colors(entries: Any, count: int, palette_len: int) -> list[int]:
    """§1.4a: the run-length encoded face colours, one palette index per face.

    An entry is either a palette index, a non-negative integer, or a negative
    integer -N standing for N further faces of the index before it, so a cube
    coloured with index 7 is [7, -11]. The sign separates the two kinds, which
    works because an index is never negative, and is the same trick ticks uses.
    The first entry must be an index: a run has nothing to repeat before one.

    Absent face colours mean every face interpolates its vertices, which is a
    different thing from every face being colour 0, so the caller distinguishes
    None from a list.
    """
    if entries is None:
        return []
    if not isinstance(entries, list):
        raise SnoError("rule 8c: facecolors is not an array")
    out: list[int] = []
    for entry in entries:
        if not _is_int(entry):
            raise SnoError("rule 8c: a facecolors entry is not an integer")
        if entry < 0:
            if not out:
                raise SnoError("rule 8c: the first entry must be an index, not a run")
            out.extend(out[-1] for _ in range(-entry))
        else:
            if entry >= palette_len:
                raise SnoError(f"rule 8c: face colour {entry} is outside the palette of {palette_len}")
            out.append(entry)
        if len(out) > count:
            break
    if len(out) != count:
        raise SnoError(f"rule 8c: facecolors expand to {len(out)} colours for {count} faces")
    return out


# §1.10: the reference shapes, and the position bound of §1.8 in ticks.
_HEX64 = re.compile(r"[0-9a-f]{64}")
_ADDRESS = re.compile(r"33331:[0-9a-f]{64}:")
PART_REACH = TICK_REACH


def validate(payload: Any, fetched_palette: Any = None) -> dict:
    """§1.9, in order. Returns the payload on success, raises SnoError on failure.

    A payload is accepted whole or not at all: a face index past the end of the
    vertex list is undefined behaviour inside most graphics libraries, so there
    is no partial render to degrade to.
    """
    if not isinstance(payload, dict):
        raise SnoError("rule 1: payload is not a JSON object")

    # 1. version
    if payload.get("v") not in (1, 2) or isinstance(payload.get("v"), bool):
        raise SnoError("rule 1: v must be 1 or 2")
    # §1.1a: there is no `type` field in either version. Payloads written before
    # this document carry type "shard"; it is ignored here and never rejected
    # on, because the field is noise and rejecting on noise would break every
    # object already published. That holds for a null `type` too.

    # 1a. name: required, a string, and not empty once whitespace is set aside.
    # A reader still truncates it to 64 characters for display (§1.8); a long
    # name is never a rejection.
    name = payload.get("name")
    if not isinstance(name, str):
        raise SnoError("rule 1a: name is missing or is not a string")
    if _blank(name):
        raise SnoError("rule 1a: name is empty or only whitespace")

    # 2. the three arrays, and vertices parallel to colors
    for key in ("vertices", "colors", "faces"):
        if not isinstance(payload.get(key), list):
            raise SnoError(f"rule 2: {key} is not an array")
    vertices, colors, faces = payload["vertices"], payload["colors"], payload["faces"]
    if len(vertices) != len(colors):
        raise SnoError(f"rule 2: {len(vertices)} vertices but {len(colors)} colors")

    # 3. no bound on the counts (§1.8, 2026-09-24); the number is kept so the rules below keep their names.

    # 4. mode
    if payload.get("mode") not in MODES:
        raise SnoError(f"rule 4: mode must be one of {MODES}")

    # 5. unit
    unit = payload.get("unit")
    if not _is_int(unit) or not 0 <= unit <= MAX_UNIT:
        raise SnoError(f"rule 5: unit must be an integer in 0..{MAX_UNIT}")

    # 6. the triples themselves
    for v in vertices:
        if not (isinstance(v, list) and len(v) == 3 and all(_is_int(c) for c in v)):
            raise SnoError("rule 6: a vertex is not three integers")

    # 7. ticks. Null is not absence (§1.1): an optional field written as null
    # fails the rule that checks it, here and at 8a, 8c, 10, 11 and 12.
    if "ticks" in payload and payload["ticks"] is None:
        raise SnoError("rule 7: ticks is null; a publisher omits a field rather than writing null")
    ticks = expand_ticks(payload.get("ticks"), len(vertices))

    # 8a. the palette, and 8b the colours read against it
    if "palette" in payload and payload["palette"] is None:
        raise SnoError("rule 8a: palette is null; a publisher omits a field rather than writing null")
    palette = resolve_palette(payload.get("palette"), fetched_palette)
    if payload["v"] == 1:
        # §1.3: version 1 predates the palette and carries literal triples.
        # Taken as written, never snapped: snapping on read would change
        # objects nobody asked to change. They snap when next published.
        for c in colors:
            if not (isinstance(c, list) and len(c) == 3 and all(_is_num(x) for x in c)):
                raise SnoError("rule 8b: a v1 colour is not three numbers")
    else:
        for c in colors:
            if not _is_int(c) or c < 0 or c >= len(palette):
                raise SnoError(f"rule 8b: a colour index is not an integer in 0..{len(palette) - 1}")

    # 8. faces
    n = len(vertices)
    for f in faces:
        if not (isinstance(f, list) and len(f) == 3 and all(_is_int(i) for i in f)):
            raise SnoError("rule 8: a face is not three integers")
        if not all(0 <= i < n for i in f):
            raise SnoError(f"rule 8: a face indexes a vertex outside 0..{n - 1}")
        if len(set(f)) != 3:
            raise SnoError("rule 8: a face repeats a vertex")

    # 8a. face colours, when the object carries any
    if "facecolors" in payload:
        if payload["facecolors"] is None:
            raise SnoError("rule 8c: facecolors is null; a publisher omits a field rather than writing null")
        expand_face_colors(payload["facecolors"], len(faces), len(palette))

    # 9. extent is repaired, never validated (§1.8). Out of range becomes the
    # default, then it grows until it contains the data, so an object is never
    # rejected for disagreeing with its own bounding hint. Null is malformed
    # like any other value that is not an integer, so it too becomes 8, as
    # null is for every field that is repaired or read rather than validated
    # (rules 14 to 25). Null is a rejection only where a field is validated.
    payload = dict(payload)
    payload["extent"] = repaired_extent(payload.get("extent"), vertices, ticks)

    # 10. standing on Earth. `up` is a boolean and false means absent; `spin`
    # is checked whenever it is present, because a nonsense bearing is
    # malformed even where the bearing goes unused. Null is neither a boolean
    # nor an integer, so it fails both, as it does for refs and parts below.
    if "up" in payload and not isinstance(payload["up"], bool):
        raise SnoError("rule 10: up, when present, must be a boolean")
    if "spin" in payload:
        spin = payload["spin"]
        if not _is_int(spin) or not 0 <= spin <= 359:
            raise SnoError("rule 10: spin must be an integer in 0..359")

    # 11. refs: each ["e", <64 hex>] or ["a", "33331:<64 hex>:<d>"], and at
    # most one relay URL after it.
    refs = payload.get("refs", [])
    if not isinstance(refs, list):
        raise SnoError("rule 11: refs is not an array")
    for r in refs:
        if not isinstance(r, list) or not 2 <= len(r) <= 3 or not all(isinstance(x, str) for x in r):
            raise SnoError("rule 11: a refs entry is not a tag of two or three strings")
        if not ((r[0] == "e" and _HEX64.fullmatch(r[1])) or (r[0] == "a" and _ADDRESS.match(r[1]))):
            raise SnoError("rule 11: a refs entry is neither an e nor an a reference")

    # 12. parts: eight integers each, a refs index in range, ticks within the
    # 4,096-unit bound, whole degrees. The scale bound names the placed object's
    # unit, which is known only once it is fetched; a reader draws an
    # out-of-range one as a placeholder (§1.10), so here it is only an integer.
    parts = payload.get("parts", [])
    if not isinstance(parts, list):
        raise SnoError("rule 12: parts is not an array")
    for p in parts:
        if not isinstance(p, list) or len(p) != 8 or not all(_is_int(x) for x in p):
            raise SnoError("rule 12: a placement is not eight integers")
        if not 0 <= p[0] < len(refs):
            raise SnoError("rule 12: a placement names no refs entry")
        if not all(-PART_REACH <= x <= PART_REACH for x in p[1:4]):
            raise SnoError("rule 12: a placement stands past the 4,096-unit bound")
        if not all(0 <= x <= 359 for x in p[4:7]):
            raise SnoError("rule 12: a turn is not whole degrees 0..359")

    # 13. Nothing to check: an object may be only the arrangement of others.

    # 14. opacity is repaired, never validated (§1.11): whatever the field
    # holds, the payload is accepted, and drawn_opacity() says what a reader
    # draws it at. There is deliberately no rejection here and no rejection
    # case in the self-test: a reader that knows the field must never draw
    # less than one that ignores it.

    # 15. constrain is repaired, never validated (§1.12), for the same reason:
    # walk_constraint() says what a walker meets, and nothing here rejects.

    # 16. objects is read, never validated with this payload (§1.10). Each
    # entry in the table is checked on its own, when a placement draws from
    # it (see draw_carried). An entry that fails is a placeholder for that
    # placement. There is therefore nothing to check here, and nothing in
    # the field can reject this payload.

    # 17. anim is read, never validated (§1.14): motions_of() says what moves.

    # 18 and 19. pointsize and glow are read, never validated (§1.15, §1.16):
    # drawn_pointsize() and drawn_glow() say what a reader draws, and nothing
    # here rejects.

    # 22. groups is read, never validated (§1.19): read_groups() says which
    # groups an editor reads, and group_counts() what a writer writes first.
    # They change nothing drawn, so nothing here rejects, and a malformed
    # group is ignored on its own.

    # 24. origin is read, never validated (§1.21): drawn_origin() says which
    # point of its gibson a hidden object is drawn from. Only the exact word
    # "corner" counts; anything else is the center, as every object was drawn
    # before the field existed, so nothing here rejects.
    return payload


def repaired_extent(declared: Any, vertices: list, ticks: list[list[int]]) -> int:
    """§1.8: the bounding hint, corrected against the data.

    A declared extent that is absent, not an integer, or outside 1..4096 becomes
    the default of 8. The result then grows until every vertex is inside it.
    There is deliberately no ceiling on the grown value: §8 question 3 records
    that this leaves a payload free to place a vertex arbitrarily far out, and
    why the bound sits on publishers rather than readers for now.
    """
    extent = declared if _is_int(declared) and MIN_EXTENT <= declared <= MAX_EXTENT else DEFAULT_EXTENT
    for v, t in zip(vertices, ticks):
        for axis in range(3):
            total = abs(v[axis] * TICKS_PER_UNIT + t[axis])
            need = -(-total // TICKS_PER_UNIT)  # ceiling division
            if need > extent:
                extent = need
    return extent


def drawn_opacity(payload: dict) -> int:
    """§1.11: the percent a reader draws the object's own faces, edges and points at.

    Absent means 100. A value that is not an integer in 0..100 (above 100,
    negative, fractional, a string, a boolean, null, an array, anything) is
    malformed and also means 100: repaired to opaque, exactly as if absent,
    never a rejection. There is no floor: 0 draws nothing of the object's
    own. It never reaches the object's glow (drawn_glow).

    This is what an object asks for. A reader that cannot draw translucency
    MAY draw any object opaque, and an avatar (§3.3) is always drawn opaque
    whatever this says; both are the reader's to apply, not the payload's.
    """
    # Strict on int: a JSON 50.0 arrives here as a float and is repaired to
    # 100. A reader whose parser cannot tell 50.0 from 50 may draw it at 50
    # (§1.11); the difference is in how see-through it is drawn, never in
    # whether it is accepted.
    value = payload.get("opacity", OPACITY_OPAQUE)
    if not _is_int(value) or not 0 <= value <= OPACITY_OPAQUE:
        return OPACITY_OPAQUE
    return value


def drawn_pointsize(payload: dict) -> int | None:
    """§1.15: how wide each point is drawn, in ticks of the object's lattice.

    None means the reader's own size: the field is absent, malformed (not an
    integer in 0..491520, null included), or the object is not in points mode,
    where the field is kept and not drawn. 0 means no points. Never a
    rejection. An avatar ignores it (§3.3); that is the reader's to apply.
    """
    if payload.get("mode") != "points":
        return None
    value = payload.get("pointsize")
    return value if _is_int(value) and 0 <= value <= TICK_REACH else None


def drawn_glow(payload: dict) -> tuple[str, int, int] | None:
    """§1.16: (word, radius in ticks, glow strength in percent), or None for no glow.

    A glow is exactly three elements: "light" or "fog", lowercase and exact;
    an integer radius in 1..491520; an integer glow strength in 1..100.
    Anything else, null included, is no glow, and so is any glow on an
    object not in points mode, where the field is kept and not drawn.
    Never a rejection. The object's opacity does not multiply the strength.
    An avatar ignores it (§3.3); that is the reader's to apply.
    """
    if payload.get("mode") != "points":
        return None
    g = payload.get("glow")
    if not isinstance(g, list) or len(g) != 3:
        return None
    word, radius, strength = g
    if not (isinstance(word, str) and word in GLOW_WORDS):
        return None
    if not (_is_int(radius) and 1 <= radius <= TICK_REACH):
        return None
    if not (_is_int(strength) and 1 <= strength <= 100):
        return None
    return (word, radius, strength)


def walk_constraint(payload: dict) -> str:
    """§1.12: "all", "opaque", or "none" for an object that stops no walker.

    This is the reader's side. Only the two lowercase words that stop a
    walker count. "off", absent, null, "ALL", a number, a boolean, an array,
    an object, anything else: the object stops nothing, and the payload is
    never rejected for it. "off" is a word the field has, written by an
    author who chose nothing; a reader treats it exactly as absent.
    """
    value = payload.get("constrain")
    return value if isinstance(value, str) and value in WALK_CONSTRAINTS else "none"


def authored_constraint(payload: dict) -> str:
    """§1.12: the value an authoring tool shows, and writes when it publishes.

    This is the editor's side, and it differs from walk_constraint() on
    purpose. "all", "opaque" and "off" are a choice and come back exactly as
    found. Absent is treated as not chosen, and a malformed value is not a
    choice either: both come back as "opaque", the authoring default, so a
    tool publishes what it showed its user. A tool writes the
    value this returns, and so never writes an absent field for an object it
    publishes (an avatar, which every reader ignores here, may omit it).
    """
    value = payload.get("constrain")
    if isinstance(value, str) and value in AUTHORED_CONSTRAINTS:
        return value
    return AUTHORING_DEFAULT


BOUNCE_MIN = 1
BOUNCE_MAX = 24
BOUNCE_REFLECT = "reflect"


def bounce_of(payload: dict):
    """§1.13: a walker's launch off this object's faces: an int 1..24, "reflect", or 0 for none.

    Read, never validated: anything that is not a JSON integer from 1 to 24
    (a float, a boolean, a string other than "reflect", null, out of range)
    is no bounce, and the payload is never rejected for it.
    """
    value = payload.get("bounce")
    if value == BOUNCE_REFLECT and isinstance(value, str):
        return value
    if _is_int(value) and BOUNCE_MIN <= value <= BOUNCE_MAX:
        return value
    return 0


def springboard_of(payload: dict) -> bool:
    """§1.13: exactly true; anything else, "true" and 1 included, is no springboard."""
    return payload.get("springboard") is True


def launch_height(bounce, fell: float, added: int = 0) -> int:
    """§1.13: gibsons a landing throws a walker up, at most 24; 0 for none.

    `fell` is how far the top of the fall was above the landing (a reflect
    throws that, rounded down); `added` is what the walker's own press adds,
    the client's to choose.
    """
    if bounce == 0:
        return 0
    base = int(fell // 1) if bounce == BOUNCE_REFLECT else bounce
    h = min(BOUNCE_MAX, base + added)
    return h if h >= BOUNCE_MIN else 0


def stops_walker(payload: dict) -> bool:
    """§1.12: whether this object's own faces stop a walker.

    "all" stops one in every mode and at every opacity, 0 included, where
    the object draws nothing of its own (ruled 2026-11-15). "opaque" stops one
    only while the object is opaque, read from the payload and never from how
    a reader draws it: mode "solid" and an opacity of 100 after §1.11's repair.
    A placed object answers for itself (§1.10), and an avatar never stops a
    walker (§3.3); both are the reader's to apply, not this function's. An
    object with no faces has nothing to cross whatever this says.
    """
    c = walk_constraint(payload)
    if c == "all":
        # Ruled 2026-11-15 (§1.12): at an opacity of 0 too, an invisible wall.
        return True
    if c == "opaque":
        return payload.get("mode") == "solid" and drawn_opacity(payload) == OPACITY_OPAQUE
    return False


#: §1.10: a key of the `objects` table. A key is an address, written exactly
#: as an `a` ref writes it: "33331:", 64 lowercase hex characters of pubkey,
#: ":", and then the `d`, which is any string, line breaks included. The pubkey
#: is captured, because a reader ignores a key under any pubkey other than the
#: pubkey of the event the table travels in.
_KEY = re.compile(r"33331:([0-9a-f]{64}):(.*)", re.S)


def carried_table(payload: dict, author: str | None) -> dict:
    """§1.10 and §1.9 rule 16: the entries of a payload's objects table.

    The table is the payload's `objects` field. Each key is an address, such
    as "33331:<pubkey hex>:<d>", and each value is the payload of the object
    at that address. This function returns the entries a reader honors, as a
    dict from address to payload.

    Nothing in the field is a reason to reject the payload:
    - An `objects` that is not a JSON object, null included, is no table, and
      the result is empty.
    - A key that is not an address is ignored.
    - A key under any pubkey other than `author` is ignored. `author` is the
      pubkey of the event the table travels in. For an unsigned item in a
      bag, it is the bag's signer.
    - An `author` of None means the reader does not know that pubkey. The
      reader then honors no key at all. It never honors every key instead.

    The values come back unchecked. Each one is checked on its own, when a
    placement draws from it (see draw_carried), and never together with the
    payload that carries it.
    """
    table = payload.get("objects")
    if author is None or not isinstance(table, dict):
        return {}
    out = {}
    for key, entry in table.items():
        m = _KEY.fullmatch(key) if isinstance(key, str) else None
        if not m or m.group(1) != author:
            continue
        out[key] = entry
    return out


def draw_carried(entry: Any) -> dict:
    """§1.10: one carried object from a table, checked by §1.9 on its own.

    If the entry has an `objects` field of its own, that field is ignored. A
    writer flattens every carried object into the root's table, so an object
    in a table carries no table of its own, and a reader does not look for
    one.

    Raises SnoError for an entry that fails §1.9. A failed entry is drawn as
    a placeholder at each placement that names it. It is never a reason to
    reject the payload that carries it.
    """
    if isinstance(entry, dict) and "objects" in entry:
        entry = {k: v for k, v in entry.items() if k != "objects"}
    return validate(entry)


def place_from(address: str, root_table: dict, own_table: dict | None = None) -> tuple[str, Any]:
    """§1.10: where the object that a placement names comes from.

    `root_table` is the table of the root, the object being rendered.
    `own_table` is the table of the event that the placing object travels
    in, when that is a different event: an object the reader fetched as an
    event of its own. Both are dicts from address to payload, as
    carried_table returns them.

    The root's table is looked in first, and then the other table. Only an
    address that neither table holds is fetched. An address that a table
    holds is never fetched, even when its entry fails §1.9: the failed entry
    is drawn as a placeholder instead.

    Returns ("table", payload), ("placeholder", why) or ("fetch", None).
    """
    for table in (root_table, own_table or {}):
        if address in table:
            try:
                return ("table", draw_carried(table[address]))
            except SnoError as e:
                return ("placeholder", str(e))
    return ("fetch", None)


def positions(payload: dict) -> Iterator[tuple[Fraction, Fraction, Fraction]]:
    """Exact positions in model units, as Fractions, with the version applied.

    A v1 object was written when +Z pointed away from the viewer, so its Z is
    negated here and it renders exactly as its author built it (DECK-0003 §2).
    A v2 object is read as written. This is the whole of the difference between
    the two versions.

    Validate first.

    Exact rather than float: the whole point of the lattice is that two objects
    authored to meet actually meet, so the reference implementation refuses to
    introduce rounding that a renderer would then have to live with.
    """
    ticks = expand_ticks(payload.get("ticks"), len(payload["vertices"]))
    flip = -1 if payload.get("v") == 1 else 1
    for v, t in zip(payload["vertices"], ticks):
        x, y, z = (Fraction(v[a] * TICKS_PER_UNIT + t[a], TICKS_PER_UNIT) for a in range(3))
        yield (x, y, z * flip)


def read_eye(value: Any) -> tuple[int, int, int] | None:
    """§1.17: a written eye, three integers of ticks each in -491520..491520, or None.

    None means the automatic eye: absent, null, two or four elements, a
    fraction, a number out of range, a string, a boolean, an object. Never a
    rejection.
    """
    if not isinstance(value, list) or len(value) != 3:
        return None
    if not all(_is_int(c) and -TICK_REACH <= c <= TICK_REACH for c in value):
        return None
    return (value[0], value[1], value[2])


def auto_eye(payload: dict) -> tuple[int, int, int]:
    """§1.17: the automatic eye, in ticks. Validate first.

    One eighth of the avatar's height below its top, in integers:
    top - floor((top - bottom) / 8), over the Y of its own vertices, and 0 on
    X and on Z. At the origin for an avatar with no vertices of its own.
    """
    ticks = expand_ticks(payload.get("ticks"), len(payload["vertices"]))
    ys = [v[1] * TICKS_PER_UNIT + t[1] for v, t in zip(payload["vertices"], ticks)]
    if not ys:
        return (0, 0, 0)
    top, bottom = max(ys), min(ys)
    return (0, top - (top - bottom) // 8, 0)


def drawn_eye(payload: dict) -> tuple[int, int, int]:
    """§1.17: where a viewer wearing this object looks from, in ticks, frame of §2.

    The written eye when it is well formed, else the automatic eye. A written
    eye is in the payload's own frame, as its positions are, so a v1 eye has
    its Z negated with them (positions). It is not held to the avatar's
    shape. Validate first. Never a rejection.
    """
    eye = read_eye(payload.get("eye"))
    if eye is None:
        return auto_eye(payload)
    flip = -1 if payload.get("v") == 1 else 1
    return (eye[0], eye[1], eye[2] * flip)



FACE_MODES = ("path", "upright")


def drawn_face(payload: dict) -> str:
    """§1.18: how a worn avatar turns as it moves: "path" or "upright".

    Exactly one of the two names, lowercase, else "path": absent, null, an
    unknown name (a later revision may add one), another case, a number, a
    boolean, an array or an object. Never a rejection.
    """
    face = payload.get("face")
    return face if isinstance(face, str) and face in FACE_MODES else "path"



#: §1.21: the one word `origin` has. Anything else, absent included, is the center.
ORIGIN_CORNER = "corner"


def drawn_origin(payload: dict) -> str:
    """§1.21: "corner" or "center", the point of its gibson a hidden object is drawn from.

    Exactly the lowercase word "corner", else "center": absent, null, another
    case, "centre", a word a later revision may add, a number, a boolean, an
    array or an object. Never a rejection. A placed object, an avatar and an
    item's model ignore the field; that is the caller's to apply.
    """
    return ORIGIN_CORNER if payload.get("origin") == ORIGIN_CORNER else "center"


def origin_point(payload: dict, gibson: tuple[int, int, int]) -> tuple[Fraction, Fraction, Fraction]:
    """§1.21: where in Cyberspace's axes the origin of an object hidden at `gibson` is drawn, in gibsons.

    The center is (x + 1/2, y + 1/2, z + 1/2), every object before the field.
    The corner is the gibson's low corner in Cyberspace's axes, (x, y, z), the
    point the gibson's own coordinate names. Placing an object into Cyberspace
    flips its Z (§2), so the gibson runs from it along the object's own +X, +Y
    and -Z.
    """
    x, y, z = (Fraction(c) for c in gibson)
    if drawn_origin(payload) == ORIGIN_CORNER:
        return (x, y, z)
    half = Fraction(1, 2)
    return (x + half, y + half, z + half)


def placed_point(payload: dict, gibson: tuple[int, int, int], p: tuple[Fraction, Fraction, Fraction]) -> tuple[Fraction, Fraction, Fraction]:
    """§1.21 and §2: where the model point `p` (model units, from positions()) of an object hidden at `gibson` lands, in gibsons.

    One model unit is 2^unit gibsons (§1.6), and the object's +Z is
    Cyberspace's -Z (§2). Without `up` (§1.7); validate first.
    """
    ox, oy, oz = origin_point(payload, gibson)
    k = Fraction(2) ** payload["unit"]
    return (ox + p[0] * k, oy + p[1] * k, oz - p[2] * k)


def part_point(parent: dict, gibson: tuple[int, int, int], offset: tuple[int, int, int], part: dict, p: tuple[Fraction, Fraction, Fraction]) -> tuple[Fraction, Fraction, Fraction]:
    """§1.10 and §1.21: where the model point `p` of a part lands, for a parent hidden at `gibson`.

    For a placement with no turn and a scale step of 0, at `offset` ticks in
    the parent's frame. Only the parent's `origin` counts: a placed object
    ignores its own (§1.21), so `part` is read for its unit and nothing else.
    Validate both first.
    """
    k = Fraction(2) ** (part["unit"] - parent["unit"])
    q = tuple(Fraction(offset[a], TICKS_PER_UNIT) + p[a] * k for a in range(3))
    return placed_point(parent, gibson, q)


def region_cut(payload: dict, base: int, height: int) -> tuple[Fraction, Fraction]:
    """§1.12 and §1.21: the region cut on one axis, in gibsons, for a region of height `height` with base `base`.

    Half a gibson outside the region's walls for an object drawn from the
    center; the walls themselves for a "corner" object.
    """
    lo, hi = Fraction(base), Fraction(base + 2 ** height)
    if drawn_origin(payload) == ORIGIN_CORNER:
        return (lo, hi)
    half = Fraction(1, 2)
    return (lo - half, hi + half)


#: §1.19: the longest group name a reader shows, in characters (Unicode code points).
MAX_GROUP_NAME = 64
#: §1.19: a reader stops reading groups once their members pass this many
#: times the length of the object's three lists together.
GROUP_MEMBER_FACTOR = 16
_CONTROL = re.compile(r"[\x00-\x1f\x7f-\x9f]")
_BIDI = re.compile(r"[\u202a-\u202e\u2066-\u2069]")
_SURROGATE = re.compile(r"[\ud800-\udfff]")
_CHECK = re.compile(r"[0-9a-f]{8}")


def group_check(payload: dict) -> str:
    """§1.19: the topology check, the counts entry's fourth element. Validate first.

    The first 8 lowercase hex digits of SHA-256 over the UTF-8 bytes of the
    compact JSON of a two-element array: `faces` as written, and each
    placement's refs index in order. It reads no position and no colour, so
    a move, a turn or a recolour keeps it, and any change to the face list,
    or to which object each placement places, changes it.
    """
    refs = [q[0] for q in payload.get("parts") or []]
    text = json.dumps([payload["faces"], refs], separators=(",", ":"))
    return hashlib.sha256(text.encode("utf-8")).hexdigest()[:8]


def group_counts(payload: dict) -> list:
    """§1.19: the counts entry a writer writes for this payload: three lengths and the check."""
    return [len(payload["vertices"]), len(payload["faces"]), len(payload.get("parts") or []), group_check(payload)]


def _group_list(entries: Any, length: int) -> list[tuple[int, int]] | None:
    """§1.19: one index list of a group, as runs (first, last), or None when it is malformed.

    An entry is an index, a non-negative integer, or a run -N meaning the N
    indices that count on from the last index expanded so far, so [40, -11]
    is 40 to 51 and [0, -1, -1] is 0 to 2. Groups borrow only the sign trick
    of ticks and facecolors. The indices ascend strictly, the first entry is
    an index, and every index is below `length`. The list is kept as runs and
    never expanded here, so [0, -1000000000] costs nothing.
    """
    if not isinstance(entries, list):
        return None
    runs: list[tuple[int, int]] = []
    for e in entries:
        if not _is_int(e):
            return None
        if e < 0:
            if not runs:
                return None
            first, last = runs[-1]
            if last + -e >= length:
                return None
            runs[-1] = (first, last + -e)
        else:
            if (runs and e <= runs[-1][1]) or e >= length:
                return None
            if runs and e == runs[-1][1] + 1:
                runs[-1] = (runs[-1][0], e)
            else:
                runs.append((e, e))
    return runs


def _members(runs: list[tuple[int, int]]) -> int:
    return sum(last - first + 1 for first, last in runs)


def _expand(runs: list[tuple[int, int]]) -> list[int]:
    return [i for first, last in runs for i in range(first, last + 1)]


def group_name(name: str) -> str:
    """§1.19: a group's name as a reader shows it: its first 64 characters,
    counted as code points, then each control character (C0, U+007F, C1) as a
    space, each bidirectional override or isolate left out, and each lone
    surrogate as U+FFFD. A blank result is the reader's to name."""
    out = _CONTROL.sub(" ", name[:MAX_GROUP_NAME])
    out = _BIDI.sub("", out)
    return _SURROGATE.sub("\ufffd", out)


def read_groups(payload: dict) -> list[tuple[str, list[int], list[int], list[int]]]:
    """§1.19: the groups a reader reads, each a name and three index lists. Validate first.

    No groups at all when the field is not an array, or when its first entry,
    the counts, is not an array whose first three elements are integers equal
    to the lengths of `vertices`, `faces` and `parts` (0 when there are no
    parts) and whose fourth is the topology check (group_check). Elements
    after the fourth are ignored, so a later revision can add checks. A group
    is an array of at least four elements, and any after the fourth are
    ignored too. Each later entry that is not a group of the right shape, whose indices do not
    ascend or reach past their list, or that holds nothing, is ignored, and
    the rest are read, until the members read pass 16 times the length of
    the three lists together: the group that passes is ignored, and so is
    every group after it. Never a rejection.
    """
    raw = payload.get("groups")
    if not isinstance(raw, list) or not raw:
        return []
    lengths = (len(payload["vertices"]), len(payload["faces"]), len(payload.get("parts") or []))
    counts = raw[0]
    if not (isinstance(counts, list) and len(counts) >= 4 and all(_is_int(c) for c in counts[:3])
            and tuple(counts[:3]) == lengths and isinstance(counts[3], str)
            and _CHECK.fullmatch(counts[3]) and counts[3] == group_check(payload)):
        return []
    cap = GROUP_MEMBER_FACTOR * sum(lengths)
    total = 0
    out = []
    for g in raw[1:]:
        if not (isinstance(g, list) and len(g) >= 4 and isinstance(g[0], str)):
            continue
        lists = [_group_list(g[k + 1], lengths[k]) for k in range(3)]
        if any(l is None for l in lists) or not any(lists):
            continue
        # Counted from the runs, before anything is expanded.
        total += sum(_members(l) for l in lists)
        if total > cap:
            break
        out.append((group_name(g[0]), _expand(lists[0]), _expand(lists[1]), _expand(lists[2])))
    return out


def drawn_portal(payload: dict) -> bool:
    """§1.20: whether the object's own faces are a portal surface.

    Only the JSON `true`; anything else, absent, null, false, 1, "true", is
    not a portal. Never a rejection (rule 23). Where a portal leads is the
    placing item's `portal` tag (§3.6), never the payload.
    """
    return payload.get("portal") is True



#: §3.6: the longest label kept, in Unicode code points.
PORTAL_LABEL_MAX = 32


def read_portal_tag(tags: list) -> tuple[str, str] | None:
    """§3.6: where a hidden item's portals lead, from its tags, or None.

    The first tag named "portal" only, even when it is malformed and a later
    one is not. Its destination is a Cyberspace coordinate, 64 hex characters,
    read in lowercase; its label, if present and a string, is cut to its first
    32 code points (a Python str is code points). Anything else is no tag.
    """
    first = next((t for t in tags if isinstance(t, list) and t and t[0] == "portal"), None)
    if first is None or len(first) < 2 or not isinstance(first[1], str):
        return None
    dest = first[1].lower()
    if len(dest) != 64 or any(c not in "0123456789abcdef" for c in dest):
        return None
    label = first[2] if len(first) > 2 and isinstance(first[2], str) else ""
    return dest, label[:PORTAL_LABEL_MAX]


# §1.14: motion. A motion's phase is a pure function of the time t in Unix
# seconds, as the reader's clock reads it, so readers whose clocks agree draw
# the same pose at the same moment. Nothing is fetched to animate.

#: §1.14: the motion words' axes, and the bounds every motion keeps.
MOTION_AXES = ("x", "y", "z")
MAX_MOTIONS = 4
MAX_RATE = 2  # cycles per second
MAX_SECONDS = 31_536_000  # b, a year of 365 days
REACH = TICK_REACH  # the position bound of §1.8, in ticks
MAX_LEG_WEIGHT = 1_000


def _rate_ok(c: Any, b: Any) -> bool:
    return (_is_int(c) and _is_int(b) and c != 0 and 1 <= b <= MAX_SECONDS
            and abs(c) <= MAX_RATE * b)


def _motion(m: Any) -> tuple | None:
    """One motion, read; None for one a reader ignores (malformed, unknown, too fast)."""
    if not isinstance(m, list) or not m or not isinstance(m[0], str):
        return None
    word, args = m[0], m[1:]
    ints = lambda xs: all(_is_int(x) for x in xs)
    if word in ("turn", "swing", "slide", "orbit", "lift"):
        size = {"turn": 4, "swing": 5, "slide": 5, "orbit": 5, "lift": 6}[word]
        if len(args) != size or args[0] not in MOTION_AXES or not isinstance(args[0], str):
            return None
        if not ints(args[1:]):
            return None
        c, b, phi = args[-3:]
        if not _rate_ok(c, b) or not 0 <= phi <= 359:
            return None
        if word == "swing" and not 1 <= args[1] <= 180:
            return None
        if word in ("slide", "orbit") and not 1 <= args[1] <= REACH:
            return None
        if word == "lift" and (args[1] == 0 or not -REACH <= args[1] <= REACH or not 0 <= args[2] <= 49):
            return None
        return (word, *args)
    if word == "path":
        if not 5 <= len(args) <= 35 or not ints(args[:3]):
            return None
        c, b, phi = args[:3]
        if not _rate_ok(c, b) or not 0 <= phi <= 359:
            return None
        points = args[3:]
        for p in points:
            if not isinstance(p, list) or len(p) != 4 or not ints(p):
                return None
            if not all(-REACH <= p[a] <= REACH for a in range(3)) or not 1 <= p[3] <= MAX_LEG_WEIGHT:
                return None
        return (word, c, b, phi, *[tuple(p) for p in points])
    return None


#: §1.14 "Facing a path": the two ways a path's object may face its travel.
PATH_FACES = ("path", "upright")
#: The time a facing path takes to turn through a corner, in seconds, centred on the waypoint.
PATH_TURN_SECONDS = Fraction(1, 2)


def _face(m: Any) -> str | None:
    """A `face` entry's mode: exactly ["face", "path"] or ["face", "upright"], else None."""
    if isinstance(m, list) and len(m) == 2 and m[0] == "face" and isinstance(m[1], str) and m[1] in PATH_FACES:
        return m[1]
    return None


def motions_of(payload: dict) -> list[tuple]:
    """§1.14: the motions a reader applies, in order, innermost first.

    Read, never validated: an `anim` that is not a list means none; only its
    first four entries are read; an entry that is malformed, has an unknown
    word, or is faster than two cycles a second is ignored and the
    rest still apply. A `face` entry right after a path the reader applies
    is read onto that path (its tuple gains the mode as a last element) and
    is otherwise ignored; it counts as one of the four. The payload is never
    rejected for it.
    """
    value = payload.get("anim")
    if not isinstance(value, list):
        return []
    out: list[tuple] = []
    before = None
    for entry in value[:MAX_MOTIONS]:
        face = _face(entry)
        if face is not None:
            if before is not None and before[0] == "path":
                out[-1] = before + (face,)
            before = None
            continue
        m = _motion(entry)
        if m is not None:
            out.append(m)
        before = m
    return out


def motion_phase(c: int, b: int, phi: int, t: int | Fraction) -> Fraction:
    """§1.14: u = frac(c × t / b + φ / 360), exactly, in [0, 1).

    t is Unix seconds. Since c is a whole number, reducing t modulo b first
    gives the same phase with smaller numbers.
    """
    t = Fraction(t)
    x = Fraction(c) * (t % b) / b + Fraction(phi, 360)
    return x - (x.numerator // x.denominator)


def _turned(axis: str, degrees: float, p: tuple) -> tuple:
    """p turned about the axis through the origin, right-handed (§2)."""
    r = math.radians(degrees)
    co, si = math.cos(r), math.sin(r)
    x, y, z = p
    if axis == "x":
        return (x, y * co - z * si, y * si + z * co)
    if axis == "y":
        return (x * co + z * si, y, -x * si + z * co)
    return (x * co - y * si, x * si + y * co, z)


def _along(axis: str, d: float) -> tuple:
    return tuple(d if a == axis else 0.0 for a in MOTION_AXES)


def _plus(p: tuple, q: tuple) -> tuple:
    return tuple(p[i] + q[i] for i in range(3))


def lift_share(u: Fraction, dwell: int) -> Fraction:
    """§1.14: how far along its travel a lift is at phase u, from 0 to 1."""
    d = Fraction(dwell, 100)
    ease = lambda x: 3 * x * x - 2 * x * x * x
    if u < d:
        return Fraction(0)
    if u < Fraction(1, 2):
        return ease((u - d) / (Fraction(1, 2) - d))
    if u < Fraction(1, 2) + d:
        return Fraction(1)
    return 1 - ease((u - Fraction(1, 2) - d) / (Fraction(1, 2) - d))


def path_offset(points: tuple, u: Fraction) -> tuple:
    """§1.14: where a path's origin is at phase u, in ticks, exactly.

    Leg i runs from the waypoint before it (for leg 0, the last waypoint) to
    waypoint i, and takes the share w_i / Σw of the cycle.
    """
    total = sum(p[3] for p in points)
    at = u * total
    start = Fraction(0)
    for i, p in enumerate(points):
        if at < start + p[3] or i == len(points) - 1:
            q = points[i - 1]
            f = (at - start) / p[3]
            return tuple(q[a] + (p[a] - q[a]) * f for a in range(3))
        start += p[3]
    raise AssertionError("unreachable")


def _leg_heading(d: tuple, face: str) -> tuple | None:
    """§1.14 "Facing a path": the turn, as a unit quaternion (x, y, z, w), that faces a leg travelled along d; None for no heading.

    The front is -Z and the top +Y (§1.18). "path" takes -Z to d and keeps
    the top toward +Y, or toward +Z on a leg within about eight degrees of
    straight up or down. "upright" turns about +Y alone, to d's part across
    it, and has no heading on a leg whose part across +Y is under a
    thousandth of its length.
    """
    dx, dy, dz = (float(v) for v in d)
    n = math.sqrt(dx * dx + dy * dy + dz * dz)
    if n == 0:
        return None
    if face == "upright":
        if math.hypot(dx, dz) <= n / 1000:
            return None
        th = math.atan2(-dx, -dz)
        return (0.0, math.sin(th / 2), 0.0, math.cos(th / 2))
    f = (dx / n, dy / n, dz / n)
    h = (0.0, 0.0, 1.0) if abs(f[1]) > 0.99 else (0.0, 1.0, 0.0)
    cross = lambda a, b: (a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0])
    r = cross(f, h)
    rn = math.sqrt(sum(v * v for v in r))
    r = tuple(v / rn for v in r)
    u = cross(r, f)
    # The turn's columns are where +X, +Y and +Z go: r, u and -f.
    m = ((r[0], u[0], -f[0]), (r[1], u[1], -f[1]), (r[2], u[2], -f[2]))
    tr = m[0][0] + m[1][1] + m[2][2]
    if tr > 0:
        s = 2 * math.sqrt(tr + 1)
        return ((m[2][1] - m[1][2]) / s, (m[0][2] - m[2][0]) / s, (m[1][0] - m[0][1]) / s, s / 4)
    if m[0][0] > m[1][1] and m[0][0] > m[2][2]:
        s = 2 * math.sqrt(1 + m[0][0] - m[1][1] - m[2][2])
        return (s / 4, (m[0][1] + m[1][0]) / s, (m[0][2] + m[2][0]) / s, (m[2][1] - m[1][2]) / s)
    if m[1][1] > m[2][2]:
        s = 2 * math.sqrt(1 + m[1][1] - m[0][0] - m[2][2])
        return ((m[0][1] + m[1][0]) / s, s / 4, (m[1][2] + m[2][1]) / s, (m[0][2] - m[2][0]) / s)
    s = 2 * math.sqrt(1 + m[2][2] - m[0][0] - m[1][1])
    return ((m[0][2] + m[2][0]) / s, (m[1][2] + m[2][1]) / s, s / 4, (m[1][0] - m[0][1]) / s)


def _slerp(a: tuple, b: tuple, k: float) -> tuple:
    """The spherical blend of two unit quaternions, the shorter way, at k from 0 (a) to 1 (b)."""
    d = sum(a[i] * b[i] for i in range(4))
    if d < 0:
        d, b = -d, tuple(-v for v in b)
    if d > 0.9995:
        q = tuple(a[i] + (b[i] - a[i]) * k for i in range(4))
    else:
        th = math.acos(min(1.0, d))
        wa, wb = math.sin((1 - k) * th) / math.sin(th), math.sin(k * th) / math.sin(th)
        q = tuple(wa * a[i] + wb * b[i] for i in range(4))
    n = math.sqrt(sum(v * v for v in q))
    return tuple(v / n for v in q)


def _quat_turn(q: tuple, p: tuple) -> tuple:
    x, y, z, w = q
    px, py, pz = p
    # p + 2w (q × p) + 2 q × (q × p)
    cx, cy, cz = y * pz - z * py, z * px - x * pz, x * py - y * px
    ccx, ccy, ccz = y * cz - z * cy, z * cx - x * cz, x * cy - y * cx
    return (px + 2 * (w * cx + ccx), py + 2 * (w * cy + ccy), pz + 2 * (w * cz + ccz))


def path_facing(points: tuple, c: int, b: int, face: str, u: Fraction) -> tuple | None:
    """§1.14 "Facing a path": the turn a facing path gives its object at phase u, as a quaternion; None for none.

    Each leg faces the way the object travels it (against the waypoints'
    order when c is negative). A leg with no heading takes the nearest one
    before it in the order of travel, round the loop. Each corner turns over
    min(¼ s, half the leg before, half the leg after) on each side of its
    waypoint, the same on both sides, by the spherical blend at ease(τ); a
    corner between exactly opposite legs turns left as the object travels.
    """
    n = len(points)
    sign = -1 if c < 0 else 1
    dirs = [tuple(sign * (points[i][a] - points[i - 1][a]) for a in range(3)) for i in range(n)]
    heads = [_leg_heading(d, face) for d in dirs]
    if all(h is None for h in heads):
        return None
    for i in range(n):
        if heads[i] is None:
            for k in range(1, n):
                j = (i + k) % n if c < 0 else (i - k) % n
                if heads[j] is not None:
                    heads[i], dirs[i] = heads[j], dirs[j]
                    break

    def opposite(a: tuple, b: tuple) -> bool:
        """Exactly opposite, on whole ticks (under "upright", the parts across +Y)."""
        if face == "upright":
            a, b = (a[0], 0, a[2]), (b[0], 0, b[2])
        cross = (a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0])
        return cross == (0, 0, 0) and a[0] * b[0] + a[1] * b[1] + a[2] * b[2] < 0

    def corner(i: int, k: float) -> tuple:
        """Corner i, from leg i - 1's heading (k = 0) to leg i's (k = 1)."""
        if not opposite(dirs[i - 1], dirs[i]):
            return _slerp(heads[i - 1], heads[i], k)
        # A half turn turns left as the object travels: about the top of the
        # heading it arrives with, a positive turn, from that heading.
        start, k = (heads[i], 1 - k) if c < 0 else (heads[i - 1], k)
        x, y, z, w = start
        top = (2 * (x * y - z * w), 1 - 2 * (x * x + z * z), 2 * (y * z + x * w))
        sn, cs = math.sin(math.pi * k / 2), math.cos(math.pi * k / 2)
        rx, ry, rz, rw = top[0] * sn, top[1] * sn, top[2] * sn, cs
        q = (rw * x + rx * w + ry * z - rz * y, rw * y - rx * z + ry * w + rz * x,
             rw * z + rx * y - ry * x + rz * w, rw * w - rx * x - ry * y - rz * z)
        nq = math.sqrt(sum(v * v for v in q))
        return tuple(v / nq for v in q)
    total = sum(p[3] for p in points)
    half_turn = PATH_TURN_SECONDS / 2 * abs(c) / b * total
    half = [min(half_turn, Fraction(points[i - 1][3], 2), Fraction(points[i][3], 2)) for i in range(n)]
    ease = lambda x: 3 * x * x - 2 * x * x * x
    at = u * total
    start = Fraction(0)
    for i, p in enumerate(points):
        if at < start + p[3] or i == n - 1:
            into = at - start
            nxt = (i + 1) % n
            if into < half[i]:
                return corner(i, float(ease((into + half[i]) / (2 * half[i]))))
            if p[3] - into < half[nxt]:
                return corner(nxt, float(ease((into - (p[3] - half[nxt])) / (2 * half[nxt]))))
            return heads[i]
        start += p[3]
    raise AssertionError("unreachable")


def move_point(motion: tuple, t: Fraction, p: tuple) -> tuple:
    """§1.14: one motion applied to the point p (ticks, in the object's model frame)."""
    word = motion[0]
    if word == "path":
        face = motion[-1] if isinstance(motion[-1], str) else None
        _, c, b, phi, *points = motion[:-1] if face else motion
        u = motion_phase(c, b, phi, t)
        if face:
            q = path_facing(tuple(points), c, b, face, u)
            if q is not None:
                p = _quat_turn(q, tuple(float(v) for v in p))
        return _plus(p, tuple(float(v) for v in path_offset(tuple(points), u)))
    c, b, phi = motion[-3:]
    u = motion_phase(c, b, phi, t)
    axis = motion[1]
    wave = math.sin(2 * math.pi * float(u))
    if word == "turn":
        return _turned(axis, 360 * float(u), p)
    if word == "swing":
        return _turned(axis, motion[2] * wave, p)
    if word == "slide":
        return _plus(p, _along(axis, motion[2] * wave))
    if word == "orbit":
        start = _along(MOTION_AXES[(MOTION_AXES.index(axis) + 1) % 3], float(motion[2]))
        return _plus(p, _turned(axis, 360 * float(u), start))
    if word == "lift":
        return _plus(p, _along(axis, motion[2] * float(lift_share(u, motion[3]))))
    raise AssertionError(word)


def animated_point(payload: dict, t: Fraction, p: tuple) -> tuple:
    """§1.14: p moved by every motion of the payload, the first innermost.

    p is a point of the object, or of anything it places, in the object's own
    model frame (§2), in ticks. The result is in the same frame, before the
    object's own placement or pose. A reader honoring reduced motion skips
    this and uses p as written.
    """
    for m in motions_of(payload):
        p = move_point(m, t, p)
    return p



BUILT_IN_PALETTES = {"cyberspace-neon-256"}


def _load_built_in() -> list[list[int]]:
    """The 256 colours of `cyberspace-neon-256` (§1.3a, Appendix C).

    Read from sno-palette.json beside this file, which sno-palette.mjs
    generates, so there is one copy of the numbers and no chance of the deck
    and the code disagreeing about a hex value.
    """
    here = os.path.dirname(os.path.abspath(__file__))
    with open(os.path.join(here, "sno-palette.json"), encoding="utf-8") as fh:
        hexes = json.load(fh)["colors"]
    return [[int(h[i:i + 2], 16) for i in (1, 3, 5)] for h in hexes]


#: §1.3b. A colour as the `c` tag convention writes one.
HEX = re.compile(r"#[0-9a-fA-F]{6}")

#: §1.3a. A palette carried by an event rather than by the object. `nevent`
#: names one immutable event, which is what pins an object's colours; `naddr`
#: is accepted for a palette somebody publishes as an addressable event.
PALETTE_REF = re.compile(r"(nevent1|naddr1)[023456789acdefghjklmnpqrstuvwxyz]{20,}")


def parse_palette_content(text: str) -> list[list[int]] | None:
    """§1.3b step 2: the legacy palette in an event's `content`, or None.

    Entries are [r, g, b] integers or "#rrggbb". This form is read and never
    written: an earlier draft of §1.3b described it, so somebody may have
    implemented it, and five lines of generosity costs nothing. The tags are
    the encoding.
    """
    try:
        raw = json.loads(text)
    except Exception:
        return None
    if not isinstance(raw, list) or not 2 <= len(raw) <= 256:
        return None
    out: list[list[int]] = []
    for entry in raw:
        if isinstance(entry, str) and re.fullmatch(r"#[0-9a-fA-F]{6}", entry):
            out.append([int(entry[i:i + 2], 16) for i in (1, 3, 5)])
        elif isinstance(entry, list) and len(entry) == 3 and all(_is_int(c) and 0 <= c <= 255 for c in entry):
            out.append([int(c) for c in entry])
        else:
            return None
    return out


def parse_palette_event(event: Any) -> list[list[int]] | None:
    """§1.3b: the palette an event carries, or None when it carries none.

    The `c` tags are the encoding and their order is the index. They are read
    first because a single-letter tag is indexed by relays, so `{"#c": [...]}`
    finds every palette containing a colour, which is a capability that exists
    only while the colours are tags. `content` is read after them and only
    because an earlier draft of this section described that form.

    `event` is the event as a dict, or its `content` alone as a string for a
    caller that has nothing else.
    """
    if isinstance(event, str):
        return parse_palette_content(event)
    if not isinstance(event, dict):
        return None

    tags = event.get("tags")
    marked = [t for t in tags if isinstance(t, list) and t and t[0] == "c"] if isinstance(tags, list) else []
    if 2 <= len(marked) <= 256:
        out: list[list[int]] = []
        for tag in marked:
            # One malformed value fails the whole tag path rather than being
            # skipped: a palette with a hole in it is not the palette the
            # author published, and every index after the hole would shift.
            if len(tag) < 2 or not isinstance(tag[1], str) or not HEX.fullmatch(tag[1]):
                out = []
                break
            out.append([int(tag[1][i:i + 2], 16) for i in (1, 3, 5)])
        if out:
            return out

    content = event.get("content")
    return parse_palette_content(content) if isinstance(content, str) else None


def resolve_palette(field: Any, fetched: Any = None) -> list[list[int]]:
    """§1.3a and §1.3b: the colours an object's indices name.

    Absent means the built-in. A registered name means the built-in. An nevent
    or an naddr means a palette published as its own event, and `fetched` is
    that event if the caller managed to get it: a reference is never
    load-bearing, so an unresolved one is the built-in and never a rejection.
    An array is a palette the object carries itself, 2 to 256 entries.

    A reader resolves the reference to the event it names and stops there. It
    MUST NOT follow an edit chain forward to a newer palette, which is what
    keeps an object looking the way its author published it.
    """
    if field is None:
        return _load_built_in()
    if isinstance(field, str):
        if field in BUILT_IN_PALETTES:
            return _load_built_in()
        if PALETTE_REF.fullmatch(field):
            if fetched is None:
                return _load_built_in()
            return parse_palette_event(fetched) or _load_built_in()
        raise SnoError(f"rule 8a: unknown palette {field!r}")
    if not isinstance(field, list):
        raise SnoError("rule 8a: palette is neither a name, a reference, nor an array")
    if not 2 <= len(field) <= 256:
        raise SnoError(f"rule 8a: a palette carries 2 to 256 colours, not {len(field)}")
    out: list[list[int]] = []
    for entry in field:
        if not (isinstance(entry, list) and len(entry) == 3 and all(_is_int(c) and 0 <= c <= 255 for c in entry)):
            raise SnoError("rule 8a: a palette entry is not three integers in 0..255")
        out.append([int(c) for c in entry])
    return out


# --------------------------------------------------------------------------
# What a reader draws, once a payload validates. Each of these assumes
# validate() has already accepted the payload, and adds no rule of its own.
# They exist so that the conformance vectors (sno-vectors.json) can state an
# expected result for colors and fronts that this file produced, rather than
# one somebody worked out by hand.
# --------------------------------------------------------------------------

def vertex_colors(payload: dict, fetched_palette: Any = None) -> list[list]:
    """§1.3: the color each vertex is drawn in, one per vertex.

    In a v2 payload an index names an entry of whichever palette applies
    (§1.3a, §1.3b), and the result is that entry, three integers 0..255. In a
    v1 payload the color is the literal triple, clamped to 0..1 on read and
    otherwise taken exactly as written, never snapped to a palette entry.
    """
    if payload["v"] == 1:
        return [[min(1, max(0, x)) for x in c] for c in payload["colors"]]
    palette = resolve_palette(payload.get("palette"), fetched_palette)
    return [list(palette[i]) for i in payload["colors"]]


def face_colors(payload: dict, fetched_palette: Any = None) -> list[list[int]] | None:
    """§1.4a: the color that fills each face, or None when every face
    interpolates its corners. None and an empty list are different answers:
    the second is an object that carries face colors and has no faces."""
    if payload.get("facecolors") is None:
        return None
    palette = resolve_palette(payload.get("palette"), fetched_palette)
    indices = expand_face_colors(payload["facecolors"], len(payload["faces"]), len(palette))
    return [list(palette[i]) for i in indices]


def fronts(payload: dict) -> list[tuple[int, int, int]]:
    """§1.4: the side each face looks toward, as the normal (b - a) × (c - a).

    Computed on exact positions in ticks, in the frame of §2, which for a v1
    payload is after its Z is negated. The result is therefore three integers,
    in square ticks, and only its direction carries meaning: the front is the
    side it points to, and seen from there the corners run counter-clockwise.
    A face whose three corners are collinear or coincide has the zero vector
    and no front. It is still valid, because §1.9 rule 8 asks only for three
    distinct indices.
    """
    ticks = expand_ticks(payload.get("ticks"), len(payload["vertices"]))
    flip = -1 if payload["v"] == 1 else 1
    pts = [
        (v[0] * TICKS_PER_UNIT + t[0], v[1] * TICKS_PER_UNIT + t[1], (v[2] * TICKS_PER_UNIT + t[2]) * flip)
        for v, t in zip(payload["vertices"], ticks)
    ]
    out: list[tuple[int, int, int]] = []
    for a, b, c in payload["faces"]:
        u = [pts[b][i] - pts[a][i] for i in range(3)]
        w = [pts[c][i] - pts[a][i] for i in range(3)]
        out.append((u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]))
    return out


#: §3. The kinds whose events carry a payload in `content`.
OBJECT_KIND = 33331  # §3.1, a standalone object
ITEM_KIND = 3330     # §3.2, an item inside a bag, signed or unsigned
AVATAR_KIND = 11333  # §3.3, an avatar


def _refuse_constant(name: str) -> None:
    raise ValueError(f"{name} is not a JSON value")


def parse_content(text: Any) -> Any:
    """An event's `content` read as JSON, or a rule 1 rejection.

    JSON as RFC 8259 defines it. Python's json module also reads NaN,
    Infinity and -Infinity, which are not JSON and which no browser's
    JSON.parse accepts, so they are refused here: otherwise a v1 color of
    NaN would pass this file and fail every JavaScript reader.
    """
    if not isinstance(text, str):
        raise SnoError("rule 1: content is not a string")
    try:
        return json.loads(text, parse_constant=_refuse_constant)
    except ValueError:
        raise SnoError("rule 1: content is not JSON") from None


def read_event(event: Any, fetched_palette: Any = None) -> dict:
    """§3: what a reader makes of an event that carries an object.

    Returns one of:

    - {"status": "object", "payload": <the payload, validated>}
    - {"status": "hidden"}: a kind 33331 with an `encrypted` tag is an object
      sealed to a place (§3.4). Its content is a preview for people, not a
      payload, and is not parsed.
    - {"status": "default-avatar"}: a kind 11333 with empty content (§3.3).

    Raises SnoError when the content fails §1.9, which includes content that
    is not JSON at all (§3.1: a client MUST NOT render it).

    Raises SnoError, too, for a kind 33331 with no `d` tag or an empty one
    (§3.1), hidden or not: NIP-01 addresses it by kind, pubkey and `d`, and a
    relay that reads a missing `d` as the empty string files every such event
    from one author under one address, each replacing the last.

    Not checked here: the event's id and signature, which are NIP-01's
    business and which a kind 3330 item may lack (§6).
    """
    if not isinstance(event, dict):
        raise SnoError("§3: an event is a JSON object")
    kind = event.get("kind")
    if kind not in (OBJECT_KIND, ITEM_KIND, AVATAR_KIND) or isinstance(kind, bool):
        raise SnoError(f"§3: kind {kind!r} does not carry an object")
    tags = event.get("tags") if isinstance(event.get("tags"), list) else []
    content = event.get("content")
    if kind == OBJECT_KIND:
        # §3.1: the `d` tag is the first tag named "d", as NIP-01 reads it.
        d = next((t for t in tags if isinstance(t, list) and t[:1] == ["d"]), None)
        if d is None or len(d) < 2 or not isinstance(d[1], str) or d[1] == "":
            raise SnoError("§3.1: a kind 33331 has no d tag, or an empty one")
    if kind == OBJECT_KIND and any(isinstance(t, list) and t[:1] == ["encrypted"] for t in tags):
        return {"status": "hidden"}
    if kind == AVATAR_KIND and content == "":
        return {"status": "default-avatar"}
    return {"status": "object", "payload": validate(parse_content(content), fetched_palette)}


# --------------------------------------------------------------------------
# Self-test
# --------------------------------------------------------------------------

APPENDIX_A = {
    "v": 2,
    "name": "tetra",
    "unit": 0,
    "mode": "solid",
    "vertices": [[0, 0, 0], [2, 0, 0], [1, 0, 2], [1, 2, 1]],
    # 238 pure red, 235 pure green, 239 pure blue, 225 white, in the built-in.
    "colors": [238, 235, 239, 225],
    # Wound outward: every front looks out of the solid (§1.4).
    "faces": [[0, 1, 2], [0, 3, 1], [1, 3, 2], [0, 2, 3]],
}

#: Appendix A: the tetrahedron as glass, carried in the objects table of a
#: parent that places it twice. Neither object was published. The pubkey is
#: that of the secret key 1, a well-known test key.
TEST_PUBKEY = "79be667ef9dcbbac55a06295ce870b07029bfcdb2dce28d959f2815b16f81798"
#: The glass object's address. Its `d` is random hex, which says nothing about
#: the object (§1.10). A reader that predates the objects table asks public
#: relays for every carried address, so the `d` is what those relays see.
GLASS = "33331:" + TEST_PUBKEY + ":5e0a3c91d27f4b68"
APPENDIX_A_CARRIED = {
    "v": 2,
    "name": "two glass tetras",
    "unit": 0,
    "mode": "solid",
    "vertices": [],
    "colors": [],
    "faces": [],
    "refs": [["a", GLASS]],
    "parts": [[0, 0, 0, 0, 0, 0, 0, 0], [0, 360, 0, 0, 0, 90, 0, 0]],
    "objects": {GLASS: {**APPENDIX_A, "name": "glass tetra", "opacity": 40, "constrain": "off"}},
}


def _rejections() -> list[tuple[str, dict]]:
    """One rejection per numbered rule, so a port can check the same table."""
    def variant(**over: Any) -> dict:
        out = dict(APPENDIX_A)
        out.update(over)
        return out

    nameless = {k: v for k, v in APPENDIX_A.items() if k != "name"}

    return [
        ("rule 1", variant(v=3)),
        ("rule 1", variant(v=0)),
        ("rule 1a", nameless),
        ("rule 1a", variant(name=7)),
        ("rule 1a", variant(name=None)),
        ("rule 1a", variant(name="")),
        ("rule 1a", variant(name=" \t\u3000")),
        ("rule 2", variant(colors=[238])),
        ("rule 4", variant(mode="wireframe")),
        ("rule 5", variant(unit=85)),
        ("rule 5", variant(unit=1.5)),
        ("rule 6", variant(vertices=[[0, 0, 0], [2, 0, 0], [1, 0, 2], [1, 2, 1.5]])),
        ("rule 7", variant(ticks=[-3])),
        ("rule 7", variant(ticks=[[0, 0, 120], -3])),
        ("rule 7", variant(ticks=[4])),
        ("rule 7", variant(ticks=None)),                           # null is not absence
        ("rule 8", variant(faces=[[0, 1, 9]])),
        ("rule 8", variant(faces=[[0, 1, 1]])),
        ("rule 8a", variant(palette=[[255, 0, 0]])),               # a palette of one
        ("rule 8a", variant(palette=[[255, 0, 0, 0], [0, 0, 0]])), # an entry of four
        ("rule 8a", variant(palette=None)),
        ("rule 8b", variant(colors=[0, 1, 2, 256])),               # past the built-in
        ("rule 8b", variant(colors=[0, 1, 2, -1])),                # negative
        ("rule 8b", variant(colors=[0, 1, 2, 1.5])),               # fractional
        ("rule 8c", variant(facecolors=[238])),                    # too few for four faces
        ("rule 8c", variant(facecolors=[238, -4])),                # too many
        ("rule 8c", variant(facecolors=[-4])),                     # a run with nothing before it
        ("rule 8c", variant(facecolors=[238, 256, -2])),           # past the palette
        ("rule 8c", variant(facecolors=None)),
        ("rule 8c", variant(vertices=[], colors=[], faces=[], facecolors=None)),  # null even with no faces to color
        ("rule 10", variant(up="yes")),
        ("rule 10", variant(up=True, spin=360)),
        ("rule 10", variant(spin=360)),
        ("rule 10", variant(up=None)),
        ("rule 10", variant(spin=None)),
        ("rule 11", variant(refs="x")),
        ("rule 11", variant(refs=None)),
        ("rule 11", variant(refs=[["a", "33331:" + "AB" * 32 + ":d"]])),  # uppercase hex
        ("rule 11", variant(refs=[["a", "30023:" + "ab" * 32 + ":d"]])),  # not an object's kind
        ("rule 11", variant(refs=[["e", "cd" * 31]])),                     # short id
        ("rule 11", variant(refs=[["p", "ab" * 32]])),
        ("rule 11", variant(refs=[["e", "cd" * 32, "wss://x", "extra"]])),
        ("rule 12", variant(parts=[[0, 0, 0, 0, 0, 0, 0, 0]])),            # parts without refs
        ("rule 12", variant(parts=None)),
        ("rule 12", variant(refs=[["e", "cd" * 32]], parts=[[1, 0, 0, 0, 0, 0, 0, 0]])),
        ("rule 12", variant(refs=[["e", "cd" * 32]], parts=[[0, 491521, 0, 0, 0, 0, 0, 0]])),  # past the bound
        ("rule 12", variant(refs=[["e", "cd" * 32]], parts=[[0, 0, 0, 0, 360, 0, 0, 0]])),
        ("rule 12", variant(refs=[["e", "cd" * 32]], parts=[[0, 0, 0, 0, 0, 0, 0]])),
    ]


def _self_test() -> None:
    ok = validate(dict(APPENDIX_A))
    compact = json.dumps(ok, separators=(",", ":"))
    print(f"Appendix A validates, {len(compact.encode())} bytes compact")

    pts = list(positions(ok))
    assert pts[3] == (Fraction(1), Fraction(2), Fraction(1)), pts[3]

    # The version is one sign. A v1 object with the same numbers reads mirrored
    # in Z, which is what keeps everything published before v2 looking right.
    # A genuine v1 payload: the version predates the palette, so its colours
    # are literal triples, which is what every object written before this
    # document actually looks like.
    AS_V1 = {**APPENDIX_A, "v": 1, "colors": [[1, 0, 0], [0, 1, 0], [0, 0, 1], [1, 1, 1]]}
    v1 = validate({**AS_V1, "type": "shard"})  # the legacy field is ignored, not required
    assert [p[2] for p in positions(v1)] == [-p[2] for p in positions(ok)]
    assert [p[:2] for p in positions(v1)] == [p[:2] for p in positions(ok)]
    print("v1 and v2 differ in Z and in how a colour is written, and in nothing else")

    # §1.1a: there is no `type` in either version. A payload from before this
    # document carries one; it is read, never required, never rejected on.
    assert validate(AS_V1)["v"] == 1
    assert validate({**AS_V1, "type": "shard"})["v"] == 1
    assert validate({**APPENDIX_A, "type": "shard"})["v"] == 2
    assert validate({**APPENDIX_A, "type": "anything at all"})["v"] == 2
    assert validate({**APPENDIX_A, "type": 17})["v"] == 2
    assert validate({**APPENDIX_A, "type": None})["v"] == 2  # null too: the null rule of §1.1 does not reach it
    print("type: no such field, ignored wherever one appears, never required")

    # §1.3: a v1 colour is taken as written, and a v1 payload with indices is
    # not a v1 payload.
    assert validate(AS_V1)["colors"][0] == [1, 0, 0]
    try:
        validate({**AS_V1, "colors": [238, 235, 239, 225]})
        raise AssertionError("a v1 payload with indices should be rejected")
    except SnoError as e:
        assert str(e).startswith("rule 8b"), e
    print("v1: literal colours, taken as written, never snapped on read")

    # §1.3a: the palette an index names.
    built_in = resolve_palette(None)
    assert len(built_in) == 256
    assert resolve_palette("cyberspace-neon-256") == built_in
    assert built_in[238] == [255, 0, 0] and built_in[225] == [255, 255, 255]
    # The layout is arithmetic: hue h step s is h * 8 + s, and step 7 is the
    # brightest, so it is lighter than step 0 of the same hue.
    assert sum(built_in[7]) > sum(built_in[0])
    # A palette the object carries, which may be short: four colours cost four.
    four = {**APPENDIX_A, "palette": [[255, 0, 0], [0, 255, 0], [0, 0, 255], [255, 255, 255]], "colors": [0, 1, 2, 3]}
    assert len(resolve_palette(validate(four)["palette"])) == 4
    # An index past the end of a short palette is a defect, not a clamp.
    for bad_field, rule in (
        ({**four, "colors": [0, 1, 2, 4]}, "rule 8b"),
        ({**APPENDIX_A, "palette": [[255, 0, 0]]}, "rule 8a"),
        ({**APPENDIX_A, "palette": [[255, 0, 0]] * 257}, "rule 8a"),
        ({**APPENDIX_A, "palette": "no-such-palette"}, "rule 8a"),
        ({**APPENDIX_A, "palette": [[255, 0, 300], [0, 0, 0]]}, "rule 8a"),
    ):
        try:
            validate(bad_field)
            raise AssertionError(f"{rule} accepted {bad_field.get('palette')!r}")
        except SnoError as e:
            assert str(e).startswith(rule), e
    # §1.3b: a reference is never load-bearing. Unresolved is the built-in,
    # never a rejection, so the worst case is wrong colours and never no object.
    NEVENT = "nevent1qqsfktxwwrls0r3e465nl47z7x3p9zsj8gqye7w5lhpakewwzw9r44cpp4mhxue69uhkummn9ekx7mqwz8u63"
    NADDR = "naddr1qqxnzdenxvmnxdfhxg6rwwfjqy88wumn8ghj7mn0wvhxcmmv"
    for ref in (NEVENT, NADDR):
        assert resolve_palette(ref) == built_in
        assert validate({**APPENDIX_A, "palette": ref})["v"] == 2
        assert resolve_palette(ref, '["#ff0000","#00ff00"]') == [[255, 0, 0], [0, 255, 0]]
        assert resolve_palette(ref, "[[255,0,0],[0,255,0]]") == [[255, 0, 0], [0, 255, 0]]

    # A real kind 3367 event, published by espy.you and recorded by the survey
    # of 2026-09-16. Its colours are in `c` tags, which is where all 205 events
    # the survey found keep them, and its content is an emoji. The rule this
    # section carried before today read content only and would have refused it.
    ESPY = {
        "kind": 3367,
        "id": "9b2cce70ff078e39aea93fd7c2f1a2128a123a004cf9d4fdc3db65ce138a3ad7",
        "pubkey": "765c2fe92035657774080c87426f8dd8b4c8bbbadca702c93247efccf69d8618",
        "created_at": 1789310239,
        "tags": [
            ["c", "#B4B4AF"], ["c", "#FC4755"], ["c", "#D1242B"],
            ["c", "#694F34"], ["c", "#A1785D"], ["c", "#01AE85"],
            ["layout", "horizontal"],
            ["alt", "Color moment: #B4B4AF, #FC4755, #D1242B, #694F34, #A1785D, #01AE85"],
            ["client", "3cbg51pm00nms2dp8rm9xiswj8i6n4sfp0mlc8obmum6dd31hjespy.nsite.localhost"],
        ],
        "content": "\N{EUROPEAN CASTLE}",
    }
    assert parse_palette_event(ESPY) == [
        [180, 180, 175], [252, 71, 85], [209, 36, 43],
        [105, 79, 52], [161, 120, 93], [1, 174, 133],
    ]
    assert resolve_palette(NEVENT, ESPY) == parse_palette_event(ESPY)
    # Order is document order, and the order is the index: not sorted, not
    # deduplicated, and not reordered by anything else in the event.
    assert parse_palette_event({"content": "", "tags": [["c", "#00ff00"], ["c", "#ff0000"]]}) == [[0, 255, 0], [255, 0, 0]]
    # The tags win over a content that also parses, because they are the
    # encoding and the content form is only read for the draft that described it.
    both = {**ESPY, "content": json.dumps(["#000000", "#111111", "#222222"])}
    assert parse_palette_event(both) == parse_palette_event(ESPY)
    # The legacy content form, read on an event whose tags carry no palette.
    legacy = {"content": json.dumps(["#000000", "#111111", "#222222"]), "tags": [["name", "three greys"]]}
    assert parse_palette_event(legacy) == [[n, n, n] for n in (0, 17, 34)]
    # Tags that do not parse fall through to the content rather than failing
    # the event: the reader takes the first rule that succeeds, in order.
    assert parse_palette_event({**legacy, "tags": [["c", "not a colour"]]}) == [[n, n, n] for n in (0, 17, 34)]
    # An event with neither is a failed fetch, not an error.
    for empty in (
        {"content": "\N{ARTIST PALETTE}", "tags": []},
        {"content": "", "tags": [["c", "#ff0000"]]},                    # one colour is not a palette
        {"content": "", "tags": [["c", "#ff0000"], ["c", "ff0000"]]},   # one malformed fails the path
        {"content": "", "tags": [["c", "#ff0000"], ["c"]]},             # a c tag with no value
        {"content": "", "tags": [["c", "#ff0000"]] * 257},
        {"content": "not json", "tags": "not tags"},
        {},
        [],
        None,
    ):
        assert parse_palette_event(empty) is None, empty
        assert resolve_palette(NEVENT, empty) == built_in if empty is not None else True
    # A fetch that returns something that is not a palette is a failed fetch.
    for junk in ("not json", "{}", "[]", '["#ff00"]', "[[300,0,0],[0,0,0]]", json.dumps([[0, 0, 0]] * 257)):
        assert resolve_palette(NEVENT, junk) == built_in, junk
    # An index valid against the built-in but past a shorter fetched palette is
    # still a rejection: whichever palette applies is the one that bounds it.
    try:
        validate({**APPENDIX_A, "palette": NEVENT}, '["#ff0000","#00ff00"]')
        raise AssertionError("an index past a fetched palette should be rejected")
    except SnoError as e:
        assert str(e).startswith("rule 8b"), e
    print("palette: 256 built in, 2 to 256 carried, a reference falls back and never rejects")
    print("palette event: c tags are the palette and their order is the index; a live kind 3367 reads as its six colours")

    # A sub-unit position is exact, not approximate: a third of a unit is 40
    # ticks and comes back as exactly one third.
    third = dict(APPENDIX_A)
    third["ticks"] = [[40, 0, 0], -3]
    assert list(positions(validate(third)))[0][0] == Fraction(1, 3)
    print("positions are exact: 40 ticks is exactly one third of a unit")

    failures = 0
    for rule, bad in _rejections():
        try:
            validate(bad)
        except SnoError as e:
            if not str(e).startswith(rule):
                print(f"  MISMATCH: expected {rule}, got: {e}")
                failures += 1
            continue
        print(f"  MISSED: {rule} accepted a payload it should reject: {bad}")
        failures += 1
    print(f"{len(_rejections())} rejection cases, {failures} wrong")

    # §1.10 and rule 13: an object may be nothing but the arrangement of
    # others, and a relay hint is optional.
    floor = {**APPENDIX_A, "vertices": [], "colors": [], "faces": [], "ticks": [],
             "refs": [["a", "33331:" + "ab" * 32 + ":tile", "wss://relay.example"]],
             "parts": [[0, x * 120, 0, 0, 0, 90, 0, 0] for x in range(-64, 65)]}
    assert len(validate(floor)["parts"]) == 129
    print("an object of 129 placements and no vertices of its own validates")

    # §1.8: the extent is a hint, corrected against the data rather than enforced.
    grown = validate(variant_extent := {**APPENDIX_A, "vertices": [[0, 0, 0], [2, 0, 0], [1, 0, 2], [9, 2, 1]]})
    assert grown["extent"] == 9, grown["extent"]
    assert validate({**APPENDIX_A, "extent": 0})["extent"] == 8
    # Null is malformed, so it is repaired like any other bad extent (§1.1).
    assert validate({**APPENDIX_A, "extent": None})["extent"] == 8
    assert validate({**APPENDIX_A, "up": False})["up"] is False
    print("extent repairs: a vertex at 9 units grows the hint from 8 to 9, and extent 0 or null becomes 8")

    # §1.1, rule 1a: a name is required and must say something, but a long one
    # is truncated for display rather than refused.
    assert validate({**APPENDIX_A, "name": "n" * 100})["name"] == "n" * 100
    assert validate({**APPENDIX_A, "name": " x "})["name"] == " x "
    print("name: required, not blank, and never refused for its length")

    # §1.8: the position bound is 4,096 units (491520 ticks), not 64.
    assert validate({**APPENDIX_A, "extent": 4096})["extent"] == 4096
    assert validate({**APPENDIX_A, "extent": 65})["extent"] == 65
    assert validate({**APPENDIX_A, "extent": 4097})["extent"] == 8
    far = {**APPENDIX_A, "vertices": [[0, 0, 0], [2, 0, 0], [1, 0, 2], [4095, -4096, 0]],
           "ticks": [-3, [119, 0, 0]]}
    assert validate(far)["extent"] == 4096
    reach = {**APPENDIX_A, "refs": [["e", "cd" * 32]]}
    for at in (7681, TICK_REACH, -TICK_REACH):
        assert validate({**reach, "parts": [[0, at, -at, 0, 0, 0, 0, 0]]})["parts"][0][1] == at
    print("the 4,096-unit bound: extent 4096 is kept and 4097 becomes 8; a placement at 491520 ticks validates")

    # An object with no ticks at all is whole-unit everywhere.
    whole = {k: v for k, v in APPENDIX_A.items() if k != "ticks"}
    assert [tuple(map(int, p)) for p in positions(validate(whole))] == [
        (0, 0, 0), (2, 0, 0), (1, 0, 2), (1, 2, 1)
    ]
    print("absent ticks means every position is whole")

    # A palette entry is an integer 0..255 and is checked on read, so there is
    # nothing left to clamp: an out-of-range channel is a rejection, not a fix.
    assert resolve_palette([[0, 0, 0], [255, 255, 255]]) == [[0, 0, 0], [255, 255, 255]]
    print("palette entries are checked, not clamped")

    # §1.4a: a solid cube is one colour and a run, not twelve copies.
    solid = validate({**APPENDIX_A, "facecolors": [238, -3]})
    assert expand_face_colors(solid["facecolors"], 4, 256) == [238] * 4
    mixed = validate({**APPENDIX_A, "facecolors": [238, 235, -1, 239]})
    assert expand_face_colors(mixed["facecolors"], 4, 256) == [238, 235, 235, 239]
    assert expand_face_colors(None, 4, 256) == []
    # The sign is what separates an index from a run, which is why colour had
    # to become one number before face colours were affordable.
    for bad_fc, why in (([-1, 238], "a run before there is anything to repeat"),
                        ([238, -9], "expanding past the face count"),
                        ([238], "expanding short"),
                        ([238, 1.5], "a fractional entry"),
                        ([256, -3], "an index past the palette")):
        try:
            validate({**APPENDIX_A, "facecolors": bad_fc})
            raise AssertionError(f"accepted {why}: {bad_fc}")
        except SnoError as e:
            assert str(e).startswith("rule 8c"), (why, e)
    print("face colours: an index or a run, a run repeats the index before it, absent is not colour 0")

    # §1.3: what each vertex is drawn in. An index is a palette entry; a v1
    # literal is clamped and otherwise left exactly as written.
    assert vertex_colors(ok) == [[255, 0, 0], [0, 255, 0], [0, 0, 255], [255, 255, 255]]
    assert vertex_colors(validate(four)) == four["palette"]
    assert vertex_colors(validate({**AS_V1, "colors": [[1.5, -0.25, 0.5], [0, 1, 0], [0, 0, 1], [1, 1, 1]]}))[0] == [1, 0, 0.5]
    assert face_colors(ok) is None
    assert face_colors(solid) == [[255, 0, 0]] * 4
    print("colors: an index reads as its palette entry, a v1 literal is clamped and never snapped")

    # §1.4: every face of Appendix A looks out of the solid, so its normal
    # points away from the middle of the tetrahedron.
    middle = [sum(v[a] for v in APPENDIX_A["vertices"]) * TICKS_PER_UNIT / 4 for a in range(3)]
    for face, n in zip(APPENDIX_A["faces"], fronts(ok)):
        center = [sum(APPENDIX_A["vertices"][i][a] for i in face) * TICKS_PER_UNIT / 3 for a in range(3)]
        assert sum(n[a] * (center[a] - middle[a]) for a in range(3)) > 0, (face, n)
    # The v1 negation is a mirror, and a mirror turns every front round: the
    # same indices on the mirrored corners give (-x, -y, z) where v2 gives
    # (x, y, z). That is why §1.4 reads the front after the negation.
    assert fronts(v1) == [(-x, -y, z) for x, y, z in fronts(ok)]
    sheet = {**APPENDIX_A, "vertices": [[0, 0, 0], [1, 0, 0], [0, 0, 1]], "colors": [0, 0, 0], "faces": [[0, 1, 2]]}
    assert fronts(validate(sheet)) == [(0, -14400, 0)]
    assert fronts(validate({**sheet, "v": 1, "colors": [[0, 0, 0]] * 3})) == [(0, 14400, 0)]
    print("fronts: Appendix A looks outward on every face, and the v1 negation turns a front round")

    # §3: the event around a payload.
    tetra = json.dumps(APPENDIX_A)
    assert read_event({"kind": 33331, "tags": [["d", "t"]], "content": tetra})["payload"]["name"] == "tetra"
    assert read_event({"kind": 3330, "tags": [], "content": tetra})["status"] == "object"
    assert read_event({"kind": 11333, "tags": [], "content": ""}) == {"status": "default-avatar"}
    assert read_event({"kind": 33331, "tags": [["d", "x"], ["encrypted", "aes-256-gcm", "AAAA", "cyberspace:region"]],
                       "content": "This object is hidden at a place in cyberspace."}) == {"status": "hidden"}
    # §3.1: a kind 33331 with no d, or an empty one, is refused, hidden or not.
    # The other kinds have no address and need none.
    hidden_tag = ["encrypted", "aes-256-gcm", "AAAA", "cyberspace:region"]
    for tags in ([], [["d", ""]], [["d"]], [["name", "tetra"]], [hidden_tag], [["d", ""], ["d", "late"]]):
        try:
            read_event({"kind": 33331, "tags": tags, "content": tetra})
            raise AssertionError(f"accepted a kind 33331 with tags {tags!r}")
        except SnoError as e:
            assert str(e).startswith("§3.1"), e
    assert read_event({"kind": 33331, "tags": [["d", "t"], ["d", ""]], "content": tetra})["status"] == "object"
    for content in ("{", "", "not json", '{"v": NaN}'):
        try:
            read_event({"kind": 33331, "tags": [["d", "t"]], "content": content})
            raise AssertionError(f"accepted content {content!r}")
        except SnoError as e:
            assert str(e).startswith("rule 1"), e
    print("events: 33331, 3330 and 11333 read the same payload; hidden and default avatars are not errors; NaN is not JSON; a 33331 needs a d")

    # §1.11 and rule 14: opacity is repaired, never a rejection. Each case is a
    # value in and the percent a reader draws with out; every payload must
    # also validate, because nothing about opacity rejects.
    absent = object()
    repairs = [
        (absent, 100, "absent is fully opaque"),
        (100, 100, "100 is fully opaque (and a publisher omits it)"),
        (50, 50, "a value in range is drawn as given"),
        (10, 10, "ten is drawn as given"),
        (9, 9, "no floor: below ten is drawn as given"),
        (1, 1, "the faintest visible value is drawn as given"),
        (0, 0, "zero is valid: nothing of the object's own is drawn"),
        (101, 100, "above 100 is out of range: opaque"),
        (-5, 100, "negative: opaque"),
        (-1, 100, "minus one: opaque"),
        (50.5, 100, "fractional: opaque"),
        (0.0, 100, "a float zero is not an integer: opaque"),
        ("50", 100, "a string: opaque"),
        (True, 100, "a boolean is not an integer: opaque"),
        (None, 100, "null: opaque, the way a null extent means 8"),
        ([50], 100, "an array: opaque"),
        (False, 100, "false is a boolean, not an integer: opaque"),
        ({}, 100, "an object: opaque"),
        (10 ** 100, 100, "a huge integer is out of range: opaque"),
    ]
    for given, drawn, why in repairs:
        payload = dict(APPENDIX_A) if given is absent else {**APPENDIX_A, "opacity": given}
        accepted = validate(payload)  # raises, and so fails the test, if anything rejected it
        got = drawn_opacity(accepted)
        if got != drawn:
            print(f"  OPACITY: {given!r} drew at {got}, expected {drawn} ({why})")
            failures += 1
    print(f"{len(repairs)} opacity repair cases (rule 14 never rejects), every payload accepted")

    # Why opacity is a field of the object and not a fourth palette channel:
    # a palette entry of four numbers is refused by every reader (rule 8a).
    try:
        validate({**APPENDIX_A, "palette": [[255, 0, 0, 128], [0, 0, 0, 255]]})
        raise AssertionError("a palette entry carrying alpha should be rejected")
    except SnoError as e:
        assert str(e).startswith("rule 8a"), e
    print("alpha in a palette entry is still a rule 8a rejection, which is why opacity is its own field")

    # §1.12 and rule 15: constrain is repaired, never a rejection. Each case is
    # a value in, the constraint a walker meets, and whether this object's
    # faces stop one, for the solid opaque Appendix A object; every payload
    # must also validate, because nothing about the field rejects.
    walls = [
        (absent, "none", False, "absent stops nothing"),
        ("all", "all", True, "all"),
        ("opaque", "opaque", True, "opaque, on a solid opaque object"),
        ("off", "none", False, "off is the author's choice of nothing: a reader reads it as absent"),
        ("OFF", "none", False, "the words are lowercase and exact, off included"),
        ("none", "none", False, "none is not a word the field has"),
        ("ALL", "none", False, "the words are lowercase and exact"),
        ("Opaque", "none", False, "the words are lowercase and exact"),
        (" all", "none", False, "no trimming"),
        ("", "none", False, "the empty string"),
        (1, "none", False, "a number"),
        (True, "none", False, "a boolean"),
        (None, "none", False, "null"),
        (["all"], "none", False, "an array"),
        ({"all": True}, "none", False, "an object"),
    ]
    for given, met, stops, why in walls:
        payload = dict(APPENDIX_A) if given is absent else {**APPENDIX_A, "constrain": given}
        accepted = validate(payload)  # raises, and so fails the test, if anything rejected it
        got = (walk_constraint(accepted), stops_walker(accepted))
        if got != (met, stops):
            print(f"  CONSTRAIN: {given!r} gave {got}, expected {(met, stops)} ({why})")
            failures += 1
    # "opaque" stops a walker only while the object is opaque: see-through
    # objects let one through, judged from the payload alone (§1.12).
    seen_through = [
        ({"opacity": 99}, False, "translucent: through"),
        ({"opacity": 5}, False, "faint: through"),
        ({"opacity": 0}, False, "nothing drawn: through, and \"all\" still holds it (an invisible wall)"),
        ({"mode": "points", "pointsize": 0}, False, "no points drawn: through, and \"all\" still holds it"),
        ({"opacity": 100}, True, "100 is opaque (and a publisher omits it)"),
        ({"opacity": 250}, True, "a malformed opacity is opaque (§1.11), so it holds"),
        ({"mode": "lines"}, False, "lines can be seen through"),
        ({"mode": "points"}, False, "points can be seen through"),
    ]
    for extra, stops, why in seen_through:
        for constraint, want in (("opaque", stops), ("all", True)):
            payload = validate({**APPENDIX_A, **extra, "constrain": constraint})
            if stops_walker(payload) != want:
                print(f"  CONSTRAIN {constraint} with {extra!r}: expected stops={want} ({why})")
                failures += 1
    # §1.12, the authoring side: what a tool shows and publishes. An author's
    # word comes back as found; absent and malformed are not choices, and
    # come back as the default, "opaque". A reader still reads "off" as
    # absent, which the reader cases above check.
    authored = [
        (absent, "opaque", "absent: the author has not chosen, so the default"),
        ("off", "off", "an explicit off survives, so it is never written as absent"),
        ("all", "all", "kept as found"),
        ("opaque", "opaque", "kept as found"),
        ("ALL", "opaque", "malformed is not a choice"),
        ("OFF", "opaque", "malformed is not a choice, even when it looks like off"),
        ("Opaque", "opaque", "malformed is not a choice"),
        (" all", "opaque", "no trimming"),
        ("", "opaque", "the empty string is not a choice"),
        ("none", "opaque", "none is not a word the field has"),
        (1, "opaque", "a number is not a choice"),
        (True, "opaque", "a boolean is not a choice"),
        (False, "opaque", "false is not off"),
        (None, "opaque", "null is not a choice"),
        (["off"], "opaque", "an array is not a choice"),
        ({"off": True}, "opaque", "an object is not a choice"),
    ]
    for given, want, why in authored:
        payload = dict(APPENDIX_A) if given is absent else {**APPENDIX_A, "constrain": given}
        got = authored_constraint(validate(payload))
        if got != want:
            print(f"  AUTHORED CONSTRAIN: {given!r} gave {got!r}, expected {want!r} ({why})")
            failures += 1
        # Whatever a tool writes, a reader must read as the tool showed it:
        # "off" stops nothing, the other two are what they say.
        written = validate({**APPENDIX_A, "constrain": got})
        if walk_constraint(written) != ("none" if got == "off" else got):
            print(f"  AUTHORED CONSTRAIN: {got!r} written is read as {walk_constraint(written)!r}")
            failures += 1
    print(f"{len(walls) + 2 * len(seen_through)} constrain cases (rule 15 never rejects), every payload accepted")
    print(f"{len(authored)} authoring cases (absent and malformed publish as opaque, off survives)")

    # §1.13 and rule 25: bounce and springboard are read, never rejected.
    bounces = [
        (absent, 0, "absent: no bounce"),
        (12, 12, "a whole number in range"),
        (1, 1, "the lowest"),
        (24, 24, "the highest"),
        (0, 0, "zero is out of range"),
        (25, 0, "above 24"),
        (-3, 0, "negative"),
        (12.0, 0, "a float, even a whole one"),
        (12.5, 0, "a fraction"),
        ("12", 0, "a string number"),
        ("reflect", "reflect", "reflect"),
        ("Reflect", 0, "the word is lowercase and exact"),
        (True, 0, "a boolean is not a number"),
        (None, 0, "null"),
        ([12], 0, "an array"),
    ]
    for given, want, why in bounces:
        payload = dict(APPENDIX_A) if given is absent else {**APPENDIX_A, "bounce": given}
        got = bounce_of(validate(payload))
        if got != want or type(got) is not type(want):
            print(f"  BOUNCE: {given!r} gave {got!r}, expected {want!r} ({why})")
            failures += 1
    for given, want in ((absent, False), (True, True), ("true", False), (1, False), (False, False), (None, False)):
        payload = dict(APPENDIX_A) if given is absent else {**APPENDIX_A, "springboard": given}
        if springboard_of(validate(payload)) != want:
            print(f"  SPRINGBOARD: {given!r} expected {want}")
            failures += 1
    launches = [
        ((12, 0, 0), 12), ((12, 9.0, 0), 12), ((12, 0, 5), 17), ((22, 0, 5), 24),
        (("reflect", 7.9, 0), 7), (("reflect", 30, 0), 24), (("reflect", 0.5, 0), 0), ((0, 10, 5), 0),
    ]
    for (b, fell, added), want in launches:
        if launch_height(b, fell, added) != want:
            print(f"  LAUNCH: {b!r} after {fell} with {added} gave {launch_height(b, fell, added)}, expected {want}")
            failures += 1
    print(f"{len(bounces) + 6} bounce and springboard cases (rule 25 never rejects), {len(launches)} launch cases")

    # §1.10 and rule 16: the objects a payload carries in its objects table.
    # The field never rejects the payload that carries it. Each entry is
    # checked on its own, when a placement draws from it. An address that the
    # table holds is never fetched.
    carried = validate(dict(APPENDIX_A_CARRIED))
    compact = json.dumps(APPENDIX_A_CARRIED, separators=(",", ":"))
    print(f"Appendix A, carried: validates, {len(compact.encode())} bytes compact")
    table = carried_table(carried, TEST_PUBKEY)
    where, glass = place_from(GLASS, table)
    assert where == "table" and drawn_opacity(glass) == 40 and not stops_walker(glass), (where, glass)
    OTHER = "33331:" + "cd" * 32 + ":tile"
    places = [
        # (what the parent carries, the address placed, the author, where it comes from, why)
        ({GLASS: dict(APPENDIX_A)}, GLASS, TEST_PUBKEY, "table", "an entry the table holds is drawn from it"),
        ({}, GLASS, TEST_PUBKEY, "fetch", "an empty table holds nothing, and is omitted by a publisher"),
        ({GLASS: {**APPENDIX_A, "v": 3}}, GLASS, TEST_PUBKEY, "placeholder", "a bad entry is a placeholder, and still not fetched"),
        ({GLASS: "not an object"}, GLASS, TEST_PUBKEY, "placeholder", "an entry that is not a payload fails rule 1"),
        ({GLASS: {**APPENDIX_A, "objects": {OTHER: dict(APPENDIX_A)}}}, GLASS, TEST_PUBKEY, "table", "an entry's own objects are ignored"),
        ({OTHER: dict(APPENDIX_A)}, OTHER, TEST_PUBKEY, "fetch", "a key under another pubkey is ignored, and the address fetched"),
        ({GLASS: dict(APPENDIX_A)}, GLASS, None, "fetch", "a reader that does not know the author honors no key, never every key"),
        ({"33331:" + "AB" * 32 + ":x": dict(APPENDIX_A)}, "33331:" + "AB" * 32 + ":x", TEST_PUBKEY, "fetch", "a key that is not an address is ignored"),
        ({"glass-tetra": dict(APPENDIX_A)}, "glass-tetra", TEST_PUBKEY, "fetch", "a bare d is not an address"),
        ({"33331:" + TEST_PUBKEY + ":line\nbreak": dict(APPENDIX_A)}, "33331:" + TEST_PUBKEY + ":line\nbreak", TEST_PUBKEY, "table", "a d is any string, line breaks included"),
    ]
    for objects, address, author, want, why in places:
        payload = {**APPENDIX_A_CARRIED, "objects": objects}
        validate(payload)  # raises, and so fails the test, if anything rejected it
        got = place_from(address, carried_table(payload, author))[0]
        if got != want:
            print(f"  CARRIED: {why}: got {got}, expected {want}")
            failures += 1
    assert "objects" not in place_from(GLASS, {GLASS: {**APPENDIX_A, "objects": {}}})[1]
    # A field that is not a table is read as absent, never a rejection.
    for junk in ([], "objects", 7, True, None, [[GLASS, APPENDIX_A]]):
        if carried_table(validate({**APPENDIX_A_CARRIED, "objects": junk}), TEST_PUBKEY) != {}:
            print(f"  CARRIED: objects {junk!r} should read as absent")
            failures += 1
    # The root's table is looked in first. The table of the event that the
    # placing object travels in is looked in second. Only an address that
    # neither table holds is fetched.
    root = {GLASS: {**APPENDIX_A, "name": "root's"}}
    own = {GLASS: {**APPENDIX_A, "name": "own"}, OTHER: dict(APPENDIX_A)}
    assert place_from(GLASS, root, own)[1]["name"] == "root's"
    assert place_from(OTHER, root, own)[0] == "table"
    assert place_from("33331:" + "ef" * 32 + ":x", root, own)[0] == "fetch"
    print(f"{len(places) + 6} carried object cases (rule 16 never rejects the payload that carries it), every payload accepted")

    # §1.14 and rule 17: motion, timed by Unix seconds. T0 is midnight UTC,
    # so every cycle whose b divides 86,400 starts there.
    T0 = 1_795_132_800
    shuttle = ["path", 1, 60, 0, [0, 0, 0, 2], [1920, 0, 0, 2], [1920, 0, 0, 1], [0, 0, 0, 2]]
    car = ["path", 1, 20, 0, [1920, 0, 0, 1], [1920, 0, -1920, 1], [0, 0, -1920, 1], [0, 0, 0, 1]]
    back = ["path", -1, 20, 0, [1920, 0, 0, 1], [1920, 0, -1920, 1], [0, 0, -1920, 1], [0, 0, 0, 1]]
    ramp = ["path", 1, 20, 0, [1920, 960, 0, 1], [0, 0, 0, 1]]
    climb = ["path", 1, 20, 0, [1920, 0, 0, 1], [1920, 1920, 0, 1], [1920, 1920, 1920, 1], [0, 0, 0, 1]]
    short = ["path", 1, 4, 0, [1200, 0, 0, 8], [1200, 0, -1200, 1], [0, 0, 0, 1]]
    there_and_back = ["path", 1, 60, 0, [600, 0, 0, 1], [0, 0, 0, 1]]
    back_and_there = ["path", -1, 60, 0, [600, 0, 0, 1], [0, 0, 0, 1]]
    slope_and_back = ["path", 1, 60, 0, [600, 300, 0, 1], [0, 0, 0, 1]]
    poses = [
        # (motions, t, point in ticks, where it is drawn in ticks)
        ([["turn", "y", 1, 6, 0]], T0 + Fraction(3, 2), (120, 0, 0), (0, 0, -120)),
        ([["turn", "y", -1, 6, 0]], T0 + Fraction(3, 2), (120, 0, 0), (0, 0, 120)),
        ([["turn", "y", 2, 1, 0]], T0 + Fraction(1, 8), (120, 0, 0), (0, 0, -120)),
        ([["turn", "y", 1, 31_536_000, 0]], T0, (120, 0, 0), (106.328475, 0, 55.626033)),
        ([["turn", "y", 7, 90, 30]], Fraction("1795171234.567"), (120, 0, 0), (-111.164515, 0, -45.19348)),
        ([["swing", "x", 60, 1, 2, 0]], T0 + Fraction(1, 2), (0, 120, 0), (0, 60, 103.923048)),
        ([["slide", "y", 240, 1, 4, 90]], T0 + Fraction(1, 2), (0, 0, 0), (0, 169.705627, 0)),
        ([["orbit", "y", 480, 1, 8, 0]], T0 + 2, (120, 0, 0), (600, 0, 0)),
        ([["orbit", "z", 480, 1, 8, 0]], T0 + 1, (0, 0, 0), (339.411255, 339.411255, 0)),
        ([["lift", "y", 1440, 25, 1, 20, 0]], T0 + 2, (0, 0, 0), (0, 0, 0)),
        ([["lift", "y", 1440, 25, 1, 20, 0]], T0 + Fraction(15, 2), (0, 0, 0), (0, 720, 0)),
        ([["lift", "y", 1440, 25, 1, 20, 0]], T0 + 12, (0, 0, 0), (0, 1440, 0)),
        ([["lift", "y", 1440, 25, 1, 20, 0]], T0 + 16, (0, 0, 0), (0, 1290.24, 0)),
        ([["lift", "y", -480, 0, 1, 8, 0]], T0 + 1, (0, 0, 0), (0, -75, 0)),
        ([shuttle], T0 + 6, (0, 0, 0), (0, 0, 0)),
        ([shuttle], T0 + 30, (0, 0, 0), (1440, 0, 0)),
        ([shuttle], T0 + 54, (0, 0, 0), (672, 0, 0)),
        ([["turn", "z", 1, 8, 0], ["slide", "x", 120, 1, 2, 0]], T0 + Fraction(5, 2), (120, 0, 0), (74.077988, 110.865544, 0)),
        ([["slide", "x", 120, 1, 2, 0], ["turn", "z", 1, 8, 0]], T0 + Fraction(5, 2), (120, 0, 0), (-91.844024, 221.731088, 0)),
        # Facing a path: the point one unit ahead of the origin, (0, 0, -120), is the nose.
        ([car, ["face", "path"]], T0 + Fraction(5, 2), (0, 0, -120), (1080, 0, 0)),
        ([car, ["face", "path"]], T0 + Fraction(15, 2), (0, 0, -120), (1920, 0, -1080)),
        ([car, ["face", "path"]], T0 + 5, (0, 0, -120), (2004.852814, 0, -84.852814)),
        ([car], T0 + Fraction(5, 2), (0, 0, -120), (960, 0, -120)),
        ([back, ["face", "path"]], T0 + Fraction(5, 2), (0, 0, -120), (0, 0, -1080)),
        ([ramp, ["face", "upright"]], T0 + 5, (0, 0, -120), (1080, 480, 0)),
        ([ramp, ["face", "path"]], T0 + 5, (0, 0, -120), (1067.331263, 533.665631, 0)),
        ([climb, ["face", "upright"]], T0 + Fraction(15, 2), (0, 0, -120), (2040, 960, 0)),
        ([climb, ["face", "path"]], T0 + Fraction(15, 2), (0, 120, 0), (1920, 960, 120)),
        ([short, ["face", "upright"]], T0 + Fraction(25, 8), (0, 0, -120), (1283.998934, 0, -42.75773)),
        ([there_and_back, ["face", "upright"]], T0 + 30, (0, 0, -120), (600, 0, -120)),
        ([there_and_back, ["face", "upright"]], T0, (0, 0, -120), (0, 0, 120)),
        ([there_and_back, ["face", "path"]], T0 + 30, (0, 0, -120), (600, 0, -120)),
        ([back_and_there, ["face", "upright"]], T0 + 30, (0, 0, -120), (600, 0, -120)),
        ([slope_and_back, ["face", "path"]], T0 + 30, (0, 0, -120), (600, 300, -120)),
    ]
    for anim, t, p, want in poses:
        got = animated_point(validate({**APPENDIX_A, "anim": anim}), Fraction(t), p)
        if any(abs(got[i] - want[i]) > 5e-7 for i in range(3)):
            print(f"  POSE {anim} at {t}: {got}, expected {want}")
            failures += 1
    # Read, never rejected: what a reader keeps of each `anim`.
    turn = ["turn", "y", 1, 1, 0]
    reads = [
        (absent, 0, "absent: still"),
        ([], 0, "empty: still, and a publisher omits it"),
        (None, 0, "null: still"),
        ("turn", 0, "not a list: still"),
        ({"turn": 1}, 0, "an object: still"),
        ([turn], 1, "one motion"),
        ([turn] * 5, 4, "only the first four entries are read"),
        ([["spin", "y", 1, 1, 0], turn], 1, "an unknown word is ignored, the rest apply"),
        ([["bob", "y", 12, 1, 1, 0]], 0, "bob is not a motion word: a bob is a slide on y"),
        ([["turn", "Y", 1, 1, 0]], 0, "axis letters are lowercase"),
        ([["turn", "w", 1, 1, 0]], 0, "no such axis"),
        ([["turn", "y", 1, 1]], 0, "every integer is written, no default omitted"),
        ([["turn", "y", 1, 1, 0, 0]], 0, "one integer too many"),
        ([["turn", "y", 1.0, 1, 0]], 0, "a float is not an integer"),
        ([["turn", "y", True, 1, 0]], 0, "a boolean is not an integer"),
        ([["turn", "y", 0, 1, 0]], 0, "no cycles is malformed"),
        ([["turn", "y", 1, 0, 0]], 0, "no seconds is malformed"),
        ([["turn", "y", 1, 1, 360]], 0, "a phase past 359"),
        ([["turn", "y", 2, 1, 0]], 1, "two cycles a second is the fastest allowed"),
        ([["turn", "y", 3, 1, 0]], 0, "faster is held still"),
        ([["turn", "y", 21, 10, 0]], 0, "2.1 cycles a second is held still"),
        ([["turn", "y", -20, 10, 0]], 1, "negative cycles turn backward, at the same limit"),
        ([["turn", "y", 1, 31_536_000, 0]], 1, "once a year is the slowest allowed"),
        ([["turn", "y", 1, 31_536_001, 0]], 0, "seconds past a year"),
        ([["swing", "x", 0, 1, 1, 0]], 0, "a swing of no reach"),
        ([["swing", "x", 181, 1, 1, 0]], 0, "a swing past 180 degrees"),
        ([["slide", "y", -12, 1, 1, 0]], 0, "a slide's reach is positive"),
        ([["orbit", "y", 491521, 1, 1, 0]], 0, "an orbit past the position bound"),
        ([["orbit", "y", 7681, 1, 1, 0]], 1, "an orbit past the former 64-unit bound"),
        ([["lift", "y", 0, 25, 1, 1, 0]], 0, "a lift that goes nowhere"),
        ([["lift", "y", -491520, 49, 1, 1, 0]], 1, "a lift down the whole bound, the longest dwell"),
        ([["lift", "y", 120, 50, 1, 1, 0]], 0, "a dwell of half the cycle at each stop leaves no travel"),
        ([["path", 1, 1, 0, [0, 0, 0, 1]]], 0, "a path of one waypoint"),
        ([["path", 1, 1, 0] + [[0, 0, 0, 1]] * 32], 1, "32 waypoints"),
        ([["path", 1, 1, 0] + [[0, 0, 0, 1]] * 33], 0, "33 waypoints"),
        ([["path", 1, 1, 0, [0, 0, 0, 1], [120, 0, 0, 0]]], 0, "a leg of no weight"),
        ([["path", 1, 1, 0, [0, 0, 0, 1], [120, 0, 0]]], 0, "a waypoint without its weight"),
        ([shuttle, "junk", turn], 2, "a malformed entry is ignored, the rest apply"),
        ([shuttle, ["face", "path"], turn], 2, "a face entry is no motion of its own"),
        ([turn, turn, shuttle, ["face", "path"], turn], 3, "a face entry is one of the four entries read"),
        ([["face", "path"]], 0, "a face entry alone moves nothing"),
    ]
    for given, want, why in reads:
        payload = dict(APPENDIX_A) if given is absent else {**APPENDIX_A, "anim": given}
        got = len(motions_of(validate(payload)))
        if got != want:
            print(f"  ANIM {given!r}: read {got} motions, expected {want} ({why})")
            failures += 1
    # Facing a path: which path a face entry is read onto, and when it is ignored.
    car_read = _motion(car)
    faces = [
        ([car, ["face", "path"]], [car_read + ("path",)], "right after its path"),
        ([car, ["face", "upright"]], [car_read + ("upright",)], "upright"),
        ([["face", "path"], car], [car_read], "first: ignored"),
        ([turn, ["face", "path"]], [_motion(turn)], "after a motion that is not a path"),
        ([car, "junk", ["face", "path"]], [car_read], "after an ignored entry"),
        ([car, ["face", "upright"], ["face", "path"]], [car_read + ("upright",)], "after another face entry"),
        ([car, ["face", "Upright"]], [car_read], "the names are exact"),
        ([car, ["face", "level"]], [car_read], "a name not defined here"),
        ([car, ["face"]], [car_read], "no mode"),
        ([car, ["face", "path", 1]], [car_read], "an element too many"),
        ([turn, turn, turn, car, ["face", "path"]], [_motion(turn)] * 3 + [car_read], "past the fourth entry"),
    ]
    for given, want, why in faces:
        got = motions_of(validate({**APPENDIX_A, "anim": given}))
        if got != want:
            print(f"  FACE {given!r}: read {got}, expected {want} ({why})")
            failures += 1
    print(f"{len(poses)} pose cases, {len(reads)} anim read cases, {len(faces)} face cases (rule 17 never rejects)")

    # §1.15, §1.16 and rules 18 and 19: pointsize and glow are read, never a
    # rejection. Each case is a value in and what a reader draws out, for the
    # Appendix A object in points mode; every payload must also validate.
    points = {**APPENDIX_A, "mode": "points"}
    sizes = [
        (absent, None, "absent is the reader's own size"),
        (48, 48, "a size in range"),
        (1, 1, "the smallest point"),
        (TICK_REACH, TICK_REACH, "the 4,096-unit bound"),
        (7681, 7681, "past the former 64-unit bound"),
        (0, 0, "zero is valid: no points"),
        (-1, None, "negative: the reader's own size"),
        (TICK_REACH + 1, None, "past the bound: the reader's own size"),
        (48.5, None, "fractional"),
        (48.0, None, "a float is not an integer"),
        ("48", None, "a string"),
        (True, None, "a boolean"),
        (None, None, "null"),
        ([48], None, "an array"),
        ({}, None, "an object"),
    ]
    for given, want, why in sizes:
        payload = dict(points) if given is absent else {**points, "pointsize": given}
        got = drawn_pointsize(validate(payload))
        if got != want:
            print(f"  POINTSIZE: {given!r} drew {got}, expected {want} ({why})")
            failures += 1
    glows = [
        (absent, None, "absent is no glow"),
        (["fog", 240, 35], ("fog", 240, 35), "a fog"),
        (["light", 1, 1], ("light", 1, 1), "the smallest light"),
        (["light", TICK_REACH, 100], ("light", TICK_REACH, 100), "the largest light"),
        (["Light", 240, 35], None, "the words are lowercase and exact"),
        (["FOG", 240, 35], None, "the words are lowercase and exact"),
        (["smog", 240, 35], None, "smog is not a word the field has"),
        (["haze", 240, 35], None, "haze is not a word the field has"),
        ([1, 240, 35], None, "a word that is not a string"),
        ([None, 240, 35], None, "a word that is null"),
        (["fog", 0, 35], None, "a radius of nothing"),
        (["fog", -240, 35], None, "a negative radius"),
        (["fog", True, 35], None, "a boolean radius"),
        (["fog", TICK_REACH + 1, 35], None, "a radius past the bound"),
        (["fog", 240.5, 35], None, "a fractional radius"),
        (["fog", "240", 35], None, "a radius as a string"),
        (["fog", 240, 0], None, "a glow strength of nothing"),
        (["fog", 240, 101], None, "a glow strength past 100"),
        (["fog", 240, 35.0], None, "a float glow strength"),
        (["fog", 240, True], None, "a boolean glow strength"),
        (["fog", 240], None, "two elements"),
        (["fog", 240, 35, 0], None, "four elements"),
        ([], None, "empty"),
        ({"style": "fog", "radius": 240, "strength": 35}, None, "an object, not an array"),
        ("fog", None, "a string"),
        (None, None, "null"),
    ]
    for given, want, why in glows:
        payload = dict(points) if given is absent else {**points, "glow": given}
        got = drawn_glow(validate(payload))
        if got != want:
            print(f"  GLOW: {given!r} drew {got}, expected {want} ({why})")
            failures += 1
    # Kept, not drawn, outside points mode; and opacity never reaches a glow.
    both = {**APPENDIX_A, "pointsize": 48, "glow": ["light", 240, 60]}
    for mode in ("solid", "lines"):
        kept = validate({**both, "mode": mode})
        if drawn_pointsize(kept) is not None or drawn_glow(kept) is not None:
            print(f"  POINTSIZE/GLOW drawn in {mode} mode")
            failures += 1
    faint = validate({**both, "mode": "points", "opacity": 40, "glow": ["fog", 240, 50]})
    if drawn_opacity(faint) != 40 or drawn_glow(faint) != ("fog", 240, 50):
        print("  GLOW: opacity reached the glow strength")
        failures += 1
    unseen = validate({**both, "mode": "points", "opacity": 0})
    if drawn_opacity(unseen) != 0 or drawn_glow(unseen) != ("light", 240, 60):
        print("  GLOW: an object at opacity 0 lost its glow")
        failures += 1
    print(f"{len(sizes)} pointsize and {len(glows)} glow read cases (rules 18 and 19 never reject)")

    # §1.17 and rule 20: eye is read, never a rejection. The Appendix A
    # tetrahedron stands 0 to 2 units tall, so its automatic eye is
    # 240 - floor(240 / 8) = 210 ticks up; every payload must also validate.
    eyes = [
        (absent, (0, 210, 0), "absent is the automatic eye"),
        ([0, 159, 0], (0, 159, 0), "a written eye"),
        ([0, 0, 0], (0, 0, 0), "the origin is a choice, not absent"),
        ([0, 600, 0], (0, 600, 0), "above the shape: not held to it"),
        ([-12, 30, -480], (-12, 30, -480), "behind and to one side: not held to it"),
        ([TICK_REACH, -TICK_REACH, 0], (TICK_REACH, -TICK_REACH, 0), "the 4,096-unit bound"),
        ([0, TICK_REACH + 1, 0], (0, 210, 0), "past the bound"),
        ([0, -TICK_REACH - 1, 0], (0, 210, 0), "past the bound below"),
        ([[0], 159, 0], (0, 210, 0), "a nested element"),
        ([0, 159.5, 0], (0, 210, 0), "fractional"),
        ([0, 159.0, 0], (0, 210, 0), "a float is not an integer"),
        ([0, "159", 0], (0, 210, 0), "a string"),
        ([0, True, 0], (0, 210, 0), "a boolean"),
        ([0, None, 0], (0, 210, 0), "null inside"),
        ([0, 159], (0, 210, 0), "two elements"),
        ([0, 159, 0, 0], (0, 210, 0), "four elements"),
        ([], (0, 210, 0), "empty"),
        ({"x": 0, "y": 159, "z": 0}, (0, 210, 0), "an object, not an array"),
        ("0,159,0", (0, 210, 0), "a string"),
        (None, (0, 210, 0), "null"),
    ]
    for given, want, why in eyes:
        payload = dict(APPENDIX_A) if given is absent else {**APPENDIX_A, "eye": given}
        got = drawn_eye(validate(payload))
        if got != want:
            print(f"  EYE: {given!r} read {got}, expected {want} ({why})")
            failures += 1
    autos = [
        ([[0, 0, 0], [0, 2, 0], [1, 0, 0]], None, (0, 210, 0), "built from its origin up to two units"),
        ([[0, 0, 0], [0, 1, 0], [1, 1, 0]], [[0, 96, 0], [0, 48, 0], [0, 0, 0]], (0, 159, 0), "a ship 0.8 to 1.4 units up"),
        ([[0, -1, 0], [0, 1, 0], [1, 0, 0]], None, (0, 90, 0), "centered, one unit each way"),
        ([[0, 0, 0], [0, 0, 0], [1, 0, 0]], [[0, 0, 0], [0, 10, 0], [0, 0, 0]], (0, 9, 0), "ten ticks tall: the eighth rounds down"),
        ([[0, -2, 0], [0, -1, 0], [1, -2, 0]], None, (0, -135, 0), "wholly below its origin"),
    ]
    for verts, ticks, want, why in autos:
        payload = {**APPENDIX_A, "vertices": verts, "colors": [238, 235, 239], "faces": [[0, 1, 2]]}
        if ticks is not None:
            payload["ticks"] = ticks
        got = drawn_eye(validate(payload))
        if got != want:
            print(f"  EYE AUTO: {why}: {got}, expected {want}")
            failures += 1
    parts_only = validate({**APPENDIX_A, "vertices": [], "colors": [], "faces": [], "refs": [["a", GLASS]], "parts": [[0, 0, 0, 0, 0, 0, 0, 0]]})
    if drawn_eye(parts_only) != (0, 0, 0):
        print("  EYE AUTO: an avatar with no vertices of its own is not at its origin")
        failures += 1
    v1 = {**APPENDIX_A, "v": 1, "colors": [[1, 0, 0], [0, 1, 0], [0, 0, 1], [1, 1, 1]], "eye": [0, 30, 120]}
    if drawn_eye(validate(v1)) != (0, 30, -120):
        print("  EYE: a v1 eye is not negated in Z with its positions")
        failures += 1
    v1_auto = {**APPENDIX_A, "v": 1, "colors": [[1, 0, 0], [0, 1, 0], [0, 0, 1], [1, 1, 1]]}
    if drawn_eye(validate(v1_auto)) != (0, 210, 0):
        print("  EYE AUTO: a v1 avatar's automatic eye is not on its origin's line")
        failures += 1
    print(f"{len(eyes)} eye read cases and {len(autos) + 3} automatic or frame cases (rule 20 never rejects)")

    # §1.18 and rule 21: face is read, never a rejection. Only the two names,
    # exact and lowercase, are read as written; everything else is "path".
    faces = [
        (absent, "path", "absent turns along its path"),
        ("path", "path", "path written"),
        ("upright", "upright", "upright"),
        ("Upright", "path", "another case"),
        ("UPRIGHT", "path", "upper case"),
        (" upright", "path", "a space"),
        ("", "path", "empty"),
        ("level", "path", "a name a later revision may add"),
        (1, "path", "a number"),
        (True, "path", "a boolean"),
        (["upright"], "path", "an array"),
        ({"face": "upright"}, "path", "an object"),
        (None, "path", "null"),
    ]
    for given, want, why in faces:
        payload = dict(APPENDIX_A) if given is absent else {**APPENDIX_A, "face": given}
        got = drawn_face(validate(payload))
        if got != want:
            print(f"  FACE: {given!r} read {got!r}, expected {want!r} ({why})")
            failures += 1
    print(f"{len(faces)} face read cases (rule 21 never rejects)")

    # §1.21 and rule 24: origin is read, never a rejection. Only the exact
    # word is "corner"; everything else is the center, as before the field.
    origins = [
        (absent, "center", "absent: every object hidden before the field"),
        ("corner", "corner", "the word"),
        ("Corner", "center", "another case"),
        ("CORNER", "center", "upper case"),
        (" corner", "center", "a space"),
        ("", "center", "empty"),
        ("center", "center", "a word the field does not have"),
        ("centre", "center", "nor this spelling"),
        ("low-corner", "center", "a word a later revision may add"),
        (1, "center", "a number"),
        (True, "center", "a boolean"),
        (["corner"], "center", "an array"),
        ({"origin": "corner"}, "center", "an object"),
        (None, "center", "null"),
    ]
    for given, want, why in origins:
        payload = dict(APPENDIX_A) if given is absent else {**APPENDIX_A, "origin": given}
        got = drawn_origin(validate(payload))
        if got != want:
            print(f"  ORIGIN: {given!r} read {got!r}, expected {want!r} ({why})")
            failures += 1
    # The cube of §1.21, corners [0, 0, 0] and [1, 1, -1], hidden at (5, 7, 9): built along the object's own
    # +X, +Y and -Z, which are Cyberspace's +X, +Y and +Z (§2).
    cube = {"v": 2, "name": "cube", "unit": 0, "mode": "solid",
            "vertices": [[i & 1, (i >> 1) & 1, -((i >> 2) & 1)] for i in range(8)], "colors": [225] * 8, "faces": []}
    G = (5, 7, 9)
    F = Fraction
    def span(payload: dict) -> list[tuple[Fraction, Fraction]]:
        pts = [placed_point(payload, G, p) for p in positions(validate(payload))]
        return [(min(q[a] for q in pts), max(q[a] for q in pts)) for a in range(3)]
    spans = [
        ({**cube, "origin": "corner"}, (F(5), F(7), F(9)), [(F(5), F(6)), (F(7), F(8)), (F(9), F(10))], "corner: fills the gibson at (5, 7, 9)"),
        (cube, (F(11, 2), F(15, 2), F(19, 2)), [(F(11, 2), F(13, 2)), (F(15, 2), F(17, 2)), (F(19, 2), F(21, 2))], "absent: half a gibson off every block, as before"),
        ({**cube, "origin": "Corner"}, (F(11, 2), F(15, 2), F(19, 2)), [(F(11, 2), F(13, 2)), (F(15, 2), F(17, 2)), (F(19, 2), F(21, 2))], "another case: the center"),
        ({**cube, "unit": 1, "origin": "corner"}, (F(5), F(7), F(9)), [(F(5), F(7)), (F(7), F(9)), (F(9), F(11))], "corner at unit 1: two gibsons each way"),
        ({**cube, "unit": 1}, (F(11, 2), F(15, 2), F(19, 2)), [(F(11, 2), F(15, 2)), (F(15, 2), F(19, 2)), (F(19, 2), F(23, 2))], "absent at unit 1"),
        # A version 1 payload: its Z is negated on read (§2), and its corner is the same point.
        ({**cube, "v": 1, "colors": [[1, 1, 1]] * 8, "vertices": [[x, y, -z] for x, y, z in cube["vertices"]], "origin": "corner"},
         (F(5), F(7), F(9)), [(F(5), F(6)), (F(7), F(8)), (F(9), F(10))], "a v1 payload, Z negated on read: the same cell"),
    ]
    for payload, at, want, why in spans:
        if origin_point(validate(payload), G) != at or span(payload) != want:
            print(f"  ORIGIN: {why}: drawn from {origin_point(payload, G)}, spans {span(payload)}")
            failures += 1
    # The cut, on one axis of a region of height 4 with base 112: 111.5 to 128.5 from the center, 112 to 128 at the walls.
    cuts = [
        (cube, (F(223, 2), F(257, 2)), "absent: half a gibson outside the walls"),
        ({**cube, "origin": "corner"}, (F(112), F(128)), "corner: the walls themselves"),
        ({**cube, "origin": "centre"}, (F(223, 2), F(257, 2)), "an unknown word: as absent"),
    ]
    for payload, want, why in cuts:
        if region_cut(validate(payload), 112, 4) != want:
            print(f"  ORIGIN CUT: {why}: {region_cut(payload, 112, 4)}, expected {want}")
            failures += 1
    # Both sides of a wall: a corner cube in the top gibson of one region and one in the bottom gibson of the next meet on the wall, each whole.
    top, bottom = {**cube, "origin": "corner"}, {**cube, "origin": "corner"}
    a = [placed_point(top, (127, 0, 0), p)[0] for p in positions(validate(top))]
    b = [placed_point(bottom, (128, 0, 0), p)[0] for p in positions(validate(bottom))]
    lo_a, hi_a = region_cut(top, 112, 4)
    lo_b, hi_b = region_cut(bottom, 128, 4)
    if not (max(a) == min(b) == hi_a == lo_b == 128 and min(a) >= lo_a and max(b) <= hi_b):
        print(f"  ORIGIN CUT: corner cubes across the wall at 128 drew {min(a)}..{max(a)} and {min(b)}..{max(b)}")
        failures += 1
    # A part follows its parent's origin and ignores its own (§1.21): a corner parent placing the cube one unit along X
    # puts it in the gibson at (6, 7, 9), whatever the cube says; a parent drawn from the center puts it half a gibson off.
    parts_cases = [
        ({**cube, "origin": "corner"}, {**cube, "origin": "corner"}, [(F(6), F(7)), (F(7), F(8)), (F(9), F(10))], "corner parent, corner part"),
        ({**cube, "origin": "corner"}, cube, [(F(6), F(7)), (F(7), F(8)), (F(9), F(10))], "corner parent, part without the field: the same"),
        (cube, {**cube, "origin": "corner"}, [(F(13, 2), F(15, 2)), (F(15, 2), F(17, 2)), (F(19, 2), F(21, 2))], "parent without the field, corner part: the center"),
    ]
    for parent, part, want, why in parts_cases:
        pts = [part_point(validate(parent), G, (120, 0, 0), validate(part), q) for q in positions(validate(part))]
        got = [(min(r[a] for r in pts), max(r[a] for r in pts)) for a in range(3)]
        if got != want:
            print(f"  ORIGIN PART: {why}: spans {got}, expected {want}")
            failures += 1
    print(f"{len(origins)} origin read cases, {len(spans)} placement cases, {len(parts_cases)} part cases and {len(cuts) + 1} cut cases (rule 24 never rejects)")

    # §1.19 and rule 22: groups are read, never a rejection. Every payload
    # here must validate; the Appendix A tetrahedron has 4 vertices, 4 faces
    # and no placements, and its topology check is 4c7b7980, so its counts
    # are [4, 4, 0, "4c7b7980"].
    C = [4, 4, 0, "4c7b7980"]
    if group_counts(APPENDIX_A) != C:
        print(f"  GROUPS: the tetrahedron's counts are {group_counts(APPENDIX_A)}, expected {C}")
        failures += 1
    whole = ["g", [0, -3], [0, -3], []]  # 8 members, the whole object
    groups = [
        (absent, [], "absent: no groups"),
        ([C, ["apex", [3], [], []]], [("apex", [3], [], [])], "one group, one vertex"),
        ([C, ["base", [0, -2], [0], []], ["sides", [], [1, -2], []]],
         [("base", [0, 1, 2], [0], []), ("sides", [], [1, 2, 3], [])], "runs: [0, -2] is 0 to 2"),
        ([C, ["g", [0, 2, -1], [], []]], [("g", [0, 2, 3], [], [])], "an index, then a run from the next one"),
        ([C, ["g", [0, -1, -1], [], []]], [("g", [0, 1, 2], [], [])], "two runs in a row count on: not canonical, read"),
        ([C, ["g", [0, -2, 3], [], []]], [("g", [0, 1, 2, 3], [], [])], "a run, then the next index: not canonical, read"),
        ([C, ["g", [0, 1], [], []]], [("g", [0, 1], [], [])], "consecutive indices written out: not canonical, read"),
        ([C, ["a", [0], [], []], ["a", [1], [], []]], [("a", [0], [], []), ("a", [1], [], [])], "two groups may share a name"),
        ([C, ["", [0], [], []]], [("", [0], [], [])], "a blank name is read; the reader names it"),
        ([C, ["x" * 70, [0], [], []]], [("x" * 64, [0], [], [])], "a name past 64 characters is cut"),
        ([C, ["x" * 63 + "\U0001F332y", [0], [], []]], [("x" * 63 + "\U0001F332", [0], [], [])], "an astral character at 64 is kept whole"),
        ([C, ["\U0001F332 tree", [0], [], []]], [("\U0001F332 tree", [0], [], [])], "an astral name"),
        ([C, ["a\nb", [0], [], []]], [("a b", [0], [], [])], "a C0 control shows as a space"),
        ([C, ["a\x7fb", [0], [], []]], [("a b", [0], [], [])], "U+007F shows as a space"),
        ([C, ["a\x85b", [0], [], []]], [("a b", [0], [], [])], "a C1 control shows as a space"),
        ([C, ["a\u202eb", [0], [], []]], [("ab", [0], [], [])], "a bidirectional override is left out"),
        ([C, ["a\ud800b", [0], [], []]], [("a\ufffdb", [0], [], [])], "a lone surrogate shows as U+FFFD"),
        ([C, ["g", [0, -3], [0, -3], []]], [("g", [0, 1, 2, 3], [0, 1, 2, 3], [])], "the whole object"),
        ([C + ["later"], ["g", [0], [], []]], [("g", [0], [], [])], "a fifth element of the counts is ignored"),
        ([C] + [whole] * 16, [("g", [0, 1, 2, 3], [0, 1, 2, 3], [])] * 16, "sixteen whole-object groups: 128 members, the cap of 16 x 8"),
        ([C] + [whole] * 17 + [["h", [0], [], []]], [("g", [0, 1, 2, 3], [0, 1, 2, 3], [])] * 16, "the seventeenth passes the cap: it and every group after it ignored"),
        ([C], [], "the counts and no group"),
        ([], [], "empty"),
        ([[4, 4, 0], ["g", [0], [], []]], [], "three elements in the counts: no check, no groups"),
        ([[4, 4, 0, "00000000"], ["g", [0], [], []]], [], "a check that does not match: no groups"),
        ([[4, 4, 0, "4C7B7980"], ["g", [0], [], []]], [], "a check in upper case"),
        ([[4, 4, 0, 4], ["g", [0], [], []]], [], "a check that is not a string"),
        ([[4, 5, 0, "4c7b7980"], ["g", [0], [], []]], [], "counts that do not match: no groups at all"),
        ([[5, 4, 0, "4c7b7980"], ["g", [0], [], []]], [], "a vertex count that does not match"),
        ([[4, 4, False, "4c7b7980"], ["g", [0], [], []]], [], "a boolean count"),
        ([[4, 4, 0.0, "4c7b7980"], ["g", [0], [], []]], [], "a count that is a float"),
        ([["g", [0], [], []]], [], "no counts"),
        ([C, ["g", [0, -4], [], []]], [], "a run past the end: that group ignored"),
        ([C, ["g", [0, -1000000000], [], []]], [], "a huge run, ignored before it is expanded"),
        ([C, ["g", [4], [], []]], [], "an index past the end"),
        ([C, ["g", [], [4], []]], [], "a face past the end"),
        ([C, ["g", [], [], [0]]], [], "a placement in an object with none"),
        ([C, ["g", [2, 1], [], []]], [], "not ascending"),
        ([C, ["g", [1, 1], [], []]], [], "a repeat"),
        ([C, ["g", [2, -1, 3], [], []]], [], "a run then the index it already holds"),
        ([C, ["g", [-1], [], []]], [], "a run with nothing before it"),
        ([C, ["g", [], [], []]], [], "a group that holds nothing"),
        ([C, ["g", [0.0], [], []]], [], "a float index"),
        ([C, ["g", [True], [], []]], [], "a boolean index"),
        ([C, ["g", ["0"], [], []]], [], "a string index"),
        ([C, ["g", [0], []]], [], "three elements"),
        ([C, ["g", [0], [], [], []]], [("g", [0], [], [])], "a fifth element is ignored"),
        ([C, ["g", [0], [], [], {"later": 1}]], [("g", [0], [], [])], "a fifth element of another shape is ignored"),
        ([C, [1, [0], [], []]], [], "a name that is not a string"),
        ([C, ["g", 0, [], []]], [], "a list that is not an array"),
        ([C, ["g", None, [], []]], [], "a null list"),
        ([C, {"name": "g", "vertices": [0]}], [], "an object, not an array"),
        ([C, "g", ["h", [1], [], []]], [("h", [1], [], [])], "a malformed entry is ignored, the rest read"),
        ({"g": [0]}, [], "an object"),
        ("g", [], "a string"),
        (None, [], "null"),
    ]
    for given, want, why in groups:
        payload = dict(APPENDIX_A) if given is absent else {**APPENDIX_A, "groups": given}
        got = read_groups(validate(payload))
        if got != want:
            print(f"  GROUPS: {given!r} read {got}, expected {want} ({why})")
            failures += 1
    # The check: a turn of the faces, or one face wound the other way, or the faces reordered, changes it; a move or a recolour does not.
    moved = {**APPENDIX_A, "vertices": [[x + 1, y, z] for x, y, z in APPENDIX_A["vertices"]], "colors": [7, 7, 7, 7]}
    flipped = {**APPENDIX_A, "faces": [[0, 1, 2], [0, 3, 1], [1, 3, 2], [0, 3, 2]]}
    shuffled = {**APPENDIX_A, "faces": [[0, 3, 1], [0, 1, 2], [1, 3, 2], [0, 2, 3]]}
    checks = [(moved, "4c7b7980", "moved and recoloured: kept"), (flipped, "42c0d744", "one face turned over"), (shuffled, "3db93ad5", "two faces swapped")]
    for payload, want, why in checks:
        if group_check(validate(payload)) != want:
            print(f"  GROUPS CHECK: {why}: {group_check(payload)}, expected {want}")
            failures += 1
    if read_groups(validate({**shuffled, "groups": [C, ["apex", [3], [], []]]})) != []:
        print("  GROUPS: faces reordered with the counts kept still read the groups")
        failures += 1
    # Placements: the carried example places one object twice; a group may hold both.
    pc = group_counts(validate(APPENDIX_A_CARRIED))
    if pc != [0, 0, 2, "c12d8905"]:
        print(f"  GROUPS: the carried parent's counts are {pc}")
        failures += 1
    placed = read_groups(validate({**APPENDIX_A_CARRIED, "groups": [pc, ["both", [], [], [0, -1]]]}))
    if placed != [("both", [], [], [0, 1])]:
        print(f"  GROUPS: a group of placements read {placed}")
        failures += 1
    # A version 1 payload reads its groups the same way: indices and the check do not turn with Z.
    v1g = {**APPENDIX_A, "v": 1, "colors": [[1, 0, 0], [0, 1, 0], [0, 0, 1], [1, 1, 1]], "groups": [C, ["apex", [3], [], []]]}
    if read_groups(validate(v1g)) != [("apex", [3], [], [])]:
        print("  GROUPS: a v1 payload reads its groups differently")
        failures += 1
    # Appendix A: the tetrahedron with two groups, as §1.19 writes it.
    grouped = {**APPENDIX_A, "groups": [C, ["base", [0, -2], [0], []], ["apex", [3], [], []]]}
    plain_bytes = len(json.dumps(APPENDIX_A, separators=(",", ":")).encode())
    grouped_bytes = len(json.dumps(validate(grouped), separators=(",", ":")).encode())
    print(f"Appendix A, grouped: validates, {grouped_bytes} bytes compact, {grouped_bytes - plain_bytes} for the groups")
    print(f"{len(groups) + 3} groups read cases and {len(checks) + 2} topology check cases (rule 22 never rejects)")


    # §1.20 and rule 23: portal is read, never a rejection.
    portals = [
        (absent, False), (True, True), (False, False), (1, False),
        ("true", False), (None, False), ([True], False), ({}, False),
    ]
    for given, want in portals:
        payload = dict(APPENDIX_A) if given is absent else {**APPENDIX_A, "portal": given}
        got = drawn_portal(validate(payload))
        if got != want:
            print(f"  PORTAL: {given!r} read {got!r}, expected {want!r}")
            failures += 1
    print(f"{len(portals)} portal read cases (rule 23 never rejects)")

    # §3.6: the hidden item's `portal` tag, read, never a rejection.
    coord = "d3a41f0c9b27e6584c1a0f9e3b72d6c85e1f4a09b3c27d6e8f150a4c9e2b7d61"
    tag_cases = [
        ([["C", "x"], ["portal", coord, "Upper deck"], ["-"]], (coord, "Upper deck"), "a coordinate and a label"),
        ([["portal", coord]], (coord, ""), "no label"),
        ([["portal", coord.upper()]], (coord, ""), "uppercase hex, read lowercase"),
        ([["portal", coord[:63]]], None, "63 hex characters"),
        ([["portal", coord[:63] + "g"]], None, "not hex"),
        ([["portal", 5]], None, "a destination that is not a string"),
        ([["portal"]], None, "no destination"),
        ([["portal", coord, 7]], (coord, ""), "a label that is not a string is no label"),
        ([["portal", coord, "\U0001F300" * 40]], (coord, "\U0001F300" * 32), "a long label, cut to 32 code points"),
        ([["portal", "nope"], ["portal", coord, "later"]], None, "the first tag wins, even malformed"),
        ([["portal", coord, "first"], ["portal", coord[::-1], "second"]], (coord, "first"), "the first of two good tags"),
        ([["C", "x"], ["-"]], None, "no tag"),
    ]
    for tags, want, why in tag_cases:
        got = read_portal_tag(tags)
        if got != want:
            print(f"  PORTAL TAG: {tags!r} read {got!r}, expected {want!r} ({why})")
            failures += 1
    print(f"{len(tag_cases)} portal tag read cases (§3.6 never rejects)")


    if failures:
        raise SystemExit(1)
    print("OK")


if __name__ == "__main__":
    _self_test()
