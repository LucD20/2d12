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

## Characters and sheets

## Hiding

## The HUD

### surge-change · v0.0.618 · The Surge window stays still while it changes
Rev: 3
Do: In a combat with **Kaela**, start round 2, then open the Surge editor and use − and + a few times.
Expect: The window itself stays on screen and doesn't move or blink after each click (it was taken off the page while the HUD redrew). Only the badge under it blinks once with "+1" / "−1" (that one is the designed change mark). If something still flickers, say which: the window, or the badge.
## Starting a combat

## The roll dialog

### roll-mode-v14 · v0.0.620 · The roll mode with no deprecation warning
Do: Open the console (F12). **Aveline** uses Judge from the HUD; in the roll dialog pick "Private GM Roll" (or its V14 name) and roll.
Expect: The dialog's mode list shows Foundry's message modes, starting on the chat's current one; the Action's card is whispered to the GM; the console has no "rollModes is deprecated" or "applyRollMode is deprecated" lines.

## Chat cards

## Conditions and their Tiers

## Movement

## Reactions and Judge

### judge-down-line · v0.0.617 · The "went down" card, before and after Judge is used
Rev: 2
Do: In a combat, **Aveline** Judges an **Orc Warrior**; bring it to 0 Health; click Judge on the card that comes, and pick the next creature on the map. Then click a token to select it.
Expect: Before: the card has one thin line above its buttons. After: it becomes one short line ("✓ Aveline: Judge (0R)"), not a tall empty card. Tokens can be selected again at once (no need to change tools).
## Areas, light and Cover

### wall-tolerance · v0.0.617 · The Wall tolerance shown on the map
Rev: 2
Do: Select **Aveline**, target an **Orc Warrior**, and turn on the Line of Effect lines (the LoE button). Then open Configure Settings, System, Combat: set "Wall tolerance (Cover)" to 20, then 4, and look again.
Expect: Inside the orc's square a faint dashed inner square shows where the lines end, with a short tick from each real corner; it grows at 20 and shrinks at 4. A wall drawn between a tick's two ends doesn't block that corner.
### pt24-bg-back · v0.0.619 · An area hits once, then not again until the same turn of the next round
Rev: 3
Do: **Kaela** places Burning Ground on the **Orc Warrior** in her turn. Still in her turn, move the orc out and back in. In the orc's own turn, move it out so a Reaction offers and press Back, then move it out and back in, and end its turn inside. In the next round, from Kaela's turn on, move it out and back in again.
Expect: One hit when it appears; nothing more that round (not in Kaela's turn, not in the orc's turn, not at the end of its turn; Back deals nothing). From Kaela's turn of the next round, it can be hit once again. The console's `[twod12 HT]` lines say "refused" for each one in between.
## Ending an encounter and resting

## The Encounter Log

### mg-pt23-log · v0.0.617 · The Encounter Log's Charge line names its enemy
Rev: 2
Do: In a combat, **Durgan** targets one **Orc Warrior**, then uses Charge on another Orc Warrior. End the combat and open the Encounter Log.
Expect: Durgan's line reads "Charge N vs" the Orc Warrior he charged, not the one targeted before.
## Windows
