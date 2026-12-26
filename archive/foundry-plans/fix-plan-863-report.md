# Fix plan: Lucas's report of 2026-12-19 (tested on v0.0.863)

**Status: built in v0.0.880** (Batch A, B and the checklist changes of C and D); none of it tried in Foundry yet. The code was checked as it was then (v0.0.879). The 50 passed tests are already off `to-test.md`. Size: S = a few lines, M = several files or async order.

## Batch A: plain bugs (no decision needed)

| # | Item | Cause | Fix | Size |
|---|---|---|---|---|
| A1 | Hide counts tokens out of combat | `hide.mjs hideCandidates` loops over every token on the scene | While a combat runs on the scene, only its combatants count | S |
| A2 | Hammer Then Beak: only "Basic Attack (Blunt)" in the chat | `noroll.mjs inlineUse` drops a second @Use of the same Action (it compares only the name) | Compare the name and the subtype; the Situational tab is B4 | S |
| A3 | Boss Punch: the Boons are not applied by themselves | A damaging Tier applies only its condition chips (`actions.mjs` ~2432), not its @Effect chips | Add `tierEffectChips` there and in the Critical row | S |
| A4 | Boss Punch by hand: the Boons go to anyone targeted | The click on an @Effect sends no targets (`twod12.mjs` ~496), so no aim is set | `who:targets` with no targets uses the card's own targets; the aim is the token Lucas asked for | S |
| A5 | Lay On Hands says "Advance 5" with Speed 4 | The bar shows the card's text; the move itself is already capped at the Speed | The bar and the chip say "up to N" with N = the lower of the two | S |
| A6 | The Speed stepper stops at −6 | `fxsheet.mjs` clamps a Speed amount to −6..6 (Sylwen's Speed is 8 out of an Engagement, so 2 is her floor) | Widen it to −20..20; fix the test's "Speed −5" | S |
| A7 | Pressed stays on when applied without a threat | `unthreatened.mjs` checks only when a token moves or goes down | Also check when such an Effect is created: it ends at once, with its one line | S |
| A8 | Channel Elements shows "1 AP" in the start stack | The Mode card (`artcard.mjs` → `actioncard.mjs costOf`) shows the printed cost, not the free one | Pass the free cost through: "Use · 0 AP" (also for other granted Mode uses) | S |
| A9 | Dying Flare comes after Darting Blade's Evade | The auto Evade starts at the end of the use, before the damage and the Down stack | Start the Evade after the damage lands and any Down stack is done | M |
| A10 | Climbing with the Climb Feature: the Foundry ruler still counts 2 a square | Our cost wrapper adds Foundry's own climb cost first (`move.mjs installDarknessCost`) | Skip Foundry's cost for climb, swim and burrow; our rule decides | S–M |
| A11 | Guard ignored not shown in the roll window | It is worked out only at damage time; "all ignored" shows nothing | A chip in the roll window ("Ignores 2 of its 3 Guard"); the damage row says "Guard (all ignored)" | S–M |
| A12 | Console: "turn log … id does not exist" | The turn log writes to a combatant already removed | Skip a combatant no longer in the combat | S |
| A13 | Console: "RegionBehavior targets: 0 is not a valid choice" | Our Difficult Terrain behavior lists its choices as an array; Foundry's form saves the index | Give the choices as an object with labels | S |
| A14 | Durgan's sheet dark while its config says Light | `theme.mjs` reads the sheet's own theme from a flag V14 may not use, then repaints it dark | Read the theme where V14 keeps it; never repaint a sheet that has its own theme | S–M |

## Batch B: Lucas's answers (2026-12-19)

| # | Item | Answer and fix | Size |
|---|---|---|---|
| B1 | Hacking Draw shows "1 sq." | "I like the Weapon (1 sq.) idea." The HUD shows "Weapon" (it reads no weapon), the sheet and the chat show "1 sq.": one rule in `config.mjs distanceText` for every face: "Weapon (1 sq.)", or "Weapon" when no weapon is wielded | S |
| B2 | A muted ⚠ on a card used against its Requirement | "Icon + hover reason" (the new hover text is allowed; t264 gets it). The reason comes from the card's own Requirement check (`warnOnly`, `targetMeets`), never from a card name; stored on the card model, drawn by every face | S–M |
| B3 | Goblin Shriek behind a wall | "Needs sight": no code change. The card never said "even out of its sight"; only the checklist test did, so the test is rewritten (rx7b-shriek, Rev 2) | S |
| B4 | Hammer Then Beak | "Tab only, any target": an Effect on Aveline grants two uses on the Situational tab (Basic Attack, Blunt, then Pierce); the chat buttons go. The `grants` rule gets a subtype key (a reusable extension: the Effects gate applies) | M |

Lucas also asked how the card knows to write "Judged by you". Answer: not a card-name check. Judge's data has `markKind: "judge"`; `mark.mjs markedWord` and `marks.mjs markLabel` turn the kind into its word from a 3-entry table (judge, bound, other). That table is a fixed list in `module/`, older than `rules[]`; a later cleanup can move the word into the card's data.

## Batch C: answered, no code

- **Seek no longer asks "How far?"**: expected. The HUD's 1 AP / 2 AP Version picks the range; the question shows only from a path with no Version. n847 is deleted (what it tested no longer happens from the HUD).
- **rx7d-code**: the message "within isn't a key of a trigger" is the expected result (Save is off). The test is reworded so the message reads as the outcome; the rest of its steps are still to try.
- **Wounding Shot after moving**: a Requirement only warns, never blocks (Lucas, v0.0.440), and only in a combat on her own turn. Retest that way and look for the warning in the roll window.

## Batch D: needs a run in Foundry to find the cause

- **Cuir Bouilli "didn't work at all"**: the data and the code agree. Most likely it was tried out of combat (the free square comes from the combat's Evade). The test will say "in combat"; if it still fails, paste `game.combat.combatant.getFlag("twod12","ignoreTerrain")` after clicking Evade.
- **Living Stone not offered**: the data looks right. Paste the console line `[twod12 Reactions] damage: offered … blocked …`; it names the failing term. Possible: the Strike didn't reach Health past Guard, Ragde had no AP for 1R, or it was already spent this encounter.
- **Console: CombatTracker `'turn' in undefined`**: nothing of ours passes odd options. A guess: our plain `ui.combat.render()` lands during Foundry's own render. Debounce our renders; tell me if it comes back.

## Order

1. One version for Batch A (A1 to A14), with the checklist changes of Batch C and D.
2. Batch B in the same version (B4 last: it extends the `grants` rule).
