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

## Reactions and Judge

### take-the-opening · v0.0.683 · Take the Opening: an ally's Strike that Bloodies or Strains
Do: In a combat, put **Tobin (level 1)** next to the **Orc Warrior** and **Durgan (level 1)** next to it too. Durgan hits the Orc with Basic Attacks until one makes it Bloodied; then one more hit while it is already Bloodied. Then move Tobin 3 squares away and do it again on a new Orc.
Expect: When the hit that makes the Orc Bloodied lands, Tobin is offered Take the Opening in the Reactions stack, against the Orc; its roll shows 1 Boon (Take the Opening's own). The next hit on an already Bloodied Orc offers nothing (unless that hit makes it Strained). With Tobin 3 squares away (out of his weapon's reach) it isn't offered. Tobin's own hits never offer it.

### feint-boon · v0.0.683 · Feint's Boon is an Effect
Do: **Tobin (level 1)** uses Feint on the **Orc Warrior** (roll until a Tier 2, then until a Tier 3), then a Basic Attack on another creature, then on the Orc.
Expect: On a Tier 2 Tobin gains the Effect "Feint (Boon)" (in his dock, value 1), on a Tier 3 the value 2; the card's Tier text shows the Effect as a button. His Basic Attack on the other creature shows no Feint Boon and keeps the Effect; on the Orc it shows 1 (or 2) Boons, then the Effect ends. Needling Word's Boon now behaves the same (it stays through a [Weapon] Action against another creature).

### heckle · v0.0.684 · Heckle: an Interrupt on an enemy's Round or Encounter Action
Do: In a combat, put **Tobin (level 1)** within 5 squares of the **Orc Warrior**, and **Durgan (level 1)** next to the Orc. On the Orc's turn, it uses a Round Action against Durgan; Tobin uses Heckle when offered. Then let the Orc use an At-will Action (Tobin isn't offered Heckle), and once more a Round Action with Tobin 6 squares away. Then give the Orc an Action with two targets (Durgan and Tobin) and Heckle it again.
Expect: After the Orc's AP are paid and before its roll, the Reactions stack offers Tobin Heckle ("would use [the Action]"). Used: the Orc gains the Effect "Heckle (Doomed)" and Riled 1 (1 round); the Orc's roll against Durgan is Doomed (the card names Heckle (Doomed)), then the Effect ends. Not offered for an At-will Action, nor at 6 squares. With two targets, a window asks Tobin which one: only the roll against that one is Doomed.

### effect-value · v0.0.684 · An Effect chip's value
Do: **Tobin (level 1)** uses Needling Word on a Strained **Orc Warrior** until a Tier 2 or 3.
Expect: Tobin's "Needling Word (Boon)" has value 2 (2 Boons on his next [Weapon] Action against the Orc), not 1. (Feint's Tier 3, in feint-boon, gives value 2 the same way.)

### guis-strained · v0.0.685 · Get Under Its Skin on a Strained creature
Do: **Tobin (level 1)** uses Get Under Its Skin (2 AP) on a Strained **Orc Warrior** until a Tier 1, then a Tier 2; then the 3 AP Version on a new Strained Orc until a Tier 2. Then once on an Orc that isn't Strained.
Expect: On the Strained Orc, the Tier 1 gives Provoked 2 by Tobin (1 round), the Tier 2 Provoked 3 (1 round), the 3 AP Version Provoked 3 (Fading, 3 rounds of fading); the Strained line's "1 higher" button shows on the card. The Orc that isn't Strained keeps the Tier's own value (Provoked 1 / 2).

### feint-two · v0.0.686 · Feint on two creatures, and its Critical
Do: **Tobin (level 1)** uses Feint on one **Orc Warrior** until a Tier 3, then on a second Orc Warrior until a Tier 2; then a Basic Attack on each. Then Feint once more until a Critical.
Expect: Tobin has two "Feint (Boon)" Effects (value 2 against the first Orc, 1 against the second); the Basic Attack on the first Orc shows 2 Boons, on the second 1, each Effect ending on its own. On the Critical the card's Critical row shows a button "can't use a Reaction"; the Orc gains "Feinted (Critical)": until the end of Tobin's turn it isn't offered a Reaction against Tobin (it still is against **Durgan (level 1)**).

## Areas, light and Cover

### chosen-switch · v0.0.686 · The Limit rule's Chosen switch, and "caused by whom?"
Do: Open the condition **Staggered** in the Effect editor (Rules tab, its Limit rule). Then apply Daunted to the **Orc Warrior** from the condition window with **Tobin (level 1)** and another PC on the map.
Expect: Staggered's Limit rule shows "Chosen" switched on, and no "Reactions: Allowed" row. The condition window asks "Daunted: caused by whom?" (the same words for Provoked and Grabbed).

## Ending an encounter and resting

## The Encounter Log

## Windows

