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

### n1029-init-map · v0.1.12 · The short Initiative window and the map
Setup: Add four **Goblin Sneak**, one far off the screen. Start an encounter with every creature and open Initiative. Do it in Modern, then look once in Classic.
Do: Move the mouse over a goblin's row, then over a squad's.
Expect: Its token has a ring and its name, and the rest of the map is dimmed. A squad's two are joined and marked 1st and 2nd.
Do: Move the mouse over the row of the goblin off the screen, then click it.
Expect: An arrow at the edge points to it. The click moves the map there and opens its settings under the row.
Do: Click a token on the map.
Expect: Its settings open in the window.
Do: Press Build Squad, click two goblins, then press Done.
Expect: The window makes way for a bar at the bottom. The two are joined on the map, and one row in the window.
Do: Press Build Squad, click a goblin, then press Esc.
Expect: The window comes back and nothing changed.
Do: Press Roll.
Expect: The window closes and the map has no marks left.

### n926-look-classic · v0.0.960 · Classic's new tab pictures
Setup: Look on Classic. Open **Aveline (level 1)**'s sheet and an **Orc Warrior**'s sheet, in Dark, then in Light.
Do: Open each tab of both sheets.
Expect: Each tab's painted picture shows the same thing as in Modern (Spells a book, Notes a quill in an inkwell).
Rev: 4

### n986-weapon-look · v0.0.986 · The Weapon line, and the weapon's properties on the card
Setup: **Sylwen (level 1)** wields only her Dirk and **Durgan (level 1)** two weapons, one of them Thrown, both next to the **Orc Warrior**. Do it in Modern, then look once in Classic.
Do: Target the orc with Sylwen, open Basic Attack and click each choice on the Weapon line.
Expect: Nothing is rolled. The window stays in its place and the card follows the choice.
Do: Choose Dirk, thrown and roll.
Expect: The Dirk is thrown and leaves her hand.
Do: Click the result on the card, then one of the weapon's properties.
Expect: The rules page opens at that property.
Do: Open Durgan's Basic Attack and click Thrown in the weapon's column.
Expect: Only that column changes, and its Roll button says (thrown).

### n987-heckle-pick · v0.0.987 · Heckle's target, and the small windows
Setup: A fight: **Tobin (level 1)**, **Aveline (level 1)** and **Durgan (level 1)** near the **Ogre Chieftain**. Do it in Modern, then look once in Classic.
Do: Have the ogre use Great Sweep on two or more of them, and answer with Tobin's Heckle.
Expect: The question is in the HUD's Situational tab, with a picture for each target and the same numbers on their tokens.
Do: Click one of the numbered tokens.
Expect: The question closes and only the roll against that creature is Doomed.
Do: Use an Action of Durgan's that costs more AP than he has left.
Expect: A small window: "Use it anyway" in red at the left, Cancel at the right.
Do: End the encounter.
Expect: The small window shows the Momentum and three rows. One click answers.

### n990-order-glance · v0.0.990 · The turn order over the HUD
Setup: A fight with **Aveline (level 1)**, **Durgan (level 1)**, **Sylwen (level 1)**, the **Orc Warrior** and the **Ogre Chieftain**, begun, Turn order "In the HUD". Aveline selected. Do it in Modern, then look once in Classic.
Do: Look above the HUD's right pane and press Next a few times.
Expect: Who acts and its AP, then the next turns as pictures. Each number is that creature's AP; a gold line marks the next Round.
Do: Spend AP with Aveline, then with someone out of turn.
Expect: Their numbers go down at once.
Do: Hover a picture, then click it.
Expect: It behaves as its row in the Order tab: the token lights up, then is selected.
Do: Wait for a Reaction to be offered, with the Turn dock floating.
Expect: Nothing covers the glance; what stood above the HUD there is higher.

### n993-reaction-offer · v0.0.993 · When a Reaction is offered
Setup: A started fight: **Durgan (level 1)** and two **Orc Warrior**s, all adjacent. Durgan selected, the HUD's Reactions tab open. Look once in Classic too.
Do: Left click the word Always on Rebuke's line.
Expect: The panel opens over the line. A right-click on the line still opens the card.
Do: Press Never, then drag an orc one square.
Expect: The panel stays open after Never. The drag offers no Rebuke, and its line says Never.
Do: Press Only against, then click one orc's token on the map.
Expect: Both orcs wear the numbers of the panel's pictures. The picked one's ring stands out, and no token is selected.
Do: Click the empty map, then drag each orc one square.
Expect: The panel closes. Rebuke is offered for the picked orc only.
Do: End the fight and look at Rebuke's line.
Expect: It says Always again.

### fx10-editor · v0.1.3 · The Effect editor says what doesn't work
Setup: Make a world item, an Effect named Home Burn, and open its Effects tab.
Do: Add a rule: their Rolls deal 1d6 + @origin.powr more Fire damage.
Expect: Under the rule, a line says it can't be read, and names powr.
Do: Correct it to @origin.pow, press Try it, and pick **Kaela (level 1)**'s Fire Bolt.
Expect: The line is gone. Try it says the rule applies.
Do: Make a Feature with a rule that gives Guard 3.
Expect: Under the rule: Guard comes from an Effect, and to put the rule on an Effect the Feature gives.

### n1016-sheet-theme · v0.1.6 · Sheets follow Foundry's theme
Setup: Foundry's own theme on Dark.
Do: Open **Durgan (level 1)**'s sheet.
Expect: It is dark.
Do: Open the sheet's settings window (Configure Sheet) and save it with nothing changed, then open another character's sheet.
Expect: Both are still dark.

### fx11-worn-clock · v0.1.5 · Worn gear, and rounds by the clock
Setup: No combat running. Make a world item, a piece of gear named Home Boots, and drop it on **Tobin (level 1)**. Open the one on his sheet.
Do: Set "Gives its rules while" to Worn. On its Effects tab add a rule: Speed, 1, an increase.
Expect: The Inventory's Gear line has a button that says Carried. His Speed hasn't changed.
Do: Press the button and choose Wear it.
Expect: It says Worn, and his Speed is 1 higher.
Do: Change it to Held and hold it, then look at the hands in his Inventory.
Expect: The rule still counts. The hand tiles don't show the boots (a known gap).
Do: Give an **Orc Warrior** Blinded for 2 rounds, then move the game's clock 10 seconds.
Expect: Its time shows 1 round left. 10 seconds more end it.

### fx12-while-it-holds · v0.1.8 · Actions and lights that follow their rule
Setup: A fight with **Tobin (level 1)** and an **Orc Warrior**. Make two world items: a Feature named Home Rage and a piece of gear named Home Lantern, "Gives its rules while" on Held.
Do: On Home Rage add a rule: gives, drop the Action **Cinder Stride**, "The Action", only when Bloodied. Drop the Feature on Tobin.
Expect: The rule says "They have the Action Cinder Stride, while they're Bloodied." Tobin doesn't have the Action.
Do: Damage Tobin until he is Bloodied.
Expect: Cinder Stride is in the Granted area of his sheet, from Home Rage.
Do: Heal him.
Expect: It is gone.
Do: On Home Lantern add a rule: Senses, Token light. Drop it on Tobin and hold it.
Expect: His token sheds light.
Do: Put the lantern away.
Expect: His token is dark again.

### fx13-item-text · v0.1.13 · A class's magic, and an item as text
Setup: Copy the **Witch** class and the Action **Gap Thrust** into the world (Import), and open both.
Do: Read the Witch's Magic part, then press Edit and set her Paths to 2 and Veil to Always has.
Expect: The numbers and ticks change at once. Done shows 2 Paths, always Veil, and 1 to choose.
Do: On Gap Thrust press { }, then click "rollLabel" in the list and type a word.
Expect: The line is written and marked in the text. Save turns on.
Do: Press Save, then change "ap": 1 to "ap": "1".
Expect: It saved. Now its line is red, a message names it, and Save is off.
Do: Press Revert, then open the Paladin in the compendium and press { }.
Expect: The text can be read and not changed.

### n1031-fall-place · v0.1.21 · The turn order when a creature falls
Setup: A new encounter with **Aveline (level 1)**, **Durgan (level 1)**, an **Orc Warrior** and an **Ogre Chieftain**, started.
Do: In the orc's turn, take Durgan's Vigor to 0 and let Durgan collapse.
Expect: Durgan's picture moves to just before the orc, and it is still the orc's turn, on the HUD and in the tracker.
Do: End turns until Durgan's has passed. The Check is due at its end.
Expect: The Check comes first and the next creature can act without waiting. Nobody's turn is skipped or played twice.
Do: Heal Durgan so they get up, then play one more round.
Expect: Durgan keeps the new place, with one turn in the round and 4 AP.
Do: End turns to the next round. On the turn of the first of the two PCs, swap with the other before acting.
Expect: The two trade places and the other's turn starts. The first keeps the AP left for later in the round.

## Run 2: The HUD in a fight
Setup: A fight in the Modern look: **Aveline (level 1)**, **Durgan (level 1)**, an **Orc Warrior**, an **Ogre Chieftain** and two **Goblin Sneaks**. The first tests use this combat; a later test that names other creatures has its own Stage.

### n998-next-compact · v0.0.998 · Next turn on top, and shorter Reactions
Setup: The same fight, as the GM, Turn order "In the HUD". Do it in Modern, then look once in Classic.
Do: Press Next on the turn order above the HUD, then at the top of the Order tab, then at the top of the Combat tab.
Expect: Each one ends the turn, and the order moves at once. The acting creature's row has Swap only.
Do: Look at the right side of the turn order above the HUD, and at the AP numbers on its pictures.
Expect: Its edge meets the HUD's edge. The numbers are blue, as the AP pips.
Do: Hover each button at the top of the Combat tab.
Expect: Each says what it does, and its icon stands in the middle.
Do: Aveline has Judged the **Orc Warrior**. Hit **Durgan** and **Sylwen** with Cleaving Arc.
Expect: The Reactions window is one short block with Skip the rest and Cancel at its top. Aveline's Situational tab shows the Reaction with no sentence about its Trigger.
Do: Drag the Reactions window by its title, then press one of its top buttons.
Expect: The window moves with the drag, and the button works.

### n1001-drag · v0.1.2 · Dragging a held creature
Setup: The **Ogre Chieftain** beside **Durgan (level 1)**, in a combat, on the Ogre's turn. Give Durgan Grabbed with the Ogre as its source.
Do: On the Ogre's HUD, open the Situational tab.
Expect: "Holding Durgan", with a Drag button.
Do: Click Drag and start to drag the Ogre's token.
Expect: The area is about half as wide, and the ruler counts 2 a square.
Do: Drop it 2 squares away, with a turn.
Expect: Durgan follows its path and ends beside it, still held.
Do: Use up the Advance, or press End movement.
Expect: If the Ogre just left more than one square, Durgan's possible squares light up and a click puts him there. Drag goes off and he is still held.

### n956-token-size · v0.0.965 · Token pictures at the token's size
Setup: The same fight, Turn order "In the HUD", with **Ragde (level 1)**, **Tirza (level 1)** and **Durnik Hearthguard (level 1)** as the compendium has them (Dynamic Ring on, Subject Scale 1). Turn the **Ogre Chieftain**'s ring off, with Scale 2.
Do: Look at them in the Order tab and in the HUD (select one, target another), next to their tokens on the map.
Expect: Each figure fills its frame as it fills its ring on the map. What stands out of the ring there passes the frame's edge a little, with no square cut.
Do: Set Ragde's Subject Scale to 1.3.
Expect: He grows in the HUD as on the map.
Do: Set Turn order back to the strip, then attack with Ragde.
Expect: The same in the strip, the roll window and the chat card. Names, AP and Initiative numbers stay readable.
Do: Have Tirza use Lay a Hex on the ogre.
Expect: The mark's seal shows Tirza filling its ring.
Rev: 2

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

### fx10-trail-light · v0.1.3 · Cinder Stride's Trail, and a light that ends
Setup: A fight with **Kaela (level 1)** and an **Orc Warrior**. Drop the Action **Cinder Stride** (Actions compendium) on Kaela.
Do: Use Cinder Stride with Kaela and move 4 squares.
Expect: The squares left behind burn, for 2 rounds.
Do: Move the orc into the Trail, then to another of its squares.
Expect: It takes 2 Fire damage, once a round.
Do: Drop the Effect **Afterglow** (Effects compendium) on the orc, then play until it runs out.
Expect: Its token sheds light while Afterglow lasts, then none.
Do: Drop Afterglow on the orc again, then delete it from its sheet.
Expect: The token is dark again at once.

### n1014-fight-2-signs · v0.1.6 · The AP diamond and the Demoralize sign
Setup: A fight with **Durgan (level 1)** and two **Orc Warrior** within 5 squares. Do it in Modern, then look once in Classic.
Do: On Durgan's turn, look at the turn order over the HUD.
Expect: Each AP number stands upright on a blue diamond, like the AP pips.
Do: Demoralize one orc, then target it again.
Expect: A small round Demoralize sign, struck through, stands on its token.
Do: Target the other orc instead.
Expect: No sign on either.

### n1020-down-window · v0.1.7 · The Down window
Setup: **Durgan (level 1)** in a fight, his damage 1 under his Health Pool. Do it in Modern, then once in Classic.
Do: Deal him 3 damage and wait for the Dying Table's dice.
Expect: The Down window opens after the dice stop, with the Table's result at the top and two columns.
Do: Click ×, then press Escape.
Expect: The window stays.
Do: Click Keep fighting.
Expect: It closes, and Durgan is Desperate and Slowed.

### n1021-how-demoralize · v0.1.7 · How you Demoralize
Setup: A fight with **Tobin (level 1)** and two **Orc Warrior** 3 squares away.
Do: Use Demoralize on the orc.
Expect: A small window asks "How do you do it?": Look or gesture, Voice or noise. The roll window then shows the trait you picked.
Do: Give the other orc Deafened and use Demoralize on it.
Expect: No question; the roll window says Visual.

### n1023-one-window-look · v0.1.9 · One Reactions window when several creatures fall
Setup: A fight with **Kaela (level 1)** and four **Goblin Sneak**, two of them next to each other and 1 tick from Down.
Do: Put both Down with one Blood Bloom.
Expect: One Reactions window names both and asks each other goblin once, by its number. An arrow goes to each fallen goblin.
Do: Hover each row of the window.
Expect: The goblin with that number lights up on the map.

### n1015-ogre-line · v0.1.6 · The Ogre's moves and its Line
Setup: The **Ogre Chieftain** on open floor between pews; **Tobin (level 1)** beside its upper row, **Sylwen (level 1)** 3 squares away in its lower row.
Do: Use Crack the Ground and aim at Sylwen, then press E or click Start on the bar.
Expect: Start goes from 2/2 to 1/2, and the Line passes over Tobin and Sylwen.
Do: Drag the ogre 4 squares straight.
Expect: The ruler reads 4. If not, tell Claude and paste `game.twod12.rulerTrace()`: call it, drag, call it again.

## Run 3: The hex and the free square
Setup: A scene with a Difficult Terrain region at least 2 squares deep. On it: **Tirza (level 1)**, **Sylwen (level 1)** and an **Ash Acolyte**. Start the combat.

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

### n969-wolf-back · v0.0.969 · Move back, then the same way again
Setup: A fight with a **Wolf** on its turn. Difficult Terrain on two squares diagonal to it.
Do: Advance through both squares and on, 7 squares in all, with an odd number of diagonals. Note the squares left.
Expect: The movement uses exactly 7.
Do: Open its report, press Move back, then walk the same way.
Expect: The same 7, with no second Advance. Move back shows only in the open report.
Do: Place an area over a token and point at that token.
Expect: The area's tooltip shows.

### n989-pew-drag · v0.0.989 · A drag over the edge of a pew
Setup: The Burnt Chapel, a fight on Tobin's turn: **Tobin (level 1)** on the floor diagonal to a pew's corner square, **Kaela (level 1)** on the floor beside both squares.
Do: Drag Tobin that one diagonal onto the pew.
Expect: The ruler says 2 (1 more for the pew). 1 AP is spent and 3 squares are left.
Do: On an **Orc Warrior**'s turn, drag it from that pew square along the same diagonal, past Kaela.
Expect: It moves; no message about Kaela's space.

### n971-follow-through · v0.0.971 · Follow-Through by itself
Setup: A fight with a new **Thaugrim (level 1)** and an **Orc Warrior** next to him, on his turn.
Do: Trip the orc until a Tier 2 or 3.
Expect: Thaugrim gets Follow-Through with no button pressed. The card says "Follow-Through" beside the orc's name.
Do: Use Basic Attack on the orc.
Expect: The window counts 1 Boon from Follow-Through.

### n974-woven-seal · v0.0.974 · A Woven spell shows on its caster
Setup: A fight with **Tirza (level 1)** and the **Ash Acolyte** 3 squares away, on her turn.
Do: Cast Borrowed Pace on it until its Save is a Tier 1 or 2.
Expect: Tirza's token has a teal diamond seal with the spell's picture.
Do: Open her Situational tab, then end her turn and look again.
Expect: A Borrowed Pace row says "Held on Ash Acolyte" and the rounds left. End it is there on her turn only.
Do: On her next turn, press End it.
Expect: The seal, the row and the Acolyte's Effect are gone.

### n976-quick-study · v0.0.976 · Quick Study: the free Assess, then the lowest Defense
Setup: A fight with a new **Tirza (level 1)** and the **Ash Acolyte**, on her turn, with the Acolyte targeted.
Do: Use Quick Study.
Expect: The Assess window opens at once and costs no AP.
Do: Get a Tier 2 or 3 and pick a group. Then open Basic Attack against the Acolyte.
Expect: The window rolls against the Acolyte's lowest Defense and names it.

### n977-assess · v0.0.977 · Assess: one window, one card, and Other
Setup: The same fight, with the **Ash Acolyte** targeted.
Do: Use Assess until you get a Tier 2 or 3.
Expect: The window opens only after the dice stop, and shows the Acolyte's picture, the Tier and six groups.
Do: Pick Other, write a question and press Learn.
Expect: The roll's own card shows the question, with a field for your answer.
Do: Write an answer and press Enter.
Expect: The answer takes the field's place in the card.
Do: Assess the Acolyte again and pick Guard; then Assess it a third time.
Expect: The third window shows Guard as Known, with its numbers.

### n979-npc-hands-magic · v0.0.979 · An NPC's hands, Spells tab and who knows a spell
Setup: Import a new **Orc Warrior** and **Ash Priest** and place them with **Kaela (level 1)** in a combat. Give the Orc's token its turn.
Do: On the Orc's HUD, click a hand tile and draw the Spear into the off hand.
Expect: The menu opens above the tile. The Spear is drawn for 1 AP, and only this token changes.
Do: Open the Orc's Loot tab.
Expect: Each weapon says its hand, and the Spear's line says 2 Banes. The Where menu opens and works.
Do: On the Ash Priest's Builder tab, add a Path and raise it with +.
Expect: The Spells tab shows the new rank.
Do: Cast Fire Bolt with Kaela and open "Who knows the spell" under its card.
Expect: The Ash Priest knows the Path, Fire. The Orc knows nothing.

## Watch: Aveline and Durgan

### n928-faint-labels · v0.0.928 · Faint labels in Modern
Setup: Look on Modern, the sheet of **Aveline (level 1)** open and her token selected in a fight against an **Orc Warrior**. Do every step in Light, then again in Dark.
Do: Look at the HUD's Surge badge and the Vigor and Resolve bars.
Expect: Surge and the words on both bars are easy to read.
Do: Hover an Action's line in the HUD.
Expect: The Distance and [V/R] on that line are easy to read.
Do: Move the sheet's title bar over a bright part of the map.
Expect: The window's title and the sheet's Level line are easy to read, and the title bar is still see-through. Nothing moved.

### n984-orc-charge · v0.0.984 · The orc's Charge and Lingering in a fight
Do: Charge with an **Orc Warrior**, then press its Basic Attack on the Charge's card.
Expect: The roll window opens on Hamstringing Axe, with 1 Boon.
Do: Have a creature with Lingering play two turns, and swap in one of them.
Expect: One Lingering card a round, at the end of its own turn.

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

### n1026-stoke-pick · v0.1.11 · Stoke on Blood Bloom: choosing the creature
Do: With **Kaela (level 1)**, use Stoke, then Blood Bloom on two or more creatures.
Expect: The map asks which creature takes the dice, before any Save. Its damage has them; the others' hasn't.

### n1004-deafened-look · v0.1.4 · Deafened's ear, and its Bane in the roll window
Do: Give **Kaela (level 1)** Deafened from the condition window.
Expect: A crossed-out ear on her token and her sheet, easy to tell from Blinded's eye.
Do: Use Fire Bolt.
Expect: Deafened's 1 Bane has its own line; a Basic Attack has none.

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

### fx10-own-fire · v0.1.3 · Kaela's own Fire doesn't hurt her
Do: When **Kaela (level 1)** stands in her own Blood Bloom.
Expect: Its damage card shows Fire as Immune on her row, and Apply deals her nothing.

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

### n1032-swap-empty · v0.1.23 · Swapping with an empty place
Setup: A started fight with 2 of the players' creatures against 4 enemies; one of the two acts first and has used no Action.
Do: Press Swap on the acting creature.
Expect: A window lists the ally and "An empty place", each with who acts just before it.
Do: Pick an empty place.
Expect: The next creature in the order acts now. The first one has 1 AP less, is Frozen, and takes its turn at the new place in this round, once.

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

### n1031-check-player · v0.1.21 · A player's Dying Check and the end of the turn
Setup: A player connected with **Aveline (level 1)**, Dying, in a fight with an **Orc Warrior**. Dice So Nice on, if you use it.
Do: End Aveline's turn, and the player rolls the Check.
Expect: The orc's turn begins at once. When the Check is over, Aveline's EoT effects end and her AP come back, once.
Do: Aveline is Down and Unconscious, not Dying. Let 1 hour pass.
Expect: The player is asked which damage goes, Vigor or Resolve, and Aveline gets up with 1 Health left.

### n1030-init-player · v0.1.12 · The players' Initiative window
Setup: A player connected with **Aveline (level 1)**, and an encounter with her and two **Goblin Sneak**, one hidden.
Do: The GM opens Initiative and the player looks at their window.
Expect: It has one big Roll button and the party. "In sight" leaves out the hidden goblin and doesn't say who has rolled.
Do: The player presses Roll.
Expect: Their result replaces the button, and the GM's row for Aveline shows it.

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

### fx10-players · v0.1.3 · What a player's screen asks the GM's to do
Setup: Drop **Swing and a Miss** (Features compendium) on an **Orc Warrior** and switch its Escalation on in its sheet. Drop **Cinder Stride** on **Kaela (level 1)**. One player has **Thaugrim (level 1)**, another has Kaela.
Do: Attack the orc with Thaugrim, from the player's screen, until a Tier 1.
Expect: The orc's Escalation goes up by 1, once in the fight.
Do: Use Cinder Stride from the other player's screen.
Expect: The Trail is on the map for everyone.
