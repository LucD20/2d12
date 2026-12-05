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

### scoundrel-pc · v0.0.678 · The Scoundrel and Tobin
Do: In a new world, import **Tobin (level 1)** from the PCs compendium and open his sheet, then his class window (the Scoundrel).
Expect: Health 47 (Vigor 31, Resolve 16), Rally 7, Armor Defense 13 (Medium Armor). His Features: Dirty Fighting, Gang Up, Low Blow; his Actions: Needling Word, Get Under Its Skin, Heckle. The Mastery tab: Dagger 5. The class window: level 1 Features, a Hallmark Action (Get Under Its Skin or Cheap Distraction), a Hallmark Reaction (Take the Opening or Heckle), a Skill Talent; level 2 Swing and a Miss.

## Hiding

### senses-look · v0.0.677 · A sense's look on the map
Rev: 1
Do: In a new world with a dark scene (Global Illumination off, or a Darkness region), give the **Orc Warrior** three senses on its Senses: Tremorsense 6 (Gives Clear, Needs Same ground), Heat Sense 4 (Gives Obscured, Needs Heat), Blindsense 2 (Gives Hidden, Needs Nothing). Put **Durgan (level 1)** in the dark 5 squares from it, then 3, then next to it; look from the Orc's view each time (select the Orc as the GM with token vision on). Then set Durgan's movement to Fly.
Expect: At 5 squares Durgan shows as pink waves (Tremorsense); at 3 and next to it still the pink waves (the first sense that reaches him gives the look). Flying, the waves go (only Hearing's white ripple, in a combat). With only the Heat Sense on the Orc, Durgan glows orange within 4 squares; with only Blindsense, a pale blue outline within 2. A creature the Orc sees by light shows plain.

## The HUD

## Starting a combat

## The roll dialog

### gang-up · v0.0.678 · Gang Up: flanking with any ally
Do: Put **Tobin (level 1)** next to the **Orc Warrior** and **Durgan (level 1)** next to it too, on the same side as Tobin (not opposite). Tobin targets the Orc and uses his Basic Attack; then Durgan does.
Expect: Tobin's roll dialog has the Flanking Boon; Durgan's doesn't. Move Tobin one square away (he no longer threatens the Orc): no Flanking Boon.

### dirty-fighting · v0.0.678 · Dirty Fighting: a d4 for each Boon
Do: As in gang-up (**Tobin** flanking the **Orc Warrior** with Durgan), Tobin uses his Basic Attack with the Dagger. Tick Dirty Fighting in the roll dialog and roll. Then, next round, attack with no Boon (Durgan moved away), and once with Fists.
Expect: With the Flanking Boon, Dirty Fighting adds [R] 1d4! Ps (2 Boons: 2d4!) on any landed Tier, a Tier with no damage of its own included. Ticked once, it isn't offered again that round. With no Boon that counts (or as many Banes), it isn't offered; with Fists (not Light) it isn't offered.

### low-blow · v0.0.678 · Low Blow: Dirty Fighting a second time
Do: Make the **Orc Warrior** Bloodied and put a **Goblin Sneak** next to Tobin too, Durgan flanking both. **Tobin (level 1)** uses his Basic Attack on the Goblin with Dirty Fighting; then a second Basic Attack (same round) on the Orc, then a third on the Goblin.
Expect: The Basic Attack shows "Bloodied/Strained: You can use Dirty Fighting a second time this round...". Against the Bloodied Orc, Dirty Fighting is offered again (the second use); against the Goblin again, it isn't (the creature it was first used on).

### needling-word · v0.0.678 · Needling Word's Boon
Do: **Tobin (level 1)** uses Needling Word on the **Orc Warrior** (force a Tier 2), then his Basic Attack on it. Again with the Orc Strained, then once with the Basic Attack on another creature first.
Expect: On a Tier 2 or 3 Tobin gains "Needling Word (Boon)" (EoT); his next [Weapon] Action against the Orc has 1 Boon, and the effect ends. On a Strained Orc the Strained line's chip makes it 2 Boons (Needling Word (Boon) 2). Known: a [Weapon] Action against another creature ends it too (the card says against the target).

## Chat cards

## Conditions and their Tiers

### scoundrel-provoked · v0.0.678 · Get Under Its Skin and Cheap Distraction
Do: **Tobin (level 1)** uses Get Under Its Skin on the **Orc Warrior** at 2 AP (force each Tier), then at 3 AP. Drag Cheap Distraction from the Actions compendium onto Tobin and use it at 2 AP on a Bloodied Orc (force a Tier 2), then at 3 AP.
Expect: Get Under Its Skin: Provoked 1 / 2 by Tobin (1 round), Provoked 2 (Fading) on a Tier 3; at 3 AP Provoked 2 / 3 / 3, Fading. The card draws its Strained line inside the 2 AP block (its +1 by hand). Cheap Distraction: the Bloodied line shows on the chat card and its Dazed 1 button works on a Tier 2; Staggered (Reactions) (1 round); at 3 AP Vulnerable 1 (1 round) on every Tier.

## Movement

## Reactions and Judge

## Areas, light and Cover

## Ending an encounter and resting

## The Encounter Log

## Windows

