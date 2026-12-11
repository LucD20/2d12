# The skeptic's review: what is wrong with `when` and the rename, before they are built

For Lucas (2026-12-11), agent 4 of 4. I wrote none of the design. Nothing in the system was changed and nothing was run in Foundry. This file lists faults only; the idea itself (one list of facts, sparse storage, sentences first) holds, and I don't repeat why.

**Read whole:** `naming-table.md`, `fact-dictionary.md`, `engine-map.md`, `stress-test.md`, `architecture.md`, `book/research/effect-editors.md`, the Effects rule file and protocol.

**Checked in the code and the book:** `fxrules.mjs` (`normTerm`, `predTest`, `FACT_WORDS`, `gateTerms`, `rowReaches`), `rulequery.mjs` (`numberOf`, `factsOf`), `formula.mjs` (the tokenizer, `diceText`), `effects.mjs modifierList`, `condrules.mjs`, `inline.mjs` (Saves), `hooks.mjs` and `actions.mjs` (`lineState`), `fxsheet.mjs saveUpdate`, `escalation.mjs`, `config.mjs` (keys against the book's names, by a script), `statuspal.mjs`, the `moment*` fields in `packs/_source`, and Chapter 1 (Rules Language, Save Actions, Several Targets).

**Verdict.** Six blockers: each leaves two readings or a silent wrong answer, and each is cheaper to settle on paper than in code. `naming-table.md` must not be approved as written: the dictionary and the stress test replace its sections 1.1, 3, 3.1 and 9 and its questions 4, 5 and 8.

## 1. Blockers

### B1. One `when` for a rule, but the reading point belongs to a part

- **The claim:** "Each rule type, each ending and each row declares its point" (dictionary, section 1, rule 1).
- **The fault:** one rule type is read at several points, by part.
  - `rolls`: Boons and Banes and `ignores` at R1; `extraDamage` by Tier at R2.
  - `limits`: `blocksActions` at U1; the movement flags while standing (S); a Reaction block at M.
  - `changesAction`: `apCost` at U1; a card line at R1 or D.
  - `atMoment`, `grants`: the point is the moment chosen (T, N, D, C or U2).
- **What goes wrong:** a term known at one part's point and not at another's closes the second part without a word. The stress test found one case (Immobilized r2: the Action terms would close `cantDrag`, its 4.5) and patched that case only (N8).
- **Fix:** the registry declares the point for each part (for `atMoment` and `grants`, for each moment). `ruleIssues` refuses a `when` holding a term that isn't known at the point of every part the rule has, with the words "split this rule". N8's special rule then isn't needed.

### B2. "Unknown" has no complete rule, in the dictionary or in fix D1

- **The dictionary's rule 4** ("a `when` with an unknown term is closed") breaks its own example in section 5: "either against a Prone target or while they're Bloodied" is closed on every roll with no target, even for a Bloodied creature.
- **D1** splits by subject (a missing creature fails under `not` too; a missing thing fails and its `not` holds). Four holes:
  1. **Nesting.** `{ not: { or: ["target:bloodied", "self:bloodied"] } }` with no target: D1 doesn't say.
  2. **The subject is there, the number isn't.** An NPC has no Escalation (`escalation.mjs:19` returns null; today it reads as 0). The same for `given-by:tier` on a Zone, `effect:value` on an Effect with no value, `weapon:mastery`, `X:distance` with no token. D1 has no case for these.
  3. **D11 already breaks "by subject":** `action:targets:origin` has the subject `action` (a thing) and must follow the creature rule.
  4. **The dictionary contradicts itself:** `X:condition:<slug>` as a number is "0 without it" (3.1); rule 5 says a missing number is "unknown, never 0".
- **A worse hole exists today and no file closes it.** `normTerm` drops a term it can't read (`fxrules.mjs:213-221`), so a `when` made only of misspelled terms is empty and the rule is always on (engine map 3.20). "Refused with its reason" (dictionary, rule 9) doesn't say the rule is then off.
- **Fix:** write one table, by fact, not by subject.
  - Each fact's entry lists what it needs (a creature, a thing, a number).
  - A needed creature is missing: the term is **unknown**. A needed thing is missing: the term is **false**. A missing number: the comparison is unknown, except a Condition's value, which is 0 without it.
  - Three values, stated once: `not` of unknown is unknown; an `or` holds when one term holds, and is unknown when none holds and one is unknown; a `when` works only when it holds.
  - A term that can't be read closes the rule and shows an issue under it. It never opens it.

### B3. Formulas and facts use the same words for different creatures

- **Evidence:** `rulequery.mjs:31` builds a formula's scope as `{ self: me, target: me, ... }`: in a rule's formula, `@target.pow` is the creature that has the Effect. In a Zone row it is the creature inside (`areafx.mjs:92`). In a fact, `target` is the creature the roll is against.
- **The stress test's D9** ("every number fact is a formula value under the same name") would put `@target.distance` (the roll's target) and `@target.pow` (the bearer) in one formula.
- **More pairs of the same kind:** `@value` and `effect:value`; `has(Raised Shield)` in a formula and `self:effect:raised-shield` in a fact; `@context.ap` and `given-by:ap`.
- **Fix, before D9:** retire `@target` in formulas (shipped data uses only `@origin.pow`, 11 times, and `@origin.wpn`, twice), or define it as the fact's `target` everywhere. Keep `@value` as the only way to the Effect's own value. Then one list of number names serves both.

### B4. "A present part means on" against Foundry's merging update

- **Evidence:** `fxsheet.mjs:602`: "Ends and Lifecycle stay whole: an object's update merges, so a key left out would stay". `architecture.md` section 5 says the same and leaves forced replacement out of its plan.
- **The naming table's principle 2 and question 3** make Ends, "if applied again", Zones, rows and applied Effects sparse, with "absent = off".
- **What goes wrong:** removing `theyLeaveSquare` from an Effect's Ends writes an object without the key; Foundry merges; the old key stays; the ending is still on, and the editor shows it as off.
- **Fix:** prove V14's forced replacement (the `==` key prefix) on `system.ends`, `system.lifecycle`, `system.zone` and `flags.twod12.*` in Foundry first, with a test of each save path. Until then principle 2 can hold only for `rules[]` and `when` (arrays are replaced whole). I could not try this.

### B5. The editor's design and the `when` design don't meet

- **Evidence:** in `architecture.md` a part owns field paths (`fields: ["vs"]`, `["from"]`, `["own"]`, the gate's `minEsc`, `sees`, `selfState`), the `traits` control is today's filter box, every control writes a `data-f` path, and t493 checks "every live option is in exactly one part". The dictionary deletes all of those fields.
- **No file says how a part maps to terms in one shared list:**
  - "Against whom" is set when the list holds a `target:is:*` term; its "×" must find and remove that term. That is pattern matching, not a path.
  - "One of: [Melee]" and "has all: [Melee]" store the same term (an `or` of one is refused), so the chip changes row after a save.
  - An `or` across subjects and anything deeper than two levels is "written in content". That is a typed predicate, the trap named in `effect-editors.md` ("the predicate is typed JSON"; "don't take predicates as typed arrays"). Take the Opening's Trigger and shape H3 already need it.
  - At R1 the picker would offer about 50 fact families, several with long open lists (46 traits, every Action's name). A flat list is the clutter the redesign set out to remove.
- **Two build plans disagree.** `architecture.md` section 6 builds the editor first, on today's stored shape (v0.0.745 to v0.0.749). The engine map (5.1) stores `when` at step 5 and rebuilds the editor at step 7. Between those steps the released editor can't edit any condition.
- **Fix:** before approval, one page "terms as parts" (which term families are parts, how `seed`, `clear` and `isSet` find them, what the picker shows at each point, what can't be edited and how it is shown), with a mockup of the R1 picker. Then choose one build order (decision 8).

### B6. A Save Action has two sides, and `whoseRolls` hides a role swap

- **The book** (`01-roll.md:154`): a Save Action's user doesn't roll; their Banes go to each target's Save turned around; "Vulnerable gives the target that many Banes on the Save".
- **The code:** the user's side is computed apart (`inline.mjs:1534`); Vulnerable at a Save is read by its status, not its rule (`inline.mjs:1353`).
- **The dictionary** covers a Save only for `whoseRolls: theirs` ("A Save at R1"). Not defined:
  1. **`againstThem` at a Save.** "Enemies' Saves against their [Fire] Spells take 1 Bane" is a plain future card. The saver is the Action's target and the bearer is its user. Rule 9 refuses `target:` in every `againstThem` rule, so "a Prone creature's Save" can't be said, and the other creature is `user` on a Strike and `target` on a Save.
  2. **The user's side.** Does `roll:save` hold for the user's own rules? They roll nothing.
  3. **Vulnerable.** Its rule (`againstThem`, no `when`) must be what the Save reads, turned around, or the status check stays as a second way.
  4. **Shake Off.** The dictionary says `action` is Shake Off; fix D4 says `action` is the Action that gave the Effect. Under D4, `action` at a Shake Off's roll is one Action and at its use (U1, U2) another: a fact whose meaning depends on when it is asked.
- **Fix:** two rows in the roles table (the Save Action's user side; the saver's side). Rule 9 refuses a role by who the bearer is in the event, not by `whoseRolls`. For Shake Off, `action` is always the Action the roller uses (decision 5).

## 2. Should fix

### S1. A card line's target state is a slot on the card, not a test

- **Evidence:** `actions.mjs:1048-1053` and `:2138` and `cardmodel.mjs:106` place a line by `lineState(rule)` (`out[st] = text`) and switch Steady Draw's dice on `=== "strainedBefore"`. `fxrules.mjs:368-370` never tests it, even with a target in hand (`line(ctx) || ...`).
- **The dictionary (4.4), N7, D8 and the stress test's section 3** move it into `when` as `target:strained`, "tested for each target in the roll dialog".
- **Two faults.** A reader would have to search a predicate for the name of a card slot. And tested at the roll, Sworn Blade's line would be hidden until the target is Strained, though the card reads it after the damage. That is a change to three shipped Features (Sworn Blade, Steady Draw, Low Blow) that the stress test doesn't list among its seven.
- **Fix:** keep it a head key of the rule, as `architecture.md` 2.2 already says ("Card line"): `cardLine: "strained" | "bloodied" | "bloodiedOrStrained" | "strainedBeforeRoll" | ...`. Then `target:was:*` (D8) isn't needed.

### S2. Two lists of moments for the same events

- **Evidence:** `atMoment` and `grants` have 9 named moments (`allyBloodiedOrDown`, `damagedEnemyGoesDown`…). Reactions have about 20 in `moment.mjs MOMENTS` (`allyDown`, `selfDamage`, `strikeTier12`…). D6 keeps the named ones for rules and makes plain events for Reactions.
- **The fault:** `target:became:down` would be offered on a Reaction and refused on Kindled Wrath, for the same event.
- **Also not named anywhere:** a Reaction's other fields (`moment`, `momentTarget`, `momentSplit`, `momentRangeExpr`). The naming table doesn't cover them, and `momentTarget: "subject"` means the dictionary's `user` on Heckle and its `target` on Take the Opening (`config.mjs:211`).
- **Fix:** one closed list of plain events for rules and Reactions. A named combination is an editor preset that writes the event and its `when`. Name the Reaction's fields with the same role words (`trigger: { event, when }`, `reactsTo: "user" | "target" | "pick" | "group"`).

### S3. "This target is" and "its targets include": two facts that agree until an Action has two targets

- `target:is:origin` (tested for each target) and `action:targets:origin` (true when any target is), and the same pair for the chosen creature. With one target they are the same test; with several they differ (Provoked uses one, Hide (Tier 3) the other).
- Rule 10 also lets a role be any of five words, so `origin:is:target` and `target:is:user` can be written beside `target:is:origin`.
- **Fix:** a closed list of the pairs that exist (`target:is:self | origin | <chosen>`, `user:is:self | origin`). In the picker the two forms sit side by side with their sentences ("against Nari" · "whose targets include Nari").

### S4. Naming a Condition or an Effect by its slug

- **Two ways to point at an Effect:** `{ uuid, name }` in every key, a slug in a fact.
- **"A build test would catch a rename"** covers shipped data only. An Effect or a Tag a GM makes in a world has no test: after a rename the term is false, silently.
- **Which name?** Today `self:effect:` matches the applied Effect's display name, lowercased, with "(2)" kept (`rulequery.mjs:106` and `:116`; engine map 3.15). An applied name isn't the item's name.
- **Slugs collide:** "Feint (Boon)" and "Feint Boon" both give `feint-boon`; a name with an accent loses letters.
- **Two ways in one fact:** `{ gte: ["self:condition:prone", 1] }` says the same as `"self:condition:prone"`; `{ lte: ["self:condition:slowed", 1] }` holds with no Slowed.
- **Fix:** an applied Effect carries its source's slug in a flag, and the fact reads that. The picker chooses from an index. `ruleIssues` flags a slug nothing in the world answers to. The number form is allowed only on a Condition with a value, and `gte 1` is refused.

### S5. "One table maps it": the book's slugs against the code's keys

- **Evidence (`config.mjs`, by a script):** traits `twohanded`, `nonthreatening`; Frequencies `atwill`, `none` and `""` (the dictionary lists five and neither of those two); Weapon Groups `daggers` (label Knives) and `blades` (label Swords); 13 subtype codes; Basic Action keys in camelCase (`breakFree`); the status `bleed` for Lingering.
- **The fault:** a permanent translation layer in both directions (the fact builders, the pickers, the words). Each miss is a silent false. And `effect-editors.md` lists "parameters are camel case but their values may need to be kebab case" among pf2e's own admitted traps.
- **Fix:** rename the config keys to the book's slugs in the same stage (old worlds don't matter), so no table exists. If not, a test that every config key goes to a slug and back, and that every value in a shipped `when` resolves. This widens the stress test's N10.

### S6. One word in two fact families

- `fire` (a trait and a subtype) · `holy`, `unholy` (a subtype and a Tag) · `shove`, `trip`, `reload` (a weapon trait and a Basic Action) · `save` (a trait and a roll kind) · `body` and the other Attributes · `leaning` (a Condition and a Basic Action).
- `action:trait:nonlethal` and `damage:nonlethal` are two ways to say one thing.
- The weapon properties are keys of `TWOD12.traits`, so `action:trait:light` can be written and is never true (a use carries only the weapon's mode: engine map 2.2).
- **Fix:** each family's picker reads its own list; `action:trait:*` leaves out the weapon-only properties; delete `damage:nonlethal`.

### S7. Every shipped sentence changes, and nobody listed the old ones

- **The claim:** "tests that snapshot sentences shouldn't change (words stay)" (naming table, section 11).
- **Evidence:** today's words are in `FACT_WORDS` (`fxrules.mjs:262-277`): "on a [Melee] Action", "while they have Prone", "while Bloodied". The dictionary writes "with a [Melee] Action", "while they're Prone". The hover text stored on each item, the chat lines and the roll dialog's reasons are built from them.
- **The dictionary's section 5 builds only `rolls` sentences** (the stress test's D15). Each fact needs its words for four subjects, with `not`, in a head, a clause, a Trigger, a block, an ending and a row. This matrix is the largest piece of the build and has no parity file.
- **Fix:** a before-and-after table of all 83 rules, 39 endings, 8 rows and 21 Triggers, read by Lucas before the build. The words get their own version.

### S8. A standing rule with a fact that moves

- `origin:distance`, `self:sees:origin` and `self:threatens:*` are offered "at all points", the sheet, a token's light and its senses included. A `stats` or `senses` rule with one changes when any token moves; no file says what redraws it. `self:sees:origin` is cached for 2 seconds (engine map 2.3).
- **Fix:** each fact declares what makes it stale. A standing part offers only the facts that have such a hook.

### S9. A fact builder that forgets a subject fails silently

- With "a missing thing is false", a site whose builder leaves out `weapon:*` or `roll:skill:*` makes rules fail with no error. Today the builders already differ: `__skill:` comes only from the sheet (`actor-sheets.mjs:1221`); a block and `afterAction` get the item's raw traits (engine map 3.4).
- **Fix:** each point's builder declares the subjects it provides. In tests, asking a fact whose subject the point claims and the builder didn't fill throws. One test for each pair of point and fact.

### S10. An Effect that names its origin and has none goes off without a word

- The stress test's 4.1 has the case (Daunted, Provoked). The GM's normal gesture makes it: the status palette applies a Condition with no source (`statuspal.mjs:90-94`, `toggleStatusEffect`).
- **Fix:** applying an Effect whose rules name `origin` asks for the origin (the picker on the map exists). One that has none shows "names its origin and has none: off" on the creature, not only in the editor.

### S11. The rename stops short of the applied Effect and the Reaction

- An applied Effect holds `flags.twod12.duration = { type: "eot" | "rounds" | "fading" | "encounter" }` (`conditions.mjs:271-275`, `effects.mjs:171`). After the rename it sits beside `ends.duration.until: "endOfTurn"`: one word, two shapes, a code beside its word. `remaining`, `spent`, `minEscalation` and `moveState` aren't in the table either.
- A Reaction's fields (S2) and a Version's Effect rows with their chips (`|on:2,3`, `|vs:held`: the stress test's 1.8, "a fifth place with its own small language") are in no table.
- **Fix:** add the three to the naming table before it is approved.

### S12. Names that mislead someone reading the "{ }" view

| Name | Why it misleads | Fix |
|---|---|---|
| `changes` (the head of `stats` and of `changesAction`) | `changes` is Foundry's own core field of an Active Effect, and an applied rule lives inside one | `stat` / `what` |
| `"changes": "resistance", "resistance": "immunity"` (Unburnt) | reads as a contradiction | three head values: `resistance`, `weakness`, `immunity` |
| `"duration": { "until": "rounds" }` (Raised Shield, the table's own showcase) | "until rounds" says nothing; the 1 is a hidden default | always write `rounds` |
| a pruned `amount` (Buff Coat: `{ changes: "resistance", subtype: "Sl" }`) | the JSON hides "1"; and `amount` is `2`, `"2"`, `"-1"` or a formula | `amount` has no default; one type |
| `cantDrag` | names a mouse gesture; the rule is "they can't willingly move" | `cantWillinglyMove` |
| `patterns: []` "= Entering and Turn"; `tiers: []` = all three (`bonus.mjs:8`) | an empty list that means things are on | an empty list is never stored and never means "all" or "the default" |
| `effect`, `thenEffect`, `givesEffect`, `givesEffects[].effect`, `item`, `then: "givesEffect"` | six names for one link to an Effect | `effect` everywhere |
| `amount`, `formula`, `dice`, `damageDice`, `rallyHeals` | five names for "a formula goes here" | two: `amount`, `dice` |
| `howOften: "nextRollOnly"` after N6 | a key with one value | `nextRollOnly: true` |
| `alsoOrigin` | also covers the Aura's own creature (`areafx.mjs:52`) | say so, or two keys |
| `keepsAfterEncounter` inside `ends` | it isn't an ending | an item field |
| `gte`, `lte`, `eq` (N2) | abbreviations, against the table's principle 1 | `atLeast`, `atMost`, `equals` |

### S13. The fold removes the step "told to Lucas, built one at a time"

- Today a new gate option needs its entry, its reader and its test (t493). With `when` on every part, a pair of part and fact becomes reachable with no new option: `cantWillinglyMove` while they see the origin, an Aura while Bloodied. None was ever tried or priced.
- **Fix:** the registry's table of points is the approval list. A fact is offered on a part only once that pair has a test. Closed by default.

### S14. Relations are written a different way each time

- `self:sees:<role>` (only from the bearer), `X:hears:self` (only toward the bearer), `self:threatens:<role>`, `X:distance` (only from the bearer). "A target that can't see them" (an attacker out of sight) can't be said.
- **Fix:** one form, `<creature>:<relation>:<role>`, for sees, hears and threatens, and later flanks and adjacent. Build only the pairs a card needs.

## 3. Nits

1. **`user`.** In Foundry a User is the person at the keyboard, and the book has no such word ("the origin of an effect is the creature that uses the Action"). The item fields `appliedToUser` and `userIsOrigin` carry it too. Keep it only with a line in the dictionary saying so.
2. **`they` in keys, `self` in facts, `@self` in formulas** (`theyUseAction: { when: ["self:…"] }`). Three words for the bearer; say which is used where.
3. **Bare or with a value.** Rule 4 isn't applied evenly: `damage:pool:vigor` (a closed set of two book terms) takes a value while `self:bloodied` and `roll:save` are bare; `X:minor` is bare beside `X:rank:minion`. Print the closed list of bare flags.
4. **Order.** "The normalizer sorts nothing", so one test can be stored in several orders and a diff shows changes that aren't. Store in the sentence's order (section 5); a test checks shipped data.
5. **`then`** as a key makes an object shaped like a promise. Harmless while its value is a string; easy to avoid (`does`).
6. **`X:tag`** "counts as having it for the bearer" (Judged counts as Profane). On an Effect the judge gives an ally, the bearer isn't the judge. Say "for the bearer or its origin", or don't count it.
7. **`X:is:<chosen>`.** I agree with D13 that `chosen` must go (it collides with `chosenWhenApplied`). "Aimed" reads poorly too. The book says "against the target"; a plain option is `against` (the key `againstUuid`, the words "against Goblin A").
8. **`action:tier` beside `extraDamage.tiers`** isn't two ways if the registry refuses `action:tier` at R1. Write that line.
9. **A formula as a comparison's second value (D9).** Then a string in that place is a formula and a string in the first place is a fact. Say it in rule 5.
10. **`self:escalation` sits under "Time"** in the sentence order, and `self:moved-since-strike` is a turn's state under `self` while `turn:own` has its own subject. Group by subject or say why not.

## 4. The stress test's fixes: where I disagree

| Fix | Verdict | Why |
|---|---|---|
| D1 | Partly | The right split, incomplete: nesting, missing numbers, and D11 breaks "by subject" (B2) |
| D2 | Agree, but for the card line | The three classes are right. "A target term with no target is printed" must not be how a card line is stored (S1) |
| D3 | Agree | Both facts are needed: `action:ap` (printed on the Version) and `action:ap-paid`. An `apCost` rule's own `when` can read only the printed one |
| D4 | Disagree | It makes `action` mean two Actions in one Shake Off (B6, point 4) |
| D5 | Agree, and add | The two sides of a Save Action; a Zone row (the creature entering is `target` there and `user` in "a creature moves") |
| D6 | Disagree with the split | One list of events for rules and Reactions (S2) |
| D7 | Agree | Add: `theyRoll` is `true` or names at least one `roll:` fact, so a Strike's ending has one home |
| D8 | Disagree | `target:was:*` exists only for the card line (S1). And "`became` reads 'would become' at an Interrupt" is a fact whose tense depends on the point: name it once without a tense (`target:becomes:down`) and let the event say would or did |
| D9 | Only after B3 | |
| D10 | Agree | State that in a movement `X:distance` is another number than at every other event |
| D11, D12, D13, D15, D17 | Agree | For D13 the word is still open (nit 7) |
| D14 | Partly | `weapon:is:host`: yes. `action:is:host`: an Action may hold only rules about its own roll (t489), so the scope is implied. A term every such rule must carry is one more thing to get wrong: store none |
| D16 | Agree, wider | Every fact asked at a "goes Down" or "ends" moment reads the state from just before the event |
| N1, N3 to N6, N9, N11 to N13 | Agree | N6 with `nextRollOnly: true` (S12) |
| N2 | Disagree on the operators | `atLeast`, `atMost`, `equals` (S12) |
| N7 | Disagree for the card line | S1 |
| N8 | Disagree | B1's general rule replaces "a rule that holds nothing else". And "can't use a Reaction that its origin triggers" mixes two events in one list (`action` is the Reaction, `user` the creature of the trigger): it needs one fact about the Reaction (`action:triggered-by:origin`) or stays a key |
| N10 | Agree, wider | S5 |

## 5. Shipped cards that would play or read differently (the full list I can find)

| Card | Change | Listed by the stress test? |
|---|---|---|
| Daunted (both rules), Provoked | applied with no origin: off (today on) | yes |
| Hide (Tier 3) | tested for each target | yes |
| Fireblood | only if `action:ap` is the printed AP | yes |
| Drop & Absorb, Shield Wall | the card's own test added (not run in Foundry) | yes |
| Sworn Blade, Steady Draw, Low Blow | only if the card line becomes a test (S1) | **no** |
| Cornered | an n/a chip on every roll that isn't Shove | as "a small visible change" |
| Every host with rules (56) | its sentence, hover text and "why not" words (S7) | **no** |
| Lingering's end-of-turn damage, every ending | they start reading `when`; none ships one, so nothing changes today | yes (engine) |
| Gothic Harness | none: no inline chip rolls a skill (`inline.mjs` has no skill), so the stress test's note in 1.4 has nothing to add | — |

The stress test's line "No shipped rule changes" for the one fact builder (its 4.21) is a belief until the parity corpus runs: a block and `afterAction` will see the weapon's mode for the first time.

## 6. Too much for today, and missing for the whole game

**Too much (leave out of the build until a card needs it):**

- The subjects `turn`, `encounter` and `effect`: one to two facts each, none shipped. `turn:own` can be a creature's property (`self:own-turn`, later `user:own-turn`); `effect:value` is `@value`.
- `X:behavior:<slug>`: a second way to ask "are they Prone". The protocol's "ask the rule, never the status" is for readers in code, not for data.
- The dictionary's 25 or so "—" rows read as a build list. Move them to an appendix "names kept free", so the build is the S rows.
- `roll:any`, `action:targets:creature`, `X:marked`, `damage:nonlethal` (the stress test removes the first three; S6 the fourth).

**Missing, and plainly coming** (the grammar must fit them; each is built when its card comes):

- **What the creature holds and wears:** "while wielding a shield", "in no armor", "with a free hand". `weapon:*` is only the weapon of the Action in play. Any martial class asks for this as a standing rule.
- **Flanking, Engaged, Hidden, Cover as tests** (Gang Up and Steady Nerves already name two of them): they need the relation form of S14.
- **Counts:** "while two or more enemies are adjacent", "no ally within 2". A number fact with a parameter.
- **What the creature has left:** Guard ("while they have Guard"), AP, Rally Points.
- **Another Effect as the thing tested** (E5: "the Condition isn't gained", "end one effect that is [Woven]") and **a `when` on a Version's Effect row** (I2): the stress test found both. Neither has an owner or a place in a plan.

## 7. Build risks

1. **The hyphen.** `formula.mjs:56` reads `@given` and then a minus. `diceText` (`:143`) is a second reader with its own pattern and knows only `origin`, `target`, `self`. `numberOf` returns its fallback, 0, when a formula fails (`rulequery.mjs:33`): silent. And there would be three spellings of one idea: the flag `givenBy`, the fact `given-by`, the formula `@given-by`. A slug with a hyphen used as a formula name hits the same wall. One word everywhere (decision 4).
2. **Facts that depend on the rule's own Effect** (`origin:*`, `given-by:*`, `effect:value`, `target:is:<chosen>`, `self:sees:origin`) can't sit in one shared set of strings; today's `predTest` is a set lookup. The new one must ask a resolver with a cache for each use, or the set is rebuilt for each Effect and each target. The "facts it can test now" fold can then list only the standing ones.
3. **Two waves of renames.** The engine map stores `when` at step 5 and renames the keys at step 6: `content.mjs`, `book/cards` and the tests are rewritten twice, and two versions break old worlds.
4. **`.any`, `.all`, `.not`** are filter keys and predicate operators at once; a filter object handed to `predTest` is silently false (engine map 5.3). Rename the operators first.
5. **Parity can't prove the words** (S7), nor the classes of a miss (the stress test's section 3: today a gate miss is dropped and a filter miss is a chip; the frozen file must record both lists).
6. **`when` in three other meanings** in the same files: a grant's moment, the registry's control specs (`when: (r, m) => …` in `architecture.md` 2.2) and `TWOD12.messageWhen`. Rename the grant's first, as the engine map says.

## Assumptions I made

- I judged the four files as written on 2026-12-11 and took the stress test's counts as given; I did not re-rewrite the 83 rules.
- "The book's word" was checked in `book/rules-src` only. The built books were not read.
- Three points rest on reading code, not on a run: the Save Action's two sides (B6), the card line (S1), Foundry's merge (B4).
- Where I name a replacement word (`against`, `cardLine`, `reactsTo`, `atLeast`), it is an example. Lucas names things.

## Decisions Lucas must make

1. **What a test means when its subject isn't there (B2).** Three values, set by each fact's entry: a missing creature is unknown, under `not` too; a missing thing is false; a term that can't be read closes the rule and shows an issue. *Recommendation: yes. Write the table before anything is built.*
2. **A card line's target state: a key or a test (S1).** *Recommendation: a key of the rule (`cardLine`). Sworn Blade, Steady Draw and Low Blow then play as today, and `target:was:*` isn't added.*
3. **One list of events for rules and Reactions, or two (S2).** *Recommendation: one list of plain events; the named moments become editor presets.*
4. **The words inside the strings.** (a) `given-by` as one word in the flag, the fact and the formula, with `@target` retired from formulas (B3, risk 1). (b) `atLeast` / `atMost` / `equals`, not `gte` / `lte` / `eq`. (c) The config's keys renamed to the book's slugs now (S5). *Recommendation: yes to all three. For (a) choose the word; `cause` works.*
5. **Saves (B6).** (a) Is a Shake Off against a spell's Lingering "a Save against a [Magical] Action"? (b) What does a rule about "rolls against them" do when the Action is a Save Action? *Recommendation: (a) no, as today: `action` is always what the roller uses. (b) Write the book's line first; then the saver is `target`, and Vulnerable is read from its rule, turned around.*
6. **Fireblood: the AP printed on the Version or the AP paid (D3).** The book says "costs 2 AP or more"; the code reads the AP paid. *Recommendation: keep both facts and leave Fireblood on the AP paid (no change in play), unless you mean the printed cost.*
7. **An Effect that names its origin, applied with none (S10).** *Recommendation: ask for the origin when it is applied; without one it is off and says so on the creature.*
8. **The order of the build (B5, risk 3).** *Recommendation: first the page "terms as parts" and the picker's mockup. Then the engine map's steps 1 to 4 (no change on screen). Then one breaking version that stores `when` and renames the keys together. The new editor is built once, on the final shape; until it lands, the old editor shows a rule's conditions as a read-only sentence.*
