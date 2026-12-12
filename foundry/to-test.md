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
  she was the Strafe Archer), Tobin (Scoundrel, Get Under Its Skin and Heckle, since v0.0.678); the NPCs Goblin Sneak, Orc Warrior, Grave Wisp, Ogre Chieftain.

## The Test checklist

## The map

## Characters and sheets

### fx5-new-world · v0.0.750 · A new world: every rule reads in its new names
Do: Make a new world (v0.0.750 breaks old ones) and import **Kaela (level 1)**, **Aveline (level 1)**, **Tobin (level 1)** and the **Goblin Sneak**; open each one's Features and armor, Details tab. Start a combat with all four.
Expect: Every rule shows its sentence (Unburnt: "Immune to Fire damage" from her own fire spells; Gambeson: Resist 2 Bludgeoning); the conditions of a rule are a read-only sentence. Kaela starts the encounter with Fireblood's Effect. No console error at load or at the combat's start.

### folk-gold · v0.0.748 · Stone Blood, Steel Rebound and Catch the Blade are offered on a melee Strike's damage
Do: In a combat, an **Orc Warrior** hits **Durgan (level 1)** (Stone Blood; Gothic Harness worn: Steel Rebound) with its Hamstringing Axe (melee Strike) that damages him; then its Barbed Javelin (ranged) damages him. Repeat the axe on **Tobin (level 1)** (Brigandine worn: Catch the Blade).
Expect: The axe's damage offers Durgan Stone Blood and Steel Rebound, Tobin Catch the Blade, each reading "A [Melee, Strike] Action damages you"; their Effects no longer say "After the Strike resolves". Used, Steel Rebound's Push 1 and Winded 1 and Catch the Blade's Pressed 1 go on the Orc. The Javelin offers none of them.
Rev: 5

## Hiding

## The HUD

## Starting a combat

## The roll dialog

### chk-dc-label · v0.0.751 · Check and Save buttons show their DC after the name
Do: As GM, with **Kaela (level 1)** selected, send to the chat (Create Button, Words box): `Mind Check; Body Check DC 15; Mind Check vs. Instinct; Instinct Save, DC 14`. Then open **Tobin (level 1)**'s Assess and Tumble cards (the buttons inside their sentences).
Expect: The buttons read "Mind Check DC 13", "Body Check DC 15", "Mind Check vs. Instinct", "Instinct Save DC 14" (the Attribute in full, the DC after the name, 13 shown too). Assess's and Tumble's buttons inside a sentence keep their words alone ("Mind Check", "Appeal roll"): the sentence says the DC.

### chk-vs-attr · v0.0.751 · A Check against the target's Attribute DC
Do: With **Aveline (level 1)** selected, target the **Goblin Sneak** and click the chat's "Mind Check vs. Instinct" button; roll. Then target the Goblin Sneak and the **Orc Warrior** and click it again. Then clear your targets and click it once more.
Expect: The window's Against line says "Goblin Sneak: Instinct DC" with the DC = 11 + its Instinct; the chat card's row is "Instinct DC N". With two targets: "each one's Instinct DC", no extra Bane, one roll with a row (and Tier) for each creature against its own DC. With no target, the bottom bar asks "Against whom?" with the tokens' pictures (click a token or its picture; Cancel rolls nothing).

### fx5-behavior · v0.0.750 · The named changes of the breaking version
Do: Give **Kaela (level 1)** Prone and try her Advance; cast one of her fire spells on herself in an area (Unburnt). Open Armor of Faith (Paladin) and Blade and Bow (Archer) in the compendium. On **Tobin (level 1)**, open his Basic Attack at the **Goblin Sneak**.
Expect: Advance is refused with "Kaela can't use Advance. Prone: they can't use [Move] Actions or Evade."; Unburnt keeps her from her own fire. Armor of Faith and Blade and Bow say "Not automated yet" (done by hand). Tobin's chips read as in v0.0.749 (Gang Up, Dirty Fighting). No console error.

### fx-words-roll · v0.0.749 · The roll dialog's reasons in the new words
Do: Give **Sylwen (level 1)** Prone (token HUD) and open her Basic Attack with a bow at the **Goblin Sneak**; then open her Shove while Prone. Give the **Ogre Chieftain** Pressed 1 and open its Check. Give **Tobin (level 1)** Feint (Boon) aimed at the Goblin Sneak (his Feint on it), then open his Basic Attack at the **Orc Warrior**.
Expect: Sylwen's chips read "Their [Melee] Actions: 1 Field Bane." with the n/a reason "only [Melee] Actions" on the bow; Shifting Aim's Field Boon shows n/a "they haven't moved since their last Strike this turn" until she moves (then on). The Ogre's Pressed chip is n/a "only [Strike] Actions". Tobin's Feint (Boon) is n/a "only against Goblin Sneak"; Dirty Fighting without a Light weapon says "only with a Light weapon".

### fx-words-target · v0.0.749 · A target's Prone and Provoked's reason
Do: Knock the **Goblin Sneak** Prone; **Sylwen (level 1)** opens a bow Basic Attack at it, then **Aveline (level 1)** a sword Basic Attack. Then give **Aveline** Provoked from the **Orc Warrior** and open her Basic Attack at the Orc.
Expect: On the Goblin's line the bow shows "Prone: 1 Field Bane" counted and the Field Boon chip n/a "only [Melee] Actions"; for Aveline the Boon counts and the Bane is n/a "only [Ranged] Actions". Aveline's Provoked chip is n/a "its targets include Orc Warrior".

### fx-save-vulnerable · v0.0.748 · Vulnerable on a Save: one number, read when the Save is rolled
Do: Give **Tobin (level 1)** Vulnerable 2; **Kaela (level 1)** uses Blood Bloom on him. Open Tobin's Save, close it, change his Vulnerable to 1 (token HUD), then open it again and Roll; once more, open it, change Vulnerable to 3 with the dialog open, then Roll.
Expect: The line reads "Vulnerable" with its count beside it (▼2), never "Vulnerable 2 2"; the dialog's title has no row text. The Save rolled after the change to 1 has 1 Bane; the one changed to 3 while open rolls with 3 Banes.
Rev: 1

### steady-draw-tiers · v0.0.748 · Steady Draw is chosen after the roll, from the card's button
Do: In a combat, **Sylwen (level 1)** makes a Basic Attack against an **Orc Warrior**, once getting a Tier 1 and once a Tier 2 or 3 (two encounters, or reset it).
Expect: The roll dialog has no Steady Draw chip. On a Tier 1 the card has only Damage; on a Tier 2 or 3 it has "+ Steady Draw (1 AP: 2dE)" left of Damage (Dirty Fighting's look): it pays 1 AP and the damage gets 2dE more; Damage alone pays nothing. Once used, the next encounter's card offers it again, not this one's.
Rev: 1

### no-narration · v0.0.748 · Release and Regrip act at once; a Thrown weapon can be thrown
Do: **Tobin (level 1)** uses Release (Basic Actions) with only his Dirk in hand, then takes it again and uses Regrip, from the sheet and from the HUD. Then he makes a Basic Attack at an adjacent **Goblin Sneak** and presses "Roll · Dirk (thrown)" in the roll dialog; then at a Goblin 3 squares away.
Expect: Release drops the Dirk at once (no click on the card's chip; with two things held, the pick window asks); Regrip opens its choices at once. No chat line restates them. The dialog has two Roll buttons, "Roll · Dirk" and "Roll · Dirk (thrown)"; thrown, the card is [Ranged], deals 1 less [W] on Tiers 2 and 3 and the Dirk lands Dropped. At 3 squares the thrown one is chosen by itself and "Roll · Dirk" is out of range.
Rev: 1

## Conditions and their Tiers

### fx5-applied-edit · v0.0.750 · An applied Effect edited in play
Do: Give **Tobin (level 1)** Vulnerable 2 for 2 rounds (token HUD). Open the Effect from his dock, change its value to 3 and its duration to the end of his turn, close. Then open it again and add an ending (a Body Save, Shake Off), close; hover it in the dock.
Expect: The dock shows Vulnerable 3 and "until the end of their turn"; after the second edit the hover card reads "Lasts until the end of their turn, or until a Body Save (DC 13) with Shake Off (1 AP) ends it", and Shake Off appears in his Situational tab. No console error.

### fx-words-hover · v0.0.749 · Sentences and hover cards in the new words
Do: Give **Kaela (level 1)** Daunted from the **Ogre Chieftain**, Immobilized and Feint (Boon) aimed at the **Goblin Sneak** (Tobin's Feint); hover each in the effects dock and open each Effect's sheet (Details). Then try Kaela's Evade, and her Advance.
Expect: Daunted: "Their Rolls: 1 Bane, while they see Ogre Chieftain. Moving closer to Ogre Chieftain is Difficult Terrain for them, while they see Ogre Chieftain." Immobilized: "They can't use [Move] Actions or Evade, except Break Free. They can't willingly move." Feint (Boon): "Their [Strike] Actions against Goblin Sneak: 1 Boon times its value." and its Ends "until they use a [Strike] Action whose targets include Goblin Sneak". Evade and Advance are refused with "Immobilized: they can't use [Move] Actions or Evade".

### fx-words-staggered · v0.0.749 · Staggered's refusal and the chat lines
Do: Give **Durgan (level 1)** Staggered (Reactions) from the token HUD; have the **Orc Warrior** move next to him and act so a Reaction would be offered (Rebuke). Then open **Kaela (level 1)**'s Fireblood and Unburnt features (Details).
Expect: No Reaction prompt; where it says why, it reads "Staggered: they can't use a Reaction". Fireblood: "After they use a [Fire, Spell] Action that costs 2 AP or more, unless a release went into it: they gain Fireblood (raised by 1, at most 3), once a turn." Unburnt: "Immune to Fire damage from their own [Fire, Spell] Actions."

### dsn-effects-wait · v0.0.748 · A Tier's Effects wait for the dice
Do: With Dice So Nice on (then with the system's roll animation off in its settings), an **Orc Warrior** uses Trip (1 AP, Basic Actions) on **Aveline (level 1)** until it gets a Tier 2; then **Kaela (level 1)** uses Blood Bloom on **Tobin (level 1)** and he rolls his Save.
Expect: Aveline's Prone appears after the dice land, not while they roll; the Effects of Tobin's Save Tier appear after his dice and the roll animation. The cards look as today's (no old Save card).

### formula-numbers · v0.0.748 · Formulas through the one resolver; Slowed's AP squares
Do: In a combat, give an **Orc Warrior** with 4 AP Hindered and Slowed 2 from the token HUD; look at its squares in the combat strip and on its sheet; end its turn. **Durgan (level 1)** uses Charge; **Kaela (level 1)** applies Cinder Mantle to herself.
Expect: Slowed 2 adds no squares: it still shows 4 filled (Slowed takes nothing until it regains AP); after its turn ends it has 2 filled and 2 struck. Its Speed is halved, rounded down. Durgan's Charge moves his Speed + 0, at least 3; Kaela gains Guard 2 + her Power Modifier and Fire Resistance of the same. No console error.
Rev: 1

### context-damage · v0.0.748 · Effects from a damage card and a Zone keep their Action
Do: An **Orc Warrior** uses Trip's 2 AP Version (Basic Actions) on **Durgan (level 1)** for a Tier 2 or 3 (it deals damage and knocks him Prone); then **Kaela (level 1)** places Burning Ground on an **Orc Warrior**; hover each Effect in the dock.
Expect: Durgan's Prone works as before and waits for the dice; each Effect's From line names its Action (Trip with its Tier; Burning Ground). No console error.
Rev: 1

## Movement

## Reactions and Judge

### shield-wall-before · v0.0.748 · Shield Wall is offered when a Strike is used, before its roll
Do: In a combat, give **Aveline (level 1)** the Action Shield Wall (compendium Actions) and raise her shield; an **Orc Warrior** uses its Hamstringing Axe (a Strike) against **Durgan (level 1)** beside her. Then **Sylwen (level 1)** (Buff Coat) is hit by a Strike for a Tier 1 or 2.
Expect: Shield Wall is offered as the Orc uses the axe, before its roll is made (the roll waits for the answer), its sentence "A creature uses a [Strike] Action against the target while your shield is raised"; no Shield Wall offer after the roll. Sylwen's Slip Aside reads "You Evade 1." (no "After the Strike resolves").

### rooted-line · v0.0.748 · Rooted Line is offered when an ally within Reach would be pushed
Do: Drag Rooted Line (Actions, Folk) onto **Durgan (level 1)**, with **Aveline (level 1)** adjacent, both in the combat. An **Orc Warrior** uses Shove (Basic Actions) on Aveline with the console open (F12). Repeat with Durgan himself pushed, and with Aveline 2 squares away.
Expect: Before the push squares are chosen, Durgan is asked for Rooted Line; used, Durgan and Aveline get the Effect Rooted Line (+2 Steadiness, 1 round) and the push is 2 shorter. Durgan pushed: offered too. 2 squares away: not offered. Each push prints "[twod12 wouldForcedMove]": if it isn't offered, paste that line in the report.
Rev: 3

### stone-sense · v0.0.748 · Stone-Sense's waves only on creatures of the combat
Do: Drag Stone-Sense (Features, Folk) onto **Durgan (level 1)**. Put a Hidden **Goblin Sneak** within 4 squares on his ground, first with no combat, then in a started combat with both in it; then on a raised level.
Expect: With no combat (or the Goblin not in it) no purple waves show on it; in the combat, on his ground, it shows them (Obscured); raised, it doesn't.
Rev: 1

## Areas, light and Cover

### fx5-zone-light · v0.0.750 · A placed Zone and a token's light follow their edits
Do: **Kaela (level 1)** places Burning Ground near the **Goblin Sneak**; as GM double-click the placed area, change its Hazardous Terrain or add a Difficult Terrain row, save. Then **Aveline (level 1)** uses Smite (her token gains Smite's light); open the applied light Effect from her dock, change its Bright light from 1 to 3, save.
Expect: The placed area takes the new rows at once (its squares, origin and rounds stay), and the Goblin moving in feels them. Aveline's token light grows to 3 squares of Bright light when saved, and goes out when the Effect ends. No console error.

## Ending an encounter and resting

## The Encounter Log

## Windows

### fx6-try-it · v0.0.755 · Try it: Fireblood with two Actions, a roll rule with and without a token
Do: Open **Kaela (level 1)**'s Fireblood (on her sheet), Details; open its second rule, "Try it"; pick Fire Bolt, then a 2-AP fire spell; on Fire Bolt press + on "it cost". Then on **Tobin (level 1)**'s Heckle-like rule with an enemy test (or any rule with "an enemy"), Try it with the **Goblin Sneak** as a token on the scene, then from the sidebar.
Expect: Fire Bolt: the AP line fails, "Doesn't apply. Line 4 fails". The 2-AP spell, or Fire Bolt set to 2: "Applies." With a token: the enemy and distance lines are read. From the sidebar: they are unknown ("no token"), with a holds / fails / unknown switch; set by hand, the verdict follows. × closes the strip.

### fx6-code-view · v0.0.754 · A rule as code: checked as typed, completion, Save
Do: Open **Kaela (level 1)**'s Feature Fireblood (a world copy), Details; open its second rule and press "{ }". In the `when`, start a new line `"action:` and use the list (↑ ↓, Tab); add `"bogus": 1,` above `oncePer`; then remove it and change a term to `"action:name:cinder-blast"`; Save.
Expect: The text has one key a line in the listing's order and no id. Completion lists only Action facts this rule can read, with their words. `bogus` shows "Line N … isn't a key" and Save and Listing stay off; the unknown name is a Warning and Save works; after Save the listing shows the new line. Revert puts the stored text back; Esc in the text doesn't close the window.

### fx6-ends-listing · v0.0.753 · An Effect's Ends as lines, an ending's own `when`
Do: For **Tobin (level 1)** (Heckle), open the Effects compendium's Heckle (Doomed) Effect, Details. Click "+ Add an ending", pick "They roll"; on its line click "+ Only when…" and pick "has a trait…", then a trait. Open the Burning Ground Effect (a Zone) and its "+ Add an ending".
Expect: Each ending is one line ("lasts", "until"), with its stored name in grey; a click opens its fields and "remove". The trait shows as an "if" line under "they roll", and the hover text above says it. A Zone offers only Time, Its origin goes Down, Someone ends it, Its origin places it again.

### fx6-rows-listing · v0.0.753 · An Aura's and a Zone's rows as lines
Do: Open the Burning Ground Effect, Details: click its Hazardous Terrain row; then "+ Add a row", Heals. Then on **Aveline (level 1)**'s copy of an Aura Feature (or a new Effect with an Aura rule), open the rule and click a row.
Expect: Each row is a line "for enemies: Hazardous Terrain, …"; a click opens Who, "And the origin", its triggers and damage, "+ Only when…" and "remove". A row's `when` shows as "if" / "unless" lines under it and is edited like a rule's. The Zone on the map uses the new row after it is placed again.

### fx6-listing · v0.0.752 · A rule opens as its lines; a line opens its fields
Do: Open **Kaela (level 1)**'s Feature Fireblood, Details tab. Click its second rule; click the line "that costs 2 AP or more"; then the line "does gives Heat".
Expect: Each rule closed is its sentence; the opened one lists "on", "if" (once, for three lines), "unless", "does", "value", "limit", each with the stored name in grey at the right. The number line opens −/+ and "or more / or less / exactly"; "does" opens the old fields (Gives an Effect, the dropped Heat). A change saves at once and the rule stays open. Esc closes what is open.

### fx6-when-edit · v0.0.752 · Editing a rule's `when` from "+ Add"
Do: On a copy of **Aveline (level 1)**'s Feature in the world's Items, open a rule, "+ Add", type "blood" in the search; pick "are Bloodied"; then on its line "make it “unless”", then "or…" and a Condition.
Expect: The menu lists the rule's parts, then "Only when…" by slot (only what this rule can read; a footer says what isn't offered and why). Each pick adds a line where the sentence puts it, and the sentence above changes with it. "remove" takes the line away; the last one gone, the rule has no `when` (the JSON tab).

### fx6-new-rule · v0.0.752 · A new rule waits until it holds what it needs
Do: On a new world Effect item, Details, "+ New rule", pick "Grants"; then drop the **Goblin Sneak**'s Effect or any Effect from the Effects compendium on the tab.
Expect: The ten types are listed with what each does. Grants opens marked "Not saved yet. A Grants rule needs an Effect or an Action to give"; nothing is in the JSON tab until the drop, then it is saved. "Delete" on the unsaved rule just closes it.

### fx6-name-search · v0.0.752 · Searching an Action by name
Do: On **Tobin (level 1)**'s copy of a Feature, open a rolls rule, "+ Add", "is a named Action…" (under Which Action), type "sh".
Expect: A note says a trait is usually better, with a link to pick a trait. Results list each name once with every place it is found (World items, a compendium, an actor); a click adds `action:name:<slug>`. Under 2 letters nothing is listed.

### builder-dc · v0.0.751 · The button builder's DC choices
Do: As GM, open Create Button (Lucas's GM view); pick the Check kind, Mind; try DC "A number" (13, then 15) and "The target's DC" with Instinct picked; then the Save kind, "The Action's DC" and "A number". Send one of each to the chat and use the Check vs. Instinct with **Aveline (level 1)** against the **Goblin Sneak**.
Expect: Check: two DC choices only ("A number", "The target's DC" with Body / Mind / Appeal / Instinct, the Check's own Attribute lit by default); no "The user's Power DC" or "Arms DC". The text reads `@Check[mind|dc:13]`, `@Check[mind|vs:instinct]`. Save: "The Action's DC" or "A number". Buttons as in chk-dc-label.

### fx5-save-item · v0.0.750 · Saving a rule on an item, on an actor's item and on a world Effect
Do: On **Kaela (level 1)**, open her Gambeson, Details tab, change its Resist from 2 to 3 and close; reopen it. Then drag the Effect **Vulnerable** from the Conditions compendium into the world's Items, open it, change a number of its rule, close and reopen. Then on **Tobin (level 1)** open Dirty Fighting and delete its rule's extra damage, close and reopen.
Expect: Each change is kept after reopening, and a deleted part stays deleted (it doesn't come back with its old value). Kaela's sheet shows Resist 3 Bludgeoning. No console error on any save.

### checklist-copy · v0.0.748 · The checklist bar's text can be copied
Do: As GM, with **Durgan (level 1)** in the world, open the Test checklist bar; select some of a test's Do text with the mouse and copy it; press the bar's "Copy Do".
Expect: The text can be selected and copied; "Copy Do" puts the test's Do in the clipboard (a notice says so). Dragging the bar by its head still works.
