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
Do: In the dark theme: **Sylwen (level 1)**'s Basic Attack on the **Orc Warrior** (the roll window, then Damage: the damage window, add "+ Extra damage" and type "abc"); **Kaela (level 1)**'s Fire Bolt Save card on the Orc Warrior; the Reactions card when the **Orc Warrior**'s axe damages **Durgan (level 1)** (Steel Rebound).
Expect: No grey subtitles or explaining lines (no "what Tier 2 deals", "what you can add to this damage", "Nothing is spent", "top resolves first"); warnings ("no AP left", "Not dice … not rolled") and "Doesn't apply: …" reasons still show; no empty gap; no console error.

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
Do: In Foundry's light theme, open **Kaela (level 1)**'s Drop & Absorb, Reaction section; click a line, then "+ Add".
Expect: As the rule editor's listing: readable ink on the light page, the keywords in their column, the opened line's fields under it, + Add pressed is the filled bronze button; nothing unreadable or dark-only.

### last-gasp · v0.0.775 · Last Gasp: Dying Flare after the wisp goes Down
Do: In combat, **Sylwen (level 1)** stands next to a **Grave Wisp** and hits it with Darting Blade so it goes Down (its Evade waits). Then again with a second wisp, Sylwen Hidden or out of its sight and hearing (12 squares, behind a wall) with a ranged attack. Then have **Tobin (level 1)** Assess a third wisp and get a Tier 2.
Expect: No Reaction window before the damage; the damage card lands, the wisp is Down, then the Reactions window offers Dying Flare (the stack keyed to its fall); used, its 1 Emanation hits Sylwen (her Save), and only then does her Evade happen. From the unseen spot it is offered too. Assess lists a fifth group, Last Gasp, which names Dying Flare. The wisp's sheet shows the Last Gasp trait. No console error.

## Playtest: Aveline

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

### rx7b-drop · v0.0.771 · Drop & Absorb halves the Vigor
Do: When an enemy's Strike would damage **Kaela (level 1)**.
Expect: Drop & Absorb is offered before it lands; Use halves the Vigor part (rounded up) and the chat says so.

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

## Playtest: Orc Warrior

### rx7b-blood · v0.0.771 · Blood for Blood
Do: When a PC deals Vigor damage to the Bloodied **Orc Warrior** (the blow that makes it Bloodied counts).
Expect: Blood for Blood is offered after the damage, on that PC.

### folk-gold · v0.0.756 · Stone Blood, Steel Rebound and Catch the Blade on a melee Strike
Do: When the **Orc Warrior**'s axe (melee) damages **Durgan (level 1)**: Pass on Steel Rebound, then Use Stone Blood. When it damages **Tobin (level 1)**; when its Javelin hits.
Expect: Durgan is offered both ("A [Melee, Strike] Action damages you"), and passing one leaves the other; Tobin is offered Catch the Blade; the Javelin offers none.
Rev: 8

### trip-prone · v0.0.756 · Trip: Prone after the dice; a Prone token can't be dragged in combat
Do: When the **Orc Warrior**'s Trip gets a Tier 2 on a PC: watch the dice; then drag that PC on the Orc's turn and on its own, try its Advance, then Crawl. After the combat, drag it while still Prone.
Expect: Prone appears after the dice land. In combat every drag is refused ("… can't move (Prone)"), Advance is refused, the Crawl's square moves it. Out of combat the drag moves it.

## Playtest: Sylwen

### rx7b-slip · v0.0.771 · Slip Away, Slip Aside, Snap Shot
Do: When an enemy ends its turn adjacent to **Sylwen (level 1)**; when an enemy's Strike on her rolls; when an enemy would enter a square adjacent to her (Snap Shot dragged onto her).
Expect: Slip Away after its turn; Slip Aside on the roll's Tier; Snap Shot before it enters, and its Move back is the square before.

### rx7b-unbound · v0.0.771 · Unbound Mind on a [Magical] Save
Do: When **Sylwen (level 1)** (Unbound Mind dragged onto her) makes a Save against **Kaela (level 1)**'s [Magical] Action.
Expect: Unbound Mind is offered before the Save; against a non-magical Save it is not.

## Playtest: Tobin

### rx7b-heckle · v0.0.771 · Heckle before an enemy's Round or Encounter Action
Do: When an enemy that can hear **Tobin (level 1)** would use a Round or Encounter Action.
Expect: Heckle is offered before the roll; not for an At-will one, not for a Reaction, not when it can't hear him.

### rx7b-opening · v0.0.771 · Take the Opening
Do: When an ally's Strike makes the **Ogre Chieftain** Bloodied or Strained, or rolls a Tier 3, near **Tobin (level 1, Cheap Distraction)**.
Expect: Take the Opening is offered after the damage lands, on the Ogre; a Tier 3 fully stopped by Guard offers nothing.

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
