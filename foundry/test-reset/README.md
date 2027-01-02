# The test reset of 2026-12-28

Lucas, 2026-12-27: clear the open tests so the list can start again; automate all that can be, a script for the rest, and a review between the stages.
The 88 tests that stood open in `to-test.md` at v0.1.23 are all here; none was dropped and **none was marked as passed for him**. The reset itself changed nothing in the system's code; the bugs it found were fixed after it, on Lucas's word.

Each sentence of each Expect became a claim with one answer: `code` (a headless check, with a change of the system's code that must turn it red), `script` (only a real Foundry shows it: the live runner reads it), `look` (his eye or ear), `player` (a second person's screen), `stale` (the text was wrong; corrected in `tested-by-code.md`).
Also changed, and not counted as stale: four Setups that said "the same fight" now name it (n998, n956, n963, n977), and the `Rev:` lines are gone (no answer of his is kept for these).
Claims: 757 code, 193 script, 20 look, 7 player, 35 stale.

| Where a test ended | How many | What is left for it |
|---|---|---|
| code | 8 | nothing: t637 answers it before every release (the live report has a line for each too) |
| macro alone | 57 | the live runner's report; nothing to answer (the look of four of them is inside another test's question) |
| eye or ear | 12 | the same, and one short question (two for some): 15 in all |
| second screen | 11 | the same, with a player connected: 17 parts, one of them in an "eye or ear" test |

Their texts are in `tested-by-code.md`. Lucas's own list (`to-test.md`) has two entries: `live-run` and `live-run-player`.

**When his report comes back:** an id with every line PASS, and no SKIP or note that says something wasn't seen, is closed; write it in the review. FAIL: read the part (`live-tests/recipes-<group>.mjs`), decide between a bug of the system (backlog, and a new test) and a bug of the script. BROKE or SKIP: the script's, never his. The first run in a real Foundry will likely need one round of corrections of the scripts: they have only run on a stand-in.

Files: `ledger-<group>.json` (every claim), `bugs-<group>.md` (what was found), `../live-tests/` (the runner, the macro, the recipes).
The 14 certain bugs were fixed in v0.1.24; three tests of them joined `tested-by-code.md` (n1033, n1034, n1035). Lucas answered the 13 doubts on the same day: `pack-answers-13`, v0.1.25 (n1036 joined).

## The 88

The numbers are the claims of each kind. "player" counts the sentences only a second person can answer; the 17 parts on a player's screen read more than those.

| Test | Group | Ended | code | script | look | player | stale | Why, or note |
|---|---|---|---|---|---|---|---|---|
| `fx10-editor` | A | code | 9 | 0 | 0 | 0 | 2 |  |
| `fx11-worn-clock` | A | code | 12 | 0 | 0 | 0 | 2 |  |
| `n971-follow-through` | D | code | 6 | 0 | 0 | 0 | 0 |  |
| `n976-quick-study` | D | code | 8 | 0 | 0 | 0 | 0 |  |
| `n948-half-line` | D | code | 6 | 0 | 0 | 0 | 1 |  |
| `fx10-own-fire` | D | code | 3 | 0 | 0 | 0 | 0 | showed a bug, fixed in v0.1.24 |
| `ash-templar` | E | code | 8 | 0 | 0 | 0 | 0 |  |
| `chain-gm` | F | code | 2 | 0 | 0 | 0 | 0 |  |
| `n1029-init-map` | B | macro alone | 17 | 6 | 1 | 0 | 0 | its look is asked in `n963-combat-window#1` |
| `n986-weapon-look` | A | macro alone | 11 | 3 | 0 | 0 | 0 |  |
| `n987-heckle-pick` | B | macro alone | 11 | 5 | 0 | 0 | 1 |  |
| `n990-order-glance` | B | macro alone | 12 | 5 | 0 | 0 | 0 |  |
| `n993-reaction-offer` | B | macro alone | 13 | 4 | 1 | 0 | 0 | its look is asked in `n998-next-compact#1` |
| `n1016-sheet-theme` | A | macro alone | 6 | 2 | 0 | 0 | 0 |  |
| `fx12-while-it-holds` | A | macro alone | 8 | 2 | 0 | 0 | 0 |  |
| `fx13-item-text` | A | macro alone | 17 | 2 | 0 | 0 | 0 |  |
| `n1031-fall-place` | B | macro alone | 15 | 4 | 0 | 0 | 2 |  |
| `n1001-drag` | C | macro alone | 12 | 4 | 0 | 0 | 0 | showed a bug, fixed in v0.1.24 |
| `n941-order-tabs` | B | macro alone | 9 | 6 | 0 | 0 | 0 |  |
| `n945-overcast-tier` | D | macro alone | 8 | 1 | 0 | 0 | 0 |  |
| `n946-gates` | D | macro alone | 9 | 1 | 0 | 0 | 0 |  |
| `fx10-trail-light` | C | macro alone | 14 | 3 | 0 | 0 | 0 | showed a bug, fixed in v0.1.24 |
| `n1014-fight-2-signs` | B | macro alone | 7 | 3 | 1 | 0 | 0 | its look is asked in `n998-next-compact#1` |
| `n1020-down-window` | B | macro alone | 10 | 4 | 1 | 0 | 2 | its look is asked in `n998-next-compact#1` |
| `n1021-how-demoralize` | D | macro alone | 6 | 1 | 0 | 0 | 0 |  |
| `n1023-one-window-look` | B | macro alone | 5 | 3 | 0 | 0 | 0 |  |
| `n1015-ogre-line` | C | macro alone | 7 | 2 | 0 | 0 | 0 |  |
| `n953-ah-line-cone` | C | macro alone | 11 | 3 | 0 | 0 | 0 |  |
| `n961-over-heads` | C | macro alone | 7 | 2 | 0 | 0 | 0 |  |
| `n964-cone` | C | macro alone | 8 | 3 | 0 | 0 | 0 |  |
| `n969-wolf-back` | C | macro alone | 5 | 3 | 0 | 0 | 0 |  |
| `n989-pew-drag` | C | macro alone | 6 | 2 | 0 | 0 | 0 |  |
| `n974-woven-seal` | D | macro alone | 11 | 1 | 0 | 0 | 1 |  |
| `n977-assess` | D | macro alone | 10 | 1 | 0 | 0 | 0 |  |
| `n979-npc-hands-magic` | A | macro alone | 14 | 3 | 0 | 0 | 0 |  |
| `n928-faint-labels` | A | macro alone | 0 | 5 | 0 | 0 | 0 | contrast on a real screen: nothing for code to read |
| `n984-orc-charge` | E | macro alone | 7 | 2 | 0 | 0 | 0 |  |
| `n954-action-rows` | A | macro alone | 7 | 4 | 0 | 0 | 0 | showed a bug, fixed in v0.1.24 |
| `n1026-stoke-pick` | D | macro alone | 4 | 1 | 0 | 0 | 0 |  |
| `n931-area-air` | C | macro alone | 5 | 3 | 0 | 0 | 1 |  |
| `n938-stoke-resolves` | D | macro alone | 4 | 1 | 0 | 0 | 0 |  |
| `n945-lingering` | D | macro alone | 7 | 1 | 0 | 0 | 0 |  |
| `fx5-zone-light` | C | macro alone | 4 | 2 | 0 | 0 | 1 |  |
| `last-gasp` | E | macro alone | 10 | 2 | 0 | 0 | 2 | showed a bug, fixed in v0.1.24 |
| `w949-sylwen-looks` | A | macro alone | 8 | 2 | 0 | 0 | 1 | showed a bug, fixed in v0.1.24 |
| `n918-sent-button` | A | macro alone | 7 | 1 | 0 | 0 | 1 |  |
| `n920-buttons-everywhere` | A | macro alone | 11 | 2 | 0 | 0 | 1 |  |
| `n877-battering-charge` | C | macro alone | 8 | 2 | 0 | 0 | 0 |  |
| `n936-fundamentals` | D | macro alone | 7 | 1 | 0 | 0 | 0 |  |
| `n898-hex` | D | macro alone | 7 | 3 | 0 | 0 | 1 |  |
| `w949-tirza-looks` | D | macro alone | 6 | 1 | 0 | 0 | 2 |  |
| `n864-squares` | C | macro alone | 7 | 1 | 0 | 0 | 0 |  |
| `n869-heat-haze-cover` | C | macro alone | 8 | 2 | 0 | 0 | 0 | showed a bug, fixed in v0.1.24 |
| `merge-ot-zone` | C | macro alone | 6 | 2 | 0 | 0 | 0 |  |
| `heat-shimmer-damage` | C | macro alone | 5 | 1 | 0 | 0 | 0 |  |
| `ash-acolyte` | E | macro alone | 18 | 4 | 0 | 0 | 1 | showed a bug, fixed in v0.1.24 |
| `ash-priest` | E | macro alone | 11 | 1 | 0 | 0 | 0 |  |
| `n890-priest` | E | macro alone | 16 | 3 | 0 | 0 | 0 |  |
| `n892-templar` | E | macro alone | 15 | 3 | 0 | 0 | 0 |  |
| `n899-not-one-step` | E | macro alone | 14 | 1 | 0 | 0 | 1 | showed a bug, fixed in v0.1.24 |
| `n902-howl` | E | macro alone | 10 | 1 | 0 | 0 | 0 |  |
| `n1032-swap-empty` | B | macro alone | 8 | 2 | 0 | 0 | 1 |  |
| `w949-gm-looks` | E | macro alone | 8 | 2 | 0 | 0 | 1 |  |
| `chain-save-crit` | F | macro alone | 9 | 2 | 0 | 0 | 1 |  |
| `dsn-effects-wait` | F | macro alone | 9 | 2 | 0 | 0 | 1 | showed a bug, fixed in v0.1.24 |
| `n926-look-classic` | A | eye or ear | 4 | 1 | 1 | 0 | 0 | what a drawing depicts is for a person; the script can put the 12 pairs side by side in one window, so it is one answer, not 32 tabs opened |
| `n998-next-compact` | B | eye or ear | 13 | 7 | 1 | 0 | 0 | an opinion of the painted look; the values (place, size, color) are the script's |
| `n956-token-size` | B | eye or ear | 9 | 5 | 1 | 0 | 2 | how much of a painted figure fills a circle is seen, not measured |
| `n963-combat-window` | B | eye or ear | 8 | 5 | 2 | 0 | 0 | an opinion of the painted look; the values (place, size, color) are the script's |
| `n934-classic-hit` | E | eye or ear | 14 | 4 | 2 | 0 | 0 | How a drawing reads is taste; its pictures, size, place and time are checked by code; Whether a time is comfortable is the reader's to say; the time itself is checked by code |
| `n934-classic-tally` | E | eye or ear | 6 | 3 | 1 | 0 | 0 | The colors are a script's; whether they read as metal is his eye's |
| `n880-warn-mark` | D | eye or ear | 3 | 1 | 1 | 0 | 1 | Whether a small mark catches the eye is a judgment; the script gives its color and size |
| `stack-two-auras` | D | eye or ear | 5 | 2 | 1 | 0 | 0 | How faint is enough is a judgment; the script only gives the numbers |
| `w949-paladin-looks` | C | eye or ear | 5 | 2 | 1 | 0 | 0 | only an eye says whether a line stands out among the others |
| `n1004-deafened-look` | D | eye or ear | 5 | 1 | 1 | 0 | 0 | Telling two small drawings apart is a judgment of the eye; the code only proves they are two different files |
| `n935-guitar` | F | eye or ear | 11 | 2 | 2 | 0 | 0 | Only an ear can say it: the test knows which file plays and when, not how it sounds from the speakers; 1 part(s) on a player's own screen |
| `batch-b-motion-perf` | C | eye or ear | 4 | 2 | 2 | 0 | 0 | only an ear can tell; the notes asked of the browser are checked by code; a frame-time number can miss a flicker; frames taken during the pan show it |
| `w949-thaugrim-looks` | D | second screen | 4 | 3 | 0 | 1 | 0 | 1 part(s) on a player's own screen |
| `n939-sustained` | D | second screen | 7 | 0 | 0 | 1 | 1 | 1 part(s) on a player's own screen |
| `w949-ragde-looks` | D | second screen | 7 | 1 | 0 | 1 | 0 | 1 part(s) on a player's own screen; showed a bug, fixed in v0.1.24 |
| `n916-typed-card` | A | second screen | 9 | 3 | 0 | 1 | 0 | 1 part(s) on a player's own screen |
| `n1031-check-player` | F | second screen | 9 | 2 | 0 | 0 | 0 | 2 part(s) on a player's own screen |
| `n1030-init-player` | F | second screen | 7 | 2 | 0 | 0 | 0 | 1 part(s) on a player's own screen |
| `chain-save` | F | second screen | 20 | 2 | 0 | 0 | 3 | 1 part(s) on a player's own screen |
| `chain-order` | F | second screen | 12 | 2 | 0 | 0 | 1 | 1 part(s) on a player's own screen |
| `chain-begin` | F | second screen | 13 | 1 | 0 | 0 | 0 | 1 part(s) on a player's own screen; showed a bug, fixed in v0.1.24 |
| `n832-undo-shared` | F | second screen | 6 | 2 | 0 | 3 | 0 | 4 part(s) on a player's own screen |
| `fx10-players` | F | second screen | 7 | 1 | 0 | 0 | 0 | 2 part(s) on a player's own screen |

## The nine after it (2026-12-31)

Lucas: "Novos testes foram colocados. Automatize eles assim como vc fez com os anteriores." The 9 tests that stood in `to-test.md` at v0.1.80, in three groups: G the first sign in and its switches, H Vigor, Resolve and Grit, I Foundry's interface (`ledger-G.json` to `ledger-I.json`, `bugs-G.md` to `bugs-I.md`, `../live-tests/recipes-g.mjs` to `recipes-i.mjs`). Each is a headless check with its text in `tested-by-code.md`, and live parts for what only Foundry shows; 5 questions are left for his eye or ear. Five bugs were fixed in v0.1.86. Lucas ran the 60 parts on 2027-01-01 and 02, in three runs (v0.1.86, v0.1.89, v0.1.90): all passed, and the list is empty.
