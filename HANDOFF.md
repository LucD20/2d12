# 2d12: project handoff (the current state only)

Read `CLAUDE.md` first, then this file, then `MASTER-PLAN.md` (the order of what is left).

**Keep this file to one screen: at most 55 lines and 6,000 bytes.** Replace a line when it stops being true; never add a dated entry on top. What a version did is its changelog entry (`foundry/twod12/docs/reference.md`). This file as it stood until 2026-12-09, word for word: `archive/old-notes/HANDOFF-to-2026-12-09.md` (before that: `HANDOFF-to-2026-11-25.md`).

## Now (2026-12-30)

- **Foundry v0.1.42** (`pack-level2-review`: 0.1.42 Eclipse; level 2; `pack-live-run-2`: 0.1.30 live runs; `pack-ruler-dice`: 0.1.29 the log's 0-damage line; `pack-answers-13`: 0.1.25; `pack-test-reset`: 0.1.24; `pack-rules-audit`: the audit's rules; `pack-tidy-records`: 0.1.17; `pack-homebrew-guide`: 0.1.16 the guide; 0.1.15 an Effect as a cost; 0.1.14 "they"; 0.1.13 magic on the class sheet; `pack-init-window`: 0.1.12 Initiative; `pack-ruler-dice`: 0.1.11 tied lines; `pack-effects-review`: 0.1.10 class magic; `pack-ruler-dice`: 0.1.9 one Reactions window; `pack-effects-review`: 0.1.8, 0.1.5 the Effects review; `pack-ruler-dice`: 0.1.7 the Down window; 0.1.6 fight 2's notes; `pack-effects-review`: 0.1.3 the review; `pack-ruler-dice`: 0.1.4 [Visual], [Auditory], Deafened; 0.1.2 and 0.1.1 Grabbed and Drag; 0.1.0 Rouse rolls by itself, Stand on an ally; 999 Aid is Rouse, Break Free on an ally; 998 Next turn on top; `pack-weapon-windows`: 997 and 996 hidden names; 994 hidden names in the turn order; 993 when a Reaction is offered; 992 a condition in one click; `pack-ruler-dice`: 991 the Kaela fight's notes; `pack-weapon-windows`: 990 the turn order over the HUD; older: the changelog; notes: `foundry/foundry-backlog.md`, LUCAS'S PLAYTEST NOTES): Party 1 (862-879); 887-904 Ash Cult, armor, Build; 908 Magic step; 924 icons; 926-934 looks; 936-938 book; 937 dock; 939; 963, 966 Order; 943 fixes; 944 HUD; 945-946 spells, Gates, theme (untested: n941-n950); 952 Overcast, Echo; 953, 958, 961, 964 areas; 954 Action rows (n954); 955 tab icons (n926); 965 token size; 957 Hindered X; 947-949 checklist. Open: `foundry/foundry-backlog.md`, THE CLASS PAGES' SYNC. Old worlds: 904, 922, 936, 937, 939, 945.
- **The token trim** (`archive/old-notes/token-trim-plan.md`): CLAUDE.md a short core plus `.claude/rules/*.md`; the doc-budget test keeps sizes.
- **Next:** Bloodied / Strained; icons for the Basic Actions, Weapon Techniques and NPCs; Fights 1 and 3 of the kit; the Settings window; then step 10's rest (`foundry/move-audit.md`); core theme.
- **The book:** Chapters 1 to 9 (Core Rules), 10 Magic (a trial), 11 Folk, 12 Paladin, 13 Archer, the Sorcerer, Scoundrel, Party 1's Weaponmaster, Kineticist, Witch, Talents, 14 Bestiary, 15 Gear. Only Stage 0 (levels 1 to 3) is written. Twelve HTML documents. The build: 0 unresolved refs.
- **Every number in the Bestiary is a playtest value.** The normal fight is about 3 rounds; a Rally Point heals a third of the Health Pool; a Minion has 3 ticks. The bands' edges wait on playtests (`book/bestiary-design.md`, "The bands after playtest 16").

## Waiting on Lucas

- The first sign in window (`pack-first-sign-in`, `foundry/mockups/first-sign-in/`): a mockup, nothing built. Layout A or B, the starting level, which switches come first.
- `pack-level2-review` (level 2): the book, v0.1.31 to v0.1.42 (extensions 1 to 6) done; the rest wait (`foundry-backlog.md`, LEVEL 2).
- The Ruler's packs 6 to 10 (the SIM): build them or not (`book/ruler/stop-1.md`, the end).
- The live runner's last 2 player parts (`foundry/to-test.md`; the 88 old tests: `foundry/test-reset/README.md`); rules on a stretch (backlog).
- The Kineticist's Air Gate: drafts paused until he works on them (`book/cards/kineticist-air-gate.md`).
- Magic: `magic-rules-draft.md`, 12.
- Much later: disarming a weapon (`book/bestiary-design.md`). Not yet: NPC Dominant Damage at Down (`book/rules-backlog.md`).

## Known to be broken or behind

- The card gallery's reference shots predate the UI overhaul: all 98 differ (`node tools/gallery/shoot.mjs --update` once the look is settled).
- **The Ruler:** works on today's cards; the SIM is frozen. Packs 6 to 10 wait.
- Three creature cards leave something by hand: Pass Through, Hurled Goblin, Crushing Grip (`foundry/automation-ratings.md`).

## Which file is current, by topic

| Topic | The record | Also |
|---|---|---|
| The order of work | `MASTER-PLAN.md` | `book/core-rework.md` section P |
| Rule decisions, logged | `book/rules-backlog.md` | |
| What Foundry has left | `foundry/foundry-backlog.md` | the changelog: `foundry/twod12/docs/reference.md`; the checklist: `foundry/to-test.md` |
| The Bestiary | `book/bestiary-design.md` | each creature: `book/cards/*-redesign.md` |
| Reactions | `book/reactions-design.md` | |
| Effects, homebrew rules | `foundry/twod12/docs/EFFECTS-PROTOCOL.md` | the questions: `foundry/effects-review.md`; recipes: `foundry/effects-recipes.md`; the homebrew wiki: `wiki/` |
| Classes and cards | `book/class-charter.md`, `book/cards/README.md`, `book/cards/card-structure.md` | the cards: `book/cards/stage0/` |
| Weapons, armor, shields | `book/cards/bows-redesign.md`, `swords-redesign.md`, `knives-redesign.md`, `picks-redesign.md`, `armor-redesign.md`, `shields-redesign.md` | other weapons: placeholders |
| Magic, play outside a fight | `book/decided.md` (the map), `book/magic-rules-draft.md` (the source), `book/magic-design.md` | |
| Talents | `book/talents-design.md` | the current cards: `book/cards/talents-playtest.md` |
| Skills | `book/skills-design.md` | |
| The look | `foundry/mockups/style-book.md`, `foundry/mockups/style-audit.md` | `foundry/twod12/styles/STYLE-MAP.md` |
| Playtests | `book/playtests/playtest-NN.md` (2 to 6, 8 to 29) | the screenshots: beside it |
| Research outside the project | `book/research/README.md` (the index) | |
| The numbers and tools | `book/ruler/README.md` | `foundry/twod12/tools/release-check.mjs` |

Paused (records above): the core rework's batch 5.

House skills (`.claude/skills/`): `/testpack <branch>`, `/mergepack <branch>`, `/diagnose <bug>`.
