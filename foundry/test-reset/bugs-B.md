# Group B: what the tests found

No certain bug: every check of the group is green. The two below may be on purpose, so no check is red for them.

## For Lucas to decide

**Lucas answered on 2026-12-28 (branch `pack-answers-13`, v0.1.25):** 1, he plays that turn with 3 AP, as the book says; 2, the window of an Action with one Version says that its AP are missing.

### 1. A creature healed back up plays its next turn with 3 AP

- What: Durgan is Down and Dying, his turn ends, then he is healed and gets up. His next turn begins with 3 AP, not 4; the one after it has 4. The test's Expect (n1031-fall-place, step 3) says 4 AP.
- Where: foundry/twod12/module/combat.mjs:394-403 (`regainAtTurnEnd`): the AP come back at the end of a turn, less Slowed, and Dying is Slowed 1. Nothing gives the AP back when Dying ends (foundry/twod12/module/twod12.mjs, `registerDeadHooks`, takes the statuses off; module/down.mjs `syncDownSlowed` the Slowed).
- For it as it is: the book. "You decrease the AP you regain at the end of your turn by the value" (book/rules-src/08-conditions.md:145; also 02-turns.md:90). So the Expect looks wrong, not the code. "Getting Back Up" (04-health.md) says nothing of AP.
- How to see it: `node foundry/twod12/tools/tests/checklist/n1031-fall-place.mjs`, the NOTE after step 3. In Foundry: the same steps, and look at his AP as his turn begins.
- The question: does a creature that gets up between its turns get the lost AP back, or does it play that turn with 3?

### 2. An Action with one Version, used with too few AP, says nothing

- What: with 0 AP, Durgan's Basic Attack opens its roll window with no word about the AP, rolls, and his AP stay 0. With two or more Versions, the one he can't pay is struck in the window. Shake Off, used at once, still asks ("Use it anyway").
- Where: foundry/twod12/module/rolldlg.mjs:849 (the Versions' row is drawn only for two or more) and the warnings above the bottom bar in the same `dialogHtml` (a spent Frequency, a missing rank, a target out of reach: not the AP). `warnings()` at rolldlg.mjs:274 has the AP line, and nothing draws it. module/actions.mjs:1457 goes on without a question because "the roll dialog already warned about the AP".
- History: v0.0.293, Lucas: usable when not allowed "with just a warning". v0.0.370 took the yellow warning out of the window (Lucas's list); the changelog's reason, "the struck Version still says it", holds only with two Versions. v0.0.460 brought the other warnings back, not this one.
- How to see it: in Foundry, a fight, Durgan's turn, his AP set to 0, use Basic Attack.
- The question: should the window say it for an Action with one Version, or is silence what was meant?

## Texts of to-test.md that were wrong from the start

- n1031-fall-place, step 1: "take Durgan's Vigor to 0" only makes him Bloodied. Deal damage until his Health Pool is full.
- n987-heckle-pick, step 3: most Actions open their own window and don't ask about the AP. Shake Off does ask.
- n956-token-size, step 3: with one target the roll window has no picture. Step 4: Lay a Hex targets You; the mark comes with the next [Spell].
- n1020-down-window, step 2: the window has no ×. Step 3: Lethal damage makes him Dying, not Desperate.
- n1032-swap-empty, step 1: the ally's row says "acts now", not who acts before it.
