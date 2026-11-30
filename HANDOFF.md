# 2d12: project handoff

A homebrew tabletop RPG (the "2d12 system") and its Foundry VTT V14 system. **Read `CLAUDE.md` first** (the rules of work, the commands, the layout), then this file (where things stand), then **MASTER-PLAN.md** (the order of what is left).

**Rewritten 2026-11-25 as the current state only** (the cleanup audit, pass 2). The dated log this file carried from v0.0.208 to v0.0.519 is in `archive/old-notes/HANDOFF-to-2026-11-25.md`, word for word; what each Foundry version did is in `foundry/twod12/docs/reference.md` (Changelog). **Keep this file short: replace a line when it stops being true, don't add a dated entry on top.**

## Where things stand (2026-11-28)

- **Foundry: v0.0.587** (2026-11-30, branch `pack-rally-third`): **`pack-ui-overhaul`'s cleanup (its v0.0.586: dead code out, colors to `UI_HEX` / `--ui-*` tokens, rules moved from `theme.css` into the modular stylesheets, `styles/STYLE-MAP.md`) merged with v0.0.583 to v0.0.585**, which v0.0.586 had been released without. One code conflict (the Recovery tab's cards), one lost style restored (the archived log's "Copy log" bar). Before it: v0.0.585 **a Minion has 3 ticks**; v0.0.584 an Area Action takes no Bane for a target Engaged with another, the late regain's cause, the Reactions message's null error; v0.0.583 a Rally Point heals ⌈Health Pool ÷ 3⌉.
- **The book:** Chapters 1 to 9 (Core Rules), 11 Species, 12 Paladin, 13 Archer, 14 Bestiary, 15 Gear; six HTML documents; the Talents document is set aside. Only Stage 0 (levels 1 to 3) is written. `python3 build_rules.py`: 0 unresolved refs, 24 open boxes.
- **The core rework** (`book/core-rework.md`, section P is its order): batches 1 to 4 built. Batch 5 (Escalation): the first step is built (no Arts, no Escalation Passives, the Escalation Die dE, Steady Draw's 2dE); the rest waits (Lucas: no extra levels until level 1 feels good). Batches 6 and 7 are the Bestiary.
- **The Bestiary** (`book/bestiary-design.md`): rebuilt from the ground up. Decided and in the book as playtest rules: the normal fight (CV 100 a PC, under "Building an encounter"), the four ranks' defaults (Minion with ticks, Grunt, Standard, Elite; an NPC's other Actions have no default shape, only reference numbers, since Lucas's review of 2026-11-26), and four creatures, one a rank (Goblin Sneak, Grave Wisp, Orc Warrior, Ogre Chieftain). **Retuned after playtests 8 to 10 (Lucas, 2026-11-26; `bestiary-design.md`, the last section):** the normal fight lasts 3 to 4 rounds; PC Health +½ (Paladin 30 / 15, Archer 24 / 12); enemy damage about ×2.36 (a Standard's Basic attack 2 + 1d10! / 8 + 1d12!, a Minion's and a Grunt's 1d10 / 2 + 1d12) and Health a quarter more (Grunt 22, Standard 45, Elite 90); Judge has no damage reduction; Feint's Tier 2 is 1 Boon and its Tier 3 2 Boons; NPCs have no Rally Points. **The designers' measure of a fight** (its cost in Rally Points a PC, and its Downs; Easy up to 1¼, Normal up to 2, Hard up to 3, Deadly above 3) **is in the record, not in the book** (Lucas, 2026-11-26: "a designers thing only"; `bestiary-design.md`, "The designers' measure of a fight, out of the book"); the Encounter Log uses it. **The Boss is parked until after playtest 8. Every number is a playtest value.**
- **The Hide package** (Hide, Sneak, Seek, Point Out; v0.0.513 to v0.0.518): in the book and in Foundry, tested by Lucas.
- **Playtests 8, 9 and 10 are played** (the same fight three times); playtest 8 (Lucas, solo, on v0.0.519; the record and Claude's report: `book/playtest-8.md`): the four pregens against the four new creatures (CV 410), over in round 2, no Down, 1.3 Rally Points a PC (normal). Its numbers changed only after playtests 9 and 10 (v0.0.527; `rules-backlog.md`, the top entry). Its two clarifications are in Chapter 2 ("At its moment", "Entering a Square"). Found: the Situational tab's moving buttons (built in v0.0.529, rule A of `foundry/mockups/sit-fixed/`) and the Encounter Log's mistakes (`foundry-backlog.md`, "PLAYTEST 8 PLAYED").

## What is happening now

1. **Playtest 12 is played** (`book/playtest-12.md`: "Much much more interesting"; 2.5 rounds, 1.8 Rally Points a PC). Its notes are built (v0.0.541: the Foundry bugs, the Charge, Snap Shot, Hurled Goblin, the Arms Modifier); the path search and Push's Tab wait for Foundry's redesign after Stage 0. **The fight's length is decided and built** (v0.0.542; `book/bestiary-design.md`, the last section: Health ×1.1, damage ×0.9, expected about 2.75 rounds at about 1.8 Rally Points a PC). **Playtest 13 is played** (`book/playtest-13.md`; Lucas: "I think we nailed it"): 3.0 rounds, 1.7 Rally Points a PC, 0 Downs; its two Reaction bugs fixed in v0.0.543 (Backhand's damage on the selected ogre, Dying Flare aimed at the wisp).
2. **Playtest 14 is played** (`book/playtest-14.md`, sections 6 to 10; 2026-11-30): three Orc Warriors and two Grave Wisps at a ford (CV 400): about 3.25 rounds, **4.1 Rally Points a PC (Deadly)**, 1 Down, on ordinary dice. Claude's estimate (2 to 2.3) was wrong: by the count in `book/bestiary-design.md` ("Playtest 14 against the decisions"), 3 Standards and 2 Grunts (and the book's "one Standard a PC") cost about 2.5 to 3 on average dice, against about 2 for the line-up of playtests 8 to 13. **Open for Lucas:** what the normal fight's line-up is and what moves (the Standard's damage, CV, the Reactions, or the bands). His four Foundry notes: `foundry/foundry-backlog.md`, "PLAYTEST 14"; his two ideas (Harrying Shot's Piercing, an Incorporeal Tag): `book/rules-backlog.md`, "FOR LATER (playtest 14)".
   **Playtest 15 is played** (`book/playtest-15.md`, sections 6 to 9): the Elite with fodder (CV 390), about 3.75 rounds, **3.8 Rally Points a PC (Deadly)**, 1 Down; luck both ways (the party 11.3 a turn, the ogre 31 a turn). The count matches once the party's real damage is used. **Strafe was played at one target in every playtest so far** (Lucas's note; it targets up to three): the party's damage is a little understated. **Next check:** four Orc Warriors (the book's own normal fight), Strafe at three targets.
   **Playtest 16 is played** (`book/playtest-16.md`): four Orc Warriors on an open field (the book's normal fight), Strafe at three targets: 3.0 rounds, **2.6 Rally Points a PC (Hard)**, 0 Downs, on about ordinary dice, the count's number exactly. **Lucas: "this should be considered a Deadly fight [...] almost a ceiling difficulty"** (decided; the new edges proposed, not built: `book/bestiary-design.md`, "The bands after playtest 16"). So the book's normal fight is Deadly on ordinary dice; **the length stays at about 3 rounds** (Lucas: "no need to increase to 3.5"), and **a Rally Point now heals a third of the Health Pool** (v0.0.583; Lucas: "Lets do 1/3, no HP increase and let future playtests dictate it"): no enemy or PC Health change; playtest 16 reads about 2.0 in the new unit. **The bands' edges wait on future playtests.**5"); **open for Lucas:** the bands' edges, and the enemies' damage a turn (about ×0.6 brings the normal fight to 1½).
   **Playtest 17 is played** (`book/playtest-17.md`): three Goblin Sneaks, two Grave Wisps, one Orc Warrior (CV 290) on the second map: 0.9 Rally Points a PC (Easy), the count's number again; Strafe at three targets swept the Minions (two Strafes for all three).
   **Playtest 18 is played** (`book/playtest-18.md`): playtest 15's line-up again, the first fight with a Rally Point of a third: 1.1 Rally Points a PC (Easy; the ogre rolled low), 0 Downs; the Minions did nothing again, so **a Minion now has 3 ticks** (v0.0.585). Open: Aveline's AP at the round 2 wrap, and round 1's AP in the log (`foundry/foundry-backlog.md`, "PLAYTEST 18").
   **Playtest 19 is played** (`book/playtest-19.md`): the same line-up with 3-tick Minions: 1.6 Rally Points a PC (Normal), 0 Downs; the goblins acted and ate AP. Lucas's 17 Foundry notes are logged, **not built until he says** (`foundry/foundry-backlog.md`, "PLAYTEST 19"). His initiative question answered (section 4: side initiative with chosen order fits, full popcorn doesn't; nothing decided).
3. **The cleanup audit** (`book/audit-2026-11-25/`): answered and applied (the book; Foundry v0.0.520 to v0.0.527); its held questions are answered but B3-033 / B3-065 (much later) and the reminders B2-008, B2-080.

## Waiting on Lucas

- His checklist on v0.0.584 to v0.0.587 (`foundry/to-test.md`: `ui-cleanup`, `minion-three`, `area-engaged`, `regain-found`; `ans-reload` and `bp-log` failed on the UI overhaul's look, `foundry-backlog.md`, the top section).
- His answers of 2026-11-29 are applied or recorded (`book/rules-backlog.md`, the top entry): Claude's earlier choices kept; the sit-fixed mockup's and the breakdown's questions go to his UI remake in another chat. The rest of the Actions review (Demoralize's Tier 3, the Minor enemies' die, Crack the Ground, Shiv's Advance) is not applied: the answers stand in `book/cards/review-2026-11-27/answers.md`. The Encounter Log's fixes (playtest 8): partly built (v0.0.532, v0.0.582); the rest in `foundry/foundry-backlog.md`.
- The cleanup audit's held questions (`work-order.json`): B3-033 / B3-065 held for much later; B2-008 and B2-080 stay reminders.
- An NPC losing its weapon (B3-033, B3-065, B3-069), with the loot sentence: **much later** (Lucas, 2026-11-28: "so specific"). Claude's proposal (not decided) in `book/bestiary-design.md`, "An NPC losing its weapon".
- **Playtests 9 and 10 are played** (the three fights together: `book/playtest-10.md`, section 1: the party deals 16 a turn, about 2.3 rounds, about 1 Rally Point a PC, no Down, class cards take a fifth). **His decisions on them are applied** (v0.0.527, above); the class margin is now his class Actions' pass ("I will rebalance the classes actions"), after the next playtest.
- On watch: Crack the Ground (its Tier 1 now averages 33).
- The older list of open items that stood here was not checked line by line: it is in the archived copy.

## Known to be broken or behind

- **The card gallery's reference shots predate the UI overhaul:** on `pack-ui-overhaul` (and so on main) all 98 shots differ from the new look; left for that branch to update (`node tools/gallery/shoot.mjs --update` once its look is settled). The rule changes of v0.0.582 (the Self trait, Wounding Shot) show in the same shots.

- The ruler and the SIM (`book/ruler/sim/`) are frozen on the old Bestiary's numbers, on their own copy of the old tables (`book/ruler/sim/tables.mjs`, `npcbudget.mjs`); `node book/ruler/spec.mjs --check` prints "ok".
- The NPC Builder tab still works on the old rating tables; the four new creatures use typed numbers.
- Three creature cards leave something by hand: Pass Through, Hurled Goblin, Crushing Grip (`foundry/automation-ratings.md`).
- The SIM still plays the old economy (the Reaction Point, the Guard of unspent AP, the 1 and 2 Banes of a repeat: it calls `roundrules.mjs atWillBanes`, left as it was); the new rules are `regainAP`, `atWillRepeat` there, for when it is unfrozen. It does read the new Favored / Doomed rule (`calc.mjs bbResolve`), so its reports would move if rerun.
- The late regain's cause is not found (v0.0.582 catches it at the next turn change and writes the hook's prior state to the console; that line, if it shows, says why). The Encounter Log still misses a turn's "[AP 4/4]" now and then and writes some results before their Action (`foundry/foundry-backlog.md`, "PLAYTEST 8 PLAYED").

## Which file is current, by topic

| Topic | The record | Also |
|---|---|---|
| The order of work | `MASTER-PLAN.md` | `book/core-rework.md` section P |
| Rule decisions, logged | `book/rules-backlog.md` | |
| What Foundry has left | `foundry/foundry-backlog.md` | the changelog: `foundry/twod12/docs/reference.md`; Lucas's checklist: `foundry/to-test.md` |
| The core rework | `book/core-rework.md` | |
| The Bestiary | `book/bestiary-design.md` | each creature: `book/cards/*-redesign.md`; research: `book/research/monster-building.md`, `enemies-at-the-table.md`, `encounter-difficulty.md` |
| Reactions | `book/reactions-design.md` (level 1 built in v0.0.535) | research: `book/research/reactions.md`, `dc20.md`, `action-economy.md` |
| Classes and cards | `book/class-charter.md`, `book/cards/README.md`, `book/cards/card-structure.md` | the cards: `book/cards/stage0/` |
| Weapons | `book/cards/bows-redesign.md`, `book/cards/swords-redesign.md` | every other weapon is a placeholder |
| Magic, play outside a fight | `book/decided.md` (the map), `book/magic-design.md`, `book/magic-out-of-combat.md` | guarded: `bash book/tools/guard.sh check` |
| Talents | `book/talents-design.md` | the current cards: `book/cards/talents-playtest.md` |
| The look | `foundry/mockups/style-book.md`, `foundry/mockups/style-audit.md` | the Situational tab's fixed buttons: `foundry/mockups/sit-fixed/` |
| Playtests | `book/playtest-2.md` to `playtest-6.md`, `playtest-8.md` to `playtest-13.md`; `playtest-14.md` (a different encounter, played 2026-11-30); `playtest-15.md` (the Elite with fodder), `playtest-16.md` (four Orc Warriors), `playtest-17.md` (CV 290 on the second map), `playtest-18.md` (the Elite with fodder again, a Rally Point of a third), `playtest-19.md` (the same with 3-tick Minions; all played 2026-11-30) | playtest 7 has no file of its own: its notes are `foundry/foundry-backlog.md`, "PLAYTEST 7" |
| Research outside the project | `book/research/README.md` (the index) | |
| The numbers | `book/ruler/README.md` | `book/ruler/benchmark.mjs`, `fight-identity.mjs` (the Bestiary's counts) |

Paused, each with its record above: magic (the skeleton is done; next, a playtest kit), Talents (restarted for the four playtest PCs, T15), the weapon line.

## Starting a session

A new Claude Code session: "Read HANDOFF.md and MASTER-PLAN.md and run <the pack>". One pack a session. Design and mockups happen in Claude Code too.
