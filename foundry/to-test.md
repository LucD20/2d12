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

### fx-guard-effects · v0.0.614 · A Guard Effect's Guard left, on the HUD and the Turn dock
Rev: 1
Do: In a combat, Durgan gives Aveline Lay On Hands (its Guard); then Kaela uses Cinder Stride (Cinder Mantle). Look at Aveline's and Kaela's pills in the HUD, at the Turn dock's "On" rows, and hold Alt over the tokens. Then deal 3 damage to Aveline.
Expect: Each Guard Effect shows its Guard left after its name everywhere, as Vulnerable shows its number: "Lay On Hands 8", "Cinder Mantle 5" (Kaela, Power 3); after the 3 damage, "Lay On Hands 5". The dock's last row still reads "Guard N" (the highest).
### fx-stage0-rules · v0.0.615 · Stage 0 class & Bestiary passives run from editable canonical rules (no hidden hooks)
Rev: 2
Do: In combat with **Aveline**, **Sylwen**, an **Orc Warrior**, and a **Grave Wisp**: (1) move **Sylwen** and make a Ranged Strike to verify **Shifting Aim**'s 1 Field Boon chip and **Steady Draw**'s 1 AP `2dE` chip & Strained +1[D]; (2) bring **Orc Warrior** to Bloodied and check its **Shove** roll for **Cornered**'s +1 Boon; (3) move **Grave Wisp** through **Aveline**'s square to confirm **Drifting** passes through enemies without Collision/Difficult Terrain; (4) open **Aveline**'s **Sworn Blade** and **Sylwen**'s **Steady Draw**, Details tab: the rule "Adds to Basic Attack" has no State row; its "Card line" reads Strained (Sworn Blade) / Strained before the roll (Steady Draw), and When it works is open with that Target state.
Expect: Every class and Bestiary passive works identically to before, with all mechanics openly editable as canonical rules and zero console errors (v0.0.614: no "ActiveEffect … does not exist!"; if it comes back, note which step it came on).


### fx-cond-unify · v0.0.606 · Conditions run from editable canonical rules & Called-Out removed
Do: Start a new world. Open the **Conditions** compendium and inspect **Prone**, **Grabbed**, **Daunted**, **Slowed**, **Quickened**, **Blinded**, and **Lingering** on their Details tabs; then open the Token HUD status palette on an **Orc Warrior** token. Apply **Prone** and **Grabbed** (from **Ogre Chieftain**) to **Aveline** and verify **Prone** blocks Advance/Evade while allowing Crawl/Stand and **Grabbed** links Immobilized + Vulnerable 1 and ends when Ogre Chieftain goes Down.
Expect: Every Condition displays its real editable canonical rules (plus explicit Core behavior rows where used, like Low posture on Prone or Held in reach on Grabbed); **Called-Out** is absent from the Token HUD status palette; editing a world copy of a Condition (e.g. changing **Vulnerable** or **Slowed**) overrides the compendium version when applied from the Token HUD.


### pt24-settings · v0.0.613 · The 2d12 settings organized on V14
Do: Open Configure Settings, then the System tab (2d12). Then enable "Auto-apply rolled damage" and roll Durgan's Basic Attack damage on an Orc Warrior (turn it off after).
Expect: The 2d12 settings are grouped in their accordions with the toolbar (search, World / Client, Reload), the core rows untouched; with Auto-apply on, Durgan's damage applies without Apply. If nothing is organized, paste the console's [twod12 settings] line.

## Hiding

### hide-no-dup · v0.0.604 · Hide review posts once when player and GM are connected
Do: With both a GM client and a player client connected, have Sylwen use Hide behind cover from an Orc Warrior, then move the Orc Warrior into clear view of Sylwen.
Expect: Sylwen's Hide ends once with a single chat line (no duplicate Hide-ended messages).

## The HUD

### hud-range · v0.0.613 · The target's range in the HUD follows a move
Rev: 1
Do: Select Sylwen and target the Goblin Sneak, then move Sylwen, then move the goblin.
Expect: The target card's "N sq" changes after each move, with no need to target again.

### surge-change · v0.0.613 · Surge shows a change in place
Do: In a combat with Kaela, start round 2, then use the Surge editor's − and +.
Expect: The badge shows only the value at rest. On each change the frame blinks once, "+1" (green) or "−1" (red) sits beside the value, the value takes that ink, and both fade after about 2s. With reduced motion, or Canvas motion off, the amount shows still, then goes.

### pt24-versions-hud · v0.0.613 · Every Version's AP on the HUD
Do: Select Aveline and look at Smite and Binding Light in her HUD; then Sylwen's Quick Shots, then Kaela's Burning Ground.
Expect: Each shows its two costs, 2 and 3 AP, side by side at the right of its line (no "+1 AP" hint); clicking one uses that Version.

## Starting a combat

### turn-tracker · v0.0.613 · The Turn dock is "Sylwen's Turn"
Rev: 2
Do: Start a combat with Sylwen and the Orc Warrior; in Sylwen's turn, use Mark Quarry.
Expect: "Sylwen's Turn" shows during the turn. If it doesn't, run `await game.twod12.dockInfo()` and paste `reason`, `lastError`, `box` and `coveredBy`.

### turn-tracker-float · v0.0.597 · The X Turn tracker during the turn, with the chat closed
Rev: 2
Do: Start a combat with Sylwen and an Orc Warrior. Collapse the sidebar (or open another tab than the chat). In Sylwen's turn, use Mark Quarry, then Advance. Then open the chat tab again.
Expect: "Sylwen's Turn" stays on screen during the turn, at the right just above the HUD (beside the sidebar's edge), and updates after each Action and while she moves; its header opens and folds it. With the chat open it sits above the chat's input as before. If it doesn't show, type `await game.twod12.dockInfo()` in the console (with `await` and the parentheses: without them it prints the function, not the answer) and paste what it prints.

## The roll dialog

### log-band · v0.0.598 · The band is the share of Health taken
Do: Run a short fight (Kaela against an Orc Warrior), let the orc deal Kaela about half her Health, end it and open the Encounter Log.
Expect: Its legend reads "Band by the share of the party's Health taken: Easy up to 25% · Normal up to 45% · Hard up to 55% · Deadly above 55%"; the party line names the band by that % (about 50% reads Hard), with the Rally Points a PC beside it.

## Chat cards

### log-ex-bonus · v0.0.605 · Encounter Log explosion bonus damage
Do: In a combat, have Kaela or Aveline roll exploding damage (`!`) until at least one die explodes, then open the Encounter Log and click Copy for Analysis.
Expect: The damage line notes `(+X from N exploded)` and the Analysis Bundle's `**Exploding dice:**` line shows exact `+X bonus dmg` and `% of raw dmg`.


### heartfire-heat · v0.0.613 · Fireblood, an Effect on Kaela, and Heartfire's heat dice
Rev: 2
Do: Start a combat with Kaela and an Orc Warrior. In her turn Kaela uses Heartfire on the Orc Warrior and rolls its damage on a Tier 2 or 3; then Fire Bolt on it in the same turn. In her next turn, Heartfire again (look at the roll dialog and the chat card before Damage), and once more in the turn after that.
Expect: When the encounter starts Kaela gains "Fireblood 1". The first Heartfire's roll dialog and chat card already show the heat dice, 1d6! (1 stack), before Damage is clicked; then the chat says "Kaela has Fireblood 2 (after Heartfire)."; Fire Bolt (1 AP) gives no stack. The next turn's Heartfire shows 2d6! of heat dice on Tiers 2 and 3 (none on a Tier 1) and Fireblood goes to 3; the turn after, it stays 3. The breakdown shows "Heartfire 1d8!" and "Heat dice Nd6!" on two lines.

### stoke-release · v0.0.613 · Stoke releases the Fireblood Effect; its lapse; Down ends it
Rev: 1
Do: With Kaela at Fireblood 2 or 3, in her turn use Stoke, then Heartfire on the Orc Warrior, and roll its damage. In her next turn use Heartfire; the turn after, use Stoke and end her turn with no Fire spell. Then use Stoke while she has no Fireblood. Last, let the Orc Warrior bring Kaela to 0 Health while she has Fireblood.
Expect: Stoke's chat line says the next [Fire, Spell] Action deals Nd8! more (N stacks). Heartfire's damage has a line "Stoke (Nd8!)" in Fire; the Fireblood Effect leaves her token and that casting gives no stack. The unused Stoke: at her turn's end "the release went unused; Kaela loses 1 stack". Stoke with no Fireblood only warns. Down ends her Fireblood.

### save-rollall-mods · v0.0.604 · Roll all on a Save card applies Vulnerable and effect modifiers
Do: Give one of two Orc Warriors Vulnerable 2 (and Sickened 1 if testing a Body/Instinct Save), then have Aveline use Word of Radiance on both Orc Warriors and click Roll all.
Expect: Opening the Vulnerable Orc Warrior's roll breakdown shows its Vulnerable 2 Banes (and any matching effect modifiers) actually rolled, matching what clicking its individual Roll button does.


## Conditions and their Tiers

## Movement

### pushpicker-immob · v0.0.604 · Pick-list Push (Word of Radiance) checks Immobilized Action DC
Do: Have Durgan Immobilize an Orc Warrior with Binding Light, then have Aveline cast Word of Radiance on that Orc Warrior and pick it in the Push bar.
Expect: Word of Radiance checks the Immobilized Action DC (rolling 2d12 + Modifier for the Save Action) before moving the Orc Warrior, refusing movement if the roll fails and posting the result to chat.

## Reactions and Judge

## Areas, light and Cover

### pt24-bg-back · v0.0.613 · Back is not entering
Do: With the Orc Warrior in Burning Ground, move it out so a Reaction offers, then press Back. Also move it through several of the area's squares, out, and back in during the same turn-cycle.
Expect: Back deals no damage; at most one hit per turn-cycle.

### pt24-mantle · v0.0.613 · Cinder Mantle
Do: Kaela (Power 3) uses Cinder Stride, then the Orc Warrior deals Fire damage to her, then more until her Mantle's Guard is gone. Separately, give her a higher Guard from another effect.
Expect: Guard 5 and Fire Resistance 5; the Mantle ends when its Guard reaches 0, when a higher Guard is applied, or after 1 round.

## Ending an encounter and resting

## The Encounter Log

### mg-pt23-log · v0.0.612 · The Encounter Log's Charge line, after the merge
Do: In a combat, Durgan targets one Orc Warrior, then uses Charge on another Orc Warrior. End the combat and open the Encounter Log.
Expect: Charge's line names only the Orc Warrior he charged, not the one targeted before. (The last turn's missing "[AP 4/4]" is the open bug B14, not this test.)

### pt24-b14 · v0.0.613 · The Encounter Log's order
Do: A short fight: Aveline (Judge at the start) and Kaela against the Grave Wisp; end the combat and open the Encounter Log.
Expect: "Start of the encounter" before round 1, with Aveline's Judge in it; each Action's line before its damage and effects. Paste any [twod12 B14] console lines (they name a line with no source and the last turn's AP).

## Windows
