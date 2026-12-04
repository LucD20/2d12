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

## Hiding

## The HUD

## Starting a combat

## The roll dialog

### ck-sheet · v0.0.653 · A Check from the sheet, in the new window
Rev: 1
Do: With **Aveline (level 1)**, roll an Appeal Check from her sheet; add a Boon, then a Bane; type 15 in the DC; change the roll mode to Blind; fold "The roll"; Roll.
Expect: A window 520 wide: a card head ("Appeal Check", Aveline's picture at its right), the Tiers, "The roll" open with a line per Boon and Bane, the sum row with the DC you typed, the Tier bar, and a bar with the roll mode, "One roll against DC 15" and Roll; no Cancel. The message is blind. Open it again: "The roll" is open (its fold isn't remembered).

### ck-save-card · v0.0.653 · A Save from a Save card
Rev: 1
Do: With **Aveline (level 1)**, use Word of Radiance on an **Orc Warrior**; as the GM, roll the Orc Warrior's Save from the card.
Expect: The same window, with the Save's DC and the user's Banes turned around as a named line; no roll mode in the bar; the result is written on the Save card as before.

### ck-shake-off · v0.0.653 · Shake Off in the new window
Rev: 1
Do: Give **Durgan (level 1)** Lingering; use Shake Off.
Expect: The window's head reads "Shake Off: Body Save" (or the better Attribute), against DC 13; the result ends or halves the Lingering as before.

### ck-tumble · v0.0.653 · Tumble against two creatures, and Target
Rev: 1
Do: With **Sylwen (level 1)**, target an **Orc Warrior** and a **Goblin Sneak**; use Tumble and roll its Check. In the window, press Target, untarget the Goblin Sneak, and press Target again.
Expect: An "Against" line names both; "A second creature" is a Bane line in "The roll"; the DC is the higher of their Attribute DCs. After Target, only the Orc Warrior is named, the Bane line is gone and the DC follows.

### ck-unconscious · v0.0.653 · An Unconscious Body Save with Daunted
Rev: 1
Do: Bring **Durgan (level 1)** to 0 Vigor with Daunted on him; roll his Body Save at the start of his turn.
Expect: Daunted shows as a line in "The roll" (or as "Doesn't apply" with its reason, which you can click to count); the roll mode you pick reaches the message.

### ck-smite-light · v0.0.653 · Smite's light gives its Bane to Hide
Rev: 1
Do: With **Kaela (level 1)**, hit an **Orc Warrior** with Smite (its light Tier); then, as the GM, have the Orc Warrior use Hide.
Expect: The Orc Warrior's Hide roll shows "Smite (Bright light)" as a Bane line; its Effect no longer says "Hide isn't written yet".

## Chat cards

## Conditions and their Tiers

## Movement

## Reactions and Judge

## Areas, light and Cover

## Ending an encounter and resting

## The Encounter Log

## Windows

