# To test in Foundry: the running list

The one list of what Lucas tries in Foundry (since v0.0.425; it replaced the per-version "TO TEST" sections of foundry-backlog.md, which stay as
history). **Foundry shows it:** turn on the world setting **Test checklist** (GM): a bar shows one test at a time (Shift+K shows or hides it),
its Setup, then its numbered steps, each Do with its own Expect under it; Pass / Fail / Skip; a Fail asks what happened and keeps the console's errors; the bar's List has every test and **Copy report** (paste it to
Claude). The answers are saved in the world.

**How Claude keeps it** (`foundry/twod12/tools/build-checklist.mjs` builds `foundry/twod12/checklist.json` from this file; t268 fails when they
differ):
- The groups (since v0.0.897, sitting order by shared setup): **1. New World & Creation**, **2. Light Mode**, **3. Terrain, Ruler & Walls**,
  **4. Party 1 vs Ash Cult** (grouped by creature inside), **5. Classic Party vs Orc / Goblin / Wisp / Ogre**, **6. Multi-Client & Dice So Nice**,
  and **To automate** last when auto-only tests are present. In Foundry, the List's "Show a group" row jumps to a group's first open test;
  **Stage** spawns fresh temporary actors/items/effects for the current test, and bold compendium names in `Setup:` and `Do:` render as clickable/draggable links.
- `### id · vX · Title`, then (since v0.0.947; Lucas, 2026-12-23: "in order like 'Do X, expect Y; Do Z, expect B'"):
  - `Setup:` (optional, one): who and what to have ready, a theme or a look to repeat the steps in, the console line to paste if it fails.
  - `Do:` and right under it its own `Expect:`; then the next `Do:` and its `Expect:`. One `Do:` is one thing to try, and its `Expect:` says only
    what that Do shows. A Do with nothing to look at belongs in Setup or in the next Do. Foundry numbers the steps.
  - `Rev: N` last, when a test's text is rewritten so that it must be tried again (its old answer no longer counts). Splitting a test into steps
    without changing what it checks keeps its Rev and its answer.
  - `build-checklist.mjs` refuses a Do without its Expect, a Do over 45 words, an Expect over 60 and a test of more than 8 steps.
- A test Lucas reports as passed is deleted from here in the next version (the report's PASS line); a failed one stays until its fix (Rev + 1).
- Only what the automated tests can't see: how it looks, how it feels, Foundry itself.
- **Each test's Setup or Do names the creature to test it with** (Lucas, 2026-11-18: "When asking for an action on the checklist, write which PC has it").
- The names: the compendium's PCs Aveline (Paladin, Smite), Durgan (Paladin, Lay On Hands), Sylwen (Archer, Quick Shots), Kaela (Sorcerer, Fire Bloodline, since v0.0.604;
  she was the Strafe Archer), Tobin (Scoundrel, Get Under Its Skin and Heckle, since v0.0.678), Party 1 (since v0.0.786, armor since v0.0.893: Durnik Hearthguard, Paladin;
  Thaugrim, Weaponmaster (was the Fighter until v0.0.936); Tirza, Witch; Ragde, Kineticist); the NPCs Goblin Sneak, Orc Warrior, Grave Wisp, Ogre Chieftain, and since v0.0.836 the Ash Cult (Ash Acolyte, Ash Priest, Pyre Guard, Ash Templar) and the Wolf.

## 1. New World & Creation

### n905-spells-tab-overcast · v0.0.946 · PC Spells tab, Action tags, and Roll Dialog Overcast
Setup: Have **Kaela (level 1)** (Fire 1, Evocation 1) and **Ragde (level 1)** (Earth 1, Fire 1, no School), outside a fight.
Do: Open Kaela's sheet, then Ragde's, and look at the tabs.
Expect: The Spells tab comes right after Actions, with no number on it.
Do: Open the Spells tab.
Expect: It is read-only (no -/+ on the ranks). Its top line reads "Surge 1", "Power +2", "Power DC 13", with a space before each number and "DC" once. The ranks they have are bright, the others dim.
Do: Look for the spells on the Actions tab.
Expect: They are not there, only on the Spells tab.
Do: Look at the Spells tab's rows, then right-click a spell card, on the sheet and in the Token HUD.
Expect: The rows and the cards show the Path and School ranks. In the Token HUD only the right-click card does.
Do: Raise Kaela's Fire and Evocation to 2 and her Surge to 2, then open the roll dialog of a spell, and of a spell with no roll (Burning Ground).
Expect: Overcast is a section that folds and unfolds, in both.
Do: Unfold Overcast and switch Carry on.
Expect: The Distance goes up by 2 squares at once and the Roll button shows the Surge cost.
Do: Cast it.
Expect: The Surge is spent and the chat card has the Overcast line.
Rev: 2

### n922-class-rules · v0.0.922 · Class rules on the Class sheet
Do: Open the **Kineticist** class item in View mode.
Expect: A **Class rules** section stands between By Stage and By level, with Complexity, How it plays, Gates, Channel Elements and Elemental Blast.
Do: Switch it to Edit mode.
Expect: The rich-text editor is still at the bottom.
Do: Import a new **Ragde (level 1)** and look under By level.
Expect: Features has Channel Elements; Earth Gate has Elemental Blast (Earth) and Living Stone; Fire Gate has Elemental Blast (Fire) and Heat Haze.

### n919-build-lines · v0.0.942 · Lines and smaller pictures on the Build tab
Do: Open the Build tab of **Tobin (level 1)** and of **Ragde (level 1)**, in dark and light.
Expect: One thin line between two rows and under the numbers of Folk and Class, never two together and none against a heading. The pictures are smaller and level with the name, the arrow and the Frequency.
Do: On Ragde, hover the rows and open Fault Line's card.
Expect: The lines stay right with a card open.
Do: Drag Living Stone onto Fault Line, then back up onto the first row.
Expect: Dragged down, it lands under Fault Line; dragged up, above the row it is dropped on. The lines are still right.
Do: Close the sheet and open it again.
Expect: The order stayed.
Do: Press Choices.
Expect: The window has the same rows.
Rev: 3

### n936-classes · v0.0.936 · The Weaponmaster in creation; level 1 only
Do: Create a character (New character) with **Weaponmaster**, pressing nothing but the choices.
Expect: Body +1 and Instinct +1. It asks for Weapon Training (Master of One or Jack of Trades), 2 of 4 Fundamentals and a Skill Talent. Its Modifiers are fixed at Arms +2, Power +1.
Do: Create one with **Sorcerer: Fire Bloodline**.
Expect: Its Modifiers are fixed at Power +2, Arms +1.
Do: Open the **Paladin** and **Archer** class items.
Expect: Neither shows anything at level 2 or higher.
Do: Give **Aveline (level 1)** level 2.
Expect: She gains no card.

### n907-icons · v0.0.942 · The painted icons
Do: Right-click **Aveline (level 1)**'s token and open its status effects (the Token HUD's list).
Expect: The list shows the painted condition icons, the same as her Effects tab.
Rev: 1

### n911-color-dark · v0.0.911 · Color on the headings
Setup: Dark mode.
Do: Open **Sylwen (level 1)**, an **Orc Warrior** and an **Ogre Chieftain**, on the Actions and Effects tabs.
Expect: Each Frequency's heading fades from its color, with its line in that color. The name plates are gold for Sylwen, red for the Orc Warrior and violet for the Ogre Chieftain.
Do: Select Sylwen and look at the HUD.
Expect: Its headings are colored the same way.
Do: Use Quick Shots on the Orc Warrior: look at the roll dialog, its chat card and the damage window.
Expect: The dialog and the card are blue behind Quick Shots; the damage blocks are red (Vigor) or blue (Resolve).
Do: Roll a Body Save and an Appeal Check.
Expect: The Save is red, the Check ochre.
Do: Create a character with **Kineticist** (both Gates), then one with **Witch** (the Magic step).
Expect: The class name is on gold, Earth ochre, Fire red, and only a chosen Path has color.
Do: Look back over all of it.
Expect: All text is easy to read, nothing is cut or moved.

## 2. Light Mode

### n935-guitar · v0.0.935 · Guitar on the rolls
Setup: As the GM, with a second client open: 2d12 Settings, Table, Sound, set Roll sounds to Guitar and save. Turn on the roll animation.
Do: Attack an **Orc Warrior** with **Aveline (level 1)** a few times and roll the damage.
Expect: Both clients hear a guitar note on each number and a riff on the result. The tally stays until the riff fades, and the riff isn't cut off.
Do: Have the orc attack her.
Expect: Its notes and riff are a darker set.
Do: Turn the roll animation off and attack again.
Expect: Only the result plays, after the 3D dice stop.
Do: On the second client, turn off Hit and collision sounds, then attack again.
Expect: The second client is silent.
Do: Set Roll sounds back to Steel and leather and attack.
Expect: The sounds are the old ones.

### n934-column · v0.0.934 · Many texts on one token
Do: On **Aveline (level 1)**, use Shield of Faith on herself.
Expect: Shield of Faith and its Guard stand one above the other, never on top of each other.
Do: Select an **Orc Warrior** and switch on Prone, Slowed, Dazed and Weakened quickly in the Token HUD while another client applies damage to it.
Expect: Each new line pushes the older ones up, and the damage comes before the names still waiting.
Do: Switch them all off again.
Expect: The removed names go down in the same way.

### n934-classic-hit · v0.0.934 · The hit and the numbers in Classic
Do: With Look on Classic, have **Aveline (level 1)** hit an **Orc Warrior** with Smite and Apply the damage.
Expect: A painted cut in a few held pictures; the token jolts and returns to its exact place; the number has a heart and breaks up at the end.
Do: Do it again with a Critical.
Expect: The number is gold and larger.
Do: Have damage go to the Resolve of **Aveline (level 1)**.
Expect: The number has a brain.
Do: Set Look to Modern and repeat one hit and one Critical.
Expect: The Critical is gold and larger here too, and the token returns to its exact place.

### n934-classic-tally · v0.0.934 · The tally and the callouts in Classic
Setup: In 2d12 Settings turn on the roll animation. Look on Classic.
Do: In Dark and then in Light, make a Favored attack with **Durgan** on an **Orc Warrior** and roll its damage.
Expect: Bronze plates that move in steps, with no fade; the dropped die has a red line through it.
Do: Let a Reaction trigger.
Expect: Its callout matches the plates.
Do: Look at a Slash damage roll in Modern, Light.
Expect: The Slash number is dark grey and easy to read.

### n932-rx-audit · v0.0.932 · The Reactions report after the audit
Setup: Start a fight with **Aveline (level 1)**, **Durgan** and an **Ogre Chieftain**.
Do: Have the ogre attack Aveline and pass on Durgan's Shield Wall.
Expect: The attack's card has no Reactions line.
Do: Attack again, use Shield of Faith on the damage, then click Undo on the damage card.
Expect: The report under the damage card says "undone".
Do: Apply the damage again.
Expect: This second Apply adds its own report.
Do: Walk an **Orc Warrior** out of Aveline's reach, use Opportunity Attack and open the report's line.
Expect: The opened line shows only its steps, with no name, time or trash bar.

### n930-rx-report · v0.0.930 · The Reactions report under the card
Setup: Start a fight with **Aveline (level 1)**, **Durgan** and an **Ogre Chieftain**. Do one of the steps from a player's client.
Do: Judge the ogre with Durgan, have the ogre hit Aveline, click Damage and Apply, and use Durgan's Shield of Faith.
Expect: No separate resolved Reactions card. Under the damage card a purple line reads "1 Reaction" and what Aveline takes.
Do: Open the purple line.
Expect: The ogre's attack, Durgan's Shield of Faith with what it took off, and the result.
Do: Click the step's name.
Expect: The Action opens.
Do: Walk an **Orc Warrior** out of Aveline's reach and use Opportunity Attack.
Expect: The movement's report is a line of its own.
Do: Click Move back on that line.
Expect: The orc goes back, the line stays closed and Move back disappears.
Do: Look at the player's client.
Expect: The player sees the same reports, and Move back only for their own creature.

### n930-rx-held · v0.0.930 · A Reaction before the attack's roll
Setup: The fight of n930-rx-report.
Do: Have the **Ogre Chieftain** use an attack on **Aveline (level 1)** that Durgan can answer with Shield Wall before its roll, and use Shield Wall.
Expect: While the roll waits, the report is a line of its own.
Do: Let the roll finish.
Expect: The report moves under the ogre's attack card and the line is gone.

### n930-classic-last · v0.0.930 · Classic on the last windows
Setup: Look on Classic. Do every step in Dark, then again in Light.
Do: Open a new character, Initiative with an **Orc Warrior** and **Aveline (level 1)**, the Encounter Log, Create Button and Area height.
Expect: Leather and bronze like the sheets, raised buttons, everything readable.
Do: Open World Clock and its Set the date.
Expect: The same look, and the date fields stay inside the window.
Do: Open Encounter Builder and add Orc Warriors one by one.
Expect: The band's label changes color with the difficulty (in Modern too).

### n929-audit-faults · v0.0.929 · The audit's five faults
Setup: Light, with Look on Classic.
Do: Open Smite's item sheet.
Expect: It has a leather title bar.
Do: Open the sheet of **Aveline (level 1)** on the Actions tab.
Expect: Each automation diamond has a dark outline, the silver ones too.
Do: Start a fight with an **Orc Warrior** and use Smite through the roll window.
Expect: The "2 AP" and "3 AP" buttons sit inside the dark name band, and the "-" beside Boon is joined to its button.
Do: Open the Turn dock, then end the turn.
Expect: In the dock and in the end-of-turn card, the AP just spent is an empty socket with a blue rim.
Do: Set Look to Modern and look at Aveline's Actions tab again.
Expect: The diamonds have their dark outline here too.

### n928-faint-labels · v0.0.928 · Faint labels in Modern
Setup: Look on Modern, the sheet of **Aveline (level 1)** open and her token selected in a fight against an **Orc Warrior**. Do every step in Light, then again in Dark.
Do: Look at the HUD's Surge badge and the Vigor and Resolve bars.
Expect: Surge and the words on both bars are easy to read.
Do: Hover an Action's line in the HUD.
Expect: The Distance and [V/R] on that line are easy to read.
Do: Move the sheet's title bar over a bright part of the map.
Expect: The window's title and the sheet's Level line are easy to read, and the title bar is still see-through. Nothing moved.

### n927-classic-rest · v0.0.927 · Classic on every window, one AP mark, the Token HUD's icons
Setup: 2d12 Settings, Look on Classic. Do every step in Dark, then in Light, then once with Look on Modern.
Do: Start a fight with **Aveline (level 1)** and an **Orc Warrior**, and look at Aveline's AP on the sheet, the HUD, the party strip, the combat strip and the Turn dock.
Expect: It is the same mark everywhere, blue when there.
Do: Spend 1 AP as Aveline (Smite the Orc through the roll and damage windows), then end the turn.
Expect: The spent mark is empty, on the end-of-turn card too. A cost chip ("1 AP") is bronze in chat and windows.
Do: Give Aveline Slowed.
Expect: The mark Slowed took is a red bar (not in the Turn dock).
Do: Right-click the Orc's token and open its status list.
Expect: The painted condition icons, readable in Light.
Do: Open Smite's and Longsword's item sheets and the 2d12 Tools drawer.
Expect: In Classic each has a bronze edge and a leather title bar, with nothing cut or moved.

### n926-look-classic · v0.0.926 · The Classic look
Setup: Open **Aveline (level 1)**'s sheet, an **Orc Warrior**'s sheet and the HUD. Do every step in Dark, then in Light.
Do: In 2d12 Settings (Look, cards and text) set Look to Classic.
Expect: The look changes at once, no reload.
Do: Open each tab of both sheets.
Expect: A bronze edge all around (outside the window, not cut), a leather title bar and name plate, painted icons on every tab, stat and Attribute.
Do: Move and resize a sheet.
Expect: The edge follows it.
Do: Start a fight, select Aveline, use Smite on the Orc and apply the damage.
Expect: The HUD has the same buttons in the same places, with nothing cut; a spent AP is an empty socket; the chat card has a bronze rim.
Do: Set Look back to Modern.
Expect: Everything is as before, with flat damage icons.

### n924-damage-icons · v0.0.924 · The damage icons
Setup: Do every step in Dark, then in Light.
Do: Open **Aveline (level 1)** and her Smite's card.
Expect: The damage types, the heart and the brain are drawn icons (flat in Modern, painted in Classic), sharp and whole, about 18 px, level with the words. No line is broken, cut or much taller.
Do: Roll Smite on a target and apply the damage.
Expect: The same on the cards and buttons. On the result card, the "·" between the Vigor and the Resolve damage is level with the words.
Do: Give **Kaela (level 1)** a Resistance.
Expect: The window shows the 12 types, then her sheet shows the one picked. The hammer and the horns can be made out on dark.
Do: Open an **Ogre Chieftain**'s Builder tab.
Expect: The same icons, with no line or chip broken.

### n911-color-light · v0.0.942 · Color on the headings, in light mode
Do: In Light, open **Sylwen (level 1)** and an **Ogre Chieftain** in the Modern look, then in Dark.
Expect: The color of the sheet's header runs down to the line under it, with no strip of page between them.
Rev: 1

### n846-light · v0.0.946 · Light and dark, every way to choose them
Setup: Foundry on Dark (Configure Settings, Core: Applications and Interface). In every step all the text must read well: no light text on a light sheet, no dark chips on it. If a step is wrong, run `game.twod12.themeInfo()` and paste all it prints.
Do: Open **Aveline (level 1)**, **Durgan (level 1)** and an **Orc Warrior**.
Expect: All open dark.
Do: In Durgan's Configure Sheet, set his own theme to Light and save.
Expect: His open sheet turns light at once.
Do: In Aveline's, set the default theme for every character to Light and save.
Expect: Aveline's turns light too; the orc stays dark.
Do: Set that default back to blank.
Expect: Aveline's is dark again, Durgan's still light.
Do: With the sheets, the Token HUD and a chat card in view, switch both Foundry schemes to Light, then to Dark.
Expect: Everything follows without reopening, except Durgan's.
Rev: 5

## 3. Terrain, Ruler & Walls

### n933-ah-eyes · v0.0.933 · The Area height window sees what your token sees
Setup: On a player's client, **Kaela (level 1)** by a wall, an **Orc Warrior** in the open and a **Goblin Sneak** behind the wall.
Do: Select Kaela and open Area height (2d12 Tools).
Expect: The orc is on both maps. The squares behind the wall are dark and nothing says a goblin is there.
Do: Walk Kaela past the wall's end.
Expect: The window changes at once, and the goblin appears when she can see it. If she only hears it, it is a "?" named "Heard".
Do: Open a door in the wall.
Expect: The window changes at once again.

### n933-ah-hit · v0.0.933 · Who is hit, on the map and from the side
Setup: **Kaela (level 1)** selected and Area height open, with an **Orc Warrior** at elevation 3 squares and an **Ogre Chieftain** on the ground.
Do: Drag the area in the top map, press E and Q, then drag it in the side view.
Expect: The list and the marks change while you drag.
Do: Click the orc in the list, then Center.
Expect: The side view's cut moves to the orc's row.
Do: Try Emanation on the orc, then a Line.
Expect: The Emanation takes the orc's height; the Line starts at Kaela. No target or area appears on the map from the window.
Do: Place Blood Bloom at the same spot and height.
Expect: It targets the same creatures the window listed.

### n933-ah-wall · v0.0.933 · Behind a wall
Do: With **Kaela (level 1)** selected, drag the area behind a wall.
Expect: Red, "No Line of Effect to the Point of Origin.", and nobody listed.
Do: Put it on her side, by the end of a short wall that an **Orc Warrior** stands behind but that Kaela can see around.
Expect: The orc is "Blocked".

### n933-ah-gm · v0.0.933 · The GM's window and its Snapshot
Do: As GM, with no token selected, open Area height near a **Goblin Sneak** hidden from the players and an **Orc Warrior** they see.
Expect: The window says "Seen by the GM: everyone." and shows both.
Do: Press Snapshot.
Expect: The chat picture shows the orc and not the goblin, and its Hit line doesn't name the goblin.

### n931-area-height · v0.0.931 · Raising an area while placing it
Setup: In combat, an **Orc Warrior** at elevation 3 squares, with a **Goblin Sneak** on the ground 2 squares from it.
Do: With **Kaela (level 1)** use Blood Bloom and aim between them.
Expect: The side view sits over the bar and says who is Hit, Above or Below, and the Distance.
Do: Press E three times, then Q, then the bar's two buttons.
Expect: The filled squares shrink as it goes up, inside a dashed edge, and the side view changes at once. Q and E do nothing else in Foundry meanwhile.
Do: Place it.
Expect: The attack targets exactly those marked Hit.

### n931-area-wall · v0.0.931 · Line of Effect to the Point of Origin
Setup: **Kaela (level 1)** next to a wall.
Do: Aim Blood Bloom behind the wall and click.
Expect: Red, "No Line of Effect to the Point of Origin.", and the click places nothing.
Do: Aim at a corner on her side and click.
Expect: It places.
Do: Repeat with her Leaning at the wall's end.
Expect: She can also place where her Leaning corner reaches.

### n931-area-unseen · v0.0.931 · No hint of an unseen creature
Setup: On a player's client, **Kaela (level 1)**, a **Goblin Sneak** the player can't see and an **Orc Warrior** they can.
Do: Aim Blood Bloom at squares holding both.
Expect: The bar and the side view count only the orc, and the mouse doesn't snap to the goblin.
Do: Place it.
Expect: Both are affected.

### n931-area-air · v0.0.931 · A lasting area in the air, and one around a flyer
Do: With **Kaela (level 1)** place Burning Ground 1 square up.
Expect: The fire covers its 4 squares.
Do: Place it again 2 squares up.
Expect: A notice says nothing stays on the map.
Do: Set **Ragde (level 1)**'s elevation to 3 squares and use Heat Haze with a **Goblin Sneak** on the ground beside him.
Expect: Heat Haze's bar opens the side view, with the goblin Below and not a target.

### n885-ruler-dt · v0.0.885 · Difficult Terrain costs 1 more, once, on the ruler
Setup: Have **Ragde (level 1)** cast Fault Line (2 AP) on an empty Line next to the map's planks (Difficult Terrain regions).
Do: Drag the **Wolf** diagonally through two squares of the Line (the second diagonal inside it).
Expect: The second diagonal into the Line costs 3 (not 4).
Do: Drag it across a square where a plank region and the Line overlap.
Expect: That square costs 2 (not 4).
Do: Drop it and compare the ruler with the bar.
Expect: The ruler's total matches the squares the move uses.

### n841-ruler-counts · v0.0.841 · The ruler still counts Difficult Terrain (its cost is on the movement actions only)
Setup: Reload (F5), on the turn of **Aveline (level 1)**.
Do: Drag her 3 squares so that the second is the square of **Sylwen (level 1)**, and read the ruler before dropping.
Expect: The ruler reads 4 (Sylwen's square counts 1 more).
Do: Drop her.
Expect: The bar takes 4 squares.
Do: Type `game.twod12.rulerInfo()` in the console (F12) and read the notification.
Expect: It ends in "the ruler counts it" and names each action with "assigned" or "defined": note which word in the report. No error in the console.

### n833-one-cost · v0.0.833 · The ruler, the area and the counter agree
Setup: A combat on a map with a Difficult Terrain region (the ford). In each step the ruler's number, the edge of the area and the squares the bar takes must be the same.
Do: On the turn of **Aveline (level 1)**, show her Advance's area, then drag her 4 squares through 2 squares of the ford and read the ruler before dropping.
Expect: All three agree: the ford costs 1 more a square.
Do: Use her Evade and drag her through the square of **Sylwen (level 1)**.
Expect: Sylwen's square costs the Evade nothing.
Do: Try to drag the Evade into the ford.
Expect: It can't enter.
Do: Drag the **Ogre Chieftain** (a Large token) 3 squares through the ford on its turn.
Expect: All three agree: the ford costs it 1 more a square, once. No error in the console.

### n832-drag-queue · v0.0.832 · Several pieces of one movement are each paid once
Setup: A combat, on the turn of **Aveline (level 1)**.
Do: Hold Ctrl and click 3 waypoints, then drop her at the end of a path about 5 squares long.
Expect: The movement bar takes the path's length, each square once.
Do: Drag her 2 squares, drop, and drag 2 more at once, as fast as you can.
Expect: The two drags cost 4 squares in all.
Do: Use her Evade and drag her 1 square twice, quickly, then a third time.
Expect: The Evade ends after its squares: the third is refused or starts an Advance, never free. No error in the console.

### n831-cuir-terrain · v0.0.831 · Cuir Bouilli's Evade pays for Difficult Terrain after its first square
Setup: Press Stage (it also makes the Difficult Terrain), or give **Sylwen (level 1)** the Cuir Bouilli (worn, in place of her Buff Coat) next to an area of Difficult Terrain at least 2 squares deep. In combat.
Do: On her turn, use her Evade's 2 AP Version from the HUD (half her Speed: 3 squares) and drag her 2 squares into it, one at a time.
Expect: The first square of Difficult Terrain costs 1 of the Evade's squares and the second costs 2. The ruler and the Evade's bar agree.
Do: On her next turn use it again, but move her 1 square along the terrain's edge first, then 1 square into it.
Expect: 1 square of the Evade is left.
Do: Drag her 1 square deeper.
Expect: Refused: "Evade has 1 square left".
Rev: 2

### armor-cuir-bouilli · v0.0.880 · Cuir Bouilli: an Evade into Difficult Terrain, in combat
Setup: Press Stage (it also makes the Difficult Terrain), or give **Sylwen (level 1)** the Cuir Bouilli (worn, in place of her Buff Coat). In a combat, on her turn, next to Difficult Terrain. If a step fails, paste `game.combat.combatant.getFlag("twod12","ignoreTerrain")` after clicking Evade.
Do: Use Evade from the HUD and enter the Difficult Terrain.
Expect: The Evade's area shows that square at no extra, and she can end there.
Do: Advance through it.
Expect: The Advance pays as usual.
Do: Take the armor off and use Evade again.
Expect: The Evade can't enter it.
Rev: 3

### log-map · v0.0.773 · The Encounter Log's JSON carries the fight's map
Setup: A square-grid scene with a wall through a few squares, a wall drawn exactly on a grid line, a solid Tile and a Difficult Terrain region.
Do: Start a combat with **Kaela (level 1)** and the **Goblin Sneak**, move each once and end the combat.
Expect: No console error when the fight ends.
Do: Open the Encounter Log, pick that fight in its list, open the Export tab, click JSON (beside Analysis Bundle and Classic Short), then Copy.
Expect: Near the end of the JSON there is a "map" with "grid": text rows the size of the scene plus a border of "#", "#" on the squares the wall passes through and under the Tile, "~" on the Difficult Terrain, "." elsewhere.
Do: Read its "walls".
Expect: Every wall is listed. The one on a grid line has no "#" in the grid (that is expected).
Do: Copy the JSON during a live combat.
Expect: The same map is there.
Do: Do it once on a gridless scene.
Expect: There is no "map" and nothing breaks.
Rev: 3

## 4. Party 1 vs Ash Cult

### n937-dock-place · v0.0.937 · The turn strip above the chat's input, on every tab
Setup: Start a fight with **Ragde (level 1)** against an **Ash Templar**, on his turn, with the sidebar on the Chat tab. If the strip is ever in the wrong place: `await game.twod12.dockInfo()` in the console (F12), and send its line with a screenshot.
Do: Look at the turn strip ("Ragde's Turn").
Expect: It sits right above the chat's input, as wide as it.
Do: Switch the sidebar to the Actors tab, then collapse the sidebar, then open it on Chat again.
Expect: Each time it stays right above the input, wherever Foundry draws the input (in the sidebar, or floating beside the sidebar's tabs), never in mid-air above the HUD.
Do: Post a new chat card.
Expect: The card shows above the strip, not under it.
Do: Pop the chat out (its popout button).
Expect: The strip floats at the right above the HUD.
Do: Close the popout.
Expect: It comes back above the input.

### n898-hex · v0.0.942 · Lay a Hex at 1 AP, the hex seal, the HT tooltip
Setup: In a combat with **Tirza (level 1)** and an **Ash Acolyte**.
Do: Use Lay a Hex.
Expect: It costs 1 AP. Tirza's own token shows no seal.
Do: Use Crooked Step on the Acolyte until it fails its Save.
Expect: While the curse lasts, the Acolyte's token shows a violet seal with Tirza's picture, like Judge's mark. It goes when the curse ends.
Do: Read Crooked Step's Tier 3.
Expect: "Its next [Move] Action costs 1 extra square to start (EoT)."
Do: Have an **Ash Acolyte** go Down (Kindling) and hover its burning square.
Expect: The tooltip says "Hazardous Terrain [HT: Entering]".
Rev: 1

### n944-hud-thrown · v0.0.944 · The Weapon line's name beside a Thrown weapon's Range
Setup: Select **Kaela (level 1)** (her Dirk in hand).
Do: In the Token HUD's Actions tab, look at the Weapon group's Basic Attack line.
Expect: It reads "Basic Attack" then "[V] 1 sq. · thrown 4 / 8 / 12".
Do: Hover it.
Expect: Its stamps show and nothing moves.
Do: Open her sheet's Actions tab and look at the Basic Attack row's Distance.
Expect: It still reads "Weapon (1 sq., thrown 4 / 8 / 12 sq.)".

### n944-hud-two-weapons · v0.0.944 · Two weapons in hand: each Range once, the main hand first
Do: Give **Sylwen (level 1)** her Dirk in the off hand with the Recurve Bow in the main hand (the Gear tab's 1H buttons), and look at the HUD's Basic Attack line.
Expect: It reads "6 / 12 / 18 sq." first, then "1 sq. · thrown 4 / 8 / 12", cut with an ellipsis if the column is narrow, the Action's name whole.
Do: Regrip to swap the hands and look again.
Expect: The Dirk's part comes first.
Do: Give **Tobin (level 1)** a second Dirk from the compendium, both in hand, and look at his line.
Expect: It reads "1 sq. · thrown 4 / 8 / 12" once.

### n866-hud · v0.0.942 · The hit slash, the Mode card and the HUD's hover
Setup: Reload Foundry (F5).
Do: As the very first click on an Action, have **Ragde (level 1)** use Elemental Blast from the Token HUD on an **Ash Acolyte**.
Expect: The Mode card opens beside the click, not at the top right, on that first click too.
Rev: 1

### n877-battering-charge · v0.0.936 · Through the Press: 2 squares, through Difficult Terrain, its Tier lines
Do: When **Thaugrim (level 1)** Charges an enemy 2 squares away.
Expect: The picker accepts 2 squares. His Charge moves no farther than his Speed (no +2).
Do: Charge an enemy behind an ally, with the ally's space on the line.
Expect: The picker accepts the line through the ally (1 extra square).
Do: Use the Basic Attack from the Charge card on a Bloodied enemy.
Expect: Its card shows, with buttons, "On Tier 2 or 3, the target is Pushed 1" and "On Tier 3, the target is Prone".
Do: Use Basic Attack once from the HUD.
Expect: Its card shows neither line.
Rev: 1

### n873-brutish-grip · v0.0.873 · Brutish Grip: Shove and Trip with both hands full, rolled with Signature
Setup: Give **Thaugrim (level 1)** Brutish Grip in his class window and a weapon in each hand (or one in both), next to an enemy.
Do: Use Shove.
Expect: No Release question. The dialog has "Roll · Body" and "Roll · Signature vs. Body".
Do: Use Trip.
Expect: No Release question. The dialog also has "Signature vs. Instinct".
Do: Roll one of them with Signature.
Expect: The roll uses his Signature Modifier against the Defense on the button, and adds nothing to the damage.

### n883-lay-a-hex · v0.0.883 · Lay a Hex makes the next spell a hex for Hold the Hex
Do: When **Tirza (level 1)** faces an **Ash Acolyte**, use Lay a Hex, then Crooked Step on the Acolyte (it fails its Save).
Expect: Crooked Step's card shows [Witch] and the line "Lay a Hex: it has the [Witch] trait." The Lay a Hex Effect is gone once the spell is rolled.
Do: Next turn, use Hold the Hex on it and press Extend.
Expect: Crooked Step's curse lasts 1 round more.
Do: Another turn, use Crooked Step on it without Lay a Hex, then try Hold the Hex.
Expect: Hold the Hex says the Acolyte has no condition or effect from your [Witch] Actions.

### n867-hold-the-hex · v0.0.936 · Hold the Hex extends everything one Witch Action gave
Setup: **Tirza (level 1)** has Riled the **Ash Acolyte** with Hexing Stare, then used Lay a Hex and Frays of Sleep on it (a Tier 1: Exhausted 1 and less damage).
Do: Use Hold the Hex on it and press Extend.
Expect: The window asks "Which Action?" and lists Hexing Stare and Frays of Sleep with what each gave.
Do: Pick Frays of Sleep.
Expect: Both of its effects show one more round, Riled doesn't, and the card names both.
Do: Next round, use Hold the Hex on it again and press Extend.
Expect: Only Hexing Stare's Riled can be extended, if it is still there. With nothing left, a warning says everything was already extended once.
Do: Later, move Tirza behind a wall (no Line of Effect to it).
Expect: A line for each extension says it ends.
Rev: 2

### n876-crooked-step · v0.0.943 · Crooked Step's curse asks a price on the first Move
Setup: Each step is a fight of its own, with **Tirza (level 1)** and an **Ash Acolyte** (Speed 5). Tier 3 is Crooked Step landed on its turn, or "Crooked Step (Stumble)" put on it.
Do: At Tier 3, have it use Advance by dragging and move all its squares.
Expect: This Advance is 1 square shorter, and the icon stays.
Do: Drag a second Advance.
Expect: The outline and the ruler have its full Speed. The icon goes when this Advance starts (or when the turn ends).
Do: In another fight, at Tier 3, make one single drag of 9 squares as its first move.
Expect: It costs 2 AP (4 squares, then 5), not 3.
Do: In a third fight, at Tier 1, use Advance on its turn from its HUD and pick "Pay 1 AP".
Expect: The bottom bar asked for the price on this Advance.
Do: Use Advance again.
Expect: Nothing is asked.
Rev: 2

### n879-borrowed-pace · v0.0.942 · Borrowed Pace: the Speed cap, the copied Prone, the +1 Speed
Setup: A started combat.
Do: Have **Tirza (level 1)** cast Borrowed Pace on a **Wolf** (Speed 7) until it rolls Tier 1.
Expect: The Wolf gains only Borrowed Pace (Bound), no Hindered. Tirza has Borrowed Pace (Pace) and 1 more Speed. The Wolf's Speed equals her new Speed.
Do: Make Tirza Prone (Token HUD).
Expect: The Wolf becomes Prone.
Do: Give Tirza Hindered for 1 round.
Expect: The Wolf is Hindered for 1 round, and its Speed follows hers.
Do: Make Tirza Bloodied.
Expect: Both Effects end.
Do: Cast it on an **Orc Warrior** (Speed 5, no faster than her) until Tier 1.
Expect: Tirza gets no +1 Speed.
Do: Watch any Tier 2 or 3 you got on the way.
Expect: On Tier 2 there is no copy; on Tier 3, nothing.
Rev: 1

### n863-mind-needle-exposed · v0.0.942 · Mind Needle's Strained line lowers the target's Cover
Setup: Press Stage, or drop **Mind Needle** on **Tirza (level 1)** and make a **Goblin Sneak** behind Medium Cover Strained.
Do: Get a Tier 3 on the goblin with Tirza's Mind Needle and press the Strained line's "reduced by 1 level" button.
Expect: The goblin gains Mind Needle (Exposed) until the end of the turn.
Do: Roll **Ragde (level 1)**'s Elemental Blast at it.
Expect: His roll shows Low Cover (one level lower, naming Mind Needle (Exposed)).
Do: Roll Tirza's Mind Needle at it again.
Expect: Her own roll still sees Medium Cover.
Rev: 1

### n863-feed-on-misery · v0.0.942 · Feed on Misery adds 1d4! once a round
Setup: Press Stage, or drop **Mind Needle** on **Tirza (level 1)**.
Do: Hit a Riled **Goblin Sneak** with Mind Needle and press Damage.
Expect: Feed on Misery is a line under Extras, not ticked.
Do: Tick it.
Expect: It adds 1d4! [R] Psychic.
Do: Hit the goblin again the same round and look at Extras.
Expect: The line warns that it was used this round.
Do: In a new round, hit a goblin whose only condition is Empowered.
Expect: The window has no such line.
Do: Hit one under Crooked Step's curse.
Expect: The window has the line.
Rev: 3

### n864-frays-less-damage · v0.0.942 · Frays of Sleep weakens every Strike, and Exhausted works on an NPC
Setup: With **Tirza (level 1)**, cast Frays of Sleep on an **Orc Warrior** until it gets Tier 1 on its Mind Save.
Do: Open the orc's sheet and click Speed.
Expect: The breakdown lists "Exhausted −1" under the Base, and the total is the Speed shown.
Do: Click Speed on its Token HUD.
Expect: The same breakdown and total.
Rev: 1

### n938-climbing · v0.0.938 · Climbing makes Actions Doomed
Setup: In a combat, choose Climb as the movement of **Sylwen (level 1)**'s token (Token HUD).
Do: Open Basic Attack's roll window on an **Orc Warrior**.
Expect: It shows "Climbing (Doomed)", on.
Do: Open the Climb Action's roll window.
Expect: It has no such chip.
Do: Drop the **Climb** Feature on her and open Basic Attack's window again.
Expect: The chip is gone.
Do: Remove the Feature, set her movement back to Walk and open Basic Attack's window.
Expect: No such chip.

### n938-shield-item · v0.0.938 · Raise Shield is an Item bonus
Do: Have **Durgan (level 1)** use Raise Shield, then hover or open his Armor Defense on the sheet.
Expect: It is higher by his shield's value.
Do: Open the Raised Shield Effect.
Expect: It reads "+1 bonus to Armor Defense (Item)".

### n938-fading-twice · v0.0.938 · A Fading condition that comes twice
Setup: A combat, on the turn of **Kaela (level 1)**.
Do: Put Vulnerable 2 (Fading) on an **Orc Warrior**, then Vulnerable 1 for 3 rounds.
Expect: The orc has both. Vulnerable 2 counts: rolls against it have 2 Boons, never 3.
Do: End turns for one round.
Expect: Both are at 1, and it gives 1 Boon.
Do: End turns for two more rounds.
Expect: The Fading one ends first; the other stays until its third round ends.

### n938-dying-both-pools · v0.0.938 · Dying, and a hit on both pools
Setup: Make **Thaugrim (level 1)** Dying and keep fighting.
Do: Deal him 4 Vigor and 2 Resolve damage in one hit.
Expect: One Check only: Body. If he had Resolve damage before this hit, it doesn't count.
Do: Deal him 2 Vigor and 4 Resolve in one hit.
Expect: One Check only: Mind.
Do: Deal him 3 and 3 in one hit.
Expect: A window asks which one, then one Check.

### n938-zero-ap · v0.0.938 · A turn that starts with 0 AP
Setup: A combat with a **Grave Wisp** and **Sylwen (level 1)**.
Do: Set the wisp's AP to 0, start its turn, and on that turn make it Down with damage.
Expect: Dying Flare still goes off.
Do: Start Sylwen's turn with 0 AP and try an Action.
Expect: She can use none.
Do: Give her a chance to react.
Expect: Her Reactions are refused with "its turn started with 0 AP".

### n938-stoke-resolves · v0.0.938 · Stoke's stacks go when the spell resolves
Setup: In a combat, **Kaela (level 1)** at 2 Fireblood stacks.
Do: Use Stoke, then Fire Bolt on an **Orc Warrior**, and watch her token's Effects while the roll plays.
Expect: Stoked goes when Fire Bolt is used; Fireblood 2 goes when its card is out.
Do: Roll the damage.
Expect: It has 2d8! more, and Kaela gains no stack.

### n937-overcast-cap · v0.0.937 · The Overcast's limit, and Carry twice
Setup: Give **Kaela (level 1)** Fire 2 and Evocation 3 (Choices, as the GM) and 5 Surge. In combat with an **Orc Warrior**.
Do: At Escalation 1, open Fire Bolt's roll window and its Overcast.
Expect: Every stretch is off ("At most 0 Surge on stretches now").
Do: The same at Escalation 2.
Expect: One stretch can be bought.
Do: The same at Escalation 3: choose Carry, then the row "Carry again".
Expect: Two can be bought, and the Distance shows +4 squares.
Do: Roll.
Expect: It spends 2 Surge and the card reads "Carry ×2 (+4 sq)".

### n937-surge-outside · v0.0.940 · Surge when a fight starts
Setup: With no combat, set the party's Momentum to 1.
Do: Start a combat with **Tirza (level 1)** and an **Orc Warrior**, look at her Surge on the HUD, and end it as overcome.
Expect: In the combat her Surge starts at 2 (1, and 1 from Momentum).
Rev: 2

### n937-npc-surge · v0.0.937 · An NPC that casts spells has Surge
Setup: Drop **Fire Bolt** (Actions compendium) on an **Ash Priest**, start a combat with it, **Kaela (level 1)** and an **Orc Warrior**.
Do: Select the Ash Priest in round 1.
Expect: Its HUD shows Surge 1.
Do: Play to round 2 and look again.
Expect: Surge 2.
Do: Select the orc.
Expect: It shows no Surge.

### n937-magic-mastery · v0.0.937 · Mastery with a Path or a School
Do: Open the Mastery tab of **Kaela (level 1)**.
Expect: It lists Path: Fire and School: Evocation with the rank each step gives.
Do: Set Path: Fire to 9. In a combat with an **Orc Warrior**, cast Fire Bolt and use Basic Attack, then end it as overcome (a normal encounter).
Expect: The window offers the weapon, Path: Fire and School: Evocation.
Do: Choose Path: Fire.
Expect: The chat says that Kaela gains 1 Path: Fire Mastery (10): "Fire rank 2! Choose a new spell whose ranks you meet."
Do: Open her Spells tab.
Expect: It reads Fire 2.

### n937-woven · v0.0.937 · One [Woven] spell at a time
Setup: A combat.
Do: Cast Borrowed Pace with **Tirza (level 1)** on an **Orc Warrior** until Tier 1 or 2, then in a later turn on a **Wolf** until it lands.
Expect: The orc's Borrowed Pace is gone and the wolf has it. Tirza's own Borrowed Pace (Pace), when the spell gives it, stays with the newest cast only.

### n946-gates · v0.0.946 · A Gate's Actions show with their Gate
Setup: Import a new **Ragde (level 1)**. In each step look at his sheet's Actions tab and at his Token HUD's Actions and Reactions.
Do: Look with no Gate active.
Expect: Channel Elements is there. Elemental Blast (Earth) and (Fire), Living Stone and Heat Haze are not, though the Build tab lists them.
Do: Use Channel Elements for the Earth Gate.
Expect: The sheet and the HUD change by themselves: they show Elemental Blast (Earth) and Living Stone.
Do: Switch to the Fire Gate.
Expect: They show Elemental Blast (Fire) and Heat Haze instead.
Do: Delete the Gate's Effect.
Expect: All four are gone again.
Do: With the Earth Gate active, let an **Orc Warrior** hit him with a Strike.
Expect: The Strike still offers Living Stone.

### n946-spells · v0.0.946 · Spells on their own tab, on the sheet and the HUD
Setup: Open **Kaela (level 1)**'s sheet and select her token. Do every step in Modern, and look once in Classic.
Do: Look at the Actions and Spells tabs of the sheet and of the HUD.
Expect: Her spells are only on the Spells tabs, under their Frequency. The HUD's five tabs fit on one line.
Do: Use the sheet's Path and School filter.
Expect: It still works.
Do: On the HUD's Spells tab, drag a spell onto another.
Expect: The order changes.
Do: Right-click the tab's name.
Expect: The first order is back.
Do: Cast a spell until it is used up, then right-click one.
Expect: A spell used up is dim, with its reason. The right-click opens the spell's card.
Do: Select **Durgan (level 1)**, then an **Ash Priest**.
Expect: Durgan's HUD has no Spells tab. The Ash Priest's spells are with its Attacks.

### n946-class · v0.0.946 · The Class sheet's rules
Do: Open the **Kineticist** class item (the class of **Ragde (level 1)**) in View mode, in Modern and in Classic, dark and light, and look at Class rules.
Expect: Complexity shows four gold stars and a faint fifth. The text is as wide as the tables. Gates and Channeling are plain headings with no grey bar. Dual Gate and Single Gate are two bullets.
Do: Look at the By Stage table.
Expect: Its heading has no purple band.

### n936-gate-spells · v0.0.936 · Only the active Gate's spells
Setup: Import a new **Ragde (level 1)**, in combat with an **Orc Warrior**, with no Gate active.
Do: Try Fault Line and Heat Shimmer.
Expect: Both are refused: "Gate Spells: they can't use Earth spells" (or Fire spells).
Do: Activate the Earth Gate with Channel Elements and use Fault Line, then try Heat Shimmer.
Expect: Fault Line works, Heat Shimmer is refused.
Do: Switch to the Fire Gate and use Heat Shimmer.
Expect: It works, and Fault Line's Difficult Terrain stays on the map.

### n939-instinct · v0.0.939 · The Weaponmaster rolls against the Instinct DC
Setup: Import a new **Thaugrim (level 1)** and target an **Orc Warrior** that isn't Bloodied.
Do: Open Basic Attack.
Expect: The window has one Roll.
Do: Close it, make the orc Bloodied and open it again.
Expect: It has Roll and "Roll · vs. Instinct DC".
Do: Press "Roll · vs. Instinct DC".
Expect: It rolls at once, and the card's title and DC are the Instinct DC.
Do: Change the card's target to a **Goblin Sneak** that isn't Bloodied.
Expect: The Tier is checked against the goblin's Armor Defense.
Rev: 1

### n939-mastery · v0.0.939 · Choosing the weapons you start with
Do: Drop **Jack of Trades** (Features) on **Aveline (level 1)**, open her Mastery tab and follow its link.
Expect: It asks twice, any weapon or shield but Fists, never the same one. Both have 5 Mastery.
Do: Drop **Dirty Fighting** on her and do the same.
Expect: It lists only Light Melee weapons and the Buckler, no Fists.
Rev: 1

### n939-steady-draw · v0.0.939 · Steady Draw only with a bow
Setup: A new **Sylwen (level 1)** and a Strained **Orc Warrior**.
Do: Use Basic Attack on it with the Recurve Bow.
Expect: The window names Steady Draw, and the damage window offers 2dE on a Tier 2 or 3.
Do: Use it with a Dirk.
Expect: Neither shows.
Rev: 1

### n939-sustained · v0.0.939 · Holding a [Sustained] spell
Setup: On **Tirza (level 1)**, add the trait Sustained to Mind Needle, and to its Tiers a condition that lasts 1 round. If a player owns Tirza, have them connected.
Do: In combat, cast it on an **Orc Warrior** and open the HUD's Situational tab.
Expect: The tab lists the spell with Hold and End it, and Hold is off on the turn she cast it.
Do: On her next turn, press "Hold · 1 AP".
Expect: It takes 1 AP and the condition stays.
Do: On the turn after, end the turn without paying.
Expect: She regains her AP, then a bar asks (on her player's screen, if a player owns her).
Do: Choose Hold it.
Expect: It takes 1 AP and the condition stays.
Do: The next time the bar asks, choose Let it end.
Expect: The condition is removed.
Rev: 1

### n939-single-gate · v0.0.939 · Single Gate's Overcast rank and second use
Setup: Create a **Kineticist** with Single Gate and Fire. In combat with the Fire Gate active.
Do: Use Heat Haze's 1 AP Version three times.
Expect: The second use in the encounter works, the third doesn't.
Do: As the GM, set Fire to rank 2 and open Heat Shimmer's roll window at Escalation 4.
Expect: It lets you buy one stretch more with Fire than rank 2 alone gives.
Rev: 1

### n936-weaponmaster · v0.0.936 · Follow-Through and the Weaponmaster's lines
Setup: Import a new **Thaugrim (level 1)**, in combat with an **Orc Warrior** and a **Goblin Sneak**. The Bloodied orc is test n939-instinct.
Do: Trip the orc; on a Tier 2 or 3, press "1 Boon" on the card's Follow-Through line.
Expect: Thaugrim gets Follow-Through (Boon).
Do: Use Basic Attack on the orc.
Expect: It has 1 Boon, and 1d4! more on a Tier 2 or 3. Then the Effect is gone.
Do: Trip the orc and press "1 Boon" again, but hit the goblin.
Expect: There is no Boon, and the Effect ends too.
Rev: 2

### n936-fundamentals · v0.0.936 · Press the Advantage and Second Wind
Setup: Drop **Press the Advantage** and **Second Wind** (Features compendium) on **Thaugrim (level 1)**.
Do: Hit an **Orc Warrior** with Basic Attack until a Tier 2 and a Tier 3.
Expect: The card offers Push 1 on the Tier 2 and Push 2 on the Tier 3.
Do: Press the Push.
Expect: Thaugrim is offered to follow in a straight line, no farther than the orc went.
Do: Use Steel Yourself for 1 AP.
Expect: Its card has the line Second Wind with 3 Guard and 4 Guard.
Do: Press 3 Guard.
Expect: He has 3 Guard.

### n885-ragde-notes · v0.0.942 · Channel Elements at the start, the Gate lock, the Stone Slab, the burning square
Setup: **Ragde (level 1)**, Earth Gate active, and an **Ash Templar** that is already Bloodied.
Do: Use Elemental Blast (Earth) on it until a Tier 2.
Expect: The card doesn't show the Bloodied line.
Do: Use it until a Tier 3.
Expect: The card shows Pushed 1.
Rev: 2

### n864-squares · v0.0.864 · Difficult and burning squares under a creature
Setup: Drop **Stonebind Grit** on **Ragde (level 1)**. In combat with an **Orc Warrior**, Earth Gate active. No window asks first in any step, and the targets stay.
Do: Cast Stonebind Grit on the orc and press its Effect's button.
Expect: The orc's square becomes Difficult Terrain (2 rounds).
Do: Use Living Stone when a Strike would hit him and press its button.
Expect: Ragde's own square becomes Difficult Terrain.
Do: With the Fire Gate, get a Critical with Elemental Blast and press the button on its Critical row.
Expect: One square of the orc (the nearest to Ragde) becomes [HT: Turn] 2 Fi for 1 round.
Do: End the combat.
Expect: All three are removed.

### n872-heat-haze-frequency · v0.0.872 · Heat Haze's toggle keeps the Encounter use
Setup: A started combat.
Do: Have **Ragde (level 1)** use Heat Haze's 0 AP from the sheet (the roll dialog).
Expect: The dialog shows no Area for the 0 AP.
Do: Use its 1 AP blast.
Expect: There is no "Used this encounter" warning.
Do: In another encounter, use the 1 AP first, then the 0 AP.
Expect: The 0 AP has no warning.
Do: Open the 1 AP again.
Expect: Now it has the warning.

### n871-heat-haze-toggle · v0.0.871 · Heat Haze's 0 AP switches the smoke off
Setup: Heat Haze (Smoke) on **Ragde (level 1)**.
Do: On his turn, use Heat Haze's 0 AP again from the Token HUD.
Expect: The smoke Effect is removed, with no AP spent.
Do: Use it once more.
Expect: The smoke comes back.
Do: Use it on another creature's turn.
Expect: The smoke is removed, with no AP spent and no "not your turn" question.

### n869-heat-haze-cover · v0.0.870 · Heat Haze's smoke gives Medium cover
Setup: In a started combat, give **Ragde (level 1)** his Fire Gate (Channel Elements) and stand him between the **Orc Warrior** and an ally.
Do: Use Heat Haze's 0 AP Version from the roll dialog, and once from the Token HUD.
Expect: No Area to place and no Area button in the dialog. Heat Haze (Smoke) is on Ragde.
Do: Have the Orc Strike the ally.
Expect: The Orc's roll dialog shows Medium cover (2 Field Banes) from Ragde, not Low.
Do: Remove the Effect (or switch the Fire Gate off) and open the Strike again.
Expect: It is Low again.
Do: Use the 1 AP Version.
Expect: It still places its 2 Emanation.
Rev: 2

### you-too-zone · v0.0.789 · Heat Haze's zone follows "You too"
Setup: **Ragde (level 1)** beside an enemy, with Heat Haze's 1 AP Version ready.
Do: When Ragde uses it with "You too" on, hover the area.
Expect: Ragde makes the Save too. The card over the area says "Everyone".
Do: End his next turn inside the area.
Expect: He takes 1d4! Fire, like the enemy.
Do: Later, use it with "You too" off and hover the area.
Expect: No Save for Ragde. The card says "Everyone but you".
Do: End his next turn inside it.
Expect: He takes no Fire; the enemy still does.

### merge-ot-zone · v0.0.786 · Heat Shimmer places an [OT: Obscured] Zone that Sight reads
Do: With **Ragde (level 1)**, use Heat Shimmer on a square between him and a **Goblin Sneak** in bright light, then hover the placed area.
Expect: A 2 Burst Zone for 1 round whose card says "Everyone: [OT: Obscured]".
Do: Target the goblin with Ragde.
Expect: Ragde perceives it as Obscured (the reason names Heat Shimmer [OT]).
Do: Put him where the line to the goblin only touches the area's corner.
Expect: It is still Clear.

### heat-shimmer-damage · v0.0.788 · Heat Shimmer burns a creature that acts without moving
Do: When **Ragde (level 1)** places Heat Shimmer over a **Goblin Sneak**, look at the goblin's Effects.
Expect: It has Shimmering Heat while inside.
Do: On the goblin's turn, have it make a Basic Attack.
Expect: After the attack's card, a [V] 2 Fi damage card targets it (from Ragde).
Do: Have it Advance out of the area.
Expect: No damage card, and the Effect goes when it leaves.

### ash-acolyte · v0.0.881 · Ash Acolyte and Wolf
Do: When an **Ash Acolyte** acts, look at its ticks and its squad.
Expect: It has 3 ticks and acts in squads of 2.
Do: When an Acolyte loses a tick.
Expect: "−1 Tick" floats over it.
Do: When it uses Ember Toss.
Expect: It deals Resolve damage.
Do: When a **Wolf** uses Bite.
Expect: The card has the Evade 1 button, and Prone on a Tier 3.
Do: When it uses Pounce, press "Advances".
Expect: The Wolf moves on any path.
Do: When an Acolyte is Pushed into the ravine of The Sunken Road.
Expect: Nothing automatic: the ravine is the GM's, and a Minor enemy pushed in dies.

### n887-anoint · v0.0.887 · Anoint in Ash
Do: When an **Ash Acolyte** casts Anoint in Ash on **Thaugrim (level 1)** and he gets a Tier 1 on his Instinct Save.
Expect: He gains Anointed in Ash (Weakness (Fire) 3, EoT).
Do: Have the **Ash Templar** hit him with Searing Cut (Fire).
Expect: The Fire damage is 3 higher, and he also gains Ash Catches (a Lingering 1d4 Fi with Shake Off).
Do: On another cast, get a Tier 2.
Expect: It gives Weakness (Fire) 2 only.
Do: While Anointed, take a Slash hit.
Expect: It gives no Ash Catches.
Rev: 2

### ash-priest · v0.0.836 · Ash Priest
Do: When the **Ash Priest** uses Word of Ash.
Expect: It deals [R] Psychic damage, and Half-Blinded (EoT) on a Tier 3.
Do: When an ally within 2 squares of it (its Sermon of Ash Aura) makes a Save.
Expect: The ally has 1 Boon on the Save.
Rev: 2

### n890-priest · v0.0.891 · The Ash Priest: Censer Smoke and Feed the Pyre
Do: In combat, have an **Ash Priest** use Censer Smoke on a 1 Burst holding **Thaugrim (level 1)**, **Tirza (level 1)** and an **Ash Acolyte**.
Expect: Only Thaugrim and Tirza make the Save: Body, DC 14, with no attack roll. The Acolyte (Resistance Fire 2) is left out by itself.
Do: Roll the Saves.
Expect: A Tier 1 gives Dazed 1 (an AP lost) and Half-Blinded (EoT), a Tier 2 Half-Blinded (EoT). Nobody takes damage.
Do: Open the Action's sheet, Area part.
Expect: "Only a creature that has no Fire Resistance or Immunity".
Do: Have **Durnik Hearthguard (level 1)** take that Acolyte Down, and use Feed the Pyre.
Expect: It is offered. Durnik is Daunted of the priest for 1 round, with no roll.
Do: Roll with Durnik, now and on his next turn.
Expect: His Rolls take 1 Bane while he sees the priest, both times.

### ash-templar · v0.0.836 · Ash Templar
Do: When the **Ash Templar** uses Brand of Dread.
Expect: It rolls Arms vs. Armor Defense and deals [R] Slash.
Do: When it uses Call of the Pyre and gets a Tier 2 or 3.
Expect: The card has the Pulled button.
Do: When it uses Pyre Burst.
Expect: Its 1 Emanation asks each creature's Instinct Save.
Rev: 2

### n899-not-one-step · v0.0.899 · The Pyre Guard: a movement that stops, burning pitch
Setup: In combat, put **Tirza (level 1)** 2 squares from a **Pyre Guard**.
Do: Advance her 4 squares past it and use Not One Step, with a Spear Thrust of Tier 1 or 2.
Expect: Nothing more happens: Tirza keeps her square and the movement she has left.
Do: Do it again on later turns until the Spear Thrust lands a Tier 3.
Expect: She goes back to the square where Not One Step came. The chat says "Tirza's movement is disrupted by Not One Step: it ends here". She has no movement left (a new Advance costs AP).
Do: Have the Guard hit **Thaugrim (level 1)** with Pitch Pot until a Tier 3.
Expect: It also puts Lingering [V] 1d4 Fi (Bo/In) on him.
Do: Do that with Anoint in Ash's Ash Catches already on him.
Expect: The two Fire Lingerings shouldn't both run: note whether they do.

### n902-howl · v0.0.902 · The Wolf's Howl unnerves
Do: In combat, have a **Wolf** use Howl on **Durnik Hearthguard (level 1)** and get a Tier 1 or 2.
Expect: It only deals its damage.
Do: Use it until a Tier 3.
Expect: The card shows a Daunted chip.
Do: Click the chip, then roll with Durnik.
Expect: Durnik is Daunted (EoT) and his rolls take 1 Bane while he sees the Wolf.

### n892-templar · v0.0.892 · The Ash Templar: Fire, Daunted, the shield and the burning ring
Do: In combat, have an **Ash Templar** hit **Thaugrim (level 1)** with Searing Cut.
Expect: The damage is Fire.
Do: Hit him with Brand of Dread until a Tier 3.
Expect: Thaugrim is also Daunted of the templar (EoT).
Do: Have **Tirza (level 1)** Strike an **Ash Acolyte** within 2 squares of the Templar.
Expect: The Reactions message opens with Shield the Faithful.
Do: Use Shield the Faithful.
Expect: The Templar takes the rounded-up half and the Acolyte the rest.
Do: Have the Templar use Pyre Burst with Thaugrim and the Acolyte next to it.
Expect: Its Tier 1 is [V] 13 + 2d12 Fi. Its 1 Emanation then becomes a fire Zone (2 rounds) that hits nobody on the spot.
Do: End Thaugrim's next turn in the ring, then the Acolyte's.
Expect: Thaugrim takes [V] 2 Fi, the Ashbound 0 (Resistance Fire 2).

### n945-overcast-tier · v0.0.945 · Blood Bloom's +2 Surge
Setup: In combat, give **Kaela (level 1)** Fire 2 and enough Surge, and target two **Orc Warriors**.
Do: Use Blood Bloom and open Overcast in the roll dialog.
Expect: The stretch shows a Lingering button, never "@Condition[...".
Do: Hover the Lingering button and click it.
Expect: The click doesn't choose the stretch.
Do: Choose +2 Surge.
Expect: The dialog's Tier 1 line also shows Lingering; Tiers 2 and 3 don't.
Do: Cast.
Expect: 2 Surge are spent.
Do: Roll the Saves and apply the damage.
Expect: An orc with a Tier 1 takes the damage and gets Lingering without another click. An orc with a Tier 2 or 3 doesn't get it.

### n945-lingering · v0.0.945 · Bleed is Lingering
Setup: Import a new **Kaela (level 1)** and an **Orc Warrior**.
Do: Open the Token HUD's status palette and give the orc Lingering.
Expect: The name and the drop icon read Lingering in the palette, on the token and on the sheet, with no broken picture.
Do: End the orc's turn.
Expect: The damage and the Save come as before.
Do: Apply it from a card's button.
Expect: The same name and icon.

### n945-hud-card · v0.0.945 · A spell's card from the HUD
Do: Right-click Blood Bloom in **Kaela (level 1)**'s Token HUD, in Modern and in Classic.
Expect: Under the Flavor, the card shows the Path and the School with their ranks ("Fire 1 · Evocation 1"). No Magical and no Ranged trait. Each "+N Surge" starts its own line.
Do: Right-click a spell of **Tirza (level 1)**.
Expect: Its Path and School show in the same place, and it has no Magical trait.

### n945-compendium-theme · v0.0.945 · Compendium items follow the color scheme
Setup: Foundry's Interface color scheme on Dark. If a sheet is wrong, note its name and what Configure Sheet says for Theme.
Do: Open from the compendiums a spell, a Talent, a weapon, the **Sorcerer** class, and **Kaela (level 1)**.
Expect: Every sheet is dark.
Do: Switch the scheme to Light and look again.
Expect: Every sheet is light.
Do: Give one item sheet its own theme (the sheet's menu, Configure Sheet) and switch the scheme.
Expect: That one keeps its own theme.

## 5. Classic Party vs Orc / Goblin / Wisp / Ogre

### n941-order-tab · v0.0.941 · The Order tab in the HUD
Setup: As the GM, set the client setting "Turn order" to "In the HUD" (Action HUD and Combat Strip). Start a fight with **Aveline**, **Durgan**, an **Orc Warrior**, an **Ogre Chieftain** and two **Goblin Sneaks**; select Aveline.
Do: Look at the top of the screen and at the HUD's right pane.
Expect: The strip at the top is gone. The right pane has a third tab, Order, with the count (6).
Do: Open Order.
Expect: A Round line with Previous, Reset and End. Aveline large at the left with her seal, name, Acting, her four AP squares, her Move, the Swap icon and Next. Nothing is cut; Next reads whole.
Do: Look at the rows.
Expect: The next four, up next first, those who already acted this round last and faded, each with seal, portrait, name and squares and a green or red rule at the left.
Do: Click "+1 more", then click it again.
Expect: It unfolds the rest, then folds it.
Do: Press Next.
Expect: Her turn ends and the pane follows.

### n941-order-rows · v0.0.941 · A row acts like a plate
Setup: The same fight (Turn order "In the HUD"), as the GM.
Do: Click the **Orc Warrior**'s row.
Expect: The orc's token is selected and the map pans to it.
Do: Shift-click the **Ogre Chieftain**'s row.
Expect: The ogre is targeted, and its row gets the crosshair badge.
Do: Double-click **Durgan**'s row.
Expect: His sheet opens.
Do: Hover a row, press AP + or -, then move on to the next row.
Expect: The token lights up on the map. The GM's AP +/- shows at the right of the row, over the macro bar, and changes the row's squares. Moving to the next row is not blocked.
Do: Before a fight (Prep), look at the Round line.
Expect: It shows Init N and Begin.
Do: Click the row of a creature not yet rolled.
Expect: Its initiative is rolled.

### n941-order-tabs · v0.0.941 · Which tab opens
Setup: Turn order "In the HUD", during a fight. Select **Aveline** with no target and open the Order tab.
Do: Target the **Orc Warrior**, then clear the target.
Expect: Order stays open. The target makes Target available but does not take the tab.
Do: Open Order again and select **Durgan**.
Expect: Order stays open.
Do: Have the orc attack him so a Reaction waits.
Expect: The pane goes to Situational.
Do: Answer the Reaction.
Expect: Order comes back.
Do: Deselect every token.
Expect: The party cards show with the Order pane at their right.
Do: Turn "Show the Action HUD" off.
Expect: The strip at the top comes back.

### n941-order-classic · v0.0.941 · The Order tab in Classic
Setup: Turn order "In the HUD", the Classic look, a fight of **Aveline** with **Orc Warriors**.
Do: Look at Aveline's HUD, dark and light.
Expect: The same layout as Modern. The portraits in the Order tab wear the bronze enamel ring and no green or red border (on purpose). The row's left rule is green for allies and red for foes. The seals, Swap and Next are the bronze buttons.
Do: Set Turn order back to "At the top of the screen".
Expect: The strip is drawn again at once.

### n880-warn-mark · v0.0.915 · A card used against its Requirement shows a red ⚠
Setup: Look in dark and in light.
Do: When **Aveline (level 1)** uses Raven's Beak (the Mattock) against an **Orc Warrior** that isn't Prone.
Expect: The chat card has a small dull red ⚠ after its name, easy to see, with the reason on hover.
Do: Use it against a Prone orc.
Expect: No ⚠.
Rev: 1

### n916-typed-card · v0.0.917 · A typed message with buttons is a card
Setup: As the GM, with **Aveline (level 1)**, **Orc Warrior** and **Goblin Sneak** on the map, and a player connected if you can.
Do: Type in chat: "Collapsing ceiling", a new line (Shift+Enter), "Each creature takes @Damage[2d6 Bl|to:targets], then is @Condition[pressed|value:1|to:targets]."
Expect: A card with a gold left edge and no Foundry box around it. "Collapsing ceiling" is its title and the buttons are in the sentence. Your name, the time and the trash bin are in its top line.
Do: Click the Pressed icon with nobody targeted.
Expect: "no target" shows at the foot.
Do: Click it with the Orc and the Goblin targeted, then again on Aveline (a connected player clicks one too).
Expect: The button gets a tick, and the foot lists Orc Warrior, Goblin Sneak and Aveline, on every screen.
Do: Look at the card in Light.
Expect: It reads as well.
Do: Click the trash bin.
Expect: The card is deleted.
Do: Type a message with no button.
Expect: It looks as Foundry draws it.
Rev: 1

### n918-sent-button · v0.0.918 · A button sent from Create Button
Do: Open Create Button, write "Body Check, DC 13" and press Send to chat.
Expect: The card has the typed card's button look (the icon in its own small cell).
Do: Click the button as **Tobin (level 1)**, then close the roll window without rolling.
Expect: The card doesn't change.
Do: Click it again and roll.
Expect: The button has a tick, and the foot reads "Body Check DC 13" and Tobin.
Do: Send "Pressed 1" and click it with an **Orc Warrior** targeted.
Expect: The same button look, and the foot names Orc Warrior.
Rev: 1

### n920-buttons-everywhere · v0.0.920 · The new buttons on every surface
Do: On **Tobin (level 1)**, open Get Under Its Skin on the sheet's Actions tab, in the HUD and in its roll dialog, then roll it against an **Orc Warrior** and look at the chat card; open Tumble too.
Expect: Every button inside a text has the chat card's look: the icon in its own cell, the label level with the words around it, nothing cut.
Do: Click a button's icon, then a button's name.
Expect: The icon uses it and the name opens what it names, as before.
Do: Look at one of them in Light.
Expect: The same look.
Rev: 1

### n916-weapon-column · v0.0.916 · A Boon of one weapon, under it
Setup: **Tobin (level 1)** wields only his Dirk, next to an **Orc Warrior**, with **Aveline (level 1)** on its other side.
Do: Target the Orc, use Basic Attack and look at the two columns.
Expect: "Flanking" sits under the Dirk in hand, and "Doomed: You are Engaged" under the Dirk thrown. Each "Your roll" counts only what is above and under it, and "The roll" lists only what counts for both.
Do: Click "Flanking" under the first column, and roll.
Expect: The click strikes Flanking and lowers that column.
Do: Give him a Buckler in the other hand and open Basic Attack again.
Expect: The columns are Dirk and Buckler, "Off hand (Light)" is under the Buckler, and Flanking is back in "The roll".
Rev: 1

### n915-fireblood-try · v0.0.915 · Fireblood's Try it
Do: On **Kaela (level 1)**, open the Fireblood Feature, open its second rule and press Try it.
Expect: It starts with a Fire spell of 2 AP picked and says "Applies."
Do: Under "They use", pick Burning Ground.
Expect: It applies too ("has Path Fire").
Do: Pick Fire Bolt.
Expect: It fails only on its cost.
Do: Pick Basic Attack.
Expect: It doesn't apply. In none of the four does a line say unknown.
Rev: 1

### n915-save-window · v0.0.915 · A Save Action's roll window, shorter
Do: As **Kaela (level 1)**, use Blood Bloom on an **Orc Warrior** and open "Your side", "Their Saves" and "The damage".
Expect: No "Boons don't count; each Bane: 1 Boon on every Save" and no "each rolls ... against ...". The numbers are the same as before.
Do: Switch Nonlethal on, then open her Basic Attack's window and look at Nonlethal there.
Expect: No "your choice" on Nonlethal, in either.

### loh-line-distance · v0.0.915 · Lay On Hands' short button
Setup: Import **Durgan (level 1)** again. In combat, target an ally 5 or more squares away.
Do: Use Lay On Hands and look at the card's Setup.
Expect: The button reads "Advance 4" only (his Speed), and the rest is plain text: "squares in a straight line toward the target."
Do: Press the button.
Expect: It still opens the straight-line bar, and he moves up to 4.
Rev: 2

### n880-guard-ignored · v0.0.915 · The ledger names the Guard ignored, after Apply too
Do: When **Tobin (level 1)** hits an **Orc Warrior** that has Guard 5 with Gap Thrust (the Dirk) and the damage is applied, click the damage number.
Expect: It shows the dice only.
Do: Click the "=" beside Undo.
Expect: The full report: the dice, "Guard (all 5 ignored) 0", then what he takes.
Do: Hit the same orc with a normal Basic Attack and click its "=".
Expect: It shows "Guard −5" there.
Rev: 1

### rx7b-shriek · v0.0.880 · Goblin Shriek needs Line of Effect to the one who downed its ally
Do: When a goblin ally of the **Goblin Sneak** goes Down, with the Sneak in the open within 6 squares of the attacker.
Expect: Goblin Shriek is offered (Jeer against the attacker). It doesn't matter whether the Sneak sees the fallen goblin.
Do: When one goes Down with the Sneak behind a wall from the attacker.
Expect: It is not offered; the chat names why (no Line of Effect).
Rev: 2

### n880-hide-combat · v0.0.880 · Hide counts only the combat's creatures
Do: When the **Goblin Sneak** Hides in a combat while a token that isn't in the combat stands on the scene.
Expect: The Hide card and the Hidden marks list only creatures in the combat.
Do: Hide out of combat.
Expect: Every token counts, as before.

### last-gasp · v0.0.889 · Last Gasp: Dying Flare before the Evade
Setup: In combat, **Sylwen (level 1)** stands next to a **Grave Wisp**.
Do: Hit it with Darting Blade so it goes Down.
Expect: In this order: the damage card lands and the wisp is Down; Dying Flare goes off by itself (no Reactions window, no click), its card posts and its 1 Emanation hits Sylwen (her Save); only then does her Evade start.
Do: Use a Darting Blade that deals no damage.
Expect: The Evade starts at once.
Do: Have **Tobin (level 1)** Assess a second wisp and get a Tier 2.
Expect: It lists Last Gasp, which names Dying Flare.
Rev: 5

### fx5-zone-light · v0.0.750 · Once: a placed Zone and an applied light follow their edits
Do: Once, while **Kaela (level 1)**'s Burning Ground is on the map: double-click it, add a Difficult Terrain row, save.
Expect: The area takes the new row at once (its squares, origin and rounds stay).
Do: Once, while **Aveline (level 1)**'s Smite light is on: open the Effect from her dock, Bright 1 → 3, save.
Expect: The token's light grows to 3 squares of Bright light.
Rev: 2

### stack-two-auras · v0.0.779 · Two allies' same aura count once, without a flicker
Setup: Give **Aveline (level 1)** and **Durgan (level 1)** the same hand-made Aura Effect (an aura row giving an Effect "+1 Defense, Support" to allies).
Do: Stand **Sylwen (level 1)** in both and look at her dock.
Expect: One instance is faint, and her Defense is 1 higher, not 2.
Do: Walk Aveline away.
Expect: Nothing flickers in the dock, and the +1 stays.

### batch-b-motion-perf · v0.0.773 · Smooth pan with Reactions/Conditions/Light overlay & unified Reaction chime
Setup: Put 3 conditions on **Orc Warrior** (with Condition discs on), turn on the Light levels overlay, and trigger **Shield of Faith** on **Aveline (level 1)** so the Reaction arrow is live.
Do: Listen as the Reaction triggers.
Expect: The bronze Reaction chime plays.
Do: Pan the canvas and hover tokens.
Expect: It stays smooth, without the Reaction arrows flickering or the Light levels stuttering.
Do: Zoom.
Expect: The Reaction pin rescales cleanly.
Do: Turn "Hit and collision sounds" off and trigger a Reaction.
Expect: No chime.

### chain-save-crit · v0.0.785 · A Critical Save stops it, then the card folds
Do: When the **Ogre Chieftain** uses the test Save chain from the test chain-save on **Aveline**, **Durgan** and **Sylwen**, set the DC to 1 in Durgan's Save window (a total 20 over it is a Critical).
Expect: The head says "Chain stopped at 2". Durgan's row has the gold Critical pill and "Stops", Sylwen's is dimmed "Not reached". The last line reads "The chain stops: Durgan's Save is a Tier 3, a Critical."
Do: Damage and Apply every row.
Expect: The card folds to its head and the chips of those who rolled (Durgan's a Critical), as a finished Save card.
Do: Open the Encounter Log.
Expect: It says "stopped at Durgan".

## 6. Multi-Client & Dice So Nice

### n832-undo-shared · v0.0.832 · Undo is shared: the GM and the owner undo a creature's last move
Setup: A player logged in as **Sylwen (level 1)** (or a second browser), on her turn. Every undo must put her back where that drag started and give back its squares and AP, on both screens (her bar may take a moment on the player's screen).
Do: Have the player drag her 3 squares. As the GM, select her token and press Ctrl+Z.
Expect: The drag is undone on both screens.
Do: Have the player drag her again, reload the GM's page (F5), then press Ctrl+Z as the GM.
Expect: The undo after the reload still works.
Do: Have the player drag and press Ctrl+Z right after dropping.
Expect: It undoes the drag just made.
Do: Have a player who doesn't own her try to undo her move.
Expect: They can't.

### chain-save · v0.0.785 · A Save chain: one list, one Save at a time, in order
Setup: A fight with **Aveline**, **Durgan**, **Sylwen** and **Kaela** in it (Kaela's player logged out). On the **Ogre Chieftain** make a test Action (Traits Chain, Save, Power; a Body Save; Tier 1 2d6, Tier 2 1d6; the Chain field `["roll:critical"]`).
Do: Target the four and use it.
Expect: One head "Body Save · DC 14 · Chain 4 creatures", the Tier lines, "The chain stops on a Critical.", then one row a creature (no second "Chain" head, nobody twice), with one line between blocks. "4 Saves, top first" and one Begin, no Roll all.
Do: Reorder them on its card and click Begin.
Expect: The head says "Chain 2 of 4" while it runs. Each player gets its own Save window in the chosen order; the GM gets Kaela's.
Do: Look at the rows while it runs.
Expect: Only the row now has Roll ("X makes its Save."), and the waiting rows are dimmed.
Do: Roll each Save.
Expect: A rolled row shows its Tier, total, = and Apply. Each Tier's damage is rolled once.

### chain-order · v0.0.783 · The order: drag, arrows, remove, target again
Setup: **Tobin**'s chain card with several targets, with Tobin's player connected. Do every step as Tobin's player, then again as the GM. The numbers follow each change, for everyone.
Do: Drag the **Ogre Chieftain** to the top, then move it down one with its arrow.
Expect: The order changes for everyone each time.
Do: Remove the **Orc Warrior** with its cross.
Expect: Its row is gone for everyone.
Do: Target the Orc Warrior again and click the crosshairs.
Expect: It comes back last.
Do: Look at the card as a player who doesn't own Tobin.
Expect: No handles, arrows, crosses or Begin, only "Tobin sets the order, then begins."

### chain-begin · v0.0.783 · Begin: one window a creature, in order
Setup: Give the **Orc Warrior** an Effect "rolls against them, 1 Bane, only Tumble" (action:name:tumble). **Tobin**'s card, with his player logged in.
Do: Click Begin: Appeal.
Expect: One window at a time on the player's screen, "(link 1 of 3)" then "(link 2 of 3)", each against that creature's Appeal DC. Begin can't be clicked twice, and the order can't change any more.
Do: Open each window's Banes.
Expect: The Orc Warrior's has its 1 Bane, the others don't.
Do: Roll each window.
Expect: Each roll posts its card, and the chain card moves under it with the row's Tier and "total vs DC".

### chain-gm · v0.0.783 · The player logged out: the GM rolls
Setup: The test chain-begin again, with **Tobin**'s player logged out.
Do: As the GM, click Begin: Instinct.
Expect: The GM gets every window, each against that creature's Instinct DC.

### dsn-effects-wait · v0.0.756 · Blood Bloom with Dice So Nice (was also fx-save-vulnerable)
Setup: Dice So Nice on (it starts off: its settings, "Enable 3D dice"). A Vulnerable target if there is one.
Do: When **Kaela (level 1)** uses Blood Bloom.
Expect: No dice roll on use. A Vulnerable target's "Their Saves" reads "Vulnerable ▼N" once.
Do: Roll the target's Save.
Expect: Only the Save's dice roll, and its Effects appear after they land. The Save card's sum reads "Vulnerable ▼N" once.
Do: Press the card's Damage button.
Expect: Only now do the damage dice roll.
Rev: 2

## To automate
