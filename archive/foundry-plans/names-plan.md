**BUILT in v0.0.780. The text below is the plan as it stood before it was built, so its "nothing built" is out of date.**

# The name after the amount: "1 Boon (Support)", "+1 Speed (Field)" (plan only, nothing built)

Written 2026-12-14 on `pack-armor-passives`, at v0.0.778 (commit 74fc2b0a; the working tree was clean when this was read). Lucas decided: "Yes, adopt it". This file plans the wording change alone. Paths in the Foundry sections are under `foundry/twod12/`.

## 0. The short answer

- **One form.** A name goes in parentheses after the amount it limits: `1 Boon (Support)`, `2 Banes (Field)`, `+1 AD (Field)`, `−1 Speed (Pressure)`. Unnamed stays bare. Prose about the kind keeps the plain noun ("Field Banes add up to 2").
- **The book: 42 amounts to rewrite** (34 in `rules-src`, 8 in the card files), 4 more by hand (the bonus examples of Stacking), 2 exceptions, 9 doubtful places (section 1.2). One script, one reviewed diff.
- **Foundry: 9 generators and 12 literal strings** (section 1.4). No data key changes: `named: "field"`, `bb: "field"`, `@Boon[1|bb:support]` stay.
- **Two parsers must learn the new form in the same commit as the cards:** `module/gen.mjs:113` (the book's "1 Pressure Bane on its next roll" becomes a Boon button) and `module/cardview.mjs:30` (`cleanLabel`). If the cards change first, the buttons stop being made.
- **So the split is:** commit 1, the book's chapters (`rules-src` only, can go now); the version (the next free one after the Stacking build, v0.0.780 if it takes v0.0.779) carries the card files, the module, `content.mjs`, the words table and the tests.
- **9 frozen outputs move** (47 old forms, 23 of them in `t501-frozen.json`) plus `foundry/mockups/fx-redesign/words-table.md`, which t506 reads.

## 1. Audit

Method: `grep -rnE "[0-9]+ (Support|Field|Pressure) (Boons?|Banes?)"`, then every other mention of the three names, read line by line. The first count (about 150 in 46 files) is mostly not live: section 1.5.

### 1.1 The book's chapters (`book/rules-src/`): amounts to rewrite

| File | Amounts | Lines |
|---|---|---|
| `01-roll.md` | 6 | 58 (the two quoted forms), 66 ("3 Field Banes and 1 Field Boon"), 75 ("A 1 Support Boon and 2 Field Boons") |
| `03-movement.md` | 13 | 299, 319, 327 (the bold "1 Field Boon"), 331, 369, 370, 374, 478 (two), 486, 487, 491, 537 |
| `08-conditions.md` | 3 | 95, 96 (two): Prone |
| `09-glossary.md` | 9 | 47 Cover, 97 Flanking, 136 Long, 153 Obscured (two), 166 Prone (three), 175 Ranged Combat While Engaged |
| `15-gear.md` | 1 | 143 Long |
| `README.md` | 1 | 61 (the convention's own example, "1 Pressure Bane") |
| `02-turns.md` | 4, by hand | 282 (three "+1 Support bonus" forms), 287 ("+2 Support from two allies' different cards") |

Total: 33 by the script, 4 by hand. `INDEX.md` is generated: never edited.

### 1.2 The book's chapters: kept, and doubtful

**Kept (the kind as a noun), 16 places:** `01-roll.md` 58 (the bold names), 62-64 (the table), 68 (two: "are not Field Banes", "with Field Banes"), 154 ("Cover gives it Field Boons"), 323; `02-turns.md` 280; `03-movement.md` 375 ("Its Field Banes count with your other Field Banes", "your other Field Banes still apply"); `09-glossary.md` 93, 149, 164, 231, 244; `README.md` 61 ("a Field, Pressure or Support Boon or Bane"). Not names at all: "Field Harness" (`12-paladin.md` 15, `15-gear.md` 259, 305).

**Doubtful, 9 places (Q1 to Q3 ask):**

| Where | Today | Recommended |
|---|---|---|
| `08-conditions.md` 87, `09-glossary.md` 163 | "take that many Pressure Banes" | Rewrite: "take that many Banes (Pressure)". It is an amount, only not a digit. |
| `03-movement.md` 327 | "the limit of 2 Field Boons" | Keep: it names the limit, it gives nothing. The script's one exception in the chapters. |
| `03-movement.md` 371, 375 | "no Field Banes from the Cover", "High cover gives no Field Banes" | Keep: "none of that kind". |
| `15-gear.md` 289 | "creatures flanking you gain no Field Boon from it" | Keep. |
| `cards/stage0/archer.json` 802, 807 | "take no Field Bane for a target Engaged with one of your allies" | Keep. |
| `cards/stage0/archer.json` 40 | automationNote: "the Field Boon in the roll dialog" | Keep. |

### 1.3 The card files (`book/cards/`)

The build reads `book/cards/*.json` and `stage0/*.json` (`cards.py load_book`); `set-aside/*.json` is read for the checks and the tests' fixtures. `structure.json` is written by the build: never edited.

| File | Amounts | Lines |
|---|---|---|
| `bestiary.json` | 5 | 58, 59 (Dirty Trick's "1 Pressure Bane on its next roll"), 67 (its automationNote), 432 (Rally the Tribe), 449 (its automationNote) |
| `stage0/archer.json` | 1 | 14 (Shifting Aim: "gain 1 Field Boon if...") |
| `set-aside/gear.json` | 1 | 175 ("takes 1 Pressure Bane (EoT)") |
| `structure.json` | 0 edited | 4 lines follow by the build |

Total: 7 by the script. **An identifier, never changed:** `bestiary.json` 436, `{{fx:Rally the Tribe (1 Support Boon)}}`: an Effect's name, hashed into its id (`tools/ids.mjs`). The script skips any line with `{{fx:`.

A note on "(EoT)": `1 Bane (Pressure) (EoT)` has two parentheses in a row (Q6).

### 1.4 Foundry

**Generators (change the function, not the strings):**

| # | Where | Writes today | Becomes |
|---|---|---|---|
| G1 | `module/fxrules.mjs:510` `bbWord(n, name, w)`; called at 521, 522, 686, 687, 701, 702 | "1 Pressure Bane" in every rule sentence and hover card | "1 Bane (Pressure)" |
| G2 | `module/fxrules.mjs:1170-1173` (the `stats` rule's sentence) | "+1 Support bonus to every Defense", "1 Field penalty to Speed" | "+1 bonus to every Defense (Support)" (Q4) |
| G3 | `module/effects.mjs:120-121` `applyBoonEffect` (the Effect's name) | "1 Pressure Bane on the next Roll" | "1 Bane (Pressure) on the next Roll" |
| G4 | `module/inline.mjs:434-435` (the `@Boon` chip's default label) | the same words | the same change |
| G5 | `module/inline.mjs:1462-1463` `saveRowMods` (the Save card's why) | "Prone (1 Field Bane)" | "Prone: 1 Bane (Field)" (Q5) |
| G6 | `module/inline.mjs:1471` (Cover on a Save) | "Low cover (1 Field Boon)" | "Low cover: 1 Boon (Field)" (Q5) |
| G7 | `module/rolldlg.mjs:181` `bbNotes` | "Field Banes 3, limit 2" | "3 Banes (Field), 2 count" (Q7) |
| G8 | `module/gen.mjs:113-114` (a parser: the book's card text to a Boon button) | reads "1 Pressure Bane on its next roll", labels the button "1 Pressure Bane" | reads "1 Bane (Pressure) on its next roll" (and the old order, for the set-aside fixtures), labels it "1 Bane (Pressure)" |
| G9 | `module/cardview.mjs:30` `cleanLabel` (a parser: strips "(1 Field Bane)" from a chip's name) | the old form only | both forms, or nothing to strip once Q5 is built |

G1 to G4 should share one helper. `module/calc.mjs` already holds `BB_NAMES` and `bbKey`: add `bbAmount(n, key, word)` there ("2 Banes (Field)") and call it from all four. `effects.mjs:157` `BBW` and `fxrules.mjs:1561` `NAME_W` are copies of `BB_NAMES`; fold them in only if the Stacking build has left those lines alone.

**Literal strings (12):** `module/actions.mjs` 926, 977, 991 (the names "Obscured by X (1 Field Boon)", "Target is Obscured (1 Field Bane)", "Obscured (1 Field Boon)"), 940, 1017 ("Engaged with X (1 Field Bane)"), 934, 999 (predicate: "is Long: 1 Field Bane against adjacent creatures"); `module/flanking.mjs:144` (predicate: "1 Field Boon (more flankers add nothing)"); `tools/content.mjs:60` (Prone's description, three amounts) and `:134` (Pressed's: "that many Pressure Banes (with your other Pressure Banes, at most 2)", Q1).

**Already in the new form (no change):** `effects.mjs:158` `bbText` (" (Field)" after a predicate), `fxrules.mjs:1580` ("limit of 2 (Support)"), the chat breakdown ("−1 Low cover (Field)", `chatcards.mjs:116`, `:175`), the roll window's chip tag.

**Kept (the kind as a noun):** `rolldlg.mjs:594` ("Field Banes count 2 at most"), `actions.mjs:969` ("gives no Field Banes"), `fxlines.mjs:96` (the builder's line "a Support bonus"), `config.mjs:203` `bbNames` and `fxsheet.mjs:44` (the selects).

**Never changed (keys and data):** `named`, `bb`, `boonsAndBanes.named`, `bb:pressure` inside `@Boon[...]`, `syn:` ids, the slugs, every `rules[]` in `content.mjs` and `config.mjs`.

**Comments (about 20 lines, in `roundrules.mjs`, `senses.mjs`, `flanking.mjs`, `inline.mjs`, `chatcards.mjs`, `rolldlg.mjs`):** update only the ones on a line being edited anyway.

**Nothing to do:** `templates/` (no hit), `lang/en.json` (no hit), `packs/_source/` (ignored by git, rebuilt by `build-packs.mjs` from the above: 4 files follow).

### 1.5 Not live: left as they are

- **Records and history (never rewritten):** `book/rules-backlog.md`, `foundry/foundry-backlog.md`, the changelog in `docs/reference.md`, `book/decided.md`, `core-rework.md`, `magic-design.md`, `talents-design.md`, `reactions-design.md`, `book/cards/*-redesign.md`, `*-pricing.md`, `book/research/`, `book/audit-*/`, the playtest logs, `book/cards/review-2026-11-27/`, the desks (`book/cards/*desk/`), `foundry/mockups/` (but see t506 below), `foundry/deprecated/`, `archive/`.
- **The ruler (`book/ruler/`):** comments and a check's label only ("the Field limit"); it parses no named amount from card text. No change.
- **One mockup file is a live test fixture:** `foundry/mockups/fx-redesign/words-table.md` (t506 compares every shipped rule's sentence with it). Lines 31 to 34 and 74 carry the old form and must move with G1.

## 2. The changes

### 2.1 The book line (exact wording)

- **`01-roll.md`, Named Boons and Banes, line 58.** Replace the sentence "The rule or Action that gives them writes the name ("1 Field Bane", "1 Support Boon"); a Boon or Bane written without a name has none." with: "The rule or Action that gives them writes the name in parentheses after the amount it limits: 1 Bane (Field), 1 Boon (Support). A Boon or Bane written without a name has none."
- **`02-turns.md`, Stacking, line 280.** After "A bonus to a value can have a name, as Boons and Banes do: Field, Pressure or Support." add: "The name is written in parentheses after the amount it limits: +1 Speed (Field), −1 Armor Defense (Pressure)."
- **Line 282, rewritten by hand:** "For example, Jacob has +1 to every Defense (Support) and +1 Armor Defense (Field): his Armor Defense rises by 2. Another card's +1 to every Defense (Support) raises it to 3; a third changes nothing."
- **Line 287:** "+2 Support from two allies' different cards" becomes "+2 AD (Support) from two allies' different cards".
- **`01-roll.md` 75:** "A 1 Support Boon and 2 Field Boons from allies" becomes "1 Boon (Support) and 2 Boons (Field) from allies" (the script leaves "A 1 Boon (Support)": fix the article by hand).

### 2.2 The glossary (`09-glossary.md`)

- **Named Boons and Banes (line 149):** add "A name is written in parentheses after the amount it limits: 1 Boon (Support), +1 Speed (Field)."
- **Stacking (line 231):** after "named bonuses (Field, Pressure, Support) add up to +2 per name" add ", written +1 Speed (Field)".
- Field, Pressure, Support (93, 164, 244): no change.

### 2.3 The convention (`rules-src/README.md` 61)

Its example becomes "1 Bane (Pressure)", and one sentence is added: "The name goes in parentheses after the amount it limits (1 Boon (Support), +1 AD (Field)); prose about the kind keeps the plain noun (Field Banes add up to 2)."

### 2.4 The script (a scratch file, not committed)

```python
import re, sys
R1 = re.compile(r'\b(\d+) (Field|Pressure|Support) (Boon|Bane)(s?)\b')   # 1 Field Bane -> 1 Bane (Field)
R2 = re.compile(r'\bthat many (\*\*)?(Field|Pressure|Support) (Boons|Banes)(\*\*)?')   # only if Q1 is yes
SKIP = [r'\{\{fx:', r'the limit of 2 Field Boons']                        # the reviewed exceptions
for f in sys.argv[1:]:
    out = []
    for line in open(f, encoding='utf8'):
        if not any(re.search(s, line) for s in SKIP):
            line = R1.sub(r'\1 \3\4 (\2)', line)
            line = R2.sub(lambda m: f"that many {m[1] or ''}{m[3]}{m[4] or ''} ({m[2]})", line)
        out.append(line)
    open(f, 'w', encoding='utf8').write(''.join(out))
```

- **Run 1 (the book commit):** `01-roll.md 03-movement.md 08-conditions.md 09-glossary.md 15-gear.md README.md`. Expected: 33 replacements by R1 (a dry run of R1 on today's files counts 34 hits, one of them the exception on line 327), 2 by R2.
- **Run 2 (the version):** `book/cards/bestiary.json book/cards/stage0/archer.json book/cards/set-aside/gear.json`. Expected: 7 replacements, line 436 untouched.
- **A skipped line is skipped whole:** `03-movement.md` 327 also holds the bold "1 Field Boon", so fix that one by hand.
- **After each run:** read the whole `git diff` (it is short), then `grep -rnE "(Field|Pressure|Support) (Boons?|Banes?|bonus|penalty)"` over the same files: what is left must be exactly the kept list of 1.2.

### 2.5 Foundry

Build G1 to G9 and the 12 strings of 1.4, then `tools/tests/t287.mjs` line 11 (its three input strings in the new form, and one in the old form to show the parser still reads it), `t217.mjs` 77 and 143 (`cleanLabel`'s inputs), `t505.mjs` 59 (its regex), `t172.mjs` 45 (its `includes`), `t296.mjs` 33, and `words-table.md` lines 31 to 34 and 74.

## 3. What could break

- **The Boon buttons (G8).** `gen.mjs:113` is the only thing that turns Dirty Trick's and Rally the Tribe's text into a button. Cards in the new form with the old regex give plain words and no button; t287 and t263 show it. This is why the cards wait for the version.
- **Nested parentheses.** "Engaged with Ally (Goblin, 1 Bane (Field))" breaks three strippers: `cardview.mjs:28-30` (`cleanLabel`), `chatcards.mjs:116` and `defense.mjs:45` (both cut a trailing `\([^)]*\)`). Q5's answer (no amount inside a source's name) avoids it; if Lucas prefers the amount in the name, all three regexes need the nested form.
- **t501 is a freeze with named exceptions.** Its `MEANT` table (`t501.mjs:152`) must gain one entry ("the name after the amount, v0.0.NNN") or the 23 frozen sentences are refrozen with `--freeze`; anything else fails the test. Read lines 140 to 200 first.
- **t506 and the words table.** The table is "the freeze of the words" Lucas approved on 2026-12-12; changing 5 of its rows is his decision of today applied to it. Say so in the report.
- **The Stacking build's files.** `fxrules.mjs`, `effects.mjs`, `defense.mjs`, `speedmods.mjs`, `config.mjs` are being edited: every line number in 1.4 for those files must be found again by `grep` (`bbWord`, `Support bonus`, `BBW`, `NAME_W`) after it lands. Its new breakdown lines may add named amounts of their own: grep its diff for the three names.
- **Old worlds.** An Effect already on an actor keeps its old name ("1 Pressure Bane on the next Roll") and old chat cards keep their text. No migration (old worlds don't matter); say it in the changelog entry.
- **The book between the two commits.** After commit 1 the chapters use the new form and 4 cards (Dirty Trick, Rally the Tribe, Shifting Aim, one set-aside Technique) still print the old one until the version lands. Q8 offers the other order.
- **Colors in the book.** The builder colors "Boon" and "Bane"; check in the build's output that "(Field)" after it is not colored and that `**1 Bane (Field)**` still closes its bold.

## 4. Tests

**Frozen outputs that move (old forms counted per file):**

| File | Count | What |
|---|---|---|
| `tools/tests/t501-frozen.json` | 23 | rule sentences and hover cards (G1); chips' predicates |
| `expected/t217.txt` | 7 | the test's own labels (3 lines), `cleanLabel`'s result, two `bbNotes` lines (G7) |
| `expected/t287.txt` | 5 | the Boon buttons' labels (G8); line 5 ("a Support Boon on the roll") stays words |
| `expected/t87.txt` | 3 | Prone's description (`content.mjs:60`) |
| `expected/t96.txt` | 3 | Flanking's predicate |
| `expected/t263.txt` | 2 | Dirty Trick's two buttons |
| `expected/t420.txt` | 2 | "Field Banes count 2 at most": kept, so it does not move unless Q7 changes it |
| `expected/t224.txt` | 1 | line 12, "+1 Support bonus to every Defense." (G2) |
| `expected/t505.txt` | 1 | "Prone (1 Field Bane)" (G5) |

Others will follow without holding the old form today (t506's own output, any test that prints a rule's sentence, t260 if `structure.json` is compared): run the whole suite and read every CHANGED before `--update tNN`, one by one.

**One new test (the next free number: 532 today, check after the Stacking build):** `bbAmount` gives "1 Boon", "2 Banes (Field)"; a `stats` rule's sentence in the new form; `gen.mjs` makes the same `@Boon[...]` from the new form and from the old; `cleanLabel` on both forms; no shipped rule sentence, condition description or card text matches `\d+ (Field|Pressure|Support) (Boon|Bane)` (the guard against the old form coming back).

## 5. Steps, in order

**Commit 1, the book (can run now: no test reads these lines, but check with the full suite).**
1. Run 1 of the script; the hand edits of 2.1 (lines 58, 75, 280, 282, 287 and the bold on 327); the glossary rows of 2.2; the README of 2.3; Q1's two lines if yes.
2. `cd book && python3 build_rules.py`: `unresolved refs: 0`, no new warning. Then the grep of 2.4.
3. `cd foundry/twod12 && node tools/tests/run.mjs`: all pass, nothing CHANGED (t124, t177, t185 and others read `rules-src`).
4. `book/rules-backlog.md`: a new section at the top, "NAMES AFTER THE AMOUNT (Lucas, 2026-12-14: "Yes, adopt it")", with "- [x] the book's chapters" and "- [ ] the cards and Foundry". Commit: "Book: a name goes after the amount it limits (1 Boon (Support), +1 Speed (Field))".

**The version, after the Stacking build lands (v0.0.780, or the next free one).**
5. Find 1.4's lines again by grep. Add `bbAmount` to `calc.mjs`; build G1 to G7; G8 and G9; the 12 strings.
6. Run 2 of the script on the three card files; `cd book && python3 build_rules.py` (it rewrites `structure.json`); `node tools/gen-basic.mjs` if t177 says the Basic Actions are stale.
7. `words-table.md` (5 rows); the test files of 2.5; t501's `MEANT` entry or its refreeze; the new test.
8. `node tools/tests/run.mjs`; accept each meant change with `--update tNN`; lint (`npx eslint@8 --no-eslintrc -c tools/eslint.json --ext .mjs module`).
9. Bump `system.json`; the changelog entry at the top of `## Changelog` in `docs/reference.md` (one paragraph, at most 800 characters, saying old Effects and chat cards keep the old words); `foundry/to-test.md` (below); `node tools/build-checklist.mjs`.
10. Tick "the cards and Foundry" in `book/rules-backlog.md` with the version; a line in `foundry/foundry-backlog.md` if any Q is left open; HANDOFF.md if its state lines mention the form. Commit, push, check the release run started.

**The checks for `to-test.md` (three):**
- **names-roll-window.** Do: with **Sylwen (level 1)**, Evade a square, then shoot the **Orc Warrior** standing behind another creature. Expect: the roll window lists Shifting Aim and Low cover, each tagged Field; the chat card's breakdown reads "+1 Shifting Aim (Field)", "−1 Low cover (Field)"; no "1 Field Boon" anywhere.
- **names-effect-words.** Do: knock the **Orc Warrior** Prone and hover the Prone icon; open the Prone Effect's sheet. Expect: "1 Bane (Field)" and "1 Boon (Field)" in the hover card, the description and the rule sentences.
- **names-boon-button.** Do: with a **Goblin Sneak** (or the NPC that holds Dirty Trick today; check the compendium), hit **Durgan (level 1)** with Dirty Trick at Tier 2. Expect: the card shows a button "1 Bane (Pressure)"; clicking it gives Durgan an Effect named "1 Bane (Pressure) on the next Roll", spent by his next roll.

## 6. Questions for Lucas (one batch)

- **Q1. An amount that is not a digit.** Pressed: "Your [Strike] Actions take that many Pressure Banes" or "take that many Banes (Pressure)"? **Recommended: the second** (it is an amount; one form everywhere). Two lines in the book, one in Foundry.
- **Q2. "No" and limits.** "High cover gives no Field Banes", "creatures flanking you gain no Field Boon", "the limit of 2 Field Boons". **Recommended: keep the noun** in all 6 places: they name the kind, they give nothing.
- **Q3. Plurals inside a sentence.** "3 Banes (Field) and 1 Boon (Field) are 2 Banes and 1 Boon, so 1 Bane" (Chapter 1's example). It reads heavier than "3 Field Banes and 1 Field Boon". **Recommended: the new form anyway**, so the rule has no exception; the alternative is to allow the noun form in examples only.
- **Q4. A rule's sentence for a named bonus in Foundry.** Today "+1 Support bonus to every Defense". Options: (a) "+1 bonus to every Defense (Support)"; (b) "+1 to every Defense (Support)". **Recommended: (a)**: Foundry tells a bonus from an increase (`countsAs`), and the word "bonus" is the only sign of it.
- **Q5. A source's name with its amount.** Today a chip's source is named "Target is Obscured (1 Field Bane)" and the code strips the parentheses for the chip. The new form nests: "Target is Obscured (1 Bane (Field))". **Recommended: names carry no amount** ("Target is Obscured", tag Field), and where both are shown, a colon: "Prone: 1 Bane (Field)".
- **Q6. Two parentheses in a row.** "takes 1 Bane (Pressure) (EoT)" (one set-aside Technique today; more cards later). Options: as is, or "1 Bane (Pressure, EoT)". **Recommended: as is**: the name limits the amount, the duration is its own note.
- **Q7. The roll window's short notes.** "Field Banes 3, limit 2" becomes "3 Banes (Field), 2 count"? And the chip's reason "Field Banes count 2 at most" stays (the kind)? **Recommended: yes to both.**
- **Q8. A mixed line.** "1 Boon (Field), 1 Bane (Pressure)" in a list; in a sentence "1 Boon (Field) and 1 Bane (Pressure)". **Recommended: as written**, no shorter form in chips: a chip shows the number and the tag "Field" as today.
- **Q9. The order of the two commits.** The chapters now and the cards with the version (4 cards print the old form in between), or everything together after the Stacking build? **Recommended: the chapters now**; the cards can't move before the parser does.

## Assumptions I made

- The card files go with the Foundry version, not the book commit, because `gen.mjs` reads their words (section 3). The task said "rules-src + cards" for the book part: this is the one place the plan departs from it.
- `{{fx:Rally the Tribe (1 Support Boon)}}` is an identifier and stays; its Effect is no longer shipped (`content.mjs:545`).
- The design records, the backlogs, the changelog, the mockups (except `words-table.md`) and the ruler's comments are history: not rewritten. The corrections apply going forward.
- `fxlines.mjs:96` ("a Support bonus", a line of the rule builder) and the selects are the kind, not an amount: kept.
- "+1 to every Defense (Support)" is the book's wording for a bonus to all Defenses; "+1 AD (Field)" in examples that already abbreviate, "Armor Defense" where the sentence spells it.
- The version number assumes the Stacking build takes v0.0.779; take the next free one.
- Line numbers are from commit 74fc2b0a; the Stacking build will move those in its seven files.
