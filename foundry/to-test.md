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

## Characters and sheets

## Hiding

## The HUD

### faint-contrast · v0.0.604 · The faint text is readable on the dark surfaces
Do: In the dark scheme, select Aveline and look at the HUD's party strip: each PC's sub-line under the name (Aveline's, Durgan's, Sylwen's, Kaela's) and the small stat labels under their numbers. Then post Aveline's Smite to the chat and read its card's trait line under the title. Glance at the same places in the light scheme.
Expect: That faint text reads without straining, yet is still clearly fainter than the ordinary text beside it (the names, the numbers). No other color changed.

### hud-range · v0.0.601 · The target's range in the HUD is the distance
Do: Select Sylwen and target an Orc Warrior standing next to her, then one diagonally next to her, then one with one empty square between them, then a Large creature (the Ogre Chieftain) next to her on its far side.
Expect: The target card in the HUD reads "1 sq", "1 sq", "2 sq", and "1 sq" for the adjacent Large creature: the distance Chapter 3 counts (adjacent is 1), the same as a weapon's Range band.

## Starting a combat

### turn-tracker · v0.0.595 · The Turn dock is "Sylwen's Turn"
Rev: 1
Do: Make a new world and start a combat with Sylwen and an Orc Warrior. In the Orc Warrior's turn, have Sylwen use Overwatch. In Sylwen's turn, open the dock above the chat input (its header), use Mark Quarry, then Advance (watch the dock while she moves), and have the Orc Warrior react if it can.
Expect: The header reads "Sylwen's Turn", the round, 4 pips and "3/4" at her turn's start (the 4th pip faded). The first line reads "Started with 3 AP" and under it "4 at the start of the encounter; Overwatch (1R) in Orc Warrior's turn" (from round 2 on: "4 regained at the end of round 1"). Mark Quarry reads "−1" with its pips (one ringed); the Advance counts up "N of 6 sq" with a green dot while she moves; the Orc Warrior's Reaction sits where it happened, muted, "(its 1R)", with no pips. No "Turn start +0", no diamond after the pips, no "Guard (unused AP)" row. Heads in plain sentence case, the rounds as plain text. Dark and light both read.

### turn-tracker-float · v0.0.597 · The X Turn tracker during the turn, with the chat closed
Rev: 2
Do: Start a combat with Sylwen and an Orc Warrior. Collapse the sidebar (or open another tab than the chat). In Sylwen's turn, use Mark Quarry, then Advance. Then open the chat tab again.
Expect: "Sylwen's Turn" stays on screen during the turn, at the right just above the HUD (beside the sidebar's edge), and updates after each Action and while she moves; its header opens and folds it. With the chat open it sits above the chat's input as before. If it doesn't show, type `await game.twod12.dockInfo()` in the console (with `await` and the parentheses: without them it prints the function, not the answer) and paste what it prints.

## The roll dialog

### log-band · v0.0.598 · The band is the share of Health taken
Do: Run a short fight (Kaela against an Orc Warrior), let the orc deal Kaela about half her Health, end it and open the Encounter Log.
Expect: Its legend reads "Band by the share of the party's Health taken: Easy up to 25% · Normal up to 45% · Hard up to 55% · Deadly above 55%"; the party line names the band by that % (about 50% reads Hard), with the Rally Points a PC beside it.

## Chat cards

### hit-slam-float · v0.0.605 · Wall collision slam & Option C floating damage
Do: Have Aveline hit an Orc Warrior with Smite (Vigor + Resolve), heal an ally, and Push an Orc Warrior into a wall.
Expect: Smite shows a crisp slash + recoil + stacked Vigor/Resolve editorial numbers with a single crisp slash hit sound; Healing plays the breathy wooden-harp swell; wall collision lunges, squashes, kicks dust/chips, micro-shakes, and plays the layered stone-crash sound.

### settings-org-auto · v0.0.605 · Organized Settings tab & Auto-apply rolled damage
Do: Open Configure Settings → Game System: 2d12; test the search bar, World/Client filter, and Reload filter; then enable "Auto-apply rolled damage" and roll Durgan's Basic Attack damage on an Orc Warrior.
Expect: Settings are grouped into 6 collapsible accordions with World/Client and Instant/Next-roll/Reload badges (`hudHotbar` marked Reload); with Auto-apply on, Durgan's rolled damage applies immediately without clicking Apply (turn it back off afterwards).

### stack-drag-timer · v0.0.605 · Stack Panel drag-to-reorder & auto-skip timer
Do: Trigger a moment where 2+ Reactions are queued (e.g. Aveline's Rebuke + another Reaction) and drag a slab by its `⋮⋮` grip in the Stack Panel; also test enabling "Auto-skip unanswered Reactions" briefly.
Expect: Dragging updates `#2/#3` ranks and canvas map pins live, persists on drop, and refuses dragging a Trigger above an Interrupt; when the auto-skip timer is enabled, the live countdown/pause pill appears in the Stack Panel and pauses on click.

### log-ex-bonus · v0.0.605 · Encounter Log explosion bonus damage
Do: In a combat, have Kaela or Aveline roll exploding damage (`!`) until at least one die explodes, then open the Encounter Log and click Copy for Analysis.
Expect: The damage line notes `(+X from N exploded)` and the Analysis Bundle's `**Exploding dice:**` line shows exact `+X bonus dmg` and `% of raw dmg`.

### heartfire-heat · v0.0.604 · Fireblood's stacks and Heartfire's heat dice
Do: In a combat, Kaela (1 Fireblood stack at the start) uses Heartfire on the Orc Warrior and rolls its damage on a Tier 2 or 3; then Fire Bolt on it in the same turn. In her next turn, Heartfire again.
Expect: The first Heartfire's damage has a "Heat dice" line of 1d8! (1 stack held), and the chat then says "Fireblood: Kaela has 2 stacks (after Heartfire)"; Fire Bolt (1 AP) gives no stack. The next turn's Heartfire rolls 2d8! of heat dice on a Tier 2 or 3 (none on a Tier 1) and Fireblood goes to 3; never above 3.

### lingering-title · v0.0.597 · The Lingering damage card's title
Do: Have the Orc Warrior's Barbed Javelin hit Durgan at Tier 3 (Lingering), then end Durgan's turn.
Expect: The Lingering damage card's title ("Lingering [V] 1d10 Pi (Bo/In)") is smaller, like a long Action name on the other cards, on two lines if needed, never cut; the damage stays at its right.

## Conditions and their Tiers

## Movement

## Reactions and Judge

## Areas, light and Cover

### burning-ground · v0.0.604 · Burning Ground, its recast and Unburnt
Do: In a combat, Kaela casts Burning Ground (a 1 Burst within 6) under the Orc Warrior and a square of her own; next round, cast it again elsewhere. Have Durgan walk into the first one before the recast. Also have Aveline cast it (drag it from the compendium's Spells) on herself.
Expect: A Zone of 4 squares, 2 rounds, Hazardous Terrain for every creature: the orc (and Durgan when he enters) takes [V] 1d8! Fi, once a turn-cycle; Kaela's damage card shows 0 for her (Immune to her own Fire spell: Unburnt). Casting it again ends the first Zone at once. Aveline's own Burning Ground burns her (she has no Unburnt). Fireblood gains a stack after Kaela's casting (2 AP).

## Ending an encounter and resting

## The Encounter Log

## Windows
