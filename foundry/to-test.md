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
- The names: the compendium's PCs Aveline (Paladin, Smite), Durgan (Paladin, Lay On Hands), Sylwen (Archer, Quick Shots), Kaela (Sorcerer, Fire Bloodline, since v0.0.604;
  she was the Strafe Archer); the NPCs Goblin Sneak, Orc Warrior, Grave Wisp, Ogre Chieftain.

## The Test checklist

## The map

## Characters and sheets

### kaela-spells · v0.0.671 · Kaela's spells are her picks
Rev: 1
Do: In a new world, open **Kaela**'s sheet and her class window (the Sorcerer's level 1 Spells).
Expect: Fire Bolt and Cinder Stride are her two spell picks (Cinder Stride among the Sorcerer's spells, beside Fire Bolt and Burning Ground); no extra Action outside the class.

### sheet-dark · v0.0.671 · The sheets open dark
Rev: 1
Do: With Foundry's Interface and Applications color schemes both on Default, open **Aveline**'s sheet and the **Orc Warrior**'s; then set Applications to Light and open them again.
Expect: On Default both open dark; on Light both open light. If one still opens light on Default, run `await game.twod12.themeInfo()` in the console and paste what it prints.

### npc-power · v0.0.671 · An NPC shows Power beside Arms
Rev: 1
Do: Open the **Orc Warrior**'s sheet (its main tab).
Expect: The Modifiers at the top show Arms +2 and Power +2, each with its DC.

### npc-builder · v0.0.671 · The NPC Builder, remade
Rev: 2
Do: Open the **Orc Warrior** (from the compendium, in a new world) and go to its Builder tab. Click Health High, then type Health 56, then type Vigor 40; click Damage High, then Low; type the name "Orc Brute" in the Builder's name field, then Vigor 30; click the four rank buttons in turn (Elite, Grunt, Minion, Standard); type a CV of 130, then press "Computed N"; type Body 5 and Speed 9.
Expect: The window widens to about 920 (no more), the form beside the stat block. Health High fills 63 (39 / 24, the split kept) and lights High; 56 lights no cell and the CV column shows +6%; Vigor 40 makes the total 61. Damage High: the CV column +12% and the CV goes up; Low: −12%. The name stays "Orc Brute" after every later change (never "Orc Brute,Orc Brute"). Elite: Health on a preset keeps its rating, one of your own scales; Minion: a Ticks row, no Health presets; the CV follows each time. A typed CV stays until "Computed N"; Body 5 and Speed 9 are kept, with a small note under the Attributes. The stat block follows every change.

### npc-builder-2 · v0.0.671 · The Builder's lists and Knowledge
Rev: 2
Do: On the **Grave Wisp**'s Builder tab: add a Resistance Fire 5 with the add line, remove it with its cross; add the Tag Undead; press "+ Add" and choose A new Reaction; press Open on Pass Through, then the cross on the new Reaction; click Common knowledge's edit button and write a second line in bold; add the skill Arcana to Assess and set its DC to 16.
Expect: The Immunity / Resistance / Weakness add line is one line (type, number, the three buttons). Each change saves and shows on the stat block at once. "+ Add" opens the system's pick window and the new card's sheet; Open opens Pass Through's sheet; the cross deletes the Reaction. Common knowledge shows formatted. Each Assess skill has its own DC field; the stat block reads "Religion DC 13, Arcana DC 16 · with Mind or Instinct".

### creation-window · v0.0.664 · The character creation window
Rev: 1
Do: In the Actors directory, press the New character button (no PC needed: it makes a new one). Make **Durgan** again: Dwarf, Stone Blood; Paladin, Body and Mind, Vigor high, "Arms +1, Power +2", Right; Binding Light and Shield of Faith; Medicine 2, Craft 1, Strong Back, the subjects "Stonework and mines" and "Dwarven clans"; name him on the Summary; Create. Then open the window again and press Quick build on the first step.
Expect: The window as the mockup (dark and light): the step line shows each step's choices, the numbers line follows every click (Body +2, Mind +2, Appeal −1, Instinct +1, Vigor 33, Resolve 17, Speed 4, Arms +1, Power +2), the footer names what is missing and Create is off until all is chosen. Created: a sheet equal to **Durgan (level 1)**'s for Attributes, Health 33 / 17, Rally 7, Speed 4, Modifiers, the Paladin's Features, both Hallmarks, Stone Blood, the Skills tab and Strong Back. Quick build fills every choice but the subjects and the name.

### skill-talents · v0.0.663 · The Skill Talents
Rev: 1
Do: Open **Durgan (level 1)**, the Skills tab, then the Build tab; then open **Sylwen (level 1)**'s Skills tab and click the card's name or open the Talent from the Build tab.
Expect: Under "Skill Talent", Durgan's **Strong Back** card: "Skill Talent" on its title line, its Flavor, Bronze, "Skills: Athletics, Survival", then its two paragraphs as Passive. On Build, a row named Strong Back, labelled "Skill Talent". Sylwen's **Hidden Ways**: "Skill: Survival", the text, then Tier 1 to Tier 3 as a list. Aveline has Sworn Before the Gods, Kaela Look at Me. Light and dark both readable.

### skills-tab · v0.0.662 · The Skills tab
Rev: 1
Do: Open **Durgan (level 1)**, the Skills tab; click Medicine's "Mind +4", roll; then click General knowledge's Mind. Then, as the GM, press Edit: take Craft to 0 and Athletics to 1, write a new Knowledge subject; Done. Then, as a player, look for Edit on **Sylwen (level 1)** before and after a Rest.
Expect: The table as the mockup: Medicine 2 (Mind +4, Body +4), Craft 1, Knowledge 2 (Mind +4, Instinct +3) with "Stonework and mines · Dwarven clans", "Skill points 3 / 3 · Cap +2". A total opens the Check window (DC, Boons and Banes, Favored / Doomed) and its chat card reads "Medicine Check (Mind)" with Mind + Medicine +4. In Edit, + is off at the cap (+2) and with no point left, − at 0; Knowledge's + is off (its +2 is Stage 0's cap); the subject saves. A player sees no Edit until a Rest during Stage 0. Light and dark both readable.

### folk-feature-choice · v0.0.661 · A character's folk feature
Rev: 1
Do: Drop the **Dwarf** from "Classes and Folk" on a new character; choose nothing, then Stone-Sense, Confirm. Then complete a Rest with **Durgan (level 1)**, press Swap on a Rest on his Build tab, pick "Folk feature", change Stone Blood to Rooted Line. Then, as a player, try the same on **Durgan** without a Rest.
Expect: The window lists Stone Blood, Rooted Line and Stone-Sense, and its Confirm waits for one; Stone-Sense is on the new character's sheet. After the Rest, Durgan's Stone Blood is gone and Rooted Line is on his sheet. Without a Rest a player is told to complete one first (Swap on a Rest is refused); a GM can always change it. At Stage 1 the folk feature is no longer offered.

### class-levels-edit · v0.0.660 · A class's levels edited on its sheet
Rev: 1
Do: Import the Paladin, open it, Edit, level 2: rename "Encounter Pick", switch it to every one and back, step its count to 2 and back, drop Volley on it, drag Volley above Bulwark of Faith, remove Volley, Add a group, remove it, remove "Escalation Hook" (Cancel). Then level 5: drop a card on its line. Then make a new character with that class, and level **Aveline (level 1)** to 2 with the compendium's Paladin.
Expect: Each change shows at once, level 2 stays open and the sheet's scroll stays; removing a group with cards asks first. Level 5 gets a group "New group" (every one) and is no longer dimmed on the rail. The class window on the new character offers exactly the groups the sheet shows; Aveline's level 2 is unchanged (the compendium's Paladin).

### class-sheet · v0.0.659 · The Class item sheet as a stat block
Rev: 1
Do: Open the **Paladin** from the compendium "Classes and Folk" (locked); click level 2 on the rail, then a row; click the row again. Then open the **Archer** and the **Sorcerer: Fire Bloodline**.
Expect: The plate with its Flavor; at a glance (Body or Appeal +1, Mind or Instinct +1; high 30, low 15; Rally 6; Heavy; Escalation hook "An ally becomes Bloodied or goes Down"); the Stage table (Health 30 / 15, "not written" for Stages 1 to 3, Rally Points 7 / 8 / 9 / 10); the rail of 15 with levels 3 and up dimmed. A row opens its card under it (Smite's equals the PC sheet's); a second click closes it. The Archer and the Sorcerer show their own numbers; the Sorcerer's levels 2 to 15 are dimmed. No Edit button on the locked class.

### class-sheet-edit · v0.0.660 · Editing a Class on its sheet
Rev: 2
Do: Import the Paladin, open it, Edit: click Instinct in the first pair, set "the high one is" to Arms, Rally +1, type 6 in Stage 1's Health high step; Done. Then drop that class on a new character, and open the class on **Aveline (level 1)**.
Expect: Each change shows at once and the sheet stays where it was: the first pair "Appeal or Instinct +1" (two different always), Modifiers "+2 Arms, +1 Power", Rally 7, Stage 1's Health high "+6 (36)". The class window on the drop has no order to choose. Aveline's class shows the same sheet, nothing of her picks on it.

### folk-cards · v0.0.658 · The folk features are cards
Rev: 1
Do: Open the **Elf** from the compendium "Classes and Folk" and click each of its three rows; then open **Durgan (level 1)**'s sheet and find Stone Blood; use it from the sheet.
Expect: Light Step, Sharp Eyes and Unbound Mind, each its card beside the list as the Folk chapter prints it (Frequency · cost, Flavor, its lines; Bronze). Durgan has Stone Blood (a 0R Reaction, Encounter); using it posts its card with a Guard 6 chip that gives him Guard 6. **Aveline (level 1)** has Push Through, **Sylwen (level 1)** Light Step, **Kaela (level 1)** Never the Same Way Twice.

### folk-sheet-read · v0.0.657 · The Folk sheet reads like the book
Rev: 1
Do: Open the **Dwarf** from the compendium "Classes and Folk" (locked); switch its three tabs. Then open the Folk on **Durgan (level 1)**'s Build tab.
Expect: A name plate (Dwarf, Folk, its italic Flavor line), the lines Attributes "Body +1, Mind +1, Instinct +1, Appeal −1", Health "Vigor +4, Resolve +1" in their colors, Speed 4, Reach 1, Steadiness 1, Size Medium (3); the tabs Features ("No feature yet."), Folk Arts (the "To be decided" box) and Description switch; no Edit button on the locked one. Durgan's copy shows the same sheet, with an Edit button.

### folk-sheet-edit · v0.0.657 · Editing a Folk
Rev: 1
Do: Import the **Human** to the Items directory and open it; press Edit. Change Speed with its stepper, type a Flavor, set Steadiness to −1; drop Smite (Paladin) on the Features line, then three more Actions; drag a row's grip onto another row; press × on one; open the Rules tab; press Done. Then drag a row of the list onto **Aveline (level 1)**'s sheet.
Expect: The lines become fields in place, the values are kept after Done and the cursor isn't lost while typing. Each dropped card is a row (cost, name, Frequency) and its card opens beside the list; the fourth is refused with a notice; the drag reorders; × removes; Rules shows the Passive Rules editor. Read mode reads "+1 to two different Attributes you choose" and "+3 to your Vigor or your Resolve, +2 to the other". The row dragged onto Aveline gives her that Action. Both of Foundry's color schemes are readable.

### folk-rename · v0.0.656 · Species is now Folk
Rev: 1
Do: In a new world, open the compendium "Classes and Folk"; open **Durgan (level 1)**'s Build tab and click his Folk; then open **Aveline (level 1)**'s Folk window and check **Sylwen (level 1)**'s Health.
Expect: The compendium holds the Dwarf, the Elf and the Human; nowhere does a sheet, window or chat card say "Species". Aveline's Folk window offers the Human's choices as before; Sylwen's Health is the same number as in v0.0.655.

## Hiding

### senses-ground · v0.0.669 · Tremorsense only on your ground; Unconscious hears nothing
Rev: 1
Do: In a new world, give the **Orc Warrior** a sense on its Senses (Tremorsense, 6, Gives Clear, Needs ground) and put it in Darkness 4 squares from **Durgan**; with Durgan selected, set his movement to Fly (the token's movement action), then back to Walk; then give the Orc the Unconscious status and look from the Orc's view.
Expect: Walking, the Orc perceives Durgan Clear by Tremorsense; flying, only by Hearing (Hidden). Unconscious, the Orc perceives nothing: no ripple for Durgan from the Orc's view.

### pointout-ends · v0.0.666 · What Point Out gave ends when the target moves
Rev: 1
Do: In a new world, put **Sylwen** and **Durgan** on the map with an **Orc Warrior** in Darkness 6 squares from them (Sylwen perceives it, Durgan doesn't: give Durgan the Blinded status if they both see it). As Sylwen, use Point Out on the Orc for Durgan (Tier 2). Then give Durgan the Blinded status (if he didn't have it) and check Durgan's view; remove it, Point Out again, then move the Orc one square.
Expect: After Point Out, Durgan perceives the Orc as Hidden (the ripple; a "Pointed out" row in the Orc's Hiding entry). A Blinded status added after it ends it (Durgan no longer has the ripple from Point Out). After the second Point Out, the Orc's move ends it too: the "Pointed out" row is gone.

## The HUD

## Starting a combat

## The roll dialog

### attr-rolls · v0.0.670 · Break Free, Tumble and Aid roll as Attribute Actions
Rev: 1
Do: In a new world, give **Aveline** the Immobilized status and use Break Free; with **Sylwen**, target an **Orc Warrior** and use Tumble (1 AP); with Aveline, use Shove on the Orc.
Expect: Break Free's card reads "Roll: Body or Instinct vs. Action DC" and the roll dialog says "Body roll" (or Instinct); Tumble's card has two buttons, "Appeal roll" and "Instinct roll", and the chat card names the roll "Appeal roll" (or Instinct); Shove's roll dialog says "Body roll". Nowhere "Check" on these three.

### assess-roll · v0.0.655 · Assess an enemy: the Check and the groups
Rev: 1
Do: With **Aveline (level 1)**, target an **Orc Warrior** and use Assess (Basic Actions, Utility). Roll; on a Tier 2 or 3, pick the group(s). Then use Assess on a **Grave Wisp**.
Expect: The roll dialog reads "Survival Mind Check" (or Instinct, the higher; the other Roll button rolls the other) against DC 13 (Assess DC). On a Tier 2 a pick window offers Hurts, Guard, Weak spot and Danger (one pick; two on a Tier 3). An "Assess" card in the chat tells the table what was learned (the Orc's AD 13 and WD 13, its lowest Attribute DC Mind DC 10, or Danger: Cleaving Arc). Against the Grave Wisp the skill is Religion and Hurts reads "Resist 3 Psychic, Weak 3 Holy, Immune Cold". On a Tier 1: "No effect", no pick.

### assess-known · v0.0.655 · What is known holds for every creature of that name
Rev: 1
Do: In a combat with two **Orc Warriors**, have **Aveline (level 1)** Assess the first and pick Guard; then have **Durgan (level 1)** Assess the second (as a player if you can).
Expect: Guard isn't offered the second time. Danger, picked twice, names a different Action each time (Cleaving Arc, then the next; an Action the orcs already used in the encounter is skipped).

### assess-statblock · v0.0.655 · The stat block's Assess and Common knowledge lines
Rev: 1
Do: Open the **Ogre Chieftain**'s sheet and post its stat block.
Expect: The card has "Assess: Survival with Mind or Instinct, DC 13" and "Common knowledge: An ogre throws anything it can lift, its own goblins included."

### rd-line-click · v0.0.654 · Click anywhere on a line; an off line is struck
Rev: 1
Do: Give **Aveline (level 1)** Daunted from an **Orc Warrior** she can see; roll her Appeal Check from her sheet. Click Daunted's description text (not the box); click it again. Open Smite on the **Orc Warrior** with **Kaela (level 1)** and do the same on a line there; on a line with a long text, click its "more", then "less".
Expect: Each click on the text switches the line. Off, its amount, name, source and text are all struck, with no "off" word. "more" opens the text without switching the line; "less" folds it.

### shake-off-card · v0.0.654 · Shake Off: one click, the result on its card
Rev: 1
Do: Give **Durgan (level 1)** Lingering; use Shake Off from his sheet or the HUD and roll the Save. Then click the card's Save button again and roll.
Expect: No Use window: the Shake Off card is posted and the Save window opens (no roll mode in it). The result (its Tier, "Durgan: Body Save N vs. DC 13", what happens to the Lingering) appears on the Shake Off card under its Tiers; no second "Shake Off" message. The second roll adds a second result line on the same card.

## Chat cards

## Conditions and their Tiers

### cond-window · v0.0.672 · A condition from the HUD opens its window
Rev: 1
Do: In a new world, on the map, open the **Orc Warrior**'s token HUD and click Vulnerable; set 2, "for 2 rounds", Apply. Then click Vulnerable again. Then click Prone.
Expect: The window reads "Orc is Vulnerable [2] [for] [2] rounds." with the footer "Vulnerable 2 (2 rounds)"; the rounds field shows only when "for" is picked. Applied, it is Vulnerable 2 for 2 rounds; the second click raises it to 3 with no window. Prone's window offers "until it Stands" first and picks it.

### cond-staggered · v0.0.672 · Staggered names its type
Rev: 1
Do: On the **Goblin Sneak**'s HUD click Staggered, pick Round, until EoT, Apply; click Staggered again and pick Reactions. Then try a Round Action and a Reaction with it.
Expect: Two effects, "Staggered (Round)" and "Staggered (Reactions)"; its Round Actions and its Reactions are refused with the reason. Each ends at the end of its turn.

### cond-provoked · v0.0.672 · Provoked N, by a creature
Rev: 1
Do: On **Aveline**'s HUD click Provoked; set 2, Apply, then click the **Orc Warrior**'s token in the bar. Attack the **Goblin Sneak**, then the Orc.
Expect: The bar reads "Provoked 2 on Aveline (until removed): by whom?". Against the Goblin her roll has 2 Banes from Provoked; against the Orc, none. It ends if the Orc goes Down.

### cond-riled · v0.0.672 · Riled and Winded lower Attributes
Rev: 1
Do: Give **Aveline** Riled 1 and Winded 1 from her HUD; open her sheet and roll a Mind Check and a Body Save.
Expect: Mind and Appeal show 1 lower, Body and Instinct 1 lower; the rolls and her Attribute DCs use the lowered numbers. Removing them restores them.

### cond-card-chips · v0.0.672 · Card buttons for the new conditions
Rev: 1
Do: Use **Aveline**'s Shield of Faith on the **Orc Warrior**'s Strike, and her Commandment's Challenge on the **Goblin Sneak**.
Expect: The card shows "Provoked 1" buttons; Shield of Faith's puts Provoked 1 (1 round) on the Orc by Aveline, Challenge on the Goblin, with no origin bar.

### after-every-tier · v0.0.672 · An Effect after the roll runs on every Tier that landed
Rev: 1
Do: Have **Aveline** hit the **Orc Warrior** with an Action whose Effect gives a condition and roll a Tier 1.
Expect: The condition is applied on Tier 1 too (unless the card names its Tiers).

## Movement

## Reactions and Judge

## Areas, light and Cover

## Ending an encounter and resting

## The Encounter Log

## Windows

