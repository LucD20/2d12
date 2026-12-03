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

### hide-rows · v0.0.621 · Hide's chat card, one row per result
Do: In a combat, **Kaela** stands behind a wall from the **Orc Warrior** and Durgan, in sight of Aveline, and uses Hide on them all. Then move the Orc Warrior so it sees Kaela.
Expect: A Hide card: "Kaela" under the title, then a ruled row "Unsensed to: Orc, Durgan" and one "Hidden to" or "No effect on: Aveline", not one long line. When the orc sees her, a second Hide card has the row "Ends against: Orc (sees it without High Cover)". Kaela is never listed as hidden from herself.

## The HUD

### hud-range-tabs · v0.0.621 · The HUD's lines show the Distance, its tabs no count
Do: Select **Aveline**, then an **Orc Warrior**, and look at the HUD's Actions, Basic and Reactions tabs.
Expect: The tabs read only their names (no number beside them). Under each Action's name, its line also shows its Distance as the card does ("Weapon +2 vs AD · 1 sq. · Strike"; a Weapon Action its weapon's Range; Self where the card says Self).

## Starting a combat

## The roll dialog

### roll-mode-v14 · v0.0.620 · The roll mode with no deprecation warning
Do: Open the console (F12). **Aveline** uses Judge from the HUD; in the roll dialog pick "Private GM Roll" (or its V14 name) and roll.
Expect: The dialog's mode list shows Foundry's message modes, starting on the chat's current one; the Action's card is whispered to the GM; the console has no "rollModes is deprecated" or "applyRollMode is deprecated" lines.

## Chat cards

## Conditions and their Tiers

### cond-icons · v0.0.624 · The conditions' new icons
Do: Put Vulnerable 2, Prone, Slowed 2, Lingering and Taunted on the **Orc Warrior**; select it. Look at the column beside the chat, the HUD's condition row, the token itself, and Foundry's token HUD palette (right-click). Then open **Aveline**'s sheet after putting Prone on her, in the dark and the light scheme.
Expect: Every condition shows its line icon (a cracked shield, a figure lying flat under an arrow down, a diamond with a minus, a dripping cut, a reticle). In the column the picture fills its square, and the number's small square no longer covers much of it. In the light scheme the icons are dark ink, not white.

### lingering-sentence · v0.0.622 · The Lingering window is its rule as a sentence
Do: Select the **Orc Warrior**, open Foundry's token HUD (right-click the token), and put Lingering on it from the conditions.
Expect: The window reads "At the end of each of its turns, Orc Warrior takes [1] [(no type)] damage to [the Save's pool] ([V] Vigor). A Shake Off ends it with a [Body / Instinct] Save against DC [13]." Change the Save to Mind / Appeal: the grey "([R] Resolve)" follows; pick a pool and it goes. Empty the damage: Apply turns off and the footer says "Write the damage". Apply: the orc has the Lingering you wrote.

### dock-tip · v0.0.622 · The Effect dock's hover card
Do: **Aveline** uses Judge on an **Orc Warrior**; select the orc and hover its Effects in the column beside the chat. Then put Prone on it from the token HUD and hover that.
Expect: To the left of the column, a small card: the Effect's name with its time left at the right, its text, then ruled lines: Ends (every way it ends), From ("Aveline · Judge"), With (for an Effect another brought). Prone by hand shows no From line's Action. It goes when the mouse leaves; clicks on the icon work as before.

## Movement

## Reactions and Judge

### judge-down-line · v0.0.621 · The Skip button on the "went down" card
Rev: 3
Do: In a combat, **Aveline** Judges an **Orc Warrior**; bring it to 0 Health and look at the card that comes, before clicking anything.
Expect: Skip is as tall as the Judge button beside it (not taller), and narrow; clicking Judge still turns the card into one short line.

## Areas, light and Cover

### cond-overlay · v0.0.622 · The Show conditions button
Do: Put Slowed 2 and Prone on the **Orc Warrior** and Vulnerable 1 on **Durgan**. In the token controls (left bar), click the new "Show conditions" button (a tags icon). Hold Alt; let go. Click the button again.
Expect: While the button is lit, a dark plate under each token with conditions reads them ("Slowed 2 · Prone"); a new condition shows at once. Holding Alt shows only Foundry's names, not the plates. Clicking again hides them. Dragging a token with Alt held still shows the drag preview.

### wall-tolerance · v0.0.621 · The Wall tolerance at 15 by default
Rev: 3
Do: In a new world, open Configure Settings, System, Combat. Then select **Aveline**, target an **Orc Warrior**, and turn on the Line of Effect lines.
Expect: "Wall tolerance (Cover)" reads 15; the faint inner square in the orc's square sits a little further in than before (15 % of the square).

## Ending an encounter and resting

## The Encounter Log

## Windows
