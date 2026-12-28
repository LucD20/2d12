# Bugs found by the group E tests

**The certain ones are fixed in v0.1.24** (2026-12-28). The rest of this file is as it was found, on v0.1.23; the answers to "For Lucas to decide" are in its section.

Nothing was changed in the system. Each certain bug keeps its red check until it is fixed.

## Certain

### 1. last-gasp, step 1: the Evade starts before the Save against Dying Flare is rolled
- What: Darting Blade takes a Grave Wisp Down. Dying Flare goes off by itself and its card asks Sylwen's Instinct Save. About 600 ms later her Evade 2 starts, with that Save not rolled, so she can leave the square first.
- Where: `foundry/twod12/module/evadeafter.mjs:10-15` (`evadeMayStart`). It waits only for the card's damage and for open Reactions messages whose key starts with `down:`. Since v0.0.889 a Last Gasp Reaction goes off with no Reactions message (`module/moment.mjs:596-598`, `runAuto`), so nothing holds the Evade.
- The rule: `book/rules-src/02-turns.md:113`: "the Flare happens there, whole [...] so he is in the Area and makes the Save. Only then does Lonny Evade 2."
- How to see it: `node foundry/twod12/tools/tests/checklist/last-gasp.mjs`, the check "her Evade still waits while her Save isn't rolled". In Foundry: the test's own Do, without rolling the Save.
- How sure: sure that it happens, and that the book's example says otherwise. Not checked: whether her Save still counts once she has moved (her row is on the card already), so leaving the square first may change nothing in the end.

### 2. ash-acolyte, step 4: a Wolf's Bite that misses gives no Evade 1
- What: on a Tier 1 (no damage) the Wolf gets neither a button nor an Evade.
- Where: Bite's `after` is `@Move[evade|distance:1]` (`packs/_source/npcs/wolf.npc.json:101`). `module/ccdamage.mjs:397-400` (`runChainIn`) runs the line only for a row whose damage landed.
- The rule: `book/rules-src/14-bestiary.md:346`, Hit and Run: "After the wolf uses Bite, they can Evade 1." It doesn't ask for a hit.
- How to see it: `node foundry/twod12/tools/tests/checklist/ash-acolyte.mjs`, the red check. In Foundry: a Bite with a Tier 1.
- How sure: sure.

### 3. n899-not-one-step, step 4: two Fire Lingerings both burn
- What: Thaugrim has Ash Catches (1d4 Fire) and gains Pitch Pot's Lingering [V] 1d4 Fi. Both stay, and the end of his turn posts two damage cards.
- Where: `module/effects.mjs:551`: the old Effects compared are only those of the same `effectUuid`, so the subtype test of line 556 (`sameLingeringKind`) never sees the other Lingering, which comes from another Effect.
- The rule: `book/rules-src/08-conditions.md:116`: "keep only the one with the higher average: the other ends."
- How to see it: `node foundry/twod12/tools/tests/checklist/n899-not-one-step.mjs`, the last check. In Foundry: the test's own Do.
- How sure: sure.

### 4. An Action that a creature's own fall uses by itself waits for two clicks (Dying Flare, Kindling)
- What: Dying Flare opens its Use window and waits for a click, then its area bar waits for another. The Evade it should hold back starts meanwhile (bug 1).
- Where: `module/moment.mjs:1036` (`runAuto`) and `1103` (`useAction` with no `skipDialog`), `module/actions.mjs:1250`, `module/rollwindow.mjs:146`, `module/template.mjs:553`.
- Why the code tests don't see it: they answer the roll window through `globalThis.__twod12RollDialog` and have no `document`.
- How to see it: in Foundry, take a Grave Wisp or an Ash Acolyte Down. The live test `last-gasp#1` shows it.
- How sure: sure from the code (the writer and the Fable reviewer read the same path); not seen in a real Foundry.

## For Lucas to decide

**Lucas answered on 2026-12-28:** 5, the Evade by itself is enough: no button.

No red check: it may be on purpose.

### 5. The Wolf's Bite has no "Evade 1" button on its card (ash-acolyte, step 4)
- Today: when Bite's damage lands, the Evade 1 starts by itself; no card shows a button. The test's Expect ("The card has the Evade 1 button") and the note of Hit and Run ("Bite's card has the Evade 1 button", `wolf.npc.json:308`) both speak of one.
- Where: `module/actions.mjs:2400-2402` (`applyAfterHtml`) makes a button only for a Version with no Tiers.
- The question: is the Evade by itself enough (then the test's text and the note are to be rewritten), or should the card have the button too? A button would also mend bug 2.
