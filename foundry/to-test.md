# To test in Foundry: the running list

The one list of what Lucas tries in Foundry (since v0.0.425; it replaced the per-version "TO TEST" sections of foundry-backlog.md, which stay as
history). **Foundry shows it:** turn on the world setting **Test checklist** (GM): a bar shows one test at a time (Shift+K shows or hides it),
Pass / Fail / Skip; a Fail asks what happened and keeps the console's errors; the bar's List has every test and **Copy report** (paste it to
Claude). The answers are saved in the world.

**How Claude keeps it** (`foundry/twod12/tools/build-checklist.mjs` builds `foundry/twod12/checklist.json` from this file; t268 fails when they
differ):
- The groups (since v0.0.760, Lucas: "organize it on the checklist by PC/NPC name, I can watch it when their turn comes around"): **"## Now"**
  first (what must be checked before more work), then **"## Playtest: <name>"**, one per creature and one for the GM: watch these when that
  creature acts. In Foundry, the List's "Show a group" row puts a group's first open test in the bar. Since the triage of 2026-12-16
  (Lucas: "Apply the triage"; `foundry/checklist-triage.md`): "Now" holds about 10, in sitting order; **"## To automate"** last holds the tests
  Run open auto checks (Lucas doesn't run them by hand: each has a recipe since v0.0.807; one leaves the list when its auto result passes).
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
  Thaugrim, Fighter; Tirza, Witch; Ragde, Kineticist); the NPCs Goblin Sneak, Orc Warrior, Grave Wisp, Ogre Chieftain, and since v0.0.836 the Ash Cult (Ash Acolyte, Ash Priest, Pyre Guard, Ash Templar) and the Wolf.

## Now

### n836-scenes · v0.0.836 · The Playtest Scenes import and play
Do: In a new world, import the three scenes of the compendium **Playtest Scenes** and open each. On **The Burnt Chapel**, drag **Durnik Hearthguard (level 1)** across a pew; on **The Pyre on the Hill**, move **Kaela (level 1)** into the pyre; on **The Sunken Road**, move **Tirza (level 1)** into the reeds and look at her from another PC.
Expect: Each scene shows its picture, the grid on its squares, and walls on the stones, trees and chapel walls (sight blocked). The pew costs 1 more square. The pyre deals [V] 1d8! Fi on entering. Tirza in the reeds is Obscured. The Pyre on the Hill is dark but lit around the pyre. No error in the console.

### n835-split-files · v0.0.835 · The pickers and Forced Movement still work from their own files
Do: Reload Foundry (F5) and look at the console. In a combat: use the Charge of **Aveline (level 1)** on the **Goblin Sneak** and click a destination; have **Durgan (level 1)** use Lay On Hands on an ally 4 squares away (its straight-line Advance); post `@Move[pushed|distance:2]` with the **Orc Warrior** selected and two creatures targeted, and resolve both; as the GM, Alt-drag the **Goblin Sneak** 3 squares.
Expect: No error at load ("twod12 |" lines only). The Charge picker and the line picker open, show their squares and move the token. The Push asks for each creature in turn, shows its squares and moves it. The Alt-drag shows its preview and moves the token as Forced Movement. Nothing spent that wasn't before.

### n834-charge-reaction · v0.0.834 · A Charge's movement offers movement Reactions
Do: In a combat, put the **Orc Warrior** where the Charge of **Aveline (level 1)** leaves its Reach on the way to another enemy (the **Goblin Sneak**, 5 squares away). Use her Charge and click the destination. Then have **Durgan (level 1)** use Lay On Hands on an ally 4 squares away, his line Advance passing out of the Orc Warrior's Reach.
Expect: Each time the Orc Warrior is offered its movement Reaction (Opportunity Attack) as for a dragged Advance, once for the movement. After the Charge its Basic Attack (1A) is still offered. Before v0.0.834 neither movement offered anything. Say if the Reaction window and the Charge's Basic Attack get in each other's way.

### n834-take-back · v0.0.834 · Move back and Ctrl+Z still take a move back
Do: On the turn of **Aveline (level 1)**, drag her 3 squares out of the Orc Warrior's Reach; when its Reaction is offered, click Move back and pick the square she left. Then drag her 2 squares elsewhere and press Ctrl+Z. Last, give her Leaning (Lean on a corner), then end it.
Expect: Move back puts her on the square, gives the squares back and opens no new Reaction. Ctrl+Z puts her back with her squares and AP. The Lean nudges the token and back with no movement spent and no Reaction. No error in the console.

### n833-ruler-info · v0.0.833 · Paste the ruler's console line (so the cost function's install can be reduced)
Do: Open a scene with the token of **Aveline (level 1)** on it, press F12, type `game.twod12.rulerInfo()` in the console and press Enter. Copy the line that starts with "twod12 | ruler" and paste it into the report (a Fail with the line in its note works too).
Expect: A notification says whether Difficult Terrain is part of Foundry's movement cost, and the console holds one line "twod12 | ruler {...}". That line tells which of the five install ways this Foundry takes; the other four can go once it is known.

### n833-one-cost · v0.0.833 · The ruler, the area and the counter agree
Do: On a map with a Difficult Terrain region (the ford), in a combat: on the turn of **Aveline (level 1)**, show her Advance's area, then drag her 4 squares through 2 squares of the ford and read the ruler before dropping. Use her Evade and drag her through the square of **Sylwen (level 1)**. Then drag the **Ogre Chieftain** (a Large token) 3 squares through the ford on its turn.
Expect: Each time the ruler's number, the edge of the area and the squares the bar takes are the same: the ford costs 1 more a square (once, for the Ogre Chieftain too), Sylwen's square costs the Evade nothing, and the Evade can't enter the ford. No error in the console.

### n832-drag-queue · v0.0.832 · Several pieces of one movement are each paid once
Do: In a combat, on the turn of **Aveline (level 1)**: hold Ctrl and click 3 waypoints, then drop her at the end of a path about 5 squares long; drag her 2 squares, drop, and drag 2 more at once, as fast as you can; then use her Evade and drag her 1 square twice, quickly.
Expect: The movement bar counts every square once: the waypoint path costs its length, the two quick drags cost 4 squares in all, and the Evade ends after its squares (a third quick square is refused or starts an Advance, never free). No error in the console.

### n832-undo-shared · v0.0.832 · Undo is shared: the GM and the owner undo a creature's last move
Do: With a player logged in as **Sylwen (level 1)** (or a second browser), on her turn have the player drag her 3 squares. As the GM, select her token and press Ctrl+Z. Have the player drag her again, reload the GM's page (F5), then press Ctrl+Z as the GM again. Last, have the player drag and press Ctrl+Z right after dropping.
Expect: Each undo puts her back where that drag started and gives back its squares and AP, on both screens (her bar may take a moment on the player's screen). The undo after the reload still works. The player's quick Ctrl+Z undoes the drag just made. A player who doesn't own her can't undo her move.

### n832-sneak-last · v0.0.832 · A Sneak's last square keeps Hide
Do: With the **Goblin Sneak** Hidden behind cover (Hide), use Sneak and drag it its full distance, one square at a time, staying out of sight. Then drag it one more square (an Advance).
Expect: Hide holds on every square of the Sneak, the last one too (before v0.0.832 the last square could post "Moved without Sneak: no longer Hidden"). The extra Advance ends Hide with that line.

### n831-move-ends · v0.0.831 · A movement still ends the same ways (its flags now have one owner)
Do: In a combat, on the turn of **Aveline (level 1)**: use Evade, click Advance instead on its bar and drag her; use Evade again, drag 1 square and click End movement; give her Prone, use Crawl through the square of **Sylwen (level 1)**, then Stand and Advance through that square again.
Expect: Advance instead turns the Evade's squares into an Advance's (the area redraws, no AP spent). End movement closes the bar and the area, and the next drag starts a new Advance (1 AP). The Crawl pays nothing extra for Sylwen's square; the Advance after it pays 1 more there. No error in the console.

### n831-cuir-terrain · v0.0.831 · Cuir Bouilli's Evade pays for Difficult Terrain after its first square
Do: Give **Sylwen (level 1)** the Cuir Bouilli (worn, from the compendium, in place of her Buff Coat). Next to an area of Difficult Terrain at least 2 squares deep, use her Evade and drag her 2 squares into it, one square at a time.
Expect: The first square of Difficult Terrain costs 1 of the Evade's squares and the second costs 2 (the ruler and the Evade's bar agree). With fewer than 2 squares left the second drag is refused ("Evade has 1 square left"). Before v0.0.831 an area made by a Zone cost her nothing at all.

### n830-drag-plan · v0.0.830 · A drag is refused and priced as before (its checks moved to moveplan.mjs)
Do: In a combat, on the turn of **Aveline (level 1)**: drag her 3 squares in the open; drag her through the space of the **Orc Warrior**; drag her onto the square of **Sylwen (level 1)**; drag her one square diagonally, drop, and one more diagonal. Then use her Evade and drag her 1 square farther than it gives.
Expect: The first drag spends 1 AP and the bar counts the squares left. The Orc Warrior's space and Sylwen's square refuse the drag with their warnings (the token goes back, nothing spent). The second diagonal costs 2 squares. The long Evade is refused ("Evade has … squares left"). No error in the console.

### n830-drag-held · v0.0.830 · An Immobilized or Prone creature's drag is still refused
Do: In a combat, give the **Orc Warrior** Immobilized and drag it on its turn and off its turn; remove it, give it Prone and drag it; then end the combat and drag it.
Expect: Immobilized: "is Immobilized and can't move: Break Free (1 AP) first", on its turn or not. Prone: "can't move (Prone)". Out of combat the drag goes through.

### n829-pressed-walks-away · v0.0.829 · An Effect that ends when its origin stops threatening is checked once a move
Do: Select the **Orc Warrior**, target **Aveline (level 1)** next to it, post `@Condition[pressed|value:1|threaten:yes]` in the chat and click it. Drag the Orc Warrior 3 squares away. Apply it again, then delete the Orc Warrior's token instead.
Expect: Each time Pressed leaves Aveline at once with one chat line ("Pressed ends on … (Orc Warrior no longer threatens it)"), never two, and no error in the console.

### n829-reload-ally · v0.0.829 · A player reloads an ally's weapon (the GM's client does it)
Do: With a second browser logged in as a player who owns only **Sylwen (level 1)** (Skip this test without one): put an unloaded crossbow in the hands of **Aveline (level 1)**, next to Sylwen; as the player, use Sylwen's Reload and pick Aveline's crossbow.
Expect: Aveline's crossbow is loaded again (her sheet no longer says Unloaded), with no error on either browser.

### n815-blinded-unsighted · v0.0.815 · Blinded Dooms every Roll but Saves and [Unsighted]
Do: Give **Aveline (level 1)** Blinded. Open her Basic Attack against the **Orc Warrior** (adjacent), then an Athletics Check, then a Body Save; then make her Immobilized and use Break Free.
Expect: The Basic Attack and the Athletics Check open Doomed (Blinded named as the cause); the Save and Break Free don't. Break Free's card shows Unsighted among its traits, with its hover text.

### n811-ask-panel · v0.0.811 · The HUD's question panel is one box
Do: With nothing selected, make the **Goblin Sneak** use Seek while one creature is Hidden; then select the Goblin Sneak and do it again.
Expect: Both times the "How far?" question sits in one panel, no darker box inside it, with space between its edge and the title, the options and Cancel.

### settings-window · v0.0.816 · The 2d12 Settings window
Do: GM: Configure Settings, the 2d12 tab: press Open 2d12 Settings (no PC needed). Open each group; press Hide numbers from players, then Apply, then Save; switch Require a free hand off, then Reset; on Me, press Full show; type "react" in the filter. Then as a player (no GM rights), open it.
Expect: Foundry's 2d12 tab shows only the Open and Update Sheets buttons. The window: Table and Me tabs, the preset lists its 3 changes before Apply, Save writes them (close and reopen: they stay), Reset puts Require a free hand back on; Full show would change the roll animation (on) and Area animations (Full), the rest already on; no Party Momentum or Creature Tags anywhere (Momentum: click the party strip or the combat tracker), the filter marks hits and says how many are in the other tab. Saving Conditions as discs asks to reload. A player sees only Me, without the time bar.
Rev: 1

### n810-dock-notes · v0.0.810 · The turn strip doesn't cover new chat cards
Do: With the sidebar on another tab than the chat (the chat's input floating at the bottom), in a combat, make the **Goblin Sneak** use Jeer on **Aveline (level 1)**.
Expect: The Jeer card shows above "Orc Warrior's Turn" (the turn strip), never under it; with the chat tab open, the strip sits above the input as before.

### n802-itemsheet · v0.0.802 · The item window
Do: Open **Smite** (Aveline's Action) and her armor, in dark and then light mode.
Expect: The title bar is the sheets' thin glass bar, with no frame or margin around the sheet. In light mode the tab bar is the light panel color, not dark brown. The Details tab reads "Done by hand" (not "Players do") and "Requirement · Flanks the target".

### n802-npc-basic · v0.0.805 · An NPC's Basic Attack: its Fists, at their own Tiers (a new world)
Do: In a new world, open the **Orc Warrior**'s sheet and its token HUD (armed: war axe in hand); roll its Basic Attack.
Expect: The auto run (n802-npc-basic-auto) checks the Fists and the Tiers in the roll window; look at the sheet and the token HUD: the Basic Attack card is there and names its Fists (Blunt), never the war axe.
Rev: 4

### batch-a-ui-stability · v0.0.773 · Buffed stats green, HUD popovers Escape & right-edge chrome clear
Do: On **Durgan (level 1)** with Raised Shield active, check AD on both his scrolled sheet and Token HUD (in Dark and Light themes); click AD, Surge, and `+N` Conditions on the HUD and press `Escape` each time; open the 2d12 Tools drawer and click outside it. In combat with **Aveline (level 1)** and an **Orc Warrior**, switch the sidebar off the Chat tab (floating Turn Dock) and trigger a Reaction while a Trigger callout fires.
Expect: Buffed AD renders in muted green (`15`) in both Dark and Light themes; clicking AD on a scrolled sheet opens the popover right next to AD; `Escape` closes HUD popovers and Action cards cleanly; clicking outside closes the 2d12 Tools drawer; the Reaction Stack, floating Turn Dock, and Trigger Feed stack cleanly without covering each other's buttons.
Rev: 2

### batch-3-ergonomics-and-css · v0.0.778 · Target Glance range/cover/ping, Combat Strip & Toolbox, Overlays & narrow layouts
Do: Select **Sylwen (level 1)** and target an **Orc Warrior** behind a corner, click the target's name in Target Glance, then deselect all tokens while **Durgan (level 1)** has an AD/Speed buff active. On the Combat Strip, Shift+click the **Goblin Sneak** plate, click Swap on the acting plate, and hover a creature without Reaction AP as GM. Open the 2d12 Tools drawer, resize the window, press `Escape`; toggle Weapon Range Rings on light/dark maps, right-click vs Shift+right-click a non-valued effect in the Effects Tray, and narrow **Aveline (level 1)**'s Skills tab and **Orc Warrior**'s Builder below 560px.
Expect: Target Glance shows distance + weapon range band (warn color if out of range/max/dead-zone), live Cover level, and clicking the name pings the token; Party Strip reflects modified AD/WD/Speed with up/down colors; Combat Strip Shift+click toggles targeting, Swap changes to Cancel while active, and `#twod12-apfloat` sits above chrome with no dangling separator; Tools drawer repositions on resize and `Escape` closes it without pausing Foundry; Range Rings stay legible with dark halos; plain right-click on a non-valued effect warns to Shift+right-click; narrow sheets wrap cleanly without horizontal clipping.
Rev: 2

### batch-1-editors-and-dmgwin · v0.0.776 · Editor Light contrast & Escape, Damage Window guards, Hotbar scrim & NPC size
Do: In Light mode, open **Kaela (level 1)**'s Fireblood Effect sheet (Details), open a rule's Code View and Try it, pick a creature and clear it back to empty, then press `Escape`. Open the Damage window on **Sylwen (level 1)**'s Basic Attack against an **Orc Warrior**, untick all parts, click "+ Extra damage", type "abc" and press `Enter`, then type "1d6". Drop a macro into **Durgan (level 1)**'s HUD hotbar, tab to it and press `Enter`, and target the **Orc Warrior**.
Expect: Primary Save/Add buttons show light text on bronze in Light mode and disabled buttons look muted; `Escape` closes Try it (and unmodified Code View) without closing the sheet; Damage window disables Roll when empty or with invalid hand dice, auto-focuses the new dice box on "+ Extra damage", keeps unticked optional extras un-struck and unclipped; HUD hotbar key digit has a readable dark scrim over the icon and runs on `Enter`; Target Glance reads "Standard · Medium" (not "Standard · 3").
Rev: 2

### rx7d-editor · v0.0.774 · The Reaction section as a listing: Rebuke within 3
Do: Open **Durgan (level 1)**'s Rebuke (his sheet, the Action's Details), the Reaction section: click the line "the creature is within 2 squares", press + once. Then start a combat with Durgan and an **Orc Warrior** 3 squares away and move the orc 1 square (it leaves a square 3 away); then once from 4 squares.
Expect: The section reads like a rule: "is a Trigger", "on a creature moves", "if the creature is an enemy" then the distance line (its "if" shown once), "used on", "card"; above it "An enemy within 2 squares moves." becomes "An enemy within 3 squares moves."; the step from 3 offers Rebuke to Durgan, the one from 4 doesn't.
Rev: 2

### rx7d-light · v0.0.774 · The Reaction listing in the light theme
Do: In Foundry's light theme, open **Durgan (level 1)**'s Rebuke, Reaction section; click a line, then "+ Add".
Expect: As the rule editor's listing: readable ink on the light page, the keywords in their column, the opened line's fields under it, + Add pressed is the filled bronze button; nothing unreadable or dark-only.
Rev: 2

### chain-card · v0.0.783 · Tumble against three creatures: the chain's card
Do: Make a new world. **Tobin (level 1)** targets the **Goblin Sneak**, then the **Orc Warrior**, then the **Ogre Chieftain**, and uses Tumble (1 AP).
Expect: The card lists the three in that order, numbered, each with a drag handle, up / down arrows and a cross; the line "The chain stops on a Tier 1."; Begin: Appeal and Begin: Instinct; no roll window yet; the Special's Appeal roll / Instinct roll are plain words; one line between blocks, never two.

### chain-save · v0.0.785 · A Save chain: one list, one Save at a time, in order
Do: When a fight has **Aveline**, **Durgan**, **Sylwen** and **Kaela** in it (Kaela's player logged out): on the **Ogre Chieftain** make a test Action (Traits Chain, Save, Power; a Body Save; Tier 1 2d6, Tier 2 1d6; the Chain field `["roll:critical"]`), target the four, use it, reorder them on its card and click Begin.
Expect: One head "Body Save · DC 14 · Chain 4 creatures" (then "Chain 2 of 4" while it runs), the Tier lines, "The chain stops on a Critical.", then one row a creature (no second "Chain" head, nobody twice); "4 Saves, top first" and one Begin, no Roll all; each player gets its own Save window in the chosen order, the GM gets Kaela's; only the row now has Roll ("X makes its Save."), waiting rows dimmed; a rolled row shows its Tier, total, = and Apply; each Tier's damage rolled once; one line between blocks.
Rev: 1

### slowed-squares · v0.0.765 · Slowed's AP squares, kept after its Slowed ends
Do: Give the **Orc Warrior** Slowed 2 from the token HUD (no other duration). Look at its AP squares on the combat strip and on its sheet; end its turn and look again (if it fails, mark the Fail right then: the report's trace has a "regain" line saying what Slowed took); then through its next turn and end that one.
Expect: Before its turn ends: 4 filled, nothing added or struck. After: the Slowed is gone from its Effects, 2 filled and 2 dashed, struck squares on the strip, the HUD and the sheet (the same look). They stay while it spends AP; at the end of its next turn it regains 4 and the struck squares are gone.

### n802-leftover · v0.0.804 · Nothing left on the map after Run open auto
Do: As the GM, Run open auto; when it ends, look at the map.
Expect: No line, ring or faint circle left where the test tokens stood. Since v0.0.812 every auto test that makes a Region, template or drawing checks they are gone ("Nothing it made is left on the map"): look for what isn't one (a ring or circle drawn on the canvas). If one is left: a screenshot, and whether it moves or is selectable.
Rev: 3

## Playtest: Aveline

### batch-a-pixi-stability · v0.0.773 · Overlapping hits/slams keep camera and token art aligned
Do: Have **Aveline (level 1)** land a two-pool Smite (Vigor + Resolve) on an **Orc Warrior**, and Shove a **Goblin Sneak** into a wall while panning the canvas slightly.
Expect: Both tokens return to their exact resting scale and grid alignment with no camera pivot drift or snap-back.

### rx7b-load · v0.0.771 · Stage 7b: Reactions read their stored trigger (a new world)
Do: In a new world, open **Aveline (level 1)**'s Shield of Faith sheet (its Reaction section), then start a combat with Aveline, **Durgan (level 1)** and the **Orc Warrior**. Aveline Judges the Orc Warrior; the Orc Warrior's War Axe Strikes Durgan for damage that gets past his Guard.
Expect: The sheet shows Moment "Damage", the terms in words ("with a [Strike] Action, …"), Used on, Held "half", the card line; no console error. Shield of Faith is offered to Aveline before the damage lands; Use halves it. The console has a "[twod12 Reactions] damage: offered …" line.
Rev: 2

### rx7b-shield-wall · v0.0.771 · Shield Wall before the roll
Do: When the **Orc Warrior** makes a [Strike] Action against an ally of **Aveline (level 1)** while her shield is raised (drag Shield Wall onto her).
Expect: The auto run (rx7b-shield-wall-auto) checks the offer with and without the raised shield; in a fight: it comes before the orc's roll window.
Rev: 1

### rx7b-judge · v0.0.771 · Judge's 0R when the mark goes Down
Do: When the creature **Aveline (level 1)** Judged goes Down.
Expect: The auto run (rx7b-judge-auto) checks the offer in the Down's stack; use it: it goes to a creature she picks.
Rev: 1

## Playtest: Durgan

### rx7b-guard · v0.0.771 · Q1: no offer when Guard takes it all
Do: Give **Durgan (level 1)** Guard 20, then let the **Orc Warrior** (Judged by **Aveline (level 1)**) Strike him.
Expect: No Reactions card for Shield of Faith (nothing reaches his Health); the console line says what was left out.
Rev: 2

### chain-one · v0.0.783 · Tumble with one target or none: no chain
Do: When **Durgan (level 1)** uses Tumble with one creature targeted (the **Orc Warrior**), then with none.
Expect: One target: the Appeal roll / Instinct roll buttons, one roll against its DC. None: DC 13. No chain list either time.

### loh-line-distance · v0.0.776 · Lay On Hands' straight line reaches 5 squares
Do: When **Durgan (level 1)** uses Lay On Hands on an ally 5 or more squares away (in combat, target the ally).
Expect: The straight-line bar lets him Advance up to 5 squares toward the ally (fewer if his Speed is lower), not 1.

### rx7b-rebuke · v0.0.771 · Rebuke on a movement within 2
Do: When an enemy within 2 squares of **Durgan (level 1)** moves.
Expect: The auto run (rx7b-rebuke-auto) checks the offer and the Move back square; look: standing up offers nothing; Move back puts the creature on that square.
Rev: 1

### rx7b-rooted · v0.0.771 · Rooted Line on a Forced Movement
Do: When **Durgan (level 1)** (Rooted Line dragged onto him) or an ally within his Reach would be pushed.
Expect: The auto run (rx7b-rooted-auto) checks the offers; use it: it reaches him and each ally within his Reach.
Rev: 1

### rx7d-code · v0.0.774 · The trigger's code view
Do: On **Durgan (level 1)**'s Rebuke, Reaction section, click "{ }"; add a line "within": 3, after the moment; then remove it and change 2 to 1; Save. Then "+ Add" and look at "Only when…".
Expect: The stored trigger shows one term a line; with "within" Save is off and the message says Line 3 "within" isn't a key of a trigger; fixed, Save stores it and the sentence reads "An enemy adjacent to them moves."; "Only when…" lists only the creature's and their own facts (no target, no Action).
Rev: 2

## Playtest: Sylwen

### armor-cuir-bouilli · v0.0.793 · Cuir Bouilli: an Evade into Difficult Terrain
Do: Give **Sylwen (level 1)** the Cuir Bouilli (worn, from the compendium, in place of her Buff Coat); next to Difficult Terrain, use Evade into it; then Advance through it.
Expect: The auto run (armor-cuir-bouilli-auto) checks the rule (the Evade's first square of Difficult Terrain free, the Advance as usual); look at the Evade's area: the Difficult Terrain square shows at no extra and she can end there; without the armor the Evade can't enter it.
Rev: 1

### rules-one-square · v0.0.792 · A whole Advance always moves 1 square
Do: In combat, give **Sylwen (level 1)** Speed 1 (a stats rule, Speed −5, or the GM's edit), set her movement action to **Climb**, start her turn and drag her 1 square.
Expect: The movement area shows the 8 squares around her; the drag costs 1 AP (one Advance), not 2. A drag 2 squares away still costs 2 AP per climbed square.

### rules-climb-cost · v0.0.791 · Climbing costs 2 squares a square, 1 with the Climb Feature
Do: In combat, select **Sylwen (level 1)**'s token, set Foundry's movement action to **Climb** (the token HUD) and drag her 2 squares; then drag the **Climb** Feature (compendium Features, Creature Features) onto her sheet and do it again.
Expect: Without the Feature the ruler and the movement area count 4 squares (2 a square, as Difficult Terrain); with it, 2. With Walk, 2 either way.

### chain-closed · v0.0.783 · A closed window, Roll, Skip and Stop
Do: Start **Sylwen (level 1)**'s Tumble chain against two **Goblin Sneak**s and close the first window without rolling; click Roll; close it again; as the GM click Skip on that row; start another chain and click Stop the chain (GM).
Expect: The row stays current with Roll (and Skip, Stop for the GM); Roll opens the window again; Skip marks it "Skipped" and opens the next window; Stop marks the rest "Not reached" and the last line says the GM stopped it.

### ai-hints-rolls · v0.0.768 · No grey explanations in the roll and damage windows and the chat cards
Do: In the dark theme: **Sylwen (level 1)**'s Basic Attack on the **Orc Warrior** (the roll window, then Damage: the damage window, add "+ Extra damage" and type "abc"); **Kaela (level 1)**'s Fire Bolt Save card on the Orc Warrior; the Reactions card when the **Orc Warrior**'s axe damages **Durgan (level 1)** (Stone Blood).
Expect: No grey subtitles or explaining lines (no "what Tier 2 deals", "what you can add to this damage", "Nothing is spent", "top resolves first"); warnings ("no AP left", "Not dice … not rolled") and "Doesn't apply: …" reasons still show; no empty gap; no console error.
Rev: 2

## Playtest: Kaela

### dsn-effects-wait · v0.0.756 · Blood Bloom with Dice So Nice (was also fx-save-vulnerable)
Do: When **Kaela (level 1)** uses Blood Bloom with Dice So Nice on (since v0.0.763 it starts off: its settings, "Enable 3D dice"; a Vulnerable target if there is one).
Expect: No dice roll on use; the target's Save rolls only the Save's dice and its Effects appear after they land; the damage dice roll only on the card's Damage button. A Vulnerable target's "Their Saves" and the Save card's sum read "Vulnerable ▼N" once.
Rev: 2

## Playtest: Tobin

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

### chain-log · v0.0.783 · A chain in the Encounter Log
Do: When **Aveline (level 1)** Tumbles past the **Ogre Chieftain** and the **Orc Warrior** (both targeted, Begin), open the Encounter Log.
Expect: A line a roll, each naming its creature and "(link 1 of 2)" / "(link 2 of 2)"; her Tumble line ends with how the chain ended ("chain: 2 of 2" or "stopped at ...").

### chain-gone · v0.0.783 · A deleted token is skipped
Do: Start **Tobin**'s chain against the **Goblin Sneak**, the **Grave Wisp** and the **Orc Warrior**; before the second window, delete the Grave Wisp's token.
Expect: The Grave Wisp's row says "Skipped (gone)"; the Orc Warrior's window opens next.

## Playtest: Goblin Sneak

### audit-faint-disc · v0.0.781 · A faint instance gets no disc
Do: The **Goblin Sneak** gets Vulnerable 1 until the end of the encounter, then Vulnerable 2 for 1 round (condition discs on, the default).
Expect: The auto run (audit-faint-disc-auto) checks that one Vulnerable is shown, its number 2; look at the token: one disc, showing 2.
Rev: 1

### rx7b-shriek · v0.0.771 · Goblin Shriek
Do: When a goblin ally of the **Goblin Sneak** goes Down (even out of its sight).
Expect: The auto run (rx7b-shriek-auto) checks the offer in sight; look: it is offered too when the goblin can't see the one that went Down.
Rev: 1

## Playtest: Grave Wisp

### last-gasp · v0.0.775 · Last Gasp: Dying Flare after the wisp goes Down
Do: In combat, **Sylwen (level 1)** stands next to a **Grave Wisp** and hits it with Darting Blade so it goes Down (its Evade waits). Then again with a second wisp, Sylwen Hidden or out of its sight and hearing (12 squares, behind a wall) with a ranged attack. Then have **Tobin (level 1)** Assess a third wisp and get a Tier 2.
Expect: No Reaction window before the damage; the damage card lands, the wisp is Down, then the Reactions window offers Dying Flare (the stack keyed to its fall); used, its 1 Emanation hits Sylwen (her Save), and only then does her Evade happen. From the unseen spot it is offered too. Assess lists a fifth group, Last Gasp, which names Dying Flare. The wisp's sheet shows the Last Gasp trait. No console error.
Rev: 2

## Playtest: Ragde

### merge-ot-zone · v0.0.786 · Heat Shimmer places an [OT: Obscured] Zone that Sight reads
Do: With **Ragde (level 1)**, use Heat Shimmer on a square between him and a **Goblin Sneak** in bright light; hover the placed area, then target the goblin with Ragde.
Expect: A 2 Burst Zone for 1 round whose card says "Everyone: [OT: Obscured]"; Ragde perceives the goblin as Obscured (the reason names Heat Shimmer [OT]); a line that only touches the area's corner is still Clear.

### you-too-zone · v0.0.789 · Heat Haze's zone follows "You too"
Do: When **Ragde (level 1)** uses Heat Haze (1 AP) with "You too" on, then later with it off, and each time ends his next turn inside the area beside an enemy; hover the area each time.
Expect: On: Ragde makes the Save too, and at the end of his turn inside he takes 1d4! Fire like the enemy; the card over the area says "Everyone". Off: no Save for Ragde and no Fire at the end of his turn; the enemy still takes it; the card says "Everyone but you".

### heat-shimmer-damage · v0.0.788 · Heat Shimmer burns a creature that acts without moving
Do: When **Ragde (level 1)** places Heat Shimmer over a **Goblin Sneak**: on the goblin's turn it makes a Basic Attack, then Advances out of the area.
Expect: The goblin has Shimmering Heat while inside; after the Basic Attack's card, a [V] 2 Fi damage card targets it (from Ragde); the Advance posts none, and the Effect goes when it leaves.

## Playtest: Ash Cult

### ash-priest · v0.0.836 · Ash Priest
Do: When the **Ash Priest** acts: Word of Ash, Choking Smoke on two PCs, its Sermon of Ash Aura on an ally's Save, Feed the Pyre when an Acolyte goes Down.
Expect: [R] Psychic damage; Half-Blinded (EoT) or Hindered (EoT) on a Tier 3; an ally in the Aura (2 squares) has 1 Boon on its Save; Feed the Pyre is offered and rolls Word of Ash on the one who downed the Acolyte.

### pyre-guard · v0.0.836 · Pyre Guard
Do: When a PC moves within 2 squares of the **Pyre Guard**, and when it uses Sweep the Legs on two PCs.
Expect: Not One Step is offered and rolls Spear Thrust (Reach 2); Sweep the Legs hits up to two within Reach 2, Prone on a Tier 3.

### ash-templar · v0.0.836 · Ash Templar
Do: When the **Ash Templar** uses Brand of Dread, Call of the Pyre and Pyre Burst, and when a PC's Strike damages an Acolyte within 2 squares of it.
Expect: Brand of Dread rolls Arms vs. Armor Defense and deals [R] Slash; Call of the Pyre's Pulled button on a Tier 2 or 3; Pyre Burst's 1 Emanation asks each creature's Instinct Save; Shield the Faithful is offered (Advance 2, then a Basic attack).

### ash-acolyte · v0.0.836 · Ash Acolyte and Wolf
Do: When an **Ash Acolyte** or a **Wolf** acts, and when one is Pushed into the ravine of The Sunken Road.
Expect: The Acolyte has 3 ticks and acts in squads of 2; the Wolf's Bite has the Evade 1 button and Prone on a Tier 3, Pounce's Advance button. The ravine is the GM's: a Minor enemy pushed in dies.

## Playtest: GM

### chain-begin-stack · v0.0.783 · Begin on the start stack and the Reactions card
Do: Start an encounter with **Kaela (level 1)** and the **Orc Warrior** in it; later get two Reactions on one stack (**Durgan (level 1)**'s Rebuke and **Durnik Hearthguard**'s Shield Wall against the Orc Warrior's attack).
Expect: The Start of the Encounter card's button says Begin ("in progress, top first" while it runs, "done" after) and works as before; the Reactions card's and the stack panel's button says Begin.
Rev: 2

### batch-2-audio-and-feedback · v0.0.777 · Default-play B2 micro-audio, Guard float & tactical feedback beats
Do: With Roll animation off (default), have **Aveline (level 1)** roll a Strike against an **Orc Warrior**, open the Damage window and toggle an extra, apply damage that hits Guard first on **Durgan (level 1)** (give him Guard 5) and crosses Bloodied/Down on the **Goblin Sneak**, trigger a Reaction, and advance a combat turn.
Expect: Subtle non-blocking ticks play on roll/crit, damage/heal, and Guard absorb/gain (with muted steel-blue `−N Guard` / `+N Guard` floats); Trigger callouts slide vertically above the HUD with matte rings (no neon glow); Stack pushes/steps, Bloodied/Down rim settle, Turn-start carousel handoff, HUD popovers, Escalation pip step-up, and Damage Window `.rd-res` updates each show a crisp <=200ms beat with zero delay.

### batch-b-motion-perf · v0.0.773 · Smooth pan with Reactions/Conditions/Light overlay & unified Reaction chime
Do: Put 3 conditions on **Orc Warrior** (with Condition discs on), turn on the Light levels overlay, trigger **Shield of Faith** on **Aveline (level 1)** so the Reaction arrow is live, then pan and zoom the canvas and hover tokens. Also toggle "Hit and collision sounds" off and trigger a Reaction.
Expect: Panning stays smooth without Reaction arrows flickering or Light levels stuttering on token hover; zooming rescales the Reaction pin cleanly; the bronze Reaction chime plays through the shared audio pipeline and mutes when "Hit and collision sounds" is off.

### merge-rollanim-wait · v0.0.773 · The roll animation's new waits (pack-726 rewrote them)
Do: With the Roll animation on (Configure Settings), **Durgan (level 1)** Shoves the **Goblin Sneak**; then Skip an animation once (click or Space) on **Kaela (level 1)**'s Fire Bolt.
Expect: The Shove's push preview and movement wait until the dice have landed; the skipped animation ends at once and its card shows; no console error.

### chain-save-crit · v0.0.785 · A Critical Save stops it, then the card folds
Do: When the **Ogre Chieftain** uses the test Save chain from the test chain-save on **Aveline**, **Durgan** and **Sylwen**, in Durgan's Save window set the DC to 1 (a total 20 over it is a Critical); then Damage and Apply every row.
Expect: The head says "Chain stopped at 2"; Durgan's row has the gold Critical pill and "Stops", Sylwen's is dimmed "Not reached"; the last line "The chain stops: Durgan's Save is a Tier 3, a Critical."; the Encounter Log says "stopped at Durgan". Once every damage is applied the card folds to its head and the chips of those who rolled (Durgan's a Critical), as a finished Save card.
Rev: 1

### ai-enclog · v0.0.760 · The Encounter Log in the book's words
Do: When a fight ends: open the Encounter log.
Expect: The auto run (ai-enclog-auto) checks the words; look at the tiles: heads in their own case, no column cut.
Rev: 3

### fx5-zone-light · v0.0.750 · Once: a placed Zone and an applied light follow their edits
Do: Once, while **Kaela (level 1)**'s Burning Ground is on the map: double-click it, add a Difficult Terrain row, save. Once, while **Aveline (level 1)**'s Smite light is on: open the Effect from her dock, Bright 1 → 3, save.
Expect: The area takes the new row at once (its squares, origin and rounds stay); the token's light grows to 3 squares of Bright light.
Rev: 2

### log-map · v0.0.773 · The Encounter Log's JSON carries the fight's map
Do: On a square-grid scene with a wall through a few squares, a solid Tile and a Difficult Terrain region (or a Zone with a Difficult Terrain row), start a combat with **Kaela (level 1)** and the **Goblin Sneak**; move each once and end the combat. Open the Encounter Log, pick that fight in its list and press its JSON button; also press it during a live combat.
Expect: Near the end of the JSON, a "map" with "grid": text rows the size of the scene plus a border of "#", "#" on the squares the wall passes through and under the Tile, "~" on the Difficult Terrain, "." elsewhere; "walls" lists the walls. A wall drawn exactly on a grid line shows in "walls" but no "#" (that is expected). On a gridless scene there is no "map" and nothing breaks. No console error when the fight ends.
Rev: 2

### stack-two-auras · v0.0.779 · Two allies' same aura count once, without a flicker
Do: Give **Aveline (level 1)** and **Durgan (level 1)** the same hand-made Aura Effect (an aura row giving an Effect "+1 Defense, Support" to allies); **Sylwen (level 1)** stands in both, then Aveline walks away.
Expect: The auto run (stack-two-auras-auto) checks the instances, the +1 and that nothing is removed and put back; look at the dock: one instance faint, nothing flickers when Aveline leaves.
Rev: 1

## To automate

### smite-light · v0.0.814 · Smite's light and its chat line
Do: When **Aveline (level 1)** uses the 3 AP Smite.
Expect: The chat card's Effect line reads "Afterglow: Sheds Bright light in a 2 Emanation and Dim light 2 squares further. Is Vulnerable 1. Lasts 1 round."; the target gains the light, and it goes out when the Effect ends.
Rev: 2

