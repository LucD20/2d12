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

### talent-groups · v0.0.590 · Skill is the one Talent group
Do: Open Aveline's class window at a level with a Talent slot, and her sheet's Talents.
Expect: The category filter offers "All categories" and "Skill" only; her playtest Talent shows under "Other".


### ui-cleanup · v0.0.587 · The UI branch's cleanup, merged
Do: Make a new world. Open Aveline's sheet (the Effects tab's dots, the Recovery tab: Sleep and Rest only), an Orc Warrior's sheet, Kaela's roll dialog for Strafe, a Save from War Howl (the Check window), a swap of Initiative (a system card), the Initiative card at a combat's start, and an archived Encounter Log's window ("Copy log"). Do it in the dark and the light scheme.
Expect: Everything looks as it did on v0.0.586: no unstyled element, no default Foundry button. The Initiative card's title sits left in its band (it was centered; the cleanup's one look for system cards). The archived log's "Copy log" button is a full-width outlined gold button.


## Hiding

## The HUD

### sit-frame · v0.0.591 · The Situational tab's questions: a title, larger words, buttons that stay put
Do: In a combat, with Kaela selected, use Evade (2 AP); then place Ogre Chieftain's Crack the Ground (Line 3) and move the mouse on and off the map; then use Durgan's Judge with no target. Do it in the dark and the light scheme.
Expect: Each question has a title line in bold ("Evade", "Crack the Ground" with "Line 3" at the right, "Judge"), its sentence and buttons at 12 px, every button 22 px tall. The Line's Cancel doesn't move when the mouse enters or leaves the map (the count's line is kept while empty). The button row is always the last row. The word "Situational" is in the serif font, small caps.
Rev: 1

### sit-off · v0.0.591 · An off button looks off
Do: Kaela uses Evade (2 AP); look at Undo before she moves. Then an Orc Warrior uses Relocate on a Goblin Sneak (Reposition): look at "Back a step" before a square is clicked.
Expect: Undo and Back a step are outlines in faint ink with no fill, in their usual place; after a move or a step they are filled and can be clicked.

### sit-pulse · v0.0.591 · The Charge's Basic Attack and a Granted use glow
Do: Durgan Charges an Orc Warrior until the "Charge · Basic Attack (1A)" entry shows in his Situational tab; then Kaela uses Slip Away (as a Reaction) so "Granted by Slip Away" shows.
Expect: Both entries pulse with a soft bronze glow (the Charge's in the purple urgent colors). With the OS's "reduce motion" on, they don't move. Tags ("Strike", "Reaction") are muted words at the right, not spaced capitals.

### sit-pictures · v0.0.592 · Creatures as pictures in a pick
Do: Durgan uses Judge with no target, with two Goblin Sneaks, an Orc Warrior and the Ogre Chieftain on the map; move the mouse over their tokens on the map. Then, as a player, do the same after setting the Ogre Chieftain's token to show its name to no one (Token config, Display Name: None). Then Aveline uses Tend with no target next to Durgan and Sylwen.
Expect: "Which creature?" lists the creatures in two columns, each row the token's picture (20 px), its number (the same as on the map) and its name; the token under the mouse on the map outlines its row; a click on a row picks it; Cancel at the right. As the player, the Ogre Chieftain's row shows only its picture and number (no name, no name on a hover). Tend: the same list ("You (Aveline)" among them).

### sit-names · v0.0.592 · Names that ping, Actions that open their card
Do: In the Judge question above, click the word "Judge" in its title. Then move a Goblin Sneak next to Durgan so his Rebuke waits in his Situational tab; click "Rebuke" and the Goblin Sneak's name in the sentence. Use Tab to reach them with the keyboard.
Expect: The names are plain text with a faint dashed underline (no button look, no hover text). "Judge" and "Rebuke" open their cards; the Goblin Sneak's name pings its token on the map. Tab reaches each one, Enter does the same.

### sit-urgent · v0.0.593 · Reactions at the pane's top, one sentence a moment, one question at a time
Do: Durgan uses Judge with no target (its question waits); then the Orc Warrior Strikes an ally next to Aveline, so she has two Reactions on that moment (Shield of Faith and Bulwark of Faith). Separately, Kaela uses Strafe (its movement asks) and, before moving, a second question comes (Durgan's Judge, asked from his HUD while she is selected, or a Push she must answer).
Expect: The Reactions are fixed at the pane's top above the question: one sentence ("Orc Warrior's Strike would damage Lana", the name pings it) with "Reactions" at the right, then one line per Reaction (its name opens its card; Use and Pass). The question scrolls under them; Use and Pass never scroll away. With two questions, only the first shows, the other as one muted line "Next: Judge, which creature?" under it; when the first closes, the next takes its place. A free movement's End move bar waits behind any other question.

### sit-rest · v0.0.593 · Granted, Prone, Marks and Hiding
Do: Kaela gets a granted use (Slip Away's Interact or Quick Shots); Durgan Prone and Grabbed; Durgan Judges the Goblin Sneak (Marks); Sylwen Hides from two creatures and targets a third.
Expect: Granted: "Interact 0 AP" with a 22 px stamp reading "Use" at the right (its block pulses). Prone: Stand and Break Free filled, the two Crawls outlined, in that order. Marks: "Judged" as plain muted text beside the name, not a button. Hiding: every row and the title 22 px tall; Unsensed and Hidden the same width in the rows and in Add.

### sit-squad · v0.0.592 · The squad's question in the HUD's middle panel
Do: As the GM, with Kaela selected, end her turn when the next turn is a squad of four or more Goblin Sneaks (Minions). Then try a squad of nine or more.
Expect: "Which one goes now?" opens in the HUD's middle panel (beside Kaela's bar), never in her Situational tab, as a two-column list of the Minions' pictures with their numbers and names; Cancel on the panel's bottom edge, in the same place with 4 or 8 Minions; with nine or more the list scrolls inside the panel. Kaela can be unselected while it is up.

### hud-order · v0.0.588 · The HUD's Action order
Do: Select Aveline. Look at her Actions tab and Basic tab; drag Smite onto another Action; reload Foundry; then right-click the Actions tab.
Expect: By default the Actions tab is by AP (Judge, 0 AP, first; then 1 AP, and so on; the same cost by name) and the Basic tab by name. The drag moves Smite there and it stays after the reload (only for you). The right-click puts the default order back.

### charge-auto · v0.0.588 · Charge starts its movement
Do: Durgan targets an Orc Warrior 5 squares away and uses Charge from the HUD.
Expect: The Charge's Line bar opens at once (no need to click the card's button).


## Starting a combat

### turn-tracker · v0.0.595 · The Turn dock is "Kaela's Turn"
Do: Make a new world and start a combat with Kaela and an Orc Warrior. In the Orc Warrior's turn, have Kaela use Overwatch. In Kaela's turn, open the dock above the chat input (its header), use Mark Quarry, then Advance (watch the dock while she moves), and have the Orc Warrior react if it can.
Expect: The header reads "Kaela's Turn", the round, 4 pips and "3/4" at her turn's start (the 4th pip faded). The first line reads "Started with 3 AP" and under it "4 at the start of the encounter; Overwatch (1R) in Orc Warrior's turn" (from round 2 on: "4 regained at the end of round 1"). Mark Quarry reads "−1" with its pips (one ringed); the Advance counts up "N of 6 sq" with a green dot while she moves; the Orc Warrior's Reaction sits where it happened, muted, "(its 1R)", with no pips. No "Turn start +0", no diamond after the pips, no "Guard (unused AP)" row. Heads in plain sentence case, the rounds as plain text. Dark and light both read.

### turn-end-line · v0.0.595 · The End of Turn line keeps the turn
Do: End Kaela's turn above (after her Actions); then put Slowed 1 on Durgan, have him use one 1 AP Action in his turn and end it with AP left.
Expect: "End of Kaela's Turn" folded reads "3 of 3 AP spent" (the AP she started with); opened, it lists every Action of her turn (not only "AP regained"), what ticked, her Effects, and ends "Regained 4 AP for the next turn". Durgan's reads "1 of 4 AP spent · 3 lost" (the lost in red) and ends "Regained 3 AP for the next turn (Slowed 1)"; his next turn's first line says "3 regained at the end of round N (Slowed 1)".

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

### trait-keys · v0.0.594 · Power, Projectile and Firearm under their own keys
Do: Make a new world (old worlds break on this version). Use Sylwen's Quick Shots, then unwield her Hunting Bow and keep only the Dagger, and use Quick Shots again; use Kaela's Strafe; use Aveline's Word of Radiance.
Expect: Sylwen's Quick Shots takes the Hunting Bow (never the Dagger) and, with only the Dagger, warns that it needs a wielded Projectile weapon. Kaela's Strafe takes her Recurve Bow. Word of Radiance rolls the Power Modifier against Ward Defense. In the roll dialog's card the traits read Projectile and Power as before (they now come in alphabetical order: "Arms · Projectile · Ranged ..."). No console error.

### trait-words · v0.0.596 · Projectile and Firearm in the text
Do: In a new world, use Kaela's Overwatch and read the Effect it gives her ("Overwatch (Weapon Attack)"); then unwield Sylwen's Hunting Bow, keep only the Dagger, and use Quick Shots.
Expect: The Effect's text says "[Ranged, Projectile] Weapon Attack" (never Shot); the warning reads "Quick Shots is a Projectile Action: it needs a wielded Projectile weapon (a bow or a crossbow)."

### rd-colors · v0.0.588 · Damage types and the Critical row in the roll dialog
Do: Open a Grave Wisp's Guttering Glance (Psychic) against Sylwen, in the dark scheme.
Expect: "Ps" shows in Psychic's own color in the Tier rows (not gold); the Critical row's [R] and dice are as light as the Tier rows' (not dark red and blue).


### ans-reload · v0.0.588 · A Reload Shot adds 1[D]
Rev: 1
Do: Give Kaela a Crossbow from the compendium (in both hands), target the Orc Warrior, open her Basic Attack and turn on the Reload shot chip; look at the Tier rows, then roll until a Tier 2 or 3.
Expect: Before the roll, Tiers 2 and 3 show "+1d4 Reload Shot" (the Crossbow's die) and the averages grow; Tier 1 (no die) shows none. The roll is Favored, with no Empowered. The chat breakdown shows the Crossbow's dice together in one block (2d4!), not a separate untyped die.
## Chat cards

### multi-card · v0.0.588 · A card of several targets
Do: Kaela Strafes three goblins (one Engaged with Durgan, for its Bane), rolls, then the damage. Before Apply all, target two other creatures and click the card's target button.
Expect: No "Doomed: the two lowest ..." line; each target's "AD 13 · 1 Boon · Doomed" has its words in color. One Apply all for the card, none for each Tier. The shared dice are larger. The target button is there after the damage: the card's rows and damage are rebuilt for the new targets (the damage is rolled again).

### states-text · v0.0.588 · Bloodied and Strained say what they do
Do: Make Durgan Bloodied and Strained; open his sheet's Effects tab.
Expect: Bloodied: Steadiness −1 and his space open to passing creatures; Strained: Speed −2 (minimum 1). No "No effect by itself".


## Conditions and their Tiers

## Movement

### sit-charge · v0.0.592 · The Charge's question
Do: Durgan uses Charge with no target, with an Orc Warrior 5 squares away, a Goblin Sneak next to him and the Ogre Chieftain 12 squares away (and one enemy behind a wall). Target the Orc Warrior (or click its row); if its line has a tie, click "Tie: Left" and press Tab. Then put an ally in the line and target again.
Expect: Title "Charge" (its card opens on a click) with "3 to 7 sq., then 1A" at the right; "Which enemy?"; every enemy a row: the ones he can't Charge faint, with "Too close", "Too far" or "No straight line" under them. Charge and the tie button outlined, Give up filled. Picked: the Orc Warrior's picture in a gold frame, "Run straight at it (3 to 7 squares), then a Basic Attack (1A).", Charge filled; the tie button reads "Tie: Left" and flips to "Tie: Right" (Tab too). Blocked: the tag "Blocked", "You stop after N squares...", Give up filled and Charge outlined but still "Charge" (no "Charge anyway"). No button moves.

### charge-end · v0.0.592 · Where the Charge ends, clicked on the map
Do: Durgan Charges an Orc Warrior 6 squares away. Look at the line, click a thin gold square on it 4 squares from him, then click it again. Repeat, but click a square under 3 squares, then press Charge without clicking.
Expect: The squares he may end on (from 3 squares on, before any block) have a thin gold outline; a click moves the gold frame and the faint portrait there (the map's plate says whether the Orc Warrior is in Reach); a second click on it makes the Charge, ending there (out of Reach: disrupted). A square under the minimum does nothing. Without a click, Charge ends on the first square in Reach, as before. Durgan stays selected.

### sit-evade-words · v0.0.591 · An Evade's words in the HUD
Do: Kaela uses Evade (2 AP); read the question, click Advance before moving. Then she uses Advance.
Expect: Title "Evade"; "Evade up to N squares." (no rule clause, no "Drag your token"); after Advance: "Advance up to N squares." (no "triggers reactions"). Her Advance: title "Advance", "Advance up to N squares.".
Rev: 1

### sit-crawl · v0.0.591 · Crawl, Tumble and Sneak in the HUD
Do: Make Durgan Prone and click Crawl 1 in his Situational tab; then (standing) Kaela uses Tumble.
Expect: Durgan's question: title "Crawl", "Crawl 1 square.", a muted second line "Your Crawl ignores Difficult Terrain.". Kaela's: title "Tumble", "Advance up to N squares.", its Special cut at two muted lines.

### sit-push · v0.0.591 · A Push's status line
Do: The Ogre Chieftain uses Backhand on Kaela (or Durgan Shoves an Orc Warrior); move the mouse over the squares, and over a wall.
Expect: Title "Kaela is Pushed up to 2 squares"; no small print. The gold line reads "Away from Ogre Chieftain" and, on a square, "Push 2 squares · Away from Ogre Chieftain"; never the Collision's damage (the map's plate shows it). The buttons don't move.

### sit-swap · v0.0.593 · The Evade's swap goes both ways, and locks once she has moved
Do: In a combat, Kaela uses Evade (2 AP). Click Advance, then Evade. Move her 1 square; then Undo (the button or Ctrl+Z).
Expect: End move filled, Advance and Undo outlined. Advance turns the movement into an Advance (the button now reads Evade, the sentence "Advance up to N squares."); Evade turns it back. After the 1-square move the swap button is off (an outline in faint ink, in its place); after the Undo brings her back to her starting square it is on again. Nothing moves.

### sit-path · v0.0.593 · The Push's path flips
Do: The Ogre Chieftain uses Backhand on Kaela (or Durgan Shoves an Orc Warrior); aim at a square 2 back and 1 to the side (a knight's move away), then click "Path: straight" and press Tab. Aim straight back.
Expect: A Push or a Pull shows a Path button after Rules. On the knight's-move square it reads "Path: straight" (the line goes straight back, then diagonally); a click or Tab flips it to "Path: diagonal" (diagonal first) and the map's line and landing redraw. Straight back (one line only) the button is off, in its place. A Slide or a Reposition has no Path button.

### sit-moveback · v0.0.591 · Move back's buttons
Do: Move a Goblin Sneak past Durgan so Rebuke is offered, then use Move back on the Reaction card when two squares can be chosen.
Expect: Title "Goblin Sneak", "Move back" at the right; "Back to where a Reaction could come:"; the choices in a 2 x 2 grid of equal buttons ("Rebuke · N sq.", "Where it started"), Cancel the last cell.

### evade-ally · v0.0.589 · An Evade through an ally's space costs nothing more
Do: Sylwen stands next to Kaela; Sylwen uses the Evade Action (Evade 2) and drags across Kaela's square to the square beyond.
Expect: Foundry's ruler says 2, the Evade's area includes the square beyond Kaela, the move is allowed, and no Advance starts after it. Ending on Kaela's square is still refused.


### lay-line · v0.0.588 · Lay On Hands moves in a straight line toward its target
Do: Durgan targets Aveline 4 squares away on a diagonal-and-straight path, uses Lay On Hands and drags his Setup's Advance off the line, then along it.
Expect: Off the straight line toward Aveline: refused ("that square is off the line"). Along it: allowed, at most 5 squares, never into her square.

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

### rx-back · v0.0.588 · Move back from the Reaction stack; its place
Do: Move a Grave Wisp next to Aveline so her Rebuke triggers.
Expect: The stack sits above the HUD (not over it). Its triggering row has a Back button: it moves the wisp back (Shift: to where it started), the squares refunded.

### triggered-bg · v0.0.588 · The "Triggered:" line on a card
Do: Let Aveline's Rebuke resolve on an Orc Warrior's movement.
Expect: The "Triggered: Aveline · Rebuke" block under the card has a solid background, in both schemes.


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

### minion-three · v0.0.585 · A Minion has 3 ticks
Do: Make a new world (or update the Goblin Sneak from the compendium). Place a Goblin Sneak. Kaela: Strafe it and two other enemies, getting a Tier 2 on the goblin; then a Basic Attack on it.
Expect: The goblin's sheet, HUD and token bar show 3 ticks. The Tier 2 removes 2: the goblin has 1 tick left and counts as Bloodied. Any damaging hit then puts it Down. The Encounter Log reads "2 ticks (of N damage)", then "1 tick".


### bp-log · v0.0.588 · A Minion's sheet reads Ticks
Rev: 1
Do: Open a Goblin Sneak's sheet.
Expect: Its header line reads "Ticks 3 / 3" (it read "Health 3 / 3"), above its Ticks bar.
## Windows
