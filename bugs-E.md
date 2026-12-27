# Bugs found by the group E tests

Nothing was changed in the system. Each check named here is red until its bug is fixed.

## 1. last-gasp, step 1: the Evade starts before the Save against Dying Flare is rolled
- What: Darting Blade takes a Grave Wisp Down. Dying Flare goes off by itself and its card asks Sylwen's Instinct Save. About 600 ms later her Evade 2 starts, with that Save not rolled, so she can leave the square first.
- Where: `foundry/twod12/module/evadeafter.mjs:10-15` (`evadeMayStart`). It waits only for the card's damage and for open Reactions messages whose key starts with `down:`. Since v0.0.889 a Last Gasp Reaction goes off with no Reactions message (`module/moment.mjs:596-598`, `runAuto`), so nothing holds the Evade.
- The rule: `book/rules-src/02-turns.md:113`: "the Flare happens there, whole [...] so he is in the Area and makes the Save. Only then does Lonny Evade 2."
- How to see it: `node foundry/twod12/tools/tests/checklist/last-gasp.mjs`, the check "her Evade still waits while her Save isn't rolled". In Foundry: the test's own Do, without rolling the Save.
- How sure: fairly sure. The card does post before the Evade, as the test says; what is missing is the wait for the Save.

## 2. ash-acolyte, step 4: the Wolf's Bite has no Evade 1 button, and a Bite that misses gives no Evade
- What: no card of Bite shows an Evade 1 button. When the damage lands, the Evade 1 starts by itself. On a Tier 1 (no damage) there is neither a button nor an Evade.
- Where: Bite's `after` is `@Move[evade|distance:1]` (`packs/_source/npcs/wolf.npc.json:101`). `module/actions.mjs:2400-2402` (`applyAfterHtml`) makes a button only for a Version with no Tiers; `module/ccdamage.mjs:397-400` (`runChainIn`) runs the line only for a row whose damage landed.
- The rule: `book/rules-src/14-bestiary.md:346`, Hit and Run: "After the wolf uses Bite, they can Evade 1." The Feature's own note says "Bite's card has the Evade 1 button" (`wolf.npc.json:308`).
- How to see it: `node foundry/twod12/tools/tests/checklist/ash-acolyte.mjs`, the two red checks. In Foundry: a Bite with a Tier 1.
- How sure: sure about the miss. The missing button on a hit may only be an old text, since the Evade comes by itself there.

## 3. n899-not-one-step, step 4: two Fire Lingerings both burn
- What: Thaugrim has Ash Catches (1d4 Fire) and gains Pitch Pot's Lingering [V] 1d4 Fi. Both stay, and the end of his turn posts two damage cards.
- Where: `module/effects.mjs:551`: the old Effects compared are only those of the same `effectUuid`, so the subtype test of line 556 (`sameLingeringKind`) never sees the other Lingering, which comes from another Effect.
- The rule: `book/rules-src/08-conditions.md:116`: "keep only the one with the higher average: the other ends."
- How to see it: `node foundry/twod12/tools/tests/checklist/n899-not-one-step.mjs`, the last check. In Foundry: the test's own Do.
- How sure: sure.
