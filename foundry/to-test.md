# To test in Foundry: the running list

The one list of what Lucas tries in Foundry (since v0.0.425; it replaced the per-version "TO TEST" sections of foundry-backlog.md, which stay as
history). **Foundry shows it:** turn on the world setting **Test checklist** (GM): a bar shows one test at a time (Shift+K shows or hides it),
Pass / Fail / Skip; a Fail asks what happened and keeps the console's errors; the bar's List has every test and **Copy report** (paste it to
Claude). The answers are saved in the world.

**How Claude keeps it** (`foundry/twod12/tools/build-checklist.mjs` builds `foundry/twod12/checklist.json` from this file; t268 fails when they
differ):
- `## Group` = where you meet it in play. `### id · vX · Title`, then `Do:` and `Expect:` (a field can go on over several lines), and `Rev: N`
  when a test's text is rewritten so that it must be tried again (its old answer no longer counts).
- A new version adds its tests here (in the group where they are met), rewrites a test it changes (Rev + 1) and deletes a test it replaces.
- A test Lucas reports as passed is deleted from here in the next version (the report's PASS line); a failed one stays until its fix (Rev + 1).
- Only what the automated tests can't see: how it looks, how it feels, Foundry itself. v0.0.387 to v0.0.406 are not here: Lucas tested them at
  the merge ("All works except momentum").
- **Each test's Do names the creature to test it with** (Lucas, 2026-11-18: "When asking for an action on the checklist, write which PC has it").
- The names: the compendium's PCs Aveline (Paladin, Smite), Durgan (Paladin, Lay On Hands), Sylwen (Archer, Quick Shots), Kaela (Sorcerer, Fire Bloodline, since v0.0.604;
  she was the Strafe Archer); the NPCs Goblin Sneak, Orc Warrior, Grave Wisp, Ogre Chieftain.

## The Test checklist

## The map

## Characters and sheets

## Hiding

## The HUD

## Starting a combat

## The roll dialog

### rd-save-targets · v0.0.652 · A Save Action shows each target's Save
Rev: 2
Do: With **Durgan (level 1)**, Exhausted 1, target an **Orc Warrior** (Vulnerable 1) and use Rebuke from the HUD. Open "Their Saves"; then press Use and roll the Save. (An area's Save Action, Blood Bloom, rolls as soon as its area is placed, so its dialog never shows the targets: its Save windows start with the same Boons and Banes.)
Expect: A block for the orc: its Appeal Save and DC, "▲1 Your Banes, turned around" (from Durgan's Exhausted Bane) and "▼1 Vulnerable 1". The Save window starts with the same Boons and Banes.

### rd-why-not · v0.0.652 · An Effect that doesn't apply says why, and can be counted by hand
Rev: 2
Do: With **Aveline (level 1)** Daunted of an **Ogre Chieftain** standing where she can't see it, open Smite on an **Orc Warrior** and open "The roll". Click the Daunted line; click it again. Then switch it on, roll, and read the chat card.
Expect: A greyed "Daunted" line with an empty box: "Doesn't apply: you don't see Ogre Chieftain now. Click to count it anyway." A click ticks it ("On by hand…") and the result box counts its Bane; a second click takes it off. Rolled while on, the chat card counts the Bane.

### rd-multi · v0.0.652 · Several targets: a block a creature, each one folds
Rev: 2
Do: With **Kaela (level 1)**, open an Action on a **Goblin Sneak** and an **Orc Warrior** (one of them Vulnerable 1). Open "Each target"; press Favored in the Goblin Sneak's block; click the Orc Warrior's name in "Each target"; click it again; then press × beside the Orc Warrior's name in the result box.
Expect: Each creature's block starts open, with its own buttons and lines. A click on its name folds it to one line with its sum ("Orc Warrior · 0 Boons − 1 Bane = −1"); a second click opens it. The result box's rows don't change. The × takes the Orc Warrior out of the roll.

## Chat cards

## Conditions and their Tiers

## Movement

## Reactions and Judge

## Areas, light and Cover

## Ending an encounter and resting

## The Encounter Log

## Windows

