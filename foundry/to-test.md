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

### ui-cleanup · v0.0.587 · The UI branch's cleanup, merged
Do: Make a new world. Open Aveline's sheet (the Effects tab's dots, the Recovery tab: Sleep and Rest only), an Orc Warrior's sheet, Kaela's roll dialog for Strafe, a Save from War Howl (the Check window), a swap of Initiative (a system card), the Initiative card at a combat's start, and an archived Encounter Log's window ("Copy log"). Do it in the dark and the light scheme.
Expect: Everything looks as it did on v0.0.586: no unstyled element, no default Foundry button. The Initiative card's title sits left in its band (it was centered; the cleanup's one look for system cards). The archived log's "Copy log" button is a full-width outlined gold button.


## Hiding

## The HUD

### hud-range · v0.0.601 · The target's range in the HUD is the distance
Do: Select Sylwen and target an Orc Warrior standing next to her, then one diagonally next to her, then one with one empty square between them, then a Large creature (the Ogre Chieftain) next to her on its far side.
Expect: The target card in the HUD reads "1 sq", "1 sq", "2 sq", and "1 sq" for the adjacent Large creature: the distance Chapter 3 counts (adjacent is 1), the same as a weapon's Range band.

### sit-nohover · v0.0.597 · No hover name on a creature's picture
Do: Make Durgan Judge (the Judge question lists the creatures as pictures in his Situational tab); hover each picture.
Expect: No hover text appears ("Durgan" or any other name); the name is still written in the row.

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

### retarget-replace · v0.0.597 · Retargeting after the damage replaces the target
Do: The Orc Warrior throws its Barbed Javelin at Sylwen and rolls the damage. Before applying it, target only Aveline (untarget Sylwen) and click the card's target button.
Expect: The card names Aveline alone: its Tier against her Defense, the damage rolled again, one row "Aveline" with Apply and its own target button, and no stray "Aveline" line at the bottom. The Encounter Log's line reads "Barbed Javelin vs AV..." (Aveline, not Sylwen).

### foot-rule · v0.0.597 · One rule above a card's foot
Do: Sylwen uses Harrying Shot on a Bloodied Orc Warrior (its Bloodied line shows); look at the card before clicking Damage.
Expect: One thin rule between the Bloodied line and the footer (target name, Damage), not two in a row.

### ladder-gap · v0.0.597 · The Tier ladder under its Tier line
Do: Kaela makes a Basic Attack on a Grave Wisp.
Expect: The ladder bar sits just under the "Tier 2 · 16 · vs AD 13" line (a few pixels), not about a line's height below it. The word in the Tier pill is centered in it, up and down.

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

## Movement

### log-whole · v0.0.601 · The Encounter Log writes whole squares, and the last turn's AP
Do: In a combat, move an Orc Warrior with an Advance (a drag through a diagonal or two, and one through Difficult Terrain), then end the encounter in Sylwen's turn (End Combat, choose how it ended), and copy the Encounter Log's report.
Expect: The Orc Warrior's line reads "Advance N" with N a whole number (no "5.2"). Sylwen's last line ends with its "[AP n/4]" tag.

### dt-pieces · v0.0.599 · Difficult Terrain counted on every piece of an Advance
Do: On a map with a Difficult Terrain region (a ford), on the Grave Wisp's turn (Speed 6): drag it 5 squares to the ford's edge and drop it, then drag it on through the ford's 2 squares and 2 more. Then, on an Orc Warrior's turn, Advance from its button to the ford, then drag it through the ford with a second Advance.
Expect: The wisp's second piece costs 6 like the ruler's "(+6)": it pays a second Advance and the Situational tab says 1 square left (it said 2 or 3), and the area drawn after each drop has the ford's squares at 1 more. The Orc's second Advance counts the ford the same; an Evade into the ford is refused.

### charge-end · v0.0.592 · Where the Charge ends, clicked on the map
Do: Durgan Charges an Orc Warrior 6 squares away. Look at the line, click a thin gold square on it 4 squares from him, then click it again. Repeat, but click a square under 3 squares, then press Charge without clicking.
Expect: The squares he may end on (from 3 squares on, before any block) have a thin gold outline; a click moves the gold frame and the faint portrait there (the map's plate says whether the Orc Warrior is in Reach); a second click on it makes the Charge, ending there (out of Reach: disrupted). A square under the minimum does nothing. Without a click, Charge ends on the first square in Reach, as before. Durgan stays selected.

### sit-crawl · v0.0.591 · Crawl, Tumble and Sneak in the HUD
Do: Make Durgan Prone and click Crawl 1 in his Situational tab; then (standing) Kaela uses Tumble.
Expect: Durgan's question: title "Crawl", "Crawl 1 square.", a muted second line "Your Crawl ignores Difficult Terrain.". Kaela's: title "Tumble", "Advance up to N squares.", its Special cut at two muted lines.

### sit-swap · v0.0.593 · The Evade's swap goes both ways, and locks once she has moved
Do: In a combat, Kaela uses Evade (2 AP). Click Advance, then Evade. Move her 1 square; then Undo (the button or Ctrl+Z).
Expect: End move filled, Advance and Undo outlined. Advance turns the movement into an Advance (the button now reads Evade, the sentence "Advance up to N squares."); Evade turns it back. After the 1-square move the swap button is off (an outline in faint ink, in its place); after the Undo brings her back to her starting square it is on again. Nothing moves.

### sit-path · v0.0.593 · The Push's path flips
Do: The Ogre Chieftain uses Backhand on Kaela (or Durgan Shoves an Orc Warrior); aim at a square 2 back and 1 to the side (a knight's move away), then click "Path: straight" and press Tab. Aim straight back.
Expect: A Push or a Pull shows a Path button after Rules. On the knight's-move square it reads "Path: straight" (the line goes straight back, then diagonally); a click or Tab flips it to "Path: diagonal" (diagonal first) and the map's line and landing redraw. Straight back (one line only) the button is off, in its place. A Slide or a Reposition has no Path button.

### evade-ally · v0.0.589 · An Evade through an ally's space costs nothing more
Do: Sylwen stands next to Kaela; Sylwen uses the Evade Action (Evade 2) and drags across Kaela's square to the square beyond.
Expect: Foundry's ruler says 2, the Evade's area includes the square beyond Kaela, the move is allowed, and no Advance starts after it. Ending on Kaela's square is still refused.


### waypoint-creature · v0.0.588 · A ruler waypoint on a creature's square
Do: Kaela drags with Foundry's ruler, placing a waypoint on Aveline's square, and ends 2 squares past her.
Expect: The movement is allowed (only its last square can't be in a creature's space). Ending on Aveline's square is still refused.

### diag-area · v0.0.588 · The diagonal count in a granted movement's area
Do: Kaela Advances 1 square diagonally, then uses Quick Shots (its Evade 2 starts by itself).
Expect: The Evade's area counts her next diagonal as the second of the turn (2 squares): one diagonal step reaches, two don't.


## Reactions and Judge

### rx-combat · v0.0.588 · Only creatures in the combat react
Do: Place a second Grave Wisp outside the combat (not in the tracker) next to Durgan, start a combat without it, and move Aveline past both wisps. Then end the combat and move Aveline past an Orc Warrior.
Expect: Only the wisp in the combat is offered a Reaction. With no combat, nobody is.

### triggered-bg · v0.0.597 · The "Triggered:" line on a card
Rev: 1
Do: With Foundry's Interface scheme on Dark, have Durgan hit an Orc Warrior so that its Blood for Blood triggers and resolves. Then switch the Interface scheme to Light.
Expect: The "↳ Triggered: Orc Warrior · Blood for Blood" block under the card is dark like the card (no white background) under the dark Interface, and light under the light one.

### stack-title · v0.0.597 · The Reaction window's title whole
Do: Same as above: while the Orc Warrior's Blood for Blood waits in the Reaction window, read its row.
Expect: "Orc Warrior · Blood for Blood" is written whole, on two lines if it needs them, its "TOP · #2" tag and "−1 AP next" on its first line; nothing cut at either end.

### stack-drag · v0.0.597 · The Reaction window can be moved
Do: While a Reaction waits for Aveline (an Orc Warrior moving past her), drag the Reaction window by its title bar to the left of the screen. Let the moment resolve, then trigger another (move the Orc Warrior again). Then double-click the window's title bar.
Expect: The window follows the drag and stays where it was dropped, also for the next moment and after a reload (it is per client: the players' windows don't move). It can't be dragged off the screen. The double-click puts it back in its usual place, at the right above the HUD.

### rx-pass-strip · v0.0.597 · Pass clears the R? on the combat strip
Do: Move an Orc Warrior past Aveline so her Rebuke is offered (the strip shows "R?" on her portrait), then Pass.
Expect: The "R?" on Aveline's portrait goes at once, without anything else happening.


## Areas, light and Cover

### sit-area · v0.0.593 · Placing an area: one bar, no apply window
Do: The Ogre Chieftain uses Crack the Ground (Line 3): aim it where its line has a tie, click "Tie: Left", press Tab, then click Place. Then Kaela uses Volley (a Burst): move the mouse past its range, then back, and place it by a click on the map.
Expect: Title the Action's name ("Crack the Ground", its card opens on a click), "Line 3" or "3 Burst within 15 sq." at the right; the count ("2 enemies, 1 ally") or "Too far: 17 sq. (max 15)." in red on the sentence's line. The Line's tie is one button ("Tie: Left" / "Tie: Right"; Tab too). Place is off before aiming and while too far, filled otherwise; it places where the mouse last was. A Burst has no "You too" (everyone in it is affected). After placing, no window asks anything more.

### sit-youtoo · v0.0.593 · An Emanation around its user: "You too"
Do: The Orc Warrior (or Aveline with Word of Radiance) uses War Howl with allies of his around him. Read the bar, press Tab, press Tab again, then Apply. Repeat with "You too" on and Apply.
Expect: The area shown on the map and a bar in the Situational tab: title "War Howl", "2 Emanation" at the right, "Targets: ..." (names that ping), "No Line of Effect: ..." under it when a creature is out of it, then "You too" (off by default), Apply (filled) and Cancel. Tab or a click toggles "You too" (a gold box) and adds or removes him in the targets. Applied off: he isn't targeted; on: he is. No "Apply, not X / Apply, X too" window. Cancel (or Esc) applies nothing.

### area-engaged · v0.0.584 · An Area Action takes no Bane for a target Engaged with another
Do: Durgan stands next to an Orc Warrior. Kaela (level 2 Volley, or any Action with an Area) aims at a patch covering the orc; then Kaela uses a Basic Attack on the same orc.
Expect: Volley's roll dialog shows no "Engaged with Durgan (1 Field Bane)" row for the orc. The Basic Attack still shows it.

## Ending an encounter and resting

## The Encounter Log

### log-self-ap · v0.0.597 · No self-target, every turn's AP
Do: In a combat, as the GM, target a Grave Wisp itself and use its Pass Through (so it rolls against its own token). Later, end the fight during Durgan's turn (the last enemy falls in it), then copy the Encounter Log's report.
Expect: The line reads "Pass Through" with no "vs GW..." of its own. Durgan's last turn line has its "[AP s/4]" tag; no turn of the fight lacks one.

### bp-log · v0.0.597 · A Minion's sheet draws its ticks
Rev: 2
Do: Open a Goblin Sneak's sheet; click its ticks once (−1), then right-click (+1).
Expect: Its header line reads "Ticks 3 / 3". The ticks are three separate boxes (no single bar), the ones left filled in red, the lost one empty; the click and right-click still work on them. Dark and light both read.
## Windows
