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

### hud-range-tabs · v0.0.627 · The HUD's lines: the Distance, no AP number
Rev: 3
Do: Select the **Orc Warrior** and look at the HUD's Actions tab (Barbed Javelin, Hamstringing Axe, Cleaving Arc), then select **Aveline** and look at her Actions tab; hover a line, then a line with two Versions (Smite).
Expect: Each line shows only its name and its Distance in small grey at the right ("6 sq.", "Reach (1)"); no AP number after it. Hovering a line shows its AP buttons in the Distance's place, with no dark strip beside the first button. The tabs read only their names.
## Starting a combat

## The roll dialog

## Chat cards

## Conditions and their Tiers

### cond-icons · v0.0.627 · The conditions' icons on a token
Rev: 3
Do: In a new world, put Vulnerable 2, Prone, Slowed 2 and Lingering on the **Orc Warrior**, then four more (Dazed, Taunted, Blinded, Sickened), then Hindered and Immobilized. Look at the token on the map, zoomed in and out. Then change Vulnerable 2 to 3, drop the Orc Warrior to 0 HP and mark it Dead, and move it.
Expect: Each icon is a dark square with a thin bronze edge and a light line (also in a world made before v0.0.626), a quarter of the token's width, readable on the grey map. The first four go down the left side, the next four down the right side; with ten, the last square reads "+3". Vulnerable and Slowed show their number in a small square on the corner, and it follows the change to 3. Dead keeps the DEAD ribbon and its skull plate; the icons move with the token and stay above the red rim. No line "twod12 | token icons" in the console (F12). The column beside the chat and the sheet still show the plain line icons.
### lingering-sentence · v0.0.625 · The Lingering window with a long name
Rev: 2
Do: Select **Aveline**, open Foundry's token HUD (right-click the token), and put Lingering on her from the conditions.
Expect: The title reads "Lingering: Aveline" and the sentence "At the end of each of its turns, Aveline takes [1] ..." (her first name, not "Aveline (Human Paladin, Smite, level 1)"). Apply still gives her the Lingering you wrote.
## Movement

## Reactions and Judge

## Areas, light and Cover

### cond-overlay · v0.0.625 · Show Conditions, a row beside Show Flanking
Rev: 2
Do: Put Slowed 2 and Prone on the **Orc Warrior**. Open the 2d12 Tools drawer (the token controls' compass button) and click "Show Conditions", under Show Flanking. Hold Alt; let go. Click the row again.
Expect: There is no separate tags button in the token controls any more. While the row says ON (and the 2d12 Tools button is lit), a dark plate under the orc reads "Slowed 2 · Prone"; holding Alt shows only Foundry's names. Clicking again turns it off.
## Ending an encounter and resting

## The Encounter Log

## Windows

### settings-width · v0.0.625 · The settings window opens wide enough
Do: As the GM, open Configure Settings and pick 2d12 System; open Combat & Automation.
Expect: The window opens wide enough that every row's switch, slider and list is inside it (no cut-off at the right edge) without resizing it. Making it narrower wraps the controls under their label instead of cutting them.
