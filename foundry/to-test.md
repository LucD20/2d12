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

### pathfinding-fog · v0.0.690 · A route never goes through undiscovered squares
Do: On a scene with fog, log in as a player (or, as GM, select **Sylwen (level 1)** so you see through her eyes). Drag her toward a square past a wall, into an area not yet discovered, and into a dark room already explored. Then give her Blinded and drag her through squares she explored before.
Expect: The ruler never draws a route through undiscovered squares (into them, the drag is Foundry's own straight line, as before v0.0.689); through explored squares it routes, also in Darkness and while Blinded. The GM with no token selected routes anywhere.
## Reactions and Judge

### heckle · v0.0.687 · Heckle costs 2R
Do: In a combat, put **Tobin (level 1)** within 5 squares of the **Orc Warrior**, and **Durgan (level 1)** next to the Orc. After Tobin's turn, on the Orc's turn, it uses a Round Action against Durgan; Tobin uses Heckle when offered.
Expect: Heckle's card and the Reactions stack read 2R; the Orc's roll against Durgan is Doomed and the Orc is Riled 1, as before; Tobin's next turn begins with 2 AP of 4 (the console's "began its turn with 2 AP"), not 3.
Rev: 2
### guis-3ap-strained · v0.0.688 · Get Under Its Skin's 3 AP Version shows its Strained line
Do: **Tobin (level 1)** picks Get Under Its Skin's 3 AP Version in the roll dialog against a Strained **Orc Warrior**, and rolls it.
Expect: The roll dialog and the chat card show the Strained line ("The Provoked's value is 1 higher (at most 3)") under the 3 AP Version, as they do under the 2 AP one; the card on the sheet still reads "As the 2 AP Version, and ...".

### npc-no-class-warning · v0.0.688 · An NPC's attack names no missing Class
Do: In a combat, the **Orc Warrior** attacks Durgan with Hamstringing Axe; the **Grave Wisp** uses Guttering Glance.
Expect: No warning "No Arms Modifier: add a Class to this character." (nor Power); the roll uses the NPC's own Modifier.

### eot-and-busy-console · v0.0.688 · Two console lines for the bugs not reproduced
Do: Play a few rounds as in playtest 26: **Sylwen (level 1)** uses Quick Shots 3 AP on an **Orc Warrior**; **Tobin (level 1)** Heckles; Sylwen uses Slip Away.
Expect: The Orc's Hindered (EoT) ends at the end of its next turn. If it doesn't, or "the damage waits" shows again, Fail and paste the console's `[twod12 EoT]` or `[twod12 busy]` line.

## Areas, light and Cover

## Ending an encounter and resting

## The Encounter Log

## Windows

