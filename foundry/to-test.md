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

### folk-gold · v0.0.729 · Stone Blood is offered on a melee Strike's damage
Do: In a combat, an **Orc Warrior** hits **Durgan (level 1)** with a melee Strike that damages him; then a ranged Strike (or a spell) damages him.
Expect: The melee Strike's damage offers Durgan Stone Blood (0R, "Trigger: A [Melee, Strike] Action damages you"); used, its Guard 6 chip gives him Guard 6. The ranged one doesn't offer it.
Rev: 3

## Hiding

### hide-lines · v0.0.731 · The Hide lines only on the hider
Do: **Sylwen (level 1)** is Hidden from an **Orc Warrior**. Hover Sylwen, then hover the Orc and another PC; select Sylwen and hover the Orc.
Expect: Hovering Sylwen shows her lines to the Orc. Hovering another creature removes them (they don't show on any other token's hover). While Sylwen is selected, they stay.

## The HUD

## Starting a combat

## The roll dialog

### no-narration · v0.0.732 · Only the card, no restating line
Do: **Tobin (level 1)** uses Release on his Dirk, then Regrip (from the sheet and from the HUD), and stows a weapon. **Sylwen (level 1)** reloads, and throws a Dirk if she has one.
Expect: Each does what it does with no chat line saying so (no "Release (0 AP): ...", "Regrip ...", "stows ...", "reloads ...", "is thrown and lands ..."). A skipped Action still posts its "skips" line.

### shove-spoiler · v0.0.731 · Shove's push and Hide's states wait for the whole roll
Rev: 2
Do: **Aveline (level 1)** Shoves an **Orc Warrior** (dice animation on). Then **Sylwen (level 1)** Hides from the Orc behind a wall.
Expect: The push squares appear only once the roll's whole animation has ended (the total gone from the screen), never during it. The Hide card and Sylwen's Hidden / Unsensed state come after her roll's animation too.

### self-cards · v0.0.731 · An Action on its user names no target, and posts no extra line
Do: **Durgan (level 1)**, with an Orc Warrior targeted, uses Raise Shield, then Steel Yourself. **Tobin (level 1)** targets the Orc and uses Tumble, then clicks its Appeal roll.
Expect: Their cards show no Target line, no target names and no Retarget. No line "Durgan raises Round Shield..." after the card. Tumble's Appeal roll is against the Orc's Appeal DC (never Tobin); with nobody targeted, DC 13.

## Conditions and their Tiers

## Movement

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

### sorcerer-folder · v0.0.731 · The Sorcerer's compendium folder
Do: Open the compendium Actions, then Class.
Expect: The folder reads "Sorcerer (Fire)" (Features and Effects too).

### hotbar · v0.0.730 · The HUD's own macro bar
Rev: 5
Do: Select **Tobin (level 1)**'s token. Click an empty slot of the HUD's macro bar (a new macro opens: save it). Drag his Needling Word, his Dirk and the Prone condition (his sheet's conditions) to other slots; drag one slot onto another; page with ▲ ▼; right-click a macro, then Shift+right-click it; press a number key. Deselect every token.
Expect: The ten slots stay after every step (no bar without slots). Each click works (Needling Word used, the Dirk's Basic Attack, Prone toggled); right-click opens the macro, Shift+right-click empties its slot; the number key runs its slot. With no token selected the HUD hides and Foundry's own bar shows the same macros.