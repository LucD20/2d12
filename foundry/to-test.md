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

### ai-pc-sheet · v0.0.759 · The PC sheet's words: no capitals, no placeholders, the book's Bloodied
Do: Open **Aveline (level 1)**'s sheet in the dark theme. Give her Vigor damage past her Vigor, then Resolve damage past her Resolve; look at the bars, the Effects tab (hover nothing: read the Bloodied line), the Actions tab's Favorites with none, the Items tab, the Skills tab, the Upkeep part (Recovery, Sleep, Rest) and GM notes. Damage her to 0 and read the Down box. Again in light.
Expect: The bars' tags read "Bloodied" and "Strained" (not capitals); Bloodied says Steadiness −1 and that any creature can pass through her space, Strained says Speed −2 (the book's words). Empty lists read "No favorites. Right-click an Action to add one.", "No Conditions.", "No Effects.", "No Mastery.", "No weapons."; Upkeep reads "Upkeep: not written yet."; Sleep and Rest read the same sentence on the sheet and in their windows; the Down box reads "Down · …". No heading in spaced capitals.

### ai-npc-sheet · v0.0.759 · The NPC sheet and its Builder tab
Do: As GM, open the **Orc Warrior**'s sheet: its Actions tab with "New Action", its Items tab ("New item", the loot note) and its Builder tab (Assess, the role, Tags, Immunity, Resistance, Weakness). Hover AD and WD. Click each toggle and button of the Builder tab in the dark theme, then in light.
Expect: "New item" (no capital I); the loot note reads "Loot only: it changes none of its numbers."; Assess shows "DC 13; 16 for a rare creature"; AD's and WD's card read "AD: its rating + bonuses". Every Builder toggle and button reads clearly in both themes (no white text on a pale fill).

### folk-gold · v0.0.756 · Stone Blood, Steel Rebound and Catch the Blade are offered on a melee Strike's damage; each answered on its own
Do: In a combat, an **Orc Warrior** hits **Durgan (level 1)** (Stone Blood; Gothic Harness worn: Steel Rebound) with its Hamstringing Axe (melee Strike) that damages him; Pass on Steel Rebound, then Use Stone Blood. Then its Barbed Javelin (ranged) damages him. Repeat the axe on **Tobin (level 1)** (Brigandine worn: Catch the Blade).
Expect: The axe's damage offers Durgan Stone Blood and Steel Rebound, Tobin Catch the Blade, each reading "A [Melee, Strike] Action damages you". Passing Steel Rebound leaves Stone Blood waiting (Use on one passes the other: once per triggering Action). Used, Steel Rebound's Push 1 and Winded 1 and Catch the Blade's Pressed 1 go on the Orc. The Javelin offers none of them.
Rev: 6

## Hiding

## The HUD

### ai-hud-labels · v0.0.759 · The HUD's small labels without spaced capitals
Do: Select **Sylwen (level 1)**'s token in a combat: look at the HUD's bars, stat keys (AD, WD, Spd), Surge (click it: its Changes list), the Action columns, the Basic Actions groups and a hand tile; deselect to see the party strip (Momentum). Then roll a Favored attack with the roll animation on.
Expect: The small labels are in their own case (Vigor, Resolve, Surge, Changes, Momentum, the Frequency columns), not in spaced capitals; nothing overflows its box. The roll animation's tag reads "Favored: keep the 2 highest".

## Starting a combat

## The roll dialog

### ai-dmg-button · v0.0.759 · The damage card's Damage button is the bronze button in both themes
Do: In the dark theme, use **Sylwen (level 1)**'s Basic Attack on the **Goblin Sneak** and roll its damage with auto-apply off: on the damage card hover, click and Tab to "Damage", then look at Half, Double, Block and the Lethal menu. Target two creatures for a second damage card (one row each, and All). Again in light. On the Action card, look at its own Damage button.
Expect: "Damage" is the filled bronze button with light text at rest, darker bronze on hover and pressed, a gold ring with the keyboard; never a cream box with black text. Half, Double and Block are outlined with the page's ink; Block, pressed, keeps its mark. The Action card's Damage button is the same bronze. The same in light.

### ai-roll-window · v0.0.759 · The roll window's notes
Do: Use **Aveline (level 1)**'s Charge (a Setup movement) on the **Orc Warrior**: read the note in the roll window. Then roll a Strike as GM and read the line under the Tier preview.
Expect: "Setup movement comes after the roll. Range, Cover and Flanking update when you move." (no bold lead, no dash); "Click a Tier to force it."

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

### ai-rx-tags · v0.0.759 · The Reactions card's tags and the trigger callout
Do: In a combat, have the **Orc Warrior** strike **Durgan (level 1)** so Stone Blood (Interrupt) is offered; then let a Trigger Reaction be offered (**Sylwen (level 1)**). Watch the callout at the left edge. After a Reaction during a move, read the bar.
Expect: The card reads "Can react" and "Stack" in their own case, the tag "Interrupt" or "Trigger" (not capitals); the callout's small line and title are not spaced capitals; the movement bar reads "Finish your movement, or change it?".

## Areas, light and Cover

### fx5-zone-light · v0.0.750 · A placed Zone and a token's light follow their edits
Do: **Kaela (level 1)** places Burning Ground near the **Goblin Sneak**; as GM double-click the placed area, change its Hazardous Terrain or add a Difficult Terrain row, save. Then **Aveline (level 1)** uses Smite (her token gains Smite's light); open the applied light Effect from her dock, change its Bright light from 1 to 3, save.
Expect: The placed area takes the new rows at once (its squares, origin and rounds stay), and the Goblin moving in feels them. Aveline's token light grows to 3 squares of Bright light when saved, and goes out when the Effect ends. No console error.

## Ending an encounter and resting

### ai-rest-words · v0.0.759 · Sleep, Rough Rest and Rest say one sentence each
Do: On **Durgan (level 1)**'s sheet, open the Upkeep part and click Sleep, then Rest; as GM, open the rest picker for the party (Sleep, Rough Rest, Rest).
Expect: Each says the book's verbs, the same sentence on the sheet, in the picker and in its confirm window: Sleep "You remove all your Nonlethal damage, use your Daily Actions again and reduce Exhausted by 2…"; Rest "You remove all your damage, regain all your Rally Points and roll a Body Check and a Mind Check for your Wounds. Includes a Sleep."

## The Encounter Log

### ai-enclog · v0.0.759 · The Encounter Log's tiles and heads in plain words
Do: As GM, after a short fight of **Aveline (level 1)** against the **Goblin Sneak**, open the Encounter Log (2d12 tools, GM: "Encounter log") and the Damage report.
Expect: The tiles read "Damage the party took", "Damage prevented", "PC damage a round", "Reactions used / offered", "Watchlist"; heads and table heads in their own case, no spaced capitals.

## Windows

### ai-rule-editor · v0.0.759 · The rule editor's headings and lines
Do: Open **Kaela (level 1)**'s Fireblood Effect sheet, Details (dark, then light): read the headings, click "+ New rule", open a rule, a moment ("Start of each of their turns"), "+ Add an ending", the Hover text line, "If it's applied again", Automated, Advanced; switch Where to "On the map (a Zone)". Then open her Fire Bolt Action sheet: The card, Versions, While you have this Action.
Expect: Headings in their own case, no spaced capitals and no subtitle: "Where", "Rules (N)", "New rule", "Ends at the first of:", "Inside the area". No "bearer", no "exclusivity group", no version numbers; the moments say "their"; a status line reads "Not saved." or "No changes."; the drop boxes read one line ("Drop an Effect here").

### ai-item-sheets · v0.0.759 · The item sheets' words
Do: From the compendiums, open a Talent, a class Feature, a weapon (the Dagger), an armor, a gear item and the Dwarf folk (Arts tab); on each read the headings and the grey help with the Show help box on.
Expect: "Rules" (not "Passive Rules"), "Vigor damage", "Players do" with "What Foundry leaves to the players"; the help lines are one short sentence each; "Extra Armor", "Extra Reach"; the folk's Arts read "Not written yet. No Art lists yet."; drop boxes read "Drop an Action here" or "Drop an Action, a Feature or a Talent here".

### ai-settings · v0.0.759 · The settings window in plain words
Do: As GM, open Configure Settings, the 2d12 part: read the group names, the filter, each setting's name and hint, and the Damage numbers style and Area animations choices.
Expect: Groups "Combat", "Reactions", "What players see", "HUD and Combat Strip", "Map, effects and sound", "World data", with no list under them; the filter reads "Filter"; no legend and no pills (only "Reload" and World / Client in plain text); hints in the "On: … Off: …" form or one short line; no "Subtle", "Codex", "Direction 3", "Editorial", "&".

### ai-tools-windows · v0.0.759 · The 2d12 tools, the Encounter builder and the small windows
Do: As GM, open the 2d12 tools button (token controls), then its Encounter builder: add the **Orc Warrior** twice. Open the Initiative window's squad menu with **Aveline (level 1)** and **Durgan (level 1)**, the Lead or Group Check window, the Button Builder, the Generate Action window and the class window (Aveline).
Expect: The drawer's groups "Map", "Height and time", "GM", its entries in sentence case with no subtitle but Light levels'; the builder titled "Encounter builder", "Enemies (2)", "By rank", "This world's NPCs", "PCs", "T (the CVs added up) … · Q (their squares added up) …", the band in its own case; the squad menu "Add to squad N", "Join a squad", "Start a squad with…"; the Lead or Group Check's line "Chapter 11"; no reassuring lines ("Nothing is created until you click.").

### ai-bronze-hover · v0.0.759 · The bronze button's hover is darker, readable in both themes
Do: In the dark theme, hover **Aveline (level 1)**'s Smite Version tabs (the selected one), the Rally window's Use (**Durgan (level 1)**, Steel Yourself), the rule editor's "+ New rule" (**Kaela (level 1)**'s Fireblood) and the HUD's Action buttons. Again in light.
Expect: Hovered, each bronze button turns a darker bronze and its light text stays clear (no paler bronze, no cream).

### fx6-try-it · v0.0.757 · Try it: Sworn Blade, Low Blow, Fireblood, a roll rule with and without a token
Do: Open **Aveline (level 1)**'s Sworn Blade (on her sheet), Details; open its rule, "Try it"; then pick Smite in "They use", then Basic Attack again. Do the same with **Tobin (level 1)**'s Low Blow. Open **Kaela (level 1)**'s Fireblood, its second rule, Try it; pick Fire Bolt, then a 2-AP fire spell; on Fire Bolt press + on "it cost". Open Aveline's Gothic Harness, Try it. Then a rule with "an enemy" (Heckle's), Try it with the **Goblin Sneak** as a token on the scene, then from the sidebar.
Expect: Sworn Blade and Low Blow open with Basic Attack already picked: "✓ holds · they use Basic Attack", "Applies." Smite: "Smite isn't Basic Attack", "Doesn't apply." Before an Action is picked a line on it is "unknown · no Action picked", never fails. Fire Bolt: "Doesn't apply. Line 4 fails"; the 2-AP spell or Fire Bolt set to 2: "Applies." Gothic Harness: its Stealth line is unknown ("Try it doesn't pick the roll"), with the switch. With a token the enemy and distance lines are read; from the sidebar they are unknown with a holds / fails / unknown switch. No red "couldn't read the creatures" line. × closes the strip.
Rev: 1

### fx6-vtabs-ink · v0.0.758 · The Action sheet's Version tabs and the Rally window's count in the bronze button
Do: In the dark theme, open **Aveline (level 1)**'s Smite, Details: look at its Version tabs (2 AP, 3 AP, + Version); click the other tab, hover each, press Tab to reach them with the keyboard. Switch Foundry's Applications theme to light and look again. Then give **Durgan (level 1)** some damage and use Steel Yourself at 2 AP ("You use 2 Rally Points"): in the Rally window click 1, then 2, hover Cancel and Use; again in light.
Expect: The selected Version tab is the filled bronze button with light text, its damage line light too; the others are outlined with the page's ink (no filled box), a faint wash on hover, a gold ring with the keyboard; the tab line under them bronze. In the Rally window the chosen count and "Use" are the same bronze button with light text (never a cream box with black text); Cancel and the other counts are outlined. The same in light.

### fx6-button-ink · v0.0.757 · The rule editor's selected buttons keep a light ink
Do: In the dark theme, open **Kaela (level 1)**'s Fireblood, Details. Click "+ New rule"; click it again; open the second rule, click its line "that costs 2 AP or more" and pick "or less", then "or more"; click "+ Add", then "Try it". Hover and click each. Then switch Foundry's Applications theme to light and look again. Then start a combat and open the Fireblood Effect Kaela gains from her dock: click "+ New rule" and a segment of one of its rules.
Expect: A selected or pressed button ("+ New rule" while its list is open, "+ Add", "Try it", the chosen segment, a holds / fails / unknown switch) is the filled bronze button with light text, hovered a darker bronze; never black text, never a cream box. Others are outlined with the page's ink, a faint wash on hover, a gold ring with the keyboard (Tab). The same in light, and in the applied-Effect window.
Rev: 2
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
