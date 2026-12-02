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

### ui-cleanup · v0.0.587 · The UI branch's cleanup, merged
Do: Make a new world. Open Aveline's sheet (the Effects tab's dots, the Recovery tab: Sleep and Rest only), an Orc Warrior's sheet, Kaela's roll dialog for Strafe, a Save from War Howl (the Check window), a swap of Initiative (a system card), the Initiative card at a combat's start, and an archived Encounter Log's window ("Copy log"). Do it in the dark and the light scheme.
Expect: Everything looks as it did on v0.0.586: no unstyled element, no default Foundry button. The Initiative card's title sits left in its band (it was centered; the cleanup's one look for system cards). The archived log's "Copy log" button is a full-width outlined gold button.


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

### sit-lingering · v0.0.597 · Lingering in the Situational tab
Do: Give Durgan a Lingering (the Orc Warrior's Barbed Javelin at Tier 3), select him, open his Situational tab; then give him a second Lingering of another subtype.
Expect: A line "Lingering" with the Lingering in the book's notation ("[V] 1d10 Pi (Bo/In)") and a "Shake Off · 1 AP" button, like Prone's line; the button uses Shake Off (its Save ends it on a Tier 3). With two: "Lingering ×2", both listed, and Shake Off asks which one.

### sit-names · v0.0.592 · Names that ping, Actions that open their card
Do: In the Judge question above, click the word "Judge" in its title. Then move a Goblin Sneak next to Durgan so his Rebuke waits in his Situational tab; click "Rebuke" and the Goblin Sneak's name in the sentence. Use Tab to reach them with the keyboard.
Expect: The names are plain text with a faint dashed underline (no button look, no hover text). "Judge" and "Rebuke" open their cards; the Goblin Sneak's name pings its token on the map. Tab reaches each one, Enter does the same.

### sit-squad · v0.0.592 · The squad's question in the HUD's middle panel
Do: As the GM, with Kaela selected, end her turn when the next turn is a squad of four or more Goblin Sneaks (Minions). Then try a squad of nine or more.
Expect: "Which one goes now?" opens in the HUD's middle panel (beside Kaela's bar), never in her Situational tab, as a two-column list of the Minions' pictures with their numbers and names; Cancel on the panel's bottom edge, in the same place with 4 or 8 Minions; with nine or more the list scrolls inside the panel. Kaela can be unselected while it is up.

## Starting a combat

### enc-score · v0.0.600 · The Encounter Score in the combat tracker
Do: As the GM, open the Combat tab and add to a combat the four PCs (Aveline, Durgan, Sylwen, Kaela), three Orc Warriors and two Grave Wisps (their tokens Hostile). Then remove the two Grave Wisps from the combat. Log in as a player (or look from a player's client) once.
Expect: The tracker's header shows one line, "Encounter Score 61 · Deadly", the word Deadly in red; without the wisps it reads "Encounter Score 38 · Normal", Normal in gold, at once. No line for a player, none with no PCs or no enemies in the combat. Dark and light both read. Hovering an Orc Warrior's CV on its sheet (the NPC Builder) names the Encounter Score and "Three Standards against four PCs are the normal fight".

### turn-tracker · v0.0.595 · The Turn dock is "Kaela's Turn"
Do: Make a new world and start a combat with Kaela and an Orc Warrior. In the Orc Warrior's turn, have Kaela use Overwatch. In Kaela's turn, open the dock above the chat input (its header), use Mark Quarry, then Advance (watch the dock while she moves), and have the Orc Warrior react if it can.
Expect: The header reads "Kaela's Turn", the round, 4 pips and "3/4" at her turn's start (the 4th pip faded). The first line reads "Started with 3 AP" and under it "4 at the start of the encounter; Overwatch (1R) in Orc Warrior's turn" (from round 2 on: "4 regained at the end of round 1"). Mark Quarry reads "−1" with its pips (one ringed); the Advance counts up "N of 6 sq" with a green dot while she moves; the Orc Warrior's Reaction sits where it happened, muted, "(its 1R)", with no pips. No "Turn start +0", no diamond after the pips, no "Guard (unused AP)" row. Heads in plain sentence case, the rounds as plain text. Dark and light both read.

### turn-tracker-float · v0.0.597 · The X Turn tracker during the turn, with the chat closed
Do: Start a combat with Kaela and an Orc Warrior. Collapse the sidebar (or open another tab than the chat). In Kaela's turn, use Mark Quarry, then Advance. Then open the chat tab again.
Expect: "Kaela's Turn" stays on screen during the turn, at the right just above the HUD (beside the sidebar's edge), and updates after each Action and while she moves; its header opens and folds it. With the chat open it sits above the chat's input as before. If it doesn't show, paste the console's `game.twod12.dockInfo()`.

### turn-tracker-quick · v0.0.595 · Quickened in the tracker
Do: Give Sylwen Quickened 1 before her turn, then start her turn and open the dock.
Expect: 5 pips while Quickened gives its AP; a line of its own "Quickened 1, +1" under "Started with 4 AP"; the folded End of Turn line counts "of 5 AP spent".

### squad-unselect · v0.0.588 · Picking a Minion after a PC's turn
Do: With Kaela selected, End Turn into the Goblin Sneaks' squad.
Expect: The "Which one goes now?" bar shows, and clicking empty map unselects Kaela; clicking a goblin's token selects it.


### regain-found · v0.0.588 · Copies of one creature spend their own AP
Rev: 1
Do: Start a combat with the four pregens, two Grave Wisps and three Goblin Sneaks, the copies placed by copy-paste. Play two rounds; on each wisp's and goblin's turn, use Actions from its HUD and End Turn.
Expect: Each copy's Turn Log and the Encounter Log show its own AP spent (no "[AP 0/3, kept 3]" after a turn of Actions). If a creature's AP can't be told apart, a warning says "select the token that acts" instead of a free Action. No "its turn ended without its regain" in the console; paste any that shows, with the version.
## The roll dialog

### rd-toggles · v0.0.597 · The roll dialog's toggles fit their words
Do: Open Aveline's roll dialog for Smite (one target), then shrink the window as narrow as it goes.
Expect: Boon, Bane, Favored, Doomed, +1, −1 and Empowered each as wide as its word, none cut ("Empowered" whole); "+N off" at the row's right end. Narrow, the buttons go to a second line instead of being cut.

### trait-keys · v0.0.594 · Power, Projectile and Firearm under their own keys
Do: Make a new world (old worlds break on this version). Use Sylwen's Quick Shots, then unwield her Hunting Bow and keep only the Dagger, and use Quick Shots again; use Kaela's Strafe; use Aveline's Word of Radiance.
Expect: Sylwen's Quick Shots takes the Hunting Bow (never the Dagger) and, with only the Dagger, warns that it needs a wielded Projectile weapon. Kaela's Strafe takes her Recurve Bow. Word of Radiance rolls the Power Modifier against Ward Defense. In the roll dialog's card the traits read Projectile and Power as before (they now come in alphabetical order: "Arms · Projectile · Ranged ..."). No console error.

### log-band · v0.0.598 · The band is the share of Health taken
Do: Run a short fight (Kaela against an Orc Warrior), let the orc deal Kaela about half her Health, end it and open the Encounter Log.
Expect: Its legend reads "Band by the share of the party's Health taken: Easy up to 25% · Normal up to 45% · Hard up to 55% · Deadly above 55%"; the party line names the band by that % (about 50% reads Hard), with the Rally Points a PC beside it.

### trait-words · v0.0.596 · Projectile and Firearm in the text
Do: In a new world, use Kaela's Overwatch and read the Effect it gives her ("Overwatch (Weapon Attack)"); then unwield Sylwen's Hunting Bow, keep only the Dagger, and use Quick Shots.
Expect: The Effect's text says "[Ranged, Projectile] Weapon Attack" (never Shot); the warning reads "Quick Shots is a Projectile Action: it needs a wielded Projectile weapon (a bow or a crossbow)."

### ans-reload · v0.0.588 · A Reload Shot adds 1[D]
Rev: 1
Do: Give Kaela a Crossbow from the compendium (in both hands), target the Orc Warrior, open her Basic Attack and turn on the Reload shot chip; look at the Tier rows, then roll until a Tier 2 or 3.
Expect: Before the roll, Tiers 2 and 3 show "+1d4 Reload Shot" (the Crossbow's die) and the averages grow; Tier 1 (no die) shows none. The roll is Favored, with no Empowered. The chat breakdown shows the Crossbow's dice together in one block (2d4!), not a separate untyped die.
## Chat cards

### save-rollall-mods · v0.0.604 · Roll all on a Save card applies Vulnerable and effect modifiers
Do: Give one of two Orc Warriors Vulnerable 2 (and Sickened 1 if testing a Body/Instinct Save), then have Aveline use Word of Radiance on both Orc Warriors and click Roll all.
Expect: Opening the Vulnerable Orc Warrior's roll breakdown shows its Vulnerable 2 Banes (and any matching effect modifiers) actually rolled, matching what clicking its individual Roll button does.

### cleaving-arc · v0.0.603 · The Orc Warrior's Cleaving Arc
Do: In a new world, give an Orc Warrior a turn next to Aveline and Durgan standing side by side, and use Cleaving Arc on both.
Expect: The orc has Cleaving Arc, not War Howl; two rolls, each with its damage ([V] 5 + 1d12 Sl, or 11 + 1d12 and Hindered on a Tier 3).

### save-steady · v0.0.602 · A Save card on several creatures keeps its buttons in place
Do: In a combat, put Aveline and Durgan within 2 squares of an Orc Warrior and use its War Howl on both (as the GM). Click Roll all, then Damage, then Apply all, watching the button at the card's top and the chat log.
Expect: Through Roll all and Damage the card keeps its height and its button stays in the same place (Roll all, then Damage, then Apply all, at the top): its Tier lines T1, T2, T3 stay where they are (a rolled Tier's line shows its damage, a Tier nobody got is dimmed) and each creature keeps its row in the order targeted (its Roll button becomes its Tier and total, then its Apply). Clicking a total still opens its roll, the damage opens its dice. After Apply all the card folds as before.

### retarget-replace · v0.0.597 · Retargeting after the damage replaces the target
Do: The Orc Warrior throws its Barbed Javelin at Sylwen and rolls the damage. Before applying it, target only Aveline (untarget Sylwen) and click the card's target button.
Expect: The card names Aveline alone: its Tier against her Defense, the damage rolled again, one row "Aveline" with Apply and its own target button, and no stray "Aveline" line at the bottom. The Encounter Log's line reads "Barbed Javelin vs AV..." (Aveline, not Sylwen).

### lingering-title · v0.0.597 · The Lingering damage card's title
Do: Have the Orc Warrior's Barbed Javelin hit Durgan at Tier 3 (Lingering), then end Durgan's turn.
Expect: The Lingering damage card's title ("Lingering [V] 1d10 Pi (Bo/In)") is smaller, like a long Action name on the other cards, on two lines if needed, never cut; the damage stays at its right.

### multi-card · v0.0.588 · A card of several targets
Do: Kaela Strafes three goblins (one Engaged with Durgan, for its Bane), rolls, then the damage. Before Apply all, target two other creatures and click the card's target button.
Expect: No "Doomed: the two lowest ..." line; each target's "AD 13 · 1 Boon · Doomed" has its words in color. One Apply all for the card, none for each Tier. The shared dice are larger. The target button is there after the damage: the card's rows and damage are rebuilt for the new targets (the damage is rolled again).

## Conditions and their Tiers

### demoralize-fading · v0.0.601 · Demoralize: Vulnerable 1 for 1 round, Vulnerable 2 Fading
Do: Make a new world and start a combat with Aveline, Kaela and two Orc Warriors, Aveline first. In round 1, Aveline uses Demoralize on Orc Warrior 1 and Kaela on Orc Warrior 2 (until one reaches Tier 2 and one Tier 3: a Boon or a Bane in the roll dialog helps), then watch both orcs through rounds 2 and 3. Then Aveline tries Demoralize on the same orc again.
Expect: Tier 2: the card's button reads "Vulnerable 1 (1 round)"; the orc has Vulnerable 1 until the end of its Demoralizer's turn in round 2. Tier 3: the button reads "Vulnerable 2 (Fading)"; the orc has Vulnerable 2 with "Fading" beside it (on its sheet, the HUD's chips, the target card), at the end of its Demoralizer's turn in round 2 it becomes Vulnerable 1 (the token's number too; the X Turn tracker's "At the end of this turn" reads "Fading 2 → 1", the End of Turn line "now 1"), and at the end of that turn in round 3 it ends. The second Demoralize warns that the orc is already immune to Aveline's Demoralize this encounter.

### fading-stack · v0.0.601 · The higher value stays, with its own duration
Do: With the Orc Warrior at Vulnerable 2 (Fading) from Aveline's Demoralize, have Kaela give it Vulnerable 1 (any card that writes "Vulnerable 1 (1 round)" or "(EoT)", or Demoralize from Kaela on Tier 2). Then, once it is down to Vulnerable 1 (Fading), do it again.
Expect: The first time nothing changes (Vulnerable 2, Fading). The second time the new Vulnerable 1 replaces it with its own duration (1 round or EoT, no longer Fading).

### effect-fading · v0.0.602 · Fading picked on an Effect item
Do: Duplicate the Vulnerable condition into the world (or make an Effect, Advanced: A condition, It has a value), open its Details tab, Ends, tick Time and pick Lasts: Fading. In a combat, on Aveline's turn, drop it on an Orc Warrior and set its Value to 2 in the applied effect's window; watch it through two rounds. Then do it again with an Effect that has no value.
Expect: The Lasts row reads EoT, Rounds, Fading, EoE; with Fading there is no Rounds stepper and a help line says its value is the rounds left. The orc's effect reads "... 2" with Fading beside it, at the end of Aveline's turn in the next round it becomes 1 (the X Turn tracker "Fading 2 → 1"), then it ends a round later. Without a value it lasts 1 round.

## Movement

### pushpicker-immob · v0.0.604 · Pick-list Push (Word of Radiance) checks Immobilized Action DC
Do: Have Durgan Immobilize an Orc Warrior with Binding Light, then have Aveline cast Word of Radiance on that Orc Warrior and pick it in the Push bar.
Expect: Word of Radiance checks the Immobilized Action DC (rolling 2d12 + Modifier for the Save Action) before moving the Orc Warrior, refusing movement if the roll fails and posting the result to chat.

### evade-stow-gone · v0.0.602 · The stow question after an Evade, with the creature gone
Do: In a combat, Sylwen with no weapon drawn uses Darting Blade (its Setup draws one) and Evades; answer the stow question. Then drag a second Sylwen token onto the map (unlinked: in its Prototype Token, untick Link Actor Data), use Darting Blade with it, delete that token while it still has squares of the Evade left, and click the strip's End.
Expect: The first time: "Darting Blade: Stow ... (drawn with Setup)?", and Stow puts the weapon away with one chat line. The second time: no stow question and no console error ("twod12 | stow after Evade ... does not exist in actors").

### log-whole · v0.0.601 · The Encounter Log writes whole squares, and the last turn's AP
Do: In a combat, move an Orc Warrior with an Advance (a drag through a diagonal or two, and one through Difficult Terrain), then end the encounter in Sylwen's turn (End Combat, choose how it ended), and copy the Encounter Log's report.
Expect: The Orc Warrior's line reads "Advance N" with N a whole number (no "5.2"). Sylwen's last line ends with its "[AP n/4]" tag.

### dt-pieces · v0.0.599 · Difficult Terrain counted on every piece of an Advance
Do: On a map with a Difficult Terrain region (a ford), on the Grave Wisp's turn (Speed 6): drag it 5 squares to the ford's edge and drop it, then drag it on through the ford's 2 squares and 2 more. Then, on an Orc Warrior's turn, Advance from its button to the ford, then drag it through the ford with a second Advance.
Expect: The wisp's second piece costs 6 like the ruler's "(+6)": it pays a second Advance and the Situational tab says 1 square left (it said 2 or 3), and the area drawn after each drop has the ford's squares at 1 more. The Orc's second Advance counts the ford the same; an Evade into the ford is refused.

### sit-crawl · v0.0.591 · Crawl, Tumble and Sneak in the HUD
Do: Make Durgan Prone and click Crawl 1 in his Situational tab; then (standing) Kaela uses Tumble.
Expect: Durgan's question: title "Crawl", "Crawl 1 square.", a muted second line "Your Crawl ignores Difficult Terrain.". Kaela's: title "Tumble", "Advance up to N squares.", its Special cut at two muted lines.

### sit-swap · v0.0.593 · The Evade's swap goes both ways, and locks once she has moved
Do: In a combat, Kaela uses Evade (2 AP). Click Advance, then Evade. Move her 1 square; then Undo (the button or Ctrl+Z).
Expect: End move filled, Advance and Undo outlined. Advance turns the movement into an Advance (the button now reads Evade, the sentence "Advance up to N squares."); Evade turns it back. After the 1-square move the swap button is off (an outline in faint ink, in its place); after the Undo brings her back to her starting square it is on again. Nothing moves.

## Reactions and Judge

### triggered-bg · v0.0.597 · The "Triggered:" line on a card
Rev: 1
Do: With Foundry's Interface scheme on Dark, have Durgan hit an Orc Warrior so that its Blood for Blood triggers and resolves. Then switch the Interface scheme to Light.
Expect: The "↳ Triggered: Orc Warrior · Blood for Blood" block under the card is dark like the card (no white background) under the dark Interface, and light under the light one.

### stack-drag · v0.0.597 · The Reaction window can be moved
Do: While a Reaction waits for Aveline (an Orc Warrior moving past her), drag the Reaction window by its title bar to the left of the screen. Let the moment resolve, then trigger another (move the Orc Warrior again). Then double-click the window's title bar.
Expect: The window follows the drag and stays where it was dropped, also for the next moment and after a reload (it is per client: the players' windows don't move). It can't be dragged off the screen. The double-click puts it back in its usual place, at the right above the HUD.

### rx-pass-strip · v0.0.597 · Pass clears the R? on the combat strip
Do: Move an Orc Warrior past Aveline so her Rebuke is offered (the strip shows "R?" on her portrait), then Pass.
Expect: The "R?" on Aveline's portrait goes at once, without anything else happening.


## Areas, light and Cover

### area-engaged · v0.0.584 · An Area Action takes no Bane for a target Engaged with another
Do: Durgan stands next to an Orc Warrior. Kaela (level 2 Volley, or any Action with an Area) aims at a patch covering the orc; then Kaela uses a Basic Attack on the same orc.
Expect: Volley's roll dialog shows no "Engaged with Durgan (1 Field Bane)" row for the orc. The Basic Attack still shows it.

## Ending an encounter and resting

## The Encounter Log

### log-self-ap · v0.0.597 · No self-target, every turn's AP
Do: In a combat, as the GM, target a Grave Wisp itself and use its Pass Through (so it rolls against its own token). Later, end the fight during Durgan's turn (the last enemy falls in it), then copy the Encounter Log's report.
Expect: The line reads "Pass Through" with no "vs GW..." of its own. Durgan's last turn line has its "[AP s/4]" tag; no turn of the fight lacks one.

## Windows
