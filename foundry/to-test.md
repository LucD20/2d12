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

## Hiding

## The HUD

## Starting a combat

### bp-regain · v0.0.544 · The last creature of a round regains its AP
Do: Start a combat with the four pregens and the four creatures, and order it so the Ogre Chieftain goes last in round 1 (or note who is last). Play round 1 to its end; at the last creature's End Turn, open the console (F12). Then, in round 2, have Aveline swap initiative with an ally at the start of her turn.
Expect: The last creature of round 1 shows "AP regained" in its Turn Log at the end of its turn and starts round 2 with 4 AP. No console line "regained late (at its turn's start)". If the console shows "its turn ended without its regain; regained at the turn change (prior: ...)", the fix caught it: paste that line in the report. Aveline's swap posts no "AP regained" for her and offers no "ends its turn" Reaction (Backhand, Slip Away) at the swap.

## The roll dialog

## Chat cards

## Conditions and their Tiers

## Movement

### bp-evade · v0.0.544 · An Evade crosses only an ally's space
Do: Make the Orc Warrior Bloodied (damage past half its Vigor). Give Sylwen an Evade (Snap Shot's Setup, or the Evade Action) and drag her through the orc's square; then through Kaela's square. Then put the Goblin Sneak Unconscious and try an Evade through its square.
Expect: The Evade's area (dashed edge) doesn't reach past the Bloodied orc's or the Unconscious goblin's square, and the drag is refused with "Evade can't pass through Orc Warrior's space: an ally's space is the one Difficult Terrain an Evade can cross". Through Kaela's square the Evade goes (it costs 1 more). An Advance through the Bloodied orc's square still goes, as Difficult Terrain.

## Reactions and Judge

## Areas, light and Cover

## Ending an encounter and resting

## The Encounter Log

### bp-log · v0.0.544 · A card's Bloodied line, a Minion's ticks, a Zone
Do: Bloody the Orc Warrior, then hit it with Durgan's Drawing Light (its Bloodied line). Hit a Goblin Sneak with Kaela's Basic Attack for a Tier 2. Let the Ogre Chieftain's Crack the Ground land on Aveline. Copy the Encounter Report.
Expect: The orc's States line reads "Orc Warrior (Bloodied): Drawing Light: ..." once, beside its one "→ Bloodied"; the goblin's line reads "2 ticks (of N damage)" with nothing in Reduced and no Attempted above 100%; Aveline's line reads "Aveline is in Crack the Ground (a Zone)".

## Windows
