**BUILT in v0.0.772. The text below is the plan as it stood before it was built, so its "nothing built" is out of date.**

# P2: the category's drawbacks as built-in named rules, with an off-switch (plan only, nothing built)

> Renumbered at v0.0.777 (the merge of pack-loh-distance): t523 here is now t527, t524 is t528, t525 is t529; t526 kept.

Written 2026-12-14 on `pack-armor-passives`, at v0.0.771 (P1 built, commit 3ffe3f37). Lucas decided P2: "drawbacks are built-in named rules from the category, and a rule can be off 'when ...' (Lancer's, future Talents)", and E9: "the Surge costs become data inside P2 (the one-off flag retired)". This file plans P2 alone; P3 to P5 and the 17 armors are out of scope. Paths are under `foundry/twod12/`. Everything here was read in the code, nothing was run: step 1 of the build is the test that freezes today's numbers.

## 0. The short answer

- **One table, one new source of rules.** `TWOD12.armorDrawbacks` (Bulky, Noisy, Stiff, each a slug with canonical `rules[]`) and `TWOD12.armorCategories` (which drawbacks and which unnamed rules a category gives) in `module/config.mjs`. `module/passives.mjs` turns the worn armor's category into passive sources, read like any item's `rules[]`. No field on the item, no name check: a homebrew armor gets its drawbacks from its Category select.
- **The off-switch is one new key on `limits`:** `ignoresDrawbacks: ["bulky"]`, with the rule's own `when`. `rulequery.mjs rulesOfType` drops a switched-off drawback's rules. Nothing that exists can do it: `rolls.ignores.conditions` (`module/effects.mjs:223-242`) drops a named source for a roll only, and Bulky is a Speed rule, not a roll.
- **Surge is two options on existing types:** `stats` stat `surgeStart`, and `changesAction` `what: "surgeCost"` with `oncePer: "turn"`. The flag `heavySpellTurn` and both category reads in code go.
- **Speed for one Action** is the only new reader: Charge asks "my Speed for this use", so a switch (or a Speed rule) that names an Action can answer.
- **Recommended:** ship alone as v0.0.772, with "no armor, Armor Defense −2" inside it as a fourth drawback (Q4).

## 1. Audit

### 1.1 Where each number is read today

| What | Where | Note |
|---|---|---|
| An armor's category | `module/data.mjs:588` (`category`: light / medium / heavy) | the item sheet's select: `templates/item-sheet.hbs:113`, labels "Light (Armor 12)" at `module/item-sheet.mjs:152` (stale since v0.0.721) |
| `bulky`, `noisy` fields | `module/data.mjs:590`; set in `tools/content.mjs:380`, `:384` | read only for a label (`module/inventory.mjs:81`) and printed by `tools/tests/t476.mjs:38` |
| Bulky and Noisy as rules | on Gothic Harness itself: `tools/content.mjs:384` (`stats` `speed` −1 `increase`; `rolls` 1 Bane `when: ["roll:skill:stealth"]`) | Brigandine (Medium) has no Noisy; Stiff and Heavy's Slash 2 exist nowhere |
| Worn items become rule sources | `module/passives.mjs:78` (worn armor with rules), `:27-54` (`itemSources`: one source an item, `id: passive-<item id>`) | any actor, an NPC too; `allEffects` (`:89`) feeds `rulequery.mjs activeEntries` (`:99-107`) |
| Speed | `module/data.mjs:79`, `:103` (PC), `:301` (NPC): `applySpeedMods` (`module/speedmods.mjs:39-76`), `rulesOfType(actor, "stats")`; the breakdown: `speedModParts` (`:15-33`) | derived in data prep, standing: no Action in hand. Two equal rules count once (`speedmods.mjs:21-23`, `:46-48`: the `seen` key) |
| Speed asked by an Action | Charge's "Speed 3": `module/config.mjs:690-691` (`requirementProblem`, called at `module/actions.mjs:645`); a `@Move` chip's distance: `module/move.mjs:396-402` (`moveDistance`: `evalExpr`, `module/refs.mjs:18-22`; `speed` is `moveSpeed`, `module/formula.mjs:7`); the number shown on the chip: `module/inline.mjs:449` | all read the standing `moveSpeed` |
| Stealth and Athletics Banes | a `rolls` rule, read by `module/effects.mjs:214-300` (`modifierList`); the skill is the trait `__skill:` (`module/actor-sheets.mjs:1222`, `module/rulequery.mjs:411`), fact `roll:skill` (`module/facts.mjs`, points R1, R2) | Hide and Sneak are Actions that roll Instinct (`module/basic-data.mjs:28`): no skill on their roll (Q2) |
| Resistance | `rulequery.mjs:205-208` (`resistRulesFor`), shown by `module/ccdamage.mjs:49-60` | composes: `stats` `resistance` `Sl` 2 |
| Armor Defense | `module/data.mjs:152-177` (`deriveDefenses`): class Base AD + the worn armor's `bonus`; rules add at the read: `module/defense.mjs:31-52` (`defenseBonus`; `increase` always adds) | no penalty with no armor; an NPC's is typed (`data.mjs:159-164`) |
| Surge at the start | `module/escalation.mjs:225-230`: reads the worn armor's `category` in code, −1 for medium or heavy, writes the Surge log's reason | PCs only (`hasSurge`, `escalation.mjs:13`) |
| Heavy's first spell | `module/actions.mjs:1246-1255`: reads `category === "heavy"` in code and the flag `flags.twod12.heavySpellTurn` | counts any turn of the combat, not only the caster's own (the book: "on each of your turns"; Q7) |
| A use's AP changed by a rule | `module/hooks.mjs:12-20` (`effectiveAp`: `changesAction` `apCost`, `useFacts` with `actionSlugOf`) | the pattern the Surge cost follows |
| Once a turn, kept generically | `module/automation.mjs:18` (`onceKey`), `:269` (`afterOnceBlocked`), `:286-292` (flag `afterOnce`, a key a rule) | `atMoment` only today; `changesAction` has no `oncePer` (`module/fxrules.mjs:1198`) |

### 1.2 How a rule is switched off today

| Mechanism | Where | Fits? |
|---|---|---|
| A rule's own `when` | `rulequery.mjs:123-146` (now terms), each reader's point | No: Bulky can't know every future card that lifts it |
| `rolls.ignores.conditions[]`: the roller's rules drop the sources of a named Condition for one roll | `fxrules.mjs:229-234`, `effects.mjs:223-228`, `:242` (`condNamesOf`, `:191`) | Half: right shape (name a source, with a `when`), but rolls only, the roller's side only, and keyed by Condition name |
| `rolls.ignores` Cover, Range, Engaged | `module/automation.mjs:86-125` | No: fixed core Banes |
| `limits` "ignores" flags (`ignoresDifficultTerrain`, `creaturesNotDifficultTerrain`) | `fxrules.mjs:314` (`LIMIT_FLAGS`), `:1229-1268` | The home: `limits` already holds "this doesn't apply to them" |
| `changesAction` `weaponProperty` `loses` | `fxrules.mjs:289` | No: weapons only (P5) |
| `effectOff` | `module/escalation.mjs:33-35` | Only `disabled` since v0.0.750 |

**So no "ignore a named rule" exists.** The closest is `rolls.ignores.conditions`; a Speed rule is read standing (`fxrules.mjs:1051`: point S), so it needs a switch every reader honors. That is the one true extension of P2.

## 2. The smallest change

### 2.1 The data (C1)

`module/config.mjs`, plain objects (config imports nothing; `passives.mjs` runs `normRule` over them as it does for an item):

```js
armorDrawbacks: {
  bulky: { label: "Bulky", rules: [{ id: "bulky", ruleType: "stats", stat: "speed", amount: -1, countsAs: "increase" }] },
  noisy: { label: "Noisy", rules: [{ id: "noisy", ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { banes: 1 }, when: ["roll:skill:stealth"] }] },
  stiff: { label: "Stiff", rules: [{ id: "stiff", ruleType: "rolls", whoseRolls: "theirs", boonsAndBanes: { banes: 1 }, when: ["roll:skill:athletics"] }] },
  "no-armor": { label: "No armor", rules: [{ id: "no-armor", ruleType: "stats", stat: "defense", defense: "armor", amount: -2, countsAs: "increase" }] }   // Q4
},
armorCategories: {
  none:   { label: "No armor", drawbacks: ["no-armor"], rules: [] },
  light:  { label: "Light armor", drawbacks: [], rules: [] },
  medium: { label: "Medium armor", drawbacks: ["noisy"], rules: [SURGE_START] },
  heavy:  { label: "Heavy armor", drawbacks: ["bulky", "noisy", "stiff"], rules: [SURGE_START, SURGE_SPELL, { id: "slash", ruleType: "stats", stat: "resistance", subtype: "Sl", amount: 2 }] }
}
// SURGE_START = { id: "surge-start", ruleType: "stats", stat: "surgeStart", amount: -1 }
// SURGE_SPELL = { id: "surge-spell", ruleType: "changesAction", what: "surgeCost", amount: 1, oncePer: "turn", when: ["action:trait:spell", "self:own-turn"] }
```

A drawback's stable name is its key (`bulky`): the slug a switch writes. The Surge rules and Slash 2 are unnamed rules of the category's own source ("Heavy armor"); Q3 asks whether the Surge costs get a name too.

### 2.2 The changes

| # | Change | File, function |
|---|---|---|
| C1 | The two tables above | `module/config.mjs` (beside `armors`, `:383`) |
| C2 | `categorySources(actor)`: a PC's worn armor gives one source a drawback (`id: passive-drawback-<slug>`, `name`: its label, `drawback: <slug>`, `srcUuid`: the armor's) and one for the category's rules (`id: passive-armor-<category>`, name "Heavy armor"); a PC with no worn armor gets `none`. Added in `passiveSources` after the worn armor's own rules. Cached by category (the sources are static) | `module/passives.mjs:64-85` |
| C3 | **Extension X1.** `limits` key `ignoresDrawbacks`: a list of `armorDrawbacks` keys | `module/fxrules.mjs` (2.3) |
| C4 | `rulesOfType` drops the rules of a source whose `drawback` a holding `ignoresDrawbacks` rule names. The switch's now terms are tested as any rule's; its roll and Action terms over `opts.event` (a `FactSet`); with event terms and no `opts.event`, the switch is closed (the drawback applies). `withInactive`: the dropped rule comes back with `why: "<source>: Noisy doesn't apply"` (the roll window's n/a chip). The switch list is read from `activeEntries` directly, never through `rulesOfType` (no loop) | `module/rulequery.mjs:123-146` |
| C5 | Speed for one Action: `speedFor(actor, event)` = `applySpeedMods(actor, base, { minus, event })`, passing `event` to `rulesOfType`. Callers: `requirementProblem` gets `opts.speed` from `actions.mjs:644` (config imports nothing); `moveDistance` and the chip's shown number pass `vars: { speed }` to `evalExpr` (a third argument), the event built from the chip's `cfg.action` and `cfg.actionOf` (P1's stamp, `module/inline.mjs:251`) | `module/speedmods.mjs`, `module/refs.mjs:18`, `module/move.mjs:396-402`, `module/inline.mjs:449`, `module/actions.mjs:644-645` |
| C6 | The roll's modifiers pass the roll's facts as the event (`fBy`), so a switch limited to a roll ("Noisy doesn't apply to your Hide") is read | `module/effects.mjs:236` |
| C7 | **Extension X2.** `stats` stat `surgeStart` (`amount`); the encounter start sums the holding rules and names them in the Surge log ("Encounter start (−1 Heavy armor)") | `fxrules.mjs`; `module/escalation.mjs:225-230` |
| C8 | **Extension X3.** `changesAction` `what: "surgeCost"` (`amount`, may be negative) with `oncePer: "turn"`. `effectiveSurge(actor, item, version)` beside `effectiveAp` returns the cost and the rules that changed it; the use pays it and stamps each once-a-turn rule in the `afterOnce` store (`onceKey(e, "s", index)`) | `fxrules.mjs`; `module/hooks.mjs`; `module/actions.mjs:1246-1255` |
| C9 | The editor: one line each (a drawback picker on `limits`; "Starting Surge" in the stat list; "Surge cost" in `changesAction` with its amount and the existing once-a-turn line) | `module/fxlines.mjs` `TYPE_LINES` (`:137-140`, `:109`), `module/fxsheet.mjs` `FIELDS` |
| C10 | What shows: the armor's sheet lists its category's rules read-only under the select (each rule's `sentence`); the inventory row's tags come from the table; the sheet's passive rows read a built-in source ("Bulky · from Gothic Harness") instead of `p.id.split("-")[1]`; the damage block names "Heavy armor" | `templates/item-sheet.hbs:111-115`, `module/item-sheet.mjs:152`, `module/inventory.mjs:81`, `module/actor-sheets.mjs:440-445`, `module/ccdamage.mjs:56-58` |
| C11 | Content: Gothic Harness loses its own Speed −1, Stealth Bane and Resistance Slash 1 (the category gives Bulky, Noisy and Slash 2); the descriptions lose their drawback words | `tools/content.mjs:380-384` |
| C12 | (Q6, optional) A `stats` `speed` rule may name an Action, read by C5: Lucas's "+2 Speed when action:charge" | `fxrules.mjs:1051` (point U1 when it has event terms), `speedmods.mjs` (as `defense.mjs:38`) |

### 2.3 The extensions and their protocol layers

All three are the gate's first choice (an option on an existing type). No fact family, no new rule type, no schema field, no flag on an item, no name check.

| Layer (Step 3) | X1 `limits.ignoresDrawbacks` | X2 `stats` `surgeStart` | X3 `changesAction` `surgeCost` |
|---|---|---|---|
| 1 `facts.mjs` | none | none | none |
| 2 `fxrules.mjs` | `NORMALIZE.limits` (the list, known keys only); `TYPES.limits.parts` with its point (below); sentence "Bulky doesn't apply to their Charge"; label; `isEmpty`; polarity buff; `ruleIssues`: an unknown key | the stat list (`:239`); point N (as `MOMENT_POINT.encounterStart`); sentence "Starting Surge is 1 lower (minimum 0)"; label; polarity | the `what` list (`:282`); `amount`; `oncePer` turn / encounter for this `what`; point U1 (`:1199`); sentence; label; `keys` |
| 3 `rulequery.mjs` | C4 (`rulesOfType`, `opts.event`) | none (`rulesOfType`) | none (`rulesOfType`, `useFacts`, `ruleHolds`) |
| 3 readers | `speedmods.mjs`, `effects.mjs`, C5's callers | `escalation.mjs` | `hooks.mjs`, `actions.mjs` |
| 4 editor | `fxlines.mjs`, `fxsheet.mjs` | same | same |
| 5 content | none shipped in P2 (the armors use it next) | the table | the table |
| 6 tests | t525 | t526 | t526 |

X1's point: S, or with event terms the named drawback's own point (U1 for a Speed rule, R1 for a roll); `rulePoints` (`fxrules.mjs:1338`) accepts a function for a part's point. X3's sentence: "The first [Spell] Action on each of their turns costs 1 more Surge".

C1 and C2 are not a model extension but a new place rules come from (host gating in `passives.mjs`); Lucas approved it as P2.

### 2.4 The two armors after P2

```js
armorDoc("Lancer's Harness", "heavy", "...", { rules: [
  { ruleType: "limits", ignoresDrawbacks: ["bulky"], when: ["action:name:charge"] }
] });
armorDoc("Reiver's Jack", "medium", "...", { rules: [
  { ruleType: "limits", ignoresDrawbacks: ["noisy"] },
  { ruleType: "rolls", whoseRolls: "againstThem", boonsAndBanes: { banes: 1 }, when: [{ or: ["action:name:seek", "action:name:point-out"] }] }
] });
```

A future Talent "Bulky doesn't apply to you" is the first line without its `when`. The Lancer's wearer's sheet still shows Speed with Bulky; the Charge chip and its Requirement show 1 more.

### 2.5 What gets deleted

- The flag `flags.twod12.heavySpellTurn` and the code around it (`module/actions.mjs:1247-1251`, the two reads at `:1254-1255`).
- The category read at the encounter start (`module/escalation.mjs:226-227`).
- `ArmorData.bulky`, `ArmorData.noisy` and the schema comment (`module/data.mjs:583`, `:590`); their defaults in `armorDoc` (`tools/content.mjs:380`); their read (`module/inventory.mjs:81`); their print (`tools/tests/t476.mjs:38`).
- Gothic Harness's three rules named in C11; "(−1 starting Surge)" and "(Bulky: −1 Speed; ...)" in the descriptions.
- The stale select labels "(Armor 12)", "(Armor 13)", "(Armor 14)" (`module/item-sheet.mjs:152`).
- A dead read: `module/ccdamage.mjs:47-48` reads `dmgMods` on worn armor and wielded weapons; no item has that field (`data.mjs:40` is the actor's). Verify with a grep of the tests, then remove.
- **Left to the armor pass's own step** (`foundry/armor-pass-plan.md` 1.2; they move the t518 freeze): the four Reactions, `ArmorData.actions`, `armorId`, the two moments, Armor Training and `armorUntrained`, the three generic shells, the "Armor 11 + category value" box (`module/actor-sheets.mjs:465-467`).

## 3. What could break

| Risk | Why | Guard |
|---|---|---|
| A drawback counted twice | Gothic Harness holds Bulky and Noisy as its own rules today | C11 in the same step as C2; t525 counts one Speed −1 and one Bane |
| Today's wearers change | Tobin (Brigandine) gains Noisy; Aveline and Durgan (Gothic Harness) gain Stiff and Slash 2 for Slash 1 | right by the book; the changelog says it |
| Two equal Speed rules count once | `speedmods.mjs:21-23`: Bulky and another "−1, increase" collapse into one (today's code, not P2's) | not changed here; logged in `foundry-backlog.md` for Lucas (it may hide a real stack) |
| A loop in the query | the switch is a rule, and reading rules asks for switches | C4 reads the switches from `activeEntries`; a drawback source may not hold `ignoresDrawbacks` (t525) |
| Cost in data prep | `rulesOfType` runs for every Speed | the switch pass runs only when a source has `drawback`; sources are cached |
| A switch with an Action term read standing | the sheet's Speed has no Action | closed by rule (C4); t525: the Lancer's sheet Speed keeps Bulky, its Charge doesn't |
| Something else caps a Charge | `move.mjs:836-850` stores the Charge's `max` from `moveDistance`; `:346` reads `moveSpeed` for paid movement | verify while building; t525 checks the stored `max` |
| A built-in source has no item | `actor-sheets.mjs:442` (`p.id.split("-")[1]`), `ccdamage.mjs:56`, `escblock.mjs:56`, `effects.mjs:339` (found through `allEffects`: works) | C10; t525 renders both sheets' models with a Heavy armor |
| The base colour | a built-in source is a base passive (`passives.mjs:95-100`): Bulky's Speed shows as the base, not red | meant: it is the creature's standing Speed |
| Surge: own turn | `self:own-turn` makes a Reaction spell on another turn free of the tax; today it pays | Q7; the code follows the answer |
| Surge: the once store | `afterOnce` keys come from the source's id; the built-in id is stable (`passive-armor-heavy`) | t526: second spell of the turn, next turn, a refused use doesn't spend the "first" |
| NPCs | `passives.mjs:78` reads an NPC's worn armor too; `deriveDefenses` doesn't | C2 gives category rules to PCs only (Q5) |
| Old worlds | an actor's own copy of Gothic Harness keeps its three rules: a second Stealth Bane | no migration; **this version breaks old worlds: make a new one** (the changelog says it) |
| The table's rules aren't shipped items | t507 doesn't see them | t525 runs `ruleIssues` over every table rule |

**Tests that may show "changed"** (run before and after each step; read each difference before `--update`): t476, t478, t479 (the v0.0.721 armor tests; t476 prints `bulky:`), t135 (`deriveDefenses`), t524 (its frozen list loses Gothic Harness's Stealth rule: one named line), t506 and t494 (shipped items' words and sparse shapes), t493 (every editor line registered twice), t503, t504, t509, t112, t310 (pregens: Speed must not move), t264 (no new hover text), t164, t495, t268. t518 must not move.

## 4. Tests

t520 to t522 stay the armor pass's; t523 and t524 are P1's; the highest file today is t524. P2 takes **t525 and t526** (check again before creating). CLAUDE.md's count becomes 509.

| Test | Asserts |
|---|---|
| **t525a** (today, written first) | Frozen before any change: for a PC in each of the four shipped armors and in none, its Speed, Stealth and Athletics lines, Resistances, Armor Defense. After P2 only the named lines differ (Noisy on Brigandine; Stiff and Slash 2 on Gothic Harness; −2 with none) |
| **t525b** (the table and the sources) | Every table rule passes `ruleIssues`. Wearing gives the sources, taking off removes them, changing the item's category changes them; an NPC gets none; no source holds `ignoresDrawbacks` |
| **t525c** (the switch) | `normRule`, sentence, label, `ruleIssues` (an unknown key; a term its point can't read). No `when`: Noisy's Bane is gone and comes back as an n/a line with its reason. `when: ["action:name:charge"]`: standing Speed keeps Bulky, `speedFor` with a Charge use doesn't, with an Advance does; Charge's Requirement and its chip's distance follow. The editor's line round-trips (t493's rule) |
| **t526** (Surge) | `surgeStart`: Light full, Medium and Heavy −1, never below 0, the log's reason. `surgeCost`: the first spell of the caster's turn costs 1 more, the second doesn't, the next turn's first does, a non-spell never, a use refused for lack of Surge spends nothing; a hand-made "−1 Surge on [Fire]" rule lowers a cost, never below 0. No module line holds `heavySpellTurn` or `category === "heavy"` |
| Existing | the whole suite after each step, the lint, t507 at zero, `node book/ruler/spec.mjs --check`, `bash book/tools/guard.sh check` |

## 5. Steps, in order

Each step ends with `node tools/tests/run.mjs` and the lint.

1. **t525a on today's code** (no module change). If a number isn't what the audit says, stop and re-plan.
2. **C1 + C2 + C11** (the tables, the sources, Gothic Harness trimmed). t525b. Speed and the Stealth Bane now come from the category.
3. **X2 + X3** through their layers in order (C7, C8: `fxrules.mjs`, readers, then C9's two editor lines), and the Surge deletions. t526.
4. **X1** through its layers (C3, C4, then C5 and C6, then C9's line). t525c. C12 here if Q6 is yes.
5. **C10** (the sheets) and the rest of 2.5.
6. Version v0.0.772, the changelog entry, `to-test.md`, `build-checklist.mjs`; in the same commit tick P2 in `foundry/armor-pass-plan.md` and `foundry/foundry-backlog.md` ("THE ARMOR PASS"), update HANDOFF.md, CLAUDE.md's test count and `EFFECTS-PROTOCOL.md` Step 1 (the three options). `book/rules-backlog.md`: an entry only if Q2 or Q7 changes the book (book first).

**Ships alone: yes, recommended, as v0.0.772** (if P1b hasn't taken the number). It changes Speed, Surge and every roll's source list, so a problem shows before 17 armors sit on it. Checklist entries (drafts):

| Group | Do | Expect |
|---|---|---|
| Now | Open **Durgan (level 1)**'s Inventory; take his Gothic Harness off, then put it on | Off: Armor Defense 2 lower with "No armor" in its breakdown, Speed 1 higher. On: both back; his passives list shows Bulky, Noisy, Stiff |
| Now | Open the Gothic Harness's own sheet from **Aveline (level 1)** and change its Category to Medium, then back | The drawbacks under the select follow; her Speed rises by 1 and falls again |
| Now | Start an encounter with **Kaela (level 1)** in her Gambeson, then in a Brigandine, then in a Gothic Harness; in the Harness cast Fire Bolt twice in one turn, then once next turn | Starting Surge: full, −1, −1 (the Surge log says why); the first Fire Bolt of each turn costs 1 more, the second doesn't |
| Playtest: Tobin | When **Tobin (level 1)** (Brigandine) rolls a Stealth Check, then **Sylwen (level 1)** (Buff Coat) does | Tobin's window lists Noisy, 1 Bane; Sylwen's doesn't |
| Playtest: Aveline | When **Aveline (level 1)** rolls an Athletics Check, then is hit by the **Orc Warrior** for Slash damage | Stiff, 1 Bane; the damage card shows Resistance Slash 2 from Heavy armor |
| Playtest: Durgan | Give **Durgan (level 1)** an Effect "limits: Bulky doesn't apply, only Charge"; he uses Charge, then Advance | Charge's distance is 1 more than his sheet's Speed; Advance isn't |
| Playtest: Tobin | Give **Tobin (level 1)** an Effect "limits: Noisy doesn't apply"; he rolls a Stealth Check | Noisy shows as n/a with the Effect's name; no Bane |

## 6. Questions for Lucas (one batch)

- **Q1. The off-switch's form.** I propose a `limits` rule "X doesn't apply" that names the drawback and has its own "only when". The other way is a cancelling bonus (your "+2 Speed when action:charge"). They differ: Speed 4 in Heavy armor, Charging while Hindered. Without Bulky: 4, halved, 2. With Bulky −1 and a +1 on top: the halving sees 5, so 3. And a cancelling Boon shows two lines for Noisy. **Recommended: the switch** (it is what the book says: "doesn't apply").
- **Q2. Does Noisy reach the Hide and Sneak Actions?** The book says "your Stealth Checks"; Hide and Sneak roll Instinct as Actions, not Stealth Checks. Example: Tobin in a Brigandine Hides in a fight: Bane or none? If none, Noisy and the Reiver's Jack's "Noisy doesn't apply to you" do nothing in an encounter. **Recommended: yes**, with one book line first ("Noisy: your Stealth Checks, Hide and Sneak take 1 Bane"); the table's `when` becomes `{ or: ["roll:skill:stealth", "action:name:hide", "action:name:sneak"] }`.
- **Q3. Do the Surge costs get a name too?** Only Bulky, Noisy and Stiff can be switched off as planned. Example: a Talent "your armor doesn't lower your starting Surge" needs a name to point at. **Recommended: yes, one drawback for both Surge rules**; it needs your word for it (the book has none; "Armor's Surge cost" as a placeholder). Heavy's Resistance Slash 2 stays unnamed (it is a benefit).
- **Q4. "No armor: Armor Defense −2" inside P2, as a drawback?** It is one line of the same table, and a future "Unarmored Defense" Feature becomes one rule ("No armor doesn't apply"). The earlier plan put it in the Defense code. **Recommended: yes, in P2, PCs only.**
- **Q5. NPCs.** An Orc Warrior with a Gothic Harness item worn: does its typed Speed 5 become 4? Its Armor Defense already ignores the item ("an NPC's items are loot"). **Recommended: no category rules on an NPC** (its card's numbers are final); the armor's own passive stays as today until the Bestiary says otherwise.
- **Q6. A Speed rule that names an Action** (your example, "+2 Speed when action:charge"): once Charge asks for "my Speed for this use", it costs two lines. **Recommended: yes** (C12); no shipped card needs it yet.
- **Q7. Heavy's spell tax and other turns.** The book: "the first spell you cast on each of your turns". Kaela in a Gothic Harness casts a Reaction spell on the Orc's turn: today's code adds 1. **Recommended: follow the book** (no tax outside your turn, and it doesn't use up your turn's "first").
- **Q8. Its own version** (v0.0.772, the 17 armors after), or inside the armor version? **Recommended: its own.**

## Assumptions I made

- The key is named `ignoresDrawbacks` (beside `ignoresDifficultTerrain`) and takes only the table's keys; a general "ignore any named Effect" stays `rolls.ignores.conditions`, untouched.
- Stiff is 1 Bane on every Athletics Check, shown as a line the player can leave out when it isn't a climb or a swim: out of combat stays loose (from the project's memory notes, `feedback_loose_outside_combat`, and `armor-pass-plan.md` 2.1).
- A first spell that costs 0 Surge costs 1 in Heavy armor, and a caster who can't pay is refused, as today. Out of an encounter there is no Surge and no tax, as today.
- A switch with an Action or roll term is closed wherever no Action is in hand (the sheet, the HUD's Speed).
- The built-in sources count as the creature's base (no red or green on the sheet).
- Gothic Harness's Resistance Slash 1 goes with its two drawback rules (the book's Gothic Harness has none; Heavy gives Slash 2); the other three old armors keep their old passives until the armor pass rewrites them.
- `TWOD12.armors` (labels, `value`, `rank`) is left alone: Armor Training's removal is the armor pass's step.
- No migration and no reader for the old `bulky` / `noisy` fields.
