# Bugs found by the tests of group F

**The certain ones are fixed in v0.1.24** (2026-12-28). The rest of this file is as it was found, on v0.1.23; the answers to "For Lucas to decide" are in its section.

1 to 4 are certain (3 as far as the stand-in shows). Below them, what may be on purpose: no test of the list is red for it.

## 1. A Bane turned around on a Save counts as a Boon

- What: Vulnerable 2 (and any Effect "rolls against them, N Boons") should give the creature N Banes on its Saves. The Save's window shows them
  (▼2, − 2), but the roll and the card get +2: the card reads "+2 Vulnerable" and the total is 4 too high. The Field Banes and Boons that Prone
  turns around take the same way.
- Where: foundry/twod12/module/effects.mjs:188 (`saveTurnAround` gives the modifier the id `turn|<effect>:<rule>`) and effects.mjs:355-384
  (`resolveModifiers`: only an id that starts with "syn:" is looked up in `extra`. This one falls to line 373, which finds the saver's own Effect and
  adds its Boons as they are written). Called from inline.mjs `saveRollInner` and the Roll all beside it.
- How to see it: give an Orc Warrior Vulnerable 2, use Blood Bloom on it, roll its Save. Or
  `node foundry/twod12/tools/tests/checklist/dsn-effects-wait.mjs`: the two FAIL lines (2 + 5 + Instinct 1 − 2 = 6, the system says 10).
- How sure: very. Also seen by calling resolveModifiers alone with the plain kit.

## 2. Tumble's chain never stops on a Tier 1

- What: every creature's own Tumble says "The chain goes to the last target." and goes on after a Tier 1.
- Where: foundry/twod12/module/basic.mjs:11 (`toItem` copies the Basic Action's fields one by one and leaves out `chainStops`);
  basic-data.mjs:26 has it (`action:tier` at most 1).
- How to see it: `node foundry/twod12/tools/tests/checklist/n1034-tumble-stop.mjs` (2 FAIL; its name starts with "_", so the suite doesn't run it).
  In Foundry: Tobin's Tumble with two targets, the first roll a Tier 1.
- How sure: very. No Expect of this group says it, so no claim of ledger-F.json carries it.

## 3. A Save card's Damage button comes back before the damage is over, and a second click deals it again

- What: with Apply damage automatically on (the default), the card is drawn again as the damage lands, still with its Damage button, until the
  damage's Effects and Reactions are over. A click on it in that time rolls and deals the damage again (6, then 12). A fast double click is safe.
- Where: foundry/twod12/module/inline.mjs:1830-1837, `saveDamage`: the rows get `damageDone` only after `await postCcDamage(...)`, and ccdamage.mjs:149
  applies the damage and waits for its Effects inside that call.
- How to see it: `node foundry/twod12/tools/tests/checklist/n1035-damage-once.mjs` (2 FAIL). In Foundry: press Damage on a Save card, then the
  same button again as soon as the damage shows.
- How sure: sure that it happens. Here the button stays about 0.4 s; that an open Reaction window keeps it longer is read in the code, not seen.
  No Expect of this group says it.

## 4. The Effect that "Set it up" makes for chain-begin and chain-gm does nothing (minor, a test's recipe)

- What: the recipe should give the Orc Warrior "rolls against them, 1 Bane, only Tumble". Its Effect gives no Bane to anyone, so step 2 of
  chain-begin can't be seen after "Set it up".
- Where: foundry/twod12/module/checkstage.mjs:52 writes `who: "against"`; the rule's key is `whoseRolls: "againstThem"`.
- How to see it: `node foundry/twod12/tools/tests/checklist/chain-begin.mjs`, its one FAIL (the recipe itself runs there). With the key put right in a
  copy, the check is green. Until it is fixed, make the Effect by hand.
- How sure: very.

## For Lucas to decide

**Lucas answered on 2026-12-28 (branch `pack-answers-13`, v0.1.25):** 5, only the GM begins a chain (its player picks the Attribute first, when it has two), and a player's use buttons on the Start of the Encounter card wait for the GM's Begin [n1036-gm-begins]; 6, the crosshairs stay as they are.

### 5. The GM and the player press Begin in the same instant: two windows

- What: the player gets two roll windows for the first creature. Two fast clicks on one client open one, as the Expect says.
- Where: foundry/twod12/module/chainrun.mjs:271 (`act`, "begin"): each client reads `cur` before the other's write has come, and `driving` is each
  client's own. The comment there says that another client's Begin should do nothing.
- How to see it: `node foundry/twod12/tools/tests/checklist/n1036-gm-begins.mjs` (it was `_bug-two-begins.mjs`, 1 FAIL until v0.1.25).
- How sure: sure of the code's order in the stand-in. In Foundry it needs two clicks within the network's delay; not seen there.
- The question: worth a fix, or too rare?

### 6. The crosshairs of a chain replace the targets, they don't add

- What: chain-order, step 3 says "Target the Orc Warrior again and click the crosshairs", and it comes back last. With the orc alone targeted the
  chain becomes the orc alone; it comes back last only when the others are still targeted.
- Where: foundry/twod12/module/chainrun.mjs:34-44 (`retargetChain`: "the creatures targeted now"), so since v0.0.783. The button's tooltip says
  "Target the selected tokens".
- How to see it: the NOTE of `node foundry/twod12/tools/tests/checklist/chain-order.mjs`. In Foundry a plain T lets go of the other targets (from memory,
  not checked in V14).
- The question: is it right as it is (then the Do must say Shift+T), or should a creature targeted alone be added to the chain?
