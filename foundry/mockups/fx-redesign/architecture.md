# The Effect editor's redesign: how to build it in Foundry

Design only (2026-12-11, system `v0.0.744`). Nothing in `foundry/twod12/` was changed. Read with the three research files beside it: `research-inventory.md` (today's 83 rules), `research-future-effects.md` (the 63 shapes to come), `book/research/effect-editors.md` (pf2e and the others). The mockups come after this, from it.

---

## 1. The goal and the constraints

**The goal.** Keep "What it does" (a sentence per rule) as the main view, and make the options part of the editor show only what is set. A rule is drawn as its sentence. Opened, it shows only the **parts** that are on, plus one "+ Add" control for the rest. Ends, stacking and the Effect's own fields work the same way. Each part is declared once, in the kind registry (`fxrules.mjs KINDS`), and the sheet draws it with generic controls. So a new Effect option is one registry entry plus its reader. It never needs a new hand-written pane. The same layer shows what is wrong: a rule nothing reads, a broken formula, a lost link, and, on an applied Effect, which rules are off now and why.

**The constraints (all already in force):**

- **Data only, in `system.rules[]`** (CLAUDE.md, the Effects gate): no one-off flags, no parallel fields. The editor writes the same `rules` / `ends` / `lifecycle` / `zone` it writes today.
- **No card names in `module/`** (t164). A part may test a rule's fields (`r.dir === "by"`), never an item's name. Today `fxsheet.mjs dropInfo` already follows this (v0.0.686, "one word, no condition name in code").
- **`KINDS` is the single source** (v0.0.737). Defaults, options (readers / dead), sentence, label, and now the parts all live in one entry per kind. The editor, t493 and the hover text read only from there.
- **Sparse storage** (v0.0.738): an item stores only what differs from the defaults (`sparseRule`). "Show only what is set" uses the same rule: **a part is set when the sparse rule holds one of its fields.** Readers never read `system.rules` raw (t495).
- **The style** (STYLE-3; `STYLE-MAP.md`): a sheet is a printed stat block, with ruled lines of text and no boxes inside boxes. Lucas dislikes the "interface kit" look: no pill rows or spaced capital micro-labels. Use `--ui-*` tokens only and no `#hex` in CSS or `.hbs` (t337). Today the `.fr-*` rules sit in frozen `system.css` / `theme.css` (194 and 86 rules). The new editor's CSS goes to its sole owner, `styles/items-dialogs.css`, and the old block is removed from `system.css` (`build-theme.mjs` regenerated).
- **Tooltips** (t264): no new `data-tooltip` / `title`. Every reason ("off because…", "nothing reads this") is visible text on the line. A button that shows only an icon gets an `aria-label`.
- **No Foundry default dialogs**: a choice in a window is `pickwindow.mjs`, a choice on the map is `pickbar.mjs` (the origin picker already uses it). The "+ Add" menu is an in-sheet list, not a `DialogV2`.
- **One editor on every host.** That means the Effect item, the six passive hosts ("Passive Rules" in `item-sheet.hbs`), the Folk book sheet's Rules tab, the Action sheet's `.as-rules` and the applied-Effect editor (`fxapplied.mjs`, a temporary item synced by `fxsync.mjs appliedUpdate`).
- **Old worlds don't matter**: no migration. Stored data does not change shape in this redesign, so no world breaks from the editor itself.

---

## 2. The data-driven editor: parts

### 2.1 What a part is

A **part** is a named unit a rule can have or not have. It is what the user adds or removes. Each part has:

| Field | Meaning |
|---|---|
| `key` | unique within its kind (`bb`, `vs`, `time`) |
| `title` | the words in the "+ Add" menu and on the part's head line ("Boons and Banes") |
| `fields` | the option paths it owns (`"bb.*"`, `"vs"`). Every live option belongs to exactly one part (t493) |
| `head` | true for the rule's core (what the rule *is*: a value's stat, a moment's trigger → Do). Always shown, never removable |
| `applies(r, m)` | when it can matter (Empowered only for Rolls made *by* them; Defense rows only for `stat: "defense"`; `recast` only on a Zone). This is pf2e's `{{#if isDamage}}`. A part that doesn't apply isn't offered |
| `seed` | what "+ Add" writes (`{ "bb.on": true, "bb.boons": 1 }`). Default: `X.on = true` when the part has an `.on` field |
| `clear` | what "×" does. Default: every field back to its default, so `sparseRule` drops it |
| `isSet(r)` | default: the sparse rule holds one of `fields`. Override only where a default does something |
| `summary(r, m)` | short words on the part's head line. Today's `partSummary`, `endsSummaries` and `insideSummary` already give them |
| `controls` | a list of control specs (data, no HTML): `{ f, c, label, opts, min, max, showIf }` (`showIf`: `"set"`, or a test `(r, m) => …`; it was `when` until v0.0.745, renamed so `when` means only the fact list) |
| `parts` | at most one level of sub-parts (a Hazard's "Gives an Effect", an Extra damage row's "Then") |
| `hosts` | where the part is offered (default: all). `_ends` is Effect only; an Action offers only an `act` on its own roll and a `grant` of itself (t489) |

**A part with no controls is a flag.** It is set or not set, and its title is the whole setting. That is right for `limit`, which is twelve yes/no limits and one list ("Can't willingly move", "Ignores Difficult Terrain"), for Ends "When they leave their square", and for "Times its value". The pane shows the set ones as one line each with a ×. Today it draws twelve toggles, ten of them off.

Splitting today's panes into parts, by kind:

- `act`: head "Which Rolls" (direction, Actions filter), then Against whom (`vs`), How often (`uses`), Saves against (`from`; applies when the filter holds `__save`), Boons and Banes, Empowered, Extra damage, Ignores, Shows a note.
- `value`: head "What changes" (the stat), then per-stat head rows (Defense: amount, which, counts as; Resist: rw, amount, subtype), then Named, Against whom, Against Tags, Minimum, Times its value, Only its own Actions (`own`).
- `limit`: each limit a flag part, "Blocks Actions" a part with chips, "Moving closer / away" a part with its rule and origin.
- `sense`: Sight, Perceived as, Token light, and **Gives a sense** (`sense.grant`). Stone-Sense's sense gets a part with controls, which closes the backlog line "No editor control for `sense.grant`".
- `ap`, `moment`, `grant`, `modact`, `aura`, `core`: a head for their mode or trigger, and the rest as parts.
- `_gate`, `_ends`, `_lifecycle`, `_inside`, `_item`: the same shape, for "Only when…", "Ends", "If it's applied twice", the Zone and Aura rows, and the Effect's own fields.

The `pane: true` mark on each option (`OPTIONS_<kind>`) goes away. An option is in the editor if and only if a part lists it. `readers`, `match` and `dead` stay as they are. Ends, lifecycle, inside and the item fields get options entries too (`OPTIONS__ends`, …), so t493 covers them the way it covers the kinds today.

### 2.2 The registry shape, with four real examples

Each kind's entry in `KINDS` gains `parts`. The pseudo-kinds `_gate`, `_ends`, `_lifecycle`, `_inside` and `_item` gain a `root` (the path prefix their controls write: `gate.`, `ends.`, `lifecycle.`, the row's inside path, `@`). Option lists are named (`"subtypes"`, `"defenses"`, `"conditions"`, `"traits"`) and resolved at render time, because they read `TWOD12` or a compendium index.

**`act`, Boons and Banes** (21 of 83 rules use it):

```js
{ key: "bb", title: "Boons and Banes", fields: ["bb.*"], seed: { "bb.on": true, "bb.boons": 1 },
  summary: r => partSummary(r, "bb"),
  controls: [
    { f: "bb.boons", c: "step", label: "Boons", min: 0, max: 5 },
    { f: "bb.banes", c: "step", label: "Banes", min: 0, max: 5 },
    { f: ["bb.favored", "bb.doomed"], c: "toggles", label: "Always" },
    { f: "bb.name", c: "seg", label: "Named", opts: "bbNames", showIf: "set" },   // drawn only when set; else in this part's own "+"
    { f: "bb.byValue", c: "flag", label: "Times its value", showIf: (r, m) => m.valued }
  ] }
```

`showIf: "set"` applies the same rule inside a part. A rarely used control (Named, 5 uses; Favored, 1) is drawn only when it is set, and otherwise sits in the part's small "+ Named · Favored / Doomed" line. Vulnerable then shows one line: "Rolls made against them · 1 Boon · times its value". Today the same rule shows about 39 controls.

**`value`, Defense** (a head row that depends on the stat):

```js
{ key: "stat", head: true, title: "What changes", fields: ["stat"], controls: [{ f: "stat", c: "seg", opts: "valueStats" }] },
{ key: "defense", head: true, applies: r => r.stat === "defense", fields: ["which", "val", "mode"],
  controls: [{ f: "val", c: "amount", min: -4, max: 4 }, { f: "which", c: "select", opts: "defenses" },
             { f: "mode", c: "seg", label: "Counts as", opts: "valueModes" }] },
{ key: "named", title: "Named bonus", applies: r => ["defense", "speed"].includes(r.stat) && r.mode === "bonus", fields: ["name"],
  seed: { name: "field" }, controls: [{ f: "name", c: "seg", opts: "bbNames" }] },
{ key: "vs", title: "Only against whom", applies: r => r.stat === "defense", fields: ["vs"], seed: { vs: "origin" },
  controls: [{ f: "vs", c: "seg", opts: "valueVs", origin: ["origin"] }] },
{ key: "tags", title: "Only against creatures with Tags", applies: r => r.stat === "defense", fields: ["tags"],
  controls: [{ f: "tags", c: "chips", opts: "worldTags" }] },
{ key: "byValue", title: "Times its value", applies: (r, m) => ["defense", "speed", "attribute"].includes(r.stat), fields: ["byValue"],
  seed: { byValue: true } }   // a flag part
```

Raised Shield's `byValue` on a Defense now has a place (inventory, issue 1). Its options entry must name `defense.mjs` as a reader, and t493 catches that. Rooted Line reads "Steadiness · +2 · an increase". The seven stats share one head part, and the stat's own rows are parts with `applies`.

**The gate: Escalation and `when`.** The gate's parts join the rule's "+ Add" menu under one heading, "Only when…". The "When it works" fold with nine rows goes away (inventory 3.3, item 3):

```js
_gate: { root: "gate", parts: [
  { key: "minEsc", title: "At Escalation N or more", fields: ["minEsc"], seed: { minEsc: 2 },
    summary: g => `Escalation ${g.minEsc}+`, controls: [{ f: "minEsc", c: "step", min: 1, max: "escalationMax" }] },
  { key: "sees", title: "While they see its origin", fields: ["sees", "origin"], controls: [{ f: "origin", c: "origin" }] },
  { key: "selfState", title: "While they are Bloodied / Strained", fields: ["selfState"], seed: { selfState: "bloodied" },
    controls: [{ f: "selfState", c: "seg", opts: "selfStates" }] },
  { key: "when", title: "While a creature has / lacks a Condition", fields: ["when"], seed: { when: ["target:cond:prone"] },
    controls: [{ f: "when", c: "terms", facts: ["self:cond", "target:cond"] }] } ] }
```

A `modact basicLine` rule's Target state is its card line, not a test (v0.0.614). It becomes a head control of that mode ("Card line"), still stored in `gate.targetState`. The inventory's "a pointer to another part of the pane" (3.5) goes away.

**Ends, and a Zone's inside row:**

```js
_ends: { root: "ends", hosts: ["effect"], parts: [
  { key: "time", title: "After a time", fields: ["time.*"], summary: e => endsSummaries(e).time,
    controls: [{ f: "time.mode", c: "seg", opts: "timeModes" }, { f: "time.rounds", c: "step", min: 1, max: 99, showIf: e => e.time.mode === "rounds" }] },
  { key: "leave", title: "When they leave their square", fields: ["leave.on"] },                  // a flag
  { key: "recast", title: "When its origin places it again", fields: ["recast.on"], applies: (e, m) => m.zoneMode } ] },
_inside: { parts: [
  { key: "ht", title: "Hazard [HT]", fields: ["ht.*"], summary: (x, m) => insideSummary(x, "ht", m),
    controls: [{ f: "ht", c: "who" },                                          // Who · and its origin · Only (the row's `when`)
               { f: ["ht.entering", "ht.turn", "ht.movement"], c: "toggles", label: "Triggers" },
               { f: "ht.list", c: "list", row: "damageRow" }],
    parts: [{ key: "gives", title: "Gives an Effect", fields: ["ht.gives.*"], controls: [{ f: "ht.gives.fx", c: "drop", accept: "effect" }] }] } ] }
```

Burning Ground then shows two rows: Hazard (everyone and its origin; Entering, Turn; `2 + 1d6!` Fire) and Difficult Terrain (only from 3 AP). Carries, Heals and Guard sit in "+ Add". Today it shows about 58 controls.

### 2.3 The controls: generic, and the way out

`fxsheet.mjs` keeps one table, `CONTROLS[c] = (path, value, spec, m) => html`. Every control writes through `data-f` paths, so today's `wireFxTab` click and change handlers (`set`, `tog`, `step`, `tier`, `untrait`, `push`, `splice`, `clr`, drops, `data-fr-in`) keep working.

| Control | Today's code it comes from | Used for |
|---|---|---|
| `step` | `step()` | counts (Boons, rounds, minEsc) |
| `amount` | `amount()` | a number with − / +, or a formula (the − / + leave a formula alone) |
| `formula` | `text()` + `formulaWords` | Guard, Rally, damage dice. Shows its reading in words and an error line under it (section 3) |
| `seg` | `seg()` | 2 to 6 named choices |
| `toggles` / `flag` | `tog()` | yes/no. A flag part has no control at all |
| `select` | `sel()` | long lists (subtype, Defense, light animation) |
| `chips` | `chipRow()` | a set of keys (Attributes, Tags, Basic Actions, exceptions) |
| `traits` | `filterBox()` | the Action filter: has all / one of / but not, and Saves against |
| `drop` | `dropped()` | an Effect or Action link, shown as its name and its own sentences, indented (section 3) |
| `cond` | new | a Condition from the compendium index (replaces `COMMON_CONDS`, inventory issue 16) |
| `terms` | `whenRows()` / `insideWhenRows()` | `when` rows (Who · has / lacks · fact). Shapes it can't edit show as their words (`FACT_WORDS`), as today |
| `origin` | `originChip()` | "Origin: Ogre Chieftain ⌖ Change" (applied only), through `pickbar.mjs` |
| `who` | `insideHtml whoAt` | an inside row's Who · and its origin · Only |
| `list` | the `dmg.list`, `ht.list`, `carries` loops | repeated rows of sub-controls, "+ Another", remove |
| `tiers`, `color`, `text`, `textarea` | as today | |

**The way out (hand-written controls).** `{ c: "custom", render: "zoneArea", writes: ["zone.shape", "zone.size", "zone.src"] }` calls `CUSTOM.zoneArea(...)` in `fxsheet.mjs`. It is for what no generic control says well: the Zone area preview with its "from the Action" sizes, the Aura and light previews, and the moment Do list, whose options come from `KINDS.moment.pairs`. A custom control must declare `writes`, so t493 still knows every path it touches. Before, t493 scanned the panes' source with regular expressions. Now it reads the declared `f` / `writes`, which is exact.

**Adding an Effect option from now on** (Lucas's rule: each one is told to him and built one at a time) touches five places, in the protocol's order:

1. its default in `KINDS[k].defaults`
2. its options entry (`readers`)
3. its place in a part (an existing part's controls, or a new part)
4. its words in the sentence / summary
5. its reader

t493 fails if any of these is missing. Example, the future "charges" (A4: works N times, then ends): `uses: "charges"` and `charges: 2` → one part, "Uses before it ends", with a step control. No HTML is written.

---

## 3. The reading and troubleshooting layer

### 3.1 "What it does": the list, always visible

One line per rule, built from what exists:

- **The sentence**: `sentenceHtml(sentence(r, ctx))`. It already holds the gate (`gateClause`) and the scope, so the line is the whole rule. Today the list shows the short `ruleLabel`, and Prone's two rules both read "1 Field Bane". The sentence tells them apart.
- **Grouped** when there are more than three rules, by a `group(r)` added to each kind: Its own Rolls · Rolls against it · Its numbers · At a moment · What it can't do · What it gives · Engine. Prone's by / against split becomes visible (research-future, 3: "where a sentence-first view breaks down", 6).
- **A shared gate written once.** When several rules have the same gate, the group heading says it ("While they see its origin:") and each line drops the clause. `hoverCardText` already merges `sees` this way (Daunted).
- **Ends and stacking are lines in the same list**, under the rules: "Ends: EoT · when they leave their square" (`endsSentence`); "If applied twice: one per damage subtype" (`lifecycleSummary`, only when not the default). Take Aim's "ends when you move" sits next to its rules.
- **Grants open inline.** A `grant` or `moment grantEffect` line shows the linked Effect's own sentences, indented and read-only (`dropInfo` adds `line`, from its `autoHover`). Grabbed shows what Immobilized does without opening it.
- **The hover text** stays on top (`hoverCardText` / `zoneSentence`), as today. A hand-written `hover` that differs from the built text shows a badge, "Your own text; the rules say:", with the built text under it. Inventory issue 21: 13 Effects can drift, and today the drift can't be seen.

### 3.2 Badges per line (computed, pure)

A new pure function, `fxrules.mjs ruleIssues(rule, { host, valued, items, zoneMode })`, returns `[{ level: "off" | "warn", words }]`. The list draws its results as one short line under the rule, never as a tooltip. Each result comes from code that exists:

| Badge | How it is found |
|---|---|
| "Does nothing yet: add a part" | `isEmptyRule(r)` (Staggered's "(empty)" label becomes its sentence) |
| "Kept, not read: `maxDelta`" | a field in `sparseRule(r)` whose option is `dead` (Dazed, inventory 5) |
| "Not read here: Spend applies only to Regain at EoT" | a set part whose `applies(r, m)` is false (Quickened's `endAfterSpend`, inventory 4) |
| "Does nothing: this trigger doesn't run Heal" | `!KINDS.moment.pairs[r.trigger].includes(r.do)`. t493 already checks the pane marks this |
| "Unknown kind `x`: does nothing" | the raw rule's kind not in `RULE_KINDS` (today only a console warning) |
| "The formula doesn't read: …" | every `formula` / `amount` control's value, through a new pure `formula.mjs formulaError(text)` (parse only, `REFERENCES` names) |
| "The linked Effect is gone" | a `drop` field with a uuid that `m.items` couldn't resolve |
| "An Action's rule must be about its own roll" | the t489 rule, on the Action host |
| "Gives a value, but it has no value" | `byValue` set while the Effect isn't `valued` |

The same function runs over every shipped item in a test (section 5). Shipped content then carries no badge, except an allowlist with a reason for each entry.

### 3.3 The JSON view, one rule at a time

A "{ }" button on the opened rule shows `JSON.stringify(sparseRule(r))` without the `id`: 2 to 10 short lines (median 3 fields). Ends and lifecycle get the same view (`sparseEnds`, `sparseLifecycle`). **Read-only, with a Copy button** (decision 2). It answers "what is really stored?" without a separate tab. An editable view would let any key in, and `normRule` silently drops what it doesn't know, which is the ambiguity Lucas wants gone.

### 3.4 "On this creature now"

This shows on the applied-Effect editor, and on an owned Feature, armor or other passive host whose `item.parent` is an actor. A strip above the list:

- **State**: value, time left, uses spent (`flags.twod12.spent`), armed (`ends.action.armed`), Guard left. Its origin, and its context: Action, Tier, AP (`contextOf(fx)`). Most of this is in `fxapplied.mjs _prepareContext` / `_fxExtra` today, spread over the header.
- **Each rule's line gets on / off and why**: `rulesOfKind(actor, kind, { withInactive: true })` filtered to `entry.effect === fx`. That gives `{ inactive, why }`, already worded by `gateWhyNot`: "your Escalation is 1 (it works at 2 or more)". Two gaps to close:
  1. A spent `uses: next` rule is dropped silently, so read `spent` and say "spent".
  2. A test on the *target* can't be known outside a roll. `gateTerms` adds `on: "self" | "target" | "context"` to each term, and a failing target term reads "depends on the target: read at the roll".
- **The host is off**: a new `passives.mjs hostWhyNot(actor, item)` says why ("not worn", "not wielded", "none carried", "the Effect is disabled"), next to the `effectOff` test it mirrors.
- **Facts it can test now** (a fold): `factsOf(actor, { context: contextOf(fx) })`, the `has` set and `esc`, each in words (`termWords(fact, "sum")`). This is pf2e's "View Roll Options": a `when` that never fires can be checked against what the engine sees.
- **Zones: "View as: 2 AP · 3 AP"** filters the inside lines through `insideFor(inside, { ap })`. Burning Ground's "only from the 3 AP Version" row can then be seen both ways (research-future, hardest case 4).

The roll dialog's "Doesn't apply: …" (`modifierList withDropped`) is already the roll-side inspector and stays as it is.

---

## 4. The sheet's structure

| Option | For | Against |
|---|---|---|
| **A. Master-detail** (today: list left, pane right) | one rule at a time, a stable layout | the item sheet is narrow, the short label hides the rule, a click per rule (Prone: 7), Ends sit in another section |
| **B. Sub-tabs** "What it does / How long / Setup" | short tabs | splits the rules from their Ends, the exact join Lucas needs to troubleshoot. Three places to look for "what is on" |
| **C. All rules open, stacked** | everything at once | Prone open is long again. It is the scroll, smaller |
| **D. One reading list, one rule opened in place** (recommended) | the list is the summary. Opening a rule shows only its set parts. Ends and stacking are lines in the same list | needs care on re-render (keep the opened rule and the scroll) |

**Recommended: D**, one column, top to bottom:

1. **The hover text**, with the own-text badge.
2. **Setup** (Effect host only): one line of facts that change what the rules mean: "On a creature · a Condition · has a value (at most 3) · placed on the target · origin: whoever applies it". Click to change. Each fact is a `_item` part, so an unset one doesn't show. "Has a value" is offered on every Effect, not only Conditions (inventory issue 9).
3. **What it does**: the rules as sentences, grouped, with badges. Clicking a line opens it in place: its head controls, its set parts (each a ruled block: title, summary, ×), and at the bottom "+ Add" listing the parts that apply, with "Only when…" (the gate) as the last group. The JSON button sits on the opened rule's head. "+ Add a rule" ends the list. A drop anywhere on the list still makes a `grant`, as today.
4. **Ends** and **If applied twice**, as lines with the same open-in-place behaviour. A new Effect shows "Ends: until removed · + Add an ending".
5. **Tools** (a fold): Automation rank and "Players do", the Facts list (applied only), and the Effect's JSON.

**The hosts:**

- **Effect**: all five blocks.
- **Zone** (`where: map`): the rules block becomes the area line and the inside rows (each a `_inside` part as a list line); Ends has the Zone's own parts.
- **Passive hosts** (Feature, Talent, weapon, armor, gear, Folk): blocks 1 and 3 only, with "Works while worn" (today's `HOST_HINTS`) in the heading. With an actor parent, the "now" strip too.
- **Action sheet** (`actionsheet.mjs .as-rules`): block 3 only. The "+ Add" offers what t489 allows, through `hosts`.
- **Applied-Effect editor**: the "now" strip, then all blocks. Each change goes through `fxsync.mjs`, as today.

---

## 5. Save path, storage, words, the old panes, tests

**Save path: unchanged in shape.** `wireFxTab` keeps `work()` (a normalized copy), `change(path, fn)`, `saveUpdate` (rules sparse, `autoHover` from `hoverCardText`) and the drop handler. Two actions are new:

- `data-fr="addPart" data-scope data-part`: applies the part's `seed` to the selected rule, Ends or lifecycle, then opens it.
- `data-fr="rmPart"`: applies `clear`.

The special cases in `change()` move into the model:

- `sees` / `minEsc` / `origin` copied between the rule and its gate: the editor writes only `gate.*`. `normRule` keeps the copy for the readers.
- `dir: against` switching off Ignores: generic. **After any change, a set part that no longer applies is cleared** (decision 4), so unread data is never stored by the editor. Data from content that is already unread shows its badge instead.

**Sparse storage**: rules are already sparse. Ends and lifecycle stay whole on save, because Foundry merges object updates and a key left out would stay. The editor doesn't need them sparse, because `isSet` compares with the defaults. Storing them sparse later would need V14's forced-replacement update (the `==` key prefix of `foundry.data.operators`; check it in V14 first). It is not part of this plan.

**`normRule` and the hover text**: unchanged. `normRule` fills the defaults the parts compare against. The sentence, `hoverCardText` and `partSummary` stay the words, so the list, the hover and the chat can't disagree.

**The old panes: deleted.** `PANES`, `actPane` … `auraPane`, `part()`, `gateHtml`, `endsHtml`, `zoneEndsHtml`, `insideHtml`, `HOST_HINTS`' place, `COMMON_CONDS`, and the `.fr-*` block in `system.css` / `theme.css`. Each one goes in the version that replaces it (section 6). No kind keeps two editors after its stage.

**Tests:**

- **t493, extended**:
  - every live option is in exactly one part, and no dead option is in a part
  - every control's `f` / `writes` is a declared, live option of its scope
  - every part has controls, a `custom` with `writes`, or is a flag
  - every part's `applies` / `seed` / `clear` round-trips: add, then `clear`, gives `sparseRule` = `{ kind }`
  - `_ends`, `_lifecycle`, `_inside` and `_item` are covered like the kinds
  - the moment pairs check stays
- **A new render test, one per kind** (`tNNN`, numbers checked for gaps first): for each part, render a rule holding only that part. Its block shows, no other optional block shows, the "+ Add" lists exactly the parts that apply, and the head controls show.
- **A new content test**: every shipped item with rules (the 56 hosts) renders. The number of blocks shown equals the number of set parts. `ruleIssues` is empty except an allowlist with reasons (Raised Shield, Quickened and Dazed until fixed).
- **The 14 tests that read `fxTabHtml` / `PANES` today** (t78, t84, t224 to t226, t241, t352, t355, t359, t375, t398, t408, t493, t497): rewritten to the new markup and none deleted, as in the cleanup pack (v0.0.735).
- t264 (no new hover text), t337 (no hex, the CSS owner), t164, t489, t495 stay green.

---

## 6. The build, in versions

Each stage is one version with its bump, changelog, `to-test.md` entries (each Do names the Effect, PC or NPC: Prone, Burning Ground, Kaela…) and a release.

| Version | What | Shippable because | Only Foundry shows |
|---|---|---|---|
| **v0.0.745: the parts in the registry** | `parts` in all 10 `KINDS` and the 5 pseudo-kinds. `OPTIONS__ends/_lifecycle/_inside/_item`. `pane: true` removed (derived). `ruleIssues`, `formulaError`, `gateTerms` `on`. t493 extended and the issues test. Fixes the issues it finds in content (Raised Shield's reader entry) | no change on screen | nothing |
| **v0.0.746: the frame and the simple kinds** | the reading list (sentences, groups, badges, Ends and stacking lines, the Setup line), open in place, "+ Add", the `CONTROLS` table. `value`, `ap`, `limit`, `sense` (with `sense.grant`), `core` and the gate become generic. The other kinds' old pane bodies show inside the opened line until v0.0.747. CSS starts in `items-dialogs.css` | every rule still opens and saves | width on the item sheet, focus and scroll after a save re-render, dark and light |
| **v0.0.747: the big kinds** | `act`, `grant`, `moment`, `modact` generic (`traits`, `drop`, `list`, `tiers`, `cond`); the inline sentences of granted Effects. `PANES`, `part()` and `gateHtml` deleted | all kinds on one editor | drops into an opened line, the trait filter selects |
| **v0.0.748: Ends, Zones, Auras** | `_ends`, `_lifecycle`, `_inside` generic; the Zone area custom control; "View as" AP; `endsHtml` / `zoneHtml` / `insideHtml` deleted; the `.fr-*` block removed from `system.css` (`build-theme.mjs`) | the last old panes gone | placing a Zone from the sheet, the Aura preview |
| **v0.0.749: troubleshooting** | the per-rule JSON view, the "now" strip on applied Effects and owned passives (`rulesOfKind withInactive`, `hostWhyNot`, the Facts list), the Action sheet's embed checked | read-only additions | the "now" strip on a live creature in combat (Escalation, Bloodied, sight of the origin) |

**Risks:**

1. **Re-render on every save.** `item.update` redraws the sheet, so a text field loses focus and the list could jump. Keep the opened rule, the opened block and the scroll in `sheet._fr`, and restore them in `_onRender`. Save formulas on `change`, not on each key, as today.
2. **Churn in 14 tests.** Rewrite them in the stage that changes their markup, never `--update` blindly.
3. **The applied-Effect editor** writes through a temporary item and `fxsync.mjs appliedUpdate`. Adding or removing a part must reach riders (a removed grant deletes its linked child). This path is unchanged, but needs a Foundry test.
4. **A generic control too weak** for a future option. The `custom` way out holds that case without a new pane. Watch that it isn't used to rebuild panes.
5. **`fxrules.mjs` size** (1541 lines, about +350). If it gets in the way, the `KINDS` entries move to `fxkinds.mjs`, re-exported by `fxrules.mjs`. The DAG and the single source stay.

---

## 7. Decisions for Lucas

1. **The layout.** One reading list, with one rule opened in place and Ends and stacking as lines in the same list (D) / today's master-detail (A) / sub-tabs (B). **Recommended: D.** It is the only one where everything that is on can be seen without a click or a scroll on a typical Effect (3 to 5 facts; Prone: 7 lines).
2. **The JSON view.** Read-only with Copy / editable by the GM. **Recommended: read-only.** An editable box takes any key, and `normRule` drops the unknown ones silently.
3. **The gate's two free-text boxes** (`hasCond`, `lacksCond`; 0 uses). Replace them with the `when` rows and a Condition picker from the compendium, and stop showing a rule's own `sees` beside the gate's (inventory 3.4). **Recommended: yes.** No card changes what it does. The engine reads both forms today.
4. **A part that stops applying after a change** (switching Rolls "by" to "against" while Ignores is set). Clear it at once / keep it, marked "not read". **Recommended: clear it.** The editor never stores what nothing reads, and old content still shows its badge.
5. **The Effect's own fields** (where, Condition, value and its cap, placed on, origin from the user). A Setup line at the top, unset ones in its "+" / today's Advanced fold at the bottom. Also: "Has a value" on every Effect, not only on Conditions. **Recommended: the Setup line, and yes.**
6. **Hand-written hover text** (13 Effects). Keep it, showing a "differs from the rules" badge and the built text under it / retire it and fix the sentences instead. **Recommended: keep it with the badge for now.** Each drift it shows is then a card or sentence fix, one at a time.

## Assumptions I made

- The parts are written as data inside `KINDS` (fxrules.mjs). Only the controls' HTML is in `fxsheet.mjs`. Alternative: the whole part spec in `fxsheet.mjs`, but then t493 and `ruleIssues` would depend on a UI file.
- Stage version numbers assume no other version lands first.
- "Used by" links (which items grant, raise or read an Effect: Fireblood, research-future hardest case 3) need a scan of the world and compendiums. They are left out of this plan, as a later step once the list exists.
