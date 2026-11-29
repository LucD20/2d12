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

## Starting a combat

## The roll dialog

### ui-roll-dialogs · v0.0.556 · Direction 3 Editorial Roll Dialogs (Option A Card, SVG Symbols, Header AP Tabs, Footer Live Formula & +1 AP Spender)
Rev: 2
Do: Have Aveline open Smite (targeting Orc Warrior), Durgan open Relocate or Trip (multi-version + multi-attribute), and Sylwen open Volley (targeting Orc Warrior and Goblin Sneak). Toggle Boons, Banes, Favored, Doomed, Empowered, and Smite's +1 AP spender; also test with Bloodied / Strained active.
Expect: Action Card uses Option A run-in prose + aligned Tier block (Flavor kept); multi-version AP tabs sit cleanly in the card header so dual Attribute/Weapon Roll buttons never overflow; Quick-Add buttons stay on one line with crisp distinct SVG symbols (▲/▼/▲▲/▼▼/✦); active state effects appear before Empowered; footer shows quiet live formula (and Save's live target Bane/Boon translation) + optional +1 AP spender toggle beside Roll.

### ui-item-sheets · v0.0.556 · Direction 3 Item Sheets & Option A Solo Cards
Rev: 2
Do: Open Aveline's Smite (Action), Arming Sword (Weapon), Paladin (Class), and an Effect item sheet; also click Card on a chat message.
Expect: Solo Action Cards and Item Sheet previews use the unified Direction 3 Option A layout (serif small-caps title + frequency diamond, run-in bold prose, aligned Tier block with quiet 3px semantic left ticks, flat Version/Mode subheaders) in Dark and Light themes.

## Chat cards

### ui-chat-cards · v0.0.556 · Direction 3 Editorial Chat Cards (Attack, Multi-Target, Unified Save, Non-Roll, Standalone Damage)
Rev: 2
Do: Have Aveline use Smite on Orc Warrior (expand Roll breakdown, click Damage, expand Damage breakdown, click Apply and [=] ledger); have Sylwen use Volley on Orc Warrior and Goblin Sneak (test Roll all / Damage / Apply all / Settled Auto-Fold); have Aveline use Bulwark of Faith and Charge (check long text fade-to-expand). Switch Foundry's Interface theme between Dark and Light.
Expect: 4px semantic left margin bar (Warm Ochre T1 / Forest Green T2 / Slate Blue T3 / Gold Crit / Aubergine Reaction), flat header with frequency diamond and quiet Card button (no Flavor on chat cards), Option B Result Strip + full-width Written-Sum Roll & Damage Breakdowns with polyhedral SVG dice, State Tag Only 1-line post-apply with 0px vertical shift from Damage -> Apply, Retarget preserved until Apply, Unified Save Card with Tiers above targets while waiting and Tier 1 -> Tier 3 in-place merge once rolled, and fade-to-expand on long non-roll prose.

## Conditions and their Tiers

## Movement

## Reactions and Judge

### ui-stack-panel · v0.0.543 · Option A LIFO Active Stack Panel & in-place Chat chain
Do: Have Aveline use Smite to deal lethal damage to the Grave Wisp (triggering Dying Flare) or have Aveline stand near the Orc Warrior and trigger Rebuke / Shield of Faith. Hover the slab in the Stack Panel, then click Trigger.
Expect: Live reaction prompts appear in the canvas-edge Active Stack Panel (LIFO Top -> Bottom) instead of cluttering Chat; hovering a slab highlights the creature on the map; resolving attaches a compact in-place Triggered/Interrupted block to the triggering card without deleting and reposting the card at the bottom of Chat.

### pt13-rx · v0.0.543 · Backhand's and Dying Flare's targets
Do: Durgan ends his turn next to the Ogre Chieftain; with the ogre's token selected, use Backhand and click its damage and Pushed 2 buttons. Then Kaela takes the Grave Wisp Down with a Basic Attack, with the wisp targeted; use Dying Flare.
Expect: Backhand's 1d6 Blunt damage card goes to Durgan, not the ogre, and Durgan is Pushed. Dying Flare is not aimed at the wisp: its 1 Emanation around the wisp holds the creatures next to it, each makes its Instinct Save, and the wisp is not among them.

## Areas, light and Cover

## Ending an encounter and resting

## The Encounter Log

## Windows
