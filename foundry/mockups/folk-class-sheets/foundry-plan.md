# The Folk and Class item sheets into Foundry: the plan (2026-12-04)

A plan only: nothing is built. Planned against `pack-613` at v0.0.652 (commit 935a4eb2). The mockups: `folk.html`, `folk-human.html`, `class.html` (read, `?edit=1`), `build.mjs` (`folk()`, `classM()`, `plate()`, `stageTable()`, `editLevel()`, `erow()`), `sheets.css`, `brief.md` "Merged". The rules: `book/rules-src/11-folk.md`, `05-characters.md`; the record `book/folk-design.md`.

Every file path below is under `foundry/twod12/` unless it starts with `book/` or `foundry/`.

## 0. Three things found first

1. **pack-613's book is behind.** It still has `book/rules-src/11-species.md` and no `book/folk-design.md`, `book/cards/folk-analyses.md`, or the backlog sections "FOLK FEATURES…", "ASSESS", "LINKED ACTIONS' NOTATION", "STAGE INCREASES" as this branch has them. Rules go into the book first, so **the book's Folk pass must reach pack-613 before any Foundry phase** (phase 0).
2. **The folk features are not cards yet.** `11-folk.md` writes the nine as text; there is no `book/cards/stage0/folk.json`. The mockup copied them by hand. A card must reach the book and Foundry together (t260), so the nine cards are their own phase.
3. **The shots in `shots/` are older than the last trim** (commit 33bc89bd changed `build.mjs` at 05:39, the shots are from 05:20). They still show "Every folk: +2…", "Changed on a Rest…" and the Stage paragraphs. The HTML is current. A few small helper texts are still in the HTML and contradict "no small helper texts after values": `+ the class's Speed Modifier`, `Rally Points: 7 at Stage 0`, `(Rally 6 + 1)`, `Kindled Wrath, level 2`, the caption "A character has one of the three.", the "On a Rest…" note above the levels, the asides beside "By Stage" and "By level". Question Q1.

## 1. Audit: what exists, and each mockup element mapped

### 1.1 The code today

| Piece | Where | Note |
|---|---|---|
| The one item sheet | `module/item-sheet.mjs` `TwoD12ItemSheet` (ItemSheetV2, one part: `templates/item-sheet.hbs`), registered for all 9 types in `module/twod12.mjs:262` | `form.submitOnChange`; tabs Description / Details (`applyTab`, `sheet-common.mjs`) |
| Species section | `item-sheet.hbs:21-39` (`{{#if isSpecies}}`): number inputs, two checkboxes, `steadybtns` (0 to 4, action `setSteadiness`) | The only item type with `styled: false` (`item-sheet.mjs:127`, `:306`): it never took the dark sheet look |
| Class section | `item-sheet.hbs:41-104` (`.fr-tab.cls2`, v0.0.374): The class, Health table `cls-st`, Modifiers table, Levels summary + "Edit levels…", Repertoire, Escalation, two legacy blocks | Context: `_classContext(s)`; actions `setClassField`, `stepClassField`, `editLevels`, `removeLink`, `openLinked`; `.drop-zone` handler in `_onRender` |
| Passive Rules editor on a species | `item-sheet.hbs:249-252`, `PASSIVE_HOSTS` includes `"species"`, `fxsheet.mjs:76` | `species` is one of the 8 rule hosts (`passives.mjs:87`, `rulequery.mjs:300`, `mastery.mjs:168`, `ccdamage.mjs:55`) |
| Levels window | `module/classeditor.mjs` (`openLevelsEditor`, `ClassLevelsEditor`): sections per level, the class's items at the right | The designer's side of `system.levels` |
| Level logic | `module/classlevels.mjs` (pure): `sectionsAt`, `isChoice`, `isGranted`, `freqOf`, `attrLine`, `choicesToMake`, `playerSees`, `newSection`, `STAGE1_LEVEL`, `stageLine` | Read by the class window, the editor, the sheet, tests t149, t248 |
| The player's class window | `module/classwindow.mjs` (`ClassWindow`, `itemInfo`, `dropClassLevels`, `swapOnRest`, `classTabSections`) | Draws a card with `buildSoloCard` (`:111`) |
| The Species window | `module/specieswindow.mjs` (`speciesModel`, `speciesPick`, `speciesLockReason`, `chooseSpecies`, `editSpecies`) on `pickwindow.mjs` | Opened by `grants.mjs dropSpecies` and the sheet's `openSpecies` |
| Data | `module/data.mjs` `SpeciesData` (`:357`), `ClassData` (`:385`), the character's `healthHigh` / `speciesHigh` (`:40`), derived `speciesName`, speed, reach, size, steadiness, `healthLine` (`:57-82`) | `system.json` documentTypes `species`; no `template.json` in the system |
| Content | `tools/content.mjs:17` (pack `classes`, label "Classes and Species"), `:360-363` `sp()` (Human, Dwarf, Elf), `:379-434` the three classes, `:763` `PACK_OF`, `:774-840` `pc()` and `FOLDER_OF` | Class levels are `sec(id, title, kind, { mode, pick, items, pairs })` |
| A card | `module/cardmodel.mjs` `cardModel`, `costWords`; `module/actioncard.mjs` `buildActionCard`, `buildFeatureCard`, `buildSoloCard`, `soloTitle`, `KIND` (`:230`, has `species: "Species"`) | CSS `.twod12.acard.d2.st`, `styles/items-dialogs.css` section 6 |

### 1.2 Every reader of `species` (the rename's list)

- **Type and model:** `system.json:47`, `:70`; `lang/en.json:5`; `twod12.mjs:44`, `:240`, `:262`; `data.mjs:38-82` (`speciesHigh`, `speciesName`, `species` local), `:177-190` comments, `:357` `SpeciesData`.
- **`itemTypes.species` / `type === "species"`:** `actor-sheets.mjs:104`, `:130`, `:245-251`, `:270`, `:1108-1109`, `:1497`; `pcsheet.mjs:139`, `:148`, `:487`, `:498`, `:513-519`; `hud.mjs:147`, `:285`, `:441`; `mastery.mjs:168`; `passives.mjs:87`; `grants.mjs:95-104`, `:128`; `catalog.mjs:15`; `refresh.mjs:14`, `:27`, `:88`; `item-sheet.mjs:26`, `:33`, `:115`, `:127`, `:306`, `:497`; `ccdamage.mjs:55`; `rulequery.mjs:300`; `fxsheet.mjs:76`, `:533`; `actioncard.mjs:208`, `:230`; `classwindow.mjs:111` (comment); `sheetmodel.mjs:240` (`grantedBy` "species").
- **Templates:** `item-sheet.hbs:21`, `:250`; `actor-sheet-pc.hbs:48` (`pc.head.species`, "No species"), `:195-210` ("Drop a Species and a Class").
- **Words in tips and texts:** `actor-sheets.mjs:566-567`, `pcsheet.mjs:245-246` ("From your species"), `specieswindow.mjs` titles.
- **CSS comments only:** `items-dialogs.css:746`, `system.css:881`, `:954`, `:1450`, `:3852`, `theme.css:130`, `tools/build-theme.mjs:158` (frozen files: leave the comments).
- **Tools:** `tools/content.mjs` (above), `tools/gallery/data.mjs:13`, `foundry/gallery/gallery.mjs`.
- **Tests (source):** t2, t43, t79, t115, t123, t135, t138, t139, t148, t164, t180, t183, t184, t218, t227, t285, t320, t355, t356, t357; **expected files** with the word: t43, t115, t123, t135, t138, t139, t180, t183, t184, t285, t320, t355, t356, t357.
- **Docs:** `CLAUDE.md` (the 8 hosts' list), `docs/EFFECTS-PROTOCOL.md`, `styles/STYLE-MAP.md`, `docs/reference.md` (+ `foundry/reference.md`), `foundry/to-test.md`, `HANDOFF.md`.

### 1.3 The Folk sheet's elements

| Mockup element | Maps to | Status |
|---|---|---|
| Name plate: name, "Folk", Edit / Done | `item.name`; the `.head` band (`items-dialogs.css:853`) restyled as a plate | Layout NEW; the name field exists |
| The italic line under the name | **NEW field `system.flavor`** (`str()`, as Class and Feature have) | NEW |
| Attributes "Body +1, Mind +1, Appeal −1, Instinct +1" | `system.attributes.{body,mind,appeal,instinct}` | Exists |
| Human: "+1 to two different Attributes you choose" | `system.pickTwo` | Exists (the flag; the sentence is written by the sheet) |
| Health "Vigor +4, Resolve +1" | `system.bodyMod`, `system.mindMod` (old key names) | Exists |
| Human: "+3 to your Vigor or your Resolve, +2 to the other" | `system.pickHealth` (the bigger one is typed as the Vigor bonus) | Exists |
| Speed, Reach, Steadiness, Size "Medium (3)" | `system.speed`, `reach`, `steadiness`, `size`; size names `SIZE_NAMES` | Exists |
| Edit: number inputs, steppers, Steadiness as buttons 0 / 1 / 2 | `fr-in`, `fr-step` (action `stepClassField`, to rename `stepField`), `fr-seg` (`setClassField` → `setField`); today's `steadybtns` goes 0 to 4 | Controls exist; Q2 (0 to 2 or 0 to 4) |
| Tabs Features / Folk Arts / Description | `nav.tabs` + `applyTab` | Exists (three tabs instead of two) |
| The list of three (cost, name, Frequency square and word) | **NEW field `system.features: [uuid]`**; the row from `itemInfo(doc)` (`classwindow.mjs:16`) + `costWords` (`cardmodel.mjs:55`) | Row markup NEW (one shared builder, 2.3) |
| The open card beside the list | `buildSoloCard(doc)` (`actioncard.mjs:231`): the system's own card | Exists; never bespoke markup |
| Edit: grip, Remove, the dashed drop line "three in all", "Open its sheet" | `.drop-zone` handler (`item-sheet.mjs:355-371`), `removeLink`, `openLinked` | Exists; the cap of three and the reorder are NEW |
| Folk Arts: "to be decided", the named Art (Dim-light Sight), drop line | **NEW field `system.arts: [uuid]`** (empty until the Art lists exist) | NEW placeholder (Q7) |
| Description (read: prose; edit: a text area) | `system.description` (HTMLField) with `formInput … toggled=true` | Exists; keep Foundry's rich editor, not a plain `<textarea>` |
| (not in the mockup) the Passive Rules editor of the folk | `{{{fxTab}}}` on the `species` host | Exists; the mockup has no place for it: Q5 |

### 1.4 The Class sheet's elements

| Mockup element | Maps to | Status |
|---|---|---|
| Name plate; the long italic line | `system.flavor` exists, but the mockup prints the Paladin's **description** there (`INTRO`) | Q3: which field the plate shows |
| At a glance: Attributes "Body or Appeal +1, Mind or Instinct +1" | Level 1's `attr` section: `attrLine(s, 1)` (`classlevels.mjs:140`), `levels[0].sections[kind attr].pairs` | Exists; Edit ("first" / "second", two of four each) writes the two pairs |
| Health "high 30, low 15" | `healthHigh`, `healthLow` | Exists |
| Rally 6, Speed Modifier +0 | `rallyMod`, `speedMod` | Exists (steppers exist) |
| Modifiers "+2 and +1 chosen" / "+2 Arms, +1 Power" | `modHigh`, `modLow`, `modOrder` (`either` / `weapon` / `power`) | Exists; the text is derived |
| Armor Training | `armorTraining` (`fr-seg`) | Exists |
| Escalation hook "An ally becomes Bloodied or goes Down" | Derived: the class's granted Feature whose `rules[]` has a `moment` rule with `do: "escalation"` (what `states.mjs escHooksOf` reads on an actor) | Reader NEW (pure, over the level items); no new field. Its words: the rule's sentence from `fxrules.mjs`, or the card's text; to check when built |
| By Stage: Modifiers row | Fixed by Chapter 5 + `modHigh` / `modLow` | Derived |
| Health high / low by Stage ("not written" at 0; Edit: `+ ?` inputs) | `stepHigh1..3`, `stepLow1..3` | Exists |
| Rally Points 7 / 8 / 9 / 10 | `rallyMod` + 1 to + 4 | Derived |
| Class upgrades "choose 2 at level 4 / 8 / 12", Stage increases | Chapter 5's table: constants | Derived; the class's own upgrade list is not designed (Q10) |
| By level: the rail of 15 by Stage, "written" / "not written", the short line a level | `system.levels[]` (content writes 4); the line from a level's sections; levels with no section dimmed; the Stage bounds from `classlevels.mjs` (`STAGE1_LEVEL` 4, 8, `STAGE3_LEVEL` 12) | Rail NEW; data exists |
| The open level: groups "Features: every one", "Hallmark Action: choose one" | `sections[]` with `kind: "items"`: `title`, `mode` `granted` = every one, `choice` + `pick` = choose | Exists |
| An Action's bar that opens its card | The shared row (2.3) + `buildSoloCard` | Row NEW, card exists |
| The bar's one-line summary (the "gist") | Nothing: the mockup's `GIST` is hand-written; items have `system.hover` | Q4 |
| "From the rules every class shares" (Skill Talent, Skills, Talent, Art) | Partly `kind: "talent"` sections (the class window needs them: "Skill Talent", "Talent", "Stage Talent"); the rest is Chapter 5's level table | Q6 |
| Edit: a group = grip, name, every one / choose one, rows (grip, Open, ×), drop line; "Add a group" | The Levels window does all of it today (`classeditor.mjs`); `newSection("items")` | The in-sheet editor is NEW; it replaces the Levels window |
| (not in the mockup) Category, "Leads with", "Stage 1 +1 to", the "?" help, Repertoire, Escalation lists, the two legacy blocks | `category`, `modPriority`, `modStage2`, `repertoire`, `escPassives`, `escActives`, `choiceA/B`, `features` | `modPriority` and `modStage2` are the character's choices (the class window writes them on the copy): their controls leave the sheet, the fields stay. The lists: Q8 |

## 2. How it is built

### 2.1 One sheet class, a pure model and HTML builder a sheet

The codebase's habit is a pure model + an HTML string, tested in Node (`fxsheet.mjs fxTabHtml`, `pickwindow.mjs pickWindowHtml`, `sheetmodel.mjs`). Follow it:

- **`module/itemview.mjs` (NEW, pure):** the shared pieces: `plateHtml({ name, kind, lead, edit, canEdit, long })`, `ruledHtml(rows)`, `barHtml(info, { open, sel, edit, index, list })`, `dropLineHtml(list, accept, text)`, `segHtml(field, options, value)`, `stepHtml(field, value, { min, max })`, `barInfo(doc)` (name, type, `fq` key and word, `cost` through `costWords`; built on `itemInfo`).
- **`module/folksheet.mjs` (NEW, pure):** `folkModel(system, { name, edit, tab, sel, infos, cards })`, `folkHtml(model)`, `folkSum(system)` (the +2 / +5 check, used by a test and by release-check, not printed).
- **`module/classsheet.mjs` (NEW, pure):** `classModel(system, { name, edit, level, open, infos, cards })`, `classHtml(model)`, `stageRows(system)`, `railRows(system, info)`, `hookLine(levelItems)`; the level-editing reducers `addGroup`, `removeGroup`, `renameGroup`, `setGroupMode`, `addToGroup`, `removeFromGroup`, `moveInGroup`, `moveGroup` (pure, over a plain copy of `levels`; they keep every section's `id`, because a character's picks are keyed by it).
- **`module/item-sheet.mjs`:** `_prepareContext` adds `bookSheet` (the HTML) for `folk` and `class`; state on the window: `this._edit` (false on open; never true when `!this.isEditable`, so a locked compendium has no Edit button), `this._tab`, `this._sel`, `this._level`, `this._open`. New actions: `toggleEdit`, `pickRow`, `pickLevel`, `openCard`, `addGroup`, `removeGroup`, `setField`, `stepField` (the two existing class actions renamed and shared). The drop handler gains the cap of three and the level-group target; reorder by drag uses the same handler.
- **`templates/item-sheet.hbs`:** `{{#if bookSheet}}{{{bookSheet}}}{{else}}` the existing head, tabs and sections `{{/if}}`; the `isSpecies` and `isClass` blocks are deleted when their sheet lands. One template stays one template, so t264's and t337's file lists need no change.
- **Read mode has no form fields**, so `submitOnChange` can't write anything from it; Edit mode's fields use `name="system.…"` and submit as today.
- **Width:** `constructor` sets 700 for `folk`, 760 for `class` (the mockups' 700 / 720 plus the window's padding; to tune in Foundry).

### 2.2 The cards

The open folk feature and an open level row are `buildSoloCard(doc)` output, cached by uuid as the class window does (`classwindow.mjs:111`). No card line is written by the sheet. The folk cards' labeled lines (Target, Trigger, Interrupt, Effect, Passive) are the card model's existing lines; if `folk.json` needs a line the model lacks, it goes into `cardmodel.mjs` and `book/cards/structure.json` together (t260), then the gallery.

### 2.3 CSS: the owner and the mapping

**Owner: `styles/items-dialogs.css`, section 4 "Item Sheets"**, a new block scoped `.twod12-type .twod12.sheet.item .is-…` (prefix `is-`: item sheet). 100% `--ui-*` tokens; no hex (t337); nothing added to `system.css`, `theme.css` or `tools/build-theme.mjs`. Section 4's existing rules lean on `!important` to beat frozen `system.css`; the new block must not need it: the new markup uses new class names that `system.css` doesn't know.

| Mockup (`sheets.css`) | In the system |
|---|---|
| `.plate`, `.plate h1`, `.kind`, `.lead` | NEW `.is-plate` (same tokens as `.sk .head`: `--ui-band`, `--ui-rule-gold`, `--ui-font-display`) |
| `.btn`, `.btn.quiet`, pressed | `primitives.css` `.ui-btn`, `.ui-btn-outline`, `.ui-btn-primary` (Done) |
| `.rl`, `.rl.two` (ruled lines) | NEW `.is-rl` (the stat block's ruled lines; no equal exists for item sheets) |
| `.vig`, `.res` | The system's pool inks: `.pool-b`, `.pool-m` (`config.mjs colorToken`); never a new weight (STYLE-MAP 4F) |
| `.in`, `.seg`, `.step` | `fr-in`, `fr-seg`, `fr-step`: today defined in **frozen** `system.css` under `.application .fr-tab` (`:2469-2492`). Wrap the Edit controls in a `.fr-tab.cls2` element so they inherit (as the class sheet does now; `.cls2` keeps `wireFxTab` off, `item-sheet.mjs:316`). Don't copy `.seg` / `.step` |
| `.tabs`, `.pane` | `nav.tabs` + `.tabbtn` (+ `primitives.css .ui-tab`); `applyTab` |
| `.abar`, `.abar.row`, `.cost`, `.fq i` (the square), `.frow`, `.erow` | NEW `.is-bar` (one row markup for both sheets, read and edit); the Frequency color by class `fq-<key>` → `--ui-fq-*` (the tokens exist) |
| `.twod12.acard.d2.st` and everything in it | The system's own: copy nothing |
| `.cols`, `.left`, `.detail`, `.rail`, `.stg` | NEW `.is-cols`, `.is-rail` |
| `table.st` | NEW `.is-st` (today's `cls-st` lives in `system.css`: leave it to die with the old block) |
| `.drop` | `.drop-zone` (+ the `--ui-rule-gold` dashed look in section 4) |
| `.grip`, `.x` | NEW `.is-grip`; `.x` is a button with an `aria-label` ("Remove Smite") |
| `.slot`, `.tbd`, `.grp`, `.egrp`, `.egh` | NEW `.is-slot`, `.is-tbd`, `.is-grp` |
| `.e`, `.v`, `.only-view`, `.only-edit`, `.editing` | Not needed: the builder renders read or edit, never both |

**Not to copy from `sheets.css`:** the `@font-face` rules and `html` / `body` / `*` resets; `.mk`, `.fig`, `.idx`, `.win`, `.win-bar`, `.pwin` (the mockup's frame); `.fcard`, `.fbar`, `.pickline`, `.chosen`, `.mark`, `.cells`, `.hline`, `.lvl`, `.lvl-h` (rejected variations A and B); `.warn` inside a card (Quick Study's note is the card's own text, or left out: Q9); `.rk-*` (the rank's diamond is the card's `autoChip`); `.pool-b`, `.pool-m`, `.dcode`, `.st-auto` (the system has them); the inline `style="--left:318px"` (a class or a CSS variable set in the stylesheet).

**The other rules:** no `title` / `data-tooltip` anywhere (t264); icon-only buttons (grip, ×, steppers) get `aria-label`. No `Dialog` / `DialogV2`: removing a group that holds cards asks through `pickConfirm` (`pickwindow.mjs`). Nothing posts to chat. Source Serif 4 only for the name and the section titles; no pills, no box inside a box (STYLE-3).

## 3. Species → Folk: rename the type

**Rename the document type, not only the labels.** Old worlds don't matter (CLAUDE.md), every later file would otherwise carry both words, and the type's name shows in flags (`grantedBy`), the rule host and the catalog. It is a new world either way.

| From | To |
|---|---|
| Item type `species` (`system.json`, `CONFIG.Item.dataModels`, `registerSheet` types, `lang/en.json`) | `folk`, label "Folk" |
| `SpeciesData` | `FolkData` |
| `actor.itemTypes.species` (every reader in 1.2) | `itemTypes.folk` |
| Character `system.speciesHigh`; derived `speciesName` | `folkHigh`; `folkName` |
| `module/specieswindow.mjs` (`speciesModel`, `speciesPick`, `speciesLockReason`, `chooseSpecies`, `editSpecies`) | `module/folkwindow.mjs` (`folkModel` is taken by the sheet: name these `folkPickModel`, `folkPick`, `folkLockReason`, `chooseFolk`, `editFolk`) |
| Sheet action `openSpecies`; `grants.mjs dropSpecies`; flag value `grantedBy: "species"` | `openFolk`; `dropFolk`; `"folk"` |
| Rule host `"species"` (`PASSIVE_HOSTS`, `fxsheet.mjs:76`, `rulequery.mjs:300`, `passives.mjs:87`) | `"folk"`; hint "Works as part of this Folk" |
| `actioncard.mjs KIND.species`, `:208` | `folk: "Folk"` |
| Pack label "Classes and Species" (`system.json:70`, `content.mjs:17`); `PACK_OF`, `FOLDER_OF`, `sp()`, `pc({ species })` | "Classes and Folk"; the pack's name `classes` stays (ids are `sha1("kind:name")`, unchanged) |
| Texts: "No species", "Drop a Species and a Class…", "From your species", the window's titles, `refresh.mjs:88` | "No folk", "Drop a Folk and a Class…", "From your folk" |
| `bodyMod`, `mindMod` on the folk | Stay (Q11: renaming them to `vigor` / `resolve` touches six more tests for no visible gain) |

**Safest order (one version, mechanical, no layout change):** (1) `data.mjs`, `twod12.mjs`, `system.json`, `lang/en.json`; (2) the readers of 1.2, file by file, `grep -rn -i species module templates tools lang system.json` after each until only the frozen CSS comments are left; (3) `specieswindow.mjs` → `folkwindow.mjs` and its importers (`grants.mjs:97`, `actor-sheets.mjs:1109`); (4) `tools/content.mjs`, `tools/gallery/data.mjs`, `foundry/gallery/gallery.mjs`; (5) the 20 tests and their expected files (review each diff: only the word may change); (6) the docs: `CLAUDE.md` (the 8 hosts), `EFFECTS-PROTOCOL.md`, `STYLE-MAP.md`, `reference.md` both copies, `to-test.md`, HANDOFF. The gallery's three folk cards change one word in their title: `shoot.mjs --update` for those three only.

## 4. Data model changes

### 4.1 Folk (`FolkData`)

| Field | Change |
|---|---|
| `description`, `attributes`, `pickTwo`, `bodyMod`, `mindMod`, `pickHealth`, `speed`, `reach`, `size`, `steadiness`, `chosen`, `rules[]` (+ `rulesOn`) | Kept as they are. `pickTwo` and `pickHealth` are already the two "the player chooses" flags of the mockup |
| `flavor: str()` | NEW (the italic line of the plate; the chapter's own line for each folk) |
| `features: ArrayField(str())` | NEW: **a list of UUIDs** of Action or Feature items, three by rule (the sheet stops a fourth; the schema doesn't). An item can't hold items in Foundry, and the class already works this way (`levels[].sections[].items`, `repertoire`): the same drop code, the same `fromUuid` → `itemInfo`, the same refresh from the compendium |
| `arts: ArrayField(str())` | NEW, empty: the Folk Arts placeholder (the tab shows "to be decided" and whatever is dropped) |

- **The mechanics stay on the feature items** (`system.rules[]`, `rulesOn`, an Action's own `moment` / `reactionUse` settings), never on the Folk and never as flags (EFFECTS-PROTOCOL). The Folk's own `rules[]` stays empty in content.
- **`refresh.mjs`:** `folk: ["chosen"]` stays; `features` and `arts` are design data and follow the compendium.
- **`tools/content.mjs sp()`** gains `flavor`, `description`, `features: U([...])`; Dwarf, Elf, Human get their three.
- **Not in this plan (the character's side):** which feature a character has, the Rest swap during Stage 0, the Human's picks. Until the character creation window exists, see Q12.

### 4.2 Class (`ClassData`)

**No new field is needed for the mockup.**

| Mockup | Field |
|---|---|
| Stage table: Health steps | `stepHigh1..3`, `stepLow1..3` (0 = "not written") |
| Rally by Stage | `rallyMod` (+ 1 to + 4, Chapter 5) |
| Modifiers "chosen" vs fixed | `modOrder`: `either` → "+2 and +1 chosen"; `weapon` → "+2 Arms, +1 Power"; `power` → "+2 Power, +1 Arms"; the values `modHigh`, `modLow` |
| Class upgrades, Stage increases | Constants of Chapter 5 in `classsheet.mjs stageRows` (a rule of the book, not of the round: it doesn't belong in `roundrules.mjs`). The class's own upgrade list: later (Q10) |
| Level groups | `levels[].sections[]`: `kind: "items"`, `title`, `mode` (`granted` = "every one", `choice` = "choose one"), `pick`, `items` |
| The 15 levels | `levels` is an array of any length: the rail always draws 15 and reads what is there; adding a group to level 9 pads the array with empty levels |

- **"choose one" vs `pick` N:** the Sorcerer's "Spells" group is `pick: 2`. The mockup's two buttons can't say it: Q13.
- **`kind: "attr"`** sections aren't groups: level 1's is the glance's Attributes line (its Edit writes `pairs`). An `attr` section at another level (none in content) stays in the data and is listed read-only.
- **`kind: "talent"`** sections stay in the data (the class window needs them); how they show: Q6. **`kind: "repertoire"`** sections: none in content; shown read-only if a class has one.
- **Fields that lose their control but stay:** `category`, `modPriority`, `modStage2` (the last two are written on a character's copy by the class window), `repertoire`, `escPassives`, `escActives` (Q8).
- **Dead since before v0.0.185 / pack R** (`bodyMult`, `mindMult`, `weaponAttrs`, `magicAttrs`, `features`, `chosenWeapon`, `chosenMagic`, `choiceA`, `choiceB`, `migrateClassSteps`): their two sheet blocks go with the old Details tab. Deleting the fields is a separate cleanup (t218 tests "a class copy from before"; `data.mjs:84-123` still reads them): not in these phases.

### 4.3 The nine folk features and the Effects protocol

Each is a card in `book/cards/stage0/folk.json` (NEW; the chapter's text made cards, folder "Folk"), built by `tools/content.mjs` like every stage0 card (a card with Versions an Action, without a Feature). **First as text, rated Bronze**, with only what today's settings already do; then one card at a time through EFFECTS-PROTOCOL step 1. A first reading, to check against the code when built:

| Feature | Looks expressible today | Likely the STOP gate (go to Lucas) |
|---|---|---|
| Stone Blood (0R, you become Bloodied, Guard 6) | Reaction moment `selfDamage` + `momentState: "bloodied"`, Guard as on other cards | |
| Rooted Line (0R, +2 Steadiness, 1 round) | The Effect: a `value` rule, `which: "steadiness"`, ends in 1 round | The Interrupt "a target would be moved by Forced Movement" (no such moment in `moment.mjs MOMENTS`); target "you and each ally within Reach" |
| Stone-Sense (Lesser Tremorsense 4 sq., Obscured) | The sheet's senses know Tremorsense as Clear (`sheetmodel.mjs:338`) | "Lesser" (Obscured); the backlog's SENSES item is the same work |
| Light Step | | "Your Advances trigger no enemy's Reactions" for a turn; ignoring Difficult Terrain (`limit` has `noCreatureDt`, not all terrain) |
| Sharp Eyes | The Linked Seek (`@Use`) | Sharing what Seek finds with allies (Point Out's code, `hide.mjs`) |
| Unbound Mind | An `act` rule (Favored, rolls by the bearer, Saves) | The filter "against a [Magical] Action" and the Interrupt on a Save |
| Quick Study | | Waits for Assess (not in Foundry or Chapter 6); "the lowest Defense" |
| Push Through | | An Interrupt on gaining a condition; no such moment |
| Never the Same Way Twice | | "Your next Action triggers no enemy's Reaction" |

Most of the nine will stop at the gate. That is expected, and it must not hold the sheets: the cards ship as text first.

## 5. Earlier item-sheet work: what it taught (the changelog and the backlog)

- **v0.0.168 / v0.0.185:** the item sheets took the sheet's look; Species was left out "until it is redone" (`styled: t !== "species"`, asserted by t138). This is that redo: the flag and t138's check go.
- **v0.0.190 / v0.0.191:** a locked compendium's sheet disables every button; the tabs became links and `_onRender` re-enables `.tabbtn` and `openLinked`. The new sheets must keep it: tabs, the level rail, the feature rows and "open the card" work read-only; Edit is absent. Put it in to-test.
- **v0.0.374 (STYLE-2):** "a complete redo" of the class Details tab in the Action editor's grammar: a choice of few as buttons, a small number as a stepper, tables by Stage, **no tips beside headings or fields**. The mockup's Edit mode is that grammar; the "?" help toggle (`frQ`) leaves the class sheet with its help texts.
- **v0.0.420 (tooltips):** no hover text; t264 lists every one left.
- **v0.0.415 (pack CL):** no Foundry dialog; a class without levels says "open the class and use Edit levels first" (`grants.mjs`, asserted by t105): the sentence changes when the Levels window goes.
- **v0.0.416 to v0.0.439 (CARD-ONE):** every face draws the card from the model; the item sheet's preview, the class window and a Folk's own card are `buildSoloCard`. The gallery shoots every compendium card, the Species and Class cards included (`tools/gallery/data.mjs:13`): new cards add shots, changed words change pixels. `tools/gallery/surfaces.mjs` reads cards `from=0&to=62`: raise the range when nine cards are added.
- **v0.0.543 to v0.0.582 (Direction 3):** one owner stylesheet a surface; item sheets are `items-dialogs.css` section 4, with their structural grids still in frozen `system.css`.
- **The backlog (pack-613), line 46:** "we need to remake the class windows anyway for paths/schools, new features". The class window is **not** in this plan: the class data's shape doesn't change, so it keeps working. Line 1231: "left: the Species sheet's restyle and the Folk rename": closed by phases 1 and 2.
- **Tests that pin today's markup:** t138 (`styled`), t139 (`setSteadiness`, `steadinessChoices: [0, 1, 2, 3, 4]`), t135 (no Ward input), t150 (`editLevels`, the `repertoire` / `escalation` drop zones, `data-field="system.modHigh"`, `orderField`, `stage2Field`, `featuresList`), t105 (the "Edit levels" sentence), t248 and t265 (`classeditor.mjs`), t184 and t320 (the Species window).

## 6. Tests

**Free numbers today:** 6, 21, 31, 168, 179, 360 to 363, 382 to 384, 388, 389, 395, and 427 onward (the highest is t426). Check again before creating one. Use 427 onward.

| Phase | Tests that change (review each diff; `--update` only for what was meant) | New tests |
|---|---|---|
| 1 Rename | t2, t43, t79, t115, t123, t135, t138, t139, t148, t164, t180, t183, t184, t218, t227, t285, t320, t355, t356, t357: the word and the keys only | **t427**: no `species` left in `module/`, `templates/`, `lang/`, `system.json`, `tools/content.mjs` (word boundary, any case); the type `folk` is registered; the three Folk are in the pack |
| 2 Folk sheet | t138 (the `styled` line), t139 (the Steadiness buttons), t135 (reads the template for the Ward input: keep its meaning), t355 / t357 (the host's hint, if Q5 moves the rules editor), t264 (must print the same list) | **t428**: `folkModel` / `folkHtml` for the Dwarf and the Human, read and edit: the six lines, the Human's two sentences, the three rows, the cap of three, no `title=`, no hex, no form field in read mode; `folkSum` = +2 / +5 for the three Folk |
| 3 Folk cards | t260 (parity: `structure.json`), t164 (nine new card names it scans `module/` for), t183, the content counts wherever a test prints them, the gallery (nine new cards: `--update` after looking) | **t429**: the nine cards exist with their Frequency, cost and kind; each Folk's `features` holds its three; none carries a rule the audit didn't approve; every card has an `automation` rank |
| 4 Class sheet, read + numbers | t150 (line 38: the old Details markup), t138, t248 if `cls-st` is named | **t430**: `classModel` / `classHtml` for the three classes: the glance's lines, `modOrder`'s three texts, `stageRows` (Rally 7 to 10, "not written" at 0), `railRows` (15, written and not), a level's groups, the hook line |
| 5 Level editing | t105 (the sentence), t248, t265 (the Levels window: retired with `classeditor.mjs` → `foundry/deprecated/`), t150 | **t431**: the reducers: ids kept, a group added / renamed / removed, every one ↔ choose one, a card added twice refused, reorder, a level padded; `choicesToMake` and `levelModel` give the same answers before and after a no-op edit |
| 6 (if Q12) | t184, t320 | **t432**: the Folk window's "choose one feature" row and its lock |

**Every phase ends with:** `node tools/tests/run.mjs` (all ok, none "changed" unreviewed), ESLint, `node tools/tests/run.mjs t337` (tokens, hex, the frozen files), `node tools/build-checklist.mjs` (t268), `reference.md` copied (t183), `node tools/gallery/shoot.mjs` (it names the cards whose pixels changed: phases 2, 4 and 5 should name **none**; phase 1 the three Folk cards; phase 3 the nine new), `node foundry/twod12/tools/release-check.mjs --check-gh --full`, and for a phase that touches the book: `cd book && python3 build_rules.py` (unresolved refs: 0) and `bash book/tools/guard.sh check`.

**What can't be tested here:** Foundry itself. Drag and drop on the lists, the rich text editor in Edit mode, a locked compendium, the window's width and scroll, focus kept after a field submits (a re-render on every change can drop the cursor: keep `_edit`, the tab, the level and the scroll position on the window, as `fxsheet` keeps `_fr`).

## 7. The phases

Each is one Foundry version on a `pack-` branch (the release workflow needs the bump), ending green. Version numbers assume nothing else lands first.

### Phase 0: the book's Folk pass onto pack-613 (no Foundry version)
Merge this branch's book and records into `pack-613` (CLAUDE.md's merge rules: both branches' features kept; this branch wins for `11-folk.md`, `05-characters.md`'s folk lines, `folk-design.md`, `folk-analyses.md`, the four backlog sections; pack-613 wins for the rest of `foundry-backlog.md`). Build the book; run the guard. Tests that read the book stay green.

### Phase 1: v0.0.653, Species → Folk
Section 3, nothing else. The sheet still looks as it does; only the word changes.
- **Breaks old worlds:** yes, plainly: every `species` item becomes an unknown type; `speciesHigh` is gone. A new world.
- **to-test (group "Characters"):** Do: open **Durgan (level 1)**, the Build tab. Expect: "Folk: Dwarf", no "Species" anywhere on the sheet, the header reads "Dwarf Paladin". Do: drop the Human from "Classes and Folk" on a new character, then open **Aveline (level 1)**'s Folk choices. Expect: the Folk window asks the two Attributes and the Health side; Aveline's are locked for a player. Do: check **Sylwen (level 1)**'s Speed 7, Vigor and Resolve against v0.0.652. Expect: the same numbers.

### Phase 2: v0.0.654, the Folk item sheet
`flavor`, `features`, `arts` on `FolkData`; `itemview.mjs`, `folksheet.mjs`; the `isSpecies` block and `setSteadiness` / `steadybtns` removed; `styled` true for every type; the CSS block. Content: each Folk's Flavor line and Description from the chapter; `features` still empty (the cards come next), so the Features tab shows its drop line in Edit and "No feature yet" in read.
- **Breaks old worlds:** no (new fields with defaults).
- **to-test (group "Item sheets"):** Do: open the Dwarf from the compendium (locked). Expect: the plate, the six lines, three tabs that switch, no Edit button. Do: import the Dwarf, press Edit, change Speed with the stepper, Steadiness with the buttons, type a Flavor, press Done. Expect: the same layout as fields; the values kept; the cursor not lost while typing. Do: in Edit, drop Smite on the Features list, then three more cards. Expect: a row each with cost and Frequency, the card opens beside the list, the fourth is refused with a notice; × removes; dragging the grip reorders. Do: open the Folk on **Durgan (level 1)** (its name on the Build tab). Expect: the same sheet for his copy; **Durgan**'s Speed follows an edit. Do: both of Foundry's color schemes. Expect: dark and light both readable.

### Phase 3: v0.0.655, the nine folk features as cards
`book/cards/stage0/folk.json`, the chapter drawing its cards from it (the book first), `content.mjs`, each Folk's `features`, the ratings in `foundry/automation-ratings.md`, the gallery. Automation: only what section 4.3's left column already allows; everything else text, Bronze. Then, outside this plan, one card at a time with Lucas.
- **Breaks old worlds:** no; the compendium gains nine items.
- **to-test:** Do: open the Elf; click each of the three rows. Expect: the card of the book (Frequency · cost, Flavor, the labeled lines), the same as in the Folk document. Do: drag Stone Blood from the Dwarf's sheet to **Durgan (level 1)**. Expect: it is on his Actions as a Reaction, its card equal to the sheet's. Do (if automated): bring **Durgan** to Bloodied in a fight. Expect: the Reactions prompt offers Stone Blood; Guard 6.

### Phase 4: v0.0.656, the Class sheet: reading, and the numbers' Edit
`classsheet.mjs` (model, HTML, `stageRows`, `railRows`, `hookLine`); the plate; "at a glance"; "by Stage"; the rail and the open level with its rows and cards; Edit for the plate, the glance (Attributes pairs, Health, Rally, Speed Modifier, the two Modifiers and "the high one is", Armor Training) and the Stage table's Health steps. **In Edit, a level's groups still open the Levels window** ("Edit levels…" stays, in Edit mode only): the old editor keeps working until phase 5. The old Details tab's blocks, `_classContext`, the "?" toggle and the Repertoire / Escalation blocks go (Q8).
- **Breaks old worlds:** no.
- **to-test:** Do: open the Paladin (locked compendium). Expect: the plate, at a glance, the Stage table (Health 30 / 15, "not written" for Stages 1 to 3, Rally 7 / 8 / 9 / 10), the rail of 15 with levels 4 and above dimmed; level 1 open with its groups; a row opens its card (Smite's equals the PC sheet's). Do: open the Archer and the Sorcerer. Expect: their own numbers; the Sorcerer's levels 2 to 15 dimmed. Do: import the Paladin, Edit, set "the high one is" to Arms, Done. Expect: "+2 Arms, +1 Power". Do: with that class, drop it on a new character. Expect: the class window as before (no order to choose). Do: open the class on **Aveline (level 1)**. Expect: the same sheet; nothing of Aveline's picks on it.

### Phase 5: v0.0.657, the levels edited in the sheet
The reducers and their actions; groups with a name, every one / choose one, rows, a drop line, "Add a group"; `pickConfirm` before removing a group with cards; `classeditor.mjs`, its CSS use and "Edit levels…" retired (`foundry/deprecated/`, `tools/dump-deprecated.mjs`'s list if it needs one); t105's sentence.
- **Breaks old worlds:** no (the same `levels` data).
- **to-test:** Do: import the Paladin, Edit, level 2: rename "Encounter Pick", switch it to every one and back, drop Volley on it, remove it, add a group, remove it. Expect: each change at once, the level stays open, the scroll stays. Do: level 5 (not written): drop a card. Expect: a group starts; level 5 is no longer dimmed. Do: make a new character with that class, then level **Aveline (level 1)** to 2 with the compendium's Paladin. Expect: the class window offers exactly the groups the sheet shows.

### Phase 6 (only if Q12 says yes): v0.0.658, a character's folk feature until the creation window
The Folk window (`folkwindow.mjs`) gets a row "Folk feature: choose one" (the three cards, as the class window shows a choice); Confirm grants it (`grantFeature(actor, doc, "folk")`); the Rest swap offers it during Stage 0 (`classwindow.mjs swapLimits` has the Stage test). Removed again when the creation window is built.
- **to-test:** Do: drop the Dwarf on a new character. Expect: the window asks for one of three; Stone-Sense chosen is on the sheet. Do: **Durgan (level 1)** completes a Rest, Swap on a Rest. Expect: the folk feature can be changed; at level 4 it can't.

### After each phase
The changelog entry in `docs/reference.md` (copied), `foundry/to-test.md` + `build-checklist.mjs`, the backlog's items ticked in the same commit with the version ("FOLK FEATURES AND THE FOLK ITEM SHEET"; line 1231's Species restyle), HANDOFF's lines replaced, STYLE-MAP's lookup table (the new modules beside "Item Sheets").

## 8. The main risks

1. **The rename's reach** (about 25 module files, 20 tests): one missed `itemTypes.species` gives a PC with Speed 0 and no Health bonus without an error. t427 and t227 (the four PCs' computed sheets) are the net; the phase changes nothing else so a diff is only the word.
2. **Re-render on every change** (`submitOnChange`): the cursor, the scroll, the open level and the open card must survive. Not testable in Node.
3. **A locked compendium** disables buttons: the rail, the rows and the tabs must be links or re-enabled, as v0.0.191 learned.
4. **The class window reads the same `levels`:** the in-sheet editor must keep section ids, kinds and `pick`; a talent or attr section hidden from the groups must never be dropped by a save (the reducers work on the whole array; t431).
5. **Edit controls live in frozen CSS** under `.fr-tab`: the wrapper trick works today for the class sheet, but any restyle of `fr-seg` there is forbidden; if they look wrong in the new layout, the fix is a scoped rule in `items-dialogs.css`, never an edit of `system.css`.
6. **The folk cards' automation** mostly stops at the EFFECTS-PROTOCOL gate; if it is tied to the sheet's schedule, the sheet waits on nine rule discussions. Keep them apart.
7. **The two branches:** the book's Folk pass and the Foundry code live on different branches today; phase 0 is a merge with real conflict risk in `foundry-backlog.md`, `CLAUDE.md` and HANDOFF.

## 9. Open questions for Lucas (one batch; the default is what gets built if he says nothing)

1. **The small texts still in the mockup's HTML** ("+ the class's Speed Modifier", "Rally Points: 7 at Stage 0", "(Rally 6 + 1)", "Kindled Wrath, level 2", "A character has one of the three.", the "On a Rest…" note, the asides beside "By Stage" and "By level"). **Default: all removed**, by his "no small helper texts after values"; kept only: "levels 1 to 3" under each Stage's heading, and "Medium" beside Size 3.
2. **Steadiness in Edit:** the mockup has 0 / 1 / 2, the sheet today 0 to 4. **Default: 0 to 4** (a future folk may need 3).
3. **The Class plate's italic line:** the mockup prints the description's paragraph; the class also has a one-line Flavor ("Your god's strength flows through your weapon and your hands."), which the class window shows. **Default: the plate shows the Flavor (one line), and the paragraph stays the Description**, shown under the plate in read mode only if he wants it (default: not shown; it is in the compendium's entry and the book).
4. **The one-line summary on a choice's row** (Binding Light "A weapon blow with holy light that roots…"): no data holds it. **Default: no summary; the row is cost, name, Frequency** (as the folk rows). Otherwise it becomes a new line of the card files, written by Claude for every card.
5. **The folk's own Passive Rules** (the rules editor every item type has): the mockup has no place for it, and a folk's mechanics now live on its features. **Default: kept in the data, shown only in Edit mode as a fourth tab "Rules"**, so the engine's eight hosts don't change.
6. **"From the rules every class shares"** (Skill Talent, Talent, Skills, Art): the class's data holds Talent sections because the class window needs them. **Default: the sheet shows those rows read-only from the class's own Talent sections plus Chapter 5's level table; they are not editable groups** (the Talents are set aside).
7. **The Folk Arts tab:** **Default: an empty list with its drop line and the "to be decided" box; Dim-light Sight is named in the box's text only** (no item until the Art lists exist).
8. **The Repertoire and Escalation lists** (the mockup doesn't draw them; brief question 7). **Default: gone from the sheet; the fields stay in the data, emptied in content where no level uses them** (the Paladin's and the Archer's Encounter Picks are already listed in their level 2 group).
9. **Quick Study's "can't be used yet" note:** **Default: on the card as its own text until Assess exists** (no special box drawn by the sheet).
10. **Class upgrades** (levels 4, 8, 12; brief question 8): **Default: only the Stage table's fixed line now; no list on the class until the first upgrade is designed.**
11. **The folk's old key names `bodyMod` / `mindMod`:** **Default: kept** (a rename to `vigor` / `resolve` is free of risk for worlds but touches six more tests).
12. **Until the character creation window exists, how does a PC get its folk feature?** **Default: phase 6** (the existing Folk window asks for one of three on the drop; the Rest swap offers it during Stage 0). Without it the GM drags the feature onto the sheet by hand and nothing enforces "one".
13. **A group that gives more than one choice** (the Sorcerer's Spells: choose 2): **Default: "every one / choose", and beside "choose" a small stepper for the number (1 by default)**: one control more than the mockup.
14. **The four compendium PCs' folk features** (once phase 3 or 6 lands): **Default: Durgan Stone Blood, Sylwen Light Step, Aveline Push Through, Kaela Never the Same Way Twice** (none waits on Assess); his to change.

## 10. Assumptions made in this plan

- The document type is renamed (section 3), not only its label.
- The sheets are built as pure HTML builders inside the one item sheet, not as new sheet classes or templates.
- The Description keeps Foundry's rich editor in Edit mode.
- Read mode renders no form field; Edit is per window, off on open, absent on a read-only document.
- The class window, the PC sheet's Build tab and the character's data are untouched but for the rename.
- The folk feature cards ship as text first; their automation is card-by-card work after these phases.

## Lucas's answers (2026-12-04)

1. Helper texts: **removed** (only "levels 1 to 3" under each Stage and "Medium" beside Size stay). ("Those are fine.")
2. Steadiness in Edit: **any number, negatives included** ("it should be any number to be honest, negative included"): a plain number field, not the 0-4 buttons.
3. The Class plate's line: **the Flavor**.
4. The one-line summary on a choice's row: **dropped**.
5. The folk's own Rules: a fourth "Rules" tab in Edit only: **yes**.
6. "From the rules every class shares": read-only rows: **yes**.
7. Folk Arts tab: empty list, drop line, "to be decided": **yes**.
8. Repertoire and Escalation lists gone from the sheet: **yes**.
9. Quick Study: **"Create Assess then create this"**: the Assess Basic Action is built first (book Chapter 6 + Foundry together; its card and rules: `book/rules-backlog.md`, the Assess item; `foundry/foundry-backlog.md`, "ASSESS"), then Quick Study as a working card, without the "can't be used yet" note. Phase 3 waits on Assess.
10. Class upgrades: only the Stage table's line: **yes**.
11. Rename `bodyMod` / `mindMod` to `vigor` / `resolve`: **yes, "make sure to not break anything"** (every reader grepped; its own test).
12. Phase 6 (the Folk window asks for one of three; the Stage 0 Rest swap offers it): **yes**.
13. A count stepper beside "choose" for groups with more than one pick: **yes**.
14. The compendium PCs' folk features (Durgan Stone Blood, Sylwen Light Step, Aveline Push Through, Kaela Never the Same Way Twice): **yes**.
