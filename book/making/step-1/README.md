# Step 1: the current rules for making cards, gathered (2027-01-01)

Lucas asked for a guide to making classes, Actions, Talents and the rest with fewer errors. This folder is its first step: what is current, what contradicts, what is missing. **It is not the guide, and no rule, card or older file was changed.** Next: Lucas answers `QUESTIONS.md`, then the guides are written in `book/making/`.

## The files

| File | What it holds | Corrected by |
|---|---|---|
| `QUESTIONS.md` | 26 questions, with recommendations | |
| `A-principles-classes-talents.md` | 72 rules | R1 |
| `B-wording-structure.md` | 61 rules, 11 unwritten conventions, what a script can check | R3 |
| `C-numbers.md` | 57 rules, what live cards deal | R1 |
| `D-magic.md` | 59 rules | R1 |
| `E-creatures-reactions.md` | 79 rules | R2 |
| `F-gear-folk-skills.md` | 84 rules | R2 |
| `G-mistakes.md` | 173 past mistakes in 20 types, a draft checklist | R2 |
| `R1`, `R2`, `R3` | the source checks; R3 also has 17 rules no report had, and four test cards | |

**Where a report and its review disagree, the review wins.** The reviews opened a sample of the rules (about 20 to 75 a report), not all 412: open the source of any rule before a guide prints it.

## Found after the reviews

The reviews ran on a shallow copy of the history; the whole history gave two dates.
- **Draining:** the book's text came with commit `227dbb001` (2026-12-29, "holistic audit fixes"), with no decision logged. Lucas's rule of 2026-12-14 was the text before it. Question 7.
- **Complexity stars and "How it plays"** are part of the class page template adopted on 2026-12-22 (`book/rules-backlog.md`, "KINETICIST CLASS DOC"). So R1's Q3 is not asked. What earns a star is still unwritten.

## Clear fixes, not made yet (a decision exists; no question)

- **Stale guides:** `.claude/rules/bestiary.md` and `rules-src/README.md` on Chapter 14's numbers; `.claude/rules/magic.md` on Chapter 10 and its draft; `.claude/rules/cards.md` never names `creating-features.md`, whose level table is old; `class-charter.md` rules 1, 9, 11, 12 and its pointer to `ruler/reactions.md`; HANDOFF.md on the encounter bands and NPC Dominant Damage; `decided.md` and decision 27 on Arcane Initiate.
- **Cards against a written rule:** Hammer Then Beak ("Up to two creatures"), Swing and a Miss ("it"), Second Wind and Living Stone ("3 Guard"), Drawing Light and Boss Punch (a Special in the wrong place), Tempest Strike (its Effect above the roll), Fault Line (its Tiers twice), six cards with "On Tier 2".
- **Book:** the Scoundrel's page lacks their extra skill points (5 and 2, decision S2); the Kineticist's line in Chapter 10 belongs on their page; Chapter 2 calls an armor's passive an Item bonus, against "lets leave armor without item name" (2026-12-27); the [Basic] trait, decided 2026-12-01, was never written.
- **Foundry:** the card check doesn't know the Zenith Frequency (`tools/release-check.mjs`).

## What can't have a guide yet

Magic items (no rule, format or price), the Boss, a class above level 2, spells above Circle 1, and the price bands (questions 2 to 4). Grit is on trial: every number that touches it is too.

## The guides, as the reviews changed the plan

`README` (which guide, and how to work with Lucas) · `frame` (roll, Defense, traits, names of Boons and Banes, stacking: **no gatherer covered it**, R3 2b) · `wording` · `numbers` · `checklist` · `principles` · `action` · `reaction` · `combat-talent` · `skill-talent` (with the folk feature) · `spell` · `class` · `creature` (pointers to Chapter 14) · `weapon` · `armor` · `file-and-foundry`.

**Order:** wording with its check script, frame, checklist, principles; then Action, Reaction, creature, weapon and armor, Talents, spell, class, Foundry. Numbers last: the method now, the bands after the answers. Then the test: a fresh AI makes cards from the guides alone, and a reviewer grades them.

**Unmerged when this was written:** `origin/pack-premades` (v0.1.81 to v0.1.84: Spellcraft for Arcana, Sour Milk, Either Hand, starting Mastery). E and F mark those lines.
