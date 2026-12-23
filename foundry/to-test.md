# To test in Foundry: the running list

The one list of what Lucas looks at in Foundry. **Foundry shows it:** the world setting **Test checklist** (GM) puts up a bar with one run at a
time (Shift+K shows or hides it): the test's Setup, then its numbered steps, each Do with its own Expect under it; Pass / Fail / Skip. A Fail asks
what happened and keeps the console's errors; the bar's List has every run, the watch list and **Copy report** (paste it to Claude). The answers
are saved in the world.

**Short runs (since v0.0.949; Lucas, 2026-12-23: "100+ is quite a bit at once", then "Short runs"; why: `checklist-plan.md`).** A new check goes to
the first of these that fits:
1. **Code:** a number, a list, a wording, a refusal, what a window's HTML says. Write its headless test in `twod12/tools/tests/checklist/` (README
   there) and its text in `tested-by-code.md`; t637 runs them all before every release. It never reaches this list.
2. **A run** (`## Run N: name`, then the run's own `Setup:`): a fix of something Lucas reported, a new thing that would stop a playtest, or a look
   only he can judge. Put it in the run whose setup it shares. **At most 3 runs of 12 tests;** `build-checklist.mjs` refuses more. When they are
   full, move the least risky test to Watch, or wait.
3. **Watch** (`## Watch: who`): what shows itself when that creature acts in a playtest. The bar never asks about it: Lucas opens it from the List
   and reports only what looks wrong. **Claude closes it:** after a playtest where that creature did it and Lucas reported nothing about it,
   delete the test and say so in the review.
4. **With players** (`## With players`): what needs a second client or Dice So Nice; for a day when someone is connected.

**How Claude keeps it** (`foundry/twod12/tools/build-checklist.mjs` builds `foundry/twod12/checklist.json` from this file; t268 fails when they
differ):
- **Stage run** places the creatures that the run's `Setup:` names in bold; **Stage** does it for one test. Bold compendium names in `Setup:` and
  `Do:` are links in Foundry.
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

## Run 1: Windows and looks
Setup: A new world of this version, Look on Modern, Dark. On the map: **Aveline (level 1)**, **Durgan (level 1)**, **Sylwen (level 1)**, **Kaela (level 1)**, **Tobin (level 1)**, **Ragde (level 1)**, an **Orc Warrior** and an **Ogre Chieftain**.

### n948-build-drag · v0.0.948 · Select a card's text, drag its title
Do: On the Build tab of **Tobin (level 1)**, open Dirty Fighting and drag the mouse over its text.
Expect: The text is selected and the row stays where it is.
Do: Drag the row by its title, onto the row below.
Expect: The row moves there and stays there.
Do: Open an Action on the Actions tab and drag over its text, then drag its title to the hotbar.
Expect: The text is selected; the title makes a hotbar button.

### n948-windows · v0.0.948 · The class windows
Do: Open the Create window and go to the Class step. Press Vigor and Resolve, Left and Right, and the Attributes.
Expect: No button moves or changes width. No Armor Training on the class list, the class or the Summary.
Do: Open the **Paladin** class item, in View and in Edit.
Expect: No "From the rules every class shares" under By level.

### n948-stat-colors · v0.0.948 · Items don't color a stat
Do: Look at the Speed of **Aveline (level 1)** (Field Harness, Bulky) on the sheet and the Token HUD, then click it.
Expect: Speed 4 in the usual ink, no red. The breakdown still lists Bulky −1.
Do: Give her Slowed.
Expect: Speed turns red.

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

### n946-class · v0.0.946 · The Class sheet's rules
Do: Open the **Kineticist** class item (the class of **Ragde (level 1)**) in View mode, in Modern and in Classic, dark and light, and look at Class rules.
Expect: Complexity shows four gold stars and a faint fifth. The text is as wide as the tables. Gates and Channeling are plain headings with no grey bar. Dual Gate and Single Gate are two bullets.
Do: Look at the By Stage table.
Expect: Its heading has no purple band.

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

### n945-compendium-theme · v0.0.945 · Compendium items follow the color scheme
Setup: Foundry's Interface color scheme on Dark. If a sheet is wrong, note its name and what Configure Sheet says for Theme.
Do: Open from the compendiums a spell, a Talent, a weapon, the **Sorcerer** class, and **Kaela (level 1)**.
Expect: Every sheet is dark.
Do: Switch the scheme to Light and look again.
Expect: Every sheet is light.
Do: Give one item sheet its own theme (the sheet's menu, Configure Sheet) and switch the scheme.
Expect: That one keeps its own theme.

### n926-look-classic · v0.0.960 · The Classic look, Modern's new symbols
Setup: Open **Aveline (level 1)**'s sheet, an **Orc Warrior**'s sheet and the HUD. Do every step in Dark, then in Light.
Do: In 2d12 Settings (Look, cards and text) set Look to Classic.
Expect: The look changes at once, no reload.
Do: Open each tab of both sheets.
Expect: A bronze edge all around (outside the window, not cut), a leather title bar and name plate, painted icons on every tab, stat and Attribute; each tab shows the same thing as in Modern (Spells a book, Notes a quill in an inkwell).
Do: Move and resize a sheet.
Expect: The edge follows it.
Do: Start a fight, select Aveline, use Smite on the Orc and apply the damage.
Expect: The HUD has the same buttons in the same places, with nothing cut; a spent AP is an empty socket; the chat card has a bronze rim.
Do: Set Look back to Modern, both sheets still open.
Expect: Flat damage icons. Each tab and stat has a filled symbol with one bronze part, none missing or half drawn.
Do: Close the Orc's sheet and click through Aveline's tabs.
Expect: Her symbols stay whole. The tabs end Upkeep, Effects, Notes.
Do: Give Aveline a condition and open the Orc's sheet again.
Expect: Her Effects tab shows its count at the symbol's corner. The Orc's tabs end Loot, Effects, GM notes.
Rev: 3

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

## Run 2: The HUD in a fight
Setup: A fight in the Modern look: **Aveline (level 1)**, **Durgan (level 1)**, an **Orc Warrior**, an **Ogre Chieftain** and two **Goblin Sneaks**. The first tests use this combat; a later test that names other creatures has its own Stage.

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

### n963-combat-tab · v0.0.963 · The Combat tab like the Order tab
Setup: The same fight, as the GM. Open the Combat tab in the sidebar.
Do: Look at the list, then press Next a few times.
Expect: One list in turn order. The acting creature's row is open, with Move, Swap and Next, and moves down the list.
Do: Click the **Orc Warrior**'s row and press each button, then type 2 in its AP.
Expect: Hide, Defeated, Ping and Target work. The AP squares show 2.
Do: Right-click the row.
Expect: Foundry's own menu opens for that creature.
Do: Open a **Goblin Sneak**'s row, press Fold, then click the squad.
Expect: The squad becomes one row, then opens again.
Do: Double-click **Durgan**'s Initiative number and type 30.
Expect: He moves to the top.
Do: Press the gear.
Expect: Tracker Settings, Roll All, Roll NPCs and Reset Initiative.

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

### n956-token-size · v0.0.956 · Token pictures at the token's size
Setup: The same fight, Turn order "In the HUD". On the map, set **Ragde (level 1)**'s Dynamic Ring Subject Scale to 1.5, and turn the **Ogre Chieftain**'s ring off with Scale 2.
Do: Look at both in the Order tab and in the HUD (select one, target the other).
Expect: Each picture is as large in its frame as on the map. It passes the frame's edge a little and fades in a circle, with no square cut.
Do: Set Turn order back to the strip, then attack with Ragde.
Expect: The same in the strip, the roll window and the chat card. Names, AP and Initiative numbers stay readable.
Do: Have **Tirza (level 1)** use Lay a Hex on the ogre.
Expect: The mark's seal shows Tirza at their token's size, whole and centered in its ring.
Do: Give Ragde Prone and Vulnerable 2, then right-click each icon in the effects dock.
Expect: Prone goes. Vulnerable drops to 1, and the next right-click removes it.

### n957-hindered-x · v0.0.957 · Hindered with a value
Setup: The same fight, the **Orc Warrior** (Speed 5) selected, its Token HUD open.
Do: Click Hindered in the Token HUD's conditions.
Expect: The window says "with no value" and shows no number.
Do: Choose "with the value".
Expect: A number appears next to it, and the line at the bottom reads Hindered 1.
Do: Set it to 2 and press Apply.
Expect: The orc has Hindered 2 and its Speed is 3.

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

### n928-faint-labels · v0.0.928 · Faint labels in Modern
Setup: Look on Modern, the sheet of **Aveline (level 1)** open and her token selected in a fight against an **Orc Warrior**. Do every step in Light, then again in Dark.
Do: Look at the HUD's Surge badge and the Vigor and Resolve bars.
Expect: Surge and the words on both bars are easy to read.
Do: Hover an Action's line in the HUD.
Expect: The Distance and [V/R] on that line are easy to read.
Do: Move the sheet's title bar over a bright part of the map.
Expect: The window's title and the sheet's Level line are easy to read, and the title bar is still see-through. Nothing moved.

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

### n948-wheel · v0.0.948 · The painted pictures round the token
Do: Give **Durgan (level 1)** Prone, Dazed and Vulnerable from the token's right-click palette.
Expect: The wheel round the token shows the same painted pictures as the palette, readable at normal zoom.

### n946-gates · v0.0.946 · A Gate's Actions show with their Gate
Setup: Import a new **Ragde (level 1)**. In each step look at his sheet's Actions tab and at his Token HUD's Actions and Reactions.
Do: Look with no Gate active.
Expect: Channel Elements is there. Elemental Blast (Earth) and (Fire), Living Stone and Heat Haze are not, though the Build tab lists them.
Do: Use Channel Elements for the Earth Gate.
Expect: The sheet and the HUD change by themselves: they show Elemental Blast (Earth) and Living Stone.
Do: On his next turn, switch to the Fire Gate.
Expect: They show Elemental Blast (Fire) and Heat Haze instead.
Do: Delete the Gate's Effect.
Expect: All four are gone again.
Do: With the Earth Gate active, let an **Orc Warrior** hit him with a Strike.
Expect: The Strike still offers Living Stone.

## Run 3: The hex and the free square
Setup: A scene with a Difficult Terrain region at least 2 squares deep. On it: **Tirza (level 1)**, **Sylwen (level 1)** and an **Ash Acolyte**. Start the combat.

### n883-lay-a-hex · v0.0.950 · Lay a Hex makes the next spell a hex for Hold the Hex
Do: With **Tirza (level 1)**, use Lay a Hex, then Crooked Step on the **Ash Acolyte** until its Save is a Tier 1 or 2.
Expect: The Acolyte's token shows a violet seal with Tirza's picture.
Do: Next turn, use Hold the Hex on it and press Extend.
Expect: Crooked Step's curse lasts 1 round more.
Do: On another Acolyte, use Crooked Step without Lay a Hex, then try Hold the Hex.
Expect: No seal. Hold the Hex says it has no condition or effect from your [Witch] Actions.
Rev: 1

### n950-free-square · v0.0.950 · The ruler shows Cuir Bouilli's free square
Setup: Give **Sylwen (level 1)** the Cuir Bouilli, worn in place of her Buff Coat, next to the Difficult Terrain.
Do: On her turn, use her Evade's 2 AP Version and hold the drag 1 square into the Difficult Terrain, then 2.
Expect: The ruler shows a cost of 1, then 3.
Do: Drop her 1 square in, then hold the next drag 1 square deeper.
Expect: The Evade's bar went down by 1. The ruler adds 2 for the next square.

### n953-ah-line-cone · v0.0.958 · Line, Cone and Over heads in Area height
Setup: As GM, open Area height (2d12 Tools) and select no token.
Do: Press Line, and + until the size is 8.
Expect: A Line starts at a player's character. The list says who it hits.
Do: In the window's map, press on the **Ash Acolyte** and drag to **Tirza (level 1)**.
Expect: The Line now starts at the Acolyte and hits Tirza.
Do: Press Cone, set the size to 5 and drag around the Acolyte.
Expect: The Cone turns with the mouse: 1, 3, 5, 7, 3 squares in front, or 5, 4, 4, 3, 1 on a corner.
Do: Set Tirza's elevation to 3 squares, 2 squares in front of the Acolyte, and aim the Cone at her.
Expect: She is "Above", on the list and in the side view.
Do: Set her elevation back to 0 and press Over heads.
Expect: "1 Bane" shows beside it. She is "Below", and the Cone on the map is only a dashed outline.

### n961-over-heads · v0.0.961 · An area over heads and in empty air
Setup: **Kaela (level 1)**, with **Sylwen (level 1)** and an **Ash Acolyte** side by side within 6 squares of her. The Acolyte's elevation is 1 square. No wall near them.
Do: Use Blood Bloom, aim at the corner between the two and press Over heads.
Expect: The bar says "1 Bane". The side view shows Sylwen Below and the Acolyte hit.
Do: Press R until Level is chosen, then E until the height is 3 squares.
Expect: "In empty air" is ticked, and the bar says "1 Bane".
Do: Click "In empty air" off, then on again, and press Place.
Expect: The Bane goes and comes back. The roll window lists "In empty air", and the targets gain 1 Boon.

### n964-cone · v0.0.964 · An Action with a Cone
Setup: **Kaela (level 1)**, with **Sylwen (level 1)** 1 square in front of her and an **Ash Acolyte** 2 squares behind Sylwen. No wall near them. Open the Details tab of Kaela's Blood Bloom.
Do: Under An Area, set Shape to Cone. In the Version, set the Area's Size to 5.
Expect: The card reads "Area: Cone 5", with no Distance.
Do: Use Blood Bloom and move the mouse around Kaela.
Expect: The Cone turns with the mouse and always starts at one square next to her. Straight, its rows are 1, 3, 5, 7 and 3 squares.
Do: Aim it at the two and press Place.
Expect: Both have a gold ring while you aim. The roll window lists both under "Their Saves".
Do: Set Shape back to Burst and Size to 2.
Expect: The card reads "2 Burst" and has its Distance again.

### n963-combat-window · v0.0.963 · The Combat window and before the fight
Setup: The same scene, as the GM, in the Classic look. End the encounter, then open the Combat tab.
Do: Press New Encounter, add the three tokens and press Init.
Expect: Momentum 0 to 4, Init 3 and Begin are at the top. Init opens the Initiative window.
Do: Right-click the Combat icon in the sidebar.
Expect: The same list opens in a window with the bronze frame. Only our list shows, with nothing of Foundry's above or below it.
Do: Drag the window's corner to make it larger.
Expect: It resizes, and the list fills it.
Do: Begin, then change the AP in the window.
Expect: The sidebar's tab changes too.

## Watch: Aveline and Durgan

### n954-action-rows · v0.0.954 · Smaller Action rows
Do: Open the Actions tab of **Aveline (level 1)** and of the **Orc Warrior**, with Designer mode off.
Expect: Smaller names and AP chips, lower rows. The distance is quieter than the name; the Defense (AD) is bright and bold. No diamond after a name.
Do: With both sheets open, turn on Designer mode in the settings.
Expect: The diamonds show after the names at once, without closing a sheet.
Do: Click the AP chip of Smite on **Aveline (level 1)**.
Expect: The roll window opens; the chip is still easy to hit.

### n948-half-line · v0.0.948 · No "turned away" line
Do: Attack an ally of **Durgan (level 1)** and answer with his Shield of Faith.
Expect: The damage is halved and the Reactions report says it. No separate chat line says "takes half of the damage".

### n934-classic-hit · v0.0.959 · The hit and the numbers in Classic
Do: With Look on Classic, have **Aveline (level 1)** hit an **Orc Warrior** with Smite and Apply the damage.
Expect: A painted cut in a few held pictures; the token jolts and returns to its exact place; the number has a heart and breaks up at the end.
Do: Do it again with a Critical.
Expect: The number is gold and larger.
Do: Have damage go to the Resolve of **Aveline (level 1)**.
Expect: The number has a brain.
Do: Give the orc Hindered.
Expect: Its text rises well clear of the token and there is time to read it.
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

### n880-warn-mark · v0.0.915 · A card used against its Requirement shows a red ⚠
Setup: Look in dark and in light.
Do: When **Aveline (level 1)** uses Raven's Beak (the Mattock) against an **Orc Warrior** that isn't Prone.
Expect: The chat card has a small dull red ⚠ after its name, easy to see, with the reason on hover.
Do: Use it against a Prone orc.
Expect: No ⚠.
Rev: 1

### stack-two-auras · v0.0.779 · Two allies' same aura count once, without a flicker
Setup: Give **Aveline (level 1)** and **Durgan (level 1)** the same hand-made Aura Effect (an aura row giving an Effect "+1 Defense, Support" to allies).
Do: Stand **Sylwen (level 1)** in both and look at her dock.
Expect: One instance is faint, and her Defense is 1 higher, not 2.
Do: Walk Aveline away.
Expect: Nothing flickers in the dock, and the +1 stays.

### w949-paladin-looks · v0.0.949 · What code can't see: Lay On Hands' line, the Guard ledger
Do: When **Durgan (level 1)** uses Lay On Hands on an ally 5 or more squares away, press "Advance 4".
Expect: The straight-line bar opens, and he stops after 4 squares.
Do: When damage meets Guard, click the "=" beside Undo.
Expect: The Guard line is easy to find in the report.

## Watch: Kaela

### n931-area-air · v0.0.931 · A lasting area in the air, and one around a flyer
Do: With **Kaela (level 1)** place Burning Ground 1 square up.
Expect: The fire covers its 4 squares.
Do: Place it again 2 squares up.
Expect: A notice says nothing stays on the map.
Do: Set **Ragde (level 1)**'s elevation to 3 squares and use Heat Haze with a **Goblin Sneak** on the ground beside him.
Expect: Heat Haze's bar opens the side view, with the goblin Below and not a target.

### n938-stoke-resolves · v0.0.938 · Stoke's stacks go when the spell resolves
Setup: In a combat, **Kaela (level 1)** at 2 Fireblood stacks.
Do: Use Stoke, then Fire Bolt on an **Orc Warrior**, and watch her token's Effects while the roll plays.
Expect: Stoked goes when Fire Bolt is used; Fireblood 2 goes when its card is out.
Do: Roll the damage.
Expect: It has 2d8! more, and Kaela gains no stack.

### n945-lingering · v0.0.945 · Bleed is Lingering
Setup: Import a new **Kaela (level 1)** and an **Orc Warrior**.
Do: Open the Token HUD's status palette and give the orc Lingering.
Expect: The name and the drop icon read Lingering in the palette, on the token and on the sheet, with no broken picture.
Do: End the orc's turn.
Expect: The damage and the Save come as before.
Do: Apply it from a card's button.
Expect: The same name and icon.

### fx5-zone-light · v0.0.750 · Once: a placed Zone and an applied light follow their edits
Do: Once, while **Kaela (level 1)**'s Burning Ground is on the map: double-click it, add a Difficult Terrain row, save.
Expect: The area takes the new row at once (its squares, origin and rounds stay).
Do: Once, while **Aveline (level 1)**'s Smite light is on: open the Effect from her dock, Bright 1 → 3, save.
Expect: The token's light grows to 3 squares of Bright light.
Rev: 2

## Watch: Sylwen

### last-gasp · v0.0.889 · Last Gasp: Dying Flare before the Evade
Setup: In combat, **Sylwen (level 1)** stands next to a **Grave Wisp**.
Do: Hit it with Darting Blade so it goes Down.
Expect: In this order: the damage card lands and the wisp is Down; Dying Flare goes off by itself (no Reactions window, no click), its card posts and its 1 Emanation hits Sylwen (her Save); only then does her Evade start.
Do: Use a Darting Blade that deals no damage.
Expect: The Evade starts at once.
Do: Have **Tobin (level 1)** Assess a second wisp and get a Tier 2.
Expect: It lists Last Gasp, which names Dying Flare.
Rev: 5

### w949-sylwen-looks · v0.0.949 · What code can't see: Cuir Bouilli's Evade, the Weapon line's width
Do: When **Sylwen (level 1)**, in the Cuir Bouilli, evades next to Difficult Terrain.
Expect: The drawn area, the ruler and the Evade's bar agree, and the next drag is refused when too few squares are left.
Do: With a Dirk and the Recurve Bow in hand, look at the HUD's Basic Attack line.
Expect: The Distance is the part cut, and the Action's name is whole.

## Watch: Tobin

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

## Watch: Thaugrim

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

### w949-thaugrim-looks · v0.0.949 · What code can't see: Shove and Trip's buttons, the Dying window
Do: When **Thaugrim (level 1)**, with Brutish Grip and both hands full, uses Shove or Trip.
Expect: The dialog's Body and Signature buttons fit and read well.
Do: When he is Dying and takes the same damage to both pools.
Expect: The window asks "which Check" on his player's screen, with the question above its buttons.

## Watch: Tirza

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

### w949-tirza-looks · v0.0.949 · What code can't see: Hold the Hex's window, Borrowed Pace on the map
Do: When **Tirza (level 1)** uses Hold the Hex on a creature under two of her Actions.
Expect: The "Which Action?" window lists both, and the card names what it extended.
Do: When Borrowed Pace is on a creature faster than her, drag them both.
Expect: Her ruler has 1 more square of Speed, and its Speed is the same as hers.
Do: When Mind Needle's Strained line lowered a creature's Cover, open **Ragde (level 1)**'s roll at it.
Expect: His window shows the Cover one level lower.

## Watch: Ragde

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

### w949-ragde-looks · v0.0.949 · What code can't see: Heat Haze's uses and Saves
Do: When **Ragde (level 1)** uses Heat Haze's 1 AP a second time in an encounter, after its 0 AP.
Expect: The first use had no "Used this encounter" warning, the second has it.
Do: When he places it with "You too" on.
Expect: He gets his own Save on the map.
Do: When it is another creature's turn, switch the smoke off with the 0 AP.
Expect: No "not your turn" question.

## Watch: The Ash Cult and the Wolf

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

## Watch: GM

### n935-guitar · v0.0.959 · Guitar on the rolls
Setup: As the GM, with a second client open: on both, 2d12 Settings, Me, Sound, set Roll sounds to Guitar and save. Turn on the roll animation.
Do: Attack an **Orc Warrior** with **Aveline (level 1)** a few times and roll the damage.
Expect: Both clients hear a guitar note on each number and a riff on the result. The tally stays until the riff fades, and the riff isn't cut off.
Do: Have the orc attack her.
Expect: Its notes and riff are a darker set.
Do: Turn the roll animation off and attack again.
Expect: Only the result plays, after the 3D dice stop.
Do: On the second client, turn off Hit and collision sounds, then attack again.
Expect: The second client is silent.
Do: On the GM's client only, set Roll sounds back to Steel and leather. Turn the second client's Hit and collision sounds on again, then attack.
Expect: The GM hears the old sounds and the second client the guitar.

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

### w949-gm-looks · v0.0.949 · What code can't see: Hide, Goblin Shriek and the log's JSON
Do: When a **Goblin Sneak** Hides, or its ally goes Down.
Expect: The Hidden marks are on the right creatures, and Goblin Shriek is offered only with Line of Effect.
Do: After a fight, press JSON in the Encounter Log.
Expect: It copies, with the map in it and no console error.

## With players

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

### chain-save-crit · v0.0.785 · A Critical Save stops it, then the card folds
Do: When the **Ogre Chieftain** uses the test Save chain from the test chain-save on **Aveline**, **Durgan** and **Sylwen**, set the DC to 1 in Durgan's Save window (a total 20 over it is a Critical).
Expect: The head says "Chain stopped at 2". Durgan's row has the gold Critical pill and "Stops", Sylwen's is dimmed "Not reached". The last line reads "The chain stops: Durgan's Save is a Tier 3, a Critical."
Do: Damage and Apply every row.
Expect: The card folds to its head and the chips of those who rolled (Durgan's a Critical), as a finished Save card.
Do: Open the Encounter Log.
Expect: It says "stopped at Durgan".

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

### dsn-effects-wait · v0.0.756 · Blood Bloom with Dice So Nice (was also fx-save-vulnerable)
Setup: Dice So Nice on (it starts off: its settings, "Enable 3D dice"). A Vulnerable target if there is one.
Do: When **Kaela (level 1)** uses Blood Bloom.
Expect: No dice roll on use. A Vulnerable target's "Their Saves" reads "Vulnerable ▼N" once.
Do: Roll the target's Save.
Expect: Only the Save's dice roll, and its Effects appear after they land. The Save card's sum reads "Vulnerable ▼N" once.
Do: Press the card's Damage button.
Expect: Only now do the damage dice roll.
Rev: 2
