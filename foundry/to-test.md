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

### sheet-dark · v0.0.676 · The sheets open dark
Rev: 4
Do: In a new world with Interface and Applications on Dark, open **Aveline (level 1)**'s sheet and the **Orc Warrior**'s; then open the console (F12).
Expect: Both sheets dark from the first frame. If the console shows a line "twod12 | theme: … came drawn light; set to dark", paste it (it says where the light came from). If a sheet is still light, paste the text `await game.twod12.themeInfo()` prints.
### folk-sheet-edit · v0.0.676 · Editing a Folk
Rev: 3
Do: Import the **Human** to the Items directory and open it; press Edit. Uncheck and check "+1 to two different Attributes you choose" and the Health choice; set Steadiness to −1 and Vigor to 4; press Done.
Expect: Each choice is a small bronze square on the same line as its words (not above them), checked with its whole sentence beside it (a click on the words toggles it too). The number fields are as wide as two digits, not big boxes. The values are kept after Done; read mode reads "+1 to two different Attributes you choose" and "+3 to your Vigor or your Resolve, +2 to the other". Both of Foundry's color schemes are readable.
## Hiding

## The HUD

## Starting a combat

## The roll dialog

## Chat cards

## Conditions and their Tiers

## Movement

## Reactions and Judge

## Areas, light and Cover

## Ending an encounter and resting

## The Encounter Log

## Windows

