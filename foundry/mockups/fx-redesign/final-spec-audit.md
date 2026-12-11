# The audit of `final-spec.md`, before the first line of code

For Lucas (2026-12-11, system `v0.0.744`). Audit only: nothing in `foundry/twod12/` or in `final-spec.md` was changed, nothing was committed, nothing was run in Foundry.

**Result:** 2 blockers, 19 should fix, 9 nits. The model holds: no finding asks for a different grammar. Every fix is an edit to `final-spec.md`, written under its finding.

**Checked against:** every rule, ending, Zone and Reaction field in `packs/_source` (dumped by script), the rules in `book/cards/**/*.json`, `fxrules.mjs`, `effects.mjs`, `condrules.mjs`, `bonus.mjs`, `hooks.mjs`, `formula.mjs`, `rulequery.mjs`, `moment.mjs`, `inline.mjs`, `data.mjs`, `01-roll.md`, `08` (Provoked), `EFFECTS-PROTOCOL.md`, `architecture.md` sections 5 and 6.

## 1. What I verified and found right

- **The counts.** 56 hosts and 83 rules (77 and 115 with the PC copies; the 23 PC copies are identical to their compendium twins). 4.1 has 29 rules, 4.2 has 54. 39 endings on 28 hosts. 8 rows on 5 Zones. 21 Reactions with a moment (one more without: S8). No rule is stored in the class documents. No applied Effect ships in a pack.
- **The defaults 4.2 writes out** are the code's: Raised Shield (`stat: defense`, `val: "1"`, `mode: bonus`), Gothic Harness r1 (`val: "1"`), Buff Coat's Resistance (`rwVal: 1`), Quickened (`turnStart`, `amount: "1"`), Prone r5 (`lowPosture`), Shifting Aim r2 (`projectile`), `time: {on: true}` (rounds, 1), Lingering (`turnEnd`, `damage`).
- **The dead keys of 2.2's "removed" list** are dead: `maxDelta`, `spendPer`, `moment.formula`, the Do's `heal` and `guard` (`fxrules.mjs:929`, `:934`, `:952`).
- **The code claims:** `normTerm` drops a term it can't read (`fxrules.mjs:213`); `createEffect` adds the creature to the ending (`effects.mjs:398`); the gate reads the first target only (`effects.mjs:193`); a rule aimed at one creature is already read for each target (`effects.mjs:219`), so decision 6 touches Hide (Tier 3) only, as 4.6 says; `originOk` gives no Bane with no target (`condrules.mjs:16`), which is the "unknown" of 2.6; `system.ends`, `lifecycle` and `zone` are `ObjectField`s (`data.mjs:642`).
- **The skeptic's blockers:**

| Blocker | Resolved? |
|---|---|
| B1 (the point belongs to a part) | Yes (2.5). I tried every `when` of 4.1 and of the card files against its parts' points: all readable |
| B2 (unknown) | Yes, with two holes left: S2 and S3 |
| B3 (formulas and facts) | Yes (2.8, settled 16). Bare names are not said: S19 |
| B4 (the merging update) | Yes in design (2.9). The plan doesn't gate stage 4 on it: S13 |
| B5 (the editor and `when`) | Yes (2.10). `architecture.md` is stale in more places than the spec says: S15 |
| B6 (a Save Action's two sides) | Rows written (2.4). Decision 5b, which closes it, is not applied: blocker 1 |

- **The accepted decisions:** 1 (no `gte` left in any example; every fact is kebab-case), 2, 3, 4, 5a, 6, 9, 10 are applied in sections 2 to 6. 5b is not (blocker 1). 7 lacks its Foundry check (S12). 8 is applied but still written as conditional (S11).

## 2. Blockers

### B1. Decision 5b is accepted and not applied; its change in play is misstated

- **Evidence.** Section 7.5b: "a Prone creature would take 1 Field Bane on its Save against a [Melee, Save] Action; nothing else shipped changes." Prone r3 is also a "Rolls against them" rule: 1 Field Bane on [Ranged] Actions against them (`packs/_source`, Prone r3). Turned around, it gives the Prone creature **1 Field Boon on its Save against every [Ranged, Save] Action**. Chapter 1 says today only "Vulnerable gives the target that many Banes on the Save" (`01-roll.md:154`).
- **Not written anywhere:** what a Favored or a Doomed "against them" becomes on the Save; whether the Boon or the Bane keeps its name (Field); the book edit; the stage that builds it. 2.4, section 5 and 4.6 row 7 still say "decision 5" as if open. `inline.mjs:1353` reads Vulnerable by its status, the kind of name check t498 exists to remove.
- **Fix (edits):**
  - **2.4, the bullet "A Save Action, turned around":** replace its last sentence with: "A saver's `againstThem` rules are read on the user's side row (the bearer is `target`, the Save Action is `action`), then turned around with the user's own: each Boon they give is 1 Bane on that saver's Save, each Bane 1 Boon, with its name; Favored against them is Doomed on the Save, Doomed is Favored. Vulnerable is plain data."
  - **4.6 row 7:** "Vulnerable: the same number, now read from its rule. **Prone: 1 Field Bane on its Save against a [Melee, Save] Action, 1 Field Boon on its Save against a [Ranged, Save] Action.**"
  - **Section 5:** delete "and, until decision 5, Vulnerable at a Save".
  - **Section 6, stage 0:** add "Chapter 1, Save Actions: the one line that replaces the Vulnerable sentence (`book/rules-src/01-roll.md`), built with `build_rules.py`, logged in `book/rules-backlog.md`. Book first." **Stage 3:** add the reader, the named exception "Prone at a Save Action", the removal of `inline.mjs:1353`, a `to-test.md` entry (Do: knock Tobin Prone, have Kaela use a [Ranged, Save] spell on him and a [Melee, Save] Action).
- **Needs Lucas:** the Prone line above (section 5 of this file).

### B2. Stage 4 deletes what draws the sentences; the builders that replace them come in stage 5

- **Evidence.** Stage 4 deletes `filterText`, `filterGroups`, `predText`, the typed half of `gateTerms` and every old field, and shows "the read-only sentence of the `when`". Stage 5 is where "the sentence builders for every head… the joins, the hover texts" are written. Every `sentence()` in `fxrules.mjs` builds from `filterMarked`, `gc` (the gate's clause) and the old keys (`:1009`, `:1072`, `:1288`).
- **What goes wrong.** Stage 4 has nothing to draw a rule's sentence, its hover card or its "why not" from, and the frozen Words (`sentence`, `endsSentence`, `gateClause`, `hoverCardText`) can't be compared at all.
- **Also needed at stage 4 and planned for stage 6:** `ruleIssues` with "split this rule" needs each part and its point in the registry. That is the first of `architecture.md`'s five versions ("the parts in the registry").
- **Fix (section 6):** swap and regroup.
  - **Stage 4, "The words" (stored data unchanged):** the sentence builders, the joins and the hover texts on the compiled terms; the Words freeze is replaced by the table Lucas read in stage 0, as the named exception of 4.6 row 9.
  - **Stage 5, "The breaking version":** as today's stage 4, plus the parts registry with each part's point and `ruleIssues` (from `architecture.md` 6, row 1, in the new names). The sentences don't change in this version.
  - **Stage 6:** four versions, not five.

## 3. Should fix

### S1. Stage 1 renames before it freezes, and renames a stored key before the breaking version

- **Evidence.** "Rename the three other `when`s first (a grant's becomes `moment`…)". A grant's `when` is stored (`fxrules.mjs:1211`; Judge's `when: "enc"`). Renaming it in v0.0.745 stops Judge's start-of-encounter question in the current world, in a version that says "nothing on screen", against settled 4 (one new world, at the breaking version).
- **Fix:** "Stage 1: the freeze is taken first, from `v0.0.744`'s code unchanged. Then only the two names that are code (`the registry's control spec`, `messageWhen`) are renamed. A grant's stored `when` becomes `moment` in the breaking version, with every other key."

### S2. 2.3 rule 7 forbids what 2.6 and section 3 use

- **Evidence.** Rule 7: "A number fact… never has a third part." Section 3: `X:condition:<slug>` is "a number on a valued Condition"; 2.6: `{ atMost: ["self:condition:slowed", 1] }`. Rule 4 says a number's name works in a formula; `half-blinded` can't.
- **The whole game:** "while within 5 squares of its origin" (a tether, a Bound Ally) is a number with a role (`self:distance:origin`); counts need a parameter. Rule 7 as written closes both.
- **Fix (rule 7):** "A number fact is never bare: it is always inside a comparison. Its third part, when it has one, is a slug or a role (`self:condition:slowed`; kept free: `self:distance:origin`); never a number (`cause:ap:3` is not a fact). Only a two-part number fact has a formula name."

### S3. `action:targets:*` with no Action: two rows of 2.6 give two answers

- **Evidence.** Row 2's example says `action:targets:origin` on a Check is unknown. Row 4 says a missing `action` asked with a flag fails, so its `not` holds. A Save has no `action` (2.4). So Provoked's `{ not: "action:targets:origin" }` gives its Banes on every Save by row 4, none by row 2. Today: none (`condrules.mjs:16`); the book: "Your Actions against any creature other than it".
- **Fix:** section 3, the row's Means: "…(unknown with no Action or no target)". 2.6 row 4: "…asked with a flag (a relation follows row 2)".

### S4. Four options that exist today have no fact, against "every test moves into `when`"

| Today | Evidence | Fix |
|---|---|---|
| "Rolls against them, made by its origin / the creature it marked / its target" (`dir: against` with `vs`); a `value` rule's `vs: origin` | `fxrules.mjs:1009`, `effects.mjs:251`, `fxrules.mjs:1046` | Section 3: add `user:is:origin`, `user:is:aim` (R1 R2 D, class target, "made by Nari"), marked E |
| Attributes on a roll (`act.attrs`, `attrsOk`) | settled 7 lists it; section 3 keeps `roll:attribute:<slug>` free | Move `roll:attribute:<slug>` into the table (R1 R2, roll, E), or add `act.attrs` to 2.2's removed list with its reason |
| "Can't use consumables" | 2.2 writes `action:trait:consumable`; `consumable` is not in `config.mjs`'s traits, and 2.6 makes an unlisted value invalid | Add the trait to the config in the breaking version, or keep the flag `cantUseConsumables` |
| An AP cost change by mark kind (`modact.markKind`) | `hooks.mjs:15`; Roving Judgment in `stage0/paladin.json` | S7 |

### S5. `action:name:<slug>` doesn't say what it is matched on

- **Evidence.** Today there are two matchers: `__name:` on the item's name (`rollsource.mjs:41`) and `basic` on the flag `flags.twod12.basic` (`hooks.mjs:15`, `actions.mjs:660`). Section 3 says "by the book's name"; 2.3 rule 6 implies the slug table (`evade` to `safeMovement`). A Basic Attack copy renamed for its weapon would stop matching Sworn Blade's `action:name:basic-attack` if the name is read.
- **Fix (section 3, the row):** "A Basic Action is matched by its `basic` flag through the slug table; any other Action by the slug of its name. A content test refuses a card whose name's slug is a Basic Action's."

### S6. The plain mark has no slug

- **Evidence.** The mark kinds are `""`, `judge`, `bound` (`mark.mjs:16`, `data.mjs:506`). Mark Quarry's `vs: "marked"` uses `""`. `X:marked` was deleted (settled 18), and the spec's own assumption says `quarry` was not checked.
- **Fix (2.3 rule 5):** "The plain mark (kind `""`) is `marked`, until its card gives the kind a name." Mark Quarry: `target:mark:marked`.

### S7. The card files' rules have no before-and-after table, and three can't be written

- **Evidence.** Stage 4 rewrites "`book/cards` (9 files)". The spec replaces the stress test, whose 1.9 held those 17 rules. Open in the spec:
  - **Roving Judgment** (`markKind: "judge"`, `fromAp: 1`): section 3 lists it under `action:ap` (W) and under the kept-free `action:mark:<slug>`. One form: `when: ["action:name:judge", { equals: ["action:ap", 1] }, { atLeast: ["self:escalation", 2] }]`.
  - **Blade and Bow** (`turnMove: "alternatedStrike"`): not in the code (`GATE_TURN_MOVES`), kept free in section 3.
  - **Armor of Faith** (`trigger: "onReaction"`, `do: "guard"`, `formula`): the moment isn't in the code and the two keys are on the removed list.
- **Fix:** add **4.7, "The rules written in `book/cards`"**: the 17 rows; for Blade and Bow and Armor of Faith: "the rule leaves the card file; its `automationNote` says what is by hand, until its option is built".

### S8. Push Through is a shipped Reaction the spec doesn't count, and its Trigger can't be written

- **Evidence.** `actions/push-through` has `reaction: true` and no `moment`: "You would gain Daunted, Dazed 1, Exhausted 1 or Slowed 1, and it would last 1 round at most". It needs an event ("an Effect would be applied") and the Effect being applied as a subject; settled 18 deleted the subject `effect`.
- **Fix:** 4.5: one line, "Push Through (no moment today; by hand): needs the kept-free subject for the Effect being applied". Section 3, "Plainly coming": name it "first in line for stage 7, with Iron Will".

### S9. A number that differs for each target is classed "roll"

- **Evidence.** `action:tier` ("the Tier this target got") and `source:tier` ("on this target") have Class "roll"; 2.7 tests a roll term once for the whole Action.
- **Fix:** Class "target" for both.

### S10. 4.5 uses roles the table of 2.4 says don't exist

- **Evidence.** "A turn ends: `["user:enemy", { atMost: ["user:distance", 1] }]`" (Backhand, Slip Away); 2.4's row T gives `user`: none. Rebuke and Snap Shot (a creature moves), Rooted Line (Forced Movement), Shield Wall (an Action picks its targets) and Unbound Mind (a Save would be made) have no row.
- **Fix (2.4):** add under the table: "Stage 7 adds the rows a Reaction needs, approved with it: a turn ends as seen by another creature (`user`: whose turn it is); a creature moves or would enter a square (`user`: the mover); Forced Movement (`user`: who moves it, `target`: who is moved); an Action picks its targets (as U1, with `target`)."

### S11. The accepted decisions are still written as open

- **Evidence.** Line 13 ("if you choose pf2e's"), 2.4 ("is decision 5"), 2.8 ("Fireblood: decision 4"), 4.1 Hide ("as today it would be"), 4.6 rows 3, 4 and 7 ("only if you choose it"), stage 3 ("each only if decided"), all of section 7.
- **Fix:** section 7 becomes "Decisions Lucas made (2026-12-11: all as recommended)", one line each; the other places lose their condition.

### S12. Decision 7 says "check them in Foundry first", and no stage holds the check

- **Fix (stage 1's `to-test.md`, today's behavior):** "Do: Kaela (Drop & Absorb), an Orc Warrior hits Aveline beside her for Vigor damage. Expect: is Drop & Absorb offered to Kaela? Do: the same on Kaela while she is Prone." "Do: give Shield Wall to Aveline, no Raised Shield, an Orc Warrior Strikes Durgan beside her. Expect: is it offered?"

### S13. Probe P gates the breaking version, and the plan doesn't say so

- **Evidence.** The new `ends` has no "off" form, so the breaking version can't store it at all until one of 2.9's three ways is proven. Stage 0 has no version, so nothing says how Lucas runs the probe.
- **Fix:** 2.9: "The breaking version doesn't start before probe P's result. With no result, way 3 (lists) is built: an array is replaced whole, which needs no probe; `ifAppliedAgain` and a Zone's own keys are then always written whole." Stage 0: "Probe P is a console snippet in `to-test.md`, on a scratch Effect item, a scratch applied Effect and a scratch placed Zone."

### S14. Performance is not specified

- **Evidence.** Only the Effect's own resolver is "cached for one use". In stage 3 every reader compiles today's fields for each rule, each target, each read.
- **Fix (2.5, a bullet):** "The facts of a point are built once for a use or a roll and shared by every rule read in it; a target's facts once for each target. A `when` is checked and compiled once, when its rule is normalized (in stage 3: `compileWhen`, cached by the rule object), never at a read. A frozen timing of one roll with 5 targets and 20 rules is recorded in the freeze."

### S15. `architecture.md` disagrees with the spec in more places than 2.10 and section 6

- **Evidence.** Its section 5: "the editor writes only `gate.*`", "Ends and lifecycle stay whole… not part of this plan", "`normRule` and the hover text: unchanged", an allowlist for `ruleIssues` (the spec: none). Its 2.2 examples use `vs`, `from`, `own`. Its section 6 carries v0.0.745 to v0.0.749.
- **Fix (line 5 of the spec):** "`architecture.md` stays the editor's design for the layout and the part model (its 1, 2.1, 2.3, 3, 4). Its 2.2 examples, its section 5 (the save path, sparse storage, the allowlist) and its section 6 are replaced by this file; they are rewritten in the new names before the editor's first version."

### S16. The breaking version's documents are not in the plan

- **Evidence.** `EFFECTS-PROTOCOL.md` (its Step 1, sections 1 to 5, and Step 3's layer order) and `.claude/rules/effects.md` name `RULE_KINDS`, `gate`, `lifecycle`, `carries[]`. Tests t224, t355, t375, t410, t432, t493 read them. The spec names no module for the fact registry and the builders, and the protocol requires the acyclic order `fxrules.mjs` to `rulequery.mjs` to the readers.
- **Fix (stage 5 after B2):** add "`EFFECTS-PROTOCOL.md`, `.claude/rules/effects.md`, CLAUDE.md's short form, `book/cards/README.md` (the format) rewritten to the new names in the same version". Stage 2: "the registry and the test are pure and live in `facts.mjs`, imported by `fxrules.mjs`; the builders in `rulequery.mjs`; nothing in them imports a reader."

### S17. "An Action's rule is read only for its own roll" is a reader's rule with no home

- **Evidence.** 4.1 drops Take the Opening's `__name:` filter on that ground. Judge, also an Action, holds a `grants` rule read at the encounter's start, so the sentence is true of `rolls` rules only (t489).
- **Fix:** section 5, "Host gating": add "a `rolls` rule on an Action is read only when that Action is the one rolled; its other rules (a grant of itself at a moment) are read as any host's". Stage 3: built there, with the compiled `action:name:<own>` as the parity form.

### S18. The tests are one list, not tied to the stages

- **Fix (section 6):** stage 1: the freeze. Stage 2: the truth table, the registry, each pair of point and fact, the slug table, an invalid term. Stage 3: parity with the named exceptions, each target tested. Breaking version: zero issues, "split this rule", the sentence's order, `replaceDiff`, t164, t489, t495, t498, the 14 editor tests' paths. The editor: t493 over part and family.

### S19. Bare names in a formula are not defined

- **Evidence.** Hindered's `floor(speed/2)`, Font of Mercy's `power + 2`, Rooted Line's `"reach"` inside a comparison. `rulequery.mjs:31`: bare names are the bearer's. A row has no bearer. `has(Name)` reads a name, a fact reads a slug.
- **Fix (2.8):** "A bare name is `@self.`'s; in a comparison too (`reach` is the bearer's). In a row it is refused: write `@origin.` or `@target.`. `has(…)` takes the slug."

## 4. Nits

1. **`atLeast` is used two ways:** the comparison, and `effectValue.how: atLeast`. Fix: `how: raiseTo | raiseBy | halfLevel`.
2. **Lingering's `pool: ""`** is a real value (`fxrules.mjs:1154`); the After drops the key. Say in 2.2: "`pool` absent: the damage keeps the pool it came with".
3. **Nesting (2.3 rule 8):** say a comparison is a leaf, so Rooted Line's `or` of `and` of `atMost` is two levels.
4. **There are five other `when`s, not three:** also `ends.save.when` (becomes `rolled`) and `modact.whenUse` (becomes `{ not: "self:own-turn" }`). Stage 1's sentence should list what it renames and what waits.
5. **Chip options** (`|x:`, `|on:`, `|vs:`, 1 each of the last two in the packs) are not renamed in the breaking version; say so in stage 8's row, and that `|x:` keeps the config's keys.
6. **The n/a chip's reason:** say it is drawn where Buff Coat's is today and adds no hover text (t264).
7. **`nextRollOnly: true`** can't grow into "works 3 times, then ends" (the stress test's A4). Note the kept-free form: `rollsLeft: N`.
8. **A relation on a role the bearer holds** (`target:is:aim` in an `againstThem` rule): say identity relations are always read, only property tests are unknown.
9. **A `when` that can never hold** (`roll:save` with `action:trait:*`) is valid and silent. One issue line would catch it.

## 5. For Lucas

1. **Prone and Saves (blocker 1).** With 5b as you accepted it, Prone gives 1 Field Bane on a Save against a [Melee, Save] Action **and 1 Field Boon on a Save against a [Ranged, Save] Action** (its "ranged attacks against them take 1 Bane", turned around). The spec told you only the first. Keep both, or should only Boons against them turn around?
2. **The Chapter 1 line.** Proposed: "Effects on rolls against the target apply to its Save, turned around: each Boon is 1 Bane on its Save, each Bane 1 Boon; Favored against it is Doomed on its Save, and Doomed is Favored." It replaces "Vulnerable gives the target that many Banes on the Save."

## Assumptions I made

- Severity: a blocker makes a stage wrong or unbuildable as written; "should fix" leaves an ambiguity the builder would have to settle alone.
- I read the Reaction claims of 4.5 against `MOMENTS` and the stored fields, not against `collectReactions` line by line.
- I did not re-check the afterAction AP (paid or printed) in `actions.mjs`; the spec says it did.
- Memory notes used: none beyond what CLAUDE.md states.
