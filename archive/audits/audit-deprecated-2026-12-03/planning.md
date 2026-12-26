# Audit of superseded and deprecated features: the planning and working files

**2026-12-03, asked by Lucas:** "I see we are referencing a lot of deprecated things, like upper stages (we only have the idea of increasing stuff), old cards (daily cards) etc. Most of those actual features are now deprecated or superseded. Run an extensive search on the rules, planning and files for superseded or deprecated features, write them down for me to review."

**Nothing was edited.** This file is the only thing written. A second audit covers the chapters (`book/rules-src/*.md`) and the card data; this one covers the planning and working files.

**What was read:** `CLAUDE.md`, `HANDOFF.md`, `MASTER-PLAN.md`; every `book/*.md` but the playtest logs; `book/cards/*.md`; `book/rules-src/README.md`; `book/ruler/README.md`, `book/ruler/sim/README.md`, `book/sim-brief.md`; `foundry/foundry-backlog.md`, `foundry/automation-ratings.md`, `foundry/to-test.md`, `foundry/twod12/docs/EFFECTS-PROTOCOL.md` (game rules only); `book/ideas/`. The chapters and the card files were read only to know what is current. `archive/` and `book/research/` were skipped.

**How it was checked:** word searches for each deprecated feature across all those files, every open "- [ ]" of both backlogs listed, every backticked file path tested for existence, the test suite run for its count (393 test files; 373 ok here without the packs built), and the book or the code opened before calling anything done.

**The tags:** **[certain]** = a record, the book or the code says so. **[judgment]** = my reading; no record says it in so many words.

**The one thing to know first.** For the upper Stages, the newest records disagree with your sentence. T18 (2026-12-03) put "class upgrades, two at levels 4, 8 and 12" and the Stages table into Chapter 5, and K3 / A2 (2026-12-03) set skill caps at levels 4 and 12 and Arts at levels 3, 7, 11 and 15. No file records "we only have the idea of increasing stuff". So every Upper Stages finding below is [judgment] against the files and rests on your sentence alone: question 1 at the end asks what stays.

---

## 1. Upper Stages (levels 4 and above treated as designed)

**P-001** [judgment]
- **Where:** `MASTER-PLAN.md:39` ("The progression's shape is decided ... class upgrades two at levels 4, 8, 12 ... then progression: levels 2 and 3, Stage 1 and the Apex at level 4"); `book/talents-design.md:340` (T18); `book/rules-backlog.md:6-7` (T18 ticked as in the book; "The class upgrade lists ... not written" open).
- **What / why:** a schedule of gains at levels 4, 8 and 12 written as decided and in the book, on the same day as your sentence.
- **Suggested action:** ask Lucas (question 1). If only the idea stays: rewrite MASTER-PLAN 4.5 to "the idea: classes grow by upgrades", mark T18 as an idea, drop the open item at `rules-backlog.md:7`.

**P-002** [judgment]
- **Where:** `book/skills-design.md:66-76` (K3: "the cap per skill ... +2 in Stage 0, +3 from level 4, +4 from level 12"; A2: "an Art at levels 3, 7, 11 and 15: 4 Arts by level 15"; A3: the same four levels for Folk Arts); `book/skills-design.md:16` ("one at each odd level (T6)"); `book/skills-math.md` (the whole file: ten lines on levels 4 to 15).
- **What / why:** Stage-based numbers and a 15-level schedule decided on 2026-12-03; A2 itself is "a trial".
- **Suggested action:** ask Lucas (question 1). At the least mark K3's caps past +2 and A2's levels 7, 11, 15 as ideas, and `skills-math.md` as history of the question.

**P-003** [judgment]
- **Where:** `book/decided.md:13` ("Spells are swapped on a Rest in Stage 0 only; after it, by the retraining mechanic"), `:27` ("a Minion of your Stage"), `:58` (T3 "upgrades at each Stage"), `:61` (T6 "seven Talents and eight Skill Talents by level 15"), `:63` (T8 "after Stage 0, its own mechanic"), `:67` (T12 "a minimum Stage as a gate"), `:93` ("Retraining after Stage 0: its mechanic"); the same in `book/talents-design.md:38, 172, 191, 238, 239` and `book/magic-rules-draft.md:56, 57, 154`; `book/magic-design.md:454`.
- **What / why:** Talents and magic decisions that lean on Stages 1 to 3 existing as designed steps.
- **Suggested action:** ask Lucas (question 1); then one pass rewording "Stage N" to "later levels" where only the idea stays.

**P-004** [judgment]
- **Where:** `book/magic-design.md:186` ("Damage and Health step up together at the Stage boundaries (levels 4, 8, 12) ... 1[W] becoming 2[W] at high Mastery"), `:191` ("a Stage Talent at levels 4, 8, 12"), `:200` ("the Apex at level 4").
- **What / why:** section 3, "what the rules already fix", describes the book of 2026-11-18. The Stage Talent is gone (T6, T18), Master is dropped (`rules-backlog.md:329`, Lucas 2026-11-16), the rest is the upper Stages. See also P-031.
- **Suggested action:** rewrite section 3 from today's Chapter 5, or head it "as read on 2026-11-18".

**P-005** [judgment]
- **Where:** `book/rules-backlog.md:260` ("FOR THE STAGES WORK ... Power Basic Attack scaling across Stages 1-3"), `:324` ("flat values ... may need to grow by Stage"; it also says "The unused AP's Guard already grows: 2 / 2 / 3 / 4", a rule removed in v0.0.535), `:329` ("MASTER IS DROPPED ... +1 to one at Stage 1; +1 to both at Stage 2", which disagrees with Chapter 5's Stage 1 / Stage 3), `:428-429` ("REFIT THE BESTIARY'S STAGE 3 HEALTH"; the old Bestiary's tables were set aside on 2026-11-25), `:458` ("left: the Stage track").
- **What / why:** five open items that plan work on Stages 1 to 3. `:428-429` are also about tables that no longer exist [certain]: `bestiary-design.md` 2026-11-25, "Number will be from the ground up".
- **Suggested action:** close `:428` and `:429` as superseded; merge `:260`, `:324`, `:329`, `:458` into one "ideas for when later levels are designed" entry (and settle the Stage 2 / Stage 3 disagreement there or drop it).

**P-006** [judgment]
- **Where:** `book/rules-src/README.md:23` ("the Stages are 0 (levels 1-3), 1 (4-7), 2 (8-11), 3 (12-15) ... the Apex at 6, from level 4"), `:25` ("a bonus that grows with the Stage (+1 per Stage)"), `:27` ("with a sentence for level 4").
- **Suggested action:** rewrite after question 1.

**P-007** [judgment]
- **Where:** `book/class-charter.md:36` ("The Apex (level 4, not written now)"), `:49` ("at most one a Stage"), `:71` ("4 (not now) | the Apex, the Stage 1 numbers"), `:89` ("the Apex at level 4"); `book/cards/card-structure.md:65` ("Apex | a Category (level 4) | not now"); `book/cards/card-look.md:281`.
- **Suggested action:** ask Lucas whether the Apex is still the plan for level 4 (question 1); else mark as an idea.

**P-008** [judgment]
- **Where:** `book/cards/bows-redesign.md:34, 86-106, 132, 251-263, 326, 369-378, 395-446, 505` (about 50 lines): the weapon tree by Stage ("Advanced with Stage 1 ... Exotic with Stage 2", "written with Stage 1: about two a Stage", "Level 4 has the Apex and Stage 1's numbers, level 8 Master, level 12 both Modifiers"); "Master (A: a Stage 2 number; B: a Mastery unlock)" still listed as open at `:444` and `:505`.
- **What / why:** the two Basic bows are applied; everything after them in this record is planned around the Stages. Master was dropped the same day (`rules-backlog.md:329`), so the "still open: Master" lines are stale [certain].
- **Suggested action:** add a status line at the top: applied part current, "the later unlocks and the later bows" are ideas tied to the Stages; strike the "still open: Master" lines.

**P-009** [judgment]
- **Where:** `book/items-economy.md:15` ("those come from the Stage"), `:21` ("Stage + 1 Bind items bound"), `:37-40` (Draught of Mending Lesser / Greater / Superior by Stage, "Against a Rally Point of that Stage"), `:57` ("Advanced weapons open at Group Mastery 6 (about level 5) and Exotic at 11 (about level 8)"), `:79-90` (the item table's Stage column), `:239`; `foundry/foundry-backlog.md:1220` ("a bound count (Stage + 1) on the sheet").
- **What / why:** the economy draft of 2026-11-06 is built on three upper Stages. Its other dead references are P-027.
- **Suggested action:** ask Lucas (question 6): it is MASTER-PLAN 4.4's next piece after Skills, so it needs a re-read against today's rules before it is used.

**P-010** [judgment]
- **Where:** `book/bestiary-design.md:34` ("An NPC has a level, and its level's Stage sets its tables"), `:3` ("the later Stages are open boxes"); `MASTER-PLAN.md:14` ("what an NPC of an earlier Stage counts for"), `:18` ("how a level 2 or 3 creature is written"); `book/rules-backlog.md:14` and `:233` ("NPCs of earlier Stages ... Stages 1 to 3").
- **Suggested action:** keep "a higher level gives more Actions and Features" (Lucas, 2026-12-03, Speed's cap); drop the "Stage sets its tables" line and the earlier-Stage budget item.

**P-011** [judgment]
- **Where:** `book/cards/README.md:221, 234, 239` (rules 5, 18 and 23 of "Writing cards with Lucas": "(4d6 at Stage 2, 6d6 at Stage 3) ... gives the chip its Stage dice (`s2:` / `s3:`)"; "Reduced by 2d6 + your Power Modifier (3d6 at Stage 2, 4d6 at Stage 3)"); `book/rules-src/README.md:29` ("Numbers that step by Stage ... written in the text as ...").
- **What / why:** a writing convention for Stage dice on cards; no current card has one, and the cards it names (the old Shield of Faith, the old heals) are deprecated. CLAUDE.md tells every session to read this section before writing a card.
- **Suggested action:** remove the three rules and the README line (or move to archive).

**P-012** [judgment]
- **Where:** `book/cards/talents-playtest.md:27, 178, 179, 190` ("Sylwen at level 4", "real level 4 Modifiers: Sylwen Weapon +3, Aveline Weapon +1 / Power +3"); `book/talents-design.md:302` ("The four PCs (Foundry's compendium, level 1 and level 4) ... Under T6 a level 4 PC has two Talent picks").
- **What / why:** the four playtest Talents are priced on level 4 builds with Stage 1 Modifiers. Those builds were deleted in v0.0.630 (Lucas: "delete the level 4 PCs") [certain]. See P-022.
- **Suggested action:** ask Lucas (question 3).

**P-013** [judgment]
- **Where:** `book/ideas/base-building.md:36, 44` ("a rented room at Stage 1, a house around Stage 2, a hall or estate at Stage 3").
- **What / why:** an idea file, headed "for much later; nothing decided": not presented as current. Listed for completeness.
- **Suggested action:** none now.

**P-014** [judgment]
- **Where:** `MASTER-PLAN.md:5` ("Stage 0 (levels 1 to 3) fun first") against `:33` ("Lucas, 2026-12-03: level 1 first, completely set, before anything that starts at level 2").
- **What / why:** two rules of the order in one file; the newer one narrows the older.
- **Suggested action:** rewrite line 5 to the 2026-12-03 rule.

---

## 2. Daily and the old frequencies and economy

**Daily itself is current:** Lucas, 2026-12-03, "keep Daily" (`skills-design.md:173`; Chapter 2: once per Sleep). No current card is Daily: the only six Daily cards are in the old `book/cards/paladin.json` and `archer.json`.

**P-015** [certain]
- **Where:** `book/rules-src/README.md:29` ("the `Repertoire` listed by Frequency (`Encounter`, `Daily` ...) and the `Escalation` (`Escalation 1 Passives`, `Escalation 2 Passives`, `Escalation 3 Passives`, `Apex`) ... a Talent at every level") and `:28` (the 2026-11-16 layout with `Art`, `<Class> Arts`, `Escalation 2`, `Escalation 4`, `Escalation 6`).
- **What / why:** two superseded class-document layouts still printed as conventions. Line 27 (2026-11-17) says it "replaces the order below"; the Arts and the Escalation Passives left on 2026-11-25 (v0.0.507); Daily Picks went with the old classes (deprecated 2026-11-17).
- **Suggested action:** remove lines 28 and 29 (keep 27, less its Stage sentence).

**P-016** [certain]
- **Where:** `book/rules-backlog.md:579` ("[~] LEVELS (2026-10-23) ... L3: 1 Pick from any list, 1 Daily Pick, 1 Passive ... 1 Passive + 1 Active Escalation Pick").
- **What / why:** half-open item describing the level list of October; replaced by the redesigns (2026-11-16) and Chapter 5's table.
- **Suggested action:** close as superseded.

**P-017** [certain]
- **Where:** `book/class-charter.md:73` ("Today's Paladin: 25, with the Dailies and the Apexes"), `:57` ("an Encounter Action double its AP ... 2 times for a daily").
- **Suggested action:** remove with P-033's rewrite.

**P-018** [certain]
- **Where:** the Reaction AP and the Guard of unspent AP, written as today's rule: `foundry/foundry-backlog.md:1233` ("4 AP and the Reaction AP each turn ... a Reaction paid with the Reaction AP first ... the kept AP as Guard at the end of the turn ... the 3 Strikes"), `:1237` ("the Guard of kept AP"); `book/class-charter.md:57` ("an unused AP 12 ... a 1R Reaction 10 to 15 a turn"), `:86`; `book/cards/README.md:88` ("The third Weapon Attack of a turn is weak (2 At-will Banes)"), `:122` ("the Reaction AP is free"), `:132` ("nothing (the unused AP's Guard) | 12"); `book/rules-backlog.md:144` (Full Defense "takes the place of the Guard from unspent AP"), `:422` (an idea for a Talent giving "1 Reaction AP when the encounter starts"); `book/items-economy.md:16, 87`.
- **What / why:** superseded by the action economy of 2026-11-27 (v0.0.535; MASTER-PLAN 1.1): 4 AP regained at the end of the turn, no Reaction Point, a repeated At-will [Strike] Doomed, no Guard from unspent AP.
- **Suggested action:** rewrite the foundry-backlog section (P-048); close `rules-backlog.md:422` as dropped (its premise is gone); reword `:144`; the README and charter lines go with P-032 and P-033.

**P-019** [certain]
- **Where:** `book/core-rework.md:46` (C3: "Strained: the creature doesn't gain its free Reaction AP | Built (batch 2, v0.0.479)").
- **What / why:** Chapter 4 today: Strained lowers Speed by 2. The status says Built with no note of the change.
- **Suggested action:** rewrite the status ("Built, then changed in v0.0.535").

**P-020** [certain]
- **Where:** `book/decided.md:108` ("the Breather is deleted (written ...)") is right; but `book/items-economy.md:29` ("You fill your Belt when you Take a Breather"), `:72` ("until a Breather and a Mind Check"); `foundry/foundry-backlog.md:1220` ("filled on a Breather"); `book/ideas/expedition-loop.md` (2 lines); `book/magic-design.md` (6 lines), `book/magic-rules-draft.md` (2 lines).
- **What / why:** the Breather was deleted on 2026-11-29 (v0.0.582).
- **Suggested action:** rewrite in `items-economy.md` (with P-009); add a note at the two magic files' places; the idea file can stay.

**P-021** [certain]
- **Where:** `book/rules-backlog.md:495` ("encounters below normal difficulty start at Escalation 0 ... the rung 1 Passives come a round later").
- **What / why:** the open proposal argues from Escalation Passives (removed v0.0.507) and "the difficulty table of the Bestiary" (replaced by the Encounter Score, 2026-12-01).
- **Suggested action:** ask Lucas: drop, or restate against today's rules.

---

## 3. Old cards, old classes, Arts, Techniques, old Talents

**P-022** [judgment]
- **Where:** `CLAUDE.md:47` ("Talents are made for the four playtest PCs ... each priced ... on its PC's build at its real Modifiers; the current cards are `book/cards/talents-playtest.md`"); `HANDOFF.md:75`; `book/decided.md:70-71, 74, 139`; `book/talents-design.md:3` ("the current cards are `cards/talents-playtest.md`"); `book/cards/talents-playtest.md:3` ("CURRENT ... next, the Foundry pack"); `foundry/automation-ratings.md:93-102`; `foundry/foundry-backlog.md:1300`.
- **What / why:** the four Talents were made on 2026-11-20 for Aveline, Durgan, Kaela (a Human Archer: Ricochet) and Sylwen at level 4. Since then: Kaela is a Fire Sorcerer (2026-12-01); the level 4 PCs "(and their playtest Talents) are gone" (v0.0.630 changelog); combat Talents "start at level 2: after level 1 is set" (`HANDOFF.md:81`, `MASTER-PLAN.md:39`); the Talent groups were removed (v0.0.590). The cards still build into the compendium (`cards/stage0/talents-pt.json`) with no PC holding them. "Next, the Foundry pack" was done in v0.0.475.
- **Suggested action:** ask Lucas (question 3): keep as reference, or move with the other Talent batches to history; then fix the "current cards" pointers and CLAUDE.md's Talents paragraph.

**P-023** [certain]
- **Where:** `book/class-charter.md:17-22, 33, 59, 64-70, 73, 81-83, 94, 102, 105` (the Art as a kind of class card, "an Art at level 1, a second at level 3", "3 Arts" offered, "the Arts (themes first)" in how to work a class).
- **What / why:** the Arts left the classes on 2026-11-25 (v0.0.507; core-rework H3: "hard to remember"); since 2026-12-03 Arts come through skills and Folk, never at level 1 (`skills-design.md` A1, A2: "This replaces the 2026-12-01 direction that a class gives Arts"). CLAUDE.md sends every class design to this charter.
- **Suggested action:** rewrite the charter's sections 1, 2 and 4 (see P-033).

**P-024** [certain]
- **Where:** `book/class-charter.md:34, 45, 46, 52, 68-70, 85, 106` (the Escalation Passive at rungs 2, 4, 6; "18 cards a class ... 6 Passives"); `book/cards/README.md:38` (`escalation`: "a Passive's rung"), `:137-153` (Radiant Zeal, Searing Blows, Reckoning, Font of Mercy, Mending Light, Hallowed Stance, Killer's Focus, Hunter's Edge, Finisher priced); `book/ideas/expedition-loop.md:4` ("the Escalation Passives at rungs 2, 4 and 6").
- **What / why:** the Escalation Passives (and Reckoning) were removed on 2026-11-25 (v0.0.507); level 2 has an Escalation hook and an Encounter Pick.
- **Suggested action:** rewrite with P-032 and P-033; the idea file can stay.

**P-025** [certain]
- **Where:** `book/rules-backlog.md:236-238` ("ESCALATION UNLOCKS ACTIONS, NOT PASSIVES ... direction decided, NOT applied"; "level 2 gains an Escalation 3 ability; level 4 the Apex at Escalation 6 ... Needed: a pass on the Arts").
- **What / why:** its first step is built (v0.0.507 to v0.0.510: Passives and Arts removed), so "NOT applied" is false and "a pass on the Arts" is moot. What is left (the level 2 Escalation 3 abilities, the Apex) is the same list as `MASTER-PLAN.md:23` and `core-rework.md:230`, waiting on "no extra levels until level 1 feels good".
- **Suggested action:** tick the built part with its version; keep one line for what waits.

**P-026** [certain]
- **Where:** `book/cards/README.md:215-260`, "Writing cards with Lucas", rules 1 to 34 and the worked example. They teach from Smite's three AP sizes ("the 2 and 3 AP Versions"), Beacon and Beacon's Step, Double Shot, Rolling Shot, Covering Shot, Consecrated Ground's old Zone, Divine Intervention, Hallowed Dawn, Miraculous Recovery, Bulwark of Faith's old chain, the old Shield of Faith and Rebuke; rule 20 uses "Enfeebled 1"; rule 34 "Frightened" and "Bleed"; rules 6, 28 to 32 use `fx.all`, `foundry.moment`, "Grant setting", "Zone settings"; rule 10 "Targets:", "Vs."; the example is "Smite (paladin.json)".
- **What / why:** the cards are the old classes' (deprecated 2026-11-17; `foundry/deprecated/`); Enfeebled left the game (2026-11-13); Frightened is Daunted (v0.0.477); Bleed is Lingering; the Foundry fields named are the legacy `settings` / hooks model retired by the Effects Unification (v0.0.607: `system.rules[]`; CLAUDE.md's top rule forbids them). CLAUDE.md still orders: "before writing or changing a card, read `book/cards/README.md`, 'Writing cards with Lucas'".
- **Suggested action:** ask Lucas (question 4): move the section to archive and keep only the rules that still hold (11, 16, 35, the inline format if still used), written from today's cards.

**P-027** [certain]
- **Where:** prices in DE and tools that left: `book/items-economy.md:3` ("`book/ruler/econ.mjs` prices everything in DE ... 1 AP = 5.8 DE under pack R"), `:17, 23, 32-33, 81-90`; `book/cards/README.md:176` ("`book/ruler/prices.md` and ... `book/ruler/worth.json`").
- **What / why:** `econ.mjs`, `prices.md` and `worth.json` were archived to `archive/ruler-old/legacy-2026-11/` (ruler README, "Archived"); the DE price list was for 5 AP and then pack R, before the 2026-11-27 economy.
- **Suggested action:** with P-009: mark every DE number in `items-economy.md` as a pre-rework placeholder.

**P-028** [certain]
- **Where:** `book/cards/README.md:1-71` (the format: `versions` with `tiers` and an `effects` cell; "the old Effects cell labeled 'Tier 2 or 3'"; "'As 2 AP' and '(T2/T3)' inside an old cell stay as written"; `[V] 1[W] + [Mod]` to "Foundry's Instances `1WB,1d6MH`"; "`power` ... (Foundry's key is `magic`)"; the ruler reading one `action` line a Version), `:4` and `:18` ("a card of `stage0/*.json` takes the place of the old card ... in the book only"; "Only the book reads them"; "today `stage0/paladin.json` and `stage0/archer.json`, 19 cards each").
- **What / why:** this is the pack CS format of 2026-11-03 for the old card files. Foundry reads the Structure cards since v0.0.409 / v0.0.411 (`book/cards/load.mjs` `FOUNDRY_STRUCTURE`: paladin, archer, sorcerer, spells) and their automation is `rules[]`; `stage0/` now holds seven files (21 and 20 class cards, the Sorcerer, spells, the Bestiary, gear, the playtest Talents). "Effects on Tier 2+" and "(T2/T3)" were retired (class charter rules 2 and 2c, Lucas 2026-11-15).
- **Suggested action:** rewrite the README's top half from `load.mjs` and `card-structure.md`: the Structure format first, the old format as "what the old files still use (fixtures, the frozen ruler)".

**P-029** [certain]
- **Where:** `CLAUDE.md:41` ("A redesigned class's cards live in `book/cards/stage0/` (the book reads them; Foundry and the ruler read the old files until the Foundry pass)"); `book/rules-src/README.md:28` (the same sentence), `:34` ("the old card files keep the keys `shot` / `gun` until the Foundry pass"), `:76` ("`[B]` and `[M]`, which the builder, Foundry and the ruler still read until R-Foundry's second version"), `:79`.
- **What / why:** the Foundry pass happened (packs F2 and F3, v0.0.409 to v0.0.412).
- **Suggested action:** rewrite: Foundry reads `stage0/`; only the frozen SIM and the test fixtures read the old files.

**P-030** [certain]
- **Where:** `book/cards/README.md:80-176`, "The PC budget (2026-11-13: read before a card session)"; `book/class-charter.md:57` ("Unchanged from the PC budget").
- **What / why:** measured by the SIM on the pack R classes: "Smite Paladin 115 / 126 / 118; Lay On Hands Paladin; Double Shot Archer; Rolling Shot Archer", Marked Quarry, Killer's Focus, the old Shield of Faith "block 2d6 + [Mod]", Covering Shot, Overwatch, "Bleed 1d4 or 1d6", the 2 At-will Banes, the Reaction AP, the unused AP's Guard. Its source `book/ruler/pc-budget.md` is archived; core-rework H8 already says it "go[es] stale"; the SIM is frozen (core-rework O7) and Lucas distrusts its numbers (I4). Yet T17's anchor (`talents-design.md:314`), `cards/sorcerer-redesign.md:76` and `cards/talents-playtest.md:34` still cite `ruler/pc-budget.md`, and the heading says "read before a card session".
- **Suggested action:** ask Lucas (question 5): keep only the scale (a turn = 100, a Basic Attack = 25) and the 2026-12-02 pricing rule, move the tables to archive.

**P-031** [certain]
- **Where:** `book/magic-design.md:191-195` ("A Talent every level ... Categories: Combat, Mobility, Magic, Skill ... Prerequisites ... Chains exist (Brawler, then Kickboxer)"; "The four old Magic Talents"; "Heavy Blows"), `:200` ("Stage 0 is 18 cards ... Arts (three Modes each ...), an Escalation ability at 2, 4 and 6"); `book/talents-design.md:44-48` (the set-aside chapter's shape); `book/cards/README.md:49` (the `talent` fields: `group` combat / mobility / magic / skill, `prereqs`, `modifiers`).
- **What / why:** the old Talents were deprecated on 2026-11-17; T5 (no Talent requires another), T6 (one pick a level, alternating) and the removal of the groups (v0.0.590) replaced that shape; a class is no longer 18 cards.
- **Suggested action:** head those sections "as the book stood on 2026-11-18" or rewrite; remove the `talent` row's dead fields with P-028.

**P-032** [judgment]
- **Where:** `book/cards/README.md:178-198` (the Action Builder and the Card Workbench, 20 lines of how to use them, under "RETIRED"); `book/cards/paladin-analyses.md:1-5` ("the Card Workbench's drafts ... its lines priced as the Workbench shows them") while `CLAUDE.md:40` names this file as the analysis format to follow; `CLAUDE.md:40` ("the reading page (`book/cards/desk/index.html`, the artifact 'Paladin Redesign Desk')").
- **What / why:** both tools are retired (Lucas, 2026-11-14) and their files are in `archive/card-builder/`. The format's model file is built on the retired tool and on old cards; the Paladin's desk is the page of a redesign finished on 2026-11-16.
- **Suggested action:** cut the two README sections to one line each; ask whether a newer analysis (the Sorcerer's record) should be the named model; reword CLAUDE.md's "reading page" to "the class's own desk page".

**P-033** [judgment]
- **Where:** `book/class-charter.md`, the whole of sections 1 to 5 (lines 1-89): "Nothing here is in the book" (line 3); the kinds with Art; the complexity table with Art, Escalation Passive, Apex; the budget on the old anchors; the level list with Arts and three Passives; the nine questions answered on 2026-11-14.
- **What / why:** only "Rules learned in the two redesigns" (lines 91-120) is what CLAUDE.md asks sessions to read, and it is mostly current (rule 10 updated 2026-12-02, rule 23 from 2026-11-28). The top half is the plan of 2026-11-14, since changed by v0.0.507 (Arts, Passives), the Sorcerer (rule 6 reversed) and T18.
- **Suggested action:** ask Lucas (question 5): rewrite the top half to today's class shape, or move it to archive and keep the 23 rules as the charter.

**P-034** [certain]
- **Where:** `book/rules-backlog.md:148` ("Bulwark of Faith (level 2) is still the old card ... its rebuild waits"); `book/reactions-design.md:3` ("Level 2 (Bulwark of Faith) waits").
- **What / why:** still true and still open; it waits on "level 1 first" (Lucas, 2026-12-03). Not stale: listed so it is not mistaken for a done item.
- **Suggested action:** none.

**P-035** [certain]
- **Where:** `book/rules-backlog.md:191` ("The class Actions' rebalance ... Quick Shots, Strafe, then Demoralize; Hit and Run's automation with it"); `MASTER-PLAN.md:9` mentions "Hit and Run removed".
- **What / why:** Hit and Run was removed on 2026-11-27 (v0.0.535), so "Hit and Run's automation" is dropped. Quick Shots got its 3 AP Version on 2026-12-02; whether the rebalance pass is still wanted is Lucas's.
- **Suggested action:** strike the Hit and Run clause; ask Lucas whether the pass is still open.

**P-036** [certain]
- **Where:** `foundry/automation-ratings.md:57-69, 80` (rows for Lantern of Faith, Hold the Line, Commandment, Reckoning, Tireless Vigil, Hallowed Stance, Trick Shots and the other Arts and Passives), under the note at line 55 ("their rows below are history"); the totals at `:116-123` ("The Paladin (13 Actions, 6 Features)", "Archer (18 ...)").
- **What / why:** rows of cards that left the classes in v0.0.507 are still in the live tables and, as far as the headings show, in the totals.
- **Suggested action:** move those rows to a "history" table and recount the totals.

**P-037** [certain]
- **Where:** `foundry/foundry-backlog.md:876` (open: "an Art's Modes are not in the Generate Action text format ... Tireless Vigil's 'only [Divine]' by hand"; its own audit note says the Arts' and Tireless Vigil's clauses are obsolete); `:599-600` (open: "The Builder's best turn counts damage only ... the rider table ... the pay-back"; "The Builder's price table ... the 6 points of '!'").
- **What / why:** `:876`: only the Zone's Guard row is left. `:599-600` (the Bestiary audit of 2026-11-18) improve the old turn-budget pricing, which Chapter 14 replaced on 2026-12-01 ("Pricing what a creature adds": the square-root rule); the Builder's real open item is `:230`.
- **Suggested action:** rewrite `:876` to its one live clause; close `:599` and `:600` as superseded by `:230`.

**P-038** [certain]
- **Where:** `book/rules-backlog.md:450` (open: "Challenge vs. Taunted ..."; the Challenge Talent is set aside), `:592` (open: "Brawler and Pummel are set-aside Talents; left: the Grab Action and Hooked"), `:523` (open: "Left by R-core ... (d) a Talent, set aside; left: (e) Overcast, waiting for Magic").
- **What / why:** each hangs partly on a set-aside Talent. The Grab is its own open item (`:627`, still not in Chapter 6: checked). Overcast is in Chapter 10 as a trial since 2026-12-01.
- **Suggested action:** close `:450` part (1) and `:592` (keep Hooked as an idea under `:627`); close `:523` (e) as done with the magic kit.

**P-039** [judgment]
- **Where:** `book/cards/paladin-redesign.md:1` ("Nothing here is in the book or in Foundry until Lucas says so"), `book/cards/archer-redesign.md:1-3`, `book/cards/basic-actions-redesign.md:2`, `book/cards/basic-attacks-redesign.md:2`, `book/cards/sorcerer-redesign.md:3` ("Status (2026-12-01): OPEN ... Nothing here is in the book"), `book/reactions-design.md:5` (under a BUILT line), `book/core-rework.md:3` ("Nothing here is applied yet"), `book/talents-design.md:5` ("Status: preparation. Nothing here is decided"), `book/magic-design.md:5` ("Status: brainstorm. Nothing here is in the book"), `book/magic-out-of-combat.md:5`.
- **What / why:** each record is applied in the book and built (the Paladin and Archer 2026-11-16 / v0.0.409-411; the Basic layer v0.0.480; the Sorcerer as a trial, v0.0.604 and v0.0.613; the Reactions v0.0.535; batches 1 to 4 of the rework; Chapter 10 Magic as a trial). The two class records also hold the removed Arts and Passives in full (about 55 mentions) with no note at the top.
- **Suggested action:** one status line at the top of each: what is applied, in which version, and what in the record has since left (Arts, Passives, Hit and Run, the old Judge reduction).

---

## 4. Old Bestiary numbers and rules still stated

**P-040** [certain]
- **Where:** `book/rules-src/README.md:23` ("Minion 2 ticks, 3 AP, squads of up to 2 ... The ratings, the roles, the pricing of Actions and the Boss are open boxes until rebuilt").
- **What / why:** a Minion has 3 ticks (v0.0.585); the three ratings, the six roles and the pricing are decided and in Chapter 14 (2026-12-01; Speed a rating 2026-12-03). Only the Boss is open.
- **Suggested action:** rewrite the paragraph.

**P-041** [certain]
- **Where:** `book/bestiary-design.md:3` (status of 2026-11-25: "the Boss, the roles, the ratings, the pricing ... are open boxes ... Not tested by Lucas. Next: his checklist, the Encounter Log, playtest 8"), `:30` ("Ranks ... Minion, Grunt, Standard, Elite, Boss"), `:31` ("Roles are ready sets of ratings"), `:32` ("Ratings (Terrible, Low, Medium, High, Extreme)"), `:38-40` ("most Minions have 2 ... squads of up to 3"), `:566` ("whether the ratings (Terrible to Extreme) come back at all").
- **What / why:** section 2 ("what stays") and the status describe the frame before the rebuild; later sections of the same file decide otherwise (three ratings Low / Moderate / High; roles as labels, no presets; 3 ticks; squads of 2; playtests 8 to 25 played).
- **Suggested action:** new status line; mark section 2's superseded lines.

**P-042** [certain]
- **Where:** `book/core-rework.md:87` (G1 "Open (batches 6 and 7)"), `:89` (G3 "most Minions 2"), `:94` (G8 "Defenses by role ... AD 11 to 16 ... batch 6"), `:95` (G9 "Targets: easy ~25%, normal ~35-45%, hard ~55-65% ... Open (batch 7)"), `:97` (G11 "A simpler pricing ... Open (batch 7)"), `:98` (G12 "The examples rebuilt, a Grunt among them | Later"), `:74` (E5 "Open (batch 7)").
- **What / why:** done or decided since: the bands are a share of the party's Health (Easy 25%, Normal 45%, Hard 55%; 2026-12-01, v0.0.598, `MASTER-PLAN.md:14`); pricing is Chapter 14's; the four creatures are built, one a Grunt; ratings replaced "Defenses by role".
- **Suggested action:** update the seven Status cells (CLAUDE.md's rule: "a row's Status 'Built (v0.0.NNN)'").

**P-043** [certain]
- **Where:** `book/rules-backlog.md:106` (open: "The difficulty bands' edges: open ... The Encounter Log keeps its edges (Easy up to 1¼, Normal up to 2, Hard up to 3)"); `HANDOFF.md:27` ("The designers' measure of a fight ... Easy up to 1¼, Normal up to 2, Hard up to 3, Deadly above 3 ... is in the record, not in the book"), `:36` ("The bands' edges wait on future playtests").
- **What / why:** decided 2026-12-01 as a share of Health, in Chapter 14 ("Up to 25: Easy ...") and Foundry v0.0.598.
- **Suggested action:** tick `:106` with v0.0.598; rewrite the HANDOFF lines.

**P-044** [certain]
- **Where:** `book/rules-backlog.md:233` (open: "the roles as offsets on the Standard; the budget's bands in CV ...; a pricing of Actions (ready lines per rank and AP); the rating tables; Stages 1 to 3 ..."); `MASTER-PLAN.md:16` ("3. The budget: the CV of an easy, a hard and a deadly fight, the caps, the party's size, the fights a day").
- **What / why:** roles, ratings, pricing and the budget (the Encounter Score) are decided; MASTER-PLAN's own item 2.1 and 2.4 say so two lines away. Left for real: the Boss, the fights a day, drawing the creatures as cards.
- **Suggested action:** rewrite both to what is left.

**P-045** [judgment]
- **Where:** `CLAUDE.md:48` ("Chapter 14's tables, CV steps, prices and example numbers are placeholders until replaced: never argue from one").
- **What / why:** written on 2026-11-25 about the old chapter. Chapter 14 was rebuilt from zero that day and retuned through 2026-12-03; HANDOFF calls every number "a playtest value", and the 2026-12-01 instruction (CLAUDE.md "Designing cards"; also a memory note, "balance-to-standard") tells sessions to price against Chapter 14's Standard (Defenses 13 / 13, Health 50). The two instructions pull against each other.
- **Suggested action:** ask Lucas (question 7): reword to "playtest values: the Standard's defaults are the measure; the rest may move".

**P-046** [certain]
- **Where:** `foundry/foundry-backlog.md:444` (open: "The NPC Builder tab still works on the old rating tables ... ratings, roles and pricing are open boxes") and `:230` (open: "The NPC Builder on the ratings and roles"), `:580` ("left: group 5, the NPC Builder after Lucas's Bestiary rebuild"); `HANDOFF.md:57`; `MASTER-PLAN.md:19`.
- **What / why:** one piece of work listed three times in the backlog; `:444`'s reason ("open boxes") is no longer true. The work itself is still open (the Builder is on the old tables).
- **Suggested action:** keep `:230`, close `:444` and `:580` into it.

**P-047** [certain]
- **Where:** `book/sim-brief.md:3` ("SIM-1 is built ... SIM-2 to SIM-4 are not") against `book/ruler/sim/README.md:3` ("The four parts are built"); `book/sim-brief.md:3` ("in `tools/knowledge.py` DESIGN_DOCS": no such file), `:31-42` (pack R's rules "as the default": the Reaction AP, the unused AP's Guard, an Opportunity Attack for every creature, "Stage 2 and 3 builds on the Modifier track"), `:115` (`book/ruler/stage0.md`), `:137` ("Stage 1 and later (the same engine runs them when their cards exist)"); `book/ruler/sim/README.md` throughout (Opportunity Attack 8 times, the turn budget, the old Bestiary).
- **What / why:** the SIM is frozen on the old rules by decision (core-rework O7; `HANDOFF.md:56, 59`), so its two documents describe a retired game. They are honest about being the SIM's, but neither carries a "frozen" line at the top, and the brief contradicts the README.
- **Suggested action:** a first line on both: "frozen since 2026-11-21 on the rules of 2026-11-12; nothing here is today's game"; fix the SIM-2 to SIM-4 sentence.

**P-048** [certain]
- **Where:** `foundry/foundry-backlog.md:1232-1244`, "The basic mechanics (code, no settings)": "4 AP and the Reaction AP ... the kept AP as Guard ... the 3 Strikes"; "the species' bonuses, the Stage steps"; "Opportunity Attack prompts ... Immobilized's DC ... Hazardous Terrain regions (hazard.mjs)"; "Mastery gain on a Tier 3 and the Weapon Techniques at 3"; "builds every Action, Feature, Talent, Technique ... a card's automation is its `foundry` block (settings ...)". And `:1247-1262`, "Known limits": "valued conditions (Empowered, Enfeebled)", "Empowered N and Enfeebled N", "the Hide rules are still to be written", "Flanking is SWADE-style ... at most 2".
- **What / why:** reads as the list of what the code does today, but describes the system of early November: Reaction AP and kept-AP Guard gone (v0.0.535); Opportunity Attack set aside (2026-11-12); the Immobilized DC replaced by the Action DC (2026-11-20); `hazard.mjs` deleted (CLAUDE.md's list); Mastery is +1 for a won encounter; automation is `rules[]`; Enfeebled left the game; Hide is written (v0.0.513); Flanking is a flat 1 Field Boon (v0.0.506).
- **Suggested action:** move both sections to `archive/old-notes/`, or rewrite from the code.

**P-049** [judgment]
- **Where:** `book/ruler/README.md:25-566`: about 540 lines under "Historical Notes (Frozen SIM & Pack R)" in the README of the live ruler: 5 AP, DE, Opportunity Attack (27 times), Double Shot, Rolling Shot, the PC budget, the old Bestiary's Stage fits ("Stage 3 Health fit ... a question for Lucas", `:145`), packs OT, A1, LV, P1, E1, "The scripts in this folder" (`:522`) naming scripts that are in the archive.
- **What / why:** labeled history, and CLAUDE.md says the old scripts are archived, but the text sits in the current tool's README and still asks a question that is moot. About 60 of its file names no longer exist in `book/ruler/`.
- **Suggested action:** move lines 25 onward to `archive/ruler-old/legacy-2026-11/README-history.md`.

---

## 5. Stale state in HANDOFF.md, MASTER-PLAN.md and CLAUDE.md

**P-050** [certain] `HANDOFF.md:23` ("11 Species ... the Talents document is set aside ... 29 open boxes").
- Chapter 11 is Skills (2026-12-03, `18-skills.md`); Species is the Folk document (renamed 2026-12-03). The open boxes count 30 by `[!tbd]` in the chapters today.
- **Action:** rewrite the line.

**P-051** [certain] `HANDOFF.md:11` (playtest 24: "Its mockups are made and decided ... **Nothing is built.**").
- Built in v0.0.613 (`foundry-backlog.md:145`; `MASTER-PLAN.md:28`).
- **Action:** rewrite or remove.

**P-052** [certain] `HANDOFF.md:10` ("367 tests ... Next: Lucas's checklist on v0.0.612 ... then the build pack of MASTER-PLAN section 0"), `:24` ("Next: Lucas's checklist on v0.0.604, then the playtest").
- Both "next" steps are passed (v0.0.613 to v0.0.631; playtests 23 to 25 played). There are 393 test files now.
- **Action:** remove the two "Next" sentences; fix the count.

**P-053** [certain] `HANDOFF.md:27`.
- "PC Health +½ (Paladin 30 / 15, Archer 24 / 12) ... Health a quarter more (Grunt 22, Standard 45, Elite 90)" is the retune of 2026-11-26; v0.0.542 multiplied Health by 1.1 after it (Chapter 14 today: Grunt 24, Standard 50, Elite 99). "The Boss is parked until after playtest 8": playtest 25 is played; MASTER-PLAN 4.1 says the Boss is "much later (Lucas 2026-12-03)". The bands: P-043.
- **Action:** rewrite to today's numbers or point to Chapter 14.

**P-054** [certain] `HANDOFF.md:31-40`, "What is happening now".
- It lists playtests 12 to 19 (to 2026-11-30) as now; playtests 20 to 25 are missing. `:34` "Open for Lucas: what the normal fight's line-up is and what moves" and `:36` "open for Lucas: the bands' edges, and the enemies' damage a turn" were answered by the Encounter Score and the bands (2026-12-01). `:36` has a broken fragment (`... future playtests.**5"); **open for Lucas:**`). `:33` and `:9` both tie the path search to "Foundry's redesign after Stage 0". `:7` is headed "(2026-12-02)" over entries of 2026-12-03.
- **Action:** replace the section with two lines (I4, playtest 26), as the file's own rule asks.

**P-055** [certain] `HANDOFF.md:44` ("His checklist on v0.0.584 to v0.0.588 (`foundry/to-test.md`: 15 tests of v0.0.588 ...)"), `:45` (the answers of 2026-11-29), `:48` (playtests 9 and 10).
- `to-test.md` holds 10 tests, all of v0.0.631. The other two are history.
- **Action:** rewrite "Waiting on Lucas" to what waits today.

**P-056** [certain] `HANDOFF.md:62-79`, "Which file is current, by topic".
- No row for Skills (`book/skills-design.md`, the current pass) or for progression (`book/progression-map/`). The Playtests row stops at 19. The Talents row: P-022.
- **Action:** add the rows; fix the list.

**P-057** [certain] `HANDOFF.md:81` and `MASTER-PLAN.md:36` ("the rest [of magic] after playtest 25").
- Playtest 25 is played (2026-12-03). MASTER-PLAN's own line 33 now says level 1 first.
- **Action:** reword to the real gate.

**P-058** [certain] `MASTER-PLAN.md:9` (section 1.1).
- A 14-line history of playtests 12 to 16 under "Now"; "**Next:** more playtests to set the bands' edges, and Lucas's answer on the normal fight's line-up" was answered on 2026-12-01 (the same file, line 14). The file's own rule: "strike a line when it is done and move it out".
- **Action:** cut to what is open (the classic HP display; the Foundry redesign after level 1).

**P-059** [certain] `MASTER-PLAN.md:35` ("the Bestiary's open rows (section 2: the budget, Speed's price ...); level 1's Skill Talent waits on Skills") and `:38` ("Skills ... open: K7, the book's Skills chapter, Folk features and Art lists").
- Speed's price was decided on 2026-12-03 (line 17 of the same file). The Skills chapter is written (Chapter 11, commits of 2026-12-03) with the first four Skill Talents (K6's first round).
- **Action:** rewrite both items.

**P-060** [judgment] `MASTER-PLAN.md:26-29`.
- Section "0. Before anything is built (2026-12-02)" sits after section 3 and holds only done work plus the real next step (I4, playtest 26), which section 4.1 repeats.
- **Action:** fold it into section 1.

**P-061** [certain] `MASTER-PLAN.md:10` ("5 questions still held") against `HANDOFF.md:40, 46` (B3-033, B3-065 and the reminders B2-008, B2-080: four).
- **Action:** one count in one place.

**P-062** [certain] `CLAUDE.md:16` and `:25` ("332 tests").
- 393 test files today; HANDOFF says 367.
- **Action:** rewrite, or drop the number.

**P-063** [certain] `CLAUDE.md:46`, the Magic paragraph.
- "a brainstorm, nothing in the book yet"; "Where it stands (2026-11-20) ... decisions 1 to 99 ... next for magic, after playtest 6: a playtest kit (one test caster, a few spells)". Chapter 10 (Magic) and the Sorcerer are in the book as a trial (2026-12-01), the kit is built (v0.0.604, v0.0.613) and played (playtests 23 to 25), the record is at decision 138.
- **Action:** rewrite the status sentences.

**P-064** [certain] `CLAUDE.md:36` against `CLAUDE.md:60`.
- Line 36: "The current rules are STYLE-3's ... built in v0.0.387, `tools/build-theme.mjs` ... Mockups first for every surface; nothing is applied to the system until all are done ... Dark or light will be a setting of the system" (the same line also says "no system Theme setting"). Line 60: the Direction 3 architecture (v0.0.543 to v0.0.582) is built, "never add new rules to legacy `styles/system.css` or `tools/build-theme.mjs`".
- **Action:** ask Lucas which paragraph governs; cut line 36 to the taste rules that still hold. (A Foundry look matter, not a game feature; listed because the brief asked for stale CLAUDE.md lines.)

**P-065** [certain] `CLAUDE.md:15` and `:18` name the Talents document and "Techniques, Talents, Opportunity Attack" in `book/cards/set-aside/` correctly; `CLAUDE.md:19` on `foundry/deprecated/` lists only what left on 2026-11-17.
- The Arts, the Escalation Passives and Reckoning went there too in v0.0.507 (`automation-ratings.md:55`).
- **Action:** add them to the line.

**P-066** [judgment] `CLAUDE.md:1-63` has no line on the Skills pass (`book/skills-design.md`), the Folk rename, or the progression map, though each other record has its "read X before any work on Y" paragraph.
- **Action:** add a Skills paragraph when the pass closes.

**P-067** [certain] `book/decided.md` (CLAUDE.md: "the one map").
- `:1, 3, 5`: "2026-11-18 to 20", "decisions 1 to 128", "T1 to T17" (now 138 and T19). `:71`: "Next: the Foundry pack, then playtest 6". `:97`: "The Skills pass: how skill numbers grow; the list (two files disagree: 8 to 12, or 16)" (decided 2026-12-03: K1 to K5). `:102-114`, "decided, not written": Surge, the Save DC, the help Basic Action, [Spell] and the class traits, Mastery's one point, Routine, the retry rule and the Lead Check are now written (Chapters 2, 6, 7, 10, 11, 15); "Hallowed Stance keys on [Paladin, Divine]" is about a removed Passive. `:116`: "Applied to the book on this branch (`claude/loving-heisenberg-8jmq1z`)". `:138`: Skills' current file given as `roleplay-skills.md` (it is `skills-design.md`). `:139`: P-022.
- **Action:** rewrite sections 5 to 8, or ask Lucas whether `decided.md` is still the one map (question 8).

**P-068** [certain] `book/roleplay-skills.md:3` ("Status (2026-11-20): CURRENT for Skills, as proposals ... the list, the numbers and the Skill Talents wait for the D3 Skills session"); `book/rules-backlog.md:482` (open: "ROLEPLAY AND SKILLS: PROPOSALS").
- The Skills pass decided the list, the numbers and the Skill Talents' shape on 2026-12-03 (`skills-design.md`), setting this file's proposal 7 (11 skills, one Attribute each) aside.
- **Action:** mark the file history of the proposals; close `:482` into `:481`.

---

## 6. Backlog items done or dropped (checked in the book or the code)

**P-069** [certain] `book/rules-backlog.md:547` (open: "rename 'Species'? ... No change yet: the book and Foundry say Species until Lucas picks") and `:467` ("CHAPTER 11 (SPECIES) REVIEW ... goes with the open 'rename Species?' item").
- Renamed Folk on 2026-12-03 (`rules-src/11-folk.md`; Foundry's follow-up is `foundry-backlog.md:228`). `:547`'s "Species Talents" is replaced by A3 (a level 1 Folk feature and a Folk Art list).
- **Action:** tick `:547`; retitle `:467` to Folk and point it at A3.

**P-070** [certain] `book/rules-backlog.md:481` ("THE SKILLS PASS ... nothing in the book yet but Chapter 5's paragraph on Skill Talents, Chapter 4's rough Rest and the rename to Folk").
- Chapter 11, Skills, is in the book (2026-12-03: the list, Checks, points, the DC ladder, Routine, the Lead Check, four Skill Talents).
- **Action:** update the item with what is written and what is left (K7, Folk features, the Art lists, Negotiation).

**P-071** [certain] `book/rules-backlog.md:621` ("the basic grapple, the party retry not applied").
- The retry rule ("Trying Again") and the Lead Check are in Chapter 11. The Grab is still not written (`:627` stays open).
- **Action:** update the note.

**P-072** [certain] `book/rules-backlog.md:59` and `:60`.
- The [Basic] trait item is entered twice, both open. It is still not in Chapters 6, 7 or 9 (checked), so it is open: once.
- **Action:** remove one.

**P-073** [certain] `book/rules-backlog.md:265, 266, 267, 281` (open, each "PARTLY: ... Minion ticks open", "open until batches 5 to 7 are done", "the Boss rank, parity ... open").
- Ticks, parity, each creature's Reaction and the Bestiary's numbers are built (Chapter 14; `core-rework.md:224`: "G3, G4, G5, G6 and D8 are built"). Left of all four: the Boss, the Prone audit, the expedition pace, batch 5's rest.
- **Action:** close the four into one line naming what is left.

**P-074** [certain] `book/rules-backlog.md:619` ("about 18 [!tbd] boxes now").
- 30 today. A count kept by hand in a backlog goes stale each pack.
- **Action:** drop the item (INDEX.md lists the boxes).

**P-075** [judgment] `book/rules-backlog.md:468-475, 483` (the chapter reviews of 2026-11-07, nine open "CANDIDATES" items), `:424, 425, 426` (table speed, missing mechanics part 2, armor), `:436` (the expedition loop), `:542` (D2 answers of 2026-10-31: "unlocks at 20+ and Ambidextrous not written").
- Each compares the book of early November (5 AP, "Shot 17, Divine 17" card counts, "Hide / Search ... missing", "save ends" leftovers) with other games. The core rework (2026-11-21) and the Hide package answered parts; nobody has gone through them since the 2026-11-25 audit marked them PARTLY. MASTER-PLAN 4.6 keeps "the chapter reviews" as a later step.
- **Action:** ask Lucas (question 8): keep as the input of the chapter reviews, or re-read once and close what the rework settled.

**P-076** [certain] `foundry/foundry-backlog.md:107-110` (the merge of 2026-12-02: "To check in Foundry ...", "Playtest 24's bugs below ... re-check each on v0.0.612").
- The checklist on v0.0.612 was reported (`:137`: "4 pass, 4 fail") and playtest 24's fixes were built in v0.0.613; `to-test.md` no longer holds those tests. `:108` (Fireblood twice in the HUD) and `:109` (t135 and t162 CHANGED: still 7 "changed" in today's run) may be live.
- **Action:** tick `:107` and `:110`; re-check `:108`, `:109`.

**P-077** [certain] `foundry/foundry-backlog.md:1188` ("left: the Species sheet's restyle and the Folk rename (rules-backlog, still open)").
- The rename is decided; the Foundry work is `:228`.
- **Action:** close into `:228`.

**P-078** [judgment] `foundry/foundry-backlog.md`, the file as a whole: 1,330 lines, 51 open items, about 100 dated sections of which most are "TESTED", "BUILT" or "history" (for example `:642-870`, 30 sections headed "moved to `to-test.md` ... this section is history" or "TESTED at the merge").
- CLAUDE.md calls it "what Foundry must follow" and tells sessions the open lists "are what the next session reads"; the live items are hard to find among the history, which is how P-046's triple entry happened.
- **Action:** ask Lucas (question 8): move every fully ticked section to `archive/old-notes/` and keep one list of the 51.

---

## 7. Records that disagree

**P-079** [certain] The damage pool's letter: `CLAUDE.md:53` ("`[V] 1[W] + [Mod]` ... the old [B] / [M] are still read, don't write them") against `book/rules-src/README.md:32` ("**Write the Body tag on Body damage ([B] 1[W] + [Mod]); there is no default pool.**").
- **Action:** rewrite the README line to [V] / [R].

**P-080** [certain] Modifier growth: `book/rules-backlog.md:329` (Lucas, 2026-11-16: "+1 to one at Stage 1; +1 to both at Stage 2") against Chapter 5 and `rules-src/README.md` (Stage 1 and Stage 3). The 2026-11-25 audit flagged it "to reconcile"; it was not.
- **Action:** falls under question 1.

**P-081** [certain] The Talent anchor: `book/talents-design.md:314` and `decided.md:74` ("a Weapon Attack = 25") against `:318` (re-anchored: "The Weapon Attack is the Basic Attack now"). `CLAUDE.md:47` repeats the +6 anchor without the re-anchor.
- "Weapon Attack" as the name of the basic strike is also still used as current in `book/class-charter.md:57`, `book/cards/README.md:84-98` and `book/rules-backlog.md` open items; the card is Basic Attack since v0.0.480.
- **Action:** one wording pass with P-030.

**P-082** [certain] Minion ticks: 2 in `rules-src/README.md:23`, `bestiary-design.md:38`, `core-rework.md:89`; 3 in Chapter 14, HANDOFF and `goblin-sneak-redesign.md:2`.
- **Action:** with P-040 to P-042.

**P-083** [certain] The SIM's parts built: P-047.

**P-084** [certain] Talents and Stages: `decided.md:58` (T3 "upgrades at each Stage") against T18 ("two at levels 4, 8 and 12"); `talents-design.md:38` ("Level 4: a Stage Talent") against T6 / T18 (gone). Inside one file, older sections were not updated when later decisions replaced them.
- **Action:** with P-001 and P-003.

**P-085** [judgment] Who the Arts belong to: `class-charter.md` (a class's), `rules-backlog.md` "ARTS WILL LIKELY RETURN" (2026-12-01: a class gives them), `skills-design.md:52` (2026-12-03: skills and Folk; "This replaces the 2026-12-01 direction"). Chapter 5's level 3 row already says "an Art".
- **Action:** mark the two older places superseded by A1.

---

## 8. Dangling references (a current file points to a file or tool that is gone)

**P-086** [certain] Moved to `archive/ruler-old/legacy-2026-11/` but cited at the old path as a live source:
- `book/ruler/pc-budget.md` or `ruler/pc-budget.md`: `book/cards/README.md:82, 165, 174`; `book/talents-design.md:267, 314, 318`; `book/core-rework.md:111, 221`; `book/cards/sorcerer-redesign.md:76`; `book/cards/talents-playtest.md:34`; `book/cards/archer-redesign.md:33`.
- `book/ruler/reactions.md`: `book/class-charter.md:96` (rule 3: "look at what the ruler has measured"); `book/reactions-design.md:5, 244`; `book/cards/archer-redesign.md:318`.
- `book/ruler/econ.mjs`: `book/items-economy.md:3`. `book/ruler/prices.md`, `worth.json`: `book/cards/README.md:176`; `foundry/foundry-backlog.md:120, 1202`.
- `ruler/fight-identity.mjs`, `ruler/benchmark.mjs`: `book/rules-backlog.md:234`; `book/cards/grave-wisp-redesign.md:19`; `book/cards/ogre-chieftain-redesign.md:16`. `book/ruler/bows.mjs`: `book/cards/bows-redesign.md:32`.
- `book/ruler/stage0.md`, `report.md`, `maps.md`, `areas.md`, `policies.md`, `playtest-4-sim.md`: `book/sim-brief.md` (12 places), `book/ruler/sim/README.md` (15 places), `book/rules-backlog.md:395-420`.
- **Action:** fix the path where the source is still used (the charter's rule 3), or drop the citation with P-030.

**P-087** [certain] Never there or removed:
- `tools/knowledge.py` (`book/sim-brief.md:3`).
- `archive/old-notes/rules-backlog-history.md` (`book/rules-backlog.md:3`: "(not in this bundle)").
- `book/look/book-look.css`, `book/look/mockup.py`, `paladin-by-level.html` (`book/cards/card-look.md:235, 267`).
- `notes.txt` (`book/cards/README.md:214`; `book/cards/bows-redesign.md:5`).
- **Action:** remove the mentions.

**P-088** [certain] `CLAUDE.md:63` names the removed sync scripts ("`Update Foundry.cmd`, `tools/sync-pack.ps1` were removed on 2026-11-26") and `CLAUDE.md:12` the seven deleted legacy Foundry files, both on purpose, as "never resurrect". `foundry/foundry-backlog.md:110, 155, 200` still file open or recent bugs under `hazard.mjs` with a note that it is retired.
- **Action:** none for CLAUDE.md; retitle the backlog bugs to `areafx.mjs` when they are next touched.

**P-089** [certain] Old plan labels used as if current: "D2, D3, D4, then X" (`foundry/foundry-backlog.md:1219`), "the D3 Skills session" (`book/roleplay-skills.md:3`), "(D3)" (`book/class-charter.md:22`), "MASTER-PLAN's D4, taken before D3 Skills" (`book/magic-design.md:5`), "MASTER-PLAN item 5" (`book/cards/paladin-redesign.md:1`), "HANDOFF 'Next', step a; MASTER-PLAN 1.1" (`book/reactions-design.md:5`), "MASTER-PLAN 4.2" (`HANDOFF.md:24`, `sorcerer-redesign.md:3`: still right).
- The D-labels are the plan archived on 2026-11-25.
- **Action:** reword when each file is next touched.

---

## 9. Unsure

**P-090** [judgment] `book/rules-backlog.md:439` and `MASTER-PLAN.md:9` ("Waiting its turn: the classic HP display (Lucas, 2026-11-07)").
- Open for four weeks; twenty playtests since with no mention. Still wanted?

**P-091** [judgment] `foundry/foundry-backlog.md:448` ("An NPC's Escalation ... Lucas, 2026-11-25: 'They might have'; nothing is written yet").
- Chapter 14's Elite has "an Encounter Action of its own" and no Escalation; `core-rework.md:96` (G10) still keeps "Elite Escalation" aside. Dropped or parked?

**P-092** [judgment] `book/magic-design.md` and `book/decided.md:13` on Mastery ("Ranks at 10, 20, 30, 45, 60 Mastery; rank 6 is the cap"; "one point an encounter").
- Mastery's ladder is the weapons' (Chapter 15, 2026-11-16). `foundry-backlog.md:135` says "Mastery for magic is not written". Is the 10 to 60 ladder for Paths still the plan, or an idea like the Stages?

**P-093** [judgment] `book/ideas/expedition-loop.md` ("candidate proposal ... nothing decided") while `MASTER-PLAN.md:40` says "the rest of the expedition loop after real play" and `rules-backlog.md:436` says Escalation 1 + Momentum is applied.
- Part of an "idea for much later" file is in the book; the file does not say which part.

**P-094** [judgment] `HANDOFF.md:54` ("The card gallery's reference shots predate the UI overhaul ... all 98 shots differ").
- Could not be checked here (the gallery needs a browser run). CLAUDE.md still requires the gallery after every card change.

**P-095** [judgment] `book/core-rework.md:50` (C7 "Wounds ... Later"), `:51` (C8 the expedition pace "Open (batch 7)"), `MASTER-PLAN.md:24` ("the Modes at the class passes (H3)").
- H3's Modes were the Arts' (removed), so "Modes at the class passes" may have nothing left to do. Wounds and the pace: still planned, no date.

---

## Summary

| Theme | Findings | IDs |
|---|---:|---|
| Upper Stages | 14 | P-001 to P-014 |
| Daily, old frequencies and the old economy | 7 | P-015 to P-021 |
| Old cards, classes, Arts, Techniques, old Talents | 18 | P-022 to P-039 |
| Old Bestiary numbers and rules | 10 | P-040 to P-049 |
| Stale state in HANDOFF, MASTER-PLAN, CLAUDE.md, decided.md | 19 | P-050 to P-068 |
| Backlog items done or dropped | 10 | P-069 to P-078 |
| Records that disagree | 7 | P-079 to P-085 |
| Dangling references | 4 (about 70 paths) | P-086 to P-089 |
| Unsure | 6 | P-090 to P-095 |
| **Total** | **95** | |

Of the 95: 64 [certain], 31 [judgment] (all 14 Upper Stages findings are [judgment]: see the note at the top).

### Questions for Lucas

1. **The upper Stages.** T18 (class upgrades two at levels 4, 8, 12), K3 (skill caps +3 from level 4, +4 from level 12), A2 (Arts at levels 3, 7, 11, 15), Chapter 5's Stages table and the Apex at level 4 were all written as decided on 2026-12-03. Does "we only have the idea of increasing stuff" replace them? If yes, what stays written: levels 1 to 3 only, with one line that numbers and options grow later?
2. **Arts.** With A1 (skills and Folk), is the class charter's Art (a class card at levels 1 and 3) dead for good, and does level 3's "an Art" stand while levels 7, 11, 15 become ideas?
3. **The four playtest Talents** (Take Aim, Cold Domain, Shared Burden, Ricochet): made for level 4 builds that are deleted, one for an Archer who is now a Sorcerer. Keep as current, or move to history with the other Talent batches (and out of the compendium)?
4. **`book/cards/README.md`, "Writing cards with Lucas":** CLAUDE.md makes it required reading, and its 35 rules teach from deprecated cards and retired Foundry fields. Archive it and keep a short list of the rules that still hold?
5. **The class charter's top half and the PC budget:** rewrite both to today's class shape (no Arts, no Passives, the 2026-11-27 economy), or archive them and keep only the 23 "Rules learned" and the 100-point scale?
6. **`book/items-economy.md`** is next after Skills in MASTER-PLAN. It is built on three Stages, DE prices, the Breather and the Reaction AP. Re-read it with you before use, or treat it as ideas only?
7. **CLAUDE.md's Bestiary line** ("Chapter 14's ... numbers are placeholders: never argue from one") against "price against the Standard": which wording do you want?
8. **Housekeeping, three yes / no:** (a) is `decided.md` still "the one map", to be brought up to date, or does HANDOFF's table replace it? (b) move the fully ticked sections of `foundry-backlog.md` and the ruler README's 540 history lines to `archive/`? (c) the chapter reviews of 2026-11-07 and the other old "CANDIDATES" items: keep open, or re-read once and close what the rework settled?
