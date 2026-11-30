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

### ui-actor-sheets · v0.0.556 · Direction 3 PC & NPC Actor Sheets (Whole-Sheet Scroll, Heater Guard Icon, Escalation Column, Option A Action Preview)
Rev: 2
Do: Open Aveline's PC sheet and Orc Warrior's NPC sheet in combat; scroll down through the Actions tab, click an Action row (e.g. Smite) to expand its preview card, check the Guard pill and Escalation rungs, and reduce Aveline's Health to 0 to trigger the Down cell.
Expect: The whole sheet scrolls smoothly (header scrolls with the tabs), Guard displays a crisp centered heater shield icon, Escalation rungs stack cleanly as a vertical column, and the expanded Action preview uses the Option A editorial layout (run-in bold prose + aligned Tier block with Warm Ochre / Forest Green / Slate Blue / Gold left ticks).

## Hiding

## The HUD

### self-gone · v0.0.582 · No Self trait; Actions on their user still work
Do: Make a new world (or update Sylwen and Aveline from the compendium). Sylwen: use Take Aim and Evade with a goblin targeted. Aveline: use Word of Radiance with two enemies next to her; Steel Yourself. Open any Action's sheet: set its Distance to "self", clear its Targets, and use it.
Expect: No card shows a Self trait. Take Aim and Steel Yourself act on their user (no target row; an Effect lands on the user even with a goblin targeted); the Evade moves Sylwen, not the goblin. Word of Radiance's Emanation is around Aveline and hits the enemies in it. The Action you edited acts on its user like Take Aim.

## Starting a combat

### bp-regain · v0.0.582 · The last creature of a round regains its AP
Do: Start a combat with the four pregens and the four creatures, and order it so the Ogre Chieftain goes last in round 1 (or note who is last). Play round 1 to its end; at the last creature's End Turn, open the console (F12). Then, in round 2, have Aveline swap initiative with an ally at the start of her turn.
Expect: The last creature of round 1 shows "AP regained" in its Turn Log at the end of its turn and starts round 2 with 4 AP. No console line "regained late (at its turn's start)". If the console shows "its turn ended without its regain; regained at the turn change (prior: ...)", the fix caught it: paste that line in the report. Aveline's swap posts no "AP regained" for her and offers no "ends its turn" Reaction (Backhand, Slip Away) at the swap.

### rally-third · v0.0.583 · A Rally Point heals a third of the Health Pool
Do: Durgan and Sylwen: take some damage, then use Steel Yourself (1 Rally Point each). Kaela: use Tend on Durgan. End the fight and read the Encounter Log's "RP a PC".
Expect: Each Rally Point heals 17 on Durgan (Health 50) and 14 on Sylwen (Health 41); the sheets' Rally line shows the same; Tend's heal uses the target's 17. The Encounter Log's cost divides the damage by 17 + 17 + 14 + 14 = 62.

## The roll dialog

### ans-reload · v0.0.582 · A Reload Shot adds 1[D]
Do: Give Kaela a Crossbow from the compendium (in both hands), target the Orc Warrior and use her Basic Attack with the Reload shot chip on; roll until a Tier 2 or 3.
Expect: The roll is Favored. The damage shows the Crossbow's die twice (Tier 2: 2 + 2d4!, a "Reload Shot" die beside the weapon's), no Empowered 1d6!, and Kaela's Empowered (if she has it) is not spent. The Crossbow is unloaded afterwards.

### ui-roll-dialogs · v0.0.556 · Direction 3 Editorial Roll Dialogs (Option A Card, SVG Symbols, Header AP Tabs, Footer Live Formula & +1 AP Spender)
Rev: 2
Do: Have Aveline open Smite (targeting Orc Warrior), Durgan open Relocate or Trip (multi-version + multi-attribute), and Sylwen open Volley (targeting Orc Warrior and Goblin Sneak). Toggle Boons, Banes, Favored, Doomed, Empowered, and Smite's +1 AP spender; also test with Bloodied / Strained active.
Expect: Action Card uses Option A run-in prose + aligned Tier block (Flavor kept); multi-version AP tabs sit cleanly in the card header so dual Attribute/Weapon Roll buttons never overflow; Quick-Add buttons stay on one line with crisp distinct SVG symbols (▲/▼/▲▲/▼▼/✦); active state effects appear before Empowered; footer shows quiet live formula (and Save's live target Bane/Boon translation) + optional +1 AP spender toggle beside Roll.

### ui-item-sheets · v0.0.556 · Direction 3 Item Sheets & Option A Solo Cards
Rev: 2
Do: Open Aveline's Smite (Action), Arming Sword (Weapon), Paladin (Class), and an Effect item sheet; also click Card on a chat message.
Expect: Solo Action Cards and Item Sheet previews use the unified Direction 3 Option A layout (serif small-caps title + frequency diamond, run-in bold prose, aligned Tier block with quiet 3px semantic left ticks, flat Version/Mode subheaders) in Dark and Light themes.

## Chat cards

### ans-thrown · v0.0.582 · A thrown Dagger lands in the target's space
Do: Kaela draws her Dagger; target the Goblin Sneak 3 or more squares away and use her Basic Attack with the Dagger thrown.
Expect: After the roll, a line says "Kaela's Dagger is thrown and lands in Goblin Sneak's space: Interact picks it up". On her sheet the Dagger is Dropped, and her hand is free.

### ui-chat-cards · v0.0.556 · Direction 3 Editorial Chat Cards (Attack, Multi-Target, Unified Save, Non-Roll, Standalone Damage)
Rev: 2
Do: Have Aveline use Smite on Orc Warrior (expand Roll breakdown, click Damage, expand Damage breakdown, click Apply and [=] ledger); have Sylwen use Volley on Orc Warrior and Goblin Sneak (test Roll all / Damage / Apply all / Settled Auto-Fold); have Aveline use Bulwark of Faith and Charge (check long text fade-to-expand). Switch Foundry's Interface theme between Dark and Light.
Expect: 4px semantic left margin bar (Warm Ochre T1 / Forest Green T2 / Slate Blue T3 / Gold Crit / Aubergine Reaction), flat header with frequency diamond and quiet Card button (no Flavor on chat cards), Option B Result Strip + full-width Written-Sum Roll & Damage Breakdowns with polyhedral SVG dice, State Tag Only 1-line post-apply with 0px vertical shift from Damage -> Apply, Retarget preserved until Apply, Unified Save Card with Tiers above targets while waiting and Tier 1 -> Tier 3 in-place merge once rolled, and fade-to-expand on long non-roll prose.

## Conditions and their Tiers

### ans-wounding · v0.0.582 · Wounding Shot's Lingering is Piercing
Do: Import Sylwen again (or update her Hunting Bow from the compendium). Without moving, use Wounding Shot on the Orc Warrior until a Tier 2.
Expect: Its card reads "Lingering 1 Pi (Bo/In)" (Tier 3: "Lingering 2 Pi"); the orc gets a Piercing Lingering, which its damage at the end of its turn deals as Piercing.

## Movement

### bp-evade · v0.0.582 · An Evade crosses only an ally's space
Do: Make the Orc Warrior Bloodied (damage past half its Vigor). Give Sylwen an Evade (Snap Shot's Setup, or the Evade Action) and drag her through the orc's square; then through Kaela's square. Then put the Goblin Sneak Unconscious and try an Evade through its square.
Expect: The Evade's area (dashed edge) doesn't reach past the Bloodied orc's or the Unconscious goblin's square, and the drag is refused with "Evade can't pass through Orc Warrior's space: an ally's space is the one Difficult Terrain an Evade can cross". Through Kaela's square the Evade goes (it costs 1 more). An Advance through the Bloodied orc's square still goes, as Difficult Terrain.

## Reactions and Judge

### ui-stack-panel · v0.0.543 · Option A LIFO Active Stack Panel & in-place Chat chain
Do: Have Aveline use Smite to deal lethal damage to the Grave Wisp (triggering Dying Flare) or have Aveline stand near the Orc Warrior and trigger Rebuke / Shield of Faith. Hover the slab in the Stack Panel, then click Trigger.
Expect: Live reaction prompts appear in the canvas-edge Active Stack Panel (LIFO Top -> Bottom) instead of cluttering Chat; hovering a slab highlights the creature on the map; resolving attaches a compact in-place Triggered/Interrupted block to the triggering card without deleting and reposting the card at the bottom of Chat.

## Areas, light and Cover

## Ending an encounter and resting

### ans-sleep · v0.0.582 · No Breather; a Sleep removes Nonlethal damage
Do: Give Aveline some Nonlethal damage (her sheet's Health, Nonlethal). Open her Upkeep tab, the HUD's Utility tab and the Recovery window; complete a Sleep.
Expect: No Breather anywhere (only Sleep and Rest). The Sleep card says "Now: removes N Nonlethal" before, and its chat card "N Nonlethal damage removed. Daily Actions are renewed"; her Nonlethal damage is 0 after.

## The Encounter Log

### bp-log · v0.0.582 · A card's Bloodied line, a Minion's ticks, a Zone
Do: Bloody the Orc Warrior, then hit it with Durgan's Drawing Light (its Bloodied line). Hit a Goblin Sneak with Kaela's Basic Attack for a Tier 2. Let the Ogre Chieftain's Crack the Ground land on Aveline. Copy the Encounter Report.
Expect: The orc's States line reads "Orc Warrior (Bloodied): Drawing Light: ..." once, beside its one "→ Bloodied"; the goblin's line reads "2 ticks (of N damage)" with nothing in Reduced and no Attempted above 100%; Aveline's line reads "Aveline is in Crack the Ground (a Zone)".

## Windows
