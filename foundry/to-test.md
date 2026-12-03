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

### start-card-bottom · v0.0.641 · The start card stays at the bottom of the chat
Rev: 1
Do: Put **Aveline (level 1)**, **Durgan (level 1)** and two Orc Warriors on a scene and start the combat; click Resolve on the "Start of the Encounter" card and answer each Judge question.
Expect: After each row resolves (its Judge line or card posted), the start card is posted again at the bottom of the chat, with that row ticked, and the old one is gone; the GM's Done / Skip still work on the new one; it ends with the first turn's name.

## The roll dialog

## Chat cards

## Conditions and their Tiers

## Movement

## Reactions and Judge

### one-sign-mark-fell · v0.0.641 · One sign over Aveline when her mark falls
Rev: 1
Do: With **Aveline (level 1)** Judging a Grave Wisp, bring the wisp Down; watch Aveline's token while the Reactions window offers her Judge (0R), then Use it.
Expect: While the window waits for her answer, her token shows only the stack's "Judge?" sign (no "Mark fell · Judge (0R)?" on top of it). After Use, while "Which creature?" waits in her Situational tab, the "Mark fell" sign shows alone; it goes once she picks. With Pass, no sign is left.

## Areas, light and Cover

## Ending an encounter and resting

## The Encounter Log

## Windows

