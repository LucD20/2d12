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

## Chat cards

### card-long-fold · v0.0.639 · A long line folds on a chat card
Rev: 1
Do: Use **Aveline (level 1)**'s Judge on an Orc Warrior and look at its chat card; click its "Judged" line.
Expect: The "Judged" paragraph shows its first lines, faded, with "more"; a click opens it whole. Short lines (Special, the Effect) are written whole as before.

## Conditions and their Tiers

## Movement

## Reactions and Judge

### dying-flare-interrupt · v0.0.640 · Dying Flare happens before the wisp goes Down, and the blow still lands
Rev: 2
Do: With **Aveline (level 1)** Judging a Grave Wisp and **Sylwen (level 1)** next to it, bring the wisp Down with Sylwen's attack. Then do it again with Sylwen already close to Down, so the Flare can drop her.
Expect: Before the damage lands, a Reactions window "Sylwen → Grave Wisp: N [V] held" offers the wisp's **Dying Flare** (an Interrupt; its card has the Special "the damage that triggered it lands even if the Flare takes the triggering creature Down first"). Use it: the Flare's Saves come while the wisp still stands; then the damage lands and the wisp goes Down; then a second window offers Aveline's **Judge (0R)** ("Grave Wisp goes Down"). The second time, Sylwen goes Down from the Flare and her damage **still lands**: the wisp goes Down too (no "never lands").

### stack-interrupt-under · v0.0.639 · An Interrupt goes under the Reaction it answers
Rev: 2
Do: **Aveline (level 1)** Judges an Orc Warrior; bring it to Bloodied, then hit it again with **Sylwen (level 1)** so its Blood for Blood is offered. Use Blood for Blood (alone is fine); when it resolves, make its Strike against Sylwen from its card (Advance, then the Strike, then its damage); Aveline's Shield of Faith is offered as an Interrupt.
Expect: The Reactions window stays open: Blood for Blood's line reads "Its damage next", the footer "Resolving 1 of 1: waits on its damage" and the GM's **Continue**. Shield of Faith appears **indented under Blood for Blood**, with "Sylwen would take N" above it and its Use / Pass. Use it: it resolves first, the damage lands (halved), then the window closes by itself. The record under the damage card has Blood for Blood numbered 1 and Shield of Faith indented under it. A Strike that fails (Tier 1) closes the window by itself.
## Areas, light and Cover

## Ending an encounter and resting

## The Encounter Log

## Windows

