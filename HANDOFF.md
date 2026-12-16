# 2d12: project handoff (the current state only)

Read `CLAUDE.md` first, then this file, then `MASTER-PLAN.md` (the order of what is left).

**Keep this file to one screen: at most 55 lines and 4,500 characters.** Replace a line when it stops being true; never add a dated entry on top. What a version did is its changelog entry (`foundry/twod12/docs/reference.md`). This file as it stood until 2026-12-09, word for word: `archive/old-notes/HANDOFF-to-2026-12-09.md` (before that: `HANDOFF-to-2026-11-25.md`).

## Now (2026-12-16)

- **Foundry v0.0.793** (`pack-armors`: the armor pass, P3-P5 and the 17 armors as rules; the armor Reactions gone; 792: Climb rolls Athletics; 791: movement modes): Effect redesign (`fx-redesign/final-spec.md` 6) done through stage 7 (Reactions). Armor pass (`armor-pass-plan.md`): P1-P5 built; left: Drop Prone, Grab, the willing rule. Stacking, audits (778-781); [Chain] (783-785); Party 1 (787-789); auto-checklist (`checkauto.mjs`). Old worlds break: v0.0.793 needs a new world.
- **The token trim** (2026-12-09, `token-trim-plan.md`): CLAUDE.md a short core plus `.claude/rules/*.md`; the doc-budget test keeps sizes.
- **Next:** checklist "Now" (`Run all` / `Stage`, the armor tests first); P1b (`p1b-plan.md`); the armor pass's last step (Drop Prone, Grab, willing); the core theme.
- **The book:** Chapters 1 to 9 (Core Rules), 10 Magic (a trial), 11 Folk, 12 Paladin, 13 Archer, the Sorcerer (level 1), the Scoundrel, 14 Bestiary, 15 Gear (armor as 17 passives, 2026-12-14). Only Stage 0 (levels 1 to 3) is written. Eight HTML documents; Talents set aside. The build: 0 unresolved refs.
- **Every number in the Bestiary is a playtest value.** The normal fight is about 3 rounds; a Rally Point heals a third of the Health Pool; a Minion has 3 ticks. The bands' edges wait on playtests (`book/bestiary-design.md`, "The bands after playtest 16").

## Waiting on Lucas

- P1b's window: A or B (`foundry/mockups/p1b-check-window/`); the rest of P1b is built on `pack-p1b`, unreleased until the window follows his pick.
- His checklist (`foundry/to-test.md`); Rooted Line on its user too (the card says so: keep it?).
- The shared Encounter and Daily uses (Zenith): his open answers (`book/rules-backlog.md`, "SHARED ENCOUNTER AND DAILY USES").
- Much later ("so specific"): an NPC losing its weapon (`book/bestiary-design.md`, "An NPC losing its weapon").

## Known to be broken or behind

- The card gallery's reference shots predate the UI overhaul: all 98 differ (`node tools/gallery/shoot.mjs --update` once the look is settled).
- The SIM (`book/ruler/sim/`) is frozen on the old Bestiary's tables and the old economy (its README, "Known to be behind"); the deterministic Ruler is live on today's rules.
- Three creature cards leave something by hand: Pass Through, Hurled Goblin, Crushing Grip (`foundry/automation-ratings.md`).

## Which file is current, by topic

| Topic | The record | Also |
|---|---|---|
| The order of work | `MASTER-PLAN.md` | `book/core-rework.md` section P |
| Rule decisions, logged | `book/rules-backlog.md` | |
| What Foundry has left | `foundry/foundry-backlog.md` | the changelog: `foundry/twod12/docs/reference.md`; the checklist: `foundry/to-test.md` |
| The Bestiary | `book/bestiary-design.md` | each creature: `book/cards/*-redesign.md` |
| Reactions | `book/reactions-design.md` | |
| Classes and cards | `book/class-charter.md`, `book/cards/README.md`, `book/cards/card-structure.md` | the cards: `book/cards/stage0/` |
| Weapons, armor, shields | `book/cards/bows-redesign.md`, `swords-redesign.md`, `knives-redesign.md`, `armor-redesign.md`, `shields-redesign.md` | every other weapon is a placeholder |
| Magic, play outside a fight | `book/decided.md` (the map), `book/magic-design.md`, `book/magic-out-of-combat.md` | guarded: `bash book/tools/guard.sh check` |
| Talents | `book/talents-design.md` | the current cards: `book/cards/talents-playtest.md` |
| Skills | `book/skills-design.md` | |
| The look | `foundry/mockups/style-book.md`, `foundry/mockups/style-audit.md` | `foundry/twod12/styles/STYLE-MAP.md` |
| Playtests | `book/playtest-NN.md` (2 to 6, 8 to 29) | the screenshots: `book/playtest-NN/` |
| Research outside the project | `book/research/README.md` (the index) | |
| The numbers and tools | `book/ruler/README.md` | `foundry/twod12/tools/release-check.mjs` |

Paused, each with its record above: magic's rest, combat Talents (they start at level 2), the core rework's batch 5.

House skills (`.claude/skills/`): `/testpack <branch>`, `/mergepack <branch>`, `/diagnose <bug>`.
