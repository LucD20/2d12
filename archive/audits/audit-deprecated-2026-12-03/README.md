# The superseded-features audit (2026-12-03)

Lucas, 2026-12-03: "I see we are referencing a lot of deprecated things, like upper stages (we only have the idea of increasing stuff), old cards (daily cards) etc. [...] Run an extensive search on the rules, planning and files for superseded or deprecated features, write them down for me to review."

Two Fable passes. Nothing has been changed: every finding waits for Lucas.

| File | Scope | Findings |
|---|---|---:|
| [rules.md](rules.md) | `book/rules-src/` (every chapter) and the card files the book reads | 67 (R-001 to R-104) |
| [planning.md](planning.md) | CLAUDE.md, HANDOFF, MASTER-PLAN, the design records, backlogs, READMEs, ruler and SIM briefs | 95 (P-001 to P-095) |

Each finding has its file and line, the record that supersedes it, a suggested action, and [certain] (a record says so) or [judgment].

**The chapters are already clean of** the old pools [B] / [M], "save ends", "Effects on Tier 2+", the (T2/T3) parentheses, species, the Reaction Point, Opportunity Attack and Mithril / Diamond. No Daily card is shown by the book.

## The questions, merged (one batch)

1. **Upper Stages** (R-001 to R-015, P-001 to P-014). Does "we only have the idea of increasing stuff" replace what was written as decided: Chapter 5's Stages table (Modifiers +1 at level 4 and both at 12, Health steps, Rally), the Apex at level 4, T18 (class upgrades at 4, 8, 12), K3 (skill caps +3 / +4, a point at every odd level to 15) and A2 (Arts at 3, 7, 11, 15)? If yes: the book writes levels 1 to 3, plus one line that numbers and options grow later, and the later shapes stay in the records as ideas. (This also answers the Save-DC gap from the class Save research: the Stage 1 Modifier growth.)
2. **Levels 2 and 3** (R-014): the Escalation hooks and the Encounter Picks stay as written while level 1 is set?
3. **Daily** (R-020, P-015 to P-021): kept on 2026-12-03 ("keep Daily"), but no card uses it. Keep the rule in Chapter 2, or take it out until a card needs it? Same for the old economy in the planning files (Reaction AP, Guard from unspent AP, the Breather).
4. **Arts** (P-022 to P-039): is the class charter's Art (a class card at levels 1 and 3) dead now that Arts come through skills and Folk (A1)?
5. **Old card files** (R-030 to R-033): `cards/archer.json`, `paladin.json`, `bestiary.json` and the 18 removed Arts and Escalation Passives in `stage0/`: move to `set-aside/` or the archive? (Foundry's tests and the ruler still read the old files: checked before any move.)
6. **The four playtest Talents** (Take Aim, Cold Domain, Shared Burden, Ricochet): made for the deleted level 4 builds, one for an Archer who is now a Sorcerer. Current, or history?
7. **`book/cards/README.md`, "Writing cards with Lucas"**, and **the class charter's top half and the PC budget**: they teach from deprecated cards and the old class shape. Archive and keep a short list of the rules that still hold, or rewrite?
8. **`book/items-economy.md`** (next in MASTER-PLAN after Skills): built on three Stages, DE prices, the Breather and the Reaction AP. Re-read it together before use, or ideas only?
9. **Save Actions** (R-070): the user's Banes give each target a Boon (the book, core rework A4), or the user's Boons and Banes change the DC (magic 88, `decided.md`)?
10. **Placeholder weapons** (R-060): keep the twelve marked rows for the playtests, or take them out until their groups are redone?
11. **Smaller ones:** the Magical trait beside [Spell] (R-074); the basic Grab (R-076); healing each hour while Unconscious (R-080); Resistance naming Lingering (R-072); CLAUDE.md's "Chapter 14's numbers are placeholders" against "price against the Standard" (P-079 area).
12. **Housekeeping, yes / no:** (a) `decided.md` stays "the one map" and is brought up to date? (b) move the fully ticked sections of `foundry-backlog.md` and the ruler README's history to `archive/`? (c) re-read the old CANDIDATES items once and close what the rework settled? (d) CLAUDE.md's stale lines (the test count, the magic status, "Foundry reads the old files") fixed?

## Lucas's answers (2026-12-03)

1. **Stages: all decided, they stay** ("All those are decided yeah"): the Stages table, the Modifier growth, the Apex at level 4, T18's class upgrades at 4, 8, 12 (the first level of Stages 1, 2 and 3), K3, A2. The Stage findings (R-001 to R-015, P-001 to P-014) are dropped, except where a line is wrong on its own. He asked whether an Attribute increase was planned: it was (pack R, 2026-11-04: +1 to one Attribute a Stage) and was removed on 2026-11-11 (Stage 0: "no Attribute increases"; Chapter 5: "Your Attributes don't grow"). **Open:** bring it back?
2. **Daily is kept** ("no cards uses but some will"). R-020 dropped.
3. **The class Art is dead** ("Yes, class art is dead"). Arts come through skills and Folk only (A1).
4. **The old card files and the four playtest Talents: kept as ideas**, gone through when level 2 is built.
5. **"Writing cards with Lucas" and the class charter's top half:** "Likely archive and when we work on a new class, we rewrite it base on what we already have. Or rewrite now is best?" (Claude's answer: archive now, rewrite with the next class.) **Done 2026-12-04** (Lucas: "yes, with a note to rebuild it when we get there"): `archive/old-notes/writing-cards-with-lucas-2026-11-05.md`, `pc-budget-2026-11-13.md`, `class-charter-top-2026-11-14.md`.
6. **The order after Skills** (MASTER-PLAN item 4): Folk; then Foundry, both together (a skill tab, a Folk item sheet, a character creation window); then back to playtests. Items and economy wait.

**Follow-up (2026-12-03): Attributes stay fixed; Stage increases added** (+1 to two Attributes at Stages 1 and 3, for Saves, Attribute Actions and Attribute DCs only): `rules-backlog.md`, "STAGE INCREASES".
