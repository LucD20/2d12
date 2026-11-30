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
- The names: the compendium's PCs Aveline (Paladin, Smite), Durgan (Paladin, Lay On Hands), Sylwen (Archer, Quick Shots), Kaela (Archer,
  Strafe); the NPCs Goblin Sneak, Orc Warrior, Grave Wisp, Ogre Chieftain.

## Characters and sheets

### ui-cleanup · v0.0.587 · The UI branch's cleanup, merged
Do: Make a new world. Open Aveline's sheet (the Effects tab's dots, the Recovery tab: Sleep and Rest only), an Orc Warrior's sheet, Kaela's roll dialog for Strafe, a Save from War Howl (the Check window), a swap of Initiative (a system card), the Initiative card at a combat's start, and an archived Encounter Log's window ("Copy log"). Do it in the dark and the light scheme.
Expect: Everything looks as it did on v0.0.586: no unstyled element, no default Foundry button. The Initiative card's title sits left in its band (it was centered; the cleanup's one look for system cards). The archived log's "Copy log" button is a full-width outlined gold button.


## Hiding

## The HUD

## Starting a combat

### regain-found · v0.0.584 · The creature whose turn ended regains with no console line
Do: Start a combat with the four pregens and the Orc Warriors; play two rounds, ending each turn with End Turn (the last creature of round 1 too).
Expect: Each creature's Turn Log shows "AP regained" at the end of its own turn. The console shows no "its turn ended without its regain" line. If one shows, paste it.

## The roll dialog

### ans-reload · v0.0.582 · A Reload Shot adds 1[D]
Do: Give Kaela a Crossbow from the compendium (in both hands), target the Orc Warrior and use her Basic Attack with the Reload shot chip on; roll until a Tier 2 or 3.
Expect: The roll is Favored. The damage shows the Crossbow's die twice (Tier 2: 2 + 2d4!, a "Reload Shot" die beside the weapon's), no Empowered 1d6!, and Kaela's Empowered (if she has it) is not spent. The Crossbow is unloaded afterwards.

## Chat cards

## Conditions and their Tiers

## Movement

## Reactions and Judge

## Areas, light and Cover

### area-engaged · v0.0.584 · An Area Action takes no Bane for a target Engaged with another
Do: Durgan stands next to an Orc Warrior. Kaela (level 2 Volley, or any Action with an Area) aims at a patch covering the orc; then Kaela uses a Basic Attack on the same orc.
Expect: Volley's roll dialog shows no "Engaged with Durgan (1 Field Bane)" row for the orc. The Basic Attack still shows it.

## Ending an encounter and resting

## The Encounter Log

### minion-three · v0.0.585 · A Minion has 3 ticks
Do: Make a new world (or update the Goblin Sneak from the compendium). Place a Goblin Sneak. Kaela: Strafe it and two other enemies, getting a Tier 2 on the goblin; then a Basic Attack on it.
Expect: The goblin's sheet, HUD and token bar show 3 ticks. The Tier 2 removes 2: the goblin has 1 tick left and counts as Bloodied. Any damaging hit then puts it Down. The Encounter Log reads "2 ticks (of N damage)", then "1 tick".


### bp-log · v0.0.582 · A card's Bloodied line, a Minion's ticks, a Zone
Do: Bloody the Orc Warrior, then hit it with Durgan's Drawing Light (its Bloodied line). Hit a Goblin Sneak with Kaela's Basic Attack for a Tier 2. Let the Ogre Chieftain's Crack the Ground land on Aveline. Copy the Encounter Report.
Expect: The orc's States line reads "Orc Warrior (Bloodied): Drawing Light: ..." once, beside its one "→ Bloodied"; the goblin's line reads "2 ticks (of N damage)" with nothing in Reduced and no Attempted above 100%; Aveline's line reads "Aveline is in Crack the Ground (a Zone)".

## Windows
