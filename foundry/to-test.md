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
  Thaugrim, Fighter; Tirza, Witch; Ragde, Kineticist); the NPCs Goblin Sneak, Orc Warrior, Grave Wisp, Ogre Chieftain, and since v0.0.836 the Ash Cult (Ash Acolyte, Ash Priest, Pyre Guard, Ash Templar) and the Wolf.

## 1. New World & Creation

### n893-party1-armor · v0.0.893 · Party 1 wears armor
Do: In a new world (or after deleting the old ones), import **Durnik Hearthguard (level 1)**, **Thaugrim (level 1)**, **Tirza (level 1)** and **Ragde (level 1)** from the compendium and open each sheet.
Expect: Each wears its armor (Durnik Milanese Harness, Thaugrim Field Harness, Tirza Buff Coat, Ragde Gambeson), the armor's passive is listed, and AD reads Durnik 14, Thaugrim 13, Tirza 11, Ragde 13 (no "no armor" penalty). Durnik and Thaugrim show Speed 3 and Resistance Slash 2; Thaugrim's Steadiness is 2. Ragde's Living Stone (Earth Gate) still adds +1 AD.

### n900-no-swap · v0.0.900 · No swapping on a Rest, and the Folk window fits
Do: As a player who owns **Ragde (level 1)**, open his Build tab, press Choices on Folk, then complete a Rest and look at the Build and Skills tabs. As the GM, drop the **Human** folk on a new character.
Expect: There is no "Swap on a Rest" button, for the player or the GM. The player's Folk window is locked, with its reason, and has only Close. The Rest card says nothing of swapping, and Skills has no Edit (his points are spent). The GM's Folk window has no scrollbar at the bottom, and long feature texts end in "...".

### n865-small-text · v0.0.865 · Small text, the Save window and the token ring
Do: In a new world, open Configure Settings, Core. Start a combat with **Durnik Hearthguard (level 1)** and the **Ash Acolyte**, resolve the Start of the Encounter card, then have **Tirza (level 1)** use Hexing Stare on the Ash Acolyte and fold "Your side"; roll the Ash Acolyte's Mind Save from it.
Expect: Dynamic Token Ring Fit Mode is Grid. The finished Start of the Encounter card has no "done" by its title. Folded "Your side" is empty when nothing changes the Save (no "nothing for the targets"). The Save window's bar has no "One roll against DC N", and "vs DC" sits on the line of the sum's numbers.

### n881-report · v0.0.881 · The Encounter Report: Save damage, Move back, damage applied by itself
Do: In a new world, start a combat; have **Tirza (level 1)** hit an **Ash Acolyte** with Frays of Sleep, then move the **Ash Priest** past **Thaugrim (level 1)** so his Opportunity Attack triggers, and press Move back to the start; move it again. Open the Encounter Report.
Expect: Damage lands without an Apply click (the world setting Apply damage automatically is on). The Actions table shows Frays of Sleep's damage dealt (not "0 (0)"). The Priest's first Advance is gone from the log; only the second remains, from where it really started.

### n882-fixed-attr · v0.0.882 · A fixed Attribute increase in character creation
Do: Create a new PC with the **Witch** class (Party 1 playtest), then another with the **Kineticist**; also level a new Witch from the class window.
Expect: The Witch shows Mind +1 already set (greyed: it is not a choice) and asks only Body or Instinct; the Kineticist shows Body +1 set and asks Mind or Appeal. The PC's Attributes include the fixed +1. The class sheet reads "Mind +1, Body or Instinct +1".

## 2. Light Mode

### batch-1-editors-and-dmgwin · v0.0.776 · Editor Light contrast & Escape, Damage Window guards, Hotbar scrim & NPC size
Do: In Light mode, open **Kaela (level 1)**'s Fireblood Effect sheet (Details), open a rule's Code View and Try it, pick a creature and clear it back to empty, then press `Escape`. Open the Damage window on **Sylwen (level 1)**'s Basic Attack against an **Orc Warrior**, untick all parts, click "+ Extra damage", type "abc" and press `Enter`, then type "1d6". Drop a macro into **Durgan (level 1)**'s HUD hotbar, tab to it and press `Enter`, and target the **Orc Warrior**.
Expect: Primary Save/Add buttons show light text on bronze in Light mode and disabled buttons look muted; `Escape` closes Try it (and unmodified Code View) without closing the sheet; Damage window disables Roll when empty or with invalid hand dice, auto-focuses the new dice box on "+ Extra damage", keeps unticked optional extras un-struck and unclipped; HUD hotbar key digit has a readable dark scrim over the icon and runs on `Enter`; Target Glance reads "Standard · Medium" (not "Standard · 3").
Rev: 2

### rx7d-light · v0.0.774 · The Reaction listing in the light theme
Do: In Foundry's light theme, open **Durgan (level 1)**'s Rebuke, Reaction section; click a line, then "+ Add".
Expect: As the rule editor's listing: readable ink on the light page, the keywords in their column, the opened line's fields under it, + Add pressed is the filled bronze button; nothing unreadable or dark-only.
Rev: 2

### n846-light · v0.0.880 · Light mode, and a sheet set to its own theme
Do: Configure Settings, Core: set the interface's and the applications' color schemes to Light, then Save. Open **Durgan (level 1)**'s sheet, select his token, start a combat with an **Orc Warrior** and make Durgan use Raise Shield. Set both back to Dark. Then on Durgan's sheet open Configure Sheet, set its theme to Light, save, and close and open the sheet.
Expect: In Light the sheet, the HUD, the turn strip and the chat cards are on the light vellum with dark ink; on Dark they all turn dark. A sheet with its own theme keeps it (Durgan's light while the rest is dark), and its Configure Sheet shows the same. If any stays in the other scheme, run `game.twod12.themeInfo()` and paste its line.
Rev: 2

## 3. Terrain, Ruler & Walls

### n896-ruler-dt · v0.0.896 · The ruler counts Difficult Terrain again
Do: In a combat, run `game.twod12.rulerInfo()` once. Then drag **Thaugrim (level 1)** 2 squares straight through **Durnik Hearthguard (level 1)**'s square, then across the squares of a Fault Line (its Difficult Terrain), and drop him once each.
Expect: The notice says Difficult Terrain is part of Foundry's movement cost (Token#_getMovementCostFunction: wrapped). Through Durnik the ruler reads 3, not 2; each Fault Line square costs 1 more on the ruler; the move strip charges the same number as the ruler, never more.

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
Do: Give **Sylwen (level 1)** the Cuir Bouilli (worn, from the compendium, in place of her Buff Coat). Next to an area of Difficult Terrain at least 2 squares deep, use her Evade and drag her 2 squares into it, one square at a time.
Expect: The first square of Difficult Terrain costs 1 of the Evade's squares and the second costs 2 (the ruler and the Evade's bar agree). With fewer than 2 squares left the second drag is refused ("Evade has 1 square left"). Before v0.0.831 an area made by a Zone cost her nothing at all.

### armor-cuir-bouilli · v0.0.880 · Cuir Bouilli: an Evade into Difficult Terrain, in combat
Do: Give **Sylwen (level 1)** the Cuir Bouilli (worn, in place of her Buff Coat); in a combat, on her turn, next to Difficult Terrain, use Evade into it; then Advance through it.
Expect: The Evade's area shows the Difficult Terrain square at no extra and she can end there; the Advance pays as usual; without the armor the Evade can't enter it. If it fails, paste `game.combat.combatant.getFlag("twod12","ignoreTerrain")` after clicking Evade.
Rev: 2

### rules-one-square · v0.0.880 · A whole Advance always moves 1 square
Do: In combat, give **Sylwen (level 1)** Speed 1 (an Effect's stats rule, Speed −7: her Speed is 8 out of an Engagement; the stepper now goes to −20), set her movement action to **Climb**, start her turn and drag her 1 square.
Expect: The movement area shows the 8 squares around her; the drag costs 1 AP (one Advance), not 2. A drag 2 squares away still costs 2 AP per climbed square.

### rules-climb-cost · v0.0.880 · Climbing costs 2 squares a square, 1 with the Climb Feature; Foundry's ruler too
Do: In combat, select **Sylwen (level 1)**'s token, set Foundry's movement action to **Climb** and drag her 2 squares; then drag the **Climb** Feature (Features, Creature Features) onto her sheet and do it again.
Expect: Without the Feature the ruler and the movement area count 4 squares; with it, both count 2 (the ruler no longer adds Foundry's own climbing cost). With Walk, 2 either way.

### log-map · v0.0.773 · The Encounter Log's JSON carries the fight's map
Do: On a square-grid scene with a wall through a few squares, a solid Tile and a Difficult Terrain region (or a Zone with a Difficult Terrain row), start a combat with **Kaela (level 1)** and the **Goblin Sneak**; move each once and end the combat. Open the Encounter Log, pick that fight in its list and press its JSON button; also press it during a live combat.
Expect: Near the end of the JSON, a "map" with "grid": text rows the size of the scene plus a border of "#", "#" on the squares the wall passes through and under the Tile, "~" on the Difficult Terrain, "." elsewhere; "walls" lists the walls. A wall drawn exactly on a grid line shows in "walls" but no "#" (that is expected). On a gridless scene there is no "map" and nothing breaks. No console error when the fight ends.
Rev: 2

### n880-console · v0.0.880 · Three console errors gone
Do: In a combat, delete a combatant's token mid-turn, then move another token; open a Difficult Terrain area's behavior (an area placed by **Ragde (level 1)**'s Stonebind or the GM) and save it; change a combatant token's disposition and end a turn.
Expect: No "turn log … does not exist in the EmbeddedCollection", no "targets: 0 is not a valid choice", no "Cannot use 'in' operator to search for 'turn'" in the console. The behavior's Affects list shows Everyone / Allies / Enemies.

## 4. Party 1 vs Ash Cult

### n898-hex · v0.0.898 · Lay a Hex at 1 AP, the hex seal, the HT tooltip
Do: In a combat, have **Tirza (level 1)** use Lay a Hex, then Crooked Step on an **Ash Acolyte** until it fails its Save; read Crooked Step's Tier 3. Then have an **Ash Acolyte** go Down (Kindling) and hover its burning square.
Expect: Lay a Hex costs 1 AP. While Crooked Step's curse lasts, the Acolyte's token shows a violet seal with Tirza's picture, like Judge's mark; it goes when the curse ends. Tier 3 reads "Its next [Move] Action costs 1 extra square to start (EoT)." The tooltip over the burning square says "Hazardous Terrain [HT: Entering]".

### n894-hud-stamps · v0.0.894 · The HUD's stamps keep their own room
Do: Select **Thaugrim (level 1)** and move the mouse up and down his Token HUD's Actions, slowly, then fast.
Expect: The Distance and the [V] / [R] pools stay where they are on a hover; the Use stamps appear after them in their own room and never cover them. Say whether the stamps still stay a moment after the mouse leaves when moving fast.

### n881-hud · v0.0.881 · The Features tab, and the AP stamps let go
Do: Select **Durnik Hearthguard (level 1)**; open the HUD's Features tab and click a Feature, then a Talent; click it again. Then on the Actions tab click an Action's AP stamp, close the roll window, and move the mouse off the line. Select the **Ash Templar** and open its Features tab.
Expect: Features and Talents each have a column; a click shows the card above the line, a second click closes it. The stamps hide as soon as the mouse leaves the line. The Templar's tab lists its traits (or "Nothing here.").

### n885-hud-discs · v0.0.885 · The HUD's [V] / [R], the condition discs under a neighbour
Do: Select the **Ash Templar** and read its Actions tab (Searing Cut, Brand of Dread, Call of the Pyre); put a Condition on a token and move another token so it overlaps the first one's discs.
Expect: Each line shows [V] or [R] before its Distance, in the pool's color (Brand of Dread and Call of the Pyre: [R]). The discs show above their own token but under a token drawn above it.

### n866-hud · v0.0.866 · The hit slash, the Mode card and the HUD's hover
Do: Have **Ragde (level 1)** use Elemental Blast from the Token HUD on the **Ash Acolyte** and apply its damage; then move the mouse up and down Ragde's HUD lists.
Expect: The Mode card opens beside the click (not at the top right). The slash on the Acolyte's token fades away in under a second. Hovering a line shows its Use stamps over the line's end, and no column or line moves.

### n894-chat-cards · v0.0.894 · Start of the Encounter, "More" and the exploded dice
Do: Start a combat with **Ragde (level 1)** and **Durnik Hearthguard (level 1)** and read the Start of the Encounter card; open a long text that fades. Then have the **Ash Templar** make a Doomed Strike until a die explodes, and open its breakdown.
Expect: Each row stays on one line, a long Use button shortened with "…"; no "in turn order, top first" under the title. "More" sits at the end of the faded last line, on this card and on every chat card. In the breakdown, an exploded die and its roll again are one framed group ending in its total ("11 + 4 = 15"), apart from the other dice.

### n884-talent-category · v0.0.884 · The playtest Talents' Actions say Combat Talent
Do: Open **Durnik Hearthguard (level 1)**'s sheet and read Oath of Burden and Bear the Blow (Shared Burden's Actions).
Expect: Each card's head reads "Combat Talent 1", not "Playtest Talent 1".

### n867-judge-card · v0.0.867 · Judge's card says who is Judged
Do: When **Durnik Hearthguard (level 1)** Judges the **Ash Acolyte** (at the start of the encounter, and once with no target, using the card's Apply effect button).
Expect: The Judge card's target line reads "Ash Acolyte ✓ Judged"; no "Ash Acolyte is Judged by Durnik…" line appears under it.

### n865-judge-range · v0.0.865 · Judge reaches any enemy Durnik can see
Do: When **Durnik Hearthguard (level 1)** Judges at the start of an encounter, pick an enemy more than 10 squares away that he can see.
Expect: The card reads "Target: An enemy you can see" with no Distance, and the far enemy is Judged.

### n885-shield-log · v0.0.885 · Shield of Faith's half in the Encounter Report
Do: When **Durnik Hearthguard (level 1)** has Judged the **Ash Priest** and it Strikes an ally, use Shield of Faith; then open the Encounter Report.
Expect: The ally's line names Shield of Faith in its reduction; Durnik's Prevented counts it; the Priest's "Of it, class cards" counts it and "Would reach a plain PC" is the damage before the half.

### n866-aura-move · v0.0.866 · An Aura applies when its creature's movement ends
Do: In a combat, move the **Ash Acolyte** so that **Durnik Hearthguard (level 1)** ends inside its Aura, then move it away again. Then, with Durnik's token selected (his vision on), put the Ash Acolyte out of his sight in a part of the map he has already seen.
Expect: Durnik gains the Aura's Effect as soon as the Acolyte's movement ends and loses it as soon as the next one ends (not one movement late, not at the end of the turn). With the Acolyte out of sight, no Aura outline or squares show through the fog of war.

### n886-strained · v0.0.886 · Strained is Speed −1
Do: When **Thaugrim (level 1)** becomes Strained, read his Speed on the sheet and his Advance; then Hinder him too.
Expect: His Speed is 1 lower than before (not 2); the state's text reads "Speed is lowered by 1". Hindered as well: the lower of Speed − 1 and half his Speed.

### n885-stone-blood · v0.0.885 · Stone Blood gives its Guard by itself
Do: When an **Ash Templar** hits **Thaugrim (level 1)** with Searing Cut, use Stone Blood in the Reactions message.
Expect: Thaugrim gains Guard 6 without a button click, and the Guard takes from that hit.

### n877-battering-charge · v0.0.877 · Battering Charge: 2 squares, through Difficult Terrain, its Tier lines
Do: When **Thaugrim (level 1)** Charges an enemy 2 squares away, then one behind an ally (his space on the line), then uses the Basic Attack from the Charge card on a Bloodied enemy; once, Basic Attack from the HUD.
Expect: The picker accepts 2 squares and the line through the ally (1 extra square). The Charge's Basic Attack card shows "On Tier 2 or 3, the target is Pushed 1" and, on the Bloodied target, "On Tier 3, the target is Prone", with buttons; the HUD's Basic Attack shows neither. His Charge moves no farther than his Speed (no +2).

### n874-combat-hallmark · v0.0.874 · Combat Hallmark: chosen on a Rest, Signature, once a day Unfailing or 1 AP less
Do: With **Thaugrim (level 1)**, click Rest and choose Vicious Swing in the Combat Hallmark window. In combat, use Vicious Swing; in the window that opens, pick "It costs 1 AP less". Use it again later, then Rest and use it again.
Expect: The Rest window lists only his Combat Talents. Vicious Swing rolls his Signature Modifier. The first use costs 1 AP (the dialog shows Use · 1 AP); the second asks nothing; after the Rest it asks again. "It gains Unfailing" instead: a Tier 1 keeps its Frequency.

### n873-brutish-grip · v0.0.873 · Brutish Grip: Shove and Trip with both hands full, rolled with Signature
Do: Give **Thaugrim (level 1)** Brutish Grip in his class window, a weapon in each hand (or one in both), and use Shove, then Trip, on an adjacent enemy.
Expect: No Release question. Shove's dialog has "Roll · Body" and "Roll · Signature vs. Body"; Trip's also has "Signature vs. Instinct". A Signature roll uses his Signature Modifier against the Defense on the button, and adds nothing to the damage.

### n868-oa-reach · v0.0.868 · Opportunity Attack reaches as far as his weapon
Do: Set the Range of **Thaugrim (level 1)**'s Mattock to 2 on his sheet (no compendium weapon reaches 2 yet). In a started combat, put him 2 squares from the **Orc Warrior**, then move the Orc away.
Expect: The Reactions message offers Opportunity Attack; with the Orc 3 squares away it doesn't. Move back stops on the last square within his Reach.

### n868-oa-stand · v0.0.868 · Opportunity Attack on Stand
Do: Make the **Orc Warrior** Prone next to **Thaugrim (level 1)** in a started combat, then have the Orc use Stand.
Expect: Before the Orc stands, the Reactions message offers Opportunity Attack; using it, its Basic Attack button hits the Orc. An ally of Thaugrim's standing up next to him offers nothing.

### n883-witch-cards · v0.0.883 · Hexing Stare, Crooked Step and Feed on Misery
Do: Open **Tirza (level 1)**'s sheet and the Witch's class window; read Hexing Stare, Lay a Hex, Crooked Step and Feed on Misery.
Expect: Evil Eye is gone: Hexing Stare has its text. The class window's Features are Hexing Stare, Lay a Hex, Hold the Hex and Feed on Misery. Crooked Step has no [Witch]; Feed on Misery shows [Witch].

### n865-witch-targets · v0.0.865 · The Witch's Targets and Crooked Step's Tier 2
Do: When **Tirza (level 1)** opens Hexing Stare, Crooked Step or Hold the Hex, read the card.
Expect: Target reads "One enemy" (Hold the Hex: "One enemy suffering from…"), no "you perceive"; Crooked Step's Tier 2 reads "As Tier 1, but 1 round."

### n883-lay-a-hex · v0.0.883 · Lay a Hex makes the next spell a hex for Hold the Hex
Do: When **Tirza (level 1)** faces an **Ash Acolyte**, use Lay a Hex, then Crooked Step on the Acolyte (it fails its Save); next turn, use Hold the Hex on it and press Extend. Another turn, Crooked Step it without Lay a Hex, then try Hold the Hex.
Expect: After Lay a Hex, Crooked Step's card shows [Witch] and the line "Lay a Hex: it has the [Witch] trait."; the Lay a Hex Effect is gone once the spell is rolled. Hold the Hex adds 1 round to Crooked Step's curse. Without Lay a Hex, Hold the Hex says the Acolyte has no condition or effect from your [Witch] Actions.

### n867-hold-the-hex · v0.0.867 · Hold the Hex extends a Witch condition by 1 round
Do: When **Tirza (level 1)** has Riled the **Ash Acolyte** with Hexing Stare, use Hold the Hex on it and click its Extend button; later, move Tirza behind a wall (no Line of Effect to it).
Expect: Riled shows one more round left and the card reads "Ash Acolyte ✓ Riled 2 +1 round". When she loses Line of Effect, a line says the extension ends and Riled is back to its own time (or ends, if only the extra round was left).

### n876-crooked-step · v0.0.876 · Crooked Step's curse asks a price on the first Move
Do: When **Tirza (level 1)** lands Crooked Step on the **Ash Acolyte** (Tier 1), on its turn use Advance from its HUD and pick "Move 1, then Prone"; on a later turn pick "Pay 1 AP"; once, drag it without Advance first.
Expect: The bottom bar asks before it moves. "Move 1": it moves 1 square, then is Prone and the movement ends. "Pay 1 AP": 1 more AP goes and it moves its full Speed; a second Advance that turn asks nothing. The drag is refused with "use Advance from the HUD".

### n875-reach-spell · v0.0.881 · Reach Spell doubles the next Spell's Distance, then ends
Do: When **Tirza (level 1)** has an enemy 14 squares away, use Mind Needle at it; then use Reach Spell, look at Mind Needle's line on the HUD, and use Mind Needle again; then Mind Needle a third time in the same turn.
Expect: The first Mind Needle warns "… is out of range: 14 squares away, the Distance is 8 sq." and still rolls. After Reach Spell the HUD line reads 16 sq.; the second Mind Needle's card reads Distance 16 sq., has the line "Reach Spell: its Distance is doubled.", and gives no warning; the Reach Spell Effect is gone as soon as that roll is made. The third warns again.

### n879-borrowed-pace · v0.0.879 · Borrowed Pace: the Speed cap, the copied Prone, the +1 Speed
Do: In a started combat, have **Tirza (level 1)** cast Borrowed Pace on a **Wolf** (Speed 7) until it rolls Tier 1. Then make Tirza Prone (Token HUD), then Hindered for 1 round. Next, make Tirza Bloodied; once more, cast it on an **Orc Warrior** (Speed 5).
Expect: Tirza has Borrowed Pace (Pace) and 1 more Speed; the Wolf's Speed equals Tirza's new Speed. When Tirza becomes Prone the Wolf becomes Prone; her Hindered gives the Wolf Hindered for 1 round, and the Wolf's Speed follows hers. When Tirza becomes Bloodied, both Effects end. On the Orc (if it isn't faster than her), Tirza gets no +1. On Tier 2 there is no copy; on Tier 3, nothing.

### n862-mind-needle · v0.0.862 · Mind Needle ignores Low Cover
Do: With **Tirza (level 1)**, target a **Goblin Sneak** behind Low Cover with Mind Needle, then with Hexing Stare.
Expect: Mind Needle's roll window has no Low Cover Bane (it names Mind Needle as what ignores it); Hexing Stare is a Save, so no Cover row at all.

### n863-mind-needle-exposed · v0.0.881 · Mind Needle's Strained line lowers the target's Cover
Do: With **Tirza (level 1)** Strained, get Tier 3 on a **Goblin Sneak** behind Medium Cover with Mind Needle and press the Strained line's "reduced by 1 level" button; then roll **Ragde (level 1)**'s Elemental Blast at it, and Tirza's Mind Needle again.
Expect: The goblin gains Mind Needle (Exposed) until the end of the turn. Ragde's roll shows Low Cover (one level lower, naming Mind Needle (Exposed)); Tirza's own roll still sees Medium Cover.

### n863-feed-on-misery · v0.0.863 · Feed on Misery adds 1d4! once a round
Do: With **Tirza (level 1)**, hit a Riled **Goblin Sneak** with Mind Needle, then hit it again the same round; then hit a goblin with no condition.
Expect: The first hit's damage adds Feed on Misery's 1d4! [R] Psychic; the second hit that round doesn't; the goblin with no condition gets none.

### n862-frays-surge · v0.0.862 · Frays of Sleep spends 1 Surge
Do: In a combat, with **Tirza (level 1)** at 0 Surge, use Frays of Sleep on a **Goblin Sneak**; give her 1 Surge by hand and use it again until it rolls a Tier 1.
Expect: At 0 Surge it is refused ("needs 1 Surge"); with 1 it is used and her Surge drops to 0. On a Tier 1 the goblin takes 2d6! Psychic and is Exhausted 1 for 2 rounds.

### n864-frays-less-damage · v0.0.881 · Frays of Sleep weakens every Strike, and Exhausted works on an NPC
Do: With **Tirza (level 1)**, cast Frays of Sleep on an **Orc Warrior** until it gets Tier 1 on its Mind Save; hover its Exhausted; then have the orc attack Thaugrim twice (two Strikes in its turn), and once more on its next turn.
Expect: The orc gains Frays of Sleep (2 rounds) and Exhausted 1 (2 rounds); Exhausted's hover says what it does, the orc's Speed is 1 lower and its rolls show 1 Bane. Every Strike's damage card, the second and third too, lists "Frays of Sleep (2 rounds): N less damage", never below 0. Exhausted leaves after its 2 rounds. On a Tier 2 Frays lasts 1 round.

### n883-channel-elements · v0.0.883 · Channel Elements names no Gate; the class window by Gate
Do: When **Ragde (level 1)** is in a combat, open Channel Elements' card, use it for 1 AP and pick the Fire Gate, then again for the Earth Gate. Open the Kineticist's class window.
Expect: The card's Effect reads "One of your Gates becomes your active Gate (EoE)." and no Effect names a Gate; the pick still offers Earth Gate and Fire Gate, each gives its Gate and ends the other. The class window has Features (Channel Elements, Elemental Blast), Earth Gate (Living Stone) and Fire Gate (Heat Haze).

### n862-channel-elements · v0.0.880 · Channel Elements: the Gates, one at a time
Do: Start a combat with **Ragde (level 1)** and an **Orc Warrior**. In the start stack, answer Channel Elements and pick Earth Gate. On his turn, use Channel Elements again (1 AP) and pick Fire Gate.
Expect: At the start its card's buttons read "Use · 0 AP" and it costs 0 AP: Ragde gains Living Stone (Earth Gate), Armor Defense and Steadiness 1 higher. The second use reads and costs 1 AP: Fire Gate replaces it and both values go back.

### n885-ragde-notes · v0.0.885 · Channel Elements at the start, the Gate lock, the Stone Slab, the burning square
Do: Start a combat with **Ragde (level 1)** in it: in the Start of the Encounter card, press Channel Elements and pick the Earth Gate. Then try Heat Haze and Heat Shimmer; use Fault Line 3 AP on an **Ash Acolyte** and let its Save settle; open Channel Elements' card; switch to the Fire Gate and Critical a creature; Tier 2 an Earth Blast on an **Ash Templar** that it Bloodies.
Expect: The row is ticked done and the next row starts, with no extra click; long row text wraps and "More" sits under it. Heat Haze is refused ("can't use Heat Haze... Fire Gate"); Heat Shimmer works. The Stone Slab button stays on the settled card. Channel Elements' Special sits under its own line, apart from the Fire Gate. The Critical's button reads "[HT: Turn]: [V] 2 Fi". The Tier 2 card doesn't show "On Tier 3, Pushed 1".

### n895-band-banes · v0.0.895 · Range Banes for a Distance in bands, with no weapon
Do: Put **Ragde (level 1)** 6 squares from the **Ash Priest** with Low cover between them. Use Weapon Infusion (Thrown), then Elemental Blast with the Earth Gate on the Priest; then, with the Fire Gate active, Elemental Blast again from 10 squares.
Expect: The first roll's window lists "Far range (6 sq)" as 1 Bane beside Low cover (2 Banes against his Vulnerable's Boons, net 0). The Fire Gate's roll from 10 squares lists "Maximum range (10 sq)": 2 Banes. At 13 squares, the out-of-range warning and no Bane.

### n875-weapon-infusion · v0.0.881 · Weapon Infusion's Reach and Thrown forms
Do: When **Ragde (level 1)** has the Fire Gate open, use Weapon Infusion, pick Reach, then Elemental Blast; next turn, Weapon Infusion Thrown, then Elemental Blast with the Earth Gate.
Expect: Reach: the HUD line and the Blast card read Distance 2 sq. and [Melee], not [Ranged]; the card has the line "Weapon Infusion (Reach): Distance 2 sq., [Melee] instead of [Ranged]."; the Effect is gone once the Blast is rolled. Thrown: the Earth Blast reads 4 / 8 / 12 sq. and its card has a "Weapon Infusion (Thrown): Distance 4 / 8 / 12 sq. if shorter; on Tier 3, the target is Pushed 1." line with a Push button; that Effect ends when Ragde starts his next Action.

### n894-fault-line · v0.0.894 · Fault Line's Distance, and the slow table
Do: Have **Ragde (level 1)** use Fault Line (3 AP) on an **Ash Acolyte**, raise its Stone Slab, and read the chat card. Keep playing a few turns; if the table slows down, run `game.twod12.perfInfo()` in the console before refreshing and paste its line.
Expect: The card shows Distance 4 sq. beside the Line. No deprecation warning about WALL_SENSE_TYPES when the Stone Slab rises. If it slows, the perfInfo line names what keeps running.

### n878-fault-line · v0.0.881 · Fault Line: the Line within 4 squares, the Stone Slab
Do: In a started combat, have **Ragde (level 1)** use Fault Line's 3 AP against two **Orc Warriors** 5 to 7 squares away: click a square within 4 (once first a square 6 away, and Esc after the first click), aim the Line, then press the Stone Slab button on the card and the Overcast's. Then make an orc deal 5 damage to a slab; next, let 2 rounds pass.
Expect: A square past 4, or one without Line of Effect, is refused; Esc goes back to the first click. Aimed so that less than half of the Line is within 4, it is red with "Too far: X of 6 squares within 4 sq.". The Line holds the orcs, its first square the one clicked. Each button offers only the Line's empty squares; the slab blocks movement, its Defense is Ragde's Power DC. 5 damage breaks it; the slabs go with the Line after 2 rounds.

### n862-elemental-blast · v0.0.862 · Elemental Blast's Gates are Modes
Do: With **Ragde (level 1)**, use Elemental Blast on a **Goblin Sneak** 2 squares away: pick Earth Gate; then on one 6 squares away: pick Fire Gate. Then, on a Bloodied goblin, use the Fire Gate until a Tier 3.
Expect: A pick between Earth Gate and Fire Gate. Earth: Blunt damage, the 6-square goblin is out of range (3). Fire: [Ranged], Fire damage, 4 / 8 / 12. The Fire Gate's Tier 3 on a Bloodied goblin pushes nothing.

### n862-living-stone · v0.0.880 · Living Stone's Interrupt
Do: With **Ragde (level 1)**'s Earth Gate on and his Reaction Point unspent, make an **Orc Warrior** Strike him for damage past his Guard; use Living Stone in the Reactions message. Then switch to the Fire Gate and let the orc Strike again.
Expect: The first Strike waits for the offer; Use gives Ragde 4 Guard before the damage lands. With the Fire Gate on, no offer. If it isn't offered, paste the console line that starts `[twod12 Reactions] damage:` (it names what failed).

### n862-stonebind · v0.0.862 · Stonebind Grit's Hindered and Steadiness
Do: With **Ragde (level 1)**, use Stonebind Grit on an **Orc Warrior** until it fails the Save with a Tier 1, then on another with a Tier 2.
Expect: Tier 1: Hindered (2 rounds) and Stonebind Grit (2 rounds) with value 2: the orc's Steadiness is 2 lower. Tier 2: Hindered (1 round) and Steadiness 1 lower for 1 round.

### n885-stonebind · v0.0.885 · Stonebind Grit's Steadiness −2 below 0
Do: When **Ragde (level 1)** lands Stonebind Grit on the **Ash Templar** (Steadiness 1) at Tier 1, open its sheet, then Push it 1.
Expect: Steadiness reads −1; the Push moves it 2 squares.

### n864-squares · v0.0.864 · Difficult and burning squares under a creature
Do: With **Ragde (level 1)**: cast Stonebind Grit on an **Orc Warrior** and press its Effect's button; use Living Stone when a Strike would hit him and press its button; with the Fire Gate, get a Critical with Elemental Blast and press the button on its Critical row. End the combat.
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

### n889-kindling · v0.0.889 · A Last Gasp Reaction goes off by itself: Kindling
Do: In combat, have **Thaugrim (level 1)** take an **Ash Acolyte** Down; then walk **Tirza (level 1)** into the square where it fell, and walk an **Ash Priest** through it. Then give a second Acolyte Staggered (Reactions) (Effect panel) and take it Down.
Expect: No Reactions window asks about Kindling: its card posts by itself and the acolyte's square becomes a fire Zone (2 rounds). Tirza takes [V] 2 Fi on entering; the Priest takes 0 (Resistance Fire 2). The Staggered Acolyte's Kindling doesn't happen: the chat says "No Reactions: Ash Acolyte's [Kindling]: Staggered…". Kindling reads **Encounter · 0R** on its sheet, HUD and card; Assess's Danger line says "a 0R Reaction".

### ash-acolyte · v0.0.881 · Ash Acolyte and Wolf
Do: When an **Ash Acolyte** or a **Wolf** acts, when an Acolyte loses a tick, and when one is Pushed into the ravine of The Sunken Road.
Expect: The Acolyte has 3 ticks and acts in squads of 2; a lost tick floats "−1 Tick"; its Ember Toss deals Resolve damage. The Wolf's Bite has the Evade 1 button and Prone on a Tier 3; Pounce's "Advances" button moves it on any path. The ravine is the GM's: a Minor enemy pushed in dies.

### n887-anoint · v0.0.887 · Anoint in Ash
Do: When an **Ash Acolyte** casts Anoint in Ash on **Thaugrim (level 1)** and he gets a Tier 1 on his Instinct Save, have the **Ash Templar** hit him with Searing Cut (Fire).
Expect: Thaugrim gains Anointed in Ash (Weakness (Fire) 3, EoT): the Templar's Fire damage is 3 higher, and he also gains Ash Catches (a Lingering 1d4 Fi with Shake Off). A Tier 2 gives Weakness (Fire) 2 only; a Slash hit gives no Ash Catches.

### n887-ashfall · v0.0.887 · Ashfall
Do: When an **Ash Acolyte** casts Ashfall on a square between **Tirza (level 1)** and the **Ash Priest**, target the Priest with Tirza, then the Priest targets Tirza.
Expect: A grey 1 Burst Zone (2 rounds). Tirza's roll takes the Obscured Bane (Field) and the Priest's gains the Boon: the ash obscures her (no Fire Resistance) and not the Priest (Resistance Fire 2). With Cinder Mantle on, a PC sees through it.

### ash-priest · v0.0.836 · Ash Priest
Do: When the **Ash Priest** acts: Word of Ash, Choking Smoke on two PCs, its Sermon of Ash Aura on an ally's Save, Feed the Pyre when an Acolyte goes Down.
Expect: [R] Psychic damage; Half-Blinded (EoT) or Hindered (EoT) on a Tier 3; an ally in the Aura (2 squares) has 1 Boon on its Save; Feed the Pyre is offered and rolls Word of Ash on the one who downed the Acolyte.

### n890-priest · v0.0.891 · The Ash Priest: Censer Smoke and Feed the Pyre
Do: In combat, have an **Ash Priest** use Censer Smoke on a 1 Burst holding **Thaugrim (level 1)**, **Tirza (level 1)** and an **Ash Acolyte**. Then have **Durnik Hearthguard (level 1)** take that Acolyte Down.
Expect: Only Thaugrim and Tirza make the Save (the Acolyte, Resistance Fire 2, is left out by itself; the Priest's Action sheet, Area part, shows "Only a creature that has no Fire Resistance or Immunity"). Censer Smoke asks Body Saves against DC 14 with no attack roll: a Tier 1 gives Dazed 1 (an AP lost) and Half-Blinded (EoT), a Tier 2 Half-Blinded (EoT), and nobody takes damage. When the Acolyte goes Down, Feed the Pyre is offered; used, Durnik is Daunted of the priest for 1 round (v0.0.894, was EoT) with no roll, and his Rolls take 1 Bane while he sees the priest, his next turn too.

### pyre-guard · v0.0.836 · Pyre Guard
Do: When a PC moves within 2 squares of the **Pyre Guard**, and when it uses Sweep the Legs on two PCs.
Expect: Not One Step is offered and rolls Spear Thrust (Reach 2); Sweep the Legs (v0.0.894: a trip with the spear) rolls Arms against each target's Instinct DC, up to two within Reach 2: Tier 2 [V] 1d6! Bl and Prone, Tier 3 [V] 2d6! Bl and Prone, Tier 1 nothing.

### ash-templar · v0.0.836 · Ash Templar
Do: When the **Ash Templar** uses Brand of Dread, Call of the Pyre and Pyre Burst, and when a PC's Strike damages an Acolyte within 2 squares of it.
Expect: Brand of Dread rolls Arms vs. Armor Defense and deals [R] Slash; Call of the Pyre's Pulled button on a Tier 2 or 3; Pyre Burst's 1 Emanation asks each creature's Instinct Save; Shield the Faithful is offered (Advance 2, then a Basic attack).

### n892-templar · v0.0.892 · The Ash Templar: Fire, Daunted, the shield and the burning ring
Do: In combat, have an **Ash Templar** hit **Thaugrim (level 1)** with Searing Cut and Brand of Dread until one lands a Tier 3; then have **Tirza (level 1)** Strike an **Ash Acolyte** within 2 squares of the Templar; then have the Templar use Pyre Burst with Thaugrim and the Acolyte next to it, and end Thaugrim's next turn in the ring.
Expect: Searing Cut's damage is Fire. Brand of Dread's Tier 3 also makes Thaugrim Daunted of the templar (EoT). Tirza's Strike opens the Reactions message with Shield the Faithful; used, the Templar takes the rounded-up half and the Acolyte the rest. Pyre Burst's Tier 1 is [V] 13 + 2d12 Fi; its 1 Emanation then becomes a fire Zone (2 rounds) that hits nobody on the spot; Thaugrim takes [V] 2 Fi at his turn's end inside, the Ashbound 0 (Resistance Fire 2).

### n899-not-one-step · v0.0.899 · The Pyre Guard: a movement that stops, burning pitch
Do: In combat, put **Tirza (level 1)** 2 squares from a **Pyre Guard** and Advance her 4 squares past it; use Not One Step until a Spear Thrust lands a Tier 3 (move her again on later turns). Then have the Guard hit **Thaugrim (level 1)** with Pitch Pot until a Tier 3.
Expect: On a Tier 1 or 2 nothing more happens: Tirza keeps her square and the movement she has left. On a Tier 3 she goes back to the square where Not One Step came, the chat says "Tirza's movement is disrupted by Not One Step: it ends here", and she has no movement left (a new Advance costs AP). Pitch Pot's Tier 3 also puts Lingering [V] 1d4 Fi (Bo/In) on Thaugrim; with Anoint in Ash's Ash Catches already on him, note whether both Fire Lingerings run (they shouldn't).

## 5. Classic Party vs Orc / Goblin / Wisp / Ogre

### n880-weapon-distance · v0.0.880 · "Weapon (1 sq.)"
Do: When **Aveline (level 1)** looks at Raven's Beak and her Basic Attack on her sheet, her HUD and their chat cards.
Expect: Each reads "Weapon (1 sq.)" (the wielded weapon's reach); with no weapon wielded, "Weapon".

### n880-warn-mark · v0.0.880 · A card used against its Requirement shows a ⚠
Do: When **Aveline (level 1)** uses Raven's Beak (the Mattock) against an **Orc Warrior** that isn't Prone.
Expect: The roll window warns; the chat card has a small muted ⚠ after its name, the reason on hover. Against a Prone orc: no ⚠.

### n857-hammer-then-beak · v0.0.880 · Hammer Then Beak: two Basic Attacks on the Situational tab
Do: Drop the **Nadziak** (Weapons, folder Picks) on **Aveline (level 1)**, wield it, give it Mastery 10; in a combat, target an **Orc Warrior** and use Hammer Then Beak (3 AP). Open her HUD's Situational tab; use "Basic Attack (Blunt)", then "Basic Attack (Pierce)".
Expect: The card has no buttons. The tab lists both, each at 0 AP; each opens the Basic Attack's roll window with the Nadziak and its subtype on Blunt, then Pierce; neither is Doomed, and either can go against any creature. Both leave the tab when used, or at the end of her turn.

### n829-pressed-walks-away · v0.0.880 · An Effect that ends when its origin stops threatening; applied without a threat
Do: Select the **Orc Warrior**, target **Aveline (level 1)** next to it, post `@Condition[pressed|value:1|threaten:yes|to:targets]` in the chat and click it. Drag the Orc Warrior 3 squares away. Click the button again from there (no threat).
Expect: Pressed goes on Aveline with the Orc Warrior as its origin, and leaves her at once when the orc walks away, with one chat line ("Pressed ends on … (Orc Warrior no longer threatens it)"). Applied from 3 squares away, it ends at once with that same line, without anyone moving.
Rev: 2

### rx7d-code · v0.0.880 · The trigger's code view
Do: On **Durgan (level 1)**'s Rebuke, Reaction section, click "{ }"; add a line "within": 3 after the moment, then remove it and change 2 to 1; Save. Then "+ Add" and look at "Only when…".
Expect: With "within" in it, Save is off and the message says Line 3 "within" isn't a key of a trigger (this is the right result). Once it is removed, Save stores it and the sentence reads "An enemy adjacent to them moves."; "Only when…" lists only the creature's and their own facts (no target, no Action).
Rev: 3

### loh-line-distance · v0.0.880 · Lay On Hands' straight line, capped by the Speed
Do: When **Durgan (level 1)** (Speed 4) uses Lay On Hands on an ally 5 or more squares away (in combat, target the ally).
Expect: The card's chip reads "Advance 4" on his card, and the straight-line bar says "Advance up to 4 squares in a straight line toward the target"; he moves up to 4.

### n858-wounding-shot · v0.0.880 · Wounding Shot after moving: a warning, not a stop
Do: Drop the **Hunting Bow** on **Sylwen (level 1)**, wield it with Mastery 10; in a combat, on her turn, move her 1 square, then use Wounding Shot on the **Orc Warrior**.
Expect: The roll window warns that she left her square this turn (its Requirement); she can still roll. The chat card shows a small muted ⚠ by its name, the reason on hover. Without moving: no warning, no ⚠.
Rev: 2

### n858-boss-punch · v0.0.880 · Boss Punch: its Boons, on its own
Do: Drop the **Buckler** on **Tobin (level 1)**, wield it in the off hand with his Dirk (Buckler Mastery 10); in a combat with two **Orc Warriors**, use Boss Punch on one, then a Basic Attack with the Dirk against the other, then against the punched one.
Expect: When the punch's damage lands, Boss Punch (Boon) goes on Tobin by itself, aimed at the punched orc. The Basic Attack against the other orc has no Boon; the one against the punched orc has them. Clicking the card's chip instead aims it at the card's target, whatever you have targeted.
Rev: 2

### n880-guard-ignored · v0.0.880 · The roll window names the Guard ignored
Do: When **Tobin (level 1)** uses Gap Thrust (the Dirk) on an **Orc Warrior** with Guard.
Expect: The roll window's passives show "Ignores Guard: all N"; the damage card's ledger has a line "Guard (all ignored) 0".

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
