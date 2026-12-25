# Terrain types: what else can ground do? (2026-12-25)

**The question (Lucas):** 2d12 has Difficult Terrain (each square counts 1 more) and Hazardous Terrain ([HT]: damage or a harmful condition; plus Deadly Hazards). "Greater Difficult Terrain" may come later. "Many games just have these two": is there anything else a difficult terrain could do? Which of it gives 2d12 real decisions at a low table burden? Should Difficult Terrain be written [DT]?

**These are other games' rules and other people's opinions. Lucas decides the rules: the shortlist holds candidates only.**

## What was read

Marks: [read] = the rules text itself was opened and read; [checked] = the page was opened through the fetch tool, which answers with short quotes; [lead] = seen only in a search summary; "not read" = the site refused, or it is my memory of the game.

- **Draw Steel** (steelcompendium.io/v2): Difficult Terrain and High Ground [checked]; the dynamic terrain entries Frozen Pond, Quicksand, Brambles, Lava, Archer's Stakes, Hidey-Hole, Pavise Shield, Tree of Might, Holy Idol [read].
- **Pathfinder 2e** (Archives of Nethys): Player Core p. 423, Terrain (difficult, greater difficult, hazardous, narrow surfaces, uneven ground, inclines) [checked]; GM Core p. 91, Ice [checked]; GM Core p. 37, travel speed [checked].
- **D&D 4e**, Player's Handbook, Chapter 9, "Movement and Position", heading "Difficult Terrain" [read, private copy]. The Dungeon Master's Guide (terrain categories, fantastic terrain) and DMG 2 (terrain powers) are not in the copy: [lead] and not read.
- **DC20** 0.10.5, "Difficult Terrain" and the spell enhancements that make it [read, private copy]. **13th Age 2e**, "Terrain" and "Pushing it", and the Ranger's Terrain Stunt [read, private copy].
- **D&D 2024** free rules glossary (Difficult Terrain, Climbing, Swimming, Crawling, Jumping) [checked]. **Lancer**: a fan copy of the core rules' page on difficult and dangerous terrain [checked]; the book itself not read.
- **Frosthaven** rulebook (a community copy): overlay tiles, jump, flying, push and pull [read]. Gloomhaven's wiki refused (not read).
- **Wargames:** Warhammer Fantasy 8th, Dangerous Terrain [checked]; Age of Sigmar 4th, the five terrain abilities (the publisher's article) [checked]; Kill Team (2024), terrain traits on Wahapedia [checked]. Warhammer 40,000's own rule was not found.
- **Video games:** Baldur's Gate 3 wiki: Surfaces, Ice, High ground [checked]. Into the Breach, Fire Emblem, XCOM 2 and Battle Brothers: [lead] only (their wikis refused). Wesnoth: not read (the manual's index only). Divinity: Original Sin 2: see `divinity-original-sin-2.md`.
- **Opinion:** Sly Flourish, "On Environmental Powers" and "Making Terrain Fun" [checked]; The Alexandrian, "Dynamic Terrain" [checked]. Paizo's and EN World's threads refused (403, 404): what the search tool said of them is [lead].
- **In the project:** `movement-positioning.md`, `movement-modes.md`, `destructible-terrain.md`, `corpses-as-terrain.md`, `elemental-surfaces-draft.md`; Chapter 3 (Movement, Forced Movement, Steadiness, Difficult, Hazardous and Obscuring Terrain, Cover); `rules-backlog.md`.

## Takeaways

1. **Most games do have only the two.** Draw Steel, D&D 2024, DC20, Lancer and 4e's Player's Handbook have "costs more" and "hurts" and nothing else in the core. What differs sits in single terrain entries (Draw Steel's Frozen Pond), in the GM's book (4e), or in the map (Frosthaven's tiles).
2. **A cost tax pushes creatures away; nothing in the core pulls them in.** Sly Flourish: "Too often we DM's focus on building terrain as a challenge to PCs" [checked]. The fix he and the wargames reach is ground worth standing on: high ground, an altar, a Place of Power.
3. **The effects that create decisions are about where a creature ends, not what a square costs:** sliding on (Frosthaven's ice, Draw Steel's Frozen Pond), falling Prone (PF2e, DC20, Baldur's Gate 3), a bonus for standing there (Draw Steel's high ground, Fire Emblem's fort).
4. **Forced movement and terrain are designed together in the games that use both.** Draw Steel's Frozen Pond adds the rest of a forced movement to its own push; Archer's Stakes deal 3 more damage to a creature force moved into them; Frosthaven's push ignores difficult terrain as 2d12's does.
5. **A second cost tier is rare, and where it exists it has a second job.** PF2e's greater difficult terrain costs 10 extra feet instead of 5, and an ability that ignores difficult terrain treats it as difficult terrain [checked]. The tier is what keeps terrain alive against the creatures that ignore the first tier.
6. **The knockdown effects all cost a roll.** PF2e (a Reflex save when hit on uneven ground), DC20's Freeze (an Agility Save on entering or starting a turn) and Baldur's Gate 3's ice (a Dexterity save) each add a save per creature per trigger. A computer hides that; a table pays it.
7. **Terrain a creature can change is the cheapest "dynamic terrain".** DC20: "A creature can spend 1 AP to clear 1 Space of this Difficult Terrain" [read]. Draw Steel gives its terrain Stamina per square. 2d12's own drafts (`destructible-terrain.md`, `elemental-surfaces-draft.md`) cover breaking and burning.
8. **On the complaints Lucas asked about, the evidence is thin.** No readable page says players forget difficult terrain, and none compares 3x with 2x in play. What was found: "Terrain is a spice. Too much difficult terrain, and the battle drags" (an EN World poster) [lead]; the arithmetic in "What greater tiers did" below is mine.

## Catalogue: what terrain does, by the lever it pulls

Load = what the table must track or roll. "None" means the square is read once, when it matters.

| Lever | What it does | Who does it | Load |
|---|---|---|---|
| Cost | Each square costs 1 more | 4e, Draw Steel, D&D 2024, DC20, Lancer, Frosthaven, 2d12 | Counting only |
| Cost, second tier | 2 more a square (PF2e greater difficult terrain); a quarter of the speed (Baldur's Gate 3's Plant Growth); climbing in difficult terrain costs 2 extra feet a foot (D&D 2024) | PF2e, BG3, D&D 2024 [checked] | A second value on the map |
| Cost by mover | The same square costs each unit type differently | Fire Emblem (forest 2 on foot, 3 mounted) [lead]; Wesnoth (not read); 4e's terrain walk [read] | A table by creature type: high |
| Cost at an edge | A low wall between two squares costs as difficult terrain to cross | 4e Player's Handbook [read] | None, but the map must draw edges |
| Stopping | Entering ends the movement or holds the creature | Draw Steel's Quicksand (slowed or restrained, save ends) [read]; Age of Sigmar's Unstable (can't end a move on it) [checked] | Quicksand: a roll; Unstable: none |
| Sliding on | Entering ice moves the figure 1 more hex the same way, again on each icy hex | Frosthaven [read] | None (no roll), but it chains |
| Sliding on, rolled | Entering without shifting: movement ends, then Push 1 to 3 the way it was going, plus what was left of a forced movement | Draw Steel's Frozen Pond [read] | A power roll per entry |
| Footing, knockdown | Uneven ground: off-guard, and hit or failing a save there means a Reflex save or fall Prone; ice is uneven and difficult | PF2e [checked] | A save per hit |
| Footing, knockdown | Ice: save or Prone on first entering in a turn or starting a turn there; ends on fire damage | DC20's Freeze [read]; BG3's ice [checked] | A save per creature per turn |
| Narrow surface | Balance to cross; off-guard; hit there, save or fall | PF2e [checked]; 13th Age's "dicey move" check [read] | A check to move, a save per hit |
| Risk instead of cost | Roll a d6 when rushing through; on a 1 take a wound | Warhammer Fantasy 8th [checked]; Lancer's dangerous terrain (check or 5 damage, once a round) [checked] | A roll per crossing |
| Defense, cover | Heavy undergrowth is greater difficult terrain that gives cover; a zone of difficult terrain that gives cover against ranged attacks | PF2e [lead]; 4e (a Player's Handbook power) [read] | None |
| Defense, tile bonus | Forest, fort, throne: avoid and defense for the unit standing there | Fire Emblem [lead]; Wesnoth (not read) | None on a computer; a lookup at a table |
| Height | An edge on abilities against a target whose whole space is below yours | Draw Steel [checked] | Needs "fully above" defined |
| Height | +2 to attack rolls from 2.5 m above, -2 from below; +20 aim; +10% to hit | BG3 [checked]; XCOM 2 [lead]; Battle Brothers [lead] | Height on the map |
| Which movements are allowed | A shift (4e), a Step (PF2e) or a shift (Draw Steel) can't enter difficult terrain; a jump ignores it; flying ignores every tile | 4e [read], PF2e [checked], Draw Steel, Frosthaven [read] | None |
| Forced movement stronger | 3 more damage when force moved into stakes; ice adds the unused forced movement to its push | Draw Steel [read] | None for the stakes |
| Forced movement weaker | Nothing found: no game read makes ground that resists a push | none | none |
| Direction, one-way | Stakes hurt only a creature entering from the front | Draw Steel [read] | A facing on the map |
| Direction, one-way | A belt moves the unit standing on it each turn; a slide carries a creature down | Into the Breach [lead]; 4e's fantastic terrain (not read) | A step each round |
| Sound, stealth | A cavity a creature can hide in at the end of its turn, with tunnels to others | Draw Steel's Hidey-Hole [read] | None |
| Sound | Nothing found: no game read makes ground noisy or silent to walk on | none | none |
| Changing in the fight | Destroying a square of ice leaves shallow icy water; each square has Stamina | Draw Steel [read] | Stamina per square |
| Changing in the fight | 1 AP clears a square; fire damage melts ice; a walker leaves difficult terrain behind | DC20 [read] | None |
| Changing in the fight | Forest burns when hit, sand turns to smoke, ice cracks then becomes water; events are shown a turn ahead | Into the Breach [lead] | High without a computer |
| Beneficial ground | A Place of Power lets a Hero cast or dispel there, at a risk; a tree grows fruit that strengthens whoever eats it; an idol gives the villain's side a die each round | Age of Sigmar [checked]; Draw Steel [read] | One marked square |
| Beneficial ground | A fort heals the unit that ends its turn there | Fire Emblem [lead] | A step each round |
| For one side only | "Difficult Terrain for creatures of your choice" in an aura or domain | DC20 [read]; 2d12's Zones (Foundry v0.0.327) | Who made it |
| Player-used terrain | A stunt or power the terrain offers: drop the rocks, tip the brazier | 4e DMG 2 (not read); 13th Age's Terrain Stunt [read]; Sly Flourish [checked] | A GM-written line per fight |

Notes on the table:

- **Players use terrain powers only when they are cheap.** Sly Flourish says players who know the action economy keep to their own powers, and advises a minor action for a terrain power [checked]. In 2d12 that means 1 AP or inside an Advance, never a whole turn.
- **The Alexandrian argues against terrain tags** and for "realistic, detailed locations" the creatures use logically [checked]. That speaks against a long list of terrain types and for a few rules the GM can attach to any ground.
- **Age of Sigmar cut its terrain to five abilities** (Cover, Impassable, Obscuring, Unstable, Place of Power) [checked]; Warhammer Fantasy 8th had grown from "2-3 pages of terrain rules" to 15 [lead]. Wargames move toward fewer types.

## What "greater" tiers did in play

- **PF2e is the only tabletop game read with a named second tier.** Speed 25 feet: 2 squares of difficult terrain, 1 of greater. Speed 30: 3 and 2. Speed 40: 4 and 2. The tier takes one square from most creatures (my arithmetic from the rule [checked]).
- **Its other jobs:** "You can't Step into difficult terrain" applies to both tiers; "ignore difficult terrain" lowers greater to difficult; travel speed is halved in difficult and cut to a third in greater [checked]. Paizo's forum has threads asking what it is and how its diagonals count ("What exactly is 'greater difficult terrain'?") [lead, not opened].
- **Stacking was closed off elsewhere.** 2d12: "A square is Difficult Terrain once, however many things make it so". 4e's larger creatures count the most difficult square only [read]. D&D 2024 lets cost stack once, for climbing, swimming or crawling in difficult terrain [checked].
- **In 2d12 the tier would do less than in PF2e.** At 3 a square (4 for a second diagonal), Speed 4 enters 1 square against 2 in Difficult Terrain; Speed 5: 1 against 2; Speed 6: 2 against 3; Speed 9: 3 against 4. The rule "you can always spend your entire Advance to move 1 square" already gives the 1.
- **So for any Speed near the usual ones, a 3x square reads "about one square an Advance".** A rule that says that outright has no arithmetic and treats Speed 3 and Speed 9 alike (candidate 2).

## Shortlist for 2d12 (candidates only)

Names are placeholders. "Covers it today" lists what the book already has, so nothing is built twice.

### 1. Slick ground (ice, oil, wet stone)

- **Rule:** "A creature standing on Slick ground has its Steadiness lowered by 1."
- **Decision:** fight on the ice to throw enemies farther (more Collision damage, a longer reach to a Hazard), and be thrown farther yourself; a creature with Steadiness gives part of it up by standing there.
- **Advance and Evade:** unchanged. If the ground is also Difficult Terrain (ice in PF2e and Draw Steel is both), the cost and "an Evade can't enter" come from that, not from Slick.
- **Forced Movement and Steadiness:** the "Below 0" rule already does the work: a negative Steadiness adds to a Forced Movement, never to a Reposition, and can't be waived. Read where the creature stands when the Forced Movement starts, as a Speed "is read when your movement starts".
- **Ambiguity risk:** low. One sentence to add: a creature of several squares is on Slick ground when all its squares are (or any: choose one).
- **Covers it today:** `elemental-surfaces-draft.md`, Frozen ("Forced Movement across it slides +1 sq."); this wording replaces "across it" with one reading point. Frosthaven's chained slide and Draw Steel's rolled push were set aside: a chain or a roll at every entry.

### 2. Mire (deep mud, webs, thick brambles): the second tier, by kind

- **Rule:** "Mire is Difficult Terrain, and your own movement ends when you enter a square of it."
- **Decision:** a band of Mire is paid in Actions, not squares: cross it at 1 AP a square, go round, or get moved across. Putting an enemy 2 squares deep costs it 2 Advances to walk out.
- **Advance and Evade:** an Advance stops on the first square; an Evade can't enter, as with any Difficult Terrain.
- **Forced Movement and Steadiness:** Forced Movement ignores it, as it ignores Difficult Terrain, so a push into or out of Mire is the strong play. Price it against the Standard: 1 AP of push that costs 2 or 3 AP to undo is near a short Immobilized.
- **Ambiguity risk:** medium. The rule must say what "ignores Difficult Terrain" does to Mire (a Crawl and any future Feature): the PF2e answer is "treats it as Difficult Terrain". Teleporting and flying need a word when they are written.
- **Covers it today:** nothing; Immobilized and Hindered are conditions on a creature, not ground. Age of Sigmar's Unstable and Draw Steel's Quicksand are the nearest [checked, read].

### 3. Favorable ground (a rise, a doorway's lintel, an altar, a ward circle)

- **Rule:** "A creature standing on Favorable ground has what that ground states (for example 1 Boon (Field) on its [Ranged] Actions), and loses it when it leaves."
- **Decision:** hold the square or leave it; for the other side, dislodge the holder. It gives a push a third payoff beside Collision and Hazards, and gives the fight a place to move toward.
- **Advance and Evade:** nothing special; the ground can also be Difficult Terrain when it should cost to take.
- **Forced Movement and Steadiness:** being moved off ends the benefit, so Steadiness becomes the stat for holding ground, and a Reposition can hand the square to an ally.
- **Ambiguity risk:** low when each ground states one effect and both sides can use it. Read it when the Action is declared.
- **Covers it today:** Cover is 2d12's one beneficial ground; a Zone or an Aura can already carry a row for one side (Foundry v0.0.327), so the data may exist. Sources: Sly Flourish, Age of Sigmar's Places of Power [checked], Draw Steel's Tree of Might [read], Fire Emblem's forts [lead].

### 4. Clearing Difficult Terrain (rubble kicked aside, webs cut, ice broken)

- **Rule:** "Interact: you clear 1 square of Difficult Terrain within your Reach that an effect created."
- **Decision:** spend 1 AP now to open a lane. Because an Evade can't enter Difficult Terrain, one cleared square reopens an escape route for the whole party; it is the answer a creature without magic has to terrain control.
- **Advance and Evade:** Interact already fits inside an Advance ("at any one point of the movement"), so a creature clears a square as it walks.
- **Forced Movement and Steadiness:** none.
- **Ambiguity risk:** low to medium: which Difficult Terrain can be cleared. An effect's text can say so, or the notation can ([DT: Cleared by Interact]); GM-placed rubble and creatures' spaces can't.
- **Covers it today:** nothing for Difficult Terrain; `destructible-terrain.md` drafts breaking objects, which leave Difficult Terrain behind. Source: DC20 [read].

### 5. High ground (wait for Falling and Flying)

- **Rule:** "Your [Ranged] Actions gain 1 Boon (Field) against a creature whose whole space is below the bottom of yours."
- **Decision:** pay to climb (2 a square, Actions Doomed while climbing) for a standing bonus; the other side pushes you off the edge.
- **Advance and Evade:** unchanged. **Forced Movement and Steadiness:** a push over an edge is a fall, and Falling is not written.
- **Ambiguity risk:** medium to high. "Above" needs Draw Steel's exact test ("the bottom of a creature's space must be higher than or bordering on the top of the target's space" [checked]), and Cover's "Low objects and height" already changes the corners blocked between two heights: the two must not count twice.
- **Covers it today:** Elevation (distance), Cover from the side. No bonus for height exists. It is a special case of candidate 3, which can state it for one marked ledge without a general rule.

**Considered and left out:** footing that knocks Prone (PF2e's uneven ground, DC20's and BG3's ice). Every version read rolls a save per creature per trigger, and a version without a roll (Prone on any Forced Movement there) is a large effect for standing on a square. It can come later as a qualifier of Slick.

**My order:** 1 (one sentence, no new procedure), then 3, then 4; 2 only if a second tier is wanted; 5 after Falling.

## Verdict: does Greater Difficult Terrain earn its place?

- **As a cost tier (2 more a square): no.** At 2d12's Speeds it changes one square, it adds a second value to read on the map and a new diagonal count (4), and the 1-square minimum already sets its floor.
- **Its one real job is the one PF2e gives it:** surviving the movements that ignore Difficult Terrain. The game will have such movements in every class list (today a Crawl, an Advance that ignores it, an Evade that can enter it), and each one erases plain Difficult Terrain for its user.
- **If a second tier is wanted, make it differ in kind:** Mire (candidate 2), with "a movement that ignores Difficult Terrain treats Mire as Difficult Terrain". That keeps the tier's job and drops the arithmetic.
- **If a pure cost tier is still wanted later,** a value does it without a new name: Difficult Terrain 2 counts 2 more, as Hindered 2 and Pushed 3 carry values.

## Naming, and [DT]

- **[DT] fits the family.** Chapter 3 already writes Hazardous Terrain as [HT: Entering, Turn] and Obscuring Terrain as [OT: Hidden, In]: a tag in the text of the effect that creates the terrain, qualifiers after a colon, defaults when none. The research drafts already write `[DT]` (`destructible-terrain.md`, `elemental-surfaces-draft.md`).
- **It pays only once there are qualifiers.** A bare [DT] says nothing that the words don't. Qualifiers the game already has uses for: who it affects ([DT: Enemies], today a Zone's one-side row; DC20's "creatures of your choice"), and the kinds above ([DT: Slick], [DT: Mire]), or a value ([DT 2]).
- **Keep the name in prose, add the tag for effects,** as with Hazardous Terrain: the rule is still called Difficult Terrain (it is in 11 chapter files and on cards), and an effect or a map key writes [DT]. A rename of every "Difficult Terrain" to "[DT]" would read worse on cards that only say an area is Difficult Terrain.
- **One question the tag forces:** are Slick and Mire kinds of Difficult Terrain or their own terrains? Ice and mud both hamper, so "[DT: Slick]" is true to them; a slick floor that costs nothing extra (oil on marble) would need Slick to stand alone. Draw Steel and PF2e both make ice difficult terrain first.
- **"Greater Difficult Terrain" as a name:** PF2e's own players ask what it is [lead]. A kind word (Mire) or a value (Difficult Terrain 2) says what it does.
- **Favorable ground is not [DT]:** it costs nothing. It is a Zone with an effect; a tag of its own is worth it only if it becomes common.

## Not found or not read

- The 4e Dungeon Master's Guide (blocking, challenging, hindering terrain; fantastic terrain such as blood rock and font of power) and DMG 2's terrain powers: only search summaries and Sly Flourish's account. The Player's Handbook is all the private copy holds.
- Gloomhaven's and Into the Breach's wikis (402), Paizo's forum (403), an EN World thread (404), Bell of Lost Souls (403), D&D Wiki (403), Wesnoth's terrain tables, Lancer's own book, Warhammer 40,000's dangerous terrain.
- No source for "players forget difficult terrain" or for 3x against 2x in play; no tabletop rule for noisy or quiet ground.

## Sources

- Draw Steel: https://steelcompendium.io/v2/Browse/movement/difficult-terrain/ ; https://steelcompendium.io/v2/Browse/movement/high-ground/ ; https://steelcompendium.io/v2/Browse/dynamic-terrain/environmental-hazards/frozen-pond/ (and quicksand/, brambles/, lava/); https://steelcompendium.io/v2/Browse/dynamic-terrain/fieldworks/archers-stakes/ (and hidey-hole/, pavise-shield/); https://steelcompendium.io/v2/Browse/dynamic-terrain/power-fixtures/tree-of-might/ (and holy-idol/)
- Pathfinder 2e: https://2e.aonprd.com/Rules.aspx?ID=2365 (Terrain); https://2e.aonprd.com/Rules.aspx?ID=2774 (Ice); https://2e.aonprd.com/Rules.aspx?ID=2586 (travel); https://2e.aonprd.com/Rules.aspx?ID=2768 (Environment, the index of its pages)
- Paizo threads, not opened (403): https://paizo.com/threads/rzs437up ; https://paizo.com/threads/rzs42a2q ; https://paizo.com/threads/rzs42wee
- D&D 2024 free rules: https://www.dndbeyond.com/sources/dnd/free-rules/rules-glossary
- Lancer (fan copy): https://lancer-rpg-operation-quiet-glass.vercel.app/mechanics/mech-combat/difficult-dangerous-terrain/
- Frosthaven rulebook (community copy): https://pikdonker.github.io/frosthaven-rule-book
- Warhammer Fantasy 8th: https://8th.whfb.app/battlefield-terrain/dangerous-terrain ; Age of Sigmar: https://www.warhammer-community.com/en-gb/articles/i9LHVeRt/create-battlefields-worth-fighting-over-with-the-updated-terrain-rules-for-newaos/ ; Kill Team: https://wahapedia.ru/kill-team3/the-rules/killzones
- Baldur's Gate 3: https://bg3.wiki/wiki/Surfaces ; https://bg3.wiki/wiki/Ice ; https://bg3.wiki/wiki/High_ground
- Leads only: Fire Emblem https://fireemblemwiki.org/wiki/Terrain ; Into the Breach https://intothebreach.fandom.com/wiki/Terrain ; XCOM 2 https://xcom.fandom.com/wiki/Defense ; Battle Brothers https://battlebrothers.fandom.com/wiki/Loading_Screen_Tips ; 4e fantastic terrain https://dandwiki.com/wiki/Fantastic_Terrain_(4e_Index)
- Sly Flourish: https://slyflourish.com/on_environmental_powers.html ; https://slyflourish.com/making_terrain_fun.html
- The Alexandrian: https://thealexandrian.net/wordpress/40437/roleplaying-games/ptolus-running-the-campaign-dynamic-terrain
- D&D 4e Player's Handbook, DC20 0.10.5 and 13th Age 2e: the private copies (`LucD20/lucd20-personal`), cited by chapter and heading; no text copied beyond the short quotes above.
