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

### fx-value-max · v0.0.616 · An Effect's "At most"
Do: Open the **Fireblood** Effect (Effects compendium, Sorcerer), Details tab, Advanced; then a copy of **Vulnerable** in the world: set its At most to 2 and give it to an **Orc Warrior**, then click its pill's + three times.
Expect: Fireblood's At most reads 3. The Vulnerable copy stops at 2. At most 0 means no cap.

### fx-guard-effects · v0.0.616 · A Guard Effect's Guard left, on the HUD, the Turn dock and the Effects panel
Rev: 2
Do: In a combat, **Durgan** gives **Aveline** Lay On Hands (its Guard); then **Kaela** uses Cinder Stride (Cinder Mantle). Look at Aveline's and Kaela's pills in the HUD, at the Turn dock's "On" rows, at the Effects panel beside the chat (at the top), and hold Alt over the tokens. Then deal 3 damage to Aveline.
Expect: Each Guard Effect shows its Guard left everywhere, as Vulnerable shows its number: "Lay On Hands 8", "Cinder Mantle 5" (Kaela, Power 3), and the Effects panel's icon carries the same number; after the 3 damage, 5. The dock's last row still reads "Guard N" (the highest). The sheet has one Guard (no "AP Guard").
### fx-stage0-rules · v0.0.615 · Stage 0 class & Bestiary passives run from editable canonical rules (no hidden hooks)
Rev: 3
Do: In combat with **Aveline**, **Sylwen**, an **Orc Warrior**, and a **Grave Wisp**: (1) move **Sylwen** and make a Ranged Strike to verify **Shifting Aim**'s 1 Field Boon chip and **Steady Draw**'s 1 AP `2dE` chip & Strained +1[D]; (2) bring **Orc Warrior** to Bloodied and check its **Shove** roll for **Cornered**'s +1 Boon; (3) move **Grave Wisp** through **Aveline**'s square to confirm **Drifting** passes through enemies without Collision/Difficult Terrain; (4) open **Aveline**'s **Sworn Blade** and **Sylwen**'s **Steady Draw**, Details tab: the rule "Adds to Basic Attack" has no State row; its "Card line" reads Strained (Sworn Blade) / Strained before the roll (Steady Draw), and When it works is open with that Target state.
Expect: Every class and Bestiary passive works identically to before, with all mechanics openly editable as canonical rules and zero console errors (v0.0.616: no "ActiveEffect … does not exist!", at the end of the combat or on a duration's step either; if it comes back, note which step it came on).
### fx-cond-unify · v0.0.616 · Prone and Grabbed hold the token on the map
Rev: 1
Do: In a combat, apply **Prone** to **Aveline** and, in her turn, drag her token; then use Crawl and drag her the Crawl's squares. Then apply **Grabbed** (from the **Ogre Chieftain**) to her and drag her again. Last, the GM Alt-drags her.
Expect: Prone: the drag is refused with "Aveline can't Advance (Prone): use Crawl first."; the Crawl's squares move her. Grabbed: the drag is refused (Immobilized: Break Free first). The Alt-drag moves her as Forced Movement.
### pt24-settings · v0.0.616 · The 2d12 settings window fits
Rev: 1
Do: Open Configure Settings, then the System tab (2d12); open and close a few groups. Then enable "Auto-apply rolled damage" and roll **Durgan**'s Basic Attack damage on an **Orc Warrior** (turn it off after).
Expect: The window fits its groups when it opens and after each group opens or closes (no resizing by hand). With Auto-apply on, Durgan's damage applies without Apply.
## Hiding

### hide-no-dup · v0.0.604 · Hide review posts once when player and GM are connected
Do: With both a GM client and a player client connected, have Sylwen use Hide behind cover from an Orc Warrior, then move the Orc Warrior into clear view of Sylwen.
Expect: Sylwen's Hide ends once with a single chat line (no duplicate Hide-ended messages).

## The HUD

### hud-range · v0.0.616 · The target's range follows a move; an Advance stays on the target tab
Rev: 2
Do: Select **Sylwen** and target the **Goblin Sneak**, open the HUD's target tab, then Advance part of her Speed, then the rest; then move the goblin; then start a new Advance.
Expect: The target card's "N sq" changes after each move. While the same Advance still has squares left the HUD stays on the target tab; only a new Advance brings its question back to the situational tab.
### surge-change · v0.0.616 · Surge shows a change in place, its window stays open
Rev: 1
Do: In a combat with **Kaela**, start round 2, then open the Surge editor and use − and + a few times.
Expect: The window stays open after each click. The badge shows only the value at rest; on each change the frame blinks once, "+1" (green) or "−1" (red) beside the value, fading after about 2s.
### pt24-versions-hud · v0.0.616 · A Version's AP on hover in the HUD
Rev: 1
Do: Select **Aveline** and look at Smite and Binding Light in her HUD, then hover each; then **Sylwen**'s Quick Shots, then **Kaela**'s Burning Ground.
Expect: At rest the line shows its name only; on hover its two costs, 2 and 3 AP, show side by side at its right (no "+1 AP" hint); clicking one uses that Version.
## Starting a combat

### turn-tracker · v0.0.616 · The Turn button and the Turn dock
Rev: 3
Do: Look at the Turn button beside the chat (the list-check icon) and click it twice. With it on (gold), start a combat with **Sylwen** and the **Orc Warrior**; in Sylwen's turn, use Mark Quarry.
Expect: The button is gold when on, faint and struck through when off. With it on, "Sylwen's Turn" shows during the turn. If it doesn't, run `await game.twod12.dockInfo()` and paste `reason` (it prints first), `lastError`, `box` and `coveredBy`.
### turn-tracker-float · v0.0.616 · The X Turn tracker during the turn, with the chat closed
Rev: 3
Do: With the Turn button beside the chat on (gold), start a combat with **Sylwen** and an **Orc Warrior**. Collapse the sidebar (or open another tab than the chat). In Sylwen's turn, use Mark Quarry, then Advance. Then open the chat tab again.
Expect: "Sylwen's Turn" stays on screen during the turn, at the right just above the HUD (beside the sidebar's edge), and updates after each Action and while she moves; its header opens and folds it. With the chat open it sits above the chat's input as before. If it doesn't show, type `await game.twod12.dockInfo()` in the console and paste what it prints.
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

### stoke-release · v0.0.616 · Stoke: the Stoked Effect, its dice before rolling, its lapse
Rev: 2
Do: With **Kaela** at Fireblood 2 or 3, in her turn use Stoke; look at her pills; then Heartfire on the **Orc Warrior**: look at the roll dialog and the chat card before Damage, and roll it. In her next turn use Stoke and end her turn with no Fire spell. Then use Stoke while she has no Fireblood. Then click her Fireblood pill's + past 3. Last, let the Orc Warrior bring Kaela to 0 Health while she has Fireblood.
Expect: Stoke puts a "Stoked" pill on her; its chat line says the next [Fire, Spell] Action deals Nd8! more. Heartfire's roll dialog and chat card already show "Stoke (Nd8!)" on every Tier that deals damage; after the roll Fireblood and Stoked are gone and that casting gives no stack. The unused Stoke: at her turn's end Stoked goes and she loses 1 stack. Stoke with no Fireblood only warns (no Stoked pill). Fireblood never goes past 3. Down ends her Fireblood.
### save-rollall-mods · v0.0.616 · Roll all on a Save card applies Vulnerable and effect modifiers; cover with a wall near the edge
Rev: 1
Do: Give one of two **Orc Warriors** Vulnerable 2 (and Sickened 1 if testing a Body/Instinct Save), then have **Aveline** use Word of Radiance on both Orc Warriors and click Roll all; open each orc's breakdown. Try it on the map of v0.0.615's image 1 (a wall drawn just inside an orc's square).
Expect: The Vulnerable Orc Warrior's breakdown shows its Vulnerable 2 Banes (and any matching effect modifiers) rolled, as its own Roll button does. The cover line no longer counts the wall drawn just inside the orc's square (no "walls 2/4" Medium cover from it).
## Conditions and their Tiers

## Movement

### pushpicker-immob · v0.0.616 · Pushing an Immobilized creature rolls the system's Check card
Rev: 1
Do: Have **Durgan** Immobilize an **Orc Warrior** with Binding Light, then have **Aveline** cast Word of Radiance on that Orc Warrior and pick it in the Push bar.
Expect: The check is the system's Check card (its title "Push an Immobilized creature (Aveline)", 2d12 + Modifier against the DC, the Tier ink), not Foundry's plain roll card; a failed check refuses the push.
## Reactions and Judge

### rx-out-of-combat · v0.0.616 · No Reaction from a creature outside the combat
Do: Start a combat with **Aveline** and an **Orc Warrior**; put a second **Orc Warrior** on the map, not in the combat. Move that orc past Aveline, then have it attack her (by hand: roll its Strike and apply the damage). Then have the orc in the combat do the same.
Expect: Nothing the outside orc does offers Aveline a Reaction (no Opportunity Attack, no Judge question); the orc in the combat does.

### judge-down-line · v0.0.616 · The "went down" card has one rule line
Do: In a combat, **Aveline** Judges an **Orc Warrior**; bring it to 0 Health.
Expect: The Judge's "went down" trigger card shows one thin line above its buttons, not two.

## Areas, light and Cover

### bg-area-version · v0.0.616 · Burning Ground's Area follows its Version
Do: **Kaela** uses Burning Ground: in the roll dialog pick the 2 AP Version, then the 3 AP Version.
Expect: The dialog's Area line changes with the Version (the 3 AP Version's larger Area).

### zones-end-combat · v0.0.616 · Areas end with the combat
Do: **Kaela** places Burning Ground and uses Cinder Stride (its Trail) in a combat with an **Orc Warrior**; end the combat before they run out.
Expect: Both areas leave the map when the combat ends.

### wall-tolerance · v0.0.616 · A wall drawn just inside a square's edge
Do: Draw a wall with grid snapping off (hold Shift), a few pixels inside the top edge of an **Orc Warrior**'s square, running along that edge; **Aveline** (south of it, the wall behind the orc) uses Word of Radiance on it. Then open Configure Settings, System, Combat: set "Wall tolerance (Cover)" to 4 and try again.
Expect: At 10 (the default) the orc has no cover from that wall; at 4 it has (as on v0.0.615). A wall between Aveline and the orc still gives cover at both.

### pt24-bg-back · v0.0.616 · Back is not entering; one hit per turn-cycle
Rev: 1
Do: **Kaela** places Burning Ground on the **Orc Warrior** in her turn. Still in Kaela's turn, move the orc out and back in. Then, in the orc's own turn, move it out so a Reaction offers, press Back, then move it out and back in.
Expect: In Kaela's turn: one hit at placement, none when it comes back (the same turn-cycle). In the orc's turn a new turn-cycle starts (the book: from its own turn), so it can be hit once more; Back deals no damage.
### pt24-mantle · v0.0.616 · Cinder Mantle
Rev: 1
Do: **Kaela** (Power 3) uses Cinder Stride; look at the Effects panel beside the chat; then the **Orc Warrior** deals Fire damage to her, then more until her Mantle's Guard is gone. Separately, give her a higher Guard from another effect.
Expect: Guard 5 (the panel's Cinder Mantle icon shows 5, then what is left) and Fire Resistance 5; the Mantle ends when its Guard reaches 0, when a higher Guard is applied, or after 1 round.
## Ending an encounter and resting

## The Encounter Log

### mg-pt23-log · v0.0.612 · The Encounter Log's Charge line, after the merge
Do: In a combat, Durgan targets one Orc Warrior, then uses Charge on another Orc Warrior. End the combat and open the Encounter Log.
Expect: Charge's line names only the Orc Warrior he charged, not the one targeted before.
### pt24-b14 · v0.0.616 · The Encounter Log's order and its last turn
Rev: 1
Do: A short fight: **Aveline** (Judge at the start) and **Kaela** against the **Grave Wisp**; end the combat and open the Encounter Log.
Expect: "Start of the encounter" before round 1, with Aveline's Judge in it; each Action's line before its damage and effects; the last turn has its line with its AP ("[AP n/4]"); the console prints the [twod12 B14] line once, not twice.
## Windows
