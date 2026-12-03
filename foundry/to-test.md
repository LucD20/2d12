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

## Starting a combat

## The roll dialog

## Chat cards

## Conditions and their Tiers

### cond-icons · v0.0.629 · The conditions' icons on a token: discs, or square plates
Rev: 5
Do: Put Vulnerable 2, Prone, Slowed 2 and Lingering on the **Orc Warrior**, then Dazed, Taunted, Blinded, Sickened, Hindered and Immobilized. Look at the token on the map, zoomed in and out, and move it next to Aveline. Change Vulnerable 2 to 3, then drop the Orc Warrior to 0 HP and mark it Dead. Then switch off the setting "Conditions as discs round the token" (Canvas, Effects & Audio; it reloads) and look again.
Expect: With the setting on (the default): each condition is a round dark disc with a bronze edge and its light line icon, in a ring just outside the token, starting at the top and going round anticlockwise; past one ring, a second ring outside it. The discs sit above Aveline's token too. Vulnerable and Slowed show their number in a small square on the disc, and it follows the change to 3. Dead keeps the DEAD ribbon. Off: the square plates down the token's left and right sides, "+N" past eight. Nothing on the token is blank in either case. If something is missing, select the token and run `await game.twod12.tokenIcons()` in the console (F12), and paste what it prints.
## Movement

## Reactions and Judge

## Areas, light and Cover

## Ending an encounter and resting

## The Encounter Log

## Windows

