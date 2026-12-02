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

### mg-world · v0.0.612 · The merged system in a new world
Do: Make a new world on v0.0.612 and watch the console (F12) while it loads. Drop Aveline, Durgan, Sylwen and Kaela on a scene with an Orc Warrior and open each sheet. On Kaela's sheet open the Details tab of Fireblood, then of Unburnt: select Fireblood's second rule and look at its pane; look at Unburnt's rule under "Has".
Expect: No error in the console when the world loads or a sheet opens. Fireblood has two rules: "At the start of each encounter: it gains Fireblood." and "After it uses a [Fire, Spell] Action that costs 2 AP or more (once a turn): it gains Fireblood, its value raised by 1 (at most 3), unless a release went into that Action."; the second one's pane shows the trigger "After it uses an Action", the Action filter (Fire, Spell), "2 AP or more", "Once a turn", "Raised by 1", "At most 3" and "When a release went into that Action". Unburnt reads "Has Immune Fire, only against the damage of its own [Fire, Spell] Actions.", with the switch "Against the damage of its own Actions" on and the traits Fire and Spell under it. Kaela's sheet lists no Fire Immunity in its Damage block (it is not a general Immunity).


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

### pt24-b1 · v0.0.613 · The open Build row's AP stamp
Do: Open Aveline's sheet with Foundry's interface in light, Build tab, and open a Level 1 feature's row.
Expect: Its "X AP" stamp in the title is light on the dark band, not black.

### pt24-settings · v0.0.613 · The 2d12 settings organized on V14
Do: Open Configure Settings, then the System tab (2d12). Then enable "Auto-apply rolled damage" and roll Durgan's Basic Attack damage on an Orc Warrior (turn it off after).
Expect: The 2d12 settings are grouped in their accordions with the toolbar (search, World / Client, Reload), the core rows untouched; with Auto-apply on, Durgan's damage applies without Apply. If nothing is organized, paste the console's [twod12 settings] line.

## Hiding

### hide-no-dup · v0.0.604 · Hide review posts once when player and GM are connected
Do: With both a GM client and a player client connected, have Sylwen use Hide behind cover from an Orc Warrior, then move the Orc Warrior into clear view of Sylwen.
Expect: Sylwen's Hide ends once with a single chat line (no duplicate Hide-ended messages).

## The HUD

### faint-contrast · v0.0.604 · The faint text is readable on the dark surfaces
Do: In the dark scheme, select Aveline and look at the HUD's party strip: each PC's sub-line under the name (Aveline's, Durgan's, Sylwen's, Kaela's) and the small stat labels under their numbers. Then post Aveline's Smite to the chat and read its card's trait line under the title. Glance at the same places in the light scheme.
Expect: That faint text reads without straining, yet is still clearly fainter than the ordinary text beside it (the names, the numbers). No other color changed.


### hud-fx-open · v0.0.604 · Clicking an effect pill in the HUD opens the Details window
Do: Give Aveline Vulnerable 2 and click its pill in her Bottom HUD (or its popover).
Expect: The system's Applied Effect Details window opens (with the value/duration bar and Details tab), not Foundry's raw ActiveEffect configuration window.


### mg-hud · v0.0.612 · Kaela's HUD after the merge (Surge, Fireblood, the core stats)
Rev: 1
Do: Start a combat with Kaela and an Orc Warrior and select Kaela. Look at the top of the HUD beside her portrait and name, at its row of small stats, at her effect pills and at the Situational tab. Click the Surge badge; click the "Fireblood 1" pill; right-click it.
Expect: The Surge badge sits at the right of her portrait and name and opens its editor and change log (v0.0.606). The small row reads Spd · Rch · Size · Stdy. Fireblood shows once: as the effect pill "Fireblood 1" (an Effect on her, with its icon on her token); the Situational tab has no Fireblood row (Lucas: dropped). The pill opens the Applied Effect Details window (it lasts until EoE, or until Kaela goes Down); clicking and right-clicking it raise and lower its value as on any valued Effect. No error in the console.


### hud-range · v0.0.613 · The target's range in the HUD follows a move
Rev: 1
Do: Select Sylwen and target the Goblin Sneak, then move Sylwen, then move the goblin.
Expect: The target card's "N sq" changes after each move, with no need to target again.

### hud-meta · v0.0.613 · Spd · Rch · Size · Stdy read clearly
Do: Select Kaela, then the Ogre Chieftain.
Expect: Spd · Rch · Size · Stdy read clearly as words, not small capitals, in a muted ink; the values are larger; the row keeps its height; dark and light both read.

### surge-change · v0.0.613 · Surge shows a change in place
Do: In a combat with Kaela, start round 2, then use the Surge editor's − and +.
Expect: The badge shows only the value at rest. On each change the frame blinks once, "+1" (green) or "−1" (red) sits beside the value, the value takes that ink, and both fade after about 2s. With reduced motion, or Canvas motion off, the amount shows still, then goes.

### pt24-versions-hud · v0.0.613 · Every Version's AP on the HUD
Do: Select Aveline and look at Smite and Binding Light in her HUD; then Sylwen's Quick Shots, then Kaela's Burning Ground.
Expect: Each shows its two costs, 2 and 3 AP, side by side at the right of its line (no "+1 AP" hint); clicking one uses that Version.

### pt24-i3 · v0.0.613 · Each Lingering on its own line
Do: As GM, give Durgan two Lingerings (the Orc Warrior's Barbed Javelin at Tier 3 twice, or the status palette), then open his Situational tab; then as his player.
Expect: The Lingering entry lists each on its own line with a ✕ that ends it, and Add beside Shake Off; clicking Lingering in the palette only adds one. The player sees neither ✕ nor Add.

## Starting a combat

### turn-tracker · v0.0.613 · The Turn dock is "Sylwen's Turn"
Rev: 2
Do: Start a combat with Sylwen and the Orc Warrior; in Sylwen's turn, use Mark Quarry.
Expect: "Sylwen's Turn" shows during the turn. If it doesn't, run `await game.twod12.dockInfo()` and paste `reason`, `lastError`, `box` and `coveredBy`.

### turn-tracker-float · v0.0.597 · The X Turn tracker during the turn, with the chat closed
Rev: 2
Do: Start a combat with Sylwen and an Orc Warrior. Collapse the sidebar (or open another tab than the chat). In Sylwen's turn, use Mark Quarry, then Advance. Then open the chat tab again.
Expect: "Sylwen's Turn" stays on screen during the turn, at the right just above the HUD (beside the sidebar's edge), and updates after each Action and while she moves; its header opens and folds it. With the chat open it sits above the chat's input as before. If it doesn't show, type `await game.twod12.dockInfo()` in the console (with `await` and the parentheses: without them it prints the function, not the answer) and paste what it prints.

### pt24-b3 · v0.0.613 · The start-of-encounter card
Do: Start a combat with Aveline, Kaela and the Goblin Sneak.
Expect: The start card's title is whole, each row's text sits under its row as formatted text (no "<p>"), and More opens it. Aveline's Judge is not a row of it (pt24-i5).

### pt24-i5 · v0.0.613 · Judge at the start of the encounter, in the Situational tab
Do: Start a combat with Aveline against the Orc Warrior and the Ogre Chieftain, the Ogre more than 10 squares away. Pick the Orc Warrior. Then start another combat and let the Orc Warrior act first without answering.
Expect: Aveline's Situational tab asks "Judge · Start of the encounter · 0 AP", "Which creature?", the enemies as pictures, the Ogre off with "Too far", and Skip. A click Judges the orc (the Marks entry shows). In the second combat, the question goes once the orc uses an Action and one line posts: "Aveline's Judge at the start of the encounter is lost".

### pt24-b6 · v0.0.613 · Skipping Judge is one line
Do: Start a combat with Aveline and the Orc Warrior; Skip her Judge.
Expect: One chat line, "Aveline skips Judge.", and nothing in the Encounter Log.

## The roll dialog

### log-band · v0.0.598 · The band is the share of Health taken
Do: Run a short fight (Kaela against an Orc Warrior), let the orc deal Kaela about half her Health, end it and open the Encounter Log.
Expect: Its legend reads "Band by the share of the party's Health taken: Easy up to 25% · Normal up to 45% · Hard up to 55% · Deadly above 55%"; the party line names the band by that % (about 50% reads Hard), with the Rally Points a PC beside it.

### pt24-versions-dialog · v0.0.613 · A Version shown in full, with what it adds
Do: Aveline uses Smite on the Orc Warrior; in the roll dialog switch between 2 AP and 3 AP. Then Binding Light the same way, and Sylwen's Quick Shots.
Expect: The 3 AP Version shows its Tiers in full: Smite's Smite dice one higher on each Tier, underlined in the AP's blue; Binding Light's Immobilized "(until it Breaks Free)" underlined; Quick Shots' Tier 2 [V] 3[W] and Tier 3 4[W] underlined. The Roll button reads "Roll · 3 AP" ("Roll · 2 AP" on the 2 AP). No "1 AP: 1 more Smite die" chip.

### pt24-b13-color · v0.0.613 · Damage text colors on the roll dialog
Do: Kaela, open Stoke's and Heartfire's roll dialogs in dark and in light.
Expect: "[V] 1d8!" in Stoke's text is in the Vigor color at normal weight with "Fi" in Fire's color; Critical rows read the same way; the Tier lines' own damage is still bold.

### pt24-b15 · v0.0.613 · Heartfire and Fire Bolt roll against Armor Defense
Do: Kaela uses Heartfire on the Orc Warrior, then Fire Bolt on it.
Expect: Both dialogs and both chat cards read "vs. Armor Defense" / "vs AD", with the orc's Armor Defense as the DC.

## Chat cards

### hit-slam-float · v0.0.613 · Collision slam lands the token on its square
Rev: 1
Do: Push the Orc Warrior with Durgan into a wall, then into Aveline.
Expect: The slam plays and the orc's picture ends exactly on its new square, with its HP bar and overlays, and nothing to fix until its next move; Aveline's picture is back on her square too.

### stack-drag-timer · v0.0.613 · Stack Panel drag-to-reorder & auto-skip timer
Rev: 1
Do: As GM, trigger a moment where 2 Reactions are offered (Aveline's Rebuke and another), click Trigger on both, then, before Resolve, drag a slab by its ⋮⋮ grip in the Stack Panel; also enable "Auto-skip unanswered Reactions" briefly.
Expect: The ⋮⋮ grip shows once both are triggered; dragging updates #2/#3 and the map pins, persists on drop, and refuses a Trigger above an Interrupt; with auto-skip on, the countdown pill shows and pauses on click.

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


### mg-pt23-cards · v0.0.613 · Playtest 23's card, dialog and sheet fixes
Rev: 1
Do: Kaela uses Stoke: look at the bottom of its chat card and at "[V] 1d8! Fi" in its text. The Orc Warrior uses Cleaving Arc on Durgan and Aveline: look at the roll dialog's target rows and at its Critical line. With Foundry's Applications color scheme on Default and its Interface on dark, open Kaela's sheet.
Expect: Stoke's card ends with one rule, not two; "[V] 1d8! Fi" is colored as a whole, at normal weight. The dialog's target rows start at the left with their dice at the right; "Critical" is a subtitle on one line above its text. Kaela's sheet opens dark.

### pt24-i4-ledger · v0.0.613 · The damage breakdown as a ledger
Do: Sylwen, Basic Attack with Reload Shot on the Grave Wisp until a Critical; apply the Critical row, then open the breakdown.
Expect: Lines "Hunting Bow 1[W]", "Basic Attack 1[D]" (on a Tier 3), "Reload Shot 1[D]", "Critical 1d10!" in gold, "Modifier +2", and the pool's total under a rule. An exploded die shows its rolls tied with "x + y". No Critical box under the breakdown, and no "Base" or "Arms" anywhere, the "=" list after Apply included.

### pt24-i4-twopools · v0.0.613 · Two pools in the ledger; Smite's 3 AP
Do: Aveline uses Smite at 3 AP on the Orc Warrior, Tier 2 or 3, Damage, open the breakdown; then Apply Effect.
Expect: Two blocks: "Longsword 1[W]" + "Modifier" with a Vigor total, then the Smite dice (2d6! on Tier 2, 3d6! on Tier 3: one more than at 2 AP) with a Resolve total. The orc gains Afterglow: Bright light 2 around it and Vulnerable 1, both for 1 round.

### pt24-i7 · v0.0.613 · One button for each thing on a card
Do: Drop a Goblin Sneak next to another (Durgan), so Goblin Shriek triggers; then give the Orc Warrior a chance at Durgan's Opportunity Attack; then let Aveline's Judged creature go Down.
Expect: On Trigger, Jeer is rolled at once against Durgan and the Shriek card's Jeer button reads ✓ Used; the button sits inside the card's sentence ("The goblin uses [Jeer (1A)] against the target"), with no "Granted Action" row. The Opportunity Attack's button is in its sentence too. The Judge "went Down" card has one "Judge (0R)" button and Skip, and More opens its text.

### pt24-m1m2 · v0.0.613 · Messages removed
Do: Aveline Judges the Orc Warrior with it targeted. The Orc Warrior's Barbed Javelin hits Durgan at Tier 3 (Lingering); end Durgan's turn.
Expect: No "Apply effect places the mark again" line. The Lingering damage card has no "Ends with Shake Off ..." note (only a halved note when halved); its title is smaller, never cut.

### pt24-i6 · v0.0.613 · The taking-damage sound
Do: Hit Durgan several times with the Orc Warrior, then once with a Critical. Then turn combat sounds off and hit again.
Expect: A louder cut with weight, a different sound each time, never the same twice running; the Critical longer and lower with the stone crash. With combat sounds off, silent.

## Conditions and their Tiers

### pt24-b7 · v0.0.613 · An EoT gained on another's turn
Do: The Grave Wisp uses Guttering Glance on Sylwen (Half-Blinded (EoT)); the wisp's initiative tied with Sylwen's, or after hers.
Expect: Half-Blinded lasts until the end of Sylwen's next turn, not the end of the wisp's.

### pt24-binding · v0.0.613 · Binding Light's 3 AP Version
Do: Aveline uses Binding Light at 3 AP on the Orc Warrior and lands Tier 2; let rounds pass, then have the orc use Break Free.
Expect: The orc is Immobilized with no round count; it ends only when it Breaks Free.

### pt24-quickshots · v0.0.613 · Quick Shots' 3 AP Version
Do: Sylwen uses Quick Shots at 3 AP on the Orc Warrior.
Expect: On a hit the orc is Hindered (EoT); the damage is [V] 3[W] + [Mod] on Tier 2, 4[W] + [Mod] on Tier 3.

## Movement

### pushpicker-immob · v0.0.604 · Pick-list Push (Word of Radiance) checks Immobilized Action DC
Do: Have Durgan Immobilize an Orc Warrior with Binding Light, then have Aveline cast Word of Radiance on that Orc Warrior and pick it in the Push bar.
Expect: Word of Radiance checks the Immobilized Action DC (rolling 2d12 + Modifier for the Save Action) before moving the Orc Warrior, refusing movement if the roll fails and posting the result to chat.

## Reactions and Judge

### pt24-b4 · v0.0.613 · Goblin Shriek rolls Jeer
Do: With two Goblin Sneaks, drop one with Durgan.
Expect: Goblin Shriek is offered; on Trigger, Jeer is rolled at once against Durgan.

### pt24-b5 · v0.0.613 · Judge's "went Down" card opens
Do: Aveline Judges the Orc Warrior, then drop it.
Expect: On the "went Down" card, More opens the text.

## Areas, light and Cover

### ov-above · v0.0.613 · Overlays above the tokens
Do: With Sylwen and an Orc Warrior in a combat, select Sylwen, then show Flanking and Line of Effect, a Reaction's overlay and an area's preview over the orc's square, then click the Token layer and another layer and come back.
Expect: Lines, plates, rings and the area outline are drawn over the token pictures every time; the light tint, the range rings, the auras and the movement area stay under them.

### burning-ground · v0.0.613 · Burning Ground, 2 and 3 AP, on the unified Zone
Rev: 2
Do: In a combat, Kaela casts Burning Ground at 2 AP (a 1 Burst within 6) under the Orc Warrior and a square of her own; have Durgan walk into it and end his turn in it. Next round Kaela casts it at 3 AP elsewhere. Also have Aveline cast it (from the compendium's Spells) under herself and Kaela.
Expect: 2 AP: a Zone of 4 squares, 2 rounds; as it is placed each creature in it takes [V] 2 + 1d6! Fi (a 6 explodes), and one that enters or ends its turn in it, once a turn-cycle. Kaela's row shows Immunity Fire (Unburnt). The 3 AP cast: a 2 Burst (16 squares), the same damage, and Difficult Terrain while it burns; it ends the first Zone at once. Aveline's burns Aveline and Kaela.

### pt24-bg-dead · v0.0.613 · A dead creature in an area
Do: With Kaela, kill a Goblin Sneak (0 HP or the Dead status), then place Burning Ground over it and a Grave Wisp; end the wisp's turn in it.
Expect: The dead goblin takes nothing and isn't among the area's targets; the wisp is hit.

### pt24-bg-one-roll · v0.0.613 · One roll for an area's creatures
Do: With Kaela, place Burning Ground over two or three enemies (Goblin Sneak, Grave Wisp).
Expect: The Action's card first, then one damage card listing every creature with a single roll. No "Burning Ground is placed" card.

### pt24-bg-back · v0.0.613 · Back is not entering
Do: With the Orc Warrior in Burning Ground, move it out so a Reaction offers, then press Back. Also move it through several of the area's squares, out, and back in during the same turn-cycle.
Expect: Back deals no damage; at most one hit per turn-cycle.

### pt24-crack · v0.0.613 · Crack the Ground stays on the floor
Do: With the Ogre Chieftain, use Crack the Ground on Durgan and Aveline, then Apply their Save results.
Expect: The Line shows only an outline (no leaves); Durgan and Aveline get no "Crack the Ground" effect, and the log has no "Durgan: Crack the Ground"; the squares are Difficult Terrain.

### pt24-cinder-trail · v0.0.613 · Cinder Stride's Trail
Do: In combat, Kaela uses Cinder Stride and drags her token 4 squares east, in two drags.
Expect: Cinder Mantle appears on her and the Advance's movement opens by itself. When the free squares run out, a 2-round Zone appears on the start square and the 3 squares passed through, not her end square, with the fire look.

### pt24-cinder-hit · v0.0.613 · The Trail is one area
Do: After pt24-cinder-trail, a Goblin Sneak walks along all of Kaela's Trail; then Kaela steps back onto it.
Expect: The goblin takes [V] 2 Fi once, not once per square; Kaela takes 0 (Unburnt).

### pt24-cinder-end · v0.0.613 · The Trail is placed however the move ends
Do: Kaela uses Cinder Stride, moves 2 squares, then presses End movement. Separately, move and let the turn end without pressing it; and once, Advance past an Orc Warrior so a Reaction offers, then press Back to a square partway.
Expect: The Trail is placed either way, from the squares actually left; the undone squares are not in it.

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
