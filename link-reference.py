#!/usr/bin/env python3
"""Links, cyberspace:<hex> and web+cyberspace:<hex> (CYBERSPACE_V2 section 2.6), as an executable statement (stdlib only).

A link is the scheme `cyberspace` (or `web+cyberspace`, which means the same), a colon, and a body.
The body ends at the first `?` or `#`, and a query or fragment after it is ignored. A body that holds
raw (not percent-encoded) whitespace is invalid. Otherwise the body is read exactly as section 2.5
reads a string, so a link names the prefix region that the same string names
after `www.onosendai.tech/C/`. Every word of the `cyberspace:` namespace that is not a link (the
key-derivation markers and hash domain prefixes the spec and the DECKs define) must contain a
lower-case letter from g to z other than x, and neither `?` nor `#`, so that no word reads as a link.

This file writes and checks link-vectors.json, the conformance test of section 2.6, so that a port in
any language tests itself against the same values without running Python. Each port copies
link-vectors.json unchanged into its fixtures.

Every time it runs, it also checks itself against region-prefix-vectors.json, the conformance test of
section 2.5: each string there must read the same here, alone and as the body of a link in either
scheme, with the same validity, canonical form and prefix region. That ties a link to what a /C/ path
carries.

Neither this file nor the vectors are normative. Where they disagree with the text of
CYBERSPACE_V2.md, the text is right and this file is a bug.

Usage:
  python3 -I link-reference.py           runs the self-check
  python3 -I link-reference.py --write   writes link-vectors.json next to this file
  python3 -I link-reference.py --check   exits 1 unless the file on disk is what --write would write
                                         and every vector holds
"""
import argparse
import json
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
VECTORS = os.path.join(HERE, "link-vectors.json")
PREFIX_VECTORS = os.path.join(HERE, "region-prefix-vectors.json")

AXIS_BITS = 85

# Section 2.6, Reading a link, step 1: the two schemes, matched without regard to ASCII case.
SCHEMES = ("cyberspace", "web+cyberspace")

# Section 2.5, Reading a string, step 2: exactly these code points are trimmed.
WHITESPACE = (
    {0x09, 0x0A, 0x0B, 0x0C, 0x0D, 0x20, 0xA0, 0x1680}
    | set(range(0x2000, 0x200B))
    | {0x2028, 0x2029, 0x202F, 0x205F, 0x3000, 0xFEFF}
)

HEX = re.compile(r"[0-9a-f]{1,64}")
HEXDIGITS = set(b"0123456789abcdefABCDEF")

# Section 2.6, The cyberspace: namespace: every word that is not a link, with where it is defined.
WORDS = [
    ("cyberspace:region", "key-derivation marker", "CYBERSPACE_V2.md section 7.6; DECK-0003 3.4, DECK-0004 3.7.2, DECK-0006 1, DECK-0008 8.3"),
    ("cyberspace:blueprint", "key-derivation marker", "DECK-0010 5.1"),
    ("cyberspace:door", "hash domain prefix", "DECK-0004 3.7.2"),
    ("cyberspace:lock", "hash domain prefix", "DECK-0004 3.8.1"),
    ("cyberspace:item-listing:", "hash domain prefix", "DECK-0004 4.3"),
]


def ascii_lower(s):
    """Lower-case ASCII letters only (section 2.5, step 5): nothing else changes."""
    return "".join(chr(ord(c) + 32) if "A" <= c <= "Z" else c for c in s)


def percent_decode_once(s):
    """Section 2.5, step 1. None when a `%` lacks two hex digits or the bytes are not UTF-8."""
    out = bytearray()
    raw = s.encode("utf-8", "surrogatepass")
    i = 0
    while i < len(raw):
        b = raw[i]
        if b == 0x25:  # %
            if i + 2 < len(raw) and raw[i + 1] in HEXDIGITS and raw[i + 2] in HEXDIGITS:
                out.append(int(raw[i + 1:i + 3], 16))
                i += 3
                continue
            return None
        out.append(b)
        i += 1
    try:
        return out.decode("utf-8", "strict")
    except UnicodeDecodeError:
        return None


def read_string(s):
    """Section 2.5, Reading a string: the canonical form, or None when the string is invalid."""
    t = percent_decode_once(s)
    if t is None:
        return None
    a, b = 0, len(t)
    while a < b and ord(t[a]) in WHITESPACE:
        a += 1
    while b > a and ord(t[b - 1]) in WHITESPACE:
        b -= 1
    t = t[a:b]
    t = t.rstrip("/")
    if t[:2] in ("0x", "0X"):
        t = t[2:]
    t = ascii_lower(t)
    return t if HEX.fullmatch(t) else None


def split_link(s):
    """Section 2.6, steps 1 and 2: (scheme, body), or None when the string starts with neither scheme."""
    for scheme in SCHEMES:
        n = len(scheme) + 1
        if ascii_lower(s[:n]) == scheme + ":":
            rest = s[n:]
            cut = min([i for i in (rest.find("?"), rest.find("#")) if i >= 0], default=len(rest))
            return scheme, rest[:cut]
    return None


def read_link(s):
    """Section 2.6: (scheme, body, canonical hex or None), or None when the string is not a link at all."""
    parts = split_link(s)
    if parts is None:
        return None
    scheme, body = parts
    if any(ord(c) in WHITESPACE for c in body):
        return scheme, body, None  # step 3: raw whitespace, even right after the colon
    return scheme, body, read_string(body)


def coord_to_xyz(coord):
    """Section 2.3."""
    plane = coord & 1
    x = y = z = 0
    for i in range(AXIS_BITS):
        z |= ((coord >> (1 + i * 3)) & 1) << i
        y |= ((coord >> (2 + i * 3)) & 1) << i
        x |= ((coord >> (3 + i * 3)) & 1) << i
    return x, y, z, plane


def prefix_region(hex_str):
    """Section 2.5: the box a canonical string names, per axis, and its plane (None for either)."""
    lo = coord_to_xyz(int(hex_str.ljust(64, "0"), 16))
    hi = coord_to_xyz(int(hex_str.ljust(64, "f"), 16))
    region = {"plane": lo[3] if len(hex_str) == 64 else None}
    for i, axis in enumerate("xyz"):
        size = hi[i] - lo[i] + 1
        height = size.bit_length() - 1
        assert 1 << height == size
        region[axis] = {"min": str(lo[i]), "max": str(hi[i]), "height": height, "size": str(size)}
    return region


def word_meets_rule(word):
    """Section 2.6: after the colon, a lower-case letter from g to z other than x, and neither ? nor #."""
    body = word.split(":", 1)[1]
    return "?" not in body and "#" not in body and any("g" <= c <= "z" and c != "x" for c in body)


FULL_0 = "a1b2c3d4e5f60718293a4b5c6d7e8f90a1b2c3d4e5f60718293a4b5c6d7e8f9e"
FULL_1 = FULL_0[:-1] + "f"
OWNER = "0fe6b3deeb67e952f852e8c1df15"
CUBE_21 = "a1b2c3d4e5f60718293a4"

# (name, input, note)
CASES = [
    # Valid, written as a writer writes them (section 2.6, Writing a link).
    ("owner-example", "cyberspace:" + OWNER, "The example of section 2.6: the prefix region www.onosendai.tech/C/" + OWNER + " names."),
    ("web-owner-example", "web+cyberspace:" + OWNER, "web+cyberspace: means exactly what cyberspace: means."),
    ("shortest-0", "cyberspace:0", "One character, the shortest body: the low corner box of the whole space, in both planes."),
    ("shortest-f", "cyberspace:f", "One character: the high corner box."),
    ("cube-21", "cyberspace:" + CUBE_21, "21 characters, a multiple of 3: the box is a cube, height 57 on every axis."),
    ("longest-prefix-63", "cyberspace:" + FULL_1[:63], "63 characters, the longest prefix: height 1 on every axis, still no plane."),
    ("full-plane-0", "cyberspace:" + FULL_0, "64 characters: one coordinate, one Gibson, in dataspace (lowest bit 0)."),
    ("full-plane-1", "cyberspace:" + FULL_1, "64 characters: one coordinate, one Gibson, in ideaspace (lowest bit 1)."),
    ("web-full-plane-1", "web+cyberspace:" + FULL_1, "The same coordinate in the web+ scheme."),
    ("full-all-zero", "cyberspace:" + "0" * 64, "The lowest coordinate, in dataspace."),
    # Valid, accepted as section 2.5 accepts them in a /C/ path; a writer never writes these.
    ("upper-case-body", "cyberspace:ABC", "Upper case is read as lower case, as in a /C/ path. A writer writes cyberspace:abc."),
    ("upper-case-full-body", "cyberspace:" + FULL_1.upper(), "A full coordinate in upper case is the same coordinate, plane included."),
    ("upper-case-scheme", "CYBERSPACE:abc", "The scheme is matched without regard to case (RFC 3986 section 3.1)."),
    ("mixed-case-scheme", "Cyberspace:abc", "The scheme is matched without regard to case."),
    ("upper-case-web-scheme", "WEB+CYBERSPACE:abc", "The web+ scheme is matched without regard to case too."),
    ("mixed-case-web-scheme-and-body", "Web+Cyberspace:AbC", "Both the scheme and the body in mixed case."),
    ("0x-prefix", "cyberspace:0xabc", "One leading 0x is dropped, as in a /C/ path."),
    ("0X-prefix", "cyberspace:0XABC", "One leading 0X is dropped, and the rest is lower-cased."),
    ("trailing-slash", "cyberspace:abc/", "Trailing slashes are dropped."),
    ("trailing-slashes", "cyberspace:abc///", "Every trailing slash is dropped."),
    ("percent-encoded", "cyberspace:%61%62%63", "The body is percent-decoded once: %61%62%63 is abc."),
    ("web-percent-encoded", "web+cyberspace:%61%62%63", "The same in the web+ scheme."),
    ("encoded-spaces", "cyberspace:%20abc%20", "Encoded whitespace around the body is trimmed after the decoding."),
    # Valid, with a query or a fragment, which a reader ignores (section 2.6, Anything else).
    ("query-ignored", "cyberspace:abc?mode=tv", "The body ends at ?. The query is ignored and the link names abc."),
    ("empty-query-ignored", "cyberspace:abc?", "An empty query is ignored."),
    ("fragment-ignored", "cyberspace:abc#here", "The body ends at #. The fragment is ignored."),
    ("query-and-fragment-ignored", "cyberspace:abc?a=1#b", "The body ends at the first ? or #."),
    ("full-with-query", "cyberspace:" + FULL_1 + "?plane=0", "A query never changes what the body names: this is still the coordinate in ideaspace."),
    ("web-query-ignored", "web+cyberspace:abc?mode=tv", "The same in the web+ scheme."),
    ("trailing-slash-before-query", "cyberspace:abc/?mode=tv", "The body is abc/, whose trailing slash is dropped."),
    # Invalid links: the scheme matches, the body names nothing.
    ("invalid-empty", "cyberspace:", "An empty body."),
    ("invalid-web-empty", "web+cyberspace:", "An empty body in the web+ scheme."),
    ("invalid-query-only", "cyberspace:?abc", "The body ends at the ?, so it is empty."),
    ("invalid-fragment-only", "cyberspace:#abc", "The body ends at the #, so it is empty."),
    ("invalid-65-chars", "cyberspace:" + FULL_1 + "0", "65 characters: longer than a coordinate."),
    ("invalid-web-65-chars", "web+cyberspace:" + FULL_1 + "0", "65 characters in the web+ scheme."),
    ("invalid-not-hex", "cyberspace:xyz", "Not hex."),
    ("invalid-g", "cyberspace:abg", "g is not a hex digit."),
    ("invalid-0x-only", "cyberspace:0x", "Nothing is left after the 0x."),
    ("invalid-double-0x", "cyberspace:0x0xabc", "Only one 0x is dropped."),
    ("invalid-sign", "cyberspace:+abc", "A sign is not hex."),
    ("invalid-inner-space", "cyberspace:ab cd", "Raw whitespace inside the body."),
    ("invalid-raw-space-after-colon", "cyberspace: abc", "Raw whitespace right after the colon makes the link invalid, though %20abc is valid."),
    ("invalid-web-raw-space-after-colon", "web+cyberspace: abc", "The same in the web+ scheme."),
    ("invalid-raw-tab-after-colon", "cyberspace:\tabc", "A raw tab is raw whitespace too."),
    ("invalid-raw-nbsp-after-colon", "cyberspace:\u00a0abc", "A raw no-break space (U+00A0) is raw whitespace too."),
    ("invalid-raw-trailing-space", "cyberspace:abc ", "Raw whitespace at the end of the body."),
    ("invalid-title-faded", "Cyberspace: Faded", "Prose, not a link: without the raw whitespace rule this would read as the hex faded."),
    ("invalid-leading-slash", "cyberspace:/abc", "A body that starts with / is invalid."),
    ("invalid-authority-form", "cyberspace://abc", "There is no authority form: the body //abc starts with /."),
    ("invalid-double-colon", "cyberspace::abc", "The body :abc is not hex."),
    ("invalid-double-encoded", "cyberspace:%2561bc", "The body is decoded once: %2561bc becomes %61bc, which is not hex."),
    ("invalid-encoded-query", "cyberspace:abc%3Fmode=tv", "An encoded ? does not end the body; after the decoding it is part of it, and not hex."),
    ("invalid-bad-escape", "cyberspace:%zzabc", "A % not followed by two hex digits."),
    ("invalid-fullwidth", "cyberspace:%EF%BD%81bc", "A full-width a is not hex."),
    ("invalid-mcp-resource", "cyberspace://agents.md", "cyberspace-mcp's resource name, which is not a link: its body starts with /."),
    # Words of the namespace (section 2.6, The cyberspace: namespace): never links.
    ("word-region", "cyberspace:region", "A key-derivation marker, not a link."),
    ("word-blueprint", "cyberspace:blueprint", "A key-derivation marker, not a link."),
    ("word-door", "cyberspace:door", "A hash domain prefix, not a link."),
    ("word-lock", "cyberspace:lock", "A hash domain prefix, not a link."),
    ("word-item-listing", "cyberspace:item-listing:", "A hash domain prefix, not a link."),
    ("word-region-upper-case", "CYBERSPACE:REGION", "Lower-casing the body gives region, which is not hex."),
    ("word-region-web", "web+cyberspace:region", "A marker in the web+ scheme is not a link either."),
    # Not links at all: the string starts with neither scheme.
    ("not-a-link-bare-hex", "abc", "No scheme. As a link this is nothing, though it is a valid section 2.5 string."),
    ("not-a-link-no-colon", "cyberspace", "The scheme needs its colon."),
    ("not-a-link-web-no-colon", "web+cyberspace", "The scheme needs its colon."),
    ("not-a-link-web-dash", "web-cyberspace:abc", "Only web+ is the web scheme's prefix."),
    ("not-a-link-misspelled", "cyberspac:abc", "A misspelled scheme."),
    ("not-a-link-leading-space", " cyberspace:abc", "A link starts with its scheme: a string that starts with whitespace is not a link."),
    ("not-a-link-https", "https://www.onosendai.tech/C/abc", "The https fallback names the same prefix region, but it is a /C/ address read by section 2.5, not a link of section 2.6."),
]


def vector(name, text, note):
    v = {"name": name, "input": text, "note": note}
    got = read_link(text)
    if got is None:
        v.update({"link": False, "valid": False})
        return v
    scheme, body, hex_str = got
    v.update({"link": True, "scheme": scheme, "body": body})
    if hex_str is None:
        v["valid"] = False
        return v
    v.update({
        "valid": True,
        "hex": hex_str,
        "kind": "full" if len(hex_str) == 64 else "prefix",
        "canonical": "cyberspace:" + hex_str,
        "region": prefix_region(hex_str),
    })
    return v


def build():
    return {
        "description": "Cyberspace links, cyberspace:<hex> and web+cyberspace:<hex> (CYBERSPACE_V2.md section 2.6, owner ruling 2026-12-10), and the words of the cyberspace: namespace that are not links. Written by link-reference.py, which checks every string of region-prefix-vectors.json as the body of a link in both schemes. This file is not normative: CYBERSPACE_V2.md section 2.6 defines a link and names this file its conformance test; where a value here disagrees with that text, the text is right and the file is a bug.",
        "format": [
            "input: a string as written. Reading it: when it starts with \"cyberspace:\" or \"web+cyberspace:\", matched without regard to ASCII case, it is a link (link: true, scheme: the scheme in lower case, without its colon); otherwise it is not a link (link: false, valid: false, and nothing else is given).",
            "body: everything after the scheme's colon, up to the first \"?\" or \"#\", or to the end. What follows the body is a query or a fragment, and a reader ignores it. A body that holds raw whitespace (any code point that section 2.5 step 2 trims, written as itself rather than percent-encoded), anywhere in it, right after the colon included, is invalid.",
            "valid: false for a body with raw whitespace; otherwise whether the body is valid when read as CYBERSPACE_V2.md section 2.5 reads a string (percent-decode once, trim whitespace, drop every trailing \"/\", drop one leading \"0x\" or \"0X\", lower-case ASCII letters; the result must be 1 to 64 hex characters). That is the reading of the text after \"/C/\" in www.onosendai.tech/C/<hex>, and region-prefix-vectors.json is its conformance test.",
            "For a valid link: hex is the body's canonical form; kind is \"prefix\" for 1 to 63 characters and \"full\" for 64; canonical is the link as a writer writes it, \"cyberspace:\" and hex; region is the box hex names, as in region-prefix-vectors.json: per axis min and max (inclusive, decimal), height and size = 2^height = max - min + 1, and plane 0 or 1 for a full coordinate or null for either plane.",
            "words: every word of the cyberspace: namespace that is not a link (section 2.6), with what it is and where it is defined. Each is also a vector, named word-..., and is not a valid link. meets_rule says that the word contains, after the colon, a lower-case letter from g to z other than x, and neither \"?\" nor \"#\".",
        ],
        "provenance": {
            "generator": "link-reference.py (this repository)",
            "cross_check": "region-prefix-vectors.json: every input read alone, as cyberspace:<input> and as web+cyberspace:<input>, agrees with its entry",
        },
        "words": [
            {"word": w, "what": what, "defined_in": where, "meets_rule": word_meets_rule(w)}
            for w, what, where in WORDS
        ],
        "vectors": [vector(*c) for c in CASES],
    }


def render(data):
    return json.dumps(data, indent=1) + "\n"


def self_check(data):
    problems = []

    def check(ok, what):
        if not ok:
            problems.append(what)

    # The words of the namespace: each meets the rule, and none reads as a valid link.
    for w, _, _ in WORDS:
        check(word_meets_rule(w), "word breaks the namespace rule: " + w)
        got = read_link(w)
        check(got is not None and got[2] is None, "word reads as a valid link: " + w)
        check(read_link("web+" + w)[2] is None, "word reads as a valid web+ link: " + w)
    names = {v["name"] for v in data["vectors"]}
    check(len(names) == len(data["vectors"]), "duplicate vector names")
    for w, _, _ in WORDS:
        check(any(v["input"] == w and v["link"] and not v["valid"] for v in data["vectors"]), "word has no vector: " + w)

    # A valid link's canonical form reads back to itself, and is the scheme followed by nothing but hex.
    for v in data["vectors"]:
        if v["valid"]:
            again = read_link(v["canonical"])
            check(again is not None and again[2] == v["hex"], "canonical form does not read back: " + v["name"])
            check(HEX.fullmatch(v["canonical"][len("cyberspace:"):]) is not None, "canonical body is not bare hex: " + v["name"])
            check(read_link("web+" + v["canonical"])[2] == v["hex"], "web+ form differs: " + v["name"])

    # region-prefix-vectors.json: each string, alone and as a link body in both schemes, reads the same.
    with open(PREFIX_VECTORS, encoding="utf-8") as f:
        prefix = json.load(f)
    for pv in prefix["vectors"]:
        alone = read_string(pv["input"])
        check((alone is not None) == pv["valid"], "section 2.5 validity differs: " + pv["name"])
        if pv["valid"]:
            check(alone == pv["hex"], "section 2.5 canonical form differs: " + pv["name"])
            region = prefix_region(alone)
            check(region["plane"] == pv["region"]["plane"], "plane differs: " + pv["name"])
            for axis in "xyz":
                check(region[axis] == pv["region"][axis], "box differs on " + axis + ": " + pv["name"])
        for scheme in SCHEMES:
            got = read_link(scheme + ":" + pv["input"])
            check(got is not None and got[2] == (pv["hex"] if pv["valid"] else None), "link body differs from /C/: " + scheme + " " + pv["name"])
    return problems, len(prefix["vectors"])


def main():
    ap = argparse.ArgumentParser(description="Links (CYBERSPACE_V2 section 2.6): reference and vectors.")
    ap.add_argument("--write", action="store_true", help="write link-vectors.json")
    ap.add_argument("--check", action="store_true", help="exit 1 unless link-vectors.json is what --write would write")
    args = ap.parse_args()

    data = build()
    problems, n_prefix = self_check(data)
    for p in problems:
        print("FAIL", p)
    if problems:
        return 1
    valid = sum(1 for v in data["vectors"] if v["valid"])
    print(f"ok: {len(data['vectors'])} vectors ({valid} valid, {len(data['vectors']) - valid} not), "
          f"{len(data['words'])} namespace words, {n_prefix} section 2.5 strings agree alone and as link bodies")

    text = render(data)
    if args.write:
        with open(VECTORS, "w", encoding="utf-8") as f:
            f.write(text)
        print("wrote", os.path.basename(VECTORS))
    if args.check:
        try:
            with open(VECTORS, encoding="utf-8") as f:
                on_disk = f.read()
        except FileNotFoundError:
            print("FAIL link-vectors.json is missing")
            return 1
        if on_disk != text:
            print("FAIL link-vectors.json is not what --write would write")
            return 1
        print("link-vectors.json matches")
    return 0


if __name__ == "__main__":
    sys.exit(main())
