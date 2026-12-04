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

### charge-short · v0.0.644 · The Charge fits the Situational tab
Rev: 1
Do: On an **Orc Warrior**'s turn, use Charge and pick **Aveline (level 1)** as the target (a legal one, 3 to 4 squares away).
Expect: The Charge's box shows its title with "3 to 4 sq., then 1A", then the targets' rows and its buttons: no "Run straight at it..." sentence, and no empty line where it was. Before a target is picked it still asks "Which enemy?"; a blocked or too-far target still says why.

## Starting a combat

## The roll dialog

### rd-sum-row · v0.0.646 · The sum on one row, with the Tiers under it
Rev: 1
Do: With **Aveline (level 1)**, Feint an **Orc Warrior**, knock it Prone, then open Smite on it. Then press Bane ten times.
Expect: Under the buttons, a box with one row: "2d12 + 2 Signature + N Feint, Prone ... = +N vs 13 AD", and the Tier bar with its ranges under it. The bottom bar says "One roll against Orc Warrior" and no longer repeats the total. After the ten Banes the row has "by hand 10" under the Banes and a "4 count" term, still on one line, and the window keeps its width.

### rd-target-bar · v0.0.646 · The Target button is in the bottom bar
Rev: 1
Do: With **Sylwen (level 1)**, open Quick Shots on a **Goblin Sneak**, switch a chip off, then target an **Orc Warrior** on the map and press Target in the bottom bar. Then target both and press Target again.
Expect: The dialog comes back on the Orc Warrior with the chip still off. With both: the box has a row for each creature, its name over it, and the bar reads "2d12, one roll for 2 targets".

### rd-save-preview · v0.0.645 · A Save Action's preview follows the book
Rev: 1
Do: With **Kaela (level 1)**, target a **Goblin Sneak** and open Blood Bloom; press Boon twice, then Favored. Then remove them, press Bane three times; then press Doomed.
Expect: With Boons and Favored, the bottom bar says nothing about the targets. With three Banes: "→ Targets gain 3 Boons". With Doomed: "→ Targets are Favored" (with the Banes: "→ Targets are Favored and gain 3 Boons"). Roll it: the Goblin Sneak's Save starts with those Boons and Favored.

### rd-rule-space · v0.0.644 · The line under the card no longer clips what follows
Rev: 1
Do: Open **Aveline (level 1)**'s Judge on an Orc Warrior (the "→ Orc Warrior" line); then **Durgan (level 1)**'s Lay On Hands, and Shake Off on a creature with a Lingering Effect.
Expect: The thin line under the card stays, with a little space before the "→ Orc Warrior" line or the roll panel; nothing touches it.

## Chat cards

## Conditions and their Tiers

## Movement

## Reactions and Judge

## Areas, light and Cover

## Ending an encounter and resting

## The Encounter Log

## Windows

