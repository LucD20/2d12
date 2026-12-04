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

### rd-line-click · v0.0.654 · Click anywhere on a line; an off line is struck
Rev: 1
Do: Give **Aveline (level 1)** Daunted from an **Orc Warrior** she can see; roll her Appeal Check from her sheet. Click Daunted's description text (not the box); click it again. Open Smite on the **Orc Warrior** with **Kaela (level 1)** and do the same on a line there; on a line with a long text, click its "more", then "less".
Expect: Each click on the text switches the line. Off, its amount, name, source and text are all struck, with no "off" word. "more" opens the text without switching the line; "less" folds it.

### shake-off-card · v0.0.654 · Shake Off: one click, the result on its card
Rev: 1
Do: Give **Durgan (level 1)** Lingering; use Shake Off from his sheet or the HUD and roll the Save. Then click the card's Save button again and roll.
Expect: No Use window: the Shake Off card is posted and the Save window opens (no roll mode in it). The result (its Tier, "Durgan: Body Save N vs. DC 13", what happens to the Lingering) appears on the Shake Off card under its Tiers; no second "Shake Off" message. The second roll adds a second result line on the same card.

## Chat cards

## Conditions and their Tiers

## Movement

## Reactions and Judge

## Areas, light and Cover

## Ending an encounter and resting

## The Encounter Log

## Windows

