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

### fx-guard-effects · v0.0.611 · Per-source Guard Effects, Undo restore & end-of-encounter cleanup
Do: Create a test Effect item **"Cinder Mantle"** with `Value → Guard = 2 + @origin.pow`, `Value → Resist Fire = 2 + @origin.pow`, and `Ends → They gain a higher Guard` (1 round). Apply it from **Durgan** onto **Aveline**; test (1) **Durgan**'s **Lay On Hands** (higher Guard) ending it, (2) applying both without `higherGuard`, dealing 4 damage to **Aveline**, and clicking **Undo** on the damage card, and (3) ending combat while **Aveline** has **Lay On Hands**, a 2-round Condition, **Lingering**, and a custom Effect with `Doesn't end at the end of the encounter` ticked.
Expect: Each Guard source shows its remaining Guard on the Combat HUD pill (e.g. **Cinder Mantle 4**, **Lay On Hands 8**); Guard damage reduces all Guard Effects in parallel and **Undo** restores them; ending combat clears Guard, Lingering, and combat-timed effects while keeping the `Doesn't end at the end of the encounter` Effect.

### fx-sheet-valued · v0.0.608 · Actor Sheet Effects tab −/+ buttons for all valued conditions & linked condition order
Do: Apply **Vulnerable 2** (e.g. from **Durgan**'s **Demoralize**), **Slowed 1**, **Quickened 1**, and **Grabbed** (from **Ogre Chieftain**) to **Aveline**, then open **Aveline**'s **Effects** tab. Click `−` and `+` on **Vulnerable** and **Slowed** (bumping down to 0 removes it). Also check that **Grabbed**'s linked child conditions (**Immobilized**, **Vulnerable 1**) appear directly beneath **Grabbed**, and verify the tab still has only the two **Conditions** and **Effects** blocks.
Expect: Every valued condition shows working `−/+` controls; **Quickened** shows a positive (green/good) icon tone while debuffs show harm tone; **Grabbed**'s linked conditions sort immediately beneath **Grabbed**; duration pills show `EoE` / `Fading` / `EoT` cleanly.

### fx-hud-rules · v0.0.608 · HUD pill polarity & capability-driven Situational buttons for homebrew conditions
Do: Create two custom world Effect items with arbitrary names: (1) **"Sun Spark"** (`+1 Boon on Rolls`), and (2) **"Bog Snare"** (Core behavior `Forced move lock` + Ends: `Save / Shake Off`). Apply both to **Sylwen** and select her token in combat.
Expect: **"Sun Spark"** renders as a green **Buff** (`▲`) pill in Sylwen's HUD and **"Bog Snare"** renders with **Break Free** and **Shake Off** buttons in Sylwen's **Situational** tab purely from its canonical rules/ends (no hardcoded name matching).

### fx-applied-sync · v0.0.608 · Live token light & linked condition value sync when editing an applied Effect
Do: Place **Aveline** on a dark scene, apply an Effect with a `Light` rule (e.g. bright 2 / dim 2) and a `Grant Effect` rule giving **Vulnerable 1** while it lasts. Click the Effect pill in **Aveline**'s HUD to open the Applied Effect Details window, raise the `Light` bright radius to 5 and the granted **Vulnerable** value to 3, then remove the `Light` rule completely.
Expect: **Aveline**'s token light immediately expands to bright 5 on edit, her linked **Vulnerable** condition updates live to **Vulnerable 3**, and removing the `Light` rule restores her original pre-effect token lighting cleanly.

### fx-all-hosts · v0.0.607 · Unified Details rules tab on all 8 item hosts (Weapons, Armor, Gear, Species, Features, Talents, Actions, Effects)
Do: Start a new world. Open **Aveline**'s **Longsword** (Weapon), **Chain Mail** (Armor), a carried **Gear** item (e.g. Torch), and her **Human** Species item, plus **Sylwen**'s **Shifting Aim** and **Steady Draw** Features. On **Aveline**'s **Longsword**, add a `+1 Boon on [Strike] Rolls` rule on the Details tab, verify it applies in her roll dialog while wielded, then stow/drop the Longsword and verify the Boon stops applying. Repeat with a `Resist 2 Fire` rule on **Chain Mail** (worn vs. carried).
Expect: All 8 item types show the unified Details rules tab with host-specific gating hints (*while wielded*, *while worn*, *while carried with qty > 0*, *always while owned*); rules save cleanly with no console errors and respect host gating immediately.

### fx-stage0-rules · v0.0.607 · Stage 0 class & Bestiary passives run from editable canonical rules (no hidden hooks)
Do: In combat with **Aveline**, **Sylwen**, an **Orc Warrior**, and a **Grave Wisp**: (1) move **Sylwen** and make a Ranged Strike to verify **Shifting Aim**'s 1 Field Boon chip and **Steady Draw**'s 1 AP `2dE` chip & Strained +1[D]; (2) bring **Orc Warrior** to Bloodied and check its **Shove** roll for **Cornered**'s +1 Boon; (3) move **Grave Wisp** through **Aveline**'s square to confirm **Drifting** passes through enemies without Collision/Difficult Terrain; (4) open **Aveline**'s **Sworn Blade** and **Kindled Wrath** and confirm every rule is visible and editable on their Details tab.
Expect: Every class and Bestiary passive works identically to before, with all mechanics openly editable as canonical rules and zero console errors.

### fx-spatial-unify · v0.0.607 · Unified Zone & Aura hazards, repeatable Carries, Guard-only Auras, and reload-safe Entering HT
Do: On a combat scene with **Durgan**, **Kaela**, and an **Orc Warrior**: (1) create an Effect with an **Aura** rule that carries 2+ Effects (or a Guard-only Aura with no carried Effect) on **Durgan** and confirm the Aura draws on the map and applies all carried Effects / start-of-turn Guard; (2) have **Kaela** place a Zone with Hazardous Terrain (or use `@Area[...|ht:entering+turn]`), move **Orc Warrior** into it to trigger the Entering HT hit, then reload Foundry (F5) while **Orc Warrior** is still inside and move it within the Zone; (3) have **Durgan** try to **Reposition** **Orc Warrior** into the HT Zone.
Expect: All carried Effects apply cleanly, Guard-only Auras draw and grant Guard at turn start, reloading does NOT trigger a false second Entering HT hit, and **Reposition** still detects the unified HT Zone and avoids it.

### fx-cond-unify · v0.0.606 · Conditions run from editable canonical rules & Called-Out removed
Do: Start a new world. Open the **Conditions** compendium and inspect **Prone**, **Grabbed**, **Daunted**, **Slowed**, **Quickened**, **Blinded**, and **Lingering** on their Details tabs; then open the Token HUD status palette on an **Orc Warrior** token. Apply **Prone** and **Grabbed** (from **Ogre Chieftain**) to **Aveline** and verify **Prone** blocks Advance/Evade while allowing Crawl/Stand and **Grabbed** links Immobilized + Vulnerable 1 and ends when Ogre Chieftain goes Down.
Expect: Every Condition displays its real editable canonical rules (plus explicit Core behavior rows where used, like Low posture on Prone or Held in reach on Grabbed); **Called-Out** is absent from the Token HUD status palette; editing a world copy of a Condition (e.g. changing **Vulnerable** or **Slowed**) overrides the compendium version when applied from the Token HUD.

### fx-dynamic-rules · v0.0.606 · Dynamic effects (Feint, @Boon, Exhausted, Down Slowed) work & edit cleanly
Do: In combat with **Durgan** and an **Orc Warrior**, have **Durgan** use **Feint** on the **Orc Warrior** (Tier 2 or 3) and click the created effect pill in Durgan's HUD; also apply a `@Boon` chip (e.g. from **Goblin Sneak**'s **Dirty Trick** on **Sylwen**) and confirm it applies to Sylwen's next roll and expires cleanly afterward.
Expect: The Feint and `@Boon` effects display their canonical rules and Ends cleanly in the Applied Effect Details window, apply their Boons/Banes on matching rolls, and expire after the matching Action/roll with no console errors.

### fx-details-10 · v0.0.605 · Unified 10-kind Details tab, When-it-works gate, and Aura/Zone Guard & repeatable Carries
Do: Create a test Effect item (or open Aveline's Consecrated Ground Effect). Open its Details tab, click `+ Add rule` to inspect the 4 groups (10 canonical rule kinds), add an Aura rule and confirm both **Guard** and `+ Another carried effect` appear (switch Where it is to On the map to confirm the same rows appear on a Zone), expand **When it works** on any rule, check the new **Ends** rows (Save / Shake Off, Origin state Down/Bloodied/Strained, They leave their square, Origin stops threatening), and expand **Stacking & Exclusivity**.
Expect: Every pane renders cleanly in both dark and light themes with live colored sentences and plain hover-card preview text; adding a second carried effect or toggling Guard updates the preview text immediately with no console errors.

## Hiding

### hide-no-dup · v0.0.604 · Hide review posts once when player and GM are connected
Do: With both a GM client and a player client connected, have Sylwen use Hide behind cover from an Orc Warrior, then move the Orc Warrior into clear view of Sylwen.
Expect: Sylwen's Hide ends once with a single chat line (no duplicate Hide-ended messages).

## The HUD

### hud-fx-open · v0.0.604 · Clicking an effect pill in the HUD opens the Details window
Do: Give Aveline Vulnerable 2 and click its pill in her Bottom HUD (or its popover).
Expect: The system's Applied Effect Details window opens (with the value/duration bar and Details tab), not Foundry's raw ActiveEffect configuration window.

### hud-range · v0.0.601 · The target's range in the HUD is the distance
Do: Select Sylwen and target an Orc Warrior standing next to her, then one diagonally next to her, then one with one empty square between them, then a Large creature (the Ogre Chieftain) next to her on its far side.
Expect: The target card in the HUD reads "1 sq", "1 sq", "2 sq", and "1 sq" for the adjacent Large creature: the distance Chapter 3 counts (adjacent is 1), the same as a weapon's Range band.

## Starting a combat

### turn-tracker · v0.0.595 · The Turn dock is "Kaela's Turn"
Do: Make a new world and start a combat with Kaela and an Orc Warrior. In the Orc Warrior's turn, have Kaela use Overwatch. In Kaela's turn, open the dock above the chat input (its header), use Mark Quarry, then Advance (watch the dock while she moves), and have the Orc Warrior react if it can.
Expect: The header reads "Kaela's Turn", the round, 4 pips and "3/4" at her turn's start (the 4th pip faded). The first line reads "Started with 3 AP" and under it "4 at the start of the encounter; Overwatch (1R) in Orc Warrior's turn" (from round 2 on: "4 regained at the end of round 1"). Mark Quarry reads "−1" with its pips (one ringed); the Advance counts up "N of 6 sq" with a green dot while she moves; the Orc Warrior's Reaction sits where it happened, muted, "(its 1R)", with no pips. No "Turn start +0", no diamond after the pips, no "Guard (unused AP)" row. Heads in plain sentence case, the rounds as plain text. Dark and light both read.

### turn-tracker-float · v0.0.597 · The X Turn tracker during the turn, with the chat closed
Do: Start a combat with Kaela and an Orc Warrior. Collapse the sidebar (or open another tab than the chat). In Kaela's turn, use Mark Quarry, then Advance. Then open the chat tab again.
Expect: "Kaela's Turn" stays on screen during the turn, at the right just above the HUD (beside the sidebar's edge), and updates after each Action and while she moves; its header opens and folds it. With the chat open it sits above the chat's input as before. If it doesn't show, paste the console's `game.twod12.dockInfo()`.

## The roll dialog

### log-band · v0.0.598 · The band is the share of Health taken
Do: Run a short fight (Kaela against an Orc Warrior), let the orc deal Kaela about half her Health, end it and open the Encounter Log.
Expect: Its legend reads "Band by the share of the party's Health taken: Easy up to 25% · Normal up to 45% · Hard up to 55% · Deadly above 55%"; the party line names the band by that % (about 50% reads Hard), with the Rally Points a PC beside it.

## Chat cards

### save-rollall-mods · v0.0.604 · Roll all on a Save card applies Vulnerable and effect modifiers
Do: Give one of two Orc Warriors Vulnerable 2 (and Sickened 1 if testing a Body/Instinct Save), then have Aveline use Word of Radiance on both Orc Warriors and click Roll all.
Expect: Opening the Vulnerable Orc Warrior's roll breakdown shows its Vulnerable 2 Banes (and any matching effect modifiers) actually rolled, matching what clicking its individual Roll button does.

### lingering-title · v0.0.597 · The Lingering damage card's title
Do: Have the Orc Warrior's Barbed Javelin hit Durgan at Tier 3 (Lingering), then end Durgan's turn.
Expect: The Lingering damage card's title ("Lingering [V] 1d10 Pi (Bo/In)") is smaller, like a long Action name on the other cards, on two lines if needed, never cut; the damage stays at its right.

## Movement

### pushpicker-immob · v0.0.604 · Pick-list Push (Word of Radiance) checks Immobilized Action DC
Do: Have Durgan Immobilize an Orc Warrior with Binding Light, then have Aveline cast Word of Radiance on that Orc Warrior and pick it in the Push bar.
Expect: Word of Radiance checks the Immobilized Action DC (rolling 2d12 + Modifier for the Save Action) before moving the Orc Warrior, refusing movement if the roll fails and posting the result to chat.
