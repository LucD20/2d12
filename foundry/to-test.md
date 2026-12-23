# To test in Foundry: the running list

The one list of what Lucas tries in Foundry (since v0.0.425; it replaced the per-version "TO TEST" sections of foundry-backlog.md, which stay as
history). **Foundry shows it:** turn on the world setting **Test checklist** (GM): a bar shows one test at a time (Shift+K shows or hides it),
Pass / Fail / Skip; a Fail asks what happened and keeps the console's errors; the bar's List has every test and **Copy report** (paste it to
Claude). The answers are saved in the world.

**How Claude keeps it** (`foundry/twod12/tools/build-checklist.mjs` builds `foundry/twod12/checklist.json` from this file; t268 fails when they
differ):
- The groups (since v0.0.897, sitting order by shared setup): **1. New World & Creation**, **2. Light Mode**, **3. Terrain, Ruler & Walls**,
  **4. Party 1 vs Ash Cult** (grouped by creature inside), **5. Classic Party vs Orc / Goblin / Wisp / Ogre**, **6. Multi-Client & Dice So Nice**,
  and **To automate** last when auto-only tests are present. In Foundry, the List's "Show a group" row jumps to a group's first open test;
  **Stage** spawns fresh temporary actors/items/effects for the current test, and bold compendium names in `Do:` render as clickable/draggable links.
- `### id · vX · Title`, then `Do:` and `Expect:` (a field can go on over several lines), and `Rev: N` when a test's text is rewritten so that
  it must be tried again (its old answer no longer counts).
- A test Lucas reports as passed is deleted from here in the next version (the report's PASS line); a failed one stays until its fix (Rev + 1).
- Only what the automated tests can't see: how it looks, how it feels, Foundry itself.
- **Each test's Do names the creature to test it with** (Lucas, 2026-11-18: "When asking for an action on the checklist, write which PC has it").
- The names: the compendium's PCs Aveline (Paladin, Smite), Durgan (Paladin, Lay On Hands), Sylwen (Archer, Quick Shots), Kaela (Sorcerer, Fire Bloodline, since v0.0.604;
  she was the Strafe Archer), Tobin (Scoundrel, Get Under Its Skin and Heckle, since v0.0.678), Party 1 (since v0.0.786, armor since v0.0.893: Durnik Hearthguard, Paladin;
  Thaugrim, Weaponmaster (was the Fighter until v0.0.936); Tirza, Witch; Ragde, Kineticist); the NPCs Goblin Sneak, Orc Warrior, Grave Wisp, Ogre Chieftain, and since v0.0.836 the Ash Cult (Ash Acolyte, Ash Priest, Pyre Guard, Ash Templar) and the Wolf.

## 1. New World & Creation

### n905-spells-tab-overcast · v0.0.946 · PC Spells tab, Action tags, and Roll Dialog Overcast
Do: Open **Kaela (level 1)** (Fire 1, Evocation 1) and **Ragde (level 1)** (Earth 1, Fire 1, no School). Check their Actions tab, Spells tab, and right-click a spell card. Outside a fight, raise Kaela's Fire & Evocation to 2 and Surge to 2, then open a spell Roll Dialog (including a no-roll spell like Burning Ground) and expand Overcast; toggle Carry and cast.
Expect: Spells tab appears right after Actions, with no number on it, and is read-only (no -/+ rank steppers). Its top line reads "Surge 1", "Power +2", "Power DC 13", a space before each number and "DC" once; the ranks you have are bright, the others dim. The spells are not on the Actions tab; the Spells tab's rows and the Action cards show Path & School ranks (in the Token HUD, only the right-click card does). In the Roll Dialog, Overcast sits as a collapsible ledger section; Carry boosts Distance live (+2 sq), updates the Roll button with Surge cost, deducts Surge on cast, and posts the Overcast line on the chat card.
Rev: 2

### n922-class-rules · v0.0.922 · Class rules on the Class sheet
Do: Open the **Kineticist** class item (View mode, then Edit mode) and import a new **Ragde (level 1)**.
Expect: In View mode, a **Class rules** section appears between By Stage and By level with Complexity, How it plays, Gates, Channel Elements, and Elemental Blast. In Edit mode, the rich-text editor still sits at the bottom. Under By level, Features has Channel Elements, Earth Gate has Elemental Blast (Earth) and Living Stone, and Fire Gate has Elemental Blast (Fire) and Heat Haze.

### n919-build-lines · v0.0.942 · Lines and smaller pictures on the Build tab
Do: Open the Build tab of **Tobin (level 1)** and **Ragde (level 1)**, in dark and light. On Ragde, hover the rows, open Fault Line's card, and drag Living Stone onto it, then back up onto the first row. Press Choices.
Expect: One thin line between two rows and under the numbers of Folk and Class, never two together and none against a heading. The pictures are smaller and in line with the name, the arrow and the Frequency. Dragged down, Living Stone lands under Fault Line; dragged up, above the row it is dropped on; the order stays when the sheet is closed and opened. The lines stay right with a card open and after the drag. The window has the same rows.
Rev: 3

### n936-classes · v0.0.936 · The Weaponmaster in creation; level 1 only
Do: Create a character (New character) with **Weaponmaster**, pressing nothing but the choices; then one with **Sorcerer: Fire Bloodline**. Open the **Paladin** and **Archer** class items. Give **Aveline (level 1)** level 2.
Expect: The Weaponmaster gives Body +1 and Instinct +1, and asks for Weapon Training (Master of One or Jack of Trades), 2 of 4 Fundamentals and a Skill Talent; its Modifiers are fixed at Arms +2, Power +1. The Sorcerer's are fixed at Power +2, Arms +1. No class shows anything at level 2 or higher, and Aveline gains no card at level 2.

### n907-icons · v0.0.942 · The painted icons
Do: Right-click **Aveline (level 1)**'s token and open its status effects (the Token HUD's list).
Expect: The list shows the painted condition icons (since v0.0.927), the same as her Effects tab.
Rev: 1

### n911-color-dark · v0.0.911 · Color on the headings
Do: In dark mode open **Sylwen (level 1)**, an **Orc Warrior** and an **Ogre Chieftain** (Actions and Effects tabs). Select Sylwen and look at the HUD. Use Quick Shots on the Orc Warrior: look at the roll dialog, its chat card and the damage window. Roll a Body Save and an Appeal Check. Then create a character with **Kineticist** (both Gates) and one with **Witch** (the Magic step).
Expect: Each Frequency's heading fades from its color, with its line in that color. Name plates: gold for Sylwen, red for the Orc Warrior, violet for the Ogre Chieftain. The dialog and the chat card are blue behind Quick Shots; the damage blocks red (Vigor) or blue (Resolve); the Save red, the Check ochre. In creation the class name is on gold, Earth ochre, Fire red, and only a chosen Path has color. All text is easy to read, nothing is cut or moved.

## 2. Light Mode

### n935-guitar · v0.0.935 · Guitar on the rolls
Do: As the GM, in 2d12 Settings, Table, Sound, set Roll sounds to Guitar and save, with a second client open. Turn on the roll animation. Attack an **Orc Warrior** with **Aveline (level 1)** a few times and roll the damage; then have the orc attack her. Turn the roll animation off and attack again. On the second client turn off Hit and collision sounds. Set Roll sounds back to Steel and leather.
Expect: Both clients hear a guitar note on each number and a riff on the result: Aveline's set, and a darker one for the orc. The tally stays until the riff fades, and it isn't cut off. With the animation off only the result plays, after the 3D dice stop. The second client goes silent. Steel and leather sounds as before.

### n934-column · v0.0.934 · Many texts on one token
Do: On **Aveline (level 1)**, use Shield of Faith on herself. Then select an **Orc Warrior** and switch on Prone, Slowed, Dazed and Weakened quickly in the Token HUD while another client applies damage to it. Switch them all off again.
Expect: Shield of Faith and its Guard stand one above the other, never on top of each other. On the orc, each new line pushes the older ones up, and the damage comes before the waiting names. The removed ones go down in the same way.

### n934-classic-hit · v0.0.934 · The hit and the numbers in Classic
Do: With Look on Classic, have **Aveline (level 1)** hit an **Orc Warrior** with Smite and Apply the damage; do it again with a Critical. Then have damage go to the Resolve of **Aveline (level 1)**. Set Look to Modern and repeat one hit and one Critical.
Expect: Classic: a painted cut in a few held pictures, the token jolts, the number has a heart (a brain for Resolve) and breaks up at the end. A Critical is gold and larger in both looks. The token returns to its exact place.

### n934-classic-tally · v0.0.934 · The tally and the callouts in Classic
Do: In 2d12 Settings turn on the roll animation. In Classic, in Dark and then Light, make a Favored attack with **Durgan** on an **Orc Warrior** and roll its damage; let a Reaction trigger. Then look at a Slash damage roll in Modern, Light.
Expect: Bronze plates that move in steps, no fade; the dropped die has a red line through it; the callout matches. In Modern Light the Slash number is dark grey and easy to read.

### n932-rx-audit · v0.0.932 · The Reactions report after the audit
Do: Fight with **Aveline (level 1)**, **Durgan** and an **Ogre Chieftain**. The ogre attacks Aveline: pass on Durgan's Shield Wall. Attack again, use Shield of Faith on the damage, then click Undo on the damage card and Apply it again. Walk an **Orc Warrior** out of Aveline's reach, use Opportunity Attack and open the report's line.
Expect: The first attack's card has no Reactions line. After Undo, the report under the damage card says "undone"; the second Apply adds its own. The opened movement line shows only its steps, with no name, time or trash bar.

### n930-rx-report · v0.0.930 · The Reactions report under the card
Do: Fight with **Aveline (level 1)**, **Durgan** and an **Ogre Chieftain**. Judge the ogre with Durgan, have the ogre hit Aveline, click Damage and Apply, and use Durgan's Shield of Faith. Open the purple line under the damage card and click the step's name. Then walk an **Orc Warrior** out of Aveline's reach, use Opportunity Attack, and click Move back on the report's line. Do one of these from a player's client.
Expect: No separate resolved Reactions card. Under the damage card: "1 Reaction" and what Aveline takes. Open: the ogre's attack, Durgan's Shield of Faith with what it took off, the result; the name opens the Action. The movement's report is a line of its own; the orc goes back, the line stays closed and Move back disappears. The player sees the same reports, and Move back only for their own creature.

### n930-rx-held · v0.0.930 · A Reaction before the attack's roll
Do: In the same fight, have the **Ogre Chieftain** use an attack on **Aveline (level 1)** that Durgan can answer with Shield Wall before its roll. Use it, then let the roll finish.
Expect: While the roll waits, the report is a line of its own. When the ogre's attack card comes out, the report moves under it and the line goes.

### n930-classic-last · v0.0.930 · Classic on the last windows
Do: With Look on Classic, in Dark and then Light, open: a new character, Initiative with an **Orc Warrior** and **Aveline (level 1)**, World Clock (open Set the date), Encounter Log, Encounter Builder with a few Orc Warriors, Create Button and Area height.
Expect: Leather and bronze like the sheets, raised buttons, everything readable. The Encounter Builder's band label changes color with the difficulty (in Modern too). The date fields stay inside the World Clock.

### n929-audit-faults · v0.0.929 · The audit's five faults
Do: In Light with Look on Classic, open Smite's item sheet, then the sheet of **Aveline (level 1)** (Actions tab). Start a fight with an **Orc Warrior**, use Smite through the roll window, then open the Turn dock and end the turn. Then set Look to Modern and look at Aveline's Actions tab again.
Expect: Smite's sheet has a leather title bar. Each automation diamond on Aveline's sheet has a dark outline, the silver ones too, in both looks. In the roll window the "2 AP" and "3 AP" buttons sit inside the dark name band, and the "-" beside Boon is joined to its button. In the dock and the end-of-turn card, the AP just spent is an empty socket with a blue rim.

### n928-faint-labels · v0.0.928 · Faint labels in Modern
Do: With Look on Modern, open the sheet of **Aveline (level 1)** and select Aveline's token in a fight against an **Orc Warrior**. In Light, look at the HUD's Surge badge and Vigor and Resolve bars, hover an Action's line, and move the sheet's title bar over a bright part of the map. Repeat in Dark.
Expect: Surge, the words on both bars, the Distance and [V/R] on the hovered line, the sheet's Level line and the window's title are easy to read. The title bar is still see-through. Nothing moved.

### n927-classic-rest · v0.0.927 · Classic on every window, one AP mark, the Token HUD's icons
Do: In 2d12 Settings set Look to Classic. Start a fight with **Aveline (level 1)** and an **Orc Warrior**. Spend 1 AP as Aveline (Smite the Orc through the roll and damage windows), then end the turn. Give Aveline Slowed. Right-click the Orc's token and open its status list. Open Smite's and Longsword's item sheets and the 2d12 Tools drawer. Repeat in Light, then with Look on Modern.
Expect: Aveline's AP are the same mark on the sheet, the HUD, the party strip, the combat strip, the Turn dock and the end-of-turn card: blue when there, empty when spent, a red bar when Slowed took it (not in the Turn dock). A cost chip ("1 AP") is bronze in chat and windows. The status list shows the painted condition icons, readable in Light. In Classic each window has a bronze edge and a leather title bar, with nothing cut or moved.

### n926-look-classic · v0.0.926 · The Classic look
Do: In 2d12 Settings (Look, cards and text) set Look to Classic, with **Aveline (level 1)**'s sheet, an **Orc Warrior**'s sheet and the HUD open. In Dark, then in Light: open each tab, start a fight, select Aveline, use Smite on the Orc and apply the damage. Move and resize a sheet. Set Look back to Modern.
Expect: The look changes at once, no reload. Both sheets have a bronze edge all around (outside the window, not cut), a leather title bar and name plate, painted icons on every tab, stat and Attribute. The HUD has the same buttons in the same places, with nothing cut; a spent AP is an empty socket. The chat card has a bronze rim. Modern is as before, with flat damage icons.

### n924-damage-icons · v0.0.924 · The damage icons
Do: In Dark, then in Light, open **Aveline (level 1)** and her Smite's card, roll it on a target and apply the damage. Give **Kaela (level 1)** a Resistance (look at the window's 12 types, then at her sheet). Open an **Ogre Chieftain**'s Builder tab.
Expect: Every damage type, the heart and the brain are drawn icons (flat in Modern, painted in Classic since v0.0.926), sharp and whole, about 18 px, level with the words. No line of a card, button or chip is broken, cut or much taller. The hammer and the horns can be made out on dark. On Smite's result card, the "·" between the Vigor and the Resolve damage is level with the words (v0.0.925).

### n911-color-light · v0.0.942 · Color on the headings, in light mode
Do: In Light, open **Sylwen (level 1)** and an **Ogre Chieftain** in the Modern look, then in Dark.
Expect: The color of the sheet's header runs down to the line under it, with no strip of page between them.
Rev: 1

### n846-light · v0.0.946 · Light and dark, every way to choose them
Do: With Foundry on Dark (Configure Settings, Core: Applications and Interface), open **Aveline (level 1)**, **Durgan (level 1)** and an **Orc Warrior**. (1) In Durgan's Configure Sheet, set his own theme to Light and save. (2) In Aveline's, set the default theme for every character to Light and save. (3) Set that default back to blank. (4) With the sheets, the Token HUD and a chat card in view, switch both Foundry schemes to Light, then to Dark.
Expect: All open dark. (1) Durgan's open sheet turns light at once. (2) Aveline's turns light too; the orc stays dark. (3) Aveline's is dark again, Durgan's still light. (4) Everything follows without reopening, except Durgan's. In each case all the text reads well: no light text on a light sheet, no dark chips on it. If one is wrong, run `game.twod12.themeInfo()` and paste all it prints.
Rev: 5

## 3. Terrain, Ruler & Walls

### n933-ah-eyes · v0.0.933 · The Area height window sees what your token sees
Do: From a player's client, select **Kaela (level 1)** by a wall, with an **Orc Warrior** in the open and a **Goblin Sneak** behind the wall. Open Area height (2d12 Tools). Then walk Kaela past the wall's end, and open a door in it.
Expect: The orc is on both maps; the squares behind the wall are dark and nothing says a goblin is there. Moving Kaela or opening the door changes the window at once, and the goblin appears when she can see it. If she only hears it, it is a "?" named "Heard".

### n933-ah-hit · v0.0.933 · Who is hit, on the map and from the side
Do: Set an **Orc Warrior**'s elevation to 3 squares and leave an **Ogre Chieftain** on the ground. With **Kaela (level 1)** selected, drag the area in the top map, press E and Q, drag it in the side view, click the orc in the list, then Center. Try Emanation on the orc and a Line.
Expect: The list and the marks change while you drag. Clicking the orc moves the side view's cut to its row. An Emanation takes the orc's height; a Line starts at Kaela. Placing Blood Bloom at the same spot and height targets the same creatures. No target or area appears on the map from the window.

### n933-ah-wall · v0.0.933 · Behind a wall
Do: With **Kaela (level 1)** selected, drag the area behind a wall. Then put it on her side, by the end of a short wall that an **Orc Warrior** stands behind but that Kaela can see around.
Expect: Behind the wall: red, "No Line of Effect to the Point of Origin.", nobody listed. In the second case the orc is "Blocked".

### n933-ah-gm · v0.0.933 · The GM's window and its Snapshot
Do: As GM, with no token selected, open Area height near a **Goblin Sneak** hidden from the players and an **Orc Warrior** they see. Press Snapshot.
Expect: The window says "Seen by the GM: everyone." and shows both. The chat picture shows the orc and not the goblin, and its Hit line doesn't name the goblin.

### n931-area-height · v0.0.931 · Raising an area while placing it
Do: In combat, set an **Orc Warrior**'s elevation to 3 squares, with a **Goblin Sneak** on the ground 2 squares from it. With **Kaela (level 1)** use Blood Bloom, aim between them, press E three times, then Q, then the bar's two buttons. Place it.
Expect: The filled squares shrink as it goes up, inside a dashed edge. The side view sits over the bar and changes at once: who is Hit, Above or Below, and the Distance. The attack targets exactly those marked Hit. Q and E do nothing else in Foundry meanwhile.

### n931-area-wall · v0.0.931 · Line of Effect to the Point of Origin
Do: With **Kaela (level 1)** next to a wall, aim Blood Bloom behind the wall and click; then at a corner on her side. Repeat with her Leaning at the wall's end.
Expect: Behind the wall: red, "No Line of Effect to the Point of Origin.", and a click places nothing. On her side it places. While Leaning she can also place where her Leaning corner reaches.

### n931-area-unseen · v0.0.931 · No hint of an unseen creature
Do: From a player's client with **Kaela (level 1)**, place Blood Bloom on squares holding a **Goblin Sneak** the player can't see and an **Orc Warrior** they can.
Expect: The bar and the side view count only the orc, and the mouse doesn't snap to the goblin. Once placed, both are affected.

### n931-area-air · v0.0.931 · A lasting area in the air, and one around a flyer
Do: With **Kaela (level 1)** place Burning Ground 1 square up, then again 2 squares up. Then set **Ragde (level 1)**'s elevation to 3 squares and use Heat Haze with a **Goblin Sneak** on the ground beside him.
Expect: At 1 up the fire covers its 4 squares; at 2 up a notice says nothing stays on the map. Heat Haze's bar opens the side view, with the goblin Below and not a target.

### n885-ruler-dt · v0.0.885 · Difficult Terrain costs 1 more, once, on the ruler
Do: Have **Ragde (level 1)** cast Fault Line (2 AP) on an empty Line next to the map's planks (Difficult Terrain regions). Drag the **Wolf** diagonally through two squares of the Line (the second diagonal inside it), then across a square where a plank region and the Line overlap.
Expect: The second diagonal into the Line costs 3 (not 4); the overlap square costs 2 (not 4). The ruler's total matches the squares the move uses.

### n841-ruler-counts · v0.0.841 · The ruler still counts Difficult Terrain (its cost is on the movement actions only)
Do: After a reload (F5), on the turn of **Aveline (level 1)**, drag her 3 squares so that the second is the square of **Sylwen (level 1)**, and read the ruler before dropping. Then type `game.twod12.rulerInfo()` in the console (F12) and read the notification.
Expect: The ruler reads 4 (Sylwen's square counts 1 more) and the bar takes 4 squares. The notification ends in "the ruler counts it" and names each action with "assigned" or "defined": note which word in the report. No error in the console.

### n833-one-cost · v0.0.833 · The ruler, the area and the counter agree
Do: On a map with a Difficult Terrain region (the ford), in a combat: on the turn of **Aveline (level 1)**, show her Advance's area, then drag her 4 squares through 2 squares of the ford and read the ruler before dropping. Use her Evade and drag her through the square of **Sylwen (level 1)**. Then drag the **Ogre Chieftain** (a Large token) 3 squares through the ford on its turn.
Expect: Each time the ruler's number, the edge of the area and the squares the bar takes are the same: the ford costs 1 more a square (once, for the Ogre Chieftain too), Sylwen's square costs the Evade nothing, and the Evade can't enter the ford. No error in the console.

### n832-drag-queue · v0.0.832 · Several pieces of one movement are each paid once
Do: In a combat, on the turn of **Aveline (level 1)**: hold Ctrl and click 3 waypoints, then drop her at the end of a path about 5 squares long; drag her 2 squares, drop, and drag 2 more at once, as fast as you can; then use her Evade and drag her 1 square twice, quickly.
Expect: The movement bar counts every square once: the waypoint path costs its length, the two quick drags cost 4 squares in all, and the Evade ends after its squares (a third quick square is refused or starts an Advance, never free). No error in the console.

### n831-cuir-terrain · v0.0.831 · Cuir Bouilli's Evade pays for Difficult Terrain after its first square
Do: Press Stage (since v0.0.900 it also makes the Difficult Terrain), or give **Sylwen (level 1)** the Cuir Bouilli (worn, in place of her Buff Coat) next to an area of Difficult Terrain at least 2 squares deep. In combat, on her turn, use her Evade's 2 AP Version from the HUD (half her Speed: 3 squares) and drag her 2 squares into it, one at a time. On her next turn, do it again, but move her 1 square along its edge first.
Expect: The first square of Difficult Terrain costs 1 of the Evade's squares and the second costs 2 (the ruler and the Evade's bar agree). The second time, 1 square is left after the first square of Difficult Terrain, so the next drag into it is refused ("Evade has 1 square left").
Rev: 2

### armor-cuir-bouilli · v0.0.880 · Cuir Bouilli: an Evade into Difficult Terrain, in combat
Do: Press Stage (since v0.0.900 it also makes the Difficult Terrain), or give **Sylwen (level 1)** the Cuir Bouilli (worn, in place of her Buff Coat); in a combat, on her turn, next to Difficult Terrain, use Evade from the HUD and enter it; then Advance through it.
Expect: The Evade's area shows the Difficult Terrain square at no extra and she can end there; the Advance pays as usual; without the armor the Evade can't enter it. If it fails, paste `game.combat.combatant.getFlag("twod12","ignoreTerrain")` after clicking Evade.
Rev: 3

### log-map · v0.0.773 · The Encounter Log's JSON carries the fight's map
Do: On a square-grid scene with a wall through a few squares, a solid Tile and a Difficult Terrain region, start a combat with **Kaela (level 1)** and the **Goblin Sneak**; move each once and end the combat. Open the Encounter Log, pick that fight in its list, open the Export tab, click JSON (beside Analysis Bundle and Classic Short), then Copy. Do the same during a live combat.
Expect: Near the end of the JSON, a "map" with "grid": text rows the size of the scene plus a border of "#", "#" on the squares the wall passes through and under the Tile, "~" on the Difficult Terrain, "." elsewhere; "walls" lists the walls. A wall drawn exactly on a grid line shows in "walls" but no "#" (that is expected). On a gridless scene there is no "map" and nothing breaks. No console error when the fight ends.
Rev: 3

## 4. Party 1 vs Ash Cult

### n937-dock-place · v0.0.937 · The turn strip above the chat's input, on every tab
Do: Start a fight with **Ragde (level 1)** against an **Ash Templar**, on his turn. With the sidebar on the Chat tab, look at the turn strip ("Ragde's Turn"). Switch the sidebar to the Actors tab, then collapse the sidebar, then open it on Chat again. Then pop the chat out (its popout button) and close the popout.
Expect: On every tab and with the sidebar collapsed, the strip sits right above the chat's input, as wide as it, wherever Foundry draws the input (in the sidebar, or floating beside the sidebar's tabs), never in mid-air above the HUD. A new chat card still shows above the strip, not under it. With the chat popped out, the strip floats at the right above the HUD, and comes back above the input when the popout closes. If it is anywhere else: `await game.twod12.dockInfo()` in the console (F12) and send its line with a screenshot.

### n898-hex · v0.0.942 · Lay a Hex at 1 AP, the hex seal, the HT tooltip
Do: In a combat, have **Tirza (level 1)** use Lay a Hex, then Crooked Step on an **Ash Acolyte** until it fails its Save; read Crooked Step's Tier 3. Then have an **Ash Acolyte** go Down (Kindling) and hover its burning square.
Expect: Lay a Hex costs 1 AP. Tirza's own token shows no seal. While Crooked Step's curse lasts, the Acolyte's token shows a violet seal with Tirza's picture, like Judge's mark; it goes when the curse ends. Tier 3 reads "Its next [Move] Action costs 1 extra square to start (EoT)." The tooltip over the burning square says "Hazardous Terrain [HT: Entering]".
Rev: 1

### n944-hud-thrown · v0.0.944 · The Weapon line's name beside a Thrown weapon's Range
Do: Select **Kaela (level 1)** (her Dirk in hand). In the Token HUD's Actions tab, look at the Weapon group's Basic Attack line; hover it. Open her sheet's Actions tab and look at the Basic Attack row's Distance.
Expect: The HUD line reads "Basic Attack" then "[V] 1 sq. · thrown 4 / 8 / 12"; its stamps show on the hover and nothing moves. The sheet's row still reads "Weapon (1 sq., thrown 4 / 8 / 12 sq.)".

### n944-hud-two-weapons · v0.0.944 · Two weapons in hand: each Range once, the main hand first
Do: Give **Sylwen (level 1)** her Dirk in the off hand with the Recurve Bow in the main hand (the Gear tab's 1H buttons). Look at the HUD's Basic Attack line. Regrip to swap the hands and look again. Then give **Tobin (level 1)** a second Dirk from the compendium, both in hand.
Expect: Sylwen's line reads "6 / 12 / 18 sq." first, then "1 sq. · thrown 4 / 8 / 12", cut with an ellipsis if the column is narrow, her name whole; after the Regrip the Dirk's part comes first. Tobin's line reads "1 sq. · thrown 4 / 8 / 12" once.

### n866-hud · v0.0.942 · The hit slash, the Mode card and the HUD's hover
Do: Reload Foundry (F5). As the very first click on an Action, have **Ragde (level 1)** use Elemental Blast from the Token HUD on an **Ash Acolyte**.
Expect: The Mode card opens beside the click, not at the top right, on that first click too.
Rev: 1

### n877-battering-charge · v0.0.936 · Through the Press: 2 squares, through Difficult Terrain, its Tier lines
Do: When **Thaugrim (level 1)** Charges an enemy 2 squares away, then one behind an ally (his space on the line), then uses the Basic Attack from the Charge card on a Bloodied enemy; once, Basic Attack from the HUD.
Expect: The picker accepts 2 squares and the line through the ally (1 extra square). The Charge's Basic Attack card shows "On Tier 2 or 3, the target is Pushed 1" and, on the Bloodied target, "On Tier 3, the target is Prone", with buttons; the HUD's Basic Attack shows neither. His Charge moves no farther than his Speed (no +2).
Rev: 1

### n873-brutish-grip · v0.0.873 · Brutish Grip: Shove and Trip with both hands full, rolled with Signature
Do: Give **Thaugrim (level 1)** Brutish Grip in his class window, a weapon in each hand (or one in both), and use Shove, then Trip, on an adjacent enemy.
Expect: No Release question. Shove's dialog has "Roll · Body" and "Roll · Signature vs. Body"; Trip's also has "Signature vs. Instinct". A Signature roll uses his Signature Modifier against the Defense on the button, and adds nothing to the damage.

### n883-lay-a-hex · v0.0.883 · Lay a Hex makes the next spell a hex for Hold the Hex
Do: When **Tirza (level 1)** faces an **Ash Acolyte**, use Lay a Hex, then Crooked Step on the Acolyte (it fails its Save); next turn, use Hold the Hex on it and press Extend. Another turn, Crooked Step it without Lay a Hex, then try Hold the Hex.
Expect: After Lay a Hex, Crooked Step's card shows [Witch] and the line "Lay a Hex: it has the [Witch] trait."; the Lay a Hex Effect is gone once the spell is rolled. Hold the Hex adds 1 round to Crooked Step's curse. Without Lay a Hex, Hold the Hex says the Acolyte has no condition or effect from your [Witch] Actions.

### n867-hold-the-hex · v0.0.936 · Hold the Hex extends everything one Witch Action gave
Do: When **Tirza (level 1)** has Riled the **Ash Acolyte** with Hexing Stare, use Lay a Hex, then Frays of Sleep on it (a Tier 1: Exhausted 1 and less damage). Use Hold the Hex on it, press Extend and pick Frays of Sleep. Next round, use Hold the Hex on it again and press Extend; later, move Tirza behind a wall (no Line of Effect to it).
Expect: The window asks "Which Action?" and lists Hexing Stare and Frays of Sleep with what each gave. Both of Frays of Sleep's effects show one more round, Riled doesn't, and the card names both. The second time only Hexing Stare's Riled can be extended, if it is still there; with nothing left, a warning says everything was already extended once. When she loses Line of Effect, a line for each says the extension ends.
Rev: 2

### n876-crooked-step · v0.0.943 · Crooked Step's curse asks a price on the first Move
Do: **Tirza (level 1)** lands Crooked Step on an **Ash Acolyte** at Tier 3 during its turn (or put "Crooked Step (Stumble)" on it). It uses Advance by dragging and moves all its squares, then drags a second Advance. In another fight, the same curse, and one single drag of 9 squares as its first move (its Speed is 5). In a third fight, at Tier 1: on its turn use Advance from its HUD and pick "Pay 1 AP", then Advance again.
Expect: Tier 3: the first Advance is 1 square shorter. The outline and the ruler of the second one have its full Speed. The 9 squares cost 2 AP (4 squares, then 5), not 3. The icon stays until that second Advance starts or the turn ends. Tier 1: the bottom bar asks on the first Advance only; the second one asks nothing.
Rev: 2

### n879-borrowed-pace · v0.0.942 · Borrowed Pace: the Speed cap, the copied Prone, the +1 Speed
Do: In a started combat, have **Tirza (level 1)** cast Borrowed Pace on a **Wolf** (Speed 7) until it rolls Tier 1. Then make Tirza Prone (Token HUD), then Hindered for 1 round. Next, make Tirza Bloodied; once more, cast it on an **Orc Warrior** (Speed 5).
Expect: At Tier 1 the Wolf gains only Borrowed Pace (Bound), no Hindered. Tirza has Borrowed Pace (Pace) and 1 more Speed; the Wolf's Speed equals Tirza's new Speed. When Tirza becomes Prone the Wolf becomes Prone; her Hindered gives the Wolf Hindered for 1 round, and the Wolf's Speed follows hers. When Tirza becomes Bloodied, both Effects end. On the Orc (if it isn't faster than her), Tirza gets no +1. On Tier 2 there is no copy; on Tier 3, nothing.
Rev: 1

### n863-mind-needle-exposed · v0.0.942 · Mind Needle's Strained line lowers the target's Cover
Do: Press Stage, or drop **Mind Needle** on **Tirza (level 1)**. Make a **Goblin Sneak** behind Medium Cover Strained (Stage does it), get Tier 3 on it with Tirza's Mind Needle and press the Strained line's "reduced by 1 level" button; then roll **Ragde (level 1)**'s Elemental Blast at it, and Tirza's Mind Needle again.
Expect: The goblin gains Mind Needle (Exposed) until the end of the turn. Ragde's roll shows Low Cover (one level lower, naming Mind Needle (Exposed)); Tirza's own roll still sees Medium Cover.
Rev: 1

### n863-feed-on-misery · v0.0.942 · Feed on Misery adds 1d4! once a round
Do: Press Stage, or drop **Mind Needle** on **Tirza (level 1)**. With her, hit a Riled **Goblin Sneak** with Mind Needle, press Damage and tick Feed on Misery under Extras; hit it again the same round and look at Extras; then hit a goblin whose only condition is Empowered, and one under Crooked Step's curse.
Expect: Feed on Misery is a line under Extras, not ticked at first; ticked, it adds 1d4! [R] Psychic. On the second hit the line warns that it was used this round. The Empowered goblin's window has no such line; the cursed one's has it (a new round).
Rev: 3

### n864-frays-less-damage · v0.0.942 · Frays of Sleep weakens every Strike, and Exhausted works on an NPC
Do: With **Tirza (level 1)**, cast Frays of Sleep on an **Orc Warrior** until it gets Tier 1 on its Mind Save. Open its sheet and click Speed; do the same on its Token HUD.
Expect: Both breakdowns list "Exhausted −1" under the Base, and the total is the Speed shown.
Rev: 1

### n938-climbing · v0.0.938 · Climbing makes Actions Doomed
Do: In a combat, choose Climb as the movement of **Sylwen (level 1)**'s token (Token HUD), and open Basic Attack's roll window on an **Orc Warrior**, then the Climb Action's. Drop the **Climb** Feature on her and open Basic Attack's again. Set her movement back to Walk.
Expect: Basic Attack shows "Climbing (Doomed)", on; the Climb Action doesn't. With the Climb Feature, or walking, Basic Attack has no such chip.

### n938-shield-item · v0.0.938 · Raise Shield is an Item bonus
Do: Have **Durgan (level 1)** use Raise Shield, then hover or open his Armor Defense on the sheet and open the Raised Shield Effect.
Expect: Armor Defense is higher by his shield's value; the Effect reads "+1 bonus to Armor Defense (Item)".

### n938-fading-twice · v0.0.938 · A Fading condition that comes twice
Do: In a combat, on the turn of **Kaela (level 1)**, put Vulnerable 2 (Fading) on an **Orc Warrior**, then Vulnerable 1 for 3 rounds. End turns for three rounds.
Expect: The orc has both. Vulnerable 2 counts: rolls against it have 2 Boons, never 3. After a round both are at 1 and it gives 1 Boon; the Fading one ends first and the other stays until its third round ends.

### n938-dying-both-pools · v0.0.938 · Dying, and a hit on both pools
Do: Make **Thaugrim (level 1)** Dying and keep fighting. Deal him 4 Vigor and 2 Resolve damage in one hit, then 2 and 4, then 3 and 3.
Expect: One Check each time: Body, then Mind, then a window asks which one. If he had Resolve damage before the first hit, it doesn't count.

### n938-zero-ap · v0.0.938 · A turn that starts with 0 AP
Do: In a combat, set the AP of a **Grave Wisp** to 0 and start its turn. On that turn, make it Down with damage. Then start the turn of **Sylwen (level 1)** with 0 AP and give her a chance to react.
Expect: Dying Flare still goes off. Sylwen can use no Action; her Reactions are refused with "its turn started with 0 AP".

### n938-stoke-resolves · v0.0.938 · Stoke's stacks go when the spell resolves
Do: In a combat, with **Kaela (level 1)** at 2 Fireblood stacks, use Stoke, then Fire Bolt on an **Orc Warrior**, and watch her token's Effects while the roll plays.
Expect: Stoked goes when Fire Bolt is used; Fireblood 2 goes when its card is out. The damage has 2d8! more and Kaela gains no stack.

### n937-overcast-cap · v0.0.937 · The Overcast's limit, and Carry twice
Do: Give **Kaela (level 1)** Fire 2 and Evocation 3 (Choices, as the GM) and 5 Surge. In combat with an **Orc Warrior**, open Fire Bolt's roll window and its Overcast at Escalation 1, 2 and 3. At Escalation 3 choose Carry, then the row "Carry again", and roll.
Expect: At Escalation 1 every stretch is off ("At most 0 Surge on stretches now"); at 2 one can be bought; at 3 two. With Carry twice the Distance shows +4 squares, the roll spends 2 Surge and the card reads "Carry ×2 (+4 sq)".

### n937-surge-outside · v0.0.940 · Surge when a fight starts
Do: With no combat, set the party's Momentum to 1. Start a combat with **Tirza (level 1)** and an **Orc Warrior**, look at her Surge on the HUD, and end it as overcome.
Expect: In the combat her Surge starts at 2 (1, and 1 from Momentum).
Rev: 2

### n937-npc-surge · v0.0.937 · An NPC that casts spells has Surge
Do: Drop **Fire Bolt** (Actions compendium) on an **Ash Priest**, start a combat with it and **Kaela (level 1)**, select the Ash Priest and play two rounds.
Expect: Its HUD shows Surge 1 in round 1 and 2 in round 2. An **Orc Warrior** shows none.

### n937-magic-mastery · v0.0.937 · Mastery with a Path or a School
Do: Open the Mastery tab of **Kaela (level 1)** and set Path: Fire to 9. In a combat with an **Orc Warrior**, cast Fire Bolt and use Basic Attack, then end it as overcome (a normal encounter) and choose Path: Fire.
Expect: The tab lists Path: Fire and School: Evocation with the rank each step gives. The window offers the weapon, Path: Fire and School: Evocation. The chat says that Kaela gains 1 Path: Fire Mastery (10): "Fire rank 2! Choose a new spell whose ranks you meet." Her Spells tab reads Fire 2.

### n937-woven · v0.0.937 · One [Woven] spell at a time
Do: In a combat, cast Borrowed Pace with **Tirza (level 1)** on an **Orc Warrior** until Tier 1 or 2, then in a later turn on a **Wolf**.
Expect: After the second cast lands, the orc's Borrowed Pace is gone and the wolf has it. Tirza's own Borrowed Pace (Pace), when the spell gives it, stays with the newest cast only.

### n946-gates · v0.0.946 · A Gate's Actions show with their Gate
Do: Import a new **Ragde (level 1)**. Look at his sheet's Actions tab and his Token HUD's Actions and Reactions. Use Channel Elements for the Earth Gate and look again, then switch to the Fire Gate, then delete the Gate's Effect. With the Earth Gate active, let an **Orc Warrior** hit him with a Strike.
Expect: With no Gate: Channel Elements is there; Elemental Blast (Earth) and (Fire), Living Stone and Heat Haze are not, though the Build tab lists them. The Earth Gate shows Elemental Blast (Earth) and Living Stone; the Fire Gate shows the other two instead. The sheet and the HUD change by themselves. The orc's Strike still offers Living Stone.

### n946-spells · v0.0.946 · Spells on their own tab, on the sheet and the HUD
Do: Open **Kaela (level 1)**'s sheet and select her token; look at the Actions and Spells tabs of both. On the HUD's Spells tab, drag a spell onto another, cast one, right-click one, then right-click the tab's name. Do the same look with **Durgan (level 1)** and an **Ash Priest**. Look at it in Modern and in Classic.
Expect: Kaela's spells are only on the Spells tabs, under their Frequency; the sheet's Path and School filter still works. The HUD's drag changes the order and the right-click on the tab restores it. A spell used up is dim, with its reason. Durgan's HUD has no Spells tab; the Ash Priest's spells are with its Attacks. The HUD's five tabs fit on one line.

### n946-class · v0.0.946 · The Class sheet's rules
Do: Open the **Kineticist** class item (the class of **Ragde (level 1)**) in View mode, in Modern and in Classic, dark and light.
Expect: Under Class rules, Complexity shows four gold stars and a faint fifth. The text is as wide as the tables; Gates and Channeling are plain headings with no grey bar; Dual Gate and Single Gate are two bullets. The By Stage table's heading has no purple band.

### n936-gate-spells · v0.0.936 · Only the active Gate's spells
Do: Import a new **Ragde (level 1)**. In combat with an **Orc Warrior** and no Gate active, try Fault Line and Heat Shimmer. Activate the Earth Gate with Channel Elements and use Fault Line, then try Heat Shimmer; switch to the Fire Gate and use Heat Shimmer.
Expect: With no Gate both are refused: "Gate Spells: they can't use Earth spells" (or Fire spells). With the Earth Gate, Fault Line works and Heat Shimmer is refused. After the switch, Heat Shimmer works and Fault Line's Difficult Terrain stays on the map.

### n939-instinct · v0.0.939 · The Weaponmaster rolls against the Instinct DC
Do: Import a new **Thaugrim (level 1)**. Target an **Orc Warrior** that isn't Bloodied and open Basic Attack; close it, make the orc Bloodied and open it again. Press "Roll · vs. Instinct DC". Then change the card's target to a **Goblin Sneak** that isn't Bloodied.
Expect: The first window has one Roll. The second has Roll and "Roll · vs. Instinct DC"; the second button rolls at once, and the card's title and DC are the Instinct DC. On the goblin, the Tier is checked against its Armor Defense.
Rev: 1

### n939-mastery · v0.0.939 · Choosing the weapons you start with
Do: Drop **Jack of Trades** (Features) on **Aveline (level 1)**, open her Mastery tab and follow its link. Then drop **Dirty Fighting** on her and do the same.
Expect: Jack of Trades asks twice, any weapon or shield, never the same one; both have 5 Mastery. Dirty Fighting lists only Light Melee weapons and the Buckler. Fists are in neither list.
Rev: 1

### n939-steady-draw · v0.0.939 · Steady Draw only with a bow
Do: With a new **Sylwen (level 1)**, use Basic Attack on a Strained **Orc Warrior** with the Recurve Bow, then with a Dirk.
Expect: With the bow, the window names Steady Draw and the damage window offers 2dE on a Tier 2 or 3. With the Dirk, neither shows.
Rev: 1

### n939-sustained · v0.0.939 · Holding a [Sustained] spell
Do: On **Tirza (level 1)**, add the trait Sustained to Mind Needle, and to its Tiers a condition that lasts 1 round. In combat, cast it on an **Orc Warrior**. On her next turn, open the HUD's Situational tab and press "Hold · 1 AP". On the turn after, end the turn without paying, and choose in the bar that asks.
Expect: The tab lists the spell with Hold and End it (Hold is off on the turn she cast it). Paying takes 1 AP and the condition stays. Ending the turn unpaid regains her AP, then asks: Hold it takes 1 AP and keeps the condition, Let it end removes it. If a player owns Tirza, the question shows on that player's screen.
Rev: 1

### n939-single-gate · v0.0.939 · Single Gate's Overcast rank and second use
Do: Create a **Kineticist** with Single Gate and Fire. In combat with the Fire Gate active, use Heat Haze's 1 AP Version twice. Then, as the GM, set Fire to rank 2 and open Heat Shimmer's roll window at Escalation 4.
Expect: Heat Haze can be used a second time in the encounter, not a third. The window lets you buy one stretch more with Fire than rank 2 alone gives.
Rev: 1

### n936-weaponmaster · v0.0.936 · Follow-Through and the Weaponmaster's lines
Do: Import a new **Thaugrim (level 1)**. In combat, Trip an **Orc Warrior**; on a Tier 2 or 3, press "1 Boon" on the card's Follow-Through line, then use Basic Attack on the orc. Do it again, but hit a **Goblin Sneak** instead.
Expect: The button puts Follow-Through (Boon) on Thaugrim. The attack on the orc has 1 Boon, and 1d4! more on a Tier 2 or 3; then the Effect is gone. On the goblin there is no Boon and the Effect ends too. The Bloodied orc is test n939-instinct.
Rev: 2

### n936-fundamentals · v0.0.936 · Press the Advantage and Second Wind
Do: Drop **Press the Advantage** and **Second Wind** (Features compendium) on **Thaugrim (level 1)**. Hit an **Orc Warrior** with Basic Attack until a Tier 2 and a Tier 3, pressing the Push of that Tier; then use Steel Yourself for 1 AP and press 3 Guard.
Expect: The Basic Attack's card offers Push 1 and Push 2; after the Push, Thaugrim is offered to follow in a straight line, no farther than the orc went. Steel Yourself's card has the line Second Wind with 3 Guard and 4 Guard; the first gives him 3 Guard.

### n885-ragde-notes · v0.0.942 · Channel Elements at the start, the Gate lock, the Stone Slab, the burning square
Do: **Ragde (level 1)**, Earth Gate active, uses Elemental Blast (Earth) on an **Ash Templar** that is already Bloodied: once with a Tier 2, once with a Tier 3.
Expect: Tier 3: Pushed 1. Tier 2: the card doesn't show the Bloodied line.
Rev: 2

### n864-squares · v0.0.864 · Difficult and burning squares under a creature
Do: Drop **Stonebind Grit** on **Ragde (level 1)**. With Ragde and the Earth Gate active: cast it on an **Orc Warrior** and press its Effect's button; use Living Stone when a Strike would hit him and press its button; with the Fire Gate, get a Critical with Elemental Blast and press the button on its Critical row. End the combat.
Expect: The orc's square becomes Difficult Terrain (2 rounds); Ragde's own square becomes Difficult Terrain; one square of the orc (the nearest to Ragde) becomes [HT: Turn] 2 Fi for 1 round. No window asks first, and the targets stay. Ending the combat removes all three.

### n872-heat-haze-frequency · v0.0.872 · Heat Haze's toggle keeps the Encounter use
Do: In a started combat, have **Ragde (level 1)** use Heat Haze's 0 AP from the sheet (the roll dialog), then its 1 AP blast; in another encounter, the 1 AP first, then the 0 AP.
Expect: The dialog shows no Area for the 0 AP. After the 0 AP, the 1 AP has no "Used this encounter" warning; after the 1 AP, the 0 AP has none either, and the 1 AP does.

### n871-heat-haze-toggle · v0.0.871 · Heat Haze's 0 AP switches the smoke off
Do: With Heat Haze (Smoke) on **Ragde (level 1)**, use Heat Haze's 0 AP again from the Token HUD, once on his turn and once on another creature's turn.
Expect: The smoke Effect is removed both times, with no AP spent and no "not your turn" question. Used once more, it comes back.

### n869-heat-haze-cover · v0.0.870 · Heat Haze's smoke gives Medium cover
Do: In a started combat, give **Ragde (level 1)** his Fire Gate (Channel Elements), then use Heat Haze's 0 AP Version (from the roll dialog, and once from the Token HUD). Put Ragde between the **Orc Warrior** and an ally, and have the Orc Strike the ally.
Expect: No Area to place and no Area button in the dialog; Heat Haze (Smoke) is on Ragde. The Orc's roll dialog shows Medium cover (2 Field Banes) from Ragde, not Low. Without the Fire Gate, or with the Effect removed, it is Low again. The 1 AP Version still places its 2 Emanation.
Rev: 2

### you-too-zone · v0.0.789 · Heat Haze's zone follows "You too"
Do: When **Ragde (level 1)** uses Heat Haze (1 AP) with "You too" on, then later with it off, and each time ends his next turn inside the area beside an enemy; hover the area each time.
Expect: On: Ragde makes the Save too, and at the end of his turn inside he takes 1d4! Fire like the enemy; the card over the area says "Everyone". Off: no Save for Ragde and no Fire at the end of his turn; the enemy still takes it; the card says "Everyone but you".

### merge-ot-zone · v0.0.786 · Heat Shimmer places an [OT: Obscured] Zone that Sight reads
Do: With **Ragde (level 1)**, use Heat Shimmer on a square between him and a **Goblin Sneak** in bright light; hover the placed area, then target the goblin with Ragde.
Expect: A 2 Burst Zone for 1 round whose card says "Everyone: [OT: Obscured]"; Ragde perceives the goblin as Obscured (the reason names Heat Shimmer [OT]); a line that only touches the area's corner is still Clear.

### heat-shimmer-damage · v0.0.788 · Heat Shimmer burns a creature that acts without moving
Do: When **Ragde (level 1)** places Heat Shimmer over a **Goblin Sneak**: on the goblin's turn it makes a Basic Attack, then Advances out of the area.
Expect: The goblin has Shimmering Heat while inside; after the Basic Attack's card, a [V] 2 Fi damage card targets it (from Ragde); the Advance posts none, and the Effect goes when it leaves.

### ash-acolyte · v0.0.881 · Ash Acolyte and Wolf
Do: When an **Ash Acolyte** or a **Wolf** acts, when an Acolyte loses a tick, and when one is Pushed into the ravine of The Sunken Road.
Expect: The Acolyte has 3 ticks and acts in squads of 2; a lost tick floats "−1 Tick"; its Ember Toss deals Resolve damage. The Wolf's Bite has the Evade 1 button and Prone on a Tier 3; Pounce's "Advances" button moves it on any path. The ravine is the GM's: a Minor enemy pushed in dies.

### n887-anoint · v0.0.887 · Anoint in Ash
Do: When an **Ash Acolyte** casts Anoint in Ash on **Thaugrim (level 1)** and he gets a Tier 1 on his Instinct Save, have the **Ash Templar** hit him with Searing Cut (Fire).
Expect: Thaugrim gains Anointed in Ash (Weakness (Fire) 3, EoT): the Templar's Fire damage is 3 higher, and he also gains Ash Catches (a Lingering 1d4 Fi with Shake Off). A Tier 2 gives Weakness (Fire) 2 only; a Slash hit gives no Ash Catches.
Rev: 2

### ash-priest · v0.0.836 · Ash Priest
Do: When the **Ash Priest** acts: Word of Ash, Choking Smoke on two PCs, its Sermon of Ash Aura on an ally's Save, Feed the Pyre when an Acolyte goes Down.
Expect: [R] Psychic damage; Half-Blinded (EoT) or Hindered (EoT) on a Tier 3; an ally in the Aura (2 squares) has 1 Boon on its Save; Feed the Pyre is offered and rolls Word of Ash on the one who downed the Acolyte.

### n890-priest · v0.0.891 · The Ash Priest: Censer Smoke and Feed the Pyre
Do: In combat, have an **Ash Priest** use Censer Smoke on a 1 Burst holding **Thaugrim (level 1)**, **Tirza (level 1)** and an **Ash Acolyte**. Then have **Durnik Hearthguard (level 1)** take that Acolyte Down.
Expect: Only Thaugrim and Tirza make the Save (the Acolyte, Resistance Fire 2, is left out by itself; the Priest's Action sheet, Area part, shows "Only a creature that has no Fire Resistance or Immunity"). Censer Smoke asks Body Saves against DC 14 with no attack roll: a Tier 1 gives Dazed 1 (an AP lost) and Half-Blinded (EoT), a Tier 2 Half-Blinded (EoT), and nobody takes damage. When the Acolyte goes Down, Feed the Pyre is offered; used, Durnik is Daunted of the priest for 1 round (v0.0.894, was EoT) with no roll, and his Rolls take 1 Bane while he sees the priest, his next turn too.

### ash-templar · v0.0.836 · Ash Templar
Do: When the **Ash Templar** uses Brand of Dread, Call of the Pyre and Pyre Burst, and when a PC's Strike damages an Acolyte within 2 squares of it.
Expect: Brand of Dread rolls Arms vs. Armor Defense and deals [R] Slash; Call of the Pyre's Pulled button on a Tier 2 or 3; Pyre Burst's 1 Emanation asks each creature's Instinct Save; Shield the Faithful is offered (Advance 2, then a Basic attack).

### n899-not-one-step · v0.0.899 · The Pyre Guard: a movement that stops, burning pitch
Do: In combat, put **Tirza (level 1)** 2 squares from a **Pyre Guard** and Advance her 4 squares past it; use Not One Step until a Spear Thrust lands a Tier 3 (move her again on later turns). Then have the Guard hit **Thaugrim (level 1)** with Pitch Pot until a Tier 3.
Expect: On a Tier 1 or 2 nothing more happens: Tirza keeps her square and the movement she has left. On a Tier 3 she goes back to the square where Not One Step came, the chat says "Tirza's movement is disrupted by Not One Step: it ends here", and she has no movement left (a new Advance costs AP). Pitch Pot's Tier 3 also puts Lingering [V] 1d4 Fi (Bo/In) on Thaugrim; with Anoint in Ash's Ash Catches already on him, note whether both Fire Lingerings run (they shouldn't).

### n902-howl · v0.0.902 · The Wolf's Howl unnerves
Do: In combat, have a **Wolf** use Howl on **Durnik Hearthguard (level 1)** until a Tier 3.
Expect: A Tier 1 or 2 only deals its damage. On a Tier 3 the card shows a Daunted chip; clicked, Durnik is Daunted (EoT) and his rolls take 1 Bane while he sees the Wolf.

### n892-templar · v0.0.892 · The Ash Templar: Fire, Daunted, the shield and the burning ring
Do: In combat, have an **Ash Templar** hit **Thaugrim (level 1)** with Searing Cut and Brand of Dread until one lands a Tier 3; then have **Tirza (level 1)** Strike an **Ash Acolyte** within 2 squares of the Templar; then have the Templar use Pyre Burst with Thaugrim and the Acolyte next to it, and end Thaugrim's next turn in the ring.
Expect: Searing Cut's damage is Fire. Brand of Dread's Tier 3 also makes Thaugrim Daunted of the templar (EoT). Tirza's Strike opens the Reactions message with Shield the Faithful; used, the Templar takes the rounded-up half and the Acolyte the rest. Pyre Burst's Tier 1 is [V] 13 + 2d12 Fi; its 1 Emanation then becomes a fire Zone (2 rounds) that hits nobody on the spot; Thaugrim takes [V] 2 Fi at his turn's end inside, the Ashbound 0 (Resistance Fire 2).

### n945-overcast-tier · v0.0.945 · Blood Bloom's +2 Surge
Do: In combat, give **Kaela (level 1)** Fire 2 and enough Surge, and use Blood Bloom on two **Orc Warriors**. In the roll dialog, open Overcast, hover the Lingering button, then choose +2 Surge. Cast, roll the Saves and apply the damage.
Expect: The stretch shows a Lingering button, never "@Condition[...". Clicking the button doesn't choose the stretch. Once chosen, the Tier 1 line of the dialog also shows Lingering, and Tiers 2 and 3 don't. An orc with a Tier 1 on its Save takes the damage and gets Lingering without another click; an orc with a Tier 2 or 3 doesn't. The Surge spent is 2.

### n945-lingering · v0.0.945 · Bleed is Lingering
Do: Import a new **Kaela (level 1)** and an **Orc Warrior**. Open the Token HUD's status palette and give the orc Lingering, then end its turn. Then apply it from a card's button.
Expect: The name and the drop icon read Lingering in the palette, on the token and on the sheet, with no broken picture. At the end of its turn the damage and the Save come as before.

### n945-hud-card · v0.0.945 · A spell's card from the HUD
Do: Right-click Blood Bloom in **Kaela (level 1)**'s Token HUD, in Modern and in Classic, then a spell of **Tirza (level 1)**.
Expect: Under the Flavor, the card shows the Path and the School with their ranks ("Fire 1 · Evocation 1"). No Magical trait on any spell and no Ranged on Blood Bloom. Each "+N Surge" starts its own line.

### n945-compendium-theme · v0.0.945 · Compendium items follow the color scheme
Do: With Foundry's Interface color scheme on Dark, open from the compendiums a spell, a Talent, a weapon, the **Sorcerer** class, and **Kaela (level 1)**. Switch the scheme to Light and look again. Then give one item sheet its own theme (the sheet's menu, Configure Sheet).
Expect: Every sheet is dark, then every sheet is light. The one with its own theme keeps it. If one is still wrong, write down its name and what Configure Sheet says for Theme.

## 5. Classic Party vs Orc / Goblin / Wisp / Ogre

### n941-order-tab · v0.0.941 · The Order tab in the HUD
Do: As the GM, set the client setting "Turn order" to "In the HUD" (Action HUD and Combat Strip). Start a fight with **Aveline**, **Durgan**, an **Orc Warrior**, an **Ogre Chieftain** and two **Goblin Sneaks**; select Aveline.
Expect: The strip at the top of the screen is gone. The HUD's right pane has a third tab, Order, with the count (6). It shows a Round line with Previous, Reset and End; Aveline large at the left with her seal, name, Acting, her four AP squares, her Move and the Swap icon and Next; the next four as rows (up next first, those who already acted this round last and faded) with seal, portrait, name and squares, a green or red rule at the left; then "+1 more", which unfolds the rest and folds it again. Next ends her turn and the pane follows. Nothing is cut; Next reads whole.

### n941-order-rows · v0.0.941 · A row acts like a plate
Do: In the same fight (Turn order "In the HUD"), click the **Orc Warrior**'s row; Shift-click the **Ogre Chieftain**'s row; double-click **Durgan**'s row; hover a row as the GM. Before the fight (Prep), with a creature not yet rolled, click its row.
Expect: The click selects the orc's token and pans to it; Shift-click targets the ogre (its row gets the crosshair badge); the double click opens Durgan's sheet; hovering lights the token on the map and shows the GM's AP +/- at the right of the row, over the macro bar (they change the row's squares); moving on to the next row is not blocked. Clicking an unrolled creature rolls its initiative; Prep shows Init N and Begin in the Round line.

### n941-order-tabs · v0.0.941 · Which tab opens
Do: With Turn order "In the HUD", select **Aveline** with no target during a fight: open the Order tab, then target the **Orc Warrior**, then clear the target. Open Order again, select **Durgan**, then have the orc attack him so a Reaction waits, and answer it. Deselect every token. Last, turn "Show the Action HUD" off.
Expect: Order stays open while it is the tab you chose; the target makes Target available but does not take the tab; selecting Durgan keeps Order open; a waiting Reaction pulls Situational, and Order comes back once it is answered. With no token selected the party cards show with the Order pane at their right. With the HUD off, the strip at the top comes back.

### n941-order-classic · v0.0.941 · The Order tab in Classic
Do: Look at **Aveline**'s HUD with Turn order "In the HUD" in the Classic look, dark and light, during a fight with **Orc Warriors**.
Expect: Same layout as Modern. The portraits in the Order tab wear the bronze enamel ring and no green or red border (on purpose, as the strip's); the row's left rule is green for allies and red for foes; the seals, Swap and Next are the bronze buttons. Setting Turn order back to "At the top of the screen" draws the strip again at once.

### n880-warn-mark · v0.0.915 · A card used against its Requirement shows a red ⚠
Do: When **Aveline (level 1)** uses Raven's Beak (the Mattock) against an **Orc Warrior** that isn't Prone; look in dark and in light.
Expect: The chat card has a small dull red ⚠ after its name, easy to see, the reason on hover. Against a Prone orc: no ⚠.
Rev: 1

### n916-typed-card · v0.0.917 · A typed message with buttons is a card
Do: As the GM, with **Aveline (level 1)**, **Orc Warrior** and **Goblin Sneak** on the map, type in chat: "Collapsing ceiling", a new line (Shift+Enter), "Each creature takes @Damage[2d6 Bl|to:targets], then is @Condition[pressed|value:1|to:targets]." Click the Pressed icon with nobody targeted, then with the Orc and the Goblin targeted; then again on Aveline. Type a message with no button. If a player is connected, they click a button of your message too.
Expect: A card with a gold left edge and no Foundry box around it; your name, the time and the trash bin are in its top line, and the bin works. "Collapsing ceiling" is its title and the buttons are in the sentence. The first click shows "no target" at the foot; the next ones put a tick on the button and list Orc Warrior, Goblin Sneak and Aveline there, on every screen. The message with no button looks as Foundry draws it. In Light it reads as well.
Rev: 1

### n918-sent-button · v0.0.918 · A button sent from Create Button
Do: Open Create Button, write "Body Check, DC 13" and press Send to chat; click the button in the card as **Tobin (level 1)** and roll. Then send "Pressed 1" and click it with an **Orc Warrior** targeted.
Expect: Both cards have the typed card's button look (the icon in its own small cell). After the roll, the first has a tick and its foot reads "Body Check DC 13" and Tobin; the second's foot names Orc Warrior. A closed roll window adds nothing.
Rev: 1

### n920-buttons-everywhere · v0.0.920 · The new buttons on every surface
Do: On **Tobin (level 1)**, open Get Under Its Skin on the sheet's Actions tab, in the HUD and in its roll dialog, then roll it against an **Orc Warrior** and look at the chat card; open Tumble too. Click a button's icon and its name. Look at one of them in Light.
Expect: Every button inside a text has the chat card's look: the icon in its own cell, the label level with the words around it, nothing cut. The icon uses it and the name opens what it names, as before.
Rev: 1

### n916-weapon-column · v0.0.916 · A Boon of one weapon, under it
Do: **Tobin (level 1)** wields only his Dirk, next to an **Orc Warrior**, with **Aveline (level 1)** on its other side. Target the Orc, use Basic Attack and look at the two columns, then click "Flanking" under the first, and roll. Then give him a Buckler in the other hand and open it again.
Expect: "Flanking" sits under the Dirk in hand, and "Doomed: You are Engaged" under the Dirk thrown; each "Your roll" counts only what is above and under it. A click strikes Flanking and lowers that column. "The roll" lists only what counts for both. With the Buckler, the columns are Dirk and Buckler, "Off hand (Light)" is under the Buckler, and Flanking is back in "The roll".
Rev: 1

### n915-fireblood-try · v0.0.915 · Fireblood's Try it
Do: On **Kaela (level 1)**, open the Fireblood Feature, open its second rule and press Try it. Then pick Burning Ground, Fire Bolt and Basic Attack under "They use".
Expect: It starts with a Fire spell of 2 AP picked and says "Applies." Burning Ground applies too ("has Path Fire"); Fire Bolt fails only on its cost; Basic Attack doesn't apply. No line says unknown.
Rev: 1

### n915-save-window · v0.0.915 · A Save Action's roll window, shorter
Do: As **Kaela (level 1)**, use Blood Bloom on an **Orc Warrior** and open "Your side", "Their Saves" and "The damage"; switch Nonlethal on. Then open her Basic Attack's window and look at Nonlethal.
Expect: No "Boons don't count; each Bane: 1 Boon on every Save", no "each rolls ... against ...", and no "your choice" on Nonlethal. The numbers are the same as before.

### loh-line-distance · v0.0.915 · Lay On Hands' short button
Do: Import **Durgan (level 1)** again. In combat, target an ally 5 or more squares away and use Lay On Hands; look at the card's Setup.
Expect: The button reads "Advance 4" only (his Speed), and the rest is plain text: "squares in a straight line toward the target." It still opens the straight-line bar, and he moves up to 4.
Rev: 2

### n880-guard-ignored · v0.0.915 · The ledger names the Guard ignored, after Apply too
Do: When **Tobin (level 1)** hits an **Orc Warrior** that has Guard 5 with Gap Thrust (the Dirk) and the damage is applied: click the damage number, then the "=" beside Undo.
Expect: The damage number shows the dice only. The "=" shows the full report: the dice, "Guard (all 5 ignored) 0", then what he takes. A normal Basic Attack on the same orc shows "Guard −5" there.
Rev: 1

### rx7b-shriek · v0.0.880 · Goblin Shriek needs Line of Effect to the one who downed its ally
Do: When a goblin ally of the **Goblin Sneak** goes Down: once with the Sneak in the open within 6 squares of the attacker, once behind a wall from the attacker.
Expect: In the open: Goblin Shriek is offered (Jeer against the attacker). Behind the wall: not offered; the chat names why (no Line of Effect). It doesn't matter whether the Sneak sees the fallen goblin.
Rev: 2

### n880-hide-combat · v0.0.880 · Hide counts only the combat's creatures
Do: When the **Goblin Sneak** Hides in a combat while a token that isn't in the combat stands on the scene.
Expect: The Hide card and the Hidden marks list only creatures in the combat; out of combat, every token counts as before.

### last-gasp · v0.0.889 · Last Gasp: Dying Flare before the Evade
Do: In combat, **Sylwen (level 1)** stands next to a **Grave Wisp** and hits it with Darting Blade so it goes Down. Then have **Tobin (level 1)** Assess a second wisp and get a Tier 2.
Expect: The damage card lands and the wisp is Down; Dying Flare goes off by itself (v0.0.889: a Last Gasp Reaction, no Reactions window, no click): its card posts and its 1 Emanation hits Sylwen (her Save). Only then does her Evade start. A Darting Blade that deals no damage starts the Evade at once. Assess lists Last Gasp, which names Dying Flare.
Rev: 5

### fx5-zone-light · v0.0.750 · Once: a placed Zone and an applied light follow their edits
Do: Once, while **Kaela (level 1)**'s Burning Ground is on the map: double-click it, add a Difficult Terrain row, save. Once, while **Aveline (level 1)**'s Smite light is on: open the Effect from her dock, Bright 1 → 3, save.
Expect: The area takes the new row at once (its squares, origin and rounds stay); the token's light grows to 3 squares of Bright light.
Rev: 2

### stack-two-auras · v0.0.779 · Two allies' same aura count once, without a flicker
Do: Give **Aveline (level 1)** and **Durgan (level 1)** the same hand-made Aura Effect (an aura row giving an Effect "+1 Defense, Support" to allies); **Sylwen (level 1)** stands in both, then Aveline walks away.
Expect: The auto run (stack-two-auras-auto) checks the instances, the +1 and that nothing is removed and put back; look at the dock: one instance faint, nothing flickers when Aveline leaves.

### batch-b-motion-perf · v0.0.773 · Smooth pan with Reactions/Conditions/Light overlay & unified Reaction chime
Do: Put 3 conditions on **Orc Warrior** (with Condition discs on), turn on the Light levels overlay, trigger **Shield of Faith** on **Aveline (level 1)** so the Reaction arrow is live, then pan and zoom the canvas and hover tokens. Also toggle "Hit and collision sounds" off and trigger a Reaction.
Expect: Panning stays smooth without Reaction arrows flickering or Light levels stuttering on token hover; zooming rescales the Reaction pin cleanly; the bronze Reaction chime plays through the shared audio pipeline and mutes when "Hit and collision sounds" is off.

### chain-save-crit · v0.0.785 · A Critical Save stops it, then the card folds
Do: When the **Ogre Chieftain** uses the test Save chain from the test chain-save on **Aveline**, **Durgan** and **Sylwen**, in Durgan's Save window set the DC to 1 (a total 20 over it is a Critical); then Damage and Apply every row.
Expect: The head says "Chain stopped at 2"; Durgan's row has the gold Critical pill and "Stops", Sylwen's is dimmed "Not reached"; the last line "The chain stops: Durgan's Save is a Tier 3, a Critical."; the Encounter Log says "stopped at Durgan". Once every damage is applied the card folds to its head and the chips of those who rolled (Durgan's a Critical), as a finished Save card.

## 6. Multi-Client & Dice So Nice

### n832-undo-shared · v0.0.832 · Undo is shared: the GM and the owner undo a creature's last move
Do: With a player logged in as **Sylwen (level 1)** (or a second browser), on her turn have the player drag her 3 squares. As the GM, select her token and press Ctrl+Z. Have the player drag her again, reload the GM's page (F5), then press Ctrl+Z as the GM again. Last, have the player drag and press Ctrl+Z right after dropping.
Expect: Each undo puts her back where that drag started and gives back its squares and AP, on both screens (her bar may take a moment on the player's screen). The undo after the reload still works. The player's quick Ctrl+Z undoes the drag just made. A player who doesn't own her can't undo her move.

### chain-save · v0.0.785 · A Save chain: one list, one Save at a time, in order
Do: When a fight has **Aveline**, **Durgan**, **Sylwen** and **Kaela** in it (Kaela's player logged out): on the **Ogre Chieftain** make a test Action (Traits Chain, Save, Power; a Body Save; Tier 1 2d6, Tier 2 1d6; the Chain field `["roll:critical"]`), target the four, use it, reorder them on its card and click Begin.
Expect: One head "Body Save · DC 14 · Chain 4 creatures" (then "Chain 2 of 4" while it runs), the Tier lines, "The chain stops on a Critical.", then one row a creature (no second "Chain" head, nobody twice); "4 Saves, top first" and one Begin, no Roll all; each player gets its own Save window in the chosen order, the GM gets Kaela's; only the row now has Roll ("X makes its Save."), waiting rows dimmed; a rolled row shows its Tier, total, = and Apply; each Tier's damage rolled once; one line between blocks.

### chain-order · v0.0.783 · The order: drag, arrows, remove, target again
Do: On **Tobin**'s chain card, as Tobin's player drag the **Ogre Chieftain** to the top, move it down one with its arrow, remove the **Orc Warrior** with its cross, then target the Orc Warrior again and click the crosshairs; then do the same as the GM.
Expect: The order changes for everyone each time (the numbers follow); the Orc Warrior comes back last; a player who doesn't own Tobin sees no handles, arrows, crosses or Begin, only "Tobin sets the order, then begins."

### chain-begin · v0.0.783 · Begin: one window a creature, in order
Do: Give the **Orc Warrior** an Effect "rolls against them, 1 Bane, only Tumble" (action:name:tumble). On **Tobin**'s card with his player logged in, click Begin: Appeal; roll each window.
Expect: One window at a time on the player's screen, "(link 1 of 3)" then "(link 2 of 3)", each against that creature's Appeal DC; the Orc Warrior's has its 1 Bane, the others don't; each roll posts its card and the chain card moves under it with the row's Tier and "total vs DC"; the order can't change any more; Begin can't be clicked twice.

### chain-gm · v0.0.783 · The player logged out: the GM rolls
Do: Repeat the test chain-begin with **Tobin**'s player logged out, the GM clicking Begin: Instinct.
Expect: The GM gets every window, each against that creature's Instinct DC.

### dsn-effects-wait · v0.0.756 · Blood Bloom with Dice So Nice (was also fx-save-vulnerable)
Do: When **Kaela (level 1)** uses Blood Bloom with Dice So Nice on (since v0.0.763 it starts off: its settings, "Enable 3D dice"; a Vulnerable target if there is one).
Expect: No dice roll on use; the target's Save rolls only the Save's dice and its Effects appear after they land; the damage dice roll only on the card's Damage button. A Vulnerable target's "Their Saves" and the Save card's sum read "Vulnerable ▼N" once.
Rev: 2

## To automate
