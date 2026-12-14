# To test in Foundry: the running list

The one list of what Lucas tries in Foundry (since v0.0.425; it replaced the per-version "TO TEST" sections of foundry-backlog.md, which stay as
history). **Foundry shows it:** turn on the world setting **Test checklist** (GM): a bar shows one test at a time (Shift+K shows or hides it),
Pass / Fail / Skip; a Fail asks what happened and keeps the console's errors; the bar's List has every test and **Copy report** (paste it to
Claude). The answers are saved in the world.

**How Claude keeps it** (`foundry/twod12/tools/build-checklist.mjs` builds `foundry/twod12/checklist.json` from this file; t268 fails when they
differ):
- The groups (since v0.0.760, Lucas: "organize it on the checklist by PC/NPC name, I can watch it when their turn comes around"): **"## Now"**
  first (what must be checked before more work), then **"## Playtest: <name>"**, one per creature and one for the GM: watch these when that
  creature acts. In Foundry, the List's "Show a group" row puts a group's first open test in the bar.
- `### id · vX · Title`, then `Do:` and `Expect:` (a field can go on over several lines), and `Rev: N` when a test's text is rewritten so that
  it must be tried again (its old answer no longer counts). A playtest item is one line each: `Do: When <creature> …`, `Expect: …`.
- A new version adds its tests to "Now" only if they must be checked before more work, otherwise to the creature's playtest group (one line
  each); it rewrites a test it changes (Rev + 1) and deletes a test it replaces. A fixed string the automated tests hold needs no test here.
- A test Lucas reports as passed is deleted from here in the next version (the report's PASS line); a failed one stays until its fix (Rev + 1).
- Only what the automated tests can't see: how it looks, how it feels, Foundry itself. v0.0.387 to v0.0.406 are not here: Lucas tested them at
  the merge ("All works except momentum").
- **Each test's Do names the creature to test it with** (Lucas, 2026-11-18: "When asking for an action on the checklist, write which PC has it").
- The names: the compendium's PCs Aveline (Paladin, Smite), Durgan (Paladin, Lay On Hands), Sylwen (Archer, Quick Shots), Kaela (Sorcerer, Fire Bloodline, since v0.0.604;
  she was the Strafe Archer), Tobin (Scoundrel, Get Under Its Skin and Heckle, since v0.0.678); the NPCs Goblin Sneak, Orc Warrior, Grave Wisp, Ogre Chieftain.

## Now

### p2-armor-on-off · v0.0.772 · The category's drawbacks follow the worn armor
Do: Open **Durgan (level 1)**'s Inventory; take his Gothic Harness off, then put it on again. Open his Gothic Harness's sheet.
Expect: Off: Armor Defense 2 lower ("No armor" in its breakdown) and Speed 1 higher. On: both back. The armor's sheet lists Bulky, Draining, Noisy, Stiff and Heavy armor (Resist 2 Slash) under its Category; no console error.

### p2-category-change · v0.0.772 · Changing the Category changes the drawbacks
Do: Open the Gothic Harness's sheet from **Aveline (level 1)**; set its Category to Medium, then back to Heavy.
Expect: The lines under the select follow (Medium: Draining and Noisy); her Speed rises by 1, then falls again; her inventory row's tags follow.

### p2-surge · v0.0.772 · Draining: the starting Surge and Heavy's first spell
Do: Start an encounter with **Kaela (level 1)** in her Gambeson, then in a Brigandine, then in a Gothic Harness (both from the compendium). In the Harness, cast Fire Bolt twice in her turn, then once in her next turn; once, cast a spell on another creature's turn.
Expect: Starting Surge: full, 1 lower, 1 lower (the Surge log says "Encounter start (−1 Draining)"). In the Harness the first spell of each of her turns costs 1 more Surge, the second doesn't; a spell off her turn costs its card's Surge and doesn't use up her next turn's first.

### p1-tumble-boon · v0.0.771 · Tumble's roll counts the Buff Coat
Do: Give **Sylwen (level 1)** the Buff Coat (worn). She uses Tumble past the **Orc Warrior**, then clicks the Appeal roll chip on the card.
Expect: The Check window lists Buff Coat, 1 Boon, and the Orc Warrior as Against; no console error.

### p1-sheet-check · v0.0.771 · A plain Check doesn't count it
Do: **Sylwen (level 1)**, Buff Coat worn: roll an Appeal Check from her sheet.
Expect: No Buff Coat line.

### p1-against-tumble · v0.0.771 · A rule on the creature Tumbled past
Do: Give the **Orc Warrior** an Effect "rolls against them, 1 Bane, only Tumble" (action:name:tumble). **Sylwen (level 1)** targets the Orc Warrior and **Durgan**, uses Tumble, clicks the Appeal roll; then targets Durgan alone and presses Target in the window.
Expect: The Bane is listed once, on the Orc Warrior's line ("A second creature" beside it); after Target with Durgan alone, the Orc Warrior's Bane is gone.

### p1-shake-off · v0.0.771 · Shake Off's Save names Shake Off
Do: Give **Kaela (level 1)** an Effect "their rolls, 2 Boons, only Shake Off" (action:name:shake-off) and a Lingering; **Aveline (level 1)** uses Shake Off on her. Then roll a Body Save from Kaela's sheet.
Expect: Kaela's Shake Off Save lists the 2 Boons; the Body Save from the sheet does not.

### p1-renamed-grab · v0.0.771 · A renamed Grab is still Grab
Do: Rename the **Orc Warrior**'s Grab "Iron Grip"; give **Durgan (level 1)** an Effect "rolls against them, 1 Bane, only Grab". The Orc Warrior uses Iron Grip on Durgan.
Expect: The roll window lists Durgan's 1 Bane.

### p1-no-change · v0.0.771 · Card rolls as before
Do: **Aveline (level 1)**: Basic Attack, Break Free, Smite on the Orc Warrior.
Expect: The same Boons, Banes and lines as before this version; no console error.

### p1-slug · v0.0.771 · A renamed Action keeps its rules name
Do: In a new world (compendiums of this version), open **Aveline (level 1)**'s Smite: its Details show "Rules name" with smite. Rename it "God's Light"; give her an Effect "their rolls, 1 Boon, only Smite" (action:name:smite); use God's Light on the Orc Warrior.
Expect: The roll window lists the 1 Boon. Clear the Rules name field: the Boon is gone (the name god-s-light is used).

### rx7a-load · v0.0.770 · Stage 7a: nothing changes
Do: In a new world, start a combat with **Aveline (level 1)**, **Durgan (level 1)** and the **Orc Warrior**. Aveline Judges the Orc Warrior; the Orc Warrior's War Axe Strikes Durgan.
Expect: The world loads with no console error; Shield of Faith is offered to Aveline before the damage lands, as before.

### ai-hints-rolls · v0.0.768 · No grey explanations in the roll and damage windows and the chat cards
Do: In the dark theme: **Sylwen (level 1)**'s Basic Attack on the **Orc Warrior** (the roll window, then Damage: the damage window, add "+ Extra damage" and type "abc"); **Kaela (level 1)**'s Fire Bolt Save card on the Orc Warrior; the Reactions card when the **Orc Warrior**'s axe damages **Durgan (level 1)** (Steel Rebound).
Expect: No grey subtitles or explaining lines (no "what Tier 2 deals", "what you can add to this damage", "Nothing is spent", "top resolves first"); warnings ("no AP left", "Not dice … not rolled") and "Doesn't apply: …" reasons still show; no empty gap; no console error.

### ai-hints-gone · v0.0.761 · No grey explanations on the item sheets' Details
Do: Open **Aveline (level 1)**'s Smite Action sheet (Details, with Show help on), **Kaela (level 1)**'s Fireblood Effect sheet (Details; open a rule, "+ Add an ending"), the Dagger and the Dwarf folk.
Expect: No explanatory grey lines ("Works while this … is on the sheet", "No rule yet…", "0: none. 1 to 6…", "Effects applied with…" are gone); only formula and damage syntax notes remain; Escalation reads "an Apex" only when above 0. No empty box, no console error.

### card-line-any · v0.0.767 · A card line on any Action, and the dice off by default
Do: (1) Drag a fresh **Aveline (level 1)** from the compendium (one from before v0.0.763 has the old key: its card line does nothing). Open her Sworn Blade, its rule: the kind reads "an Action's card line"; change "their Basic Attack" to Smite and save. Open Smite's card, then her Basic Attack's; use Smite on a Strained enemy. Put it back to Basic Attack. (2) Reload Foundry once.
Expect: (1) Smite's card shows "Strained: You can Slide the target 1." on both its 2 AP and 3 AP Versions and the Basic Attack's doesn't; the roll offers the Slide on the Strained target; back on Basic Attack it is as before. (2) On load Foundry says "Dice So Nice is now off" and reloads once; then rolls show no fly-to-bar animation and no 3D dice; Configure Settings: "Roll animation" is off; Manage Modules: Dice So Nice unticked. Switching either back on stays on after another reload.

## Playtest: Aveline

### p2-stiff-slash · v0.0.772 · Stiff and Heavy's Slash 2
Do: When **Aveline (level 1)** rolls an Athletics Check, then is hit by the **Orc Warrior**'s War Axe (Slash).
Expect: The Check window lists Stiff, 1 Bane (leave it out when it isn't a climb or a swim); the damage card shows Resist 2 Slash from Heavy armor.

### smite-light · v0.0.769 · Smite's light and its chat line
Do: When **Aveline (level 1)** uses the 3 AP Smite.
Expect: The chat card's Effect line reads "Afterglow: Sheds Bright light in a 2 Emanation and Dim light 2 squares further. Is Vulnerable 1. Lasts 1 round."; the target gains the light, and it goes out when the Effect ends.

## Playtest: Durgan

### p2-lancer-switch · v0.0.772 · A switch limited to Charge
Do: When **Durgan (level 1)** has an Effect with a Limits rule "Armor drawbacks that don't apply: Bulky", only when Charge (action:name:charge), and uses Charge, then Advance.
Expect: Charge's distance and its Speed 3 Requirement use his Speed 1 higher than the sheet's; Advance uses the sheet's Speed; the sheet's Speed keeps Bulky.

### fx6-vtabs-ink · v0.0.769 · The Rally card without repeats
Do: When **Durgan (level 1)** uses Steel Yourself and heals only Vigor; once when he heals Vigor and Resolve.
Expect: One pool: "Durgan heals N Vigor · 1 Rally Point · X left", no second "N Vigor" line; two pools: "Durgan heals N" then "A Vigor, B Resolve".
Rev: 2

## Playtest: Kaela

### dsn-effects-wait · v0.0.756 · Blood Bloom with Dice So Nice (was also fx-save-vulnerable)
Do: When **Kaela (level 1)** uses Blood Bloom with Dice So Nice on (since v0.0.763 it starts off: its settings, "Enable 3D dice"; a Vulnerable target if there is one).
Expect: No dice roll on use; the target's Save rolls only the Save's dice and its Effects appear after they land; the damage dice roll only on the card's Damage button. A Vulnerable target's "Their Saves" and the Save card's sum read "Vulnerable ▼N" once.
Rev: 2

### unburnt · v0.0.756 · Her own fire doesn't burn her
Do: When **Kaela (level 1)**'s own fire area covers her.
Expect: She takes none of it (Unburnt).

### cinder-mantle · v0.0.756 · Cinder Mantle's numbers
Do: When **Kaela (level 1)** casts Cinder Mantle.
Expect: Guard 2 + her Power Modifier, and Fire Resistance of the same.

### burning-ground · v0.0.750 · Burning Ground hurts who walks in
Do: When **Kaela (level 1)** places Burning Ground and a creature moves in.
Expect: The creature takes its Hazardous Terrain.

## Playtest: Tobin

### p2-noisy · v0.0.772 · Noisy on Stealth, Hide and Sneak
Do: When **Tobin (level 1)** (Brigandine) rolls a Stealth Check, uses Hide and uses Sneak; then **Sylwen (level 1)** (Buff Coat) rolls a Stealth Check.
Expect: Tobin's three windows list Noisy, 1 Bane; Sylwen's doesn't.

### p2-noisy-off · v0.0.772 · A switch that lifts Noisy
Do: When **Tobin (level 1)** has an Effect with a Limits rule "Armor drawbacks that don't apply: Noisy" and rolls a Stealth Check.
Expect: Noisy shows as n/a ("<the Effect>: Noisy doesn't apply"); no Bane.

## Playtest: Orc Warrior

### folk-gold · v0.0.756 · Stone Blood, Steel Rebound and Catch the Blade on a melee Strike
Do: When the **Orc Warrior**'s axe (melee) damages **Durgan (level 1)**: Pass on Steel Rebound, then Use Stone Blood. When it damages **Tobin (level 1)**; when its Javelin hits.
Expect: Durgan is offered both ("A [Melee, Strike] Action damages you"), and passing one leaves the other; Tobin is offered Catch the Blade; the Javelin offers none.
Rev: 7

### trip-prone · v0.0.756 · Trip: Prone after the dice; a Prone token can't be dragged in combat
Do: When the **Orc Warrior**'s Trip gets a Tier 2 on a PC: watch the dice; then drag that PC on the Orc's turn and on its own, try its Advance, then Crawl. After the combat, drag it while still Prone.
Expect: Prone appears after the dice land. In combat every drag is refused ("… can't move (Prone)"), Advance is refused, the Crawl's square moves it. Out of combat the drag moves it.

## Playtest: GM

### ai-enclog · v0.0.760 · The Encounter Log in the book's words
Do: When a fight ends: open the Encounter log.
Expect: The tiles read "Damage the party took", "Damage prevented", "PC damage a round", "Reactions used / offered"; their small lines say "Health Pool", "before reductions", "per PC a round", "Rally Points spent" (no "Max HP", "HP", "raw", "PC-turn"); heads in their own case, no column cut.
Rev: 2

### slowed-squares · v0.0.765 · Slowed's AP squares, kept after its Slowed ends
Do: Give the **Orc Warrior** Slowed 2 from the token HUD (no other duration). Look at its AP squares on the combat strip and on its sheet; end its turn and look again (if it fails, mark the Fail right then: the report's trace has a "regain" line saying what Slowed took); then through its next turn and end that one.
Expect: Before its turn ends: 4 filled, nothing added or struck. After: the Slowed is gone from its Effects, 2 filled and 2 dashed, struck squares on the strip, the HUD and the sheet (the same look). They stay while it spends AP; at the end of its next turn it regains 4 and the struck squares are gone.
### fx5-zone-light · v0.0.750 · Once: a placed Zone and an applied light follow their edits
Do: Once, while **Kaela (level 1)**'s Burning Ground is on the map: double-click it, add a Difficult Terrain row, save. Once, while **Aveline (level 1)**'s Smite light is on: open the Effect from her dock, Bright 1 → 3, save.
Expect: The area takes the new row at once (its squares, origin and rounds stay); the token's light grows to 3 squares of Bright light.
Rev: 2
