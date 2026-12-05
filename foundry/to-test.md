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
  she was the Strafe Archer), Tobin (Scoundrel, Get Under Its Skin and Heckle, since v0.0.678); the NPCs Goblin Sneak, Orc Warrior, Grave Wisp, Ogre Chieftain.

## The Test checklist

## The map

## Characters and sheets

### senses-window · v0.0.682 · The Senses window
Rev: 2
Do: Hold the window beside the mockup (`foundry/mockups/senses-window/shot.png`, option B). Open the **Orc Warrior**'s sheet (an NPC from the compendium) and its Senses window. Pick Dark Sight; tick Deaf, then untick it. Click "+ Add a sense", type Tremorsense in the new line's name and leave the field; add another line and leave it without a name; remove one line with its ×. Tick "Gives off no heat". Save, then open the window again. Then do the same on **Tobin (level 1)**.
Expect: It looks like the mockup: ruled lines with the names in a column, Sight as three joined buttons with its sentence beside them, the boxes beside their words (Deaf, Gives off no heat), the gold small-caps headings, the table of fields with grey column names and no stripes. The window: Sight as three choices, Hearing with its squares and a Deaf box (ticked: the range goes to 0 and can't be typed; unticked: the old range comes back), "Other senses" with a count, a table of lines, each with a remove ×, "+ Add a sense", and "How others sense it". Typing Tremorsense fills 6 squares, Clear, On its ground. The unnamed line makes the footer say it isn't saved, and it is gone after Save. Reopened, everything is as saved; with no other senses it says so in a line.

## Hiding

### senses-look · v0.0.681 · A sense's look on the map
Rev: 3
Do: In a new world, make a dark scene: drag the scene's Darkness slider past 0.6 (Global Illumination now turns off by itself there, v0.0.681), or place a Darkness region. Give **Durgan (level 1)** Dark Sight and leave **Sylwen (level 1)** with plain Sight; select each in turn: Sylwen sees nothing but lit areas, Durgan sees the scene. Then give the **Orc Warrior** three senses on its Senses: Tremorsense 6 (Gives Clear, Needs Same ground), Heat Sense 4 (Gives Obscured, Needs Heat), Blindsense 2 (Gives Hidden, Needs Nothing). Put **Durgan (level 1)** in the dark 5 squares from it, then 3, then next to it; look from the Orc's view each time (select the Orc as the GM with token vision on). Then set Durgan's movement to Fly.
Expect: At 5 squares Durgan shows as pink waves (Tremorsense); at 3 and next to it still the pink waves (the first sense that reaches him gives the look). Flying, the waves go (only Hearing's white ripple, in a combat). With only the Heat Sense on the Orc, Durgan glows orange within 4 squares; with only Blindsense, a pale blue outline within 2. A creature the Orc sees by light shows plain.

## The HUD

## Starting a combat

## The roll dialog

### dirty-fighting · v0.0.680 · Dirty Fighting: a d4 for each Boon, when you choose
Rev: 2
Do: Put **Tobin (level 1)** and **Durgan (level 1)** next to the **Orc Warrior** (Gang Up gives Tobin the Flanking Boon). Tobin uses his Basic Attack with the Dagger twice in a round: the first without ticking Dirty Fighting, the second ticking it. Next round, attack with no Boon (Durgan moved away), and once with Fists.
Expect: Its Damage line in the roll dialog reads "once a round" (not "the first each round"). Dirty Fighting starts unticked in the roll dialog: the first attack deals no extra damage and leaves it unused; ticked on the second, it adds [R] 1d4! Ps per Boon that counts (2 Boons: 2d4!) on any landed Tier, then isn't offered again that round. With no Boon that counts (or as many Banes), or with Fists (not Light), it isn't offered.
## Chat cards

## Conditions and their Tiers

## Movement

## Reactions and Judge

## Areas, light and Cover

## Ending an encounter and resting

## The Encounter Log

## Windows

