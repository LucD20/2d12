# Which file of `foundry/twod12/module/` does what

One line for each file, by what you are working on. **Search it (`grep -n -i 'WORD' foundry/module-map.md`), don't read it whole.** The file's own first comment says more: `head -c 1500 FILE`.
A new, renamed or deleted file: `node tools/maps.mjs` adds or drops its line (a new one goes under "Not placed yet": move it to its group and say what it does). t761 fails while the two differ.

## Start, settings, shared pieces
- `twod12.mjs`: the system's entry: registers the data, the sheets, the hooks, the settings and the tooltips
- `config.mjs`: TWOD12, the lists and constants: traits, damage types, colors, Stages, Paths and Schools
- `data.mjs`: the data models of every actor and item type, and the derived numbers (Defenses, Health, Speed)
- `util.mjs`: small helpers every file may use
- `socket.mjs`: the one router for messages between clients
- `levels.mjs`: Foundry V14 Scene Levels: whether two things are on the same level
- `coreui.mjs`: `game.twod12.coreUi()`: which of Foundry's names `styles/core.css` uses this Foundry has (v0.1.60)
- `theme.mjs`: the look (Modern, Classic) and the class that styles Foundry's own interface; dark or light, following Foundry's own color schemes
- `settingsui.mjs`: the settings' groups, which the 2d12 settings window lists; grouping inside Foundry's own window is the fallback
- `firstsignin.mjs`: the first sign in window: the automation levels and switches (GM), the Me settings, each with its example
- `autolevel.mjs`: the levels of automation, and for each of the twelve switches whether the system does it or a hand
- `byhand.mjs`: the switches off: what a card, a turn, a round or an area would do by itself waits as a line, and a click does it
- `settingswin.mjs`: the 2d12 settings window: Table and Me tabs, Quick setup presets
- `toolbox.mjs`: the 2d12 Tools drawer: the system's Token Controls buttons behind one button
- `hotbar.mjs`: dragging an Action to the hotbar makes a macro; the public helpers for macros
- `drag.mjs`: dragging items and effects between sheets and to the Items directory
- `refresh.mjs`: "Update from the compendium": brings the copies on sheets up to the current version
- `catalog.mjs`: `game.twod12.catalog()`: every option of the world and the compendiums, as links
- `perf.mjs`: `game.twod12.perfInfo()`: what keeps running on this client, to read a slow table
- `trace.mjs`: the debug record kept in memory for a playtest's Fail report
- `chatedges.mjs`: the left and right edges of the chat's messages, for the time bar and the Turn dock (v0.1.61)
- `clock.mjs`: the World Clock: its window, its quick bar and moving the time

## Rolls and their windows
- `roll.mjs`: rolling the 2d12 with Boons and Banes: Checks, tables, the dice, the Check cards
- `calc.mjs`: how Boons and Banes cancel, which Tier a total is, and the odds: Tier chances, average and expected damage
- `rollsource.mjs`: which Modifier an Action rolls with and what [Mod] adds to its damage
- `rollinput.mjs`: gathers what the roll window shows from what `actions.mjs` worked out
- `rolldlg.mjs`: the roll window's model and HTML
- `rollwindow.mjs`: the roll window itself: its state, its clicks, its answer
- `checkwindow.mjs`: the window a creature rolls its own Check or Save in
- `inline.mjs`: the @ chips in chat, cards and descriptions: @Check, @Save, @Damage and the rest
- `builder.mjs`: Create Button: builds an @ chip, copies it or sends it to the chat
- `typedmsg.mjs`: a message typed in chat that holds chips, drawn as a card
- `formula.mjs`: reads every number written as a formula, and the names a formula can use
- `refs.mjs`: a thin door to `formula.mjs` (hasNamed, evalExpr)
- `explode.mjs`: exploding dice (1d6!)
- `dicemerge.mjs`: dice of one type written together (2d6 + 1d6 reads 3d6); display only
- `critical.mjs`: what a Critical does: the card's Critical row, its damage and conditions
- `rollanim.mjs`: the roll and damage animation on the screen
- `rollaudio.mjs`: the roll's sounds made in code
- `riffs.mjs`: the recorded roll sounds (Guitar, Classic, Town drums, Arcade), one set for the players' rolls and one for the enemies'
- `leadcheck.mjs`: the Lead Check and Group Check prompt for the GM

## Actions: using one, its cost, its choices
- `actions.mjs`: using an Action from click to card: the cost, targets, Modifiers, the roll and what follows it
- `hooks.mjs`: the rules that change an Action as it is used: AP cost, Surge, Action lines, Evade squares
- `usage.mjs`: what a creature has already used: Frequencies and the three-Strike limit
- `once.mjs`: the one place that remembers a "once a turn, round, encounter or day" use of a rule
- `price.mjs`: an Effect as a cost ("3 Fury"), and X, the part of a price chosen on use ("X Surge")
- `counter.mjs`: how high a Reaction can Counter now (`@circle`), reaching 1 up (v0.1.42), Heighten counted, and the Heighten it opens with (`counterPicks`)
- `split.mjs`: Actions with Modes (Weapon or Power): which Version belongs to which
- `setup.mjs`: Setup: the movement made before the roll
- `freeuse.mjs`: @Use: an Action that lets you use another, and an Effect's granted use
- `basic.mjs`: puts the Basic Actions on every creature
- `basic-data.mjs`: GENERATED by `tools/gen-basic.mjs` from `book/cards/basic-actions.json`: never edit it
- `chainrun.mjs`: [Chain]: the links in order, the rolls, what stops it
- `orderstack.mjs`: an ordered list walked one row at a time (the start stack and [Chain] use it)
- `orderpick.mjs`: asks the order of several creatures before they are resolved one by one
- `assess.mjs`: Assess: the Check, its window and its card
- `helpally.mjs`: Actions that help an ally out of a condition: Break Free, Stand, Rouse
- `bounce.mjs`: @Bounce (Ricochet): a creature within N squares of the first target takes half its damage
- `objects.mjs`: @Place: an object put on the map (Ice Pillar), its Defense and its end
- `judge.mjs`: the Paladin's Judge
- `mark.mjs`: the mark an Action leaves on a creature (Mark Quarry, Judge)
- `marks.mjs`: the HUD's Marks entry: seeing a mark and removing it by hand
- `demoralmark.mjs`: the sign over a target you already used Demoralize on
- `blood.mjs`: a bloodline's stacks (Fireblood) and the Action that releases them (Stoke)
- `magic.mjs`: ranks of Paths and Schools, Overcast, what a class's magic opens
- `sustain.mjs`: [Sustained] spells: paying 1 AP to keep one going
- `spellknow.mjs`: who knows the spell that was cast

## Reactions
- `moment.mjs`: a Reaction offered when its moment comes; the message that lists them and how it resolves
- `offer.mjs`: when a Reaction is offered: Always, Never or Only Against
- `stackorder.mjs`: the order a Reaction stack resolves in
- `stackpanel.mjs`: the stack's panel at the right of the map
- `together.mjs`: one Action's damage on several creatures waits, so a Reaction is asked once
- `rxpick.mjs`: picking on the map which creature a Reaction is for
- `rxoverlay.mjs`: what the map draws while Reactions wait: arrows, paths, the trigger's square
- `rxreport.mjs`: the report of a resolved moment, under the attack's card
- `triggerfx.mjs`: the callouts at the left edge when something triggers
- `encstart.mjs`: Actions used at the start of an encounter, asked in the HUD (Judge)
- `startstack.mjs`: the start-of-the-encounter card: its rows in turn order

## Damage and Health
- `damage.mjs`: damage reaching a creature: Resist, Weak, Guard, thresholds, going Down, Minion ticks
- `ccdamage.mjs`: the damage message: posting it, Apply, Undo, Full / Half / Double, the damaged creature's choices
- `dmgdlg.mjs`: the damage window's model and HTML
- `dmgwindow.mjs`: the damage window itself: its state and its clicks
- `dmgcard.mjs`: the older damage card: a Save's damage already applied, and old several-creature cards; the rest is `ccdamage.mjs`
- `share.mjs`: halving and splitting damage (Bear the Blow)
- `dmglines.mjs`: the sheets' Damage block: Resist, Weak and Immune lines, adding and editing them
- `guard.mjs`: Guard N: what it takes before Health
- `statelines.mjs`: a card's Bloodied and Strained lines
- `states.mjs`: becoming Bloodied, Strained or Down, and the rules that answer it
- `down.mjs`: going Down: Desperate, Dying, Shattered, and their tables; an NPC dies or falls Unconscious
- `downwin.mjs`: the Down window's inside
- `breaking.mjs`: the Breaking Point (first time Bloodied or Strained)
- `healthboxes.mjs`: the numbers of Vigor, Resolve and Grit: what damage leaves, the states, a heal, a typed number
- `healwin.mjs`: the Rally and Heal windows, and applying healing
- `rally.mjs`: Rally Points and @Rally
- `rest.mjs`: Rest and Rough Rest: what each renews, and the window that chooses Sleep or Rest
- `sleep.mjs`: Sleep: what it renews; Exhausted and the hours without Sleep, from the world clock
- `damagelog.mjs`: the Damage Report window: who dealt how much
- `floattext.mjs`: the damage numbers and Effect names that rise from a token
- `impactfx.mjs`: slams, hits and shakes on the map, with their sounds
- `classicfx.mjs`: the Classic look's painted hits and numbers on the map

## Effects, conditions and rules on items
- `rulequery.mjs`: the one reader of `rules[]`: which rules hold for a creature, a roll or a moment
- `facts.mjs`: the facts a rule's `when` can ask about, and their names
- `mapfacts.mjs`: the facts measured on the map: Engaged, flanking, an ally or enemy near
- `passives.mjs`: rules on Features, Talents, weapons, armor, gear and folk, and when each host counts
- `affected.mjs`: which enemies an Action damaged, moved or gave a Condition to, counted as it lands
- `automation.mjs`: what a rule's settings do beyond Boons, damage and Defense; once a round
- `effects.mjs`: putting an Effect on, its duration, and the Boons, Banes and bonuses that Effects and rules give a roll
- `bonus.mjs`: bonus damage, less damage, and Effects that end when they are used
- `standing.mjs`: what a rule gives while it holds: known Actions, light
- `triggers.mjs`: rules that run when damage lands (Profane Judgment)
- `effectcopy.mjs`: rules that answer another creature gaining an Effect (Borrowed Pace)
- `extend.mjs`: @Extend: an Effect made to last longer (Hold the Hex)
- `unthreatened.mjs`: Effects that end when their origin stops threatening (Pressed)
- `attrmods.mjs`: rules that change an Attribute (Riled, Winded)
- `speedmods.mjs`: rules that change Speed
- `conditions.mjs`: what conditions do as play runs: AP lost, Lingering damage, the sight gate
- `condrules.mjs`: the pure half of conditions: what each blocks, Lingering, Shake Off
- `held.mjs`: Grabbed and Drag: who is held, moving together, letting go
- `fearline.mjs`: the line from a Frightened creature to its source
- `turnend.mjs`: whose turn ended, answered once for every rule at a turn's end
- `aura.mjs`: Auras: an area that follows its creature
- `zone.mjs`: Zones: a placed area that acts on who is inside
- `areafx.mjs`: what a Zone or an Aura does inside: heals, hazards, Difficult Terrain
- `trail.mjs`: a Trail: the squares a movement leaves (Cinder Stride)

## The Effect editor and the item code view
- `fxrules.mjs`: an Effect's rules: their types, words and checks
- `fxlines.mjs`: a rule as lines of the listing, and editing them
- `fxsheet.mjs`: the Effect's Details tab, drawn and wired
- `fxreaction.mjs`: the Reaction section of an Action's sheet, as a listing
- `fxcode.mjs`: a rule as its stored text, with its mistakes named
- `fxtry.mjs`: Try it: each line answered for the creatures picked
- `fxapplied.mjs`: editing an Effect already on a creature
- `fxsync.mjs`: what such an edit changes on the applied Effect
- `fxeditor.mjs`: the 2d12 tab in Foundry's own effect window
- `fxopen.mjs`: which window a click on an applied Effect opens
- `itemcode.mjs`: the `{ }` view of a whole item (GM)
- `itemkeys.mjs`: what that view says about each key: hidden, kept, old

## Cards, and writing an Action
- `cardmodel.mjs`: an Action card as one model, in the book's order; every place that shows a card starts here
- `cardlines.mjs`: one Version's lines, for the roll window and the chat
- `cardview.mjs`: the pure pieces of a card opened on a sheet
- `actioncard.mjs`: draws the card that opens in place on the sheets
- `artcard.mjs`: an Art's card, floating by what was clicked
- `preview.mjs`: Tier text, a weapon's card, Send to chat, the odds of a Check
- `actionsheet.mjs`: the Action item's Details tab
- `aftersteps.mjs`: "After the damage" as steps, and the order of events
- `gen.mjs`: the old generator's short codes ("1WB, 1d6MH") and Effects text read into parts and chips; Generate Weapon
- `genaction.mjs`: Generate Action: turns the text into an Action
- `gencard.mjs`: reads a card written as text, line by line
- `genwindow.mjs`: Generate Action's window

## Chat
- `chatcards.mjs`: the attack card, the Save card, the damage message and [Chain]'s list, drawn from the message's model
- `noroll.mjs`: the card of an Action with no roll
- `chatframe.mjs`: the speaker, the time and the trash bin inside the card
- `chatchips.mjs`: the lines between trait chips where a row wraps
- `chatscroll.mjs`: keeps the chat at its bottom when a card grows
- `sysmsg.mjs`: the look of the system's own short messages
- `followup.mjs`: an Action's follow-ups written into its card, not as new messages
- `weaponprops.mjs`: the weapon's properties on an attack's card
- `namemask.mjs`: hides a token's name from players in the chat and the Turn dock
- `ticker.mjs`: the Turn Log's lines (the old AP ticker)
- `turndock.mjs`: the Turn dock at the bottom of the chat: this turn's AP, Actions and Effects
- `enclog.mjs`: the Encounter Log: every Action, movement and damage, and its export
- `logfacts.mjs`: what the log keeps about an Action for the Ruler
- `mapexport.mjs`: the fight's map as text, kept with the log

## Combat: turns, Initiative, Escalation
- `combat.mjs`: AP and Reaction AP, the turn order, Swap, the start and end of turns
- `roundrules.mjs`: a round's rules as pure functions, shared with the SIM
- `escalation.mjs`: Escalation and Momentum
- `escblock.mjs`: the sheet's Escalation block and Granted tickets
- `initwindow.mjs`: the Initiative windows, GM's and players'
- `initmodel.mjs`: their pure model: rows, squads, sides
- `initview.mjs`: their HTML
- `initmap.mjs`: what they draw on the map; Build Squad
- `initcard.mjs`: the Initiative card in the chat
- `carousel.mjs`: the strip of portraits at the top, and the order model the HUD shares
- `tracker.mjs`: the Combat tab, wired to Foundry's tracker
- `trackerview.mjs`: the Combat tab's HTML
- `encounterbuilder.mjs`: the Encounter Builder and its score

## The HUD
- `hud.mjs`: the HUD at the bottom of the screen: which token, its models, its clicks
- `hudview.mjs`: the HUD's HTML: panes, tabs, the party strip, the turn order glance
- `hudmodel.mjs`: the first HUD's pure HTML; `hud.mjs` still takes its empty bar, its panel and its Saves
- `hudtop.mjs`: where the HUD ends, for what stands above it
- `hudhotbar.mjs`: the ten hotbar slots drawn inside the HUD
- `sitframe.mjs`: a question asked on the map as one fixed frame in the Situational tab
- `sitnames.mjs`: creatures as pictures in that tab, with a name only where the user may see it
- `leanbar.mjs`: the four corners to pick while Leaning
- `statbreak.mjs`: changed stats in color, and the click that shows what changed them

## Sheets
- `sheets.mjs`: gathers the sheet files, so imports stay the same
- `sheet-common.mjs`: helpers the sheets share
- `actor-sheets.mjs`: the PC and NPC sheet classes: context, clicks, drops
- `pcsheet.mjs`: the data of the new sheet layout, for the template
- `sheetmodel.mjs`: the sheet's pure pieces
- `actionrows.mjs`: the Actions tab's rows: chips, labels, groups and orders
- `loadout.mjs`: where each weapon, armor and gear is: hands, worn, carried, dropped
- `inventory.mjs`: the Inventory tab and the NPC's Loot tab
- `skillstab.mjs`: the Skills tab
- `healthview.mjs`: the two Health pictures of the side panel
- `statsyms.mjs`: Modern's symbols for stats and tabs
- `item-sheet.mjs`: the item sheet of every item type
- `itemview.mjs`: the pieces the Folk and Class sheets share
- `folksheet.mjs`: the Folk item sheet
- `classsheet.mjs`: the Class item sheet
- `npcbuildertab.mjs`: the NPC Builder tab
- `npcbuilder.mjs`: what is left of the old Builder: the Stage label, the CV tooltip
- `npcnumbers.mjs`: an NPC's ranks, ratings, roles and CV
- `npcbudget.mjs`: the Bestiary's numbers as pure functions, shared with the ruler
- `sensewindow.mjs`: the Senses window

## Building a character
- `createwin.mjs`: the character creation window, and the layout the Choices window reuses
- `choiceswin.mjs`: the one Choices window, opened from the Build tab and when a class is dropped on a character
- `outline.mjs`: cards under headings: the Build tab, the creation, Choices and class windows
- `classlevels.mjs`: a class's levels as sections, and what can be chosen in each
- `classwindow.mjs`: the class window at a level up, and applying a level; a dropped class's level 1 opens in `choiceswin.mjs`
- `folkwindow.mjs`: the Folk window
- `grants.mjs`: giving a Feature, a Folk or a Talent with everything it brings
- `talents.mjs`: a Talent's Category, Level and Prerequisites
- `modifiers.mjs`: the Arms, Power and Signature Modifiers of a character
- `pickwindow.mjs`: the small choose-one window every question uses

## Weapons, armor and Defenses
- `defense.mjs`: AD, WD and Attribute DC: which an Action rolls against and what it adds up to
- `armor.mjs`: wearing one armor at a time
- `hands.mjs`: Actions that need a free hand
- `fists.mjs`: Fists as a weapon everyone has
- `mastery.mjs`: weapon Mastery and Weapon Techniques
- `weaponrange.mjs`: a weapon's Range and Reach

## Movement
- `move.mjs`: movement wired to Foundry: the hooks, a creature's limits, the drag, what follows it
- `moverules.mjs`: what a square costs a mover, written once
- `moveplan.mjs`: one drag: refused or not, and its price
- `movepay.mjs`: who pays a movement: free squares, an Advance's, AP
- `movestate.mjs`: the movement kept on the combatant, and every update to it
- `toll.mjs`: a price asked before a movement starts (Crooked Step): the bar, the damage, the cut movement
- `moveseq.mjs`: which Move Action a movement belongs to
- `moveops.mjs`: what kind of move a token's update is (forced, its own, a step of an Action)
- `movearea.mjs`: the squares a movement can reach
- `pathfind.mjs`: the best way to where you are dragging
- `corners.mjs`: solid corners and straight lines
- `gridrules.mjs`: the grid's rules as pure functions for the SIM and the ruler; nothing in the system itself imports it
- `chargepick.mjs`: aiming a Charge or a straight Advance on the map
- `evadeafter.mjs`: an Action's own Evade, once its damage has landed
- `stood.mjs`: where each creature stood when a card's first movement button was pressed (`into:start`, `from:start`)
- `forcedmove.mjs`: Forced Movement: who, the order, the squares, Steadiness
- `forcedgeo.mjs`: its geometry
- `rulertrace.mjs`: `game.twod12.rulerTrace()`: what the ruler priced, step by step

## The map: areas, cover, range, marks
- `template.mjs`: grid areas (Emanation, Burst, Line, Cone): their squares, and placing one on the map
- `linearea.mjs`: the squares of a Line
- `regionshape.mjs`: Regions snapped to whole squares
- `areaplace.mjs`: height while an area is placed: the shape at each height and the live side view; the placing is `template.mjs`
- `areageom.mjs`: an area's geometry with height
- `areaheight.mjs`: the Area height window: whom an area hits
- `areapics.mjs`: that window's two pictures and its list
- `areavisuals.mjs`: the moving edge and particles of an area
- `zonetip.mjs`: the small card over a placed area
- `cover.mjs`: Line of Effect and Cover
- `heightcover.mjs`: the Cover height calculator, a side view by hand
- `lean.mjs`: Leaning: cover and sight from a corner
- `loe.mjs`: the Line of Effect lines to your targets
- `distance.mjs`: distances in squares, and Range bands
- `rangeoverlay.mjs`: the rings of weapon Range and threat
- `engaged.mjs`: Engaged
- `flanking.mjs`: threatening and Flanking
- `flankoverlay.mjs`: "Show flanking" on the map
- `mapmark.mjs`: the marks every map note shares: rings, pins, layers
- `mappick.mjs`: marking creatures on the map while a panel is open
- `pickbar.mjs`: the bar for a choice made on the map

## Sight, light and hiding
- `senses.mjs`: how one creature perceives another: Obscured, Hidden, Unsensed
- `senseneeds.mjs`: what each special sense needs of a creature
- `sensemods.mjs`: what the senses give a roll against a creature outside the roll window (Tumble, Break Free on an ally, Rouse)
- `traitreach.mjs`: whom a [Visual] or [Auditory] Action reaches
- `vision.mjs`: a token's vision, from its Senses
- `sightgate.mjs`: what the canvas shows, by the rules of light
- `modes.mjs`: Foundry's detection modes read as a list
- `light.mjs`: each square's light level
- `lightoverlay.mjs`: the light levels tinted on the map
- `lightlabel.mjs`: the scene's light level under the Darkness slider
- `lightradius.mjs`: a light's radius that fits the squares
- `hide.mjs`: Hide, Sneak, Seek, Point Out: from whom a creature is hidden
- `hidemark.mjs`: showing on the map to whom it is hidden

## Tokens
- `healthbar.mjs`: the token's Health bars (Vigor and Resolve over Grit), its state's crown and ribbon
- `healthshape.mjs`: the one drawing of the three Health bars, for the map, the HUD, the sheets and the Turn order (`<twod12-health>`)
- `hudhp.mjs`: the Token HUD's Vigor, Grit and Resolve boxes
- `statuspal.mjs`: the Token HUD's condition list, grouped
- `condstrip.mjs`: the strip that corrects a condition just put on
- `condline.mjs`: "Show conditions": the line under each token
- `tokenfx.mjs`: the condition icons on a token
- `tokenhalo.mjs`: those icons as discs around it
- `tokenpic.mjs`: a token's picture in lists, at its size

## The test checklist inside Foundry
- `checklist.mjs`: the Test checklist's bar and list
- `checkauto.mjs`: runs the automatic tests and stages creatures for the others
- `checkrecipes.mjs`: automatic tests, first set
- `checkrecipes2.mjs`: automatic tests, second set
- `checkrecipes3.mjs`: automatic tests, third set
- `checkstage.mjs`: scene setups written by hand for the tests that need special gear or states; `checkauto.mjs` stages the rest

## Not placed yet
- `places.mjs`: each creature's place in the turn order (book, Chapter 2): the first ones, the way back of one that fell, and "this turn" as a number that keeps (turnAt)
