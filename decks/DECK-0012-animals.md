# DECK-0012: Animals

DECK: 0012
Title: Animals
Status: Draft
Mandatory: no
Created: 2026-12-17
Last updated: 2026-12-17
Requires: DECK-0008 (Seeds: SEEDO, the clock, weather, terroir, the turtle, caps and their price, the seed event, tending); DECK-0011 §5.4 and §5.5 (the living clock and the smoothstep glide); `CYBERSPACE_V2.md` §7.2 (region keys), §7.6 (bags and items), §7.7 (contents) and §8 (movement actions, as reaction triggers); DECK-0003 §1.14 (facing a path); DECK-0004 §3 (chests); the THERMO rulings G1 to G9 of 2026-12-11, whose catalog is not yet specified; NIP-13, NIP-70

---

## Abstract

An **animal** is a planting of a SEEDO DNA that has a body and a walk. The DNA is **one** text with **two strings**: the body string, which the body turtle draws exactly as DECK-0008 draws a bloom, and the walk string, which a **walking turtle** reads as a path over time. The finished walk string is the animal's **routine**, and walking it once from home and back is its **round**.

Animals **mature.** Each generation, one per 144 blocks, rewrites both strings, so a young animal's round changes every day and grows. At its generation cap the animal is an **adult**: its strings stop changing and its round repeats forever. Each animal's round is its own, because the walk string's dice mix the block weather with the animal's own planting id: two animals of one DNA share a character and walk different rounds.

An animal is computed at any moment directly: grow its strings to its generation (bounded by its caps and cached), find where it is in its round, done. No time is replayed, so an animal costs the same on day 1 and day 1,000.

An animal is planted like a seed: an item hidden in a bag, encrypted to its location, never published on its own. It walks only inside the region of the bag that holds it. Each planting pays its DNA's price plus one bit for the walk. Tending is shown and changes nothing, and animals are not mixed, for now (§11).

**THERMO** gives animals reactions: flee, follow and freeze, picked from a closed catalog and written as lines of the DNA with SEEDO expressions for their numbers. A reaction interrupts the round for a bounded time when a trigger fires, such as a hop landing nearby, and then the animal returns to its round, which stays the source of truth.

**Defined here:**

| Thing | Value |
|---|---|
| An animal DNA | a SEEDO DNA (`kind 3350`) with a `walk` line, and optionally `react` lines (§3) |
| An animal | a planting of an animal DNA, `kind 3353`: an item in a bag or a chest, like a seed, never published on its own (§4) |
| Its price | its DNA's price plus one bit, paid once per planting (§3.4) |
| Its range | the region of the bag that holds it: its round and its reactions never leave it (§6.4) |
| Its clock | the living clock of DECK-0011: median time past, six hours behind the wall clock (§5.1) |
| Its generation | one per 144 blocks from its planted height, up to the DNA's generation cap (§5.2) |
| Its routine | the walk string at its generation, rewritten with the weather and its own instance word (§5.3) |
| Its round | the legs the walking turtle walks for the routine, ending with a leg home (§6) |
| Its position | home plus the point of its round at the current moment, plus a reaction's overlay (§7, §8) |
| Adulthood | the generation cap: the round is fixed from then on (§9) |

---

## The owner's rulings this DECK writes down

The round and the page sections named below are those of the living cyberspace design page of 2026-12-14. G4 is one of the THERMO rulings of 2026-12-11.

1. **Taxonomy (2026-12-14, round 3).** Animals are SEEDO plus THERMO: bytes placed in the world by a person. They are intention, not geology: the person who wrote and planted them decides them, and every client that looks runs them.
2. **The name (2026-12-14).** "Since a seed is called a seed, maybe we should call a creature an animal, then the metaphor isn't lost."
3. **SEEDO as well as THERMO (2026-12-14),** "more dynamic behaviors": one DNA with two turtles, the body turtle and the walking turtle.
4. **Animals mature (2026-12-14):** "a very interesting mechanic that I think we should definitely have." The routine grows each generation, reaches a fixed loop at adulthood, is unique to each animal, and is computable at any time with no replay.
5. **THERMO reactions are bounded** interrupts of the round (the design page, "How an animal works", step 4).
6. **THERMO's shape (G4, 2026-12-11):** named components with arguments from one closed catalog, a revision number, unknown revisions refused, and SEEDO's integer expressions for computed numbers.
7. **Every placed object lives in a bag (2026-12-16).** Every object placed in cyberspace is encrypted to its location, as a bag entry, with no standalone object kind unless there is a really good reason. An animal is a bag entry (§4).
8. **Caps (2026-12-17):** priced, not counted, and confined to the bag's region (§3.4, §6.4).
9. **Maturing (2026-12-17):** changes only what the DNA writes (§9).
10. **Tending (2026-12-17):** shown only, for now. What it does will be decided later, as one rule for seeds and animals (§11.1).
11. **Mixing (2026-12-17):** no breeding for animals at first. It is added after seed mixing has been played with (§3.5, §11.2).

---

## Terms

- **DNA, gene, generation, weather word, terroir, caps, scale, planted height, clock:** as in DECK-0008.
- **Body string:** the string grown from the DNA's `axiom` line. Drawn by the body turtle as a bloom (DECK-0008 §5).
- **Walk string:** the string grown from the DNA's `walk` line, by the same rules (§3).
- **Two turtles:** the body turtle of DECK-0008 §5.2, and the walking turtle of §6, which draws nothing and moves the whole animal.
- **Instance word:** a 32-bit word from the animal's own event id, which makes its routine its own (§5.3).
- **Routine:** the walk string at the animal's current generation.
- **Leg:** one straight piece of the round: a start, an end, both in ticks, and a duration in milliseconds.
- **Round:** the legs of the routine, ending with the leg home. Its **length** is the sum of its legs' durations.
- **Home:** the animal's planted coordinate, `C`. The round starts and ends there.
- **Adult:** an animal whose generation has reached its DNA's generation cap.
- **Reaction:** a THERMO catalog component that interrupts the round for a bounded time when its trigger fires (§8).
- **Living clock:** sprite time, the wall clock minus six hours, with glides and generations timed by median time past (DECK-0011 §5.4).
- **Range region:** the aligned region the bag that holds the animal is sealed to (`CYBERSPACE_V2.md` §7.6), in the animal's plane. For an animal inside a chest, the bag that holds the chest.

---

## 1. Purpose and place in the taxonomy (non-normative)

The living cyberspace design page of 2026-12-14 has a taxonomy of five kinds of life. **Sprites** are geology: terrain and block time, no author. **Seeds** are DNA planted at a place, growing a still bloom. **Animals** are seeds that move: a body that grows like a bloom and a walk that grows with it, written and planted by a person. **Agents** act for a user on the user's machine; **Oni** are independent AIs with their own keys.

Animals sit on the intention side of the line "geology, not authors", exactly where seeds sit. A person writes a DNA and plants it; every client that opens the bag grows the same animal from the same public facts, and nobody runs a server for it. That is what the design page calls a native program run by observation: it reads only its own bytes, the terrain of its home and Bitcoin headers, its work is bounded by its caps, and it cannot sign or publish.

What animals add to seeds is **behaviour**, which DECK-0008 §10 deliberately left out ("SEEDO owns form, never behavior"). This DECK keeps that division of the documents: SEEDO still only grows strings; the walking turtle and the reactions belong to this DECK, which reads the strings SEEDO grows. DECK-0008 §10 points here.

---

## 2. Overview (non-normative)

A writer adds two kinds of line to a DNA:

```
dna     moth
species moth
mutate  3
gene size  60  50  in 20..120
gene hue   14! 12  in 0..23
gene loop  4   6!  in 2..9
gene pace  700 500 in 200..2000      # milliseconds per model unit walked

angle 25
axiom O(2) [ +(60) L(3) ] [ -(60) L(3) ]          # the body: a bead with two wings
walk  M(0)                                        # the routine starts as one symbol
M(k) if k < loop -> F(6 + n0 % 4) +(W / 2) O(3) M(k+1)  # each day the round grows by one bend
react flee hop 6 3 20                             # a hop within 6 units: flee 3 units for 20 s
```

The body grows like any bloom. The walk string starts as `M(0)` and gains one leg a day until `k` reaches `loop`; after that `M` has no rule that applies, and when the generation cap is reached the round is fixed. Because `W` is drawn from the weather mixed with this moth's own id, the bends of its round are its own.

---

## 3. The DNA (normative)

### 3.1 The `walk` line

`walk <symbols>` declares the walk string's axiom. Its symbols are written exactly as the axiom's (DECK-0008 §3.6), and they are evaluated in the same environment, with `w`, `W` and `g` all `0`. A DNA has at most one `walk` line. A DNA without a `walk` line is not an animal DNA: it is a seed DNA, and a reader that finds an animal planting of it draws it as a still bloom at home.

### 3.2 One rule set for both strings

The DNA's rules rewrite both strings. A writer who wants the body and the walk to grow apart uses different letters in each; a writer who wants them to grow together, such as a body whose legs lengthen as its stride does, shares letters. Genes, `let` lines and the terroir are the same for both strings.

### 3.3 Why no new SEEDO revision

DECK-0008 §3.2 lets a later text add a keyword without a new revision when a reader that ignores it still grows the identical bloom, and §3.10 lists such a keyword among the changes that need no revision. `walk` and `react` are such keywords: neither changes the body string, the bloom, its payload or its hash. A seed reader that does not know them reads them as unknown lines and grows the same bloom. So an animal DNA is also a valid seed DNA, and a seed DNA becomes an animal DNA by adding one line. Neither line may hold `->` (DECK-0008 §3.2), and a reader that knows them ignores a malformed one, as §3.2 requires of a keyword added without a revision.

The species rule of DECK-0008 §3.9 is unchanged: unknown lines do not count toward species, so the walk axiom's own letters do not either. Every letter that a rule rewrites or writes already counts.

### 3.4 Caps and price

A DNA's three caps (DECK-0008 §7) bound each string separately: the walk string has the same symbol cap as the body string, and the same generation cap. The walking turtle emits no vertices. Fixed limits for the round and for reactions are in §6.4 and §8.3.

**Priced, not counted (arkinox, 2026-12-17).** An animal planting pays its DNA's price (DECK-0008 §7) **plus one bit**, because the walk doubles the growing work: its `nonce` target is at least the DNA's price plus 1. There is no count rule. Every reader grows the animals it finds, nearest first, and MAY defer the rest under a budget, as DECK-0008 §12 allows for blooms.

### 3.5 No mixing for animals, for now

Animals are not bred (arkinox, 2026-12-17). An animal planting MUST name a written DNA (DECK-0008 §8.1, `content` not empty). A reader draws an animal planting whose DNA is a mixed DNA as a still bloom at home, as it draws a planting of a seed DNA (§3.1), and never walks it. DECK-0008 §6 is unchanged: two animal DNAs can still be mixed as seeds, and the child, planted as a seed, grows a bloom. Mixing for animals will be added after seed mixing has been played with (§11.2).

---

## 4. The animal planting: `kind 3353` (normative)

An animal is an item carried in a bag's list of entries (`CYBERSPACE_V2.md` §7.6) or a chest's (DECK-0004 §3), exactly as a seed is (DECK-0008 §8.2), with `kind 3353` in place of `3351`. A bag MAY carry it in a sealed entry. It MUST NOT be published on its own: its `C` tag is the place the bag protects, and the bag's seal is what hides it. This is the owner's rule for every placed object (ruling 7): people who arrive find it, and people who scour relays do not, because they do not know where it is.

Every tag of the seed table applies with the same meaning: `dna`, `planted`, `scale`, `C`, `title`, `turn`, `up`, `spin`, `nonce`, `["-"]`, and `d` for an animal that has been moved. `turn`, `up` and `spin` say how the body stands at home; while it walks, the body faces its travel (§7.3). The clamp of DECK-0008 §4.2 gives the effective planted height `P`. Moving an animal replants it, as moving a seed does: new work, a new id, a new day 0 and a new round.

**Reading an animal.** A reader applies DECK-0008 §8.2's rules for reading a seed, with one change: before it resolves the DNA, it skips an animal whose committed target is below 17 (the base price plus the walk's bit). Once it has the DNA, it skips an animal whose committed target is below the DNA's price plus 1 (§3.4).

**Contents.** A bag that publishes its contents (`CYBERSPACE_V2.md` §7.7) counts animals under the kind `animal`: `["contents", "animal", "<count>"]`, written after `blueprint`. An animal counts as `animal` wherever it stands in the bag: inline, in a sealed entry, or inside a chest that the bag holds. It is never also counted as `seed`. Publishing contents is the hider's choice, as for every kind.

**The kind (non-normative).** `3353` sits beside `3350` to `3352`. On 2026-12-17 it was free: no NIP or registry entry names it, the specification, its DECKs, ONOSENDAI, cyberspace-mcp and sno-core do not use it, and `relay.damus.io`, `nos.lol`, `relay.primal.net` and `relay.onosendai.tech` returned no event of that kind.

**Why a kind of its own (non-normative).** A seed and an animal of one DNA are different things to a reader: one stands, the other walks and reacts. A separate kind lets a seed-only reader skip animals cleanly, lets a bag count them apart, and lets the planter choose: the same DNA planted as `3351` is a still bloom.

---

## 5. Growth (normative)

### 5.1 The living clock

Animals keep the time resident sprites keep, so that the two move by one clock. (Travelling sprites average it over 13 blocks, DECK-0011 §5.8; animals do not.) A reader at wall time `t`, in milliseconds, uses sprite time `s = t - 21,600,000` (DECK-0011 §5.4). The **knot** of a height `h` is `1000 × MTP(h)`, its median time past in milliseconds. A reader reads no header above its clock height, the tip minus 6 (DECK-0008 §4.1).

### 5.2 Generation and age

An animal's **generation** at sprite time `s` is the largest `g` from 0 to its generation cap `G` such that the knot of `P + g × 144` is at most `s`; before the knot of `P` the animal has not hatched and stands at home as its axioms. Its **age** for the body, in blocks, is `k - P`, where `k` is the highest height whose knot is at most `s`.

The body grows by DECK-0008 §4 and §5 with that age in place of `c - P`. A seed's clock and an animal's differ by the living clock's lag, and this keeps an animal's body and its round changing at the same moment.

### 5.3 The routine and its dice

Generation `j` rewrites the body string by DECK-0008 §4.6, with the weather of its driving block. It rewrites the walk string by the same steps, with one change: every roll also reads the animal's **instance word**.

- The instance word `iw` is the weather word (DECK-0008 §4.3) of the animal event's id, written as 64 lowercase hex characters.
- For the walk string, `W = lowbias32(word XOR iw XOR 0x5bd1e995) mod 100`, and `w` for the symbol at index `i` is `lowbias32(word XOR iw XOR ((i + 1) × 0x9E3779B1 mod 2^32)) mod 100`, where `word` is the weather word of generation `j`'s driving block.

The body string keeps DECK-0008's rolls unchanged, so an animal's body is the bloom its DNA would grow as a seed at the same place, and only its round is its own. The **routine** at generation `g` is the walk string after generation `g`'s rewrite. Strings change once a generation, so a reader grows each one once and caches it, as DECK-0008 §12 recommends for blooms.

---

## 6. The walking turtle and the round (normative)

### 6.1 The walking turtle

The walking turtle starts at `(0, 0, 0)` in ticks (DECK-0008 §5.1: 120 ticks to a model unit, one model unit `2^u` gibsons at scale `u`), with the body turtle's starting heading, left and up vectors and the same fixed-point arithmetic. It reads the routine from first symbol to last:

| Symbol | Walking turtle |
|---|---|
| `F`, `f` | Walk forward: one leg of length `len = fdiv(min(100, max(0, a)) × STEP × SIZE, 100)` ticks (default `a = 10`), the body turtle's step at full growth. Its end is clamped with `clampR`, then to the range region (§6.4). Its duration is `fdiv(len × pace, 120)` milliseconds |
| `+`, `-`, `&`, `^`, `/`, `\`, `\|`, `T` | Turn exactly as the body turtle does (DECK-0008 §5.2). A turn takes no time; the body's facing is smoothed when it is drawn (§7.3) |
| `[` | Push position and orientation, as the body turtle does |
| `]` | Walk back to the pushed position, in one leg at the same pace, then restore the pushed orientation. An empty stack does nothing |
| `O` | Rest in place for `min(100, max(0, a)) × 250` milliseconds (default `a = 2`, half a second) |
| `!`, `'`, `L` and every other letter | Nothing |

`SIZE` is the body's (DECK-0008 §5.2), so a larger animal strides further. `pace` is the expressed value of the gene named `pace`, clamped to `50..20,000`, in milliseconds per model unit walked; a DNA without that gene has `pace` 1,000.

### 6.2 The round

The round is the legs and rests in the order the turtle made them, followed by **the leg home**: one leg from where the turtle ends to `(0, 0, 0)`, at the same pace. A round therefore always ends where it starts, at home, so one round joins the next without a jump. A round of length 0, a routine with no walk in it, stands at home.

### 6.3 Where the round is at a moment

For an animal at generation `g` with round length `D > 0`, the round's **origin** is `o = knot(P + g × 144) + H` for `g ≥ 1`, and `knot(P)` for `g = 0`, where `H = 20,000` milliseconds is the length of the change-over (§7.2). At sprite time `s ≥ o`:

```
phase = (s - o) mod D
```

The reader finds the leg whose span of the round holds `phase`, by a binary search over the legs' running total, and takes the point `start + fdiv((end - start) × e, 65536)` on each axis, where `e` is the smoothstep of DECK-0011 §5.5 on `f = floor((phase - leg start) × 65536 / leg duration)`. A rest is a leg whose start and end are the same.

### 6.4 Fixed limits

| Limit | Value | Breaking it |
|---|---|---|
| a round's length, the leg home included | `ROUND_MAX` = 1,800,000 ms (30 minutes of sprite time), provisional | the legs after it are dropped, and the leg home leaves from where the turtle stood when the limit was reached |
| how far the walk reaches | 64 model units from home on each axis (`clampR`, DECK-0008 §3.8) | clamped |
| where the walk reaches | the range region (arkinox, 2026-12-17), below | clamped |
| legs in a round | at most the symbol cap, plus one | cannot be exceeded |

**Confined to the bag's region.** Let the range region have base `b` and height `r`, and let the animal stand at `C = c` at scale `u`. On each axis `a`, in ticks from home, the walk is bounded by `lo[a] = -fdiv((c[a] - b[a]) × 120, 2^u)` and `hi[a] = fdiv((b[a] + 2^r - 1 - c[a]) × 120, 2^u)`. The walking turtle clamps every leg's end to `[lo[a], hi[a]]` on each axis, after `clampR`, so no point of the round leaves the region, and the leg home, which ends at `(0, 0, 0)`, never does either. Everyone who can open the bag sees the whole walk, and no animal wanders into ground whose readers cannot open its bag.

---

## 7. Position at any moment, in one step (normative)

### 7.1 The computation

Given an animal and a wall time `t`:

1. `s = t - 21,600,000`. Find `g` (§5.2).
2. Grow the walk string to generation `g` and the body string to the same generation, or take them from the cache (§5.3). Cost: at most `g × symbols` symbol steps per string, once, bounded by the caps; never by the animal's age once it is adult.
3. If `g ≥ 1` and `s` is before the round's origin, the animal is changing over (§7.2). Otherwise find the point of its round at `s` (§6.3).
4. Add the reaction overlay, if one is active (§8).
5. The animal stands at `C` plus that point, in model units of `2^u` gibsons.

No step reads an earlier position of the animal or any event after its planting except the reaction triggers of step 4, which never move the round. So the cost of a position is the same on day 1 and day 1,000.

### 7.2 The change-over between generations

At the knot of `P + g × 144`, a young animal's routine changes. Its new round starts at home, but at that moment it may be anywhere on the old round. For the change-over `H = 20` seconds after the knot, it walks straight home from the point the old round had reached at the knot, which is the old round's point at that one sprite time (§6.3 with generation `g - 1`), eased by the smoothstep. Because `H` is a fixed length and not a walk at its pace, the old round's origin is known in closed form and nothing is folded across generations. An adult never changes over again.

### 7.3 What is look

The body faces its travel, turning smoothly over half a second at each turn, as DECK-0003 §1.14 faces an object along a path. Its body grows between generations by DECK-0008 §4.7. A reader MAY smooth a jump caused by a header it learned late. None of these move the round.

---

## 8. Reactions (THERMO, bounded) (normative for the bounds; the components are proposed)

### 8.1 Declaring a reaction

A DNA declares a reaction with a line `react <component> <trigger> <arguments>`. `<component>` and `<trigger>` are names from the THERMO catalog. Each argument is a SEEDO expression (DECK-0008 §3.4) evaluated in the animal's environment at its current generation, so a DNA can make a reaction depend on its genes, its soil and its age, `g`. A reader ignores a `react` line whose component or trigger it does not know, or whose catalog revision it does not know, as an unknown line; an animal never fails to walk because of a reaction.

**Proposed components** (to be added to the THERMO catalog in DECK-0002 when THERMO is specified):

| Component | Arguments | What it does |
|---|---|---|
| `flee` | radius, distance, duration (seconds) | moves away from the trigger's place by up to `distance` model units, then back |
| `follow` | radius, distance, duration (seconds) | moves toward the trigger's place by up to `distance` model units, then back |
| `freeze` | radius, duration (seconds) | stops where it is, then catches up with its round |

**Proposed trigger:** `hop`, a movement action (`CYBERSPACE_V2.md` §8, any action with a `C`) whose `C` lies within `radius` model units, on every axis, of where the animal was drawn at that action's `created_at`.

### 8.2 The overlay

A reaction never changes the round. It adds an **overlay** to the round's point, in wall time `t` from the trigger's time `t0 = 1000 × created_at`, with `x = (t - t0) / (1000 × duration)`:

- `bump(x)` rises by the smoothstep from 0 to 1 over the first quarter, holds at 1, and falls by the smoothstep back to 0 over the last quarter. It is 0 outside `0 ≤ x < 1`.
- `flee`: the overlay is the unit vector from the trigger's place to the animal, times `distance`, times `bump(x)`.
- `follow`: the same toward the trigger's place, never further than the place itself.
- `freeze`: the overlay is the round's point at `t0` minus its point at `t`, times `bump(x)`: the animal holds still, then eases back into its round where the round has got to.

Because the overlay is 0 at both ends, the animal leaves its round and rejoins it without a jump.

### 8.3 Bounds

| Bound | Value | Why |
|---|---|---|
| duration | at most `REACT_MAX` = 30 seconds; longer values are clamped | an interrupt, never a new routine |
| distance and radius | at most 16 model units; and the animal's point plus the overlay is clamped to the walk's reach and to the range region (§6.4) | stays near home and inside the bag's region |
| reactions at once | one: the one whose trigger is latest, among triggers no more than `REACT_MAX` old | the overlay is one closed form, never a sum of history |
| after a reaction | none starts within `REACT_GAP` = 60 seconds of the last one's trigger | a crowd cannot pin an animal |
| reactions per DNA | at most 8 `react` lines; the first that matches a trigger is the one that fires | bounded matching |
| what a reaction reads | one movement action: its `C` and its `created_at` | no game state, no referee |

### 8.4 Who sees a reaction

A reaction depends on which movement actions a reader has fetched, so two readers with different relays may see an animal react differently, for at most `REACT_MAX`. That is why the round, and never a reaction, is the animal's agreed position: a sighting of an animal, a codex entry or any verdict reads the round alone. Readers that hold the same events draw the same reaction.

---

## 9. Maturing (normative)

What is fixed here:

- **Youth.** From hatching to its generation cap, an animal's routine is rewritten once a generation. It changes over to the new round through home (§7.2).
- **Adulthood.** At its generation cap, `G` of the DNA's caps (32 by default, about a month), both strings stop changing. Its round is then fixed and repeats forever, from the origin of its last generation.
- **Expressions see age.** `g` is visible to every expression, as in DECK-0008, so a DNA can already make its stride, its rests and its reactions' arguments change with age.

Nothing else changes by rule (arkinox, 2026-12-17): maturing changes only what the DNA writes. A DNA that wants its young small, slow or timid, or its reactions held back until adulthood, writes that itself, since every expression sees `g`.

---

## 10. Conflicts with "geology, not authors" (non-normative)

The line: the protocol can have geology but no authors; content from a privileged key, events a server runs and quests someone hosts break the fundamentals; game mechanics belong to opt-in layers.

1. **Animals are authored by design.** That is not a conflict, because they are placed intention, as seeds and shards are: anyone can plant, nobody is privileged, and nothing is added to the base protocol's validity rules. The conflict would come only if the spec itself shipped **built-in animal species**, frozen DNA that every client grows in every place. That is an author inside the protocol. The page's open question 8 ("built in, player-planted, or both") should be answered "player-planted only" for animals; built-in life is sprites, which are geology.
2. **THERMO was ruled for games, which may have a referee.** G5 and G8 let a game server under the game's npub judge clocks and rankings. An animal must never need one: a reaction component that only a referee can evaluate would be an event a server runs. §8.3 limits reactions to what one movement action says, which every client can read.
3. **Reactions read other people's events.** They do not author anything, but they make an animal's look depend on relays, which geology never does. §8.4 keeps them out of every agreed fact. If the owner wants animals fully geology-like in behaviour, reactions would go, and animals would only walk their rounds.
4. **DECK-0008 §10 says "SEEDO owns form, never behavior".** Animals keep that true of the language, but the sentence needs a pointer: the Animals DECK reads the strings SEEDO grows and adds behaviour to them.
5. **Visibility.** An animal lives in a bag and is seen by those who can open it, like any item (`CYBERSPACE_V2.md` §7.6). Because its walk is confined to the bag's region (§6.4), everyone who shares the ground it walks on can open the bag that holds it.
6. **Tending and sunlight.** Any rule by which work changes an animal would make it depend on which tends a reader has fetched, the same partial-view problem DECK-0008 §13 question 8 names for seeds. Tending is shown only for now (§11.1), so the problem does not arise yet; whatever rule is chosen later must say how it behaves under partial views.

---

## 11. Tending and mixing (normative)

### 11.1 Tending is shown only

An animal is tended as a seed is: by a tend, `kind 3352`, rooted on the bag that holds it, whose sealed payload's `seed` is the animal's lineage id (DECK-0008 §8.3, §9). Sunlight is counted as DECK-0008 §9 counts it. A reader MUST NOT let tends change an animal's body, generation, round or reactions, and MAY show the sunlight it has received (arkinox, 2026-12-17). What sunlight does will be decided later, as one rule for seeds and animals (DECK-0008 §13, question 8).

### 11.2 Mixing

Animals are not mixed at first (§3.5). Breeding will be added after seed mixing has been played with. The options weighed in drafting are kept in §13, question 6, for that revision.

---

## 12. Choices made in drafting (non-normative)

The rulings leave these open. Each was decided by Claude while drafting, as recommended, and is the owner's to change.

| # | Choice | Options | Recommendation |
|---|---|---|---|
| 1 | Two strings in one DNA | a second axiom (`walk`) sharing the rule set; or a separate rule section for the walk; or one string read by both turtles | **a `walk` axiom sharing the rules**: one DNA, one genome, the body and stride can grow together |
| 2 | How the DNA carries it | new keywords `walk` and `react` added to SEEDO without a revision (DECK-0008 §3.2, §3.10); or SEEDO revision 2 | **keywords without a revision**: an animal DNA is still a valid seed DNA, and mixing carries the lines |
| 3 | The planting | its own kind (`3353`); or reuse `3351` with a tag | **its own kind**, `3353`, checked free on 2026-12-17 (§4) |
| 4 | Whose dice are unique | the walk string's rolls mix in the animal's id; the body keeps a seed's rolls | **as written**: same DNA, same place gives the same body and a different round |
| 5 | The clock | the sprites' living clock (median time past, six hours behind); or DECK-0008's clock height | **the living clock**, so body, round and sprites change together |
| 6 | Changing generations | a fixed 20-second walk home, then the new round from home | **as written**: closed form, no fold across generations |
| 7 | Walking turtle symbols | `F`/`f` walk, turns take no time, `]` walks back, `O` rests | **as written** |
| 8 | Pace | a gene named `pace`, in milliseconds per model unit, default 1,000 | **as written**; no new standard gene, so no mix changes |
| 9 | Round length | at most 30 minutes of sprite time | **as written, provisional** |
| 10 | Reactions | `react` lines in the DNA, three components, one hop trigger, one at a time, a 60-second gap, kept out of every agreed fact | **as written**; the components go into the THERMO catalog when it is written |
| 11 | DECK placement | a new Animals DECK, with one sentence added to DECK-0008 §10 | **as written**: this DECK, and DECK-0008 §10 points here |

---

## 13. Open questions (non-normative)

1. **THERMO is ruled but not written.** The catalog, its revision line (`thermo <n>`) and its expression names do not exist yet. Animals need only the three components of §8 and one trigger; they could be the catalog's first entries.
2. **Sighting an animal.** A codex entry for an animal ("you saw one") could be proved like a sprite sighting, from a chain action within sight of the round's point at the action's time, by readers who can open the bag. Not defined here.
3. **Reference implementation and vectors.** Owed before this DECK leaves Draft: an extension of `decks/seeds-reference.mjs` with the walk string, the instance word, the walking turtle and the round, and vectors for a young and an adult animal at several times.
4. **Animals and walkers.** Should a walking body stop a walker (DECK-0003 §1.12)? Today a bloom's payload carries no `constrain`, so walkers pass through.
5. **Self-seeding and herds.** Seeds' self-seeding is open (DECK-0008 §13 question 6). Animals dropping young would be the same question with legs.
6. **Mixing animals, later.** Ruled out for now (§3.5) and to be added after seed mixing has been played with. The options weighed in drafting: (A) mix the DNAs as seeds do, DECK-0008 §6 unchanged, the child taking the mother's `walk` and `react` lines, any planting of it starting young; (B) mix two planted adults, both within sight of each other at the mix's block, the child inheriting something of each one's round, which needs presence and a commit naming plantings rather than DNAs. The draft recommended A, with B as a possible game layer.
7. **What sunlight does.** One rule for seeds and animals, to be decided later (§11.1). The options weighed for animals: it speeds maturing, or it keeps an animal awake. Both make two readers with different tends disagree about the animal.
