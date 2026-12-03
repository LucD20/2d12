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

### sheet-action-groups · v0.0.642 · Weapon and Spells inside each Frequency on the sheet
Rev: 1
Do: Open **Kaela (level 1)**'s sheet, Actions tab; then **Sylwen (level 1)**'s.
Expect: Inside each Frequency section, the ungrouped Actions first (no word), then a quiet "Spells" line with Kaela's spells, then a quiet "Weapon" line with the Weapon Attack (and a Technique); Granted, Escalation and Reactions are not grouped. Dragging an Action still orders it inside its group.

## Hiding

## The HUD

### hud-action-groups · v0.0.642 · Weapon and Spells inside each Frequency on the HUD
Rev: 1
Do: Select **Kaela (level 1)**'s token and open the HUD's Actions tab; then select **Sylwen (level 1)**'s token and look at the same tab.
Expect: In each Frequency column, Actions with no group come first with no word above them; then a quiet "Spells" word (Kaela: Blood Bloom, Fire Bolt, Cinder Stride under it), then a quiet "Weapon" word (the Weapon Attack; Sylwen's Recurve Bow Technique if unlocked). Sylwen's Quick Shots has no word. No "Spells" word appears for Sylwen. The Reactions tab is not grouped.

## Starting a combat

### log-ap-began · v0.0.643 · The log's AP tag counts the AP the turn began with
Rev: 1
Do: Start a combat with **Aveline (level 1)** and two Orc Warriors; before Aveline's first turn, use her Judge Reaction (0R) or any Reaction that costs AP on an Orc's turn; then on her turn use 2 AP and end it; open the Encounter Log.
Expect: Aveline's line reads the AP she began her turn with (for example "[AP 2/3, kept 1]" if a Reaction cost 1 AP; "[AP 2/4, kept 2]" otherwise). The console has a line "began its turn with 3 AP of 4" only when she began short. Every creature's regain still shows "AP regained +4" at its turn's end.

## The roll dialog

## Chat cards

## Conditions and their Tiers

## Movement

## Reactions and Judge

## Areas, light and Cover

## Ending an encounter and resting

## The Encounter Log

## Windows

