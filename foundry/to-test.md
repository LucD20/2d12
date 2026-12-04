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

### rd-fold-memory · v0.0.651 · The roll dialog remembers its open groups
Rev: 1
Do: With **Kaela (level 1)**, open Smite on an **Orc Warrior**; open "Damage" and "Defense", fold "The roll", close the dialog. Open Smite again, then another Action; then log in as another user.
Expect: Both dialogs open with "Damage" and "Defense" open and "The roll" folded, as you left them. The other user's dialogs keep their own.

### rd-cleanup · v0.0.651 · The old chips are gone, nothing else changed
Rev: 1
Do: With **Kaela (level 1)**, open Smite on an **Orc Warrior**, Frightened. Right-click Bane in the add row; press −; switch Frightened off and on; press the × beside a target's name with a second target (an **Orc Warrior** and a **Goblin Sneak**).
Expect: The dialog looks as on v0.0.650. A right-click on Bane takes one away, as − does; Frightened's line switches; the × removes that target. No hover on any line.

### rd-save-targets · v0.0.650 · A Save Action shows each target's Save
Rev: 1
Do: With **Kaela (level 1)**, Exhausted 1, open Blood Bloom on an **Orc Warrior** (Vulnerable 1) and a **Goblin Sneak** behind Low cover from the area's center. Open "Their Saves"; then press Use and roll each Save.
Expect: A block for each: its Body Save and DC, "▲1 Your Banes, turned around" (from Kaela's Exhausted Bane), the orc's "▼1 Vulnerable 1" and the goblin's "▲1 Low cover". Each Save window starts with the same Boons and Banes.

### rd-why-not · v0.0.649 · An Effect that doesn't apply says why
Rev: 1
Do: With **Aveline (level 1)** Daunted of an **Ogre Chieftain** standing where she can't see it, open Smite on an **Orc Warrior** and open "The roll". Then move the Ogre Chieftain into sight and press Target.
Expect: A greyed line "Daunted" with "Doesn't apply: you don't see Ogre Chieftain now"; it can't be ticked and the result box doesn't count it. After Target, the line is on and counted.

### rd-damage-lines · v0.0.648 · Judged's d8s and the Defense's parts in the dialog
Rev: 1
Do: With **Aveline (level 1)**, Judge an **Orc Warrior**, then open Smite on it. Look at "The damage" folded, then open it and the Orc Warrior's Defense group.
Expect: Folded, "The damage" reads "d8 dice (Judged)"; open, Judged is a fixed line "on Orc Warrior" with its sentence, and the card's Tier lines with Smite dice carry "d8 Judged". The Defense group lists its parts (the base and the armor) and adds up to the number on its right.

### rd-more · v0.0.648 · A long description fades and opens
Rev: 1
Do: With **Aveline (level 1)**, open Smite on an **Orc Warrior** while an Effect with a long sentence is on her (or on the orc); open the group it is in.
Expect: Its description stops at 2 lines, fading, with "more" at the end; a click opens it whole, a click again folds it. Nothing else moves.

### rd-ledger · v0.0.647 · The ledger: groups that fold, a line a rule
Rev: 1
Do: With **Sylwen (level 1)**, knock an **Orc Warrior** Prone behind Medium cover at long range, then open Quick Shots on it. Open "The roll".
Expect: Every group starts folded, each on one line with its sum. Open, Prone and the cover are lines with what they add, "on Orc Warrior" and their sentence; the range's Field Bane is ticked but says "Counts for nothing: Field Banes count 2 at most." Untick Prone: the line stays in its place, struck through, and the result box's row follows. Roll: the card counts exactly the lines that were ticked.

### rd-add-row · v0.0.647 · The buttons for what is added by hand never move
Rev: 1
Do: With **Durgan (level 1)**, open a Basic Attack on a **Grave Wisp**, open "The roll" and press Boon, Bane, Favored, +1 and −1 several times, then "−" beside Boon.
Expect: No button moves and no line is added: the counts are on Boon and Bane, Favored is pressed, the +1 / −1 sum sits after −1; "−" takes one Boon away and is greyed at 0. The result box names "by hand" under the Boons and Banes it added.

### rd-fold-size · v0.0.647 · The window follows the groups
Rev: 1
Do: With **Aveline (level 1)**, open Smite on an **Ogre Chieftain**, open every group, then fold them again.
Expect: The window grows and shrinks with its content and never gets wider; the bottom bar stays in view; when it is taller than the screen, the middle scrolls.

### rd-multi · v0.0.647 · Several targets: a block a creature
Rev: 1
Do: With **Kaela (level 1)**, open an Action on a **Goblin Sneak** and an **Orc Warrior** (one of them Vulnerable 1). Open "Each target"; press Favored in the Goblin Sneak's block; then press × beside the Orc Warrior's name in the result box.
Expect: "Each target" has a block a creature with its own buttons and lines (Vulnerable in its own block). The result box has a row a creature; the Goblin Sneak's reads 3d12, the Orc Warrior's "First 2d12". The × takes the Orc Warrior out of the roll.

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

