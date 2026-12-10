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

### target-you · v0.0.728 · Actions on their user need no target
Do: **Aveline (level 1)** with a creature targeted: uses Raise Shield, then Steel Yourself.
Expect: Both apply to Aveline herself (not the targeted creature), once each; their cards read "Target: You".

### compendium-folders · v0.0.728 · Nested, colored compendium folders
Do: Open the compendiums Actions, Features and Talents, Weapons and Armor, Effects.
Expect: Colored folders: Class (Archer, Paladin, Scoundrel, Sorcerer inside), Folk (Human, Dwarf, Elf), Spells (Evocation), Weapons (Bows, Knives, Shields, Swords), Basic Actions, Talents, Weapon Techniques, Armor Reactions. White text reads on every color.

## Hiding

### sneak-overlay · v0.0.728 · Sneak shows where you would be seen
Do: In a combat, **Sylwen (level 1)** is Unsensed to an **Orc Warrior** (Hide behind a wall, then mark Unsensed by hand if needed). Sylwen uses Sneak.
Expect: Her movement area shows light gold squares where the Orc would see her (she would become Hidden to it there); squares behind the wall have none.

## The HUD

## Starting a combat

## The roll dialog

### check-buttons · v0.0.728 · A card's Check buttons in view, and its Check card's bottom
Do: **Tobin (level 1)** targets an **Orc Warrior** and uses Tumble (1 AP). Click the Appeal roll button under the card's Special line.
Expect: The Appeal roll and Instinct roll buttons show under the folded Special line without opening it (they hide when it is opened). The Appeal roll card ends on its result: no "No target" line, one rule at most.

### shove-spoiler · v0.0.728 · Shove's push waits for the dice
Do: **Aveline (level 1)** Shoves an **Orc Warrior** (dice animation on).
Expect: The push squares appear only once the dice and the total are shown, never while they roll. Tumble 1 AP still Advances half Speed (at least 2).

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

### hotbar · v0.0.730 · The HUD's own macro bar
Rev: 5
Do: Select **Tobin (level 1)**'s token. Click an empty slot of the HUD's macro bar (a new macro opens: save it). Drag his Needling Word, his Dirk and the Prone condition (his sheet's conditions) to other slots; drag one slot onto another; page with ▲ ▼; right-click a macro, then Shift+right-click it; press a number key. Deselect every token.
Expect: The ten slots stay after every step (no bar without slots). Each click works (Needling Word used, the Dirk's Basic Attack, Prone toggled); right-click opens the macro, Shift+right-click empties its slot; the number key runs its slot. With no token selected the HUD hides and Foundry's own bar shows the same macros.