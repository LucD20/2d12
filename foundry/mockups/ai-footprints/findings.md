# AI footprints in the Foundry system's text

An audit only (2026-12-14). Nothing in the system was changed. Paths are under `foundry/twod12/`. Text was read from the code and the CSS, not seen in Foundry: where the casing on screen depends on the CSS cascade, it says so.

## The signs used

From Wikipedia's "Signs of AI writing", the ones that apply to an interface:

- **Title Case headings** and labels, **"X & Y" headings**, slashes in the place of words.
- **Em dashes** as a sentence joint; a **bold inline header** followed by a colon.
- **The rule of three** and inventories with an Oxford comma ("A, B, and C").
- **Puffery and AI vocabulary**: subtle, crisp, brief, soft, seamless, robust, tactical, interactive, automatically.
- **Didactic or collaborative lines**: text that tells the reader what they are looking at, explains a control that already says it, or gives advice ("is usually better").
- **Placeholders left in**, version numbers and design names shown to the user.
- **Elegant variation**: the same thing said with different words in different places (Remove / Clear, restore / regain).
- **A style that shifts**: the verb-led product voice ("Displays…", "Allows…", "Controls how…") beside the older plain voice ("On: … Off: …").

From Lucas's rules: STYLE-3 (serious, no "AI feel", no interface-kit look: pills, boxes in boxes, **spaced-out capital micro-labels**); "concise and direct"; the book's words (the book says "the affected creature" and "the origin"; it never says "bearer"); no hover text but the few allowed; least ambiguity.

Small caps on group headings are STYLE-3's own choice ("the small caps of the group headings") and are **not** findings. Uppercase with tracking is.

## Where the model example comes from

`module/fxsheet.mjs:434`: `<h3>Where it is <small>an effect is worn or placed</small></h3>`. The words are written in lower case. They show in capitals because `styles/system.css:204` uppercases **every** `h3` inside `.twod12` (`text-transform: uppercase; letter-spacing: .05em`), and the `<small>` inside inherits both (its own rule, `system.css:2433`, sets the font only). `theme.css:243` and `items-dialogs.css:820` add small caps to the same `h3` and never undo the uppercase. So two faults in one line: a subtitle that says nothing (the two buttons under it read "On a creature" and "On the map (a Zone)"), and a blanket CSS rule that shouts it. Every `h3 <small>` below has the same fault.

---

## 1. Item sheet

Files: `templates/item-sheet.hbs`, `module/item-sheet.mjs`, `module/actionsheet.mjs`, `module/classsheet.mjs`, `module/folksheet.mjs`.

| # | Where | As shown | Sign | Proposed | |
|---|---|---|---|---|---|
| I1 | `item-sheet.hbs:61, 74, 98, 147, 156, 169` | "CHOICE", "ACTIONS GRANTED", "{{label}} DAMAGE", "WEAPON TECHNIQUES", "PASSIVE RULES" (uppercase, tracked, by `system.css:204`) | Capital micro-headings | The same words in sentence case, no tracking: "Choice", "Actions granted", "Vigor damage", "Weapon Techniques", "Rules" (see C1) | **High** |
| I2 | `actionsheet.mjs:60` | "THE CARD  ITS LINES, IN THE ORDER PLAYERS READ THEM" | Subtitle that explains the obvious; capitals | "The card"; delete the small | **High** |
| I3 | `actionsheet.mjs:213` | "THE CARD  WHAT PLAYERS READ" | Same | "The card"; delete the small | **High** |
| I4 | `item-sheet.hbs:169` + `item-sheet.mjs:40-45` | "PASSIVE RULES" then "Active while owned. Each rule can also set when it works." (six variants) | Filler help; said again by the editor's own "Works while this Feature is on the sheet" (`fxsheet.mjs:62-68`): two voices for one fact | Delete the hint; the editor's "Works while…" line stays | **High** |
| I5 | `actionsheet.mjs:212` | "WHILE YOU HAVE THIS ACTION" + "What its owner has by itself, as on a Feature, about this Action only: its own roll, when it is offered. What using it does is an Effect its Version applies (v0.0.734). Each rule has its own "Works"." | Over-explaining; a version number in the interface; a sentence that needs two readings | "Rules that work while the creature has this Action. What using it does goes in a Version's Effect." | **High** |
| I6 | `folksheet.mjs:78` | "The folk Art lists are not written yet. Each folk will have three or four Arts of its own, picked at an Art level (3, 7, 11 and 15) in place of a skill's Art. Dim-light Sight is on the Dwarf's list and the Elf's." | A design note shown as interface text | "No Art lists yet." | **High** |
| I7 | `item-sheet.hbs:38, 93`; `actionsheet.mjs:210-211`; `fxsheet.mjs:445-446` | "Automation … What the players do themselves" + "The rank is the diamond chip the cards show (Bronze to Gold). Automated when nothing is left to the players; Players do: what Foundry doesn't do yet (the diamond's tooltip)." | Explains its own control three ways; "chip", "tooltip" are interface-kit words | Label "Players do"; placeholder "What Foundry leaves to the players"; delete the help | Medium |
| I8 | `item-sheet.hbs:56` | "Level is the character level needed to choose the Talent. Shown as …; Prerequisites: …. The class window's Talent picker checks the Level and every Prerequisite but Other." | Over-explaining | "Level: the character level needed. The picker checks the Level and every Prerequisite but Other." | Medium |
| I9 | `item-sheet.hbs:62` | "When this Talent is granted, a window asks which of these the character gets (Actions, Features or Talents). With no more options than the number to pick, they are all granted. They show under the Talent on the sheet." | Three sentences for one control | "The character picks this many of the options. With no more options than picks, all are granted." | Medium |
| I10 | `item-sheet.hbs:97` | "Level is the class level at which the Feature is gained (0 counts as 1). Each Talent granted becomes a Talent slot on the character sheet ("Drop a Talent here (Feature name)")." | Over-explaining; quotes another screen's label | "Level: the class level that gives the Feature (0 counts as 1). Each Talent granted adds a Talent slot to the sheet." | Medium |
| I11 | `item-sheet.hbs:122` | "The wearer's Armor is 11 + the category's value (Light 1, Medium 2, Heavy 3) + the extra; Ward adds to the wearer's Ward. Only one armor is worn at a time. Wearing armor beyond your class's Armor Training makes your Rolls Doomed and Actions against your Armor …" | Restates the book under a three-field form; changes person (the wearer / your) | "Armor: 11 + Light 1, Medium 2 or Heavy 3 + the extra. One armor is worn at a time." | Medium |
| I12 | `item-sheet.hbs:144` | "Every weapon has a Range, melee weapons included: normal / far (1 Bane) / maximum (2 Banes); one number has no far or maximum range (most melee weapons: 1). Reach above 1 adds to every number … Long: 1 bane against adjacent creatures, and it doesn't…" | Over-explaining; "bane" in lower case | "Range: normal / far (1 Bane) / maximum (2 Banes). One number: no far or maximum range." Keep the Long sentence only if the book doesn't have it; write "Bane". | Medium |
| I13 | `actionsheet.mjs:61` | "Category and Level show at the right of the card's title (Level 0 hides the number). Distance: reach, self, weapon or any text. Marks the target: using it marks the targeted creature; rules "against the marked one" read…" | One help paragraph for five fields | "Level 0 hides the number. Distance: reach, self, weapon or any text." The Marks sentence under its own field, or deleted | Medium |
| I14 | `actionsheet.mjs:163, 339` | "The steps run in this order once the damage is applied and lands. The Tier text stays the book's words." / "These run by themselves once the damage is applied and lands:" / "The Tier text keeps the book's words (its buttons become plain words, so nothing happens twice)." | The same thing said three ways; reassurance ("so nothing happens twice") | "Run in this order after the damage." (once) | Medium |
| I15 | `fxsheet.mjs:51, 107, 134, 200, 206`; `actionsheet.mjs:147`; `builder.mjs:204` | "Drop an Effect here  from the Effects and Conditions compendiums" (seven times) | A filler subtitle repeated on every drop box | "Drop an Effect here"; delete the second line | Medium |
| I16 | `item-sheet.hbs:67, 76, 100, 158`; `item-sheet.mjs:307, 394`; `classsheet.mjs:199` | "Drop the options here", "Drop Actions here", "Drop a Feature or an Action here.", "Drop an Action or a Feature here" | Elegant variation; the full stop comes and goes | One form: "Drop an Action or a Feature here" (no full stop) | Low |
| I17 | `item-sheet.hbs:131` | "Gear and loot: anything carried that is not a weapon or armor. The Items tab lists it with its quantity and adds up the weight." | Explains the obvious | Delete | Low |
| I18 | `item-sheet.hbs:155` | "Die "None" gives flat damage (modifier only); 0 modifier and no die is 0 damage." | Explains the obvious | "Die "None": the Modifier only." | Low |
| I19 | `item-sheet.hbs:118, 142, 53`; `actionsheet.mjs:54` | "Extra Armor (rare)", "Old extra Reach", "Old text: … (add it as Prerequisites so the picker can check it).", "an old Talent field: move it to Requirements" | A developer's note as a label | "Extra Armor". The three "old" lines: say them once in the changelog, not on the sheet (old worlds don't matter) | Low |
| I20 | `actionsheet.mjs:183, 215` | "+ Version  an Action needs at least one Version (its AP cost and what it does)"; "Generate Action  fill the whole Action from one window, written like the card" | A button with its own explanation beside it | "+ Version" with "No Version yet."; "Generate Action" alone | Low |
| I21 | `actionsheet.mjs:120` | "Text between chips is kept as it is; it does nothing." | "chips" is an interface-kit word; reassurance | "Plain text does nothing." | Low |

## 2. Rule editor

Files: `module/fxsheet.mjs`, `fxlines.mjs`, `fxcode.mjs`, `fxtry.mjs`, `fxeditor.mjs`, `facts.mjs`.

| # | Where | As shown | Sign | Proposed | |
|---|---|---|---|---|---|
| R1 | `fxsheet.mjs:434` | "WHERE IT IS  AN EFFECT IS WORN OR PLACED" | The model example: an aphorism for a subtitle, in capitals; "worn" is not the book's word | "Where"; delete the small | **High** |
| R2 | `fxsheet.mjs:435` | "On a creature: the rules below need a bearer. On the map: the effect has no bearer; it is the area, and what it does to creatures inside. Switching keeps both sides' settings." | "bearer" is not in the book (it says "the affected creature"); "not X; it is Y"; reassurance at the end | "On the map, the Effect is a Zone: the area and what it does to creatures inside." | **High** |
| R3 | `fxsheet.mjs:412` | "WHAT IT DOES  2 RULES · …" | Capitals; a count as a subtitle | "Rules (2)" | **High** |
| R4 | `fxsheet.mjs:410` | "What kind of rule?  the type decides the lines it can have" | A question for a heading; the subtitle explains the menu | "New rule"; delete the second line | **High** |
| R5 | `fxsheet.mjs:433` and `:264` | "ENDS  AT THE FIRST OF THESE" and, inside, "It ends…  at the first of its endings" | Said twice, once in capitals | "Ends at the first of:" as the heading; delete the inner line | **High** |
| R6 | `fxsheet.mjs:442` | "Controls how multiple copies of this effect stack and whether applying it replaces older effects in the same exclusivity group." | The product voice ("Controls how…"); "exclusivity group" is in no book | Delete (the summary "If it's applied again" and its choices say it), or "Which copy stays when the same Effect is applied again." | **High** |
| R7 | `fxsheet.mjs:286` | "WHAT IT DOES INSIDE  SHARED WITH THE AURA" | A code note as a subtitle | "Inside the area" | Medium |
| R8 | `fxsheet.mjs:451` | "These are the effect's own fields, as before. The JSON tab shows everything." | Talks about an earlier version ("as before") | Delete | Medium |
| R9 | `fxsheet.mjs:430` | "This is what players see on hover." + "Write it yourself" + "Your own text (empty it to go back)" + "Leave empty to keep the text built from the rules" | One control explained four times | Label "Hover text"; placeholder "Empty: built from the rules" | Medium |
| R10 | `fxsheet.mjs:276, 279, 283` | "The card's Area line is the only place the shape is written: change the card, and every Zone it places changes with it. Every area spreads from its Point of Origin (Chapter 3, Areas)." / "No Action applies this effect yet, so its area is the one below. Put it in an Action's effects for the Action's own area." / "Placed by hand (a GM's trap): press Place on the map, or drag the Effect onto the map, and draw it where you want. An Emanation stays where it is placed; for an area that follows a creature, use an Aura rule instead." | Over-explaining; teaching | "The shape comes from the Action's Area line." / "No Action applies it yet: the area below is used." / "Press Place on the map, or drag the Effect onto the map. For an area that follows a creature, use an Aura rule." | Medium |
| R11 | `fxsheet.mjs:351` | "A trait is usually better than a name. It also covers the Actions written later, and no name has to be kept in step." + button "Pick a trait instead" | Advice to the user | Keep the button; delete the two sentences | Medium |
| R12 | `fxsheet.mjs:367` | "Changed, not saved. The rule keeps what it had." / "Changed, not saved: Save writes it in the listing's order." / "No changes. The same lines as the listing, in its order." | Status lines that narrate | "Not saved." / "No changes." | Medium |
| R13 | `fxlines.mjs:23`; `fxsheet.mjs:189` | "A core behavior  one of the five the engine owns"; "Core engine behavior" | Code talk ("the engine owns") | "A core behavior"; delete the second line; label "Behavior" | Medium |
| R14 | `fxsheet.mjs:311` | "Written in content: an "or" across two parts of the sentence. Change it in the code." | Code talk ("content") | "This "or" can only be changed in the code." | Medium |
| R15 | `fxsheet.mjs:80` against `fxlines.mjs:62-63` and `facts.mjs:97-99` | "Start of each of its turns" / "at the start of each of their turns" / (help) "your" | One creature, three pronouns across the same editor | One pronoun everywhere in the editor (the book's choice for "the affected creature") | Medium |
| R16 | `fxlines.mjs:19-23` | "On matching Rolls  Boons, Banes, extra damage, what a roll ignores" … "more, fewer or lost AP" … "A core behavior" | A menu where some entries start with a capital and some don't | Each name with a capital, each description without, no full stop | Low |
| R17 | `fxsheet.mjs:358` | "Nothing is listed until 2 letters are typed. One Action found in several places is one result." | Says the placeholder again ("Type 2 letters or more") | Delete | Low |
| R18 | `fxcode.mjs:68` | "not finished: the text doesn't read as a rule yet. Save is off until it does." | Narrates the disabled button | "Not a rule yet." | Low |
| R19 | `fxsheet.mjs:246, 247` | "… or putting it out (stamping on embers, anyone in Reach) …"; "… the earlier one ends (Burning Ground's Special) …" | One card's example inside a general help line | Drop both parentheses | Low |
| R20 | `fxsheet.mjs:256` | "By default, effects measured in turns or rounds, Guard and Lingering end when an encounter ends." | Hedge ("By default,") | "Effects measured in turns or rounds, Guard and Lingering end with the encounter." | Low |
| R21 | `fxsheet.mjs:317, 350` | "Its name, as a slug"; "Its slug" | Jargon | "Its key" | Low |
| R22 | `fxsheet.mjs:228` | "Off: the area still works, it isn't drawn." | Fine in voice; here as the model of the good form ("Off: …") | Keep | — |

## 3. PC sheet

Files: `templates/actor-sheet-pc.hbs`, `module/pcsheet.mjs`, `sheetmodel.mjs`, `skillstab.mjs`, `inventory.mjs`, `actor-sheets.mjs`.

| # | Where | As shown | Sign | Proposed | |
|---|---|---|---|---|---|
| P1 | `actor-sheet-pc.hbs:276` | "Upkeep" + "[Upkeep mechanics: placeholder]  Space reserved for the coming Upkeep rules." | A placeholder left in (Wikipedia: "phrasal templates and placeholders") | Hide the block until the rule exists, or "Not written yet." | **High** |
| P2 | `actor-sheet-pc.hbs:264` | "Recovery  each button asks to confirm and posts a chat line" | A subtitle that describes how buttons work | "Recovery"; delete the second line | **High** |
| P3 | `pcsheet.mjs:213, 215, 222`; `healthbar.mjs:72-76, 117-118` | "BLOODIED", "STRAINED", "BLOODIED · STRAINED", "SHATTERED", "DESPERATE", "UNCONSCIOUS" (capitals typed in the code) | Capital tags; game terms the book writes "Bloodied", "Strained" | "Bloodied", "Strained", "Shattered", "Desperate", "Unconscious" | **High** |
| P4 | `actor-sheet-pc.hbs:86` | "DOWN · {{title}}" | Same | "Down · {{title}}" | Medium |
| P5 | `skillstab.mjs:72` | "Arts  to be decided" | A placeholder | Hide until written, or "Not written yet." | Medium |
| P6 | `actor-sheet-pc.hbs:127` | "Right-click an Action on the Actions tab and choose Favorite to keep it here. Drag the rows to put them in your order." | An instruction paragraph for an empty list | "No favorites. Right-click an Action to add one." | Medium |
| P7 | `actor-sheet-pc.hbs:133, 170, 181, 257`; `inventory.mjs:115-117, 133`; `skillstab.mjs:67, 71` | "No Actions yet. Drag Actions, Features, Talents or Weapons onto this sheet." / "No conditions." / "No effects on you." / "No Mastery yet: add a weapon to this character and it shows here." / "No weapons. Drag one onto the sheet, or Generate Weapon." / "No Skill Talent yet." / "No subjects written yet." | Elegant variation in the empty lines ("yet" comes and goes; some instruct, some don't; "on you") | One form: "No Actions.", "No Conditions.", "No Effects.", "No Mastery.", "No weapons." (a drop hint only where dropping is the only way in) | Medium |
| P8 | `pcsheet.mjs:419` against `actor-sheets.mjs:414-415` | Bloodied: "Your Vigor damage is at or past your Vigor. No effect by itself: Actions and features use it." against "…Your Steadiness is lowered by 1, and any creature can pass through your space…" | Two texts for one state that disagree (not a wording choice: one of them is stale) | Keep the one the book says; delete the other. Not checked which one the sheet shows today | Medium |
| P9 | `pcsheet.mjs:540-542`; `rest.mjs:12, 51, 78-80`; `sleep.mjs:84` | Sleep: "Removes all your Nonlethal damage. Daily Actions return. Exhausted −2. Once every 16 hours." / "Remove all Nonlethal damage · renew Daily Actions · Exhausted −2 (max once per 16h)" / "8 hours of sleep or quiet watch: all your Nonlethal damage is removed, your Daily Actions return and Exhausted goes down by 2." Rest: "Removes all damage, restores all Rally Points…" / "Clear all damage, restore Rally Points, roll Wounds (includes Sleep)" / "Remove all damage, regain all Rally Points…" | Elegant variation (Remove / Clear; restore / regain; return / renew); telegraphic in one place, full in another | One sentence each, the book's verbs, used in all three places | Medium |
| P10 | `actor-sheets.mjs:400, 426` | "Click a slice or bar to add damage, right-click to remove. Shift: Nonlethal. Ctrl: 5 at a time. Click a number to type it." / "Darker: Nonlethal. Lighter or striped: damage past its threshold, spilled into the other part." / "−/+: change value · Click the name: open · ×: remove" | Instruction lines under controls that show their own buttons | Delete the third; the first two as one line: "Click: +1. Right-click: −1. Shift: Nonlethal. Ctrl: 5." Not checked that these still render on the ps2 sheet | Medium |
| P11 | `actor-sheet-pc.hbs:131`; `inventory.mjs:101-103`; `actor-sheets.mjs:1659` | "Generate Action", "Browse compendium", "New Action", "New Item" (and "New item" as the window's title) | Title Case on some buttons, not others | Sentence case; a capital only on a game term: "Generate Action", "Browse compendium", "New Action", "New item" | Medium |
| P12 | `actor-sheet-pc.hbs:223` | "Other  given by hand (not from your class table)" | A parenthesis that says the same thing again | "Other  given by hand" | Low |
| P13 | `actor-sheet-pc.hbs:246` | "Weapon Mastery  A Tier 3 with a weapon in an encounter: +1 Mastery with its kind" | A rule as a heading's subtitle | "Weapon Mastery"; the rule stays in the help line at `:258` | Low |
| P14 | `actor-sheet-pc.hbs:318` | "GM notes  only the GM sees them" | Explains the obvious | "GM notes" | Low |
| P15 | `actor-sheets.mjs:1497-1499, 1516` | "Release (0 AP) drops weapon, then hold in both hands" / "Shift grip before attacking (0 Banes)" / "Keep in one hand · free the other" / "Ends Grabbed · frees your hand" | Telegraphic: articles dropped, middle dots in the place of words; not the book's sentences | "Drop the other weapon (Release, 0 AP) and hold it in both hands" / "Regrip first (no Banes)" | Low |
| P16 | `actor-sheets.mjs:1566` | "Each card must fill a slot: the folk, the class's level table, a Talent slot or the GM's extra Talent. Remove the leftovers (a card from an older version, a pick changed later)." | Over-explaining | "These cards fill no slot. Remove them." | Low |
| P17 | `skillstab.mjs:71` | "Levels 1 & 3" | Ampersand | "Levels 1 and 3" | Low |

## 4. NPC sheet

The NPC sheet is the PC sheet's template (`actor-sheet-pc.hbs`, class `npcs`), so P3, P4, P7, P10 and P11 apply to it too. Its own text (`module/npcbuildertab.mjs`, `npcbudget.mjs`, `inventory.mjs`) is short and in the book's voice; little to flag.

| # | Where | As shown | Sign | Proposed | |
|---|---|---|---|---|---|
| N1 | `inventory.mjs:132` | "An NPC's items are flavor and loot: they never change its Health, Defenses or damage." | Rule of three; a note that teaches | "Loot only: it changes none of its numbers." or delete | Medium |
| N2 | `actor-sheets.mjs:555, 558, 570-574` | Hover: "Armor Defense (AD), against Weapon Actions and Fists: from its rating (Builder tab) + bonuses. Its armor items are loot" / "From the Builder tab" / ". Set it in the Builder tab" | Hover texts that explain where a number comes from (the tooltip rule allows three kinds only; t264 lists what is left) | Check against t264; if kept: "AD: its rating + bonuses." | Medium |
| N3 | `npcbuildertab.mjs:105` | placeholder "13; 16 where it is rare" | Cryptic; a rule in a placeholder | "13" | Low |
| N4 | `npcbuildertab.mjs:94` | "Tags, Immunity, Resistance, Weakness" (a heading) | A list for a heading | "Tags and damage types" or keep | Low |
| N5 | `npcbudget.mjs:101` | "Changes the fight with conditions and areas (often Power Actions Vs. WD)" | "conditions" in lower case; a parenthesis of advice | "Changes the fight with Conditions and areas" | Low |

## 5. Windows

Roll window, pick windows, builders, toolbox, GM tools.

| # | Where | As shown | Sign | Proposed | |
|---|---|---|---|---|---|
| W1 | `rolldlg.mjs:741` | "**Setup movement runs after Roll:** set any manual modifiers now — range, Cover, and Flanking update automatically after you move." | Bold inline header, em dash, rule of three with an Oxford comma, "automatically": four signs in one line | "Setup movement comes after the roll. Range, Cover and Flanking update when you move." | **High** |
| W2 | `moment.mjs:1172` | "Reaction resolved — finish your planned movement or change course?" | Em dash; narration | "Finish your movement, or change it?" | **High** |
| W3 | `escalation.mjs:271` | "Neither  No change — a test, or the encounter pauses for later" | Em dash | "No change (a test, or the encounter pauses)" | **High** |
| W4 | `toolbox.mjs:21-47, 149` | "Map Overlays", "3D & Rules Tools", "GM Tools"; "Line of Effect & Cover  Cover lines & 3D distance to targets"; "Weapon Range & Reach  Normal / Far / Max & melee threat"; "Show Flanking  Flankers, Field Boons & cancels"; "Light Levels Overlay  Bright clear, yellow Dim, red Dark"; "Cover Height (3D)  Side view between token & target"; "Create Chat Button  Build inline check/save/move chip"; "2d12 Tools: overlays, 3D height calculators, clock, and GM tools" | Title Case, ampersands, slashes, a subtitle under every entry, group headings in small caps: the interface-kit menu | "Map", "Height", "GM". Entries in sentence case, no subtitle where the name says it: "Line of Effect and Cover", "Weapon range and Reach", "Flanking", "Conditions under tokens", "Light levels", "Cover height", "Area height", "Clock", "Encounter builder", "Encounter log", "Damage report", "Chat button" | **High** |
| W5 | `encounterbuilder.mjs:49, 70, 74, 106, 110, 112` + `items-dialogs.css:1859, 1890` | "2d12 Encounter Builder", "ENCOUNTER ROSTER (3)", "GENERIC RANKS", "WORLD NPCS", "Party (PCs)", "Add creatures to score", "T=1.00 · Q=1.00"; the difficulty band in capitals | Title Case, capital micro-headings, a formula's letters shown raw | "Encounter builder", "Enemies (3)", "By rank", "This world's NPCs", "PCs", "No enemies yet."; T and Q with their names or only in Designer mode | **High** |
| W6 | `builder.mjs:216, 219, 221, 223` | "Write it, as a card would  several at once: separate them with ;" / "OR PICK A KIND  FOR WHAT THE WORDS DON'T COVER" / "Recent  click one to make it the text" / "The window stays open for the next one." | A subtitle on every heading; reassurance | "Write it like a card (; between several)" / "Or pick a kind" / "Recent" / delete | Medium |
| W7 | `genwindow.mjs:32, 37, 60` | "The card, as text  one line per part; a line that isn't read gets a ?" / "Nothing is created until you click." / "The card appears here as you write." | Reassurance; narrating the window | "The card, as text" / delete / "No card yet." | Medium |
| W8 | `classwindow.mjs:182, 178, 198` | "Granted. You don't need to choose this." / "Click a name to read it." / "Everything is chosen. Attribute and Health choices can't be changed later." | Explains the obvious (first two) | "Granted." / delete / keep the third | Medium |
| W9 | `initview.mjs:36, 63, 64` + `theme.css:1615` | "ADD TO SQUAD 2", "JOIN SQUAD", "START NEW SQUAD WITH…" | Title Case made capitals by the CSS | "Add to squad 2", "Join a squad", "Start a squad with…" | Medium |
| W10 | `enclog.mjs:1004-1007, 1077` + `theme.css:1678-1720` | "PARTY NET TAKEN %", "MITIGATION ABSORBED", "PC OUTPUT / ROUND", "REACTIONS USED / OFF", "CORE REWORK WATCHLIST (SECTION R)" | A dashboard kit's KPI tiles: Title Case, capitals, tracking, noun stacks; a design record's section letter shown to the GM | "Damage the party took", "Damage prevented", "PC damage a round", "Reactions used / offered", "Watchlist" | Medium |
| W11 | `moment.mjs:188` + `stack.css:311` | "INTERRUPT" / "TRIGGER" (typed in capitals, then uppercased and tracked again) | Capital tag | "Interrupt" / "Trigger" | Medium |
| W12 | `leadcheck.mjs:54` | "Lead / Group Check  Ch. 18 Out-of-Combat" | Title Case subtitle; an abbreviation the book doesn't use | "Lead or Group Check  Chapter 18" | Low |
| W13 | `checkwindow.mjs:75-78` | "Written on what asked for this roll." | Unclear who "what" is | "From the card that asked for the roll." | Low |
| W14 | `actions.mjs:382` | "For testing: click a Tier in the preview to force that result." | A tester's note in the players' window | Show to the GM only, or "Click a Tier to force it." | Low |
| W15 | `hudview.mjs:293` + `hud.css:1862` | "CHANGE LOG" | Title Case in capitals | "Changes" | Low |

Not flagged, as the model of the voice wanted: `createwin.mjs` ("Choose a folk.", "choose one", "Health: which side is high"), `sensewindow.mjs`, `healwin.mjs`. They are short, in sentence case, and say only what the control doesn't.

## 6. Settings

Files: `module/settingsui.mjs`, the `game.settings.register` calls in `twod12.mjs`, `hud.mjs`, `moment.mjs`, `carousel.mjs`, `floattext.mjs`, `areavisuals.mjs`, `impactfx.mjs`, `initwindow.mjs`, `hands.mjs`, `refresh.mjs`, `checklist.mjs`, `clock.mjs`, `rxoverlay.mjs`, `escalation.mjs`.

This is the surface where the second voice is plainest: about thirty hints open with a third-person product verb and close with an inventory. Next to them sit older hints in the plain form ("On: … Off: …", `twod12.mjs:136`; "Shows or hides…", `:168`).

| # | Where | As shown | Sign | Proposed | |
|---|---|---|---|---|---|
| S1 | `settingsui.mjs:10, 47, 61, 82, 102` | "Combat & Automation", "Information & Roll Display", "HUD & Combat Strip", "Canvas, Effects & Audio", "World Data & Maintenance" | Title Case "X & Y" headings | "Combat", "Reactions", "What players see", "HUD and combat strip", "Map, effects and sound", "World data" | **High** |
| S2 | `settingsui.mjs:12, 32, 49, 63, 84, 104` | "Damage application, Initiative, movement rules, and optional campaign rules." / "Auto-skip timers, chat notices, map overlays, HUD prompts, and chime." / "Area FX, floating damage, collision sounds, aura outlines, and scene lighting." … | An inventory under each heading that lists what is right below it | Delete all six | **High** |
| S3 | `settingsui.mjs:257` | placeholder "Filter 2d12 settings (e.g. damage, hud, reload, reaction)..." | "e.g." list; three dots typed | "Filter" | **High** |
| S4 | `settingsui.mjs:266-268, 192-200` + `chrome.css:1165-1290` | Legend: "[Instant] applies right away · [Next roll / card] applies to new rolls · [Reload] requires refresh"; a pill on every setting, pills for All / World / Client | A legend that explains badges that read the same; rounded pills everywhere | Delete the legend; keep only "Reload" as plain text beside the settings that need it | **High** |
| S5 | `twod12.mjs:300` | "Tactical Trigger Callouts & Token Pings" / "Show left-edge callout cards and subtle token pings/tethers when Reactions, Passives, States, Escalation, or tactical modifiers trigger." | Title Case, "&", "tactical" twice, "subtle", a five-item inventory, a slash | "Trigger callouts" / "A card at the left edge and a ping on the token when a Reaction, a Passive or Escalation triggers." | **High** |
| S6 | `floattext.mjs:166-171` | "Damage numbers style": "Subtle Slash + Editorial" / "Foundry Plain"; "Subtle Slash + Editorial: crisp Direction 3 numbers with a brief hit slash and recoil. Foundry Plain: default scrolling text." | A design direction's working name shown to the user ("Direction 3", "Editorial"); subtle, crisp, brief | Choices "With a slash" / "Foundry's"; delete the hint | **High** |
| S7 | `areavisuals.mjs:267-268` | "Area effect animations" / "Codex-style square-grid outlines and subtle particles for Zones, Auras, and Area Actions." | "Codex-style" (a working name), "subtle", rule of three | "Area animations" / "Outlines and particles on Zones, Auras and areas." | **High** |
| S8 | `impactfx.mjs:240-241` | "Combat hit & collision sounds" / "Procedural slash, healing swell, and stone wall collision sounds (follows Foundry's interface volume)." | "&", "Procedural", rule of three | "Hit and collision sounds" / "At Foundry's Interface volume." | **High** |
| S9 | `hud.mjs:22, 26, 31`; `carousel.mjs:327-328`; `floattext.mjs:164` | "Show Action HUD" / "Displays the bottom Action bar for your selected token."; "Show Combat Strip" / "Displays turn order across the top of the screen with Action Point pips for each combatant."; "Hide defeated creatures on Combat Strip" / "Hides defeated combatants from the top Combat Strip instead of graying them out."; "Show Reaction label on token" / "Displays the available Reaction name above your reacting token until used or passed."; "Floating damage & status numbers" / "Displays damage, healing, and status callouts over tokens on the canvas." | The hint says the name again with "Displays…" in front | Delete each hint, or the plain form: "The bar at the bottom for your selected token." / "The turn order across the top, with each creature's AP." / "Off: they are greyed." | **High** |
| S10 | `settingsui.mjs:368-369`; `moment.mjs:552-553`; `initwindow.mjs:24-25`; `hud.mjs:23, 24, 33, 34`; `twod12.mjs:223, 231, 302`; `hands.mjs:42`; `refresh.mjs:105`; `escalation.mjs:70, 75` | "Automatically apply rolled damage to targeted creatures when a damage roll completes (rows requiring a Vigor/Resolve choice stay ready to apply manually). Off: click Apply on the damage card." / "When enabled, unanswered Reaction rows are automatically skipped when the countdown expires. Off: waits until answered or GM skips." / "Automatically opens each player's Initiative window…" / "Controls when non-hidden NPCs appear…" / "Allows Advance, Evade, and Charge buttons on cards to preview reachable squares outside combat (not tracked or charged)." / "Prevents Advance, Evade, or Charge from cutting across solid wall or Solid Tile corners (useful with Unrestricted movement)…" / "Allows GM/Assistants to inspect and edit system packs without unlocking first (note: system updates rebuild packs)." / "Lets characters also change…" / "Updated automatically on victories, Downs, Sleeps, Retreats, and Rests." | Product-verb openers (Automatically, When enabled, Controls, Allows, Prevents, Lets); "(useful with…)", "(note: …)"; slashes; Oxford-comma lists | The older form, "On: … Off: …": "On: rolled damage is applied to the targets (a Vigor or Resolve choice still waits). Off: click Apply." / "On: a Reaction nobody answers is skipped when the time runs out." / "On: each player's Initiative window opens when the GM starts Initiative." / "On: the movement buttons show the squares you can reach outside combat." / "On: your own movement can't cut a wall's corner. Forced Movement never can." / "On: the system's compendiums stay unlocked. An update rebuilds them." | **High** |
| S11 | `hud.mjs:30`; `moment.mjs:555` | "Plays a soft chime when one of your creatures can react (follows Foundry's Interface volume)." / "Posts a brief notice when a trigger had eligible Reactions that couldn't be used (out of AP or already spent)." | soft, brief, eligible | "A chime when one of your creatures can react." / "A chat line when nobody could react (no AP, or the Reaction spent)." | Medium |
| S12 | `twod12.mjs:244, 247, 249, 299`; `hud.mjs:23, 33`; `checklist.mjs:150`; `escalation.mjs:70, 75` | Names: "Designer mode (odds & math)", "Roll dialog averages & Tier odds", "Highlight traits & damage types", "2d12 Roll Animation", "HUD quick-roll (skip dialog)", "Canvas attention pulse & motion", "Playtest QA checklist bar (GM)", "Party Momentum (0–4)", "Allow Attribute swaps on a Rest (optional rule)" | Ampersands, Title Case, a parenthesis on the name | "Designer mode", "Averages and Tier odds in the roll window", "Color traits and damage types", "Roll animation", "Skip the roll window from the HUD", "Pulse on tokens that wait", "Test checklist", "Party Momentum", "Attribute swaps on a Rest" | Medium |
| S13 | `twod12.mjs:244` | "Shows Tier probabilities, Ruler math, Mithril automation marks, and damage averages on chat cards." | Inventory; "Mithril" is retired (`.claude/rules/foundry.md`) | "Tier odds, the Ruler's numbers and damage averages on chat cards." | Medium |
| S14 | `twod12.mjs:168, 170` | "… (the token controls' button; v0.0.302)." | A version number in the interface | Drop the parenthesis | Medium |
| S15 | `twod12.mjs:241` | "Wall tolerance (Cover)" with a five-sentence hint | Over-explaining | "How far inside a square its corners are taken for Cover and Line of Effect (4 to 20 % of a square). Raise it when a wall drawn a few pixels inside a square blocks a line it shouldn't." | Medium |
| S16 | `twod12.mjs:299`; `rxoverlay.mjs:22`; `clock.mjs:257` | "Animate 2d12 check dice detaching into a bottom-center tally bar with Boons and Banes (holds the chat card until the tally finishes; click or press Space to skip)." / "Draws trigger highlights, waiting rings, and numbered Stack arcs on the canvas while a Reaction window is open." / "Shows ±1 hour, ±10 minutes, and ±1 round clock controls above the chat log for the GM." | Describes the animation's design; rule of three | "The dice fly to a bar at the bottom. Click or Space skips it." / "Marks on the map while a Reaction waits." / "Clock buttons above the chat (GM)." | Medium |
| S17 | `twod12.mjs:295` | "Comma-separated tags available on creatures for ability targeting (e.g. "if target has Unholy")." | "e.g."; "ability targeting" is not a book term | "The Tags a creature can have, separated by commas." | Low |
| S18 | `twod12.mjs:92` | "Tooltip hover delay (ms)" / "Milliseconds to hover before tooltips appear (Foundry default is 500 ms)." | The hint says the name again | Keep the name; hint "Foundry's default: 500." | Low |
| S19 | `twod12.mjs:133-134` | "The grey explanations on the Details tab of Action and Talent sheets. Also switched with the Show help box on the tab." | Fine in voice; kept here because these two settings are what would hide most of sections 1 and 2 | Keep; consider Off as the default once the help is trimmed | — |

## 7. CSS-wide: uppercase and tracked micro-labels

Proposal for all of them: **sentence case as written in the code, `text-transform: none`, `letter-spacing: 0`**; where a label must stand apart, the weight or the muted color does it (STYLE-3: Source Sans 3, a color only for a meaning). Small caps stay where STYLE-3 put them (group headings, names, tabs).

### C1. The root rule (High)

`styles/system.css:204` `.twod12 h3 { … font-size: 12px; text-transform: uppercase; letter-spacing: .05em }`. It reaches every `h3` in a sheet or window of the system, and each `<small>` inside one. Undone only for `.crwin h3.sec-h` (`items-dialogs.css:1687`) and `.fxd-add`. What it touches today: the Effect sheet's five sections (`fxsheet.mjs:285-287, 412, 433, 434`), the Action sheet's sections (`actionsheet.mjs:25`: The card, When and where, Versions, While you have this Action), the item sheet (`item-sheet.hbs:61, 74, 98, 147, 156, 169`), the Button Builder (`builder.mjs:219`), the class sheet's "Level N" (`classsheet.mjs:206, 217`), the encounter log's round heading. One change (`text-transform: none; letter-spacing: 0` on `.twod12 h3`, in the modular sheet that owns each surface, since `system.css` takes no new rules) fixes I1-I3, R1, R3, R5, R7 and W6 in casing.

### C2. Live rules in the modular sheets

| Rule | Size, tracking | What it shows | |
|---|---|---|---|
| `hud.css:321` `.hb-bar .hb-blbl` | 8.5px, .05em | the bar's name on the HUD (Vigor, Resolve) | High |
| `hud.css:381` `.h3-sc .k` | 8.5px, .05em | the stat keys on the HUD (AD, WD, Speed…) | High |
| `hud.css:433` `.h3-surge .k` | 8px, .06em | the Escalation key | High |
| `hud.css:756` `.hb-ch` | 10px, .06em | column heads on the HUD | High |
| `hud.css:906` `.h3-bh` | 10px, .06em | group heads in the HUD's Action list | High |
| `hud.css:1928` `.h3-cpgh` | 10px, .05em | group heads in the HUD's pop list | Medium |
| `hud.css:1862` `.h3-sp-lbl` | 9.5px, .05em | "Change Log" | Medium |
| `hud.css:2017` `.hb-mom` | 10.5px, .05em | "Momentum N" on the party strip | Medium |
| `hud.css:2073` `.hb-pc .st small` | 9px | the party strip's stat keys | Medium |
| `hud.css:648` `.h3-hgrip` | 9px | the grip word on a hand tile | Medium |
| `hud.css:583`, `actor-sheets.css:708` `.twod12-sbpop .sb-hd small` | 10px, .06em | the stat breakdown's subtitle (HUD and sheet) | Medium |
| `chrome.css:234` `#twod12-carousel .tp-bk-rnd small` | 9px, .08em | "Round" on the combat strip | Medium |
| `chrome.css:657` `#twod12-apfloat .af-lbl` | .04em | "AP" (already capitals: the transform does nothing; the tracking does) | Low |
| `stack.css:299` `.rx2 .rx-sec` | 10px, .08em | "Can react", "Stack" on the Reactions card | High |
| `stack.css:311` `.rx2 .rx-tag` | 9px, .06em | "INTERRUPT" / "TRIGGER" (W11) | Medium |
| `cards-chat.css:518` `.cc-dmglbl` | 11.5px, .05em | "Damage" on the chat card | High |
| `cards-chat.css:753` `.cc-state` | 10px, .03em | "Down", "Bloodied", "Strained" beside a target | High |
| `cards-chat.css:927` `.cc-bl` | 11px, .03em | "Applied" | Medium |
| `cards-chat.css:1145` `.cc-czone` | 8.5px, .04em (no transform) | the Critical zone's label | Low |
| `overlays.css:166` `.twod12-zonetip .zt-who` | 10px, .05em | who a Zone affects, on its hover card | Medium |
| `overlays.css:647, 822, 979` `.ra-state-tag`, `.ra-dc`, `.ra-dmg-head` | 10-11px, **.14-.16em** | the roll animation's tags (the widest tracking in the system) | High |
| `overlays.css:858, 1010` `.ra-boon`, `.ra-mod-toast` | 12-13px, .08em | Boon and Bane toasts in the roll animation | Medium |
| `overlays.css:1097` `.twod12-trig-feed .tf-kicker` | 10px, **.14em** | the "kicker" above a trigger callout's title | High |
| `overlays.css:1108` `.tf-title` | 14px, .04em | the callout's title, in capitals | Medium |
| `items-dialogs.css:1859` `.twod12-eb .eb-band` | 11px, .05em | the encounter's difficulty band | Medium |
| `items-dialogs.css:1890` `.twod12-eb .eb-col h4` | 10.5px, .07em | "Encounter Roster", "Generic Ranks", "World NPCs" (W5) | High |
| `theme.css:1615` `.iwin .iw-pop-ttl` | 10.5px, .05em | the Initiative window's squad menu (W9) | Medium |
| `theme.css:1635` `.clockwin .clock-date` | 11px, **.12em** | the date in the clock window | Medium |
| `theme.css:1678-1720` `.enclog-app .el-kl`, `.el-shd`, `.el-tbl th`, `.el-wt`, `.el-round` | 10-11px, .04-.06em | the encounter log's tiles, section heads, table heads (W10) | Medium |
| `theme.css:1746` `.dmgreport-win th` | 11px, .04em | the damage report's table heads | Low |

### C3. Legacy rules in `system.css` whose class is still written by the code

| Rule | Size, tracking | What it shows | |
|---|---|---|---|
| `system.css:2710` `.as-tab .as-railh` | .07em | "Always, while you have it", "Order of events" on the Action sheet | High |
| `system.css:2723` `.as-tab .as-evsep` | .06em | "after the damage lands" | Medium |
| `system.css:2806` `.sk table.bb-read th` | .06em | "You wrote", "Its text" in the Button Builder | Medium |
| `system.css:2812` `.twod12-builder .bb-kg > span` | .06em | the Button Builder's kind groups | Medium |
| `system.css:1086` `.classwin .cw-pill` | .08em | "Chosen", "Set by the class" in the class window and pick windows (a pill, in capitals) | High |
| `system.css:1100` `.classwin .cw-lock` | .72rem, .06em | "Granted" | Medium |
| `system.css:1176` `.prereqs .pq-kind` | 11px, .04em | a Prerequisite's kind on the Talent sheet | Medium |
| `system.css:262` `.usedlg .rf-label` | 11px, .04em | "Targets", "Effects", "Use", "Bonus" (`actions.mjs:351-362`) | Medium |
| `system.css:156` `.chat .sthead` | 10px, .04em | a chat stat head (`inline.mjs:1386`) | Low |
| `system.css:784` `.genw .gw-ph` | 10px, .08em | "Preview" in the generator | Low |
| `system.css:1017` `span.tg .tgl`, `.tpick-g .tgl` | 9px, .09em | the trait groups' labels in the trait picker | Medium |
| `system.css:2257` `.iwin .iw-cols` | 11px, .6px | the Initiative window's column heads | Medium |
| `system.css:1676` `.sheet.pcs .ps-k` | 10px, .08em | "Immunity, Resistance, Weakness" (`dmglines.mjs:37`) | Medium |

Already undone by a later rule (no action): `.classwin .cw-sec h2`, `.cw-head h1 small`, `.ce-lib h2/h4`, `.bb-cap`, `.initcard .ic-band`, `.cls-gl`, `.el-shd small`.

### C4. Legacy rules whose class no module or template writes any more (dead; delete with the legacy file)

`system.css:38` `.vtable th`; `:226` `.setbox.oneline .grp > i`; `:657` `.fxd-k`; `:1157` `.cls-gl` (first form); `:1186` `.autochip`; `:1503` `.hw-head`; `:1801` `.ps-colh`; `:1849` `.ps-bgh`; `:2020` `.ps-role`; `:2043` `.nb-stat span`; `:2051` `.nb-sum span`; `:2085` `.nb-lh`; `:2218` `.nb-dh > span`; `:784` `.genact .ga-ph`. Found by searching `module/` and `templates/` for the class name; a class built from pieces in code would be missed, so check each before deleting.

---

## Counts

| Surface | Findings | High | Medium | Low |
|---|---|---|---|---|
| Item sheet | 21 | 6 | 9 | 6 |
| Rule editor | 21 | 6 | 9 | 6 |
| PC sheet | 17 | 3 | 8 | 6 |
| NPC sheet (its own) | 5 | 0 | 2 | 3 |
| Windows | 15 | 5 | 6 | 4 |
| Settings | 18 | 10 | 6 | 2 |
| CSS-wide | 44 live rules (1 root, 30 modular, 13 legacy) + 14 dead | 14 | 25 | 5 |
| **Text findings** | **97** | **30** | **40** | **27** |

R22 and S19 are notes, not findings, and are not counted.

## The top 15 to fix first

1. **C1**: `system.css:204`, the blanket uppercase on every `h3`. One rule; it is why the model example shouts.
2. **R1**: "Where it is  an effect is worn or placed" → "Where".
3. **R3, R4, R5**: the Effect sheet's other headings: "Rules (2)", "New rule", "Ends at the first of:".
4. **R2, R6**: "bearer" and "exclusivity group": words the book doesn't have.
5. **I2, I3, I4**: "The card  what players read"; "Passive Rules" and its "Active while owned…" line.
6. **P1, P5**: the placeholders on the PC sheet ("[Upkeep mechanics: placeholder]", "Arts  to be decided").
7. **W1, W2, W3**: the three em dashes (`rolldlg.mjs:741`, `moment.mjs:1172`, `escalation.mjs:271`).
8. **S1, S2**: the settings' headings ("Combat & Automation"…) and the inventory under each.
9. **S5, S6, S7, S8**: the four settings that show working names and puffery ("Tactical Trigger Callouts & Token Pings", "Subtle Slash + Editorial", "Codex-style", "Procedural").
10. **S9, S10**: the "Displays… / Allows… / Automatically…" hints, back to "On: … Off: …".
11. **S3, S4**: the filter's "(e.g. …)..." and the legend of badges.
12. **W4**: the toolbox ("3D & Rules Tools", "Normal / Far / Max & melee threat").
13. **W5** with `items-dialogs.css:1890`: the Encounter Builder ("ENCOUNTER ROSTER", "GENERIC RANKS", "T= · Q=").
14. **P3, P4, W11**: capitals typed in the code (BLOODIED, STRAINED, DOWN, INTERRUPT, TRIGGER).
15. **C2's widest**: the roll animation and the trigger callout (`overlays.css:647, 822, 979, 1097`: tracking .14 to .16em), then the HUD's 8 to 8.5px keys (`hud.css:321, 381, 433`).

## Not sure of

- **Casing on screen.** Read from the cascade, not seen. C1 is the surest (no rule undoes it on `.fr-sec > h3`); a C3 row could be undone by a rule this search missed.
- **P8 and P10**: `actor-sheets.mjs:400-426` may be the old sheet's code that the ps2 template no longer draws. P8 is two Bloodied texts that disagree: which is right is the book's to say, not this audit's.
- **N2 and the other hover texts** (`pcsheet.mjs`, `actor-sheet-pc.hbs` `title=`/tooltips): not checked against t264's list; the tooltip rule may already cover them.
- **R15, the pronoun** ("its" / "their" / "your" for the affected creature): the right one is the book's choice; this audit only says there are three.
- **Help that restates a rule with its chapter** (`fxsheet.mjs:207, 231, 236, 237`; `actor-sheet-pc.hbs:258`; `classwindow.mjs:152-154`): left out. It is long, but it is the book's words and the Show help box hides it.
- **The replacements are wording only**; a few (W5's T and Q, I19's "old" fields, P1's block) lean toward hiding an element, which STYLE-3 doesn't allow on its own: Lucas's call.
- **Not read**: the HUD's text (`hudview.mjs`) beyond its capital labels, the chat cards' text, the compendium cards' own text (`tools/content.mjs`), `docs/`.
