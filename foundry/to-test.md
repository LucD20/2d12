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

### ui-actor-sheets · v0.0.551 · Direction 3 PC & NPC Actor Sheets (AP Diamonds, Option F Strike Bars, Zero-Jump Down)
Do: Open Aveline's PC sheet and Orc Warrior's NPC sheet in combat; resize Aveline's sheet narrow (~550px) and wide (~800px), and reduce Aveline's Health to 0 to trigger the Down banner.
Expect: Preserves the proven ps2 Actions layout with Direction 3 illuminated framing, small-caps serif headers, diamond frequency icons next to each Action section, locked blue AP diamonds, Option F upright crimson Strike tally bars, high-legibility Guard pill, antique-gold Defense/Movement icons with no extra divider under Vigor/Resolve, and a compact overlay Down banner that adds 0px height shift.

## Hiding

## The HUD

## Starting a combat

## The roll dialog

### ui-roll-dialogs · v0.0.546 · Direction 3 Attack & Save Roll Dialogs and Pick Windows
Do: Have Aveline open Smite (targeting Orc Warrior) and Sylwen open Volley (targeting Orc Warrior and Goblin Sneak). Toggle Boons, Banes, Favored, Doomed, Empowered, and Nonlethal; also open a Weapon Hands or Class window.
Expect: Both normal Attack and Save Action Roll Dialogs use Direction 3 muted framing, small-caps serif headers, flat antique bronze primary Roll buttons with crisp cream ink, muted Palette A Tier rows with colored [V]/[R] damage intact, and all manual modifier controls working cleanly in Dark and Light themes.

### ui-item-sheets · v0.0.546 · Direction 3 Item Sheets & Utility Windows
Do: Open Aveline's Smite (Action), Arming Sword (Weapon), Paladin (Class), and an Effect item sheet; open the Encounter Log and Initiative window.
Expect: All item sheets and utility windows follow Foundry's Applications color scheme automatically (Dark and Light) with Direction 3 headers, small-caps tabs, and flat antique bronze active/primary buttons.

## Chat cards

### ui-chat-cards · v0.0.543 · Direction 3 Chat cards & flat colored buttons (Dark and Light)
Do: Have Aveline use Smite on the Orc Warrior, click to expand the written-sum breakdown, roll damage, and have Durgan use Steel Yourself. Switch Foundry's Interface theme between Dark and Light.
Expect: Chat cards and system cards use the muted Direction 3 illuminated framing, crisp light cream text on dark mode, solid muted Tier badges, and flat colored buttons with no bevel/gradient. Expanding the breakdown keeps all dice, modifiers, and Boon/Bane details legible.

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
