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
  she was the Strafe Archer), Tobin (Scoundrel, Get Under Its Skin and Heckle, since v0.0.678), Party 1 (since v0.0.786, no armor: Durnik Hearthguard, Paladin;
  Thaugrim, Fighter; Tirza, Witch; Ragde, Kineticist); the NPCs Goblin Sneak, Orc Warrior, Grave Wisp, Ogre Chieftain.

## Now

### auto-recipes-795 · v0.0.795 · Run open auto checks 14 more tests
Do: On a square-grid scene, as the GM, open the Test checklist's List and click "Run open auto" (it imports **Aveline (level 1)**, **Durgan (level 1)**, **Sylwen (level 1)**, **Kaela (level 1)**, **Tobin (level 1)**, Tirza, Ragde, the **Orc Warrior**, the **Grave Wisp** and the **Ogre Chieftain** into `__AutoTest` and removes them after).
Expect: armor-new-world, armor-buff-coat, armor-field-harness, armor-maximilian, p2-armor-on-off, p2-category-change, the stack tests (bulky-penalty, support-limit, cap-4, two-hindered, daunted-source), audit-guard-renew, rules-climb and merge-party1-open are marked Pass or Fail with their checks; nothing is left in `__AutoTest` and no hand-made Effect stays in the Items tab. Paste Copy report to Claude: a Fail names the check that failed.

### p1b-window · v0.0.794 · A vs: Check against several creatures: the window by creature
Do: GM: give **Tobin** an Action whose text has `@Check[appeal|vs:mind]{Appeal Check}`, and the **Orc Warrior** an Effect "rolls against them, 2 Banes". **Tobin** targets the Orc Warrior and the **Goblin Sneak** and clicks the chip.
Expect: The window shows "The roll" (Tobin's own, on every creature), then "Each creature": a row for each with its Mind DC and its sum; the 2 Banes only in the Orc Warrior's row (open it to see the line); no DC field, no Routine; the bar reads "2d12, one roll for 2 creatures".

### p1b-card · v0.0.794 · A split Check's chat card
Do: **Tobin**: roll the chip above.
Expect: One chat card: the dice once, a row for the Orc Warrior and one for the Goblin Sneak, each its own total, Mind DC and Tier; the Orc Warrior's row names the Effect.

### p1b-shared · v0.0.794 · Your own rules count for every creature, theirs for themselves
Do: The same, with the **Goblin Sneak** Vulnerable 1 and **Tobin** Exhausted 1.
Expect: Vulnerable's Boon only in the Goblin Sneak's row; Exhausted's Bane in "The roll", counted in both sums.

### p1b-remove · v0.0.794 · Take a creature out, then Target again
Do: **Tobin**: the same; click the × on the Goblin Sneak's row; then target the **Ogre Chieftain** too and click Target.
Expect: The Goblin Sneak leaves (the bar says 1 creature fewer); Target brings back all the targeted creatures, each with its own lines. With every row taken out, Roll is off.

### p1b-doomed · v0.0.794 · One creature Doomed, the other not
Do: GM: give the **Grave Wisp** an Effect "rolls against them are Doomed"; **Tobin** rolls the chip against the Grave Wisp and the **Orc Warrior**.
Expect: Three dice on the card; the Grave Wisp's row keeps the two lowest, the Orc Warrior's the first two.

### p1b-unchanged · v0.0.794 · Tumble and a one-creature Check are as before
Do: **Sylwen**: Tumble with the Orc Warrior and the Goblin Sneak targeted, roll the Appeal. **Aveline**: a `vs:` chip against the Orc Warrior alone.
Expect: Tumble as before: one DC (the highest), "A second creature" 1 Bane, one Tier. Aveline's: the one-creature window with its DC field.

### armor-new-world · v0.0.793 · The 17 armors and the pregens' armor (a new world)
Do: In a new world, open the Armor compendium; then the Inventory of **Aveline**, **Durgan**, **Sylwen**, **Kaela** and **Tobin (level 1)**.
Expect: 17 armors, each sheet with its flavor line and "Category. Passive: …"; Aveline wears the Field Harness, Durgan and Tobin the Almain Rivet, Sylwen and Kaela the Buff Coat. No armor Reaction on any sheet (Drop & Absorb, Slip Aside, Catch the Blade, Steel Rebound are gone); no console error.

### armor-buff-coat · v0.0.793 · Buff Coat: +1 Speed while not Engaged
Do: In combat, open **Sylwen (level 1)**'s Speed (Buff Coat worn) far from enemies; move her adjacent to the **Orc Warrior**; open it again.
Expect: Far: Speed 1 higher, the breakdown lists Buff Coat. Engaged: no Buff Coat line, Speed back.

### armor-almain · v0.0.793 · Almain Rivet cancels the flank's Boon
Do: Put the **Orc Warrior** and the **Goblin Sneak** on opposite sides of **Durgan (level 1)** (Almain Rivet); the Orc Strikes him. Then move the goblin away and Strike again.
Expect: Flanked: the roll window lists the flank's Boon and Almain Rivet, 1 Bane (Field): they cancel. Not flanked: Almain Rivet is n/a, no flank Boon.

### armor-field-harness · v0.0.793 · Field Harness: +1 Steadiness
Do: Open **Aveline (level 1)**'s sheet (Field Harness worn); take it off.
Expect: Worn: Steadiness 1 higher, the breakdown lists Field Harness (and Heavy armor's lines). Off: back.

### armor-cuir-bouilli · v0.0.793 · Cuir Bouilli: an Evade into Difficult Terrain
Do: Give **Sylwen (level 1)** the Cuir Bouilli (worn, from the compendium, in place of her Buff Coat); next to Difficult Terrain, use Evade into it; then Advance through it.
Expect: The Evade's area shows the Difficult Terrain square at no extra and she can end there; without the armor the Evade can't enter it. The Advance pays Difficult Terrain as usual.

### armor-milanese · v0.0.793 · Milanese Harness: a Bloodied wearer still blocks
Do: Give **Aveline (level 1)** the Milanese Harness (worn); make her Bloodied; drag the **Goblin Sneak** through her space. Then take the armor off and drag again.
Expect: Worn: the goblin can't move through her space. Off: it can (a Bloodied enemy's space is Difficult Terrain).

### armor-foot-combat · v0.0.793 · Foot Combat Harness: 1 Bane and +1 Size Rank against Grab and Shove
Do: Give **Aveline (level 1)** the Foot Combat Harness (worn); the **Goblin Sneak** tries to Grab her, then the **Orc Warrior** Shoves her.
Expect: The goblin's Grab is refused by its Requirements if she now counts as too big; the Orc's Shove window lists Foot Combat Harness, 1 Bane. An ally's Grab gets neither.

### armor-maximilian · v0.0.793 · Maximilian Harness: Fists with both hands full
Do: Give **Durgan (level 1)** the Maximilian Harness (worn) and a two-handed weapon wielded; open his Basic Attack's weapon choice; flank the **Orc Warrior** with him and an ally.
Expect: The Fists are offered though both hands are full, and they flank (not Non-threatening). Without the armor, no Fists.

### rules-climb-athletics · v0.0.792 · Climb adds Athletics, and Stiff Banes it
Do: On **Aveline (level 1)** (Field Harness, Heavy), set Athletics to 2 on the Skills tab, then use **Climb** from her Basic Actions.
Expect: The roll dialog reads "Athletics Check (Body)" (or Instinct) with her Attribute + 2, and shows 1 Bane from Stiff (Field Harness). Without the armor, no Bane.
Rev: 2

### rules-one-square · v0.0.792 · A whole Advance always moves 1 square
Do: In combat, give **Sylwen (level 1)** Speed 1 (a stats rule, Speed −5, or the GM's edit), set her movement action to **Climb**, start her turn and drag her 1 square.
Expect: The movement area shows the 8 squares around her; the drag costs 1 AP (one Advance), not 2. A drag 2 squares away still costs 2 AP per climbed square.

### rules-climb-cost · v0.0.791 · Climbing costs 2 squares a square, 1 with the Climb Feature
Do: In combat, select **Sylwen (level 1)**'s token, set Foundry's movement action to **Climb** (the token HUD) and drag her 2 squares; then drag the **Climb** Feature (compendium Features, Creature Features) onto her sheet and do it again.
Expect: Without the Feature the ruler and the movement area count 4 squares (2 a square, as Difficult Terrain); with it, 2. With Walk, 2 either way.

### rules-climb-favored · v0.0.791 · The Climb Feature Favors Climb's Check
Do: With the **Climb** Feature on **Sylwen (level 1)**, use the **Climb** Basic Action; open the Feature's Rules tab.
Expect: The roll dialog shows Climb Favored (a chip from the Climb Feature). The Rules tab lists "Climbing costs them 1 square a square." and "Their Climb is Favored.", and the movement line's Mode / Costs controls save.

### rules-climb · v0.0.790 · Climb rolls an Athletics Check
Rev: 1
Do: **Sylwen (level 1)** uses **Climb** from her Basic Actions (Movement group).
Expect: The roll line reads "Athletics Check: Body or Instinct vs. DC 13" (her roll adds her Athletics points, v0.0.792); the three Tiers read "You don't move." / "You Climb 2 squares." / "You Climb up to your Speed."; the token doesn't move by itself.

### rules-fists-basic · v0.0.790 · The Basic Attack uses the Fists
Do: **Aveline (level 1)** releases her weapons and uses **Basic Attack** on a **Goblin Sneak**; then she holds a one-handed sword and uses it again.
Expect: No Fists Action in her Basic Actions. Empty-handed the Basic Attack uses Fists (Tier 2: 2 + her Arms Modifier, Blunt; Tier 3: 1d4! + 1d4! + Modifier); with the sword, the sword comes first and Fists is the other choice.

### rules-npc-fists · v0.0.790 · An NPC's Basic Attack is with its Fists
Do: Import a new **Orc Warrior** and use its **Basic Attack** (Basic Actions) on **Durgan (level 1)**.
Expect: It has Basic Attack and no Fists Action; the Strike uses its Fists, Tier 2 deals 2 + its Arms Modifier.

### rules-harrying · v0.0.790 · Harrying Shot: Instinct, Piercing and Psychic
Do: **Sylwen (level 1)** uses **Harrying Shot** on a **Goblin Sneak** until she rolls a Tier 2.
Expect: The roll is Power vs. Instinct DC; Tier 2 deals [V] 1d4! Piercing and [R] 1d4! Psychic as two lines, each with its own Resist and Weak.

### merge-party1-open · v0.0.786 · Party 1's PCs open and their spell cards show Path and School on the bar
Do: In a new world, import **Tirza (level 1)** and **Ragde (level 1)** from the compendium; open each sheet, then Tirza's Frays of Sleep card.
Expect: Both sheets open with their class (Witch, Kineticist), no console error. Frays of Sleep's bar reads "Astral 1 • Thaumaturgy 1"; its traits have no Path or School chip.

### merge-ot-zone · v0.0.786 · Heat Shimmer places an [OT: Obscured] Zone that Sight reads
Do: With **Ragde (level 1)**, use Heat Shimmer on a square between him and a **Goblin Sneak** in bright light; hover the placed area, then target the goblin with Ragde.
Expect: A 2 Burst Zone for 1 round whose card says "Everyone: [OT: Obscured]"; Ragde perceives the goblin as Obscured (the reason names Heat Shimmer [OT]); a line that only touches the area's corner is still Clear.

### p2-armor-on-off · v0.0.772 · The category's drawbacks follow the worn armor
Do: Open **Aveline (level 1)**'s Inventory; take her Field Harness off, then put it on again. Open her Field Harness's sheet.
Expect: Off: Armor Defense 2 lower ("No armor" in its breakdown) and Speed 1 higher. On: both back. The armor's sheet lists Bulky, Draining, Noisy, Stiff and Heavy armor (Resist 2 Slash) under its Category; no console error.
Rev: 2

### p2-category-change · v0.0.772 · Changing the Category changes the drawbacks
Do: Open the Field Harness's sheet from **Aveline (level 1)**; set its Category to Medium, then back to Heavy.
Expect: The lines under the select follow (Medium: Draining and Noisy); her Speed rises by 1, then falls again; her inventory row's tags follow.
Rev: 2

### p2-surge · v0.0.772 · Draining: the starting Surge and Heavy's first spell
Do: Start an encounter with **Kaela (level 1)** in her Buff Coat, then in a Brigandine, then in a Gothic Harness (both from the compendium). In the Harness, cast Fire Bolt twice in her turn, then once in her next turn; once, cast a spell on another creature's turn.
Expect: Starting Surge: full, 1 lower, 1 lower (the Surge log says "Encounter start (−1 Draining)"). In the Harness the first spell of each of her turns costs 1 more Surge, the second doesn't; a spell off her turn costs its card's Surge and doesn't use up her next turn's first.
Rev: 2

### chain-card · v0.0.783 · Tumble against three creatures: the chain's card
Do: Make a new world. **Tobin (level 1)** targets the **Goblin Sneak**, then the **Orc Warrior**, then the **Ogre Chieftain**, and uses Tumble (1 AP).
Expect: The card lists the three in that order, numbered, each with a drag handle, up / down arrows and a cross; the line "The chain stops on a Tier 1."; Begin: Appeal and Begin: Instinct; no roll window yet; the Special's Appeal roll / Instinct roll are plain words; one line between blocks, never two.

### chain-order · v0.0.783 · The order: drag, arrows, remove, target again
Do: On **Tobin**'s chain card, as Tobin's player drag the **Ogre Chieftain** to the top, move it down one with its arrow, remove the **Orc Warrior** with its cross, then target the Orc Warrior again and click the crosshairs; then do the same as the GM.
Expect: The order changes for everyone each time (the numbers follow); the Orc Warrior comes back last; a player who doesn't own Tobin sees no handles, arrows, crosses or Begin, only "Tobin sets the order, then begins."

### chain-begin · v0.0.783 · Begin: one window a creature, in order
Do: Give the **Orc Warrior** an Effect "rolls against them, 1 Bane, only Tumble" (action:name:tumble). On **Tobin**'s card with his player logged in, click Begin: Appeal; roll each window.
Expect: One window at a time on the player's screen, "(link 1 of 3)" then "(link 2 of 3)", each against that creature's Appeal DC; the Orc Warrior's has its 1 Bane, the others don't; each roll posts its card and the chain card moves under it with the row's Tier and "total vs DC"; the order can't change any more; Begin can't be clicked twice.

### chain-gm · v0.0.783 · The player logged out: the GM rolls
Do: Repeat the test chain-begin with **Tobin**'s player logged out, the GM clicking Begin: Instinct.
Expect: The GM gets every window, each against that creature's Instinct DC.

### chain-stop · v0.0.783 · A Tier 1 stops the chain
Do: Run **Tobin**'s Tumble chain against the **Goblin Sneak** and the **Orc Warrior**; in the first window set the DC to 30.
Expect: The chain ends at the Goblin Sneak: "Stops" on its row, "Not reached" on the Orc Warrior's, no further window; the card's last line "The chain stops: Tier 1 against the Goblin Sneak. Tobin stops in the last square before it."; the Move button still works.

### chain-gone · v0.0.783 · A deleted token is skipped
Do: Start **Tobin**'s chain against the **Goblin Sneak**, the **Grave Wisp** and the **Orc Warrior**; before the second window, delete the Grave Wisp's token.
Expect: The Grave Wisp's row says "Skipped (gone)"; the Orc Warrior's window opens next.

### chain-closed · v0.0.783 · A closed window, Roll, Skip and Stop
Do: Start **Sylwen (level 1)**'s Tumble chain against two **Goblin Sneak**s and close the first window without rolling; click Roll; close it again; as the GM click Skip on that row; start another chain and click Stop the chain (GM).
Expect: The row stays current with Roll (and Skip, Stop for the GM); Roll opens the window again; Skip marks it "Skipped" and opens the next window; Stop marks the rest "Not reached" and the last line says the GM stopped it.

### chain-begin-stack · v0.0.783 · Begin on the start stack and the Reactions card
Do: Start an encounter with **Kaela (level 1)** and the **Orc Warrior** in it; later get two Reactions on one stack (**Aveline (level 1)**'s Rebuke and **Durgan (level 1)**'s Shield Wall against the Orc Warrior's attack).
Expect: The Start of the Encounter card's button says Begin ("in progress, top first" while it runs, "done" after) and works as before; the Reactions card's and the stack panel's button says Begin.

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

### auto-checklist · v0.0.782 · Auto-checklist Run auto, Run all, Stage, Stage & Use & Clean
Do: On a square-grid scene, open the Test checklist List and click "Run open auto" (runs automated checks using **Aveline (level 1)**, **Durgan (level 1)**, **Sylwen (level 1)**, **Kaela (level 1)**, **Orc Warrior**, **Goblin Sneak**, and **Grave Wisp**). Then on `smite-light` (only names **Aveline (level 1)**), click "Stage & Use", and click Clean when done.
Expect: "Run open auto" shows live progress, auto-marks passing tests as Pass (and any failure with assertion details + console errors), and leaves zero leftover `__AutoTest` docs; "Stage & Use" on `smite-light` spawns Aveline plus an inferred Orc Warrior target, selects/targets them, and opens Smite's use flow; Clean removes all staged test items without touching your own actors or tokens.
Rev: 2

### batch-3-ergonomics-and-css · v0.0.778 · Target Glance range/cover/ping, Combat Strip & Toolbox, Overlays & narrow layouts
Do: Select **Sylwen (level 1)** and target an **Orc Warrior** behind a corner, click the target's name in Target Glance, then deselect all tokens while **Durgan (level 1)** has an AD/Speed buff active. On the Combat Strip, Shift+click the **Goblin Sneak** plate, click Swap on the acting plate, and hover a creature without Reaction AP as GM. Open the 2d12 Tools drawer, resize the window, press `Escape`; toggle Weapon Range Rings on light/dark maps, right-click vs Shift+right-click a non-valued effect in the Effects Tray, and narrow **Aveline (level 1)**'s Skills tab and **Orc Warrior**'s Builder below 560px.
Expect: Target Glance shows distance + weapon range band (warn color if out of range/max/dead-zone), live Cover level, and clicking the name pings the token; Party Strip reflects modified AD/WD/Speed with up/down colors; Combat Strip Shift+click toggles targeting, Swap changes to Cancel while active, and `#twod12-apfloat` sits above chrome with no dangling separator; Tools drawer repositions on resize and `Escape` closes it without pausing Foundry; Range Rings stay legible with dark halos; plain right-click on a non-valued effect warns to Shift+right-click; narrow sheets wrap cleanly without horizontal clipping.

### batch-2-audio-and-feedback · v0.0.777 · Default-play B2 micro-audio, Guard float & tactical feedback beats
Do: With Roll animation off (default), have **Aveline (level 1)** roll a Strike against an **Orc Warrior**, open the Damage window and toggle an extra, apply damage that hits Guard first on **Durgan (level 1)** (give him Guard 5) and crosses Bloodied/Down on the **Goblin Sneak**, trigger a Reaction, and advance a combat turn.
Expect: Subtle non-blocking ticks play on roll/crit, damage/heal, and Guard absorb/gain (with muted steel-blue `−N Guard` / `+N Guard` floats); Trigger callouts slide vertically above the HUD with matte rings (no neon glow); Stack pushes/steps, Bloodied/Down rim settle, Turn-start carousel handoff, HUD popovers, Escalation pip step-up, and Damage Window `.rd-res` updates each show a crisp <=200ms beat with zero delay.

### batch-1-editors-and-dmgwin · v0.0.776 · Editor Light contrast & Escape, Damage Window guards, Hotbar scrim & NPC size
Do: In Light mode, open **Kaela (level 1)**'s Fireblood Effect sheet (Details), open a rule's Code View and Try it, pick a creature and clear it back to empty, then press `Escape`. Open the Damage window on **Sylwen (level 1)**'s Basic Attack against an **Orc Warrior**, untick all parts, click "+ Extra damage", type "abc" and press `Enter`, then type "1d6". Drop a macro into **Durgan (level 1)**'s HUD hotbar, tab to it and press `Enter`, and target the **Orc Warrior**.
Expect: Primary Save/Add buttons show light text on bronze in Light mode and disabled buttons look muted; `Escape` closes Try it (and unmodified Code View) without closing the sheet; Damage window disables Roll when empty or with invalid hand dice, auto-focuses the new dice box on "+ Extra damage", keeps unticked optional extras un-struck and unclipped; HUD hotbar key digit has a readable dark scrim over the icon and runs on `Enter`; Target Glance reads "Standard · Medium" (not "Standard · 3").

### batch-a-ui-stability · v0.0.773 · Buffed stats green, HUD popovers Escape & right-edge chrome clear
Do: On **Durgan (level 1)** with Raised Shield active, check AD on both his scrolled sheet and Token HUD (in Dark and Light themes); click AD, Surge, and `+N` Conditions on the HUD and press `Escape` each time; open the 2d12 Tools drawer and click outside it. In combat with **Aveline (level 1)** and an **Orc Warrior**, switch the sidebar off the Chat tab (floating Turn Dock) and trigger a Reaction while a Trigger callout fires.
Expect: Buffed AD renders in muted green (`15`) in both Dark and Light themes; clicking AD on a scrolled sheet opens the popover right next to AD; `Escape` closes HUD popovers and Action cards cleanly; clicking outside closes the 2d12 Tools drawer; the Reaction Stack, floating Turn Dock, and Trigger Feed stack cleanly without covering each other's buttons.

### batch-a-pixi-stability · v0.0.773 · Overlapping hits/slams keep camera and token art aligned
Do: Have **Aveline (level 1)** land a two-pool Smite (Vigor + Resolve) on an **Orc Warrior**, and Shove a **Goblin Sneak** into a wall while panning the canvas slightly.
Expect: Both tokens return to their exact resting scale and grid alignment with no camera pivot drift or snap-back.

### batch-b-motion-perf · v0.0.773 · Smooth pan with Reactions/Conditions/Light overlay & unified Reaction chime
Do: Put 3 conditions on **Orc Warrior** (with Condition discs on), turn on the Light levels overlay, trigger **Shield of Faith** on **Aveline (level 1)** so the Reaction arrow is live, then pan and zoom the canvas and hover tokens. Also toggle "Hit and collision sounds" off and trigger a Reaction.
Expect: Panning stays smooth without Reaction arrows flickering or Light levels stuttering on token hover; zooming rescales the Reaction pin cleanly; the bronze Reaction chime plays through the shared audio pipeline and mutes when "Hit and collision sounds" is off.

### log-map · v0.0.773 · The Encounter Log's JSON carries the fight's map
Do: On a square-grid scene with a wall through a few squares, a solid Tile and a Difficult Terrain region (or a Zone with a Difficult Terrain row), start a combat with **Kaela (level 1)** and the **Goblin Sneak**; move each once and end the combat. Open the Encounter Log, pick that fight in its list and press its JSON button; also press it during a live combat.
Expect: Near the end of the JSON, a "map" with "grid": text rows the size of the scene plus a border of "#", "#" on the squares the wall passes through and under the Tile, "~" on the Difficult Terrain, "." elsewhere; "walls" lists the walls. A wall drawn exactly on a grid line shows in "walls" but no "#" (that is expected). On a gridless scene there is no "map" and nothing breaks. No console error when the fight ends.

### merge-rollanim-wait · v0.0.773 · The roll animation's new waits (pack-726 rewrote them)
Do: With the Roll animation on (Configure Settings), **Durgan (level 1)** Shoves the **Goblin Sneak**; then Skip an animation once (click or Space) on **Kaela (level 1)**'s Fire Bolt.
Expect: The Shove's push preview and movement wait until the dice have landed; the skipped animation ends at once and its card shows; no console error.

### rx7b-load · v0.0.771 · Stage 7b: Reactions read their stored trigger (a new world)
Do: In a new world, open **Aveline (level 1)**'s Shield of Faith sheet (its Reaction section), then start a combat with Aveline, **Durgan (level 1)** and the **Orc Warrior**. Aveline Judges the Orc Warrior; the Orc Warrior's War Axe Strikes Durgan for damage that gets past his Guard.
Expect: The sheet shows Moment "Damage", the terms in words ("with a [Strike] Action, …"), Used on, Held "half", the card line; no console error. Shield of Faith is offered to Aveline before the damage lands; Use halves it. The console has a "[twod12 Reactions] damage: offered …" line.

### rx7b-guard · v0.0.771 · Q1: no offer when Guard takes it all
Do: Give **Durgan (level 1)** Guard 20, then let the **Orc Warrior** (Judged by **Aveline (level 1)**) Strike him.
Expect: No Reactions card for Shield of Faith (nothing reaches his Health); the console line says what was left out.

### ai-hints-rolls · v0.0.768 · No grey explanations in the roll and damage windows and the chat cards
Do: In the dark theme: **Sylwen (level 1)**'s Basic Attack on the **Orc Warrior** (the roll window, then Damage: the damage window, add "+ Extra damage" and type "abc"); **Kaela (level 1)**'s Fire Bolt Save card on the Orc Warrior; the Reactions card when the **Orc Warrior**'s axe damages **Durgan (level 1)** (Stone Blood).
Expect: No grey subtitles or explaining lines (no "what Tier 2 deals", "what you can add to this damage", "Nothing is spent", "top resolves first"); warnings ("no AP left", "Not dice … not rolled") and "Doesn't apply: …" reasons still show; no empty gap; no console error.
Rev: 2

### ai-hints-gone · v0.0.761 · No grey explanations on the item sheets' Details
Do: Open **Aveline (level 1)**'s Smite Action sheet (Details, with Show help on), **Kaela (level 1)**'s Fireblood Effect sheet (Details; open a rule, "+ Add an ending"), the Dagger and the Dwarf folk.
Expect: No explanatory grey lines ("Works while this … is on the sheet", "No rule yet…", "0: none. 1 to 6…", "Effects applied with…" are gone); only formula and damage syntax notes remain; Escalation reads "an Apex" only when above 0. No empty box, no console error.

### card-line-any · v0.0.767 · A card line on any Action, and the dice off by default
Do: (1) Drag a fresh **Aveline (level 1)** from the compendium (one from before v0.0.763 has the old key: its card line does nothing). Open her Sworn Blade, its rule: the kind reads "an Action's card line"; change "their Basic Attack" to Smite and save. Open Smite's card, then her Basic Attack's; use Smite on a Strained enemy. Put it back to Basic Attack. (2) Reload Foundry once.
Expect: (1) Smite's card shows "Strained: You can Slide the target 1." on both its 2 AP and 3 AP Versions and the Basic Attack's doesn't; the roll offers the Slide on the Strained target; back on Basic Attack it is as before. (2) On load Foundry says "Dice So Nice is now off" and reloads once; then rolls show no fly-to-bar animation and no 3D dice; Configure Settings: "Roll animation" is off; Manage Modules: Dice So Nice unticked. Switching either back on stays on after another reload.

### rx7d-editor · v0.0.774 · The Reaction section as a listing: Rebuke within 3
Do: Open **Durgan (level 1)**'s Rebuke (his sheet, the Action's Details), the Reaction section: click the line "the creature is within 2 squares", press + once. Then start a combat with Durgan and an **Orc Warrior** 3 squares away and move the orc 1 square (it leaves a square 3 away); then once from 4 squares.
Expect: The section reads like a rule: "is a Trigger", "on a creature moves", "if the creature is an enemy" then the distance line (its "if" shown once), "used on", "card"; above it "An enemy within 2 squares moves." becomes "An enemy within 3 squares moves."; the step from 3 offers Rebuke to Durgan, the one from 4 doesn't.

### rx7d-code · v0.0.774 · The trigger's code view
Do: On **Durgan (level 1)**'s Rebuke, Reaction section, click "{ }"; add a line "within": 3, after the moment; then remove it and change 2 to 1; Save. Then "+ Add" and look at "Only when…".
Expect: The stored trigger shows one term a line; with "within" Save is off and the message says Line 3 "within" isn't a key of a trigger; fixed, Save stores it and the sentence reads "An enemy adjacent to them moves."; "Only when…" lists only the creature's and their own facts (no target, no Action).

### rx7d-light · v0.0.774 · The Reaction listing in the light theme
Do: In Foundry's light theme, open **Durgan (level 1)**'s Rebuke, Reaction section; click a line, then "+ Add".
Expect: As the rule editor's listing: readable ink on the light page, the keywords in their column, the opened line's fields under it, + Add pressed is the filled bronze button; nothing unreadable or dark-only.
Rev: 2

### last-gasp · v0.0.775 · Last Gasp: Dying Flare after the wisp goes Down
Do: In combat, **Sylwen (level 1)** stands next to a **Grave Wisp** and hits it with Darting Blade so it goes Down (its Evade waits). Then again with a second wisp, Sylwen Hidden or out of its sight and hearing (12 squares, behind a wall) with a ranged attack. Then have **Tobin (level 1)** Assess a third wisp and get a Tier 2.
Expect: No Reaction window before the damage; the damage card lands, the wisp is Down, then the Reactions window offers Dying Flare (the stack keyed to its fall); used, its 1 Emanation hits Sylwen (her Save), and only then does her Evade happen. From the unseen spot it is offered too. Assess lists a fifth group, Last Gasp, which names Dying Flare. The wisp's sheet shows the Last Gasp trait. No console error.

### stack-bulky-penalty · v0.0.778 · Bulky and a Speed penalty add up
Do: Give **Aveline (level 1)** (Field Harness) a hand-made Effect with one rule: Speed −1, counts as a bonus. Open her sheet's Speed breakdown.
Expect: Her Speed is 2 lower than with no armor (1 lower than before the Effect); the breakdown lists Bulky and the Effect.
Rev: 2

### stack-support-limit · v0.0.778 · Different bonuses add, a name to 2
Do: Give **Aveline (level 1)** two hand-made Effects with different names, each "Armor Defense +1, bonus". Then name both Support (the rule's name) and add a third Support +1 Effect with another name.
Expect: Armor Defense +2 with the first two; still +2 with three Support, and the breakdown has a line "limit of 2 (Support)".

### stack-cap-4 · v0.0.778 · At most 4 on one value
Do: Give **Tobin (level 1)** five hand-made Effects with different names, each "+1 Armor Defense, bonus".
Expect: His Armor Defense rises by 4, not 5; the breakdown has a line "at most 4".

### stack-same-gear · v0.0.778 · Two of the same item count once
Do: Make a Gear with a rule "1 Boon on Stealth" (rolls, theirs, when the roll is a Stealth Check); put two copies in **Sylwen (level 1)**'s inventory (carried); she rolls a Stealth Check.
Expect: One Boon line counts; the other copy shows as n/a, "the same effect counts once".

### stack-two-hindered · v0.0.778 · Hindered twice halves once
Do: In combat, **Kaela (level 1)** and **Tobin (level 1)** each make the **Orc Warrior** Hindered (apply Hindered from each, or by hand twice); then give it a hand-made Effect "Speed becomes floor(speed/2), set to" with another name too.
Expect: Its Speed is halved once (Speed 5: 2), never quartered.

### stack-own-durations · v0.0.779 · Each instance keeps its own duration
Do: In combat, **Kaela (level 1)** and **Tobin (level 1)** each make the **Goblin Sneak** Vulnerable 1 until the end of the same turn (from the HUD's condition window or a card). Then give it Vulnerable 1 until the end of the encounter, and Vulnerable 2 for 1 round. Hover both chips in the Effect dock; look at its token and its sheet's Conditions.
Expect: First: one Vulnerable 1. Then: two chips, Vulnerable 1 faint with an "Off: Vulnerable 2 applies" line in its card (the sheet row faint too); one icon on the token; a Strike against it gets 2 Boons. After the round, Vulnerable 1 applies (bright again).

### stack-resist-timers · v0.0.779 · A higher Resistance for less time
Do: Give **Aveline (level 1)** (Field Harness: Resist 2 Slash) a hand-made Effect "Resistance Slash 3" for 1 round; the **Orc Warrior** hits her with its War Axe (Slash) now and again next round.
Expect: 3 off the damage now, 2 next round.
Rev: 2

### stack-two-auras · v0.0.779 · Two allies' same aura count once, without a flicker
Do: Give **Aveline (level 1)** and **Durgan (level 1)** the same hand-made Aura Effect (an aura row giving an Effect "+1 Defense, Support" to allies); **Sylwen (level 1)** stands in both, then Aveline walks away.
Expect: Sylwen has two instances (one faint in the dock) and +1 Defense, not +2; nothing flickers in the dock; after Aveline leaves, still +1 and one instance.

### stack-prone-twice · v0.0.779 · Prone twice, then Stand
Do: The **Ogre Chieftain** knocks **Durgan (level 1)** Prone twice; Durgan uses Stand.
Expect: One Prone in the dock; Stand ends it (and anything it brought).

### stack-daunted-source · v0.0.779 · A condition with a source is replaced
Do: The **Grave Wisp** and then the **Ogre Chieftain** each make **Tobin (level 1)** Daunted.
Expect: One Daunted, of the Ogre Chieftain, with its own duration.

### audit-renew · v0.0.781 · The same card again renews it
Do: In combat, **Kaela (level 1)** makes the **Orc Warrior** Vulnerable 2 for 1 round (the HUD's condition window); on her next turn she does it again.
Expect: One Vulnerable 2 chip, its 1 round fresh (it lasts through the Orc's next turn), not ending this turn.

### audit-guard-renew · v0.0.781 · A recast gives its Guard again
Do: Give **Kaela (level 1)** a hand-made Effect "Guard 5" for 3 rounds; the **Orc Warrior** hits her for 3; she gets the same Effect again.
Expect: Guard 5 again (one Effect), not 2.

### audit-speed-order · v0.0.781 · A bonus before halving, a penalty after
Do: **Aveline (level 1)** (Field Harness: Bulky) gets a hand-made Effect "+2 bonus to every Speed" and is made Hindered.
Expect: Her Speed is half of (Speed + 2), not half of (Speed + 2 − 1).
Rev: 2

### audit-charge-speed · v0.0.781 · The auto Charge uses the Charge's Speed
Do: Give **Durgan (level 1)** a hand-made Effect "Bulky doesn't apply when he Charges" (Limits, ignores drawbacks: Bulky, when the Action is Charge); in combat he uses Charge.
Expect: The Line bar that starts by itself reaches 1 square more than his standing Speed.

### audit-faint-disc · v0.0.781 · A faint instance gets no disc
Do: The **Goblin Sneak** gets Vulnerable 1 until the end of the encounter, then Vulnerable 2 for 1 round (condition discs on, the default).
Expect: One Vulnerable disc on its token, showing 2.

### audit-token-number · v0.0.781 · Token numbers stay in the roll's chips
Do: Put two **Goblin Sneak**s on the map (Foundry names them "Goblin Sneak (2)"...); one stands Engaged with **Sylwen (level 1)**, who uses a Ranged Strike.
Expect: The chip reads "Engaged with Goblin Sneak (2)"; the number is kept.

## Playtest: Aveline

### armor-gothic · v0.0.793 · Gothic Harness: Doomed while Prone
Do: When **Aveline (level 1)** wears the Gothic Harness and is Prone: the **Orc Warrior** Strikes her, then she Strikes it.
Expect: Both rolls are Doomed (the window says Gothic Harness); standing, neither is.

### armor-hauberk-corslet · v0.0.793 · Hauberk and Corslet
Do: When **Aveline (level 1)** wears the Hauberk: the **Orc Warrior** Grabs her, then she Breaks Free; then in the Corslet the Orc Trips her.
Expect: The Grab lists Hauberk, 1 Bane; her Break Free lists Hauberk, 1 Boon; the Trip lists Corslet, 1 Bane.

### chain-log · v0.0.783 · A chain in the Encounter Log
Do: When **Aveline (level 1)** Tumbles past the **Ogre Chieftain** and the **Orc Warrior** (both targeted, Begin), open the Encounter Log.
Expect: A line a roll, each naming its creature and "(link 1 of 2)" / "(link 2 of 2)"; her Tumble line ends with how the chain ended ("chain: 2 of 2" or "stopped at ...").

### p2-stiff-slash · v0.0.772 · Stiff and Heavy's Slash 2
Do: When **Aveline (level 1)** rolls an Athletics Check, then is hit by the **Orc Warrior**'s War Axe (Slash).
Expect: The Check window lists Stiff, 1 Bane (leave it out when it isn't a climb or a swim); the damage card shows Resist 2 Slash from Heavy armor.

### rx7c-push · v0.0.772 · Push Through keeps a short condition off
Do: When **Sylwen (level 1)** uses Harrying Shot on **Aveline (level 1)** (Daunted, EoT); later **Tobin (level 1, Cheap Distraction)** uses Cheap Distraction on her (Dazed 1, 1 round).
Expect: Push Through is offered before Daunted is put on; used, no Daunted and a chat line says so; the second time nothing is offered (spent for the encounter).

### rx7b-shield-wall · v0.0.771 · Shield Wall before the roll
Do: When the **Orc Warrior** makes a [Strike] Action against an ally of **Aveline (level 1)** while her shield is raised (drag Shield Wall onto her).
Expect: Shield Wall is offered before the roll; with no shield raised it is not.

### rx7b-judge · v0.0.771 · Judge's 0R when the mark goes Down
Do: When the creature **Aveline (level 1)** Judged goes Down.
Expect: Judge's 0R is offered in the same stack as the Down (one card), to a creature she picks.

### smite-light · v0.0.769 · Smite's light and its chat line
Do: When **Aveline (level 1)** uses the 3 AP Smite.
Expect: The chat card's Effect line reads "Afterglow: Sheds Bright light in a 2 Emanation and Dim light 2 squares further. Is Vulnerable 1. Lasts 1 round."; the target gains the light, and it goes out when the Effect ends.

## Playtest: Durgan

### armor-lancer · v0.0.793 · Lancer's Harness: Charge without Bulky
Do: When **Durgan (level 1)** wears the Lancer's Harness and uses Charge, then Advances.
Expect: The Charge's Speed has no Bulky penalty; the Advance does.

### armor-coat-of-plates · v0.0.793 · Coat of Plates: Feint and Tumble against him
Do: When **Durgan (level 1)** wears the Coat of Plates and **Tobin (level 1)** Feints him, then Tumbles past him.
Expect: Both windows list Coat of Plates, 2 Banes.

### chain-one · v0.0.783 · Tumble with one target or none: no chain
Do: When **Durgan (level 1)** uses Tumble with one creature targeted (the **Orc Warrior**), then with none.
Expect: One target: the Appeal roll / Instinct roll buttons, one roll against its DC. None: DC 13. No chain list either time.

### p2-lancer-switch · v0.0.772 · A switch limited to Charge
Do: When **Durgan (level 1)** has an Effect with a Limits rule "Armor drawbacks that don't apply: Bulky", only when Charge (action:name:charge), and uses Charge, then Advance.
Expect: Charge's distance and its Speed 3 Requirement use his Speed 1 higher than the sheet's; Advance uses the sheet's Speed; the sheet's Speed keeps Bulky.

### loh-line-distance · v0.0.776 · Lay On Hands' straight line reaches 5 squares
Do: When **Durgan (level 1)** uses Lay On Hands on an ally 5 or more squares away (in combat, target the ally).
Expect: The straight-line bar lets him Advance up to 5 squares toward the ally (fewer if his Speed is lower), not 1.

### rx7b-rebuke · v0.0.771 · Rebuke on a movement within 2
Do: When an enemy within 2 squares of **Durgan (level 1)** moves.
Expect: Rebuke is offered on the squares it leaves; standing up offers nothing; Move back goes to the last square where it held.

### rx7b-rooted · v0.0.771 · Rooted Line on a Forced Movement
Do: When **Durgan (level 1)** (Rooted Line dragged onto him) or an ally within his Reach would be pushed.
Expect: Rooted Line is offered before the push; Use reaches him and each ally within his Reach.

### fx6-vtabs-ink · v0.0.769 · The Rally card without repeats
Do: When **Durgan (level 1)** uses Steel Yourself and heals only Vigor; once when he heals Vigor and Resolve.
Expect: One pool: "Durgan heals N Vigor · 1 Rally Point · X left", no second "N Vigor" line; two pools: "Durgan heals N" then "A Vigor, B Resolve".
Rev: 2

## Playtest: Kaela

### armor-gambeson · v0.0.793 · Gambeson on Shake Off
Do: When **Kaela (level 1)** wears the Gambeson and uses Shake Off against a Lingering.
Expect: Its Save lists Gambeson, 2 Boons; her other Saves don't.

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

### armor-reivers-jack · v0.0.793 · Reiver's Jack: quiet, and hard to spot
Do: When **Tobin (level 1)** wears the Reiver's Jack, rolls a Stealth Check, and the **Goblin Sneak** Seeks him.
Expect: Noisy is n/a ("Reiver's Jack: Noisy doesn't apply"); the Seek lists Reiver's Jack, 1 Bane.

### p2-noisy · v0.0.772 · Noisy on Stealth, Hide and Sneak
Do: When **Tobin (level 1)** (Almain Rivet, Medium) rolls a Stealth Check, uses Hide and uses Sneak; then **Sylwen (level 1)** (Buff Coat) rolls a Stealth Check.
Expect: Tobin's three windows list Noisy, 1 Bane; Sylwen's doesn't.
Rev: 2

### p2-noisy-off · v0.0.772 · A switch that lifts Noisy
Do: When **Tobin (level 1)** has an Effect with a Limits rule "Armor drawbacks that don't apply: Noisy" and rolls a Stealth Check.
Expect: Noisy shows as n/a ("<the Effect>: Noisy doesn't apply"); no Bane.

### rx7b-heckle · v0.0.771 · Heckle before an enemy's Round or Encounter Action
Do: When an enemy that can hear **Tobin (level 1)** would use a Round or Encounter Action.
Expect: Heckle is offered before the roll; not for an At-will one, not for a Reaction, not when it can't hear him.

### rx7b-opening · v0.0.771 · Take the Opening
Do: When an ally's Strike makes the **Ogre Chieftain** Bloodied or Strained, or rolls a Tier 3, near **Tobin (level 1, Cheap Distraction)**.
Expect: Take the Opening is offered after the damage lands, on the Ogre; a Tier 3 fully stopped by Guard offers nothing.

## Playtest: Orc Warrior

### rx7b-blood · v0.0.771 · Blood for Blood
Do: When a PC deals Vigor damage to the Bloodied **Orc Warrior** (the blow that makes it Bloodied counts).
Expect: Blood for Blood is offered after the damage, on that PC.

### folk-gold · v0.0.756 · Stone Blood on a melee Strike
Do: When the **Orc Warrior**'s axe (melee) damages **Durgan (level 1)**; when its Javelin hits him.
Expect: The axe offers Stone Blood ("A [Melee, Strike] Action damages you"); the Javelin offers none. No armor Reaction is offered anywhere (they left the game).
Rev: 9

### trip-prone · v0.0.756 · Trip: Prone after the dice; a Prone token can't be dragged in combat
Do: When the **Orc Warrior**'s Trip gets a Tier 2 on a PC: watch the dice; then drag that PC on the Orc's turn and on its own, try its Advance, then Crawl. After the combat, drag it while still Prone.
Expect: Prone appears after the dice land. In combat every drag is refused ("… can't move (Prone)"), Advance is refused, the Crawl's square moves it. Out of combat the drag moves it.

### names-prone-words · v0.0.780 · Prone's words: the name after the amount
Do: When the **Orc Warrior** is Prone: hover its Prone icon, open the Prone Effect's sheet; then **Kaela (level 1)** makes it Save against one of her area spells.
Expect: The hover card, the description and the rule sentences read "1 Bane (Field)" and "1 Boon (Field)"; the Save card's row reads "Prone: 1 Boon (Field)" (or "1 Bane (Field)" against a [Melee] Save Action); no "1 Field Bane" anywhere.

## Playtest: Sylwen

### armor-arming-doublet · v0.0.793 · Arming Doublet: Evade 1 after Stand or Break Free
Do: When **Sylwen (level 1)** wears the Arming Doublet and Stands up from Prone; when she Breaks Free.
Expect: The Stand card has the line "Arming Doublet: you can Evade 1." with a clickable Evade 1; the Break Free card has its line (click it only if she ended Immobilized).

### names-roll-window · v0.0.780 · Shifting Aim and Cover: the name after the amount
Do: When **Sylwen (level 1)** Evades a square, then shoots the **Orc Warrior** behind another creature (Medium cover, or two Field Banes from another source on top).
Expect: The roll window lists Shifting Aim and the cover each tagged Field; with 3 Field Banes its note reads "3 Banes (Field), 2 count"; the chat card's breakdown reads "+1 Shifting Aim (Field)"; Shifting Aim's sheet reads "1 Boon (Field)".

### rx7b-slip · v0.0.771 · Slip Away, Snap Shot
Do: When an enemy ends its turn adjacent to **Sylwen (level 1)**; when an enemy would enter a square adjacent to her (Snap Shot dragged onto her).
Expect: Slip Away after its turn; Snap Shot before it enters, and its Move back is the square before.
Rev: 2

### rx7b-unbound · v0.0.771 · Unbound Mind on a [Magical] Save
Do: When **Sylwen (level 1)** (Unbound Mind dragged onto her) makes a Save against **Kaela (level 1)**'s [Magical] Action.
Expect: Unbound Mind is offered before the Save; against a non-magical Save it is not.

## Playtest: Goblin Sneak

### rx7b-shriek · v0.0.771 · Goblin Shriek
Do: When a goblin ally of the **Goblin Sneak** goes Down (even out of its sight).
Expect: Goblin Shriek is offered in the Down's stack, on the creature that downed it.

## Playtest: Grave Wisp

### last-gasp-play · v0.0.775 · Dying Flare, a Last Gasp
Do: When a PC's damage puts the **Grave Wisp** Down.
Expect: The damage lands and the wisp goes Down first; then Dying Flare is offered in the Down's stack (with any "goes Down" Triggers of others), even from an attacker it can't perceive.

## Playtest: Ogre Chieftain

### rx7b-backhand · v0.0.771 · Backhand
Do: When a PC ends its turn adjacent to the **Ogre Chieftain**.
Expect: Backhand is offered after the turn ends, on that PC.

## Playtest: Ragde

### fix-living-stone-gate · v0.0.787 · Living Stone ends when the Gate switches
Do: When **Ragde (level 1)** channels his Earth Gate, put the Living Stone (Earth Gate) Effect on him; later he uses Channel Elements (1 AP) to switch to Fire.
Expect: Armor Defense and Steadiness +1 while it lasts; the Effect ends on the switch (both back), else at the end of the encounter.

### you-too-zone · v0.0.789 · Heat Haze's zone follows "You too"
Do: When **Ragde (level 1)** uses Heat Haze (1 AP) with "You too" on, then later with it off, and each time ends his next turn inside the area beside an enemy; hover the area each time.
Expect: On: Ragde makes the Save too, and at the end of his turn inside he takes 1d4! Fire like the enemy; the card over the area says "Everyone". Off: no Save for Ragde and no Fire at the end of his turn; the enemy still takes it; the card says "Everyone but you".

### living-stone-ground · v0.0.788 · Living Stone's bonus follows solid ground and Heavy armor
Do: When **Ragde (level 1)** has Living Stone (Earth Gate) on, open his sheet; set his token's movement to Fly (the token HUD), then back to Walk; then have him wear a Heavy armor (the Field Harness, dragged from **Aveline**'s sheet).
Expect: Walking: Armor Defense and Steadiness +1. Flying: both back to normal (the roll window's n/a line: "they aren't on solid ground"). In Heavy armor: no +1 while walking.
Rev: 2

### heat-shimmer-damage · v0.0.788 · Heat Shimmer burns a creature that acts without moving
Do: When **Ragde (level 1)** places Heat Shimmer over a **Goblin Sneak**: on the goblin's turn it makes a Basic Attack, then Advances out of the area.
Expect: The goblin has Shimmering Heat while inside; after the Basic Attack's card, a [V] 2 Fi damage card targets it (from Ragde); the Advance posts none, and the Effect goes when it leaves.

## Playtest: GM

### chain-save · v0.0.785 · A Save chain: one list, one Save at a time, in order
Do: When a fight has **Aveline**, **Durgan**, **Sylwen** and **Kaela** in it (Kaela's player logged out): on the **Ogre Chieftain** make a test Action (Traits Chain, Save, Power; a Body Save; Tier 1 2d6, Tier 2 1d6; the Chain field `["roll:critical"]`), target the four, use it, reorder them on its card and click Begin.
Expect: One head "Body Save · DC 14 · Chain 4 creatures" (then "Chain 2 of 4" while it runs), the Tier lines, "The chain stops on a Critical.", then one row a creature (no second "Chain" head, nobody twice); "4 Saves, top first" and one Begin, no Roll all; each player gets its own Save window in the chosen order, the GM gets Kaela's; only the row now has Roll ("X makes its Save."), waiting rows dimmed; a rolled row shows its Tier, total, = and Apply; each Tier's damage rolled once; one line between blocks.
Rev: 1

### chain-save-crit · v0.0.785 · A Critical Save stops it, then the card folds
Do: When the **Ogre Chieftain** uses the test Save chain from the test chain-save on **Aveline**, **Durgan** and **Sylwen**, in Durgan's Save window set the DC to 1 (a total 20 over it is a Critical); then Damage and Apply every row.
Expect: The head says "Chain stopped at 2"; Durgan's row has the gold Critical pill and "Stops", Sylwen's is dimmed "Not reached"; the last line "The chain stops: Durgan's Save is a Tier 3, a Critical."; the Encounter Log says "stopped at Durgan". Once every damage is applied the card folds to its head and the chips of those who rolled (Durgan's a Critical), as a finished Save card.
Rev: 1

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
