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

### canvas-labels · v0.0.725 · Condition plates and lines over Area effects
Do: Place a burning Area (**Kaela (level 1)**'s fire Area, or any Zone with particles) over an **Orc Warrior**; turn on Show Conditions and Show Flanking in the 2d12 Tools drawer; give the Orc Prone.
Expect: The Orc's "Prone" plate under its token, and the Flanking / Line of Effect lines and their plates, draw over the Area's fill and particles; the plate follows the token as it moves and goes when the token is deleted.

## Characters and sheets

### folk-gold · v0.0.703 · Stone Blood, Light Step and Never the Same Way Twice run
Do: In a combat: damage **Durgan (level 1)** until he is Bloodied. **Sylwen (level 1)** uses Light Step and Advances through Difficult Terrain past an **Orc Warrior**. **Kaela (level 1)** uses Never the Same Way Twice, then an Action next to an Orc Warrior that would offer it a Reaction.
Expect: Durgan is offered Stone Blood (0R) and its card gives Guard 6 on a click. Sylwen's Advance costs no extra for the Difficult Terrain and offers the Orc no Reaction. Kaela's next Action offers the Orc no Reaction; the one after it does.

## Hiding

### sneak-gate · v0.0.727 · Sneak needs Hide
Rev: 2
Do: **Sylwen (level 1)**, not hidden: open the Actions tab and click Sneak; then Hide and click Sneak again.
Expect: Before Hide, Sneak's button reads "Not Hidden"; clicking it anyway gives one warning ("Sneak: Not Hidden. Used anyway."), not two. After Hide it works with no warning.

## The HUD

## Starting a combat

## The roll dialog

### routine-check · v0.0.713 · Routine (Tier 2) and the Lead Check
Rev: 2
Do: **Sylwen (level 1)** rolls a Survival check at a DC her 11 + total meets, then at one it doesn't. As GM, type `game.twod12.leadCheck()` in the console and ask for a Perception Lead Check, then a Group Check.
Expect: A Routine button shows only when 11 + her total meets the DC (and she isn't Doomed) and gives Tier 2 without a roll. `game.twod12.leadCheck()` opens the Lead / Group Check window, names the PC with the highest total, and posts a clickable check card in the system's style.

### dual-weapon-dialog · v0.0.727 · The Roll dialog with two weapons
Rev: 3
Do: Have **Durgan (level 1)** hold his Arming Sword and Round Shield and open **Basic Attack** at an **Orc Warrior**.
Expect: The two-weapon block is a table: a column per weapon under its name and hand, rows Distance, Tier 1 to 3 and Your roll, each on one line; the off hand's "▼2 Off hand" is a small button under its column (click: crossed out, the column's Banes drop). Tier names still force a Tier. With the Orc 5 squares away, a column's note reads "Orc Warrior out of range (1)". The bar has no "One roll against ..." line.

## Conditions and their Tiers

## Movement

### shove-follow · v0.0.727 · Shove's Follow goes in a straight line toward the Push's last square
Rev: 3
Do: Give **Durgan (level 1)** a Reach 2 weapon if you can (or use his own); **Shove** an **Orc Warrior** 2 squares; click "Follow (Advance 2)".
Expect: The Follow opens the straight-line picker toward the Orc Warrior's new square (as Lay On Hands'); Durgan can stop on any legal square along that line, up to the squares the Orc went; it costs no AP. If not, the snapshot's "move" trace line names the target it found.

### tumble-dc · v0.0.727 · Tumble's rolls use the enemy's DC
Do: **Tobin (level 1)** targets an **Orc Warrior** and uses Tumble; clear your targets, then click the card's Appeal roll (and Instinct roll).
Expect: The roll window reads "vs Orc Warrior" with DC 11 + the Orc's Appeal (or Instinct), not DC 13.

## Reactions and Judge

### dying-flare-save · v0.0.715 · Dying Flare's Save card updates after rolling and dealing damage
Do: With **Tobin (level 1)** and **Durgan (level 1)** adjacent to a **Grave Wisp**, kill the Grave Wisp so **Dying Flare** triggers; roll Tobin's Save and click Damage while Durgan rolls.
Expect: Each rolled target updates to its Tier result and never reverts to "Roll" after Damage is posted.

## Areas, light and Cover

## Ending an encounter and resting

### mastery-player · v0.0.702 · A player picks their own Mastery
Do: With a player logged in as **Sylwen (level 1)**, win a Normal or harder encounter where she used both the Recurve Bow and the Dirk.
Expect: The pick of which weapon gets +1 Mastery opens on the player's screen, not the GM's.

## The Encounter Log

## Windows

### hotbar · v0.0.727 · Drag to the hotbar
Rev: 4
Do: Drag **Tobin (level 1)**'s Needling Word, his Dirk, and the Prone condition (from his sheet's conditions) to the hotbar; select Tobin's token and click each.
Expect: Each stays in its slot. Needling Word is used as from the sheet; the Dirk makes a Basic Attack with the Dirk; Prone toggles on Tobin's token. Also create a plain macro in an empty slot. If anything disappears, Fail it and say what vanished (the macro's icon, the whole bar, after which click): the snapshot's "hotbar" lines show each redraw (copies, docked, full slots, page).
