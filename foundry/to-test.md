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

### sheet-dark · v0.0.673 · The sheets open dark (a diagnostic)
Rev: 2
Do: With Applications on Dark, open **Aveline**'s sheet and the **Orc Warrior**'s, leave them open, and run `await game.twod12.themeInfo()` in the console.
Expect: Both sheets dark. If one is light, paste the whole text it prints (now one block of text, each open sheet on its own line with its classes and colors): it says what makes it light.

### npc-builder · v0.0.673 · The Builder's CV moves with Damage and the Defenses
Rev: 3
Do: On the **Orc Warrior**'s Builder tab click Damage High, then Low; set Armor Defense 14, then Ward Defense 12.
Expect: Damage High shows +12% and Low −12% in the CV column, AD 14 +2%, WD 12 −2%, and the CV follows each (the Orc's CV is now its numbers', so it may differ from before). The layout's notes (box sizes, the Attributes and frame) wait for a mockup.

### npc-builder-2 · v0.0.671 · The Builder's lists and Knowledge
Rev: 2
Do: On the **Grave Wisp**'s Builder tab: add a Resistance Fire 5 with the add line, remove it with its cross; add the Tag Undead; press "+ Add" and choose A new Reaction; press Open on Pass Through, then the cross on the new Reaction; click Common knowledge's edit button and write a second line in bold; add the skill Arcana to Assess and set its DC to 16.
Expect: The Immunity / Resistance / Weakness add line is one line (type, number, the three buttons). Each change saves and shows on the stat block at once. "+ Add" opens the system's pick window and the new card's sheet; Open opens Pass Through's sheet; the cross deletes the Reaction. Common knowledge shows formatted. Each Assess skill has its own DC field; the stat block reads "Religion DC 13, Arcana DC 16 · with Mind or Instinct".

### creation-window · v0.0.673 · The creation window's Create
Rev: 2
Do: Press New character in the Actors directory, choose a folk and a class, then go to the Summary and press Create without the Knowledge subjects. Then fill them, name the character and press Create again.
Expect: The first Create is clickable (only dimmer): it says what is missing ("Not yet: Knowledge: two subjects") and goes to that step. The second makes the character and opens its sheet. If Create still does nothing, open the console (F12) and paste any red line.

### skill-talents · v0.0.673 · The Skill Talent collapsed, in its Level 1 slot
Rev: 2
Do: In a new world, open **Durgan (level 1)**'s Skills tab, click the Strong Back row, then his Build tab.
Expect: On Skills, Strong Back is one row ("Skill Talent", its name) and its card opens under it with a click, closed at first. On Build, it is under Level 1 (its slot "Skill Talent"), no longer under "Other". The same for Aveline, Sylwen and Kaela.

### folk-feature-choice · v0.0.661 · A character's folk feature
Rev: 1
Do: Drop the **Dwarf** from "Classes and Folk" on a new character; choose nothing, then Stone-Sense, Confirm. Then complete a Rest with **Durgan (level 1)**, press Swap on a Rest on his Build tab, pick "Folk feature", change Stone Blood to Rooted Line. Then, as a player, try the same on **Durgan** without a Rest.
Expect: The window lists Stone Blood, Rooted Line and Stone-Sense, and its Confirm waits for one; Stone-Sense is on the new character's sheet. After the Rest, Durgan's Stone Blood is gone and Rooted Line is on his sheet. Without a Rest a player is told to complete one first (Swap on a Rest is refused); a GM can always change it. At Stage 1 the folk feature is no longer offered.

### folk-sheet-edit · v0.0.657 · Editing a Folk
Rev: 1
Do: Import the **Human** to the Items directory and open it; press Edit. Change Speed with its stepper, type a Flavor, set Steadiness to −1; drop Smite (Paladin) on the Features line, then three more Actions; drag a row's grip onto another row; press × on one; open the Rules tab; press Done. Then drag a row of the list onto **Aveline (level 1)**'s sheet.
Expect: The lines become fields in place, the values are kept after Done and the cursor isn't lost while typing. Each dropped card is a row (cost, name, Frequency) and its card opens beside the list; the fourth is refused with a notice; the drag reorders; × removes; Rules shows the Passive Rules editor. Read mode reads "+1 to two different Attributes you choose" and "+3 to your Vigor or your Resolve, +2 to the other". The row dragged onto Aveline gives her that Action. Both of Foundry's color schemes are readable.

## Hiding

### senses-ground · v0.0.669 · Tremorsense only on your ground; Unconscious hears nothing
Rev: 1
Do: In a new world, give the **Orc Warrior** a sense on its Senses (Tremorsense, 6, Gives Clear, Needs ground) and put it in Darkness 4 squares from **Durgan**; with Durgan selected, set his movement to Fly (the token's movement action), then back to Walk; then give the Orc the Unconscious status and look from the Orc's view.
Expect: Walking, the Orc perceives Durgan Clear by Tremorsense; flying, only by Hearing (Hidden). Unconscious, the Orc perceives nothing: no ripple for Durgan from the Orc's view.

## The HUD

## Starting a combat

## The roll dialog

### assess-roll · v0.0.673 · Assess without the "holds for every" line
Rev: 2
Do: With **Aveline (level 1)**, target an **Orc Warrior**, use Assess and roll a Tier 2 or 3; pick a group.
Expect: The Assess card lists what was learned, with no "It holds for every Orc Warrior in this encounter." line.

## Chat cards

## Conditions and their Tiers

### cond-staggered · v0.0.673 · Staggered shows its type on the dock
Rev: 2
Do: On the **Goblin Sneak**'s HUD click Staggered, pick Round, Apply; click Staggered again, pick Reactions; look at the Effect dock beside the chat with the Goblin selected.
Expect: Two Staggered icons, each with a box along its foot naming its type ("Round", "Reactions"), like a value's box but wider.

### cond-provoked · v0.0.673 · Provoked draws a line to its origin
Rev: 2
Do: On **Aveline**'s HUD click Provoked, set 2, Apply, then click the **Orc Warrior** in the bar. Select Aveline's token.
Expect: A thin dashed gold line from Aveline to the Orc, a gold ring on the Orc and a small plate "Provoked 2 by Orc Warrior · 2 Banes against any other creature". It goes when Aveline isn't selected or the condition ends.

## Movement

## Reactions and Judge

## Areas, light and Cover

## Ending an encounter and resting

## The Encounter Log

## Windows

