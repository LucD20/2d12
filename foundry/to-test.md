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

### folk-gold · v0.0.756 · Stone Blood, Steel Rebound and Catch the Blade are offered on a melee Strike's damage; each answered on its own
Do: In a combat, an **Orc Warrior** hits **Durgan (level 1)** (Stone Blood; Gothic Harness worn: Steel Rebound) with its Hamstringing Axe (melee Strike) that damages him; Pass on Steel Rebound, then Use Stone Blood. Then its Barbed Javelin (ranged) damages him. Repeat the axe on **Tobin (level 1)** (Brigandine worn: Catch the Blade).
Expect: The axe's damage offers Durgan Stone Blood and Steel Rebound, Tobin Catch the Blade, each reading "A [Melee, Strike] Action damages you". Passing Steel Rebound leaves Stone Blood waiting (Use on one passes the other: once per triggering Action). Used, Steel Rebound's Push 1 and Winded 1 and Catch the Blade's Pressed 1 go on the Orc. The Javelin offers none of them.
Rev: 6

## Hiding

## The HUD

## Starting a combat

## The roll dialog

### fx5-behavior · v0.0.756 · Prone in and out of combat; the named changes of the breaking version
Do: With no combat, give **Kaela (level 1)** Prone and drag her token. Start a combat with Kaela and the **Goblin Sneak**: on the Goblin's turn, drag Kaela; on her turn, try her Advance and drag her; remove Prone, Advance 2 squares, give her Prone again and drag her for the squares left; then use Crawl and drag. Cast one of her fire spells on herself in an area (Unburnt). Open Armor of Faith (Paladin) and Blade and Bow (Archer) in the compendium. On **Tobin (level 1)**, open his Basic Attack at the Goblin Sneak.
Expect: Out of combat the drag moves her. In combat every drag is refused ("Kaela can't move (Prone)"), on the Goblin's turn too and after the Advance's squares; the Crawl's square moves her. Advance is refused with "Kaela can't use Advance. Prone: they can't use [Move] Actions or Evade."; Unburnt keeps her from her own fire. Armor of Faith and Blade and Bow say "Not automated yet". Tobin's chips read as in v0.0.749. No console error.
Rev: 1

### fx-save-vulnerable · v0.0.756 · Vulnerable on a Save: one number, read when the Save is rolled
Do: Give **Tobin (level 1)** Vulnerable 2; **Kaela (level 1)** opens Blood Bloom at him (look at "Their Saves"), uses it. Open Tobin's Save, close it, change his Vulnerable to 1 (token HUD), then open it again and Roll; once more, open it, change Vulnerable to 3 with the dialog open, then Roll; open each Save card's sum.
Expect: Kaela's "Their Saves", Tobin's dialog and the card's sum read "Vulnerable" with its count beside it (▼2, −2), never "Vulnerable 2 2" or "Vulnerable 2 ▼2". The Save rolled after the change to 1 has 1 Bane; the one changed to 3 while open rolls with 3 Banes.
Rev: 2

## Conditions and their Tiers

### fx5-applied-edit · v0.0.756 · An applied Effect edited in play
Do: Give **Tobin (level 1)** Vulnerable 2 for 2 rounds (token HUD). Open the Effect from his dock, change its value to 3 and its duration to the end of his turn, close. Then open it again, click "+ Add an ending", add a Body Save (Shake Off), click a few of the window's buttons; close; hover it in the dock.
Expect: "+ Add an ending" opens its list ("It ends…"). The buttons' text stays readable when clicked and focused (never black on dark). The dock shows Vulnerable 3 and "until the end of their turn"; after the second edit the hover card reads "Lasts until the end of their turn, or until a Body Save (DC 13) with Shake Off (1 AP) ends it", and Shake Off appears in his Situational tab. No console error.
Rev: 1

### dsn-effects-wait · v0.0.756 · A Tier's Effects wait for the dice; a Save's damage waits for its Damage button
Do: With Dice So Nice on (then with the system's roll animation off in its settings), an **Orc Warrior** uses Trip (1 AP, Basic Actions) on **Aveline (level 1)** until it gets a Tier 2; then **Kaela (level 1)** uses Blood Bloom on **Tobin (level 1)**, he rolls his Save, then Kaela clicks the card's Damage.
Expect: Aveline's Prone appears after the dice land. Using Blood Bloom rolls no dice; Tobin's Save rolls only the Save's dice, and the Effects of his Tier appear after them; the damage dice roll only when Damage is clicked. The cards look as today's.
Rev: 1

### formula-numbers · v0.0.756 · Formulas through the one resolver; Slowed's AP squares
Do: In a combat, give an **Orc Warrior** with 4 AP Hindered and Slowed 2 from the token HUD; look at its squares in the combat strip; end its turn. Give **Kaela (level 1)** Slowed 2 and look at her sheet's AP squares after her turn ends, beside the strip's. **Durgan (level 1)** uses Charge; Kaela applies Cinder Mantle to herself.
Expect: Slowed 2 adds no squares: it still shows 4 filled; after its turn ends it has 2 filled and 2 struck. Kaela's sheet shows its struck squares as the strip does (the same diamond, dashed and struck through, no ×). Its Speed is halved, rounded down. Durgan's Charge moves his Speed + 0, at least 3; Kaela gains Guard 2 + her Power Modifier and Fire Resistance of the same. No console error.
Rev: 2

## Movement

## Reactions and Judge

## Areas, light and Cover

### fx5-zone-light · v0.0.750 · A placed Zone and a token's light follow their edits
Do: **Kaela (level 1)** places Burning Ground near the **Goblin Sneak**; as GM double-click the placed area, change its Hazardous Terrain or add a Difficult Terrain row, save. Then **Aveline (level 1)** uses Smite (her token gains Smite's light); open the applied light Effect from her dock, change its Bright light from 1 to 3, save.
Expect: The placed area takes the new rows at once (its squares, origin and rounds stay), and the Goblin moving in feels them. Aveline's token light grows to 3 squares of Bright light when saved, and goes out when the Effect ends. No console error.

## Ending an encounter and resting

## The Encounter Log

### log-map · v0.0.757 · The Encounter Log's JSON carries the fight's map
Do: On a square-grid scene with a wall through a few squares, a solid Tile and a Difficult Terrain region (or a Zone with a Difficult Terrain row), start a combat with **Kaela (level 1)** and the **Goblin Sneak**; move each once and end the combat. Open the Encounter Log, pick that fight in its list and press its JSON button; also press it during a live combat.
Expect: Near the end of the JSON, a "map" with "grid": text rows the size of the scene plus a border of "#", "#" on the squares the wall passes through and under the Tile, "~" on the Difficult Terrain, "." elsewhere; "walls" lists the walls. A wall drawn exactly on a grid line shows in "walls" but no "#" (that is expected). On a gridless scene there is no "map" and nothing breaks. No console error when the fight ends.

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
