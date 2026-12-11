# Effect editors: how other Foundry systems let a GM write and read rules

**Researched 2026-12-11.** Other systems' tools and other people's opinions, not 2d12's design: Lucas decides.

**The question (Lucas, 2026-12-11):** "Do you think we should copy Pf2e way to do it? I really like the current 'What it does' section… but the actual option part is looking too confusing… it is an advanced feature so it can be complex but clutter is the bad part; pf2e does its own code, which takes some learning but it is easy to read; currently our design has many features that aren't on and you have to scroll and scroll to see which ones are active, making troubleshooting hard."

**What was read, and how far to trust it:**

- **[read]** = the source code or the page itself was opened. **[summary]** = only a search tool's summary of a page (the README's "[lead]"). **[memory]** = Claude's own recall, no page opened.
- Pathfinder 2e: the system's source, a local clone at version 8.7.2 (commit `05419fa`, 2026-12-09), read file by file. The strongest part of this note.
- Foundry core, Draw Steel, dnd5e, DAE, Daggerheart, Build-a-Bonus, Home Assistant, Zapier, Notion, Gmail: their documentation pages, each fetched through a summarizing tool (the page was opened, but Claude saw the tool's account of it, with quotes). Marked [read], weaker than the pf2e part.
- **Users' opinions are thin.** The Reddit mirrors could not be reached (`redlib.ssps.io` did not resolve, `kddit.kalli.st` answered 403) and GitHub's API was closed to this session, so no forum thread was read. What stands in for opinion: what each project's own documentation admits, and what the community built to patch each editor.
- Not reached: Effect Macro's wiki (`git.gay`, 502), Visual Active Effects' and Build-a-Bonus's repositories (404), Cyberpunk RED's and SWADE's wikis (404 or empty), Lancer (no page found). Lancer, SWADE, Shadowdark and Cyberpunk RED are left out for that reason.

## The short answer

**Copy pf2e's data habit and its debugging tools, not its editor.** Pathfinder 2e is easy to read for one reason that has nothing to do with JSON: **a rule stores, and so shows, only what was set.** Every field equal to its default is pruned on save. 2d12 can have that property inside its own form: a rule's pane shows the parts that are on, and one "+ Add" control holds the rest. What 2d12 already does better than pf2e (the sentence for each rule, the list, "why this gate is closed" in words, pickers in place of typed keys) stays.

What not to copy: raw JSON as the main way to write (about two thirds of pf2e's rule kinds have no form at all), predicates typed as JSON arrays, slugs and selectors typed from memory, and errors that go to the browser console.

## Comparison

| System | How a rule is shown | How it is edited | Validated | Debugged | Clutter |
|---|---|---|---|---|---|
| **Pathfinder 2e** (and Starfinder 2e, same code) | One block per rule: its type's name, a priority box, edit and delete | A form for about 14 of about 40 types; a raw JSON box for the rest; a JSON code editor for any | Errors listed under the rule; a broken rule is ignored and a warning goes to the console | "View Roll Options" on the item; "Inspect Roll" on a chat roll (every modifier, the disabled ones greyed) | Low: unset fields are not stored. The cost is learning the vocabulary |
| **Foundry core V14** (Active Effect) | A table: key, type, value, priority | Typed key (`system.x.y`), a type from a list, a typed value | None documented | None: "look at a similar effect" | Low, but it says nothing: the reader must know what the key means |
| **dnd5e** (core effects) | Same table | Same, with a long wiki of keys to copy from | None; formulas "may not appear on the sheet" | None | Low in the window, high in the head |
| **DAE + Midi-QOL** | Same table, widened | A list of valid fields, dropdowns for restricted values, the mode set for you; macros for the rest | Deprecated keys warn in the console | Reproduce with fewer modules | High: hundreds of flags; its own readme opens "you probably don't need DAE" |
| **Build-a-Bonus** (dnd5e module) | A bonus with its own small sheet | Pick the bonus type, then narrow it "using the available filters" | Not documented | Optional bonuses appear in the roll dialog | Low: only the chosen filters are on the sheet |
| **Draw Steel** | Core table, plus system fields | Typed keys from wiki tables; Duration is three named choices (End of Turn, Save Ends, End of Encounter); an "Ability Modifiers" effect type filtered by keywords | None documented | Play mode against Edit mode shows computed against source values | Low: a small fixed vocabulary |
| **Daggerheart** (Foundryborne) | Tabs on a Feature: Description, Settings, Actions, Effects | Seven typed Actions (Attack, Healing, Damage...); a Triggers tab that holds script code for the odd cases | Not documented | Not documented | Low for the usual case; the odd case is a macro |

## Pathfinder 2e in detail [read: source]

Files: `static/templates/items/rules-panel.hbs`, `rules/partials/outer.hbs`, `rules/default.hbs`, `rules/flat-modifier.hbs`, `rules/aura.hbs`, `rules/grant-item.hbs`; `src/module/item/base/sheet/sheet.ts`, `codemirror.ts`, `rule-element-form/base.ts`; `src/module/rules/rule-element/base.ts`; `src/module/apps/roll-inspector/app.svelte`.

**The Rules tab.** From the top:

1. A block the template itself names `nerd-details`: the item's UUID and source id (read-only, each with a copy button), the slug (a stable id that survives a rename, with a regenerate button), and a **"View Roll Options"** button that opens a locked tooltip listing every fact this item states about itself.
2. The rules, one block each (`outer.hbs`): a drag handle, the type's name, a priority number (its placeholder shows the default), an edit button and a delete button (delete asks first). A type the system doesn't know gets the label "Unrecognized" in its own style.
3. At the bottom, a dropdown of every rule type and a "New" button. A new rule starts as `{ "key": "FlatModifier" }`: empty.

**Three levels of editor for one rule.**

- **A hand-written form** for 9 types (`rule-element-form/index.ts`: ActorTraits, Aura, DamageAlteration, FastHealing, FlatModifier, GrantItem, Note, TokenImage, TokenLight).
- **A form generated from the schema** for 7 types that ask for it (`static autogenForms = true`: BaseSpeed, DexterityModifierCap, MultipleAttackPenalty, TokenMark, TokenName, DamageAlteration, RollNote). One loop draws every field of the type with its label.
- **A raw JSON text box** (`default.hbs`: `<textarea>{{json rule}}</textarea>`) for the rest: about 26 of about 40 types (the registry and the 40 names in the language file). The edit button swaps the whole tab for one rule's JSON in a code editor with "Close" and "Apply".

**Why it reads clean: defaults are pruned.** `base.ts` `#pruneInitialValues` walks the rule on every save and deletes each field whose value equals the schema's default. A +1 bonus is five short lines; nothing says "and it is not this, and not that". This is the property Lucas named ("easy to read"), and it is a rule about storage and display, not about JSON.

**Fields appear when they apply.** The FlatModifier form draws the damage type, category and critical row only `{{#if isDamage}}`; the ability dropdown only when the bonus's type is "ability". The Aura form, the biggest one (216 lines of template), splits one rule into three small tabs: Basics, Effects, Appearance.

**The predicate (the "when") is typed JSON even inside the forms**: one text input, placeholder `[ ]`. A syntax mistake raises a red notice ("Syntax error in rule element definition: {message}") and the save is refused, so bad data never lands. The facts it tests ("roll options", such as `item:trait:fire`) are typed from memory or copied from "View Roll Options" or the Roll Inspector.

**The JSON editor helps little.** `codemirror.ts`: JSON syntax marks, and completion for the top-level field names of the rule's type and for the type names. Its own comment: "todo: make recursive". No completion for selectors, roll options or slugs, the three things a writer gets wrong.

**Validation is beside the rule.** `outer.hbs` ends with a `validation-failures` list: each line is "field: message". A rule that fails (wrong actor type, a formula that doesn't resolve) is marked `ignored`, does nothing, and a warning with the item's name and UUID goes to the console (`failValidation`). The wiki's promise: "if you have an error or make a mistake nothing should break".

**Debugging.**

- **Roll Inspector** ("Inspect Roll", right-click a roll in chat): the roll's type and domains (which selectors would reach it), every roll option with a search box, and every modifier and die considered, **the disabled ones kept and greyed**, each with a hover that lists its own roll options. It answers "did my rule reach this roll, and if it did, why was it off?"
- **Effects panel** (top right): the effects on the selected token, with "Expired" on a dead one.
- **Who sees the tab:** a world setting, `minimumRulesUI`, default Assistant GM. Players don't see rules unless the GM opens it.

**What its own documentation admits [read: the wiki's quickstart].** Rules "look a little odd at first glance"; object parameters "can look intimidating"; "not all rules have forms yet"; parameters are camel case but their values "may need to be kebab case"; "an incorrect selector means the rule does nothing"; test on a spare actor; use an outside JSON checker for big rules. Its long list of per-type gotchas (GrantItem "does not work at all on physical items", a RollTwice effect that expires after one roll unless told not to) is knowledge the editor never shows.

**What the community built [read: package page].** "PF2e Rule Element Generator", a form-based way to "generate and edit rule elements": someone wanted forms enough to write a module. It was last updated over four years ago (Foundry 10): a second editor beside a moving schema died.

**Opinions [summary only].** An EN World thread: "there definitely is a bit of a learning curve"; a tutorial maker called the topic big enough that his introduction ran "way too long". No complaint thread was read; treat this as a lead.

## The others

**Foundry core V14 [read: the knowledge base article, release notes 14.353].** The Active Effect window has Details, Duration, Changes. A change is four cells: Attribute Key, Type (Add, Subtract, Multiply, Override, Upgrade, Downgrade, Custom), Value, Priority. The article describes no picker for the key: it says to copy from a similar effect, read the system's documentation, or run a console snippet that lists the actor's fields.

V14 moved changes to `system.changes`, added durations that end on an event (start or end of a turn, round or combat) with a registry of temporary effects, and let a value reference actor data. **Lesson:** four cells are tidy and say nothing. The reader must already know what `system.bonuses.mwak.attack` is. 2d12's sentence per rule is the cure for exactly this.

**dnd5e [read: the system's wiki guide].** The editor is core's; the help is a wiki of key tables by topic with a "Roll Data?" column. Two warnings a form could have enforced and doesn't: formulas "may not appear on the sheet" though they apply on the roll; never change current or temporary hit points with an effect.

**DAE and Midi-QOL [read: DAE's readme; opinions summary only].** DAE widens the window: "a list of valid fields, a drop down list of options, drop down lists for restricted field values", and for some keys "the editor will set the mode when the change is saved". Midi-QOL adds special durations (1Attack, 1Hit, isDamaged, 1Save) and a large family of `flags.midi-qol.*` keys; anything else is a macro run on apply and removal. The readme begins "First off you probably don't need DAE" and has no debugging section.

Leads, unread: a user comment that Midi has "LOTS of configuration options which can be daunting"; a module author who ships a settings file because "configuring midi-QOL tends to be a challenge for new players". **Lesson:** a flat list of hundreds of keys is a second kind of clutter: nothing is on screen, everything is in the manual.

**Build-a-Bonus [read: package page; its repository not reached].** The closest to what Lucas asks for. A bonus is its own small document with tabs (Description, Bonuses, Configuration and Filters, Advanced). The flow: "Choose the type of bonus", fill its value, then "start narrowing down when and how the bonus should apply, using the available filters".

**[memory]** its builder lists the available filters on one side and the bonus's current filters on the other; a filter enters the sheet only when picked. A bonus marked optional appears in the roll dialog as a tick box, so the player sees it at the moment it matters.

**Draw Steel [read: the system's wiki].** Core's table, with the game's own words where they are few: Duration is End of Turn, Save Ends (with its formula) or End of Encounter; an effect can be linked to a condition; an "Ability Modifiers" effect type applies to every ability that has all the chosen keywords, with a short fixed list of keys. Sheets have Play and Edit modes: Edit shows the source numbers, Play the computed ones. **Lesson:** where the game has three answers, the form has three buttons, not a general field.

**Daggerheart [read: two wiki pages].** Typed Actions for the common case; for the rest a Triggers tab holding script code with a type from a fixed list (Duality Roll, Fear Roll, After Damage Reduction). The wiki says it "requires a fair bit of user knowledge", like writing a macro. **Lesson:** the escape hatch is a script. 2d12's protocol already refuses that (data only).

**Effect Macro, Visual Active Effects [read: package pages, thin].** Effect Macro: a script per moment of an effect's life (created, deleted, turn start...). **[memory]** its tab shows the moments that have a script, and a dropdown adds another: the same "only what is set, plus an Add" shape. Visual Active Effects: a panel at the top right with the selected token's temporary effects; double-click turns one off, right-click deletes it, Ctrl + double-click opens its window.

## Rule builders outside games

- **Home Assistant [read: the editor and troubleshooting pages].** An automation is three lists: triggers, conditions, actions ("Then do"). Each row is one collapsed line; opening it shows its options. Each row has its own menu: Rename, Duplicate, Disable, "Edit in YAML", Delete, Add note. So the code view exists **per row**, for the one piece the form can't say, and the rest stays a form.
  Debugging is a **trace**: each past run is kept with how it ended ("Stopped because a condition failed"), and selecting a step shows "Step details": which check did not pass. "Most problems show up in the trace … so open the trace first." A single condition or action can be tested from the editor.
- **Zapier filters [read].** A condition is one row of three controls: field, rule, value. "+ And" adds a row; "Add Or rule group" adds a group. The test says in green that the Zap "would have continued", or in yellow that it would not.
- **Notion filters [read: help page; the chips from memory].** A simple filter is a property and a value. "Add advanced filter" opens groups with And / Or, nested at most three deep; a simple filter is promoted with "Add to advanced filter". **[memory]** the active filters sit as chips above the table; unused properties are nowhere on screen.
- **Gmail filters [read: help page, thin; the list from memory].** Two steps: the criteria, then "choose what the filter should do". **[memory]** the list of filters shows each one as two lines of words, "Matches: …" and "Do this: …", and only the criteria that were filled in.
- **General pattern pages [summary].** A rule builder's best feature is adding and removing rows, with the Add button under the rows (ui-patterns.com). Appian's caution: don't hide the steps of an ordered flow; show the unavailable step disabled. It applies to "a rule needs a Who before its What", not to optional parts.

All four show the same three habits: **a rule reads as a sentence when closed; only the set parts are on screen; one "+ Add" control holds everything else.**

## The ideas worth borrowing

1. **Show only what is set (pf2e's pruning; Build-a-Bonus; Notion).** In 2d12's panes each optional part is drawn with a switch even when off (`fxsheet.mjs` `part()`, 13 of them; the Rolls pane alone lists Boons and Banes, Empowered, Extra damage, Ignores, Shows a note). Draw a part only when it is on; put the others in one "+ Add: Extra damage · Ignores · a note…" row at the bottom. The off switches are the scrolling Lucas describes.
2. **Store only what is set: 2d12 already does (v0.0.738, `fxrules.mjs sparseRule`; the packs and the editor's save write rules sparse; `normRule` fills the defaults only in memory, for the readers). Correction by Claude: this note first said `normRule` writes every default into the rule, which was true before v0.0.738.** What is left is the editor: it still draws every part of a kind, on or off. A JSON view per rule would now be short (3 to 5 lines).
3. **A closed rule is its sentence; open one at a time (Home Assistant's rows).** 2d12's list already has the sentence and the gate's words. The redesign can lean on it harder: the list is the reading view, and the pane below edits only the selected rule's set parts.
4. **Fields appear when they apply (pf2e's `{{#if isDamage}}`).** 2d12 does this in places (the Origin row; "Max active" once a group is named). Make it the rule everywhere: no control on screen that cannot matter with the current choices.
5. **Split the one big pane, don't scroll it (pf2e's Aura form).** A rule with many parts gets two or three small tabs or headed blocks with a count each ("Which Rolls", "What it adds · 2", "When · 1").
6. **A "when" row is three controls (Zapier; 2d12's own Who · has · Condition rows).** Keep it; where terms nest (`any`, `not`), stop at two levels as Notion stops at three, and show deeper content-written shapes as words, as today.
7. **The code view per rule, not per Effect (Home Assistant's "Edit in YAML"; pf2e's edit button).** A small "{ }" on the selected rule that shows that rule's pruned data, read-only at first. It is the troubleshooting view Lucas likes in pf2e, without making it the way to write.
8. **Errors under the rule, in words (pf2e's `validation-failures`).** A rule that cannot work (an Effect link that no longer resolves, a formula that fails, a part that this host never reads) gets a line under it in the list, not a console warning. EFFECTS-PROTOCOL already lists options with no reader ("`heal` and `guard` have no reader"): such an option should not be offered, or should say so.
9. **A live "is it working now?" view (pf2e's Roll Inspector; Home Assistant's trace).** 2d12 already has `gateWhyNot` (the first failing test as words) and "spent" in the list. Two steps further: on an applied Effect, each rule's line shows on or off with the reason; on a chat roll, an "Inspect" list of every rule considered, the off ones greyed with their reason. pf2e's inspector is its best feature; 2d12 can show sentences where pf2e shows slugs.
10. **Show the facts a gate can read (pf2e's "View Roll Options").** A small list on the actor or the applied Effect of the facts true now (`self:cond:prone`, `target:state:bloodied`, `esc 2`), so a "when" that never fires can be checked against what the engine sees.
11. **Three named choices where the game has three (Draw Steel's Duration).** Already 2d12's habit (Ends). Hold to it when adding options: a new general field is the last resort.
12. **Optional and situational rules surface at the roll (Build-a-Bonus's optional bonuses).** 2d12's Situational tab and roll dialog do this; the editor's sentence should say where the rule will appear ("asked in the roll dialog", "offered in Situational"), so the GM knows where to look when testing.

## The traps

- **JSON as the main editor.** pf2e's readability comes with a price its own wiki lists: camel case against kebab case, selectors that silently do nothing, an outside JSON checker, a gotcha list per rule type. Lucas's stated purpose is the least ambiguity possible; typed vocabulary is where ambiguity enters.
- **A form for some rules and raw data for the rest.** pf2e's "not all rules have forms yet" has been true for years. 2d12's ten kinds all have panes; keep it at all or none.
- **A second editor beside the first.** The Rule Element Generator went stale within a few versions. One editor, generated from the same definitions the engine reads (`RULE_KINDS`, `gateTerms`), cannot drift.
- **A flat list of every option (Midi-QOL's flags; a form drawn from the whole schema).** pf2e's generated forms draw every field of the type, set or not: the same clutter 2d12 has now. Generate from the schema if useful, but show only what is set.
- **Typed keys with no picker (core, dnd5e, Draw Steel).** Each needs a wiki of key tables. 2d12's pickers and drop zones are ahead here; don't trade them for text fields to save space.
- **Errors in the console.** Core and DAE fail silently or in F12. A GM troubleshooting at the table will not open it.
- **Hiding what is on.** Progressive disclosure fails when a closed `<details>` holds a live setting. 2d12's Stacking block already opens itself when it isn't default; every folded block needs that, or a summary of what is set on its closed line.
- **Scripts as the escape hatch (Daggerheart's Triggers, DAE's macros).** They end the "data only" guarantee and cannot be read by a GM who doesn't code. The protocol's Step 3 (extend the engine with Lucas) is the better hatch.

## Should 2d12 copy pf2e's way?

**No to the way of writing; yes to three things under it.**

**Take:**

- **Only what is set**, in the pane and in the stored data (ideas 1 and 2). This alone answers "you have to scroll and scroll to see which ones are active".
- **The per-rule code view as a reading aid** (idea 7), once the data is pruned.
- **The debugging trio:** errors under the rule, the facts list, the roll inspector (ideas 8 to 10).

**Keep, because pf2e lacks it:** the sentence per rule and the hover text built from the rules; pickers, chips and drop zones in place of typed selectors and slugs; "why this gate is closed" in words; a form for every kind.

**Don't take:** JSON or any typed mini-language as the way to write; predicates as typed arrays; a priority number on every rule; the split between rules with a form and rules without.

**One sentence for the mockup brief:** the "What it does" list stays as the reading view; selecting a rule opens a pane that shows its set parts as short blocks, one "+ Add" row for the parts that are off, a "{ }" view of that rule's data, and any error or "off because…" line under the rule in the list.

**Not checked (it needs Lucas's eye or Foundry):** how often a real 2d12 rule has more than three parts on at once (if often, idea 5 matters more than idea 1); (pruning defaults: already built in v0.0.738, every reader goes through `normRule`, test t495).

## Sources

**Read (source code, local clone, version 8.7.2):** [foundryvtt/pf2e](https://github.com/foundryvtt/pf2e): the files named in "Pathfinder 2e in detail".

**Read (pages, through a summarizing fetch):**

- [PF2e wiki: Quickstart guide for rule elements](https://github.com/foundryvtt/pf2e/wiki/Quickstart-guide-for-rule-elements)
- [PF2e Rule Element Generator (package page)](https://foundryvtt.com/packages/rule-element-generator)
- [Starfinder 2e changelog in the pf2e repository](https://raw.githubusercontent.com/foundryvtt/pf2e/refs/heads/v14-dev/CHANGELOG%20(SF2E).md) (the same code and rule elements)
- [Foundry knowledge base: Active Effects](https://foundryvtt.com/article/active-effects/) (labelled version 14.371)
- [Foundry release notes 14.353](https://foundryvtt.com/releases/14.353)
- [dnd5e wiki: Active Effect Guide](https://github.com/foundryvtt/dnd5e/wiki/Active-Effect-Guide)
- [DAE readme](https://raw.githubusercontent.com/tposney/dae/master/Readme.md)
- [Build-a-Bonus (package page)](https://foundryvtt.com/packages/babonus)
- [Draw Steel wiki: Active Effects](https://github.com/MetaMorphic-Digital/draw-steel/wiki/Active-Effects)
- [Daggerheart wiki: Actions & Features](https://github.com/Foundryborne/daggerheart/wiki/Actions-&-Features) and [Triggers](https://github.com/Foundryborne/daggerheart/wiki/Triggers)
- [Effect Macro](https://foundryvtt.com/packages/effectmacro) and [Visual Active Effects](https://foundryvtt.com/packages/visual-active-effects) (package pages, thin)
- [Home Assistant: the automation editor](https://www.home-assistant.io/docs/automation/editor/) and [troubleshooting](https://www.home-assistant.io/docs/automation/troubleshooting/)
- [Zapier: Add conditions to Zaps with filters](https://help.zapier.com/hc/en-us/articles/8496276332557-Add-conditions-to-Zaps-with-filters)
- [Notion: Views, filters and sorts](https://www.notion.com/help/views-filters-and-sorts)
- [Gmail: Create rules to filter your emails](https://support.google.com/mail/answer/6579)

**Summary only (leads, not opened):** [EN World: Getting started with PF2](https://www.enworld.org/threads/getting-started-with-pf2.698267/page-5); [ui-patterns.com: Rule Builder](https://ui-patterns.com/patterns/rule-builder); [Appian: Progressive Disclosure](https://docs.appian.com/suite/help/26.3/sail/ux-progressive-disclosure.html); [Midi-QOL on Foundry Hub](https://foundryvtt-hub.com/package/midi-qol); [stroud-dnd-helpers](https://github.com/matthewbstroud/stroud-dnd-helpers).

**Could not be read:** Reddit mirrors (`redlib.ssps.io` unresolved, `kddit.kalli.st` 403); Effect Macro's wiki (`git.gay`, 502); `krbz999/babonus` and `krbz999/visual-active-effects` on GitHub (404); Cyberpunk RED's wiki (404); SWADE's Attribute Keys wiki (empty page); GitHub's API (closed to this session). Lancer, SWADE, Shadowdark and Cyberpunk RED were not researched.
