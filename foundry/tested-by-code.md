# Tested by code: checks that need nobody

The checks that a headless test answers before every release (since v0.0.949; the rule: the head of `to-test.md`). Same format as `to-test.md`. The test of each is
`foundry/twod12/tools/tests/checklist/<id>.mjs`, and `t637` runs them all; it fails when one is red or missing. When a card changes on purpose, change
the text here and its test together. What only a screen can show about them is in a Watch group of `to-test.md`.

## Tested by code

### n1027-init-list · v0.1.12 · The Initiative window's list
Setup: An encounter with **Aveline (level 1)**, an **Orc Warrior** and five **Goblin Sneak**.
Do: Open Initiative.
Expect: The goblins are numbered 1 to 5 and the nearest ones are paired. The sentence on top and the Roll button give the same number of rolls.
Do: Press Swap in a squad, then Roll.
Expect: The one now first leads, and both have its result. Every goblin keeps its number after the roll.

### n1028-build-squad · v0.1.12 · Build Squad's clicks
Setup: An encounter with four **Goblin Sneak**, an **Orc Warrior** and **Aveline (level 1)**.
Do: Click two goblins, Aveline, then one of the two again.
Expect: The two are a squad and the first one clicked acts first. Aveline is refused with the reason. The one clicked again is out and its partner waits.
Do: Click the orc, Undo, then a goblin, then another with Shift.
Expect: The orc joins with a warning. Undo takes it out. Shift adds a third.

### n1026-stoke-save · v0.1.11 · Stoke's dice on Blood Bloom
Setup: A fight with **Kaela (level 1)**, an **Orc Warrior** and two **Goblin Sneak**.
Do: Release 2 stacks into a Blood Bloom on all three.
Expect: One creature is chosen before the Saves, and the chat says which.
Do: Roll the Saves and the damage, the orc and a goblin on the same Tier.
Expect: The orc's damage has 2d8! Fire more. The goblin's hasn't.
Do: Roll the damage before the chosen creature has saved.
Expect: The dice wait for it.

### n1025-swap-line · v0.1.11 · The initiative Swap in the Encounter Log
Setup: A fight with **Sylwen (level 1)**, an **Orc Warrior** and **Kaela (level 1)**, in that order.
Do: On Sylwen's turn, swap with Kaela.
Expect: Kaela's turn opens with "Sylwen swaps initiative with Kaela (1A), now number 3". Sylwen has 1 AP less.

### n1024-tied-line · v0.1.11 · A straight line between two squares takes the cheaper one
Do: Drag from N8 to J7 with a pew on K8 and L8, then back.
Expect: 4 squares around the pew (5 when a diagonal was already walked this turn), never 1 more.
Do: The same on open ground, then with the pew's squares blocked.
Expect: Open: the ruler keeps your straight line. Blocked: it goes by the other side.

### n1022-one-fall-window · v0.1.9 · One window when several creatures fall
Setup: A fight with **Kaela (level 1)**, **Durgan (level 1)** and four **Goblin Sneak**, two of them 1 tick from Down.
Do: Put both Down with one Blood Bloom.
Expect: One Reactions window, "Goblin Sneak 1 and Goblin Sneak 2 go Down". Each of the two others is asked once, by its number.
Do: Use Goblin Shriek with one of them.
Expect: It is used once. The report names both falls.
Do: Open two moments of one Action at once, and answer both with the same goblin.
Expect: The second is refused, the chat says why, and no AP is paid.

### n1004-deafened · v0.1.4 · Deafened, [Auditory] and [Visual]
Setup: **Kaela (level 1)**, **Tirza (level 1)** and an **Orc Warrior** 3 squares away.
Do: Deafen Kaela, then use Fire Bolt, a Basic Attack and Demoralize on the orc; then Fire Bolt with Subtle (I).
Expect: 1 Bane on Fire Bolt, on its own line. None on the others, nor on her own Saves and Checks.
Do: Deafen Tirza and use Hexing Stare.
Expect: The orc's Save has 1 Boon.
Do: Read the cards.
Expect: Needling Word, Heckle, Rouse, Jeer, Howl, Roar and Word of Ash are [Auditory]; Feint is [Visual]; Hexing Stare is neither. Demoralize and Point Out say how each trait is gained.
Do: Set the orc's Hearing to 0.
Expect: It no longer hears Tirza.

### n1001-grabbed · v0.1.2 · Grabbed: out of Reach, the holder's own moves, Drag
Setup: **Durgan (level 1)** beside an **Orc Warrior** he has Grabbed, in a combat.
Do: Shove the orc out of his Reach, or walk him away without Drag.
Expect: Grabbed ends, with its Immobilized and Vulnerable.
Do: Turn on Drag, then move him.
Expect: Each square costs 2. The orc follows and is still held. A path too long, or over an [HT] area, is refused.
Do: Finish the Advance, then press Ctrl+Z.
Expect: The orc stays on the last square he left and Drag goes off; the undo takes both back.
Do: Drag it diagonally, around a turn, and with a second held creature.
Expect: The closest moves into each square he leaves. The other stays, or moves 1 square within his Reach.

### n999-help-an-ally · v0.1.0 · Break Free, Stand and Rouse on an ally
Setup: A fight with **Durgan (level 1)** Immobilized and **Kaela (level 1)** beside him, and an **Orc Warrior**.
Do: Kaela targets Durgan and uses Break Free: a Tier 1, then a Tier 2.
Expect: It rolls against the Action DC of what holds Durgan. Tier 1 changes nothing; Tier 2 frees him.
Do: Use it with the orc targeted, with Durgan out of Reach, and on herself.
Expect: Only her own Immobilized can be ended then.
Do: Target a Prone Durgan and use Interact, then Stand; use Stand with a Prone orc targeted, and with Durgan out of Reach.
Expect: Interact asks nothing. Stand ends his Prone; the orc's and an ally's out of Reach stay.
Do: Durgan is Vulnerable 2 and Daunted; Kaela uses Rouse with 1 AP, then with 2 AP; close a roll window; use it on an ally with neither.
Expect: He is Quickened 1. Each roll opens by itself with its Action DC and her higher Attribute; its Tier lowers or ends the condition. Closed, nothing changes; with neither, no roll. A Grabbed's Vulnerable stays.

### n998-next-and-compact · v0.0.998 · Next turn on top; Reactions without a footer or a sentence
Setup: A fight's turn order, seen by the GM, by a player on their character's turn and by a player on another's.
Do: Draw the turn order over the HUD, the Order tab and the Combat tab.
Expect: One Next in each for the GM and the player on turn, none for the other player. It stands after Previous turn; the acting row keeps Swap only; every button has its tooltip.
Do: Draw a waiting Reaction in the Situational tab and in the Reactions window.
Expect: No sentence about the Trigger; with one ally, their name. The window has no footer, and the GM's buttons are in its title bar.
Do: Change many things at once.
Expect: The HUD draws again 300 ms after the first change at the latest.

### n997-hidden-names-screen · v0.0.997 · A hidden name stays hidden on the whole screen
Setup: The fight of n994-hidden-names, two clients.
Do: As a player, be offered a Reaction by the **Orc Warrior**, target it, and open a window that names it.
Expect: The HUD, the window, the notices, the tooltips and the map's labels say "Creature". The buttons still work.
Do: Open a journal that names the orc.
Expect: The journal reads as it was written.

### n996-hidden-names-chat · v0.0.996 · A hidden name stays hidden in the Turn dock and the chat
Setup: The fight of n994-hidden-names, two clients.
Do: As a player, watch the **Orc Warrior** take its turn, hit **Durgan (level 1)** and end the turn.
Expect: The Turn dock, every card and every line say "Creature"; Durgan keeps his name. The card's buttons still work.
Do: As the GM, look at the same messages.
Expect: The orc's name everywhere.
Do: As the GM, type a message with the orc's name in it.
Expect: The players read what was typed.

### n995-one-window · v0.0.995 · One Reactions window for several creatures
Setup: **Aveline (level 1)** has Judged an **Orc Warrior**; **Durgan (level 1)**, **Kaela (level 1)** and **Sylwen (level 1)** are beside it.
Do: Hit Durgan and Kaela with one Cleaving Arc, and use Shield of Faith on Kaela.
Expect: One window, before any damage. Kaela takes 8, Durgan 15. The report has a line for each, and Undo gives each back its own.
Do: Do it again with Kaela too far away.
Expect: Her row is struck, "Too far", and can't be picked.
Do: Do it again with Kaela's Guard above the damage.
Expect: Only Durgan is asked about, as before.
Do: Hit Durgan and Aveline with one Area, and use Bear the Blow. Then undo Aveline's own damage.
Expect: Aveline keeps the half she took for Durgan.

### n994-hidden-names · v0.0.994 · A hidden name stays hidden in the turn order
Setup: A started fight with **Durgan (level 1)**, an **Orc Warrior** whose token shows its name to nobody, and an **Ogre Chieftain** whose token shows it on a hover. Two clients.
Do: As a player, look at the Order tab, the glance and the Combat tab.
Expect: The orc is "Creature"; the ogre and Durgan have their names.
Do: Look at the same as the GM.
Expect: Every name.

### n991-second-fight · v0.0.991 · The notes after the Kaela fight
Setup: **Durgan (level 1)** with his weapon in both hands, and an **Orc Warrior**.
Do: Use Rebuke on the orc's turn, then Trip on yours.
Expect: The Reactions message stays where it was; Trip's Tier isn't written on it.
Do: Click the weapon in the HUD.
Expect: "Both hands", and its properties by name.
Do: Bloody the orc and use its Blood for Blood.
Expect: Its button is Hamstringing Axe with 1 Bane.

### n989-pew-edge · v0.0.989 · A move over the edge of a pew costs what the ruler reads
Setup: **Tobin (level 1)**, **Kaela (level 1)** and an **Orc Warrior** beside a pew (Difficult Terrain), with the points Foundry adds at its edge.
Do: Drag Tobin two diagonals, then one more onto the pew; then back.
Expect: 5 squares, one Advance, none left; then 4 squares, one Advance, 1 left.
Do: Drag the orc diagonally off the pew, beside Kaela.
Expect: It moves for 1 square. A line through Kaela's own square is still refused.

### n986-flank-log · v0.0.988 · Darting Blade's Flanking, and the log's Flanking and Charge squares
Setup: **Sylwen (level 1)** with the bow in hand beside an **Orc Warrior**, **Tobin (level 1)** on the opposite side, **Aveline (level 1)**.
Do: Use Darting Blade on the orc.
Expect: 1 Boon for Flanking in the roll window and the roll; the log marks the orc as flanked.
Do: Use a Basic Attack, then Smite, with an ally opposite; then a Basic Attack with nobody opposite.
Expect: The log marks the first two as flanked, not the third.
Do: Charge with the orc from P6 to L6.
Expect: The log's line says P6 to L6.

### n985-charge-reason · v0.0.985 · Why an enemy can't be Charged
Setup: An **Orc Warrior** and **Sylwen (level 1)** on an open map.
Do: Start a Charge with Sylwen 2 squares left and 3 down of the orc.
Expect: "Too close": the clear line has only 2 squares before the axe reaches Sylwen.
Do: Put a wall between them with room to Charge.
Expect: "No straight line".
Do: Place Sylwen where the Charge needs exactly its maximum movement, then 1 square more.
Expect: Sylwen can be Charged, then "Too far".

### n987-pick-windows · v0.0.987 · Choosing one: a creature in the HUD, anything else in one compact window
Setup: **Tobin (level 1)**, **Durgan (level 1)**, an **Orc Warrior** and an **Ogre Chieftain** in a fight.
Do: Open a list, a confirmation and the Mastery question; use Basic Attack out of turn.
Expect: No second header. A list has its rows and Cancel; a confirmation has its button at the left and Cancel at the right end. "Basic Attack: not your turn" is red.
Do: Pick one of two targets of a held Action, as the GM and as a player who sees no names.
Expect: Pictures with names for the GM, pictures and numbers for that player. No window opens.

### n986-weapon-line · v0.0.986 · One Roll: in hand, thrown or Fists on the Weapon line
Setup: **Sylwen (level 1)** wields only her Dirk, next to an **Orc Warrior**.
Do: Target the Orc and open Basic Attack.
Expect: The card's Weapon line offers Dirk, Dirk thrown and Fists, on the Dirk; one Roll.
Do: Click Dirk thrown, then Fists.
Expect: Nothing is rolled; the Distance, the traits, the Tiers and the Banes follow each choice.
Do: Roll with the Fists chosen.
Expect: The attack and its damage are the Fists'; she keeps the Dirk.
Do: Move the Orc 6 squares away and open it again.
Expect: It opens on thrown; the Dirk in hand and the Fists are struck, with the reason.
Do: Fill her other hand and open it next to the Orc.
Expect: The Fists are not offered.

### n986-weapon-props · v0.0.986 · The weapon's properties in the roll's fold
Setup: **Thaugrim (level 1)** with his Mattock, next to an **Orc Warrior** in Mail with Guard.
Do: Attack it and click the result line.
Expect: After the total: Mattock and its properties, names only. Puncture is first and in ink.
Do: Attack with a Critical, then a target with no Guard, then look as a player from whom target details are hidden.
Expect: Vicious is in ink on the Critical; Puncture is quiet with no Guard, and for that player.

### n984-npc-basic · v0.0.984 · An NPC's Charge attacks with its own weapon
Setup: An **Orc Warrior** and **Sylwen (level 1)**.
Do: Charge with the orc and use the Charge's Basic Attack; then Blood for Blood.
Expect: The Charge attacks with Hamstringing Axe, never its Fists. Blood for Blood takes the one of its two Basic attacks that reaches.
Do: Drop its axe, then its spear too.
Expect: Only Barbed Javelin is left, then the Basic Attack card with its Fists.

### n984-turn-end · v0.0.984 · A turn ends once
Setup: **Sylwen (level 1)**, an **Orc Warrior** and **Durgan (level 1)** in a combat, Lingering on both PCs.
Do: End the turns one by one for two rounds.
Expect: Each Lingering deals its damage once a round, at the end of its creature's own turn, never at its start.
Do: Have Sylwen swap with Durgan at the start of her turn, then end the turns.
Expect: Nothing at the swap; hers once, at the end of the turn she waited for.

### n983-corner-step · v0.0.983 · A diagonal beside a wall
Setup: **Sylwen (level 1)** in the square just right of a wall, with "No cutting wall corners" on.
Do: Drag her one square diagonally away from the wall, up and then down.
Expect: Both are open, and the route is the one diagonal.
Do: Put a wall that ends at the corner point of that diagonal.
Expect: That diagonal is shut and the route goes around it; the others stay open.

### n980-save-senses · v0.0.981 · Your Senses and Cover on a [Save] Action with a target
Setup: **Tirza (level 1)**, an **Orc Warrior** 3 squares from her and a **Goblin Sneak**; **Kaela (level 1)** for the area.
Do: Use Hexing Stare on the orc while it is Clear, Obscured, Hidden or Unsensed to her, then while she is Hidden to it, both are Obscured, or she is Blinded.
Expect: Its Save has nothing, 1 Boon, Favored, a warning, nothing, 1 Boon, Favored, in the window and on the card.
Do: Put a wall that blocks two corners between them, and use Hexing Stare, then Anoint in Ash (**Ash Acolyte**, [Ranged]) from the same square.
Expect: Hexing Stare gives its Save nothing, Anoint in Ash 2 Boons.
Do: Place Blood Bloom on an Obscured orc and a Hidden goblin, then again with Kaela Blinded.
Expect: Nothing the first time; both Saves are Favored the second.

### n979-npc-ranks · v0.0.979 · An NPC's hands and ranks, and who knows a spell
Setup: **Orc Warrior**, **Ash Priest**, **Ash Acolyte**, **Kaela (level 1)** and **Aveline (level 1)**.
Do: Put the Orc's Spear, then its Handaxe, in the off hand and make a Strike.
Expect: The Loot tab says the Banes, the HUD names both hands, and the roll has the off-hand Banes.
Do: Read the ranks of each creature, then raise and lower the Priest's Fire.
Expect: The Priest has Fire 1 and Thaumaturgy 1 from its spell and never less; the Orc has none and no Spells tab.
Do: Cast Fire Bolt with Kaela and Anoint in Ash with the Acolyte.
Expect: Each card carries what the other side's creatures know, by their ranks. Only the GM's screen draws it.

### n978-dwarf-bulky · v0.0.978 · Heavy armor doesn't slow a Dwarf
Setup: **Durnik Hearthguard (level 1)**, **Thaugrim (level 1)** and **Aveline (level 1)**, each in their Heavy armor.
Do: Read their Speed.
Expect: Durnik and Thaugrim have Speed 4, a Dwarf's own. Aveline, a Human, has 1 less than her folk's.

### n975-wall-engaged · v0.0.975 · A wall stops Engaged and Flanking
Setup: **Sylwen (level 1)** next to an **Orc Warrior**; **Durgan (level 1)** and **Aveline (level 1)** apart.
Do: Open Sylwen's shot at the orc.
Expect: "You are Engaged (Doomed)".
Do: Put a wall between them and open it again.
Expect: No Engaged line.
Do: Put Durgan and Aveline on opposite sides of the orc, the wall on Durgan's side.
Expect: No Flanking: Durgan has no Line of Effect to it.
Do: Take the wall away.
Expect: They flank, 1 Boon.

### n972-log-facts · v0.0.972 · The log keeps the map and how each creature stood
Setup: **Sylwen (level 1)** and a Prone **Orc Warrior** 5 squares away, behind a wall that gives it Cover. The combat isn't linked to a scene.
Do: Shoot the orc.
Expect: The Action's line has both squares, the distance, the Cover, Prone, and what gave each Boon and Bane.
Do: End the orc's Prone.
Expect: The log says "Orc Warrior: Prone ends".
Do: Raise a wall, then end the encounter.
Expect: The archive has the map at the start, the map at the end and the system's version.

### n970-minions-whole · v0.0.970 · Every Minion counts its whole CV
Setup: The Encounter Builder with 4 PCs.
Do: Add 8 Goblin Sneaks.
Expect: The score is 20, Easy, with no note about half-price Minions.
Do: Make them 12.
Expect: The score is 44, Normal.

### n968-heat-haze-save · v0.0.968 · Heat Haze asks for an Instinct Save
Setup: **Ragde (level 1)** with his Fire Gate active and an **Orc Warrior** within 2 squares.
Do: Use Heat Haze's 1 AP Version.
Expect: The orc's Save is an Instinct Save against DC 13.
Do: Open the card of any other Save Action.
Expect: It names its Save's Attribute.

### n967-favored-odds · v0.0.967 · A Favored roll's odds at a very high Defense
Setup: Designer mode, a roll with a Modifier of 0 and a Critical row.
Do: Make it Favored against a Defense of 25.
Expect: The odds are 65% / 29% / 3% and 2% for the Critical.

### n964-cone-squares · v0.0.964 · A card's Cone: its squares, heights, walls and burning ground
Setup: **Kaela (level 1)**, an **Orc Warrior**, two **Goblin Sneaks** and an **Ogre Chieftain**. Blood Bloom's Area is set to Cone 5, Burning Ground's to Cone 3.
Do: Aim Blood Bloom to her right, then to a corner, then at her own square.
Expect: 1, 3, 5, 7, 3 squares; then 5, 4, 4, 3, 1; then nothing to place.
Do: Aim it at a goblin 1 up beside her, one 1 up 2 squares away, and the orc behind a wall.
Expect: The near goblin is Above, the far one hit, and the orc has no Line of Effect.
Do: Press R, then place it.
Expect: Over heads takes both goblins for 1 Bane. "In empty air" is never offered.
Do: Aim it with Kaela flying 2 up, then from the ogre.
Expect: Its heights follow her. The ogre's starts at one square.
Do: Use Burning Ground on the ground, 1 up and 2 up.
Expect: Its Zone covers the Cone's squares; from 1 up, not the one beside her; from 2 up nothing stays, and a notice says so.

### n962-save-cover · v0.0.962 · Cover on a Save Action is one creature's own
Setup: **Kaela (level 1)**, an **Orc Warrior** and a **Goblin Sneak** 5 to 7 squares from her, with a low wall in front of the orc.
Do: Place Blood Bloom so that both are in it and the wall is between its Point of Origin and the orc.
Expect: "Their Saves": the orc has 2 Boons from Medium cover, the goblin none. "Your side" gives nothing.
Do: Add 1 Bane under "Your side" and press Use.
Expect: The orc's Save has 3 Boons and the goblin's 1, in the window and on the card.

### n922-class-rules · v0.0.922 · Class rules on the Class sheet
Do: Open the **Kineticist** class item in View mode.
Expect: A **Class rules** section stands between By Stage and By level, with Complexity, how it plays, Gates, and what Channel Elements and Elemental Blast do.
Do: Switch it to Edit mode.
Expect: The rich-text editor is still at the bottom.
Do: Import a new **Ragde (level 1)** and look under By level.
Expect: Features has Channel Elements; Earth Gate has Elemental Blast (Earth) and Living Stone; Fire Gate has Elemental Blast (Fire) and Heat Haze.

### n936-classes · v0.0.936 · The Weaponmaster in creation; level 1 only
Do: Create a character (New character) with **Weaponmaster**, pressing nothing but the choices.
Expect: Body +1 and Instinct +1. It asks for Weapon Training (Master of One or Jack of Trades), 2 of 4 Fundamentals and a Skill Talent. Its Modifiers are fixed at Arms +2, Power +1.
Do: Create one with **Sorcerer: Fire Bloodline**.
Expect: Its Modifiers are fixed at Power +2, Arms +1.
Do: Open the **Paladin** and **Archer** class items.
Expect: Neither shows anything at level 2 or higher.
Do: Give **Aveline (level 1)** level 2.
Expect: She gains no card.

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

### n873-brutish-grip · v0.0.873 · Brutish Grip: Shove and Trip with both hands full, rolled with Signature
Setup: Give **Thaugrim (level 1)** Brutish Grip in his class window and a weapon in each hand (or one in both), next to an enemy.
Do: Use Shove.
Expect: No Release question. The dialog has "Roll · Body" and "Roll · Signature vs. Body".
Do: Use Trip.
Expect: No Release question. The dialog also has "Signature vs. Instinct".
Do: Roll one of them with Signature.
Expect: The roll uses his Signature Modifier against the Defense on the button, and adds nothing to the damage.

### n867-hold-the-hex · v0.0.936 · Hold the Hex extends everything one Witch Action gave
Setup: **Tirza (level 1)** has Riled the **Ash Acolyte** with Hexing Stare, then used Lay a Hex and Frays of Sleep on it (a Tier 1: Exhausted 1 and less damage).
Do: Use Hold the Hex on it.
Expect: The window asks "Which Action?" and lists Hexing Stare and Frays of Sleep with what each gave.
Do: Pick Frays of Sleep.
Expect: Both of its effects show one more round, Riled doesn't, and the card names both.
Do: Next round, use Hold the Hex on it again.
Expect: Only Hexing Stare's Riled can be extended, if it is still there. With nothing left, a warning says everything was already extended once.
Do: Later, move Tirza behind a wall (no Line of Effect to it).
Expect: A line for each extension says it ends.
Rev: 3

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

### n864-frays-less-damage · v0.0.982 · Frays of Sleep weakens every Strike, and Exhausted works on an NPC
Setup: With **Tirza (level 1)**, cast Frays of Sleep on an **Orc Warrior** until it gets Tier 1 on its Mind Save.
Do: Open the orc's sheet and click Speed.
Expect: The breakdown lists "Exhausted −1" under the Base, and the total is the Speed shown.
Do: Click Speed on its Token HUD.
Expect: The same breakdown and total.
Do: Cast it on the orc again, and let it get a Tier 2.
Expect: Its Strikes still deal 3 less damage, not 6.
Rev: 1

### n938-climbing · v0.0.938 · Climbing makes Actions Doomed
Setup: In a combat, choose Climb as the movement of **Sylwen (level 1)**'s token (Token HUD).
Do: Open Basic Attack's roll window on an **Orc Warrior**, and in it "The roll".
Expect: It shows "Climbing (Doomed)", on.
Do: Open the Climb Action's roll window.
Expect: It has no such chip.
Do: Drop the **Climb** Feature on her and open Basic Attack's window again.
Expect: The chip is gone.
Do: Remove the Feature, set her movement back to Walk and open Basic Attack's window.
Expect: No such chip.

### n938-shield-item · v0.0.938 · Raise Shield is an Item bonus
Do: Give **Durgan (level 1)** a **Round Shield** in his off hand, use Raise Shield, then hover or open his Armor Defense on the sheet.
Expect: It is higher by his shield's value.
Do: Open the Raised Shield Effect.
Expect: It reads "+1 bonus to Armor Defense (Item), times its value".

### n938-fading-twice · v0.0.938 · A Fading condition that comes twice
Setup: A combat, on the turn of **Kaela (level 1)**.
Do: Put Vulnerable 2 (Fading) on an **Orc Warrior**, then Vulnerable 1 for 3 rounds.
Expect: The orc has both. Vulnerable 2 counts: rolls against it have 2 Boons, never 3.
Do: End turns until Kaela's next turn has ended.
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
Expect: It rolls at once, and the card reads "vs In" with the orc's Instinct DC, not "AD".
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
Expect: "The roll" names Steady Draw, and the damage window offers 2dE on a Tier 2 or 3.
Do: Use it with a Dirk.
Expect: Neither shows.
Rev: 1

### n939-single-gate · v0.0.939 · Single Gate's Overcast rank and second use
Setup: Create a **Kineticist** with Single Gate and Fire. In combat with the Fire Gate active.
Do: Use Heat Haze's 1 AP Version three times.
Expect: The second use in the encounter has no warning. The third is marked spent and warns "Used twice this encounter".
Do: As the GM, set Fire to rank 2 and open Heat Shimmer's roll window at Escalation 4.
Expect: It lets you buy one stretch more with Fire than rank 2 alone gives.
Rev: 1

### n936-weaponmaster · v0.0.936 · Follow-Through and the Weaponmaster's lines
Setup: Import a new **Thaugrim (level 1)**, in combat with an **Orc Warrior** and a **Goblin Sneak**. The Bloodied orc is test n939-instinct.
Do: Trip the orc and get a Tier 2 or 3.
Expect: Thaugrim gets Follow-Through (Boon) by himself, against the orc.
Do: Use Basic Attack on the orc.
Expect: Follow-Through gives 1 Boon (Prone gives its own), and 1d4! more on a Tier 2 or 3. The Effect goes when his next Action starts or his turn ends, and the next window doesn't show it.
Do: Trip the orc again, but hit the goblin.
Expect: There is no Boon from it, and the Effect ends in the same way.
Rev: 3

### n885-ragde-notes · v0.0.942 · Channel Elements at the start, the Gate lock, the Stone Slab, the burning square
Setup: **Ragde (level 1)**, Earth Gate active, and an **Ash Templar** that is already Bloodied.
Do: Use Elemental Blast (Earth) on it until a Tier 2.
Expect: The card doesn't show the Bloodied line.
Do: Use it until a Tier 3.
Expect: The card shows Pushed 1.
Rev: 2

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

### n945-hud-card · v0.0.945 · A spell's card from the HUD
Do: Right-click Blood Bloom in **Kaela (level 1)**'s Token HUD, in Modern and in Classic.
Expect: Under the Flavor, the card shows the Path and the School with their ranks ("Fire 1 · Evocation 1"). No Magical and no Ranged trait. Each "+N Surge" starts its own line.
Do: Right-click a spell of **Tirza (level 1)**.
Expect: Its Path and School show in the same place, and it has no Magical trait.

### n916-weapon-column · v0.0.986 · A Boon of one weapon, under it
Setup: **Tobin (level 1)** wields his Dirk and a Buckler, next to an **Orc Warrior**, with **Aveline (level 1)** on its other side.
Do: Target the Orc, use Basic Attack and click Thrown in the Dirk's column.
Expect: "Flanking" sits under the Buckler, and "Doomed: You are Engaged" under the Dirk. Each "Your roll" counts only what is above and under it, and "The roll" lists only what counts for both.
Do: Click "Flanking" under the Buckler, and roll it.
Expect: The click strikes Flanking and lowers that column.
Do: Open Basic Attack again, the Dirk in hand.
Expect: "Off hand (Light)" is under the Buckler, and Flanking is back in "The roll".
Rev: 2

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

### n948-your-roll · v0.0.948 · "Your roll" lists what applies
Setup: **Tobin (level 1)** with his Dirk in hand.
Do: Open the cards of Basic Attack, Heckle and Hide on his sheet.
Expect: Your roll shows Dirty Fighting on Basic Attack, neither on Heckle, and Noisy on Hide.
Do: Put the Dirk away and open Basic Attack again.
Expect: Dirty Fighting is gone.

### fx10-cards · v0.1.3 · The cards whose behavior the Effects review changed
Setup: A fight with **Ragde (level 1)**, **Tirza (level 1)**, **Thaugrim (level 1)** and two **Orc Warrior**. Drop **Cinder Stride** (Actions compendium) on Ragde.
Do: Use Cinder Stride with Ragde and move.
Expect: One Trail on the squares left behind, for 2 rounds.
Do: Tirza gives an orc Crooked Step (2 rounds), then is Defeated.
Expect: It ends when it would have ended with Tirza standing.
Do: Put Cinder Mantle on a creature from two casters, with Power 1 and Power 4, in both orders.
Expect: Resist Fire 6 each time, from the higher Power.
Do: Thaugrim has Follow-Through about one orc and hits both with one Action, both on Tier 2.
Expect: Its 1d4! is on that orc's damage alone.

### n1010-ogre-line · v0.1.6 · A Large creature picks where its Line starts
Setup: The **Ogre Chieftain**, with **Tobin (level 1)** beside its upper row and **Sylwen (level 1)** 3 squares away in its lower row.
Do: Aim Crack the Ground at Sylwen from each square of that side.
Expect: From the lower one it takes her row; from the upper one, Tobin's square and Sylwen's. The placed area keeps those squares.

### n1011-ogre-steps · v0.1.6 · A Large creature pays its squares
Setup: The **Ogre Chieftain** on open floor.
Do: Move it 4 squares straight while Foundry prices each step 1 dearer.
Expect: It pays 4. A Medium creature still takes Foundry's price.

### n1012-after-fight-2 · v0.1.6 · Heckle, Reach (2), the Demoralize sign, Born to the Weight
Setup: **Durgan (level 1)**, **Durnik Hearthguard (level 1)**, **Thaugrim (level 1)**, **Tobin (level 1)** and an **Orc Warrior**.
Do: Use Heckle as a Reaction.
Expect: Its row waits for no damage; a Reaction that hits still does.
Do: Read "Reach (2)" at 2 and 3 squares.
Expect: In reach, then out of it.
Do: Demoralize the orc with Durgan, then target it.
Expect: The sign shows for Durgan alone, only while the orc is targeted.
Do: Give Thaugrim the Dwarf folk again, then the Human one.
Expect: One Born to the Weight, then none, and Heavy armor lowers the Speed.

### n1013-quick-shots · v0.1.6 · Quick Shots' Hindered
Setup: **Sylwen (level 1)** and an **Orc Warrior** in a fight.
Do: Use Quick Shots at 3 AP on each Tier.
Expect: The damage card gives Hindered (EoT) once, every time.

### n1017-see-and-hear · v0.1.7 · [Visual] and [Auditory] refuse who can't see or hear you
Setup: **Tobin (level 1)**, **Sylwen (level 1)**, an **Orc Warrior**, a **Goblin Sneak** and a **Wolf** in a fight.
Do: Give the orc Deafened and use Demoralize on it.
Expect: Its Hearing is 0. Only the look is left, so nothing is asked.
Do: Use Demoralize on the goblin, then again and close the question.
Expect: Asked once, and the roll has the trait picked. Closed, the Action isn't used.
Do: Give the orc Blinded too and use Demoralize on it.
Expect: Refused: it can neither see nor hear Tobin.
Do: Make Tobin Unsensed to the goblin.
Expect: An [Auditory] Action reaches it, a [Visual] one doesn't.
Do: Give Sylwen Deafened; Rouse her with Tobin, then use the wolf's Howl on both.
Expect: Rouse is refused. Howl leaves her out and says so.
Do: Give Sylwen Prone.
Expect: Slip Away can't be used, Snap Shot can.
