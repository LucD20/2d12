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

### sheet-dark · v0.0.674 · The sheets open dark (a diagnostic)
Rev: 3
Do: With Interface and Applications on Dark, open **Aveline**'s sheet and the **Orc Warrior**'s and leave both open; then run `await game.twod12.themeInfo()` in the console.
Expect: Both sheets dark. If one looks light, say which part (the whole window, a tab, a box) and paste the whole text it prints: it now lists every open window from the page itself (its title, classes and colors), not only Foundry's list, which came back empty.

### npc-builder-2 · v0.0.675 · The Builder's layout
Rev: 3
Do: Open the **Orc Warrior**'s Builder tab. Set Damage to High, AD to Low and Power to High; type 7 in Vigor; set Size to Large and Steadiness to 1; add a Resistance Fire 5 with the add line and the Tag Undead.
Expect: The ratings sit in two columns (Health, Damage, Speed left; AD, WD, Arms, Power right), the fields and buttons as wide as their numbers, each row's CV % at its end. The Attributes and the frame are one band (a header line, one line of fields, "In all" beside them). Tags and Immunity sit left, Resistance and Weakness right. Each change shows on the stat block at once and the CV changes with Damage, AD and Power.
### folk-feature-choice · v0.0.675 · A character's folk feature
Rev: 2
Do: Drop the **Dwarf** from "Classes and Folk" on a new character: look at the window, then click Rooted Line, then Stone-Sense, Confirm. Then complete a Rest with **Durgan (level 1)**, open his Folk: Choices, change Stone Blood to Rooted Line. Then, as a player, try the same on **Durgan** without a Rest.
Expect: The window shows three rows, each with a square, its cost, its name, the first line of its Effect and its Frequency; Confirm waits for one. A click checks that row and unfolds its whole card under it (one open at a time); the footer reads "Folk feature: Stone-Sense." Stone-Sense is on the new character's sheet. After the Rest, Durgan's Stone Blood is gone and Rooted Line is on his sheet. Without a Rest the other rows are off and the reason is shown; a GM can always change it.
### folk-sheet-edit · v0.0.675 · Editing a Folk
Rev: 2
Do: Import the **Human** to the Items directory and open it; press Edit. Uncheck and check "+1 to two different Attributes you choose" and the Health choice; set Steadiness to −1 and Vigor to 4; press Done.
Expect: Each choice is a small bronze square, checked with its whole sentence beside it (a click on the words toggles it too). The number fields are as wide as two digits, not big boxes. The values are kept after Done; read mode reads "+1 to two different Attributes you choose" and "+3 to your Vigor or your Resolve, +2 to the other". Both of Foundry's color schemes are readable.
## Hiding

### senses-ground · v0.0.669 · Tremorsense only on your ground; Unconscious hears nothing
Rev: 1
Do: In a new world, give the **Orc Warrior** a sense on its Senses (Tremorsense, 6, Gives Clear, Needs ground) and put it in Darkness 4 squares from **Durgan**; with Durgan selected, set his movement to Fly (the token's movement action), then back to Walk; then give the Orc the Unconscious status and look from the Orc's view.
Expect: Walking, the Orc perceives Durgan Clear by Tremorsense; flying, only by Hearing (Hidden). Unconscious, the Orc perceives nothing: no ripple for Durgan from the Orc's view.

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

