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

## Hiding

## The HUD

## Starting a combat

## The roll dialog

## Conditions and their Tiers

## Movement

### drag-line · v0.0.691 · Your drag's line is kept when it is no dearer
Do: **Kaela (level 1)** uses Cinder Stride and drags diagonally (as in the playtest: down and to the left) with nothing in the way. Then drag her across a wall's end so the straight line is blocked. As GM, drag the **Ogre Chieftain** (Large, an NPC) a few squares past the PCs.
Expect: Kaela goes along the diagonal you dragged (the trail is diagonal, not an L); past the wall the ruler routes around it. The Ogre routes by the same rules (around the PCs' spaces, which it can't cross), with no fog limit for an NPC the GM drags. If the Ogre's route still looks wrong, Fail and say what it drew.

### tobin-two · v0.0.695 · Tobin's picture and the second Tobin
Do: Open **Tobin (level 1)** and **Tobin (level 1, Cheap Distraction)** from the compendium and put both on a map.
Expect: Both show Tobin's picture (sheet and token). The second has Cheap Distraction and Take the Opening where the first has Get Under Its Skin and Heckle; everything else (Dirty Fighting, Gang Up, Low Blow, Needling Word, the Dagger, Medium Armor, Look at Me) is the same.

### large-area · v0.0.692 · A Large creature's movement area fits its whole space
Do: As GM, in a combat, place the **Ogre Chieftain** (Large) above a 1-square gap between walls, then beside a strip of Difficult Terrain 1 square wide under only one of its columns; drag it (and Advance) each time.
Expect: The area never goes down the 1-square gap (its space doesn't fit; the route goes around if there is a way); over the strip, the area is 1 square shorter, as if all of it were Difficult. If the area still goes where the Ogre can't, Fail and say where.

### large-charge · v0.0.694 · A Large creature's Charge takes the nearest line that works
Do: As GM, in a combat, put the **Ogre Chieftain** (Large) 6 squares to the right of **Kaela (level 1)**, with Kaela level with the Ogre's lower row and **Tobin (level 1)** just below that row, between them; target Kaela and use Charge. Then put Kaela level with its upper row. Then put **Durgan (level 1)** in the straight line between them (on the row level with Kaela) and Charge again.
Expect: The first two times the line runs straight right to left along the Ogre's rows and stops with Kaela in Reach (not at Tobin), and the Charge's Basic Attack is offered. With Durgan in the straight line, the Charge takes another line that reaches Kaela if there is one; if none does, it shows where it stops and why.

### backhand-source · v0.0.694 · Backhand's damage is the Ogre's
Do: As GM, end **Durgan (level 1)**'s turn adjacent to the **Ogre Chieftain**; use its Backhand and click its damage button.
Expect: The damage card is titled Backhand, the Encounter Log writes it as the Ogre's (not "?"), and the console has no "[twod12 B14]" line.

## Reactions and Judge

### heckle-held · v0.0.691 · Heckle Dooms the held Action even with no target known
Do: In a combat, **Tobin (level 1)** within 5 squares of the **Ogre Chieftain**; as GM, use its Crushing Grip on **Kaela (level 1)**, first with Kaela targeted before clicking, then without targeting anyone first. Tobin uses Heckle each time.
Expect: Both times the Ogre's roll is Doomed (3 dice, the two lowest kept) and it is Riled 1. The second time, the console has a line starting "[twod12 held]".

### eot-and-busy-console · v0.0.688 · Two console lines for the bugs not reproduced
Do: Open the browser console (F12) and type EoT, then busy, in its Filter box (not on the command line). Play a few rounds: **Sylwen (level 1)** uses Quick Shots 3 AP on an **Orc Warrior**; **Tobin (level 1)** Heckles; Sylwen uses Slip Away.
Expect: The Orc's Hindered (EoT) ends at the end of its next turn and no "the damage waits" notice shows. If either happens, Fail and paste the console line the filter shows ("[twod12 EoT] ..." or "[twod12 busy] ..."); if neither happens, Pass.
Rev: 2

## Areas, light and Cover

## Ending an encounter and resting

## The Encounter Log

## Windows

