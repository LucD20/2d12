# The Effect rules redesign: the final spec

For Lucas (2026-12-11, system `v0.0.744`, branch `pack-effects-engine`). Design only: nothing in `foundry/twod12/` was changed, nothing was committed, nothing was run in Foundry.

This file is what the builder follows. It replaces `naming-table.md` and the four files in `facts/` (kept as the record). `architecture.md` stays the editor's design (layout D), changed only by 2.10 and section 6 here.

**Checked in code for this file:**

- `fxrules.mjs` (`normTerm`, `predTest`, `gateTerms`, `lineState`, `chosenBlock`, `afterActionMatches`), `rulequery.mjs numberOf`, `formula.mjs` (the tokenizer, `diceText`), `condrules.mjs` (`originOk`, `blockingEffect`, `needsOrigin`), `bonus.mjs actionEndMatches`.
- `effects.mjs` (the wrapped status toggle, `createEffect`), `conditions.mjs askApply`, `inline.mjs` (the Save's trait sets), `moment.mjs` (`MOMENTS`, `collectReactions`, `sideOk`), `actions.mjs` (the card lines, the AP paid), `fxsheet.mjs saveUpdate`, `data.mjs EffectData`, `basic-data.mjs`.
- Every rule in `packs/_source` (56 hosts, 83 rules, re-counted) and Fireblood's card.

**How examples are written:** keys unquoted, `id` left out, a uuid as `C.<pack>.<name>`. The number words `atLeast` / `atMost` / `equals` are decision 1's recommendation; if you choose pf2e's, read `gte` / `lte` / `eq`.

## 1. Decisions already settled

| # | Settled | By whom, and why |
|---|---|---|
| 1 | The editor is layout D: one reading list, a rule opened in place | Lucas ("D for sure") |
| 2 | The stored keys are renamed so they read without the code | Lucas ("what is 'kind'? What is 'filter'?") |
| 3 | One list of fact strings, `when`, for every test in the Effect system; pickers write it, the sheet shows sentences, the strings show only in the "{ }" view and in card files | Lucas ("like Pf2e… as intuitive and concise") |
| 4 | Old worlds don't matter: no migration, one new world at the breaking version | Lucas (2026-11-28) |
| 5 | The damage codes (`B` / `M`, `Fi` / `Sl`…) and the config's keys stay in this stage | This spec's brief. So the stress test's N10 and the skeptic's S5 wait; 2.3 says how the two vocabularies meet until then |
| 6 | One `when` on a rule, never a "match" list and a "gate" list | The stress test (its section 3): every shipped term falls in one class by its subject, and two lists can't hold an `or` across them. The skeptic agreed |
| 7 | Every test moves into `when`: the Action filter, "Saves against", Attributes on a roll, "against whom", Tags, "only its own Actions", minimum AP, "not on a release", the damage filters, the typed gate fields | The dictionary and the stress test (N1, N3 to N7, N9); the skeptic agreed, but for the two rows below |
| 8 | **A card line's target state is a key (`cardLine`), not a test** | The skeptic (S1) over the dictionary's 4.4 and the stress test's D8 / N7. Code: it is a slot of the Action's `stateLines` (`cardmodel.mjs:106`, `actions.mjs:2138`) and `gateTerms` never tests it. `target:was:*` is not added |
| 9 | "Can't use a Reaction its origin triggers" stays a key (`cantReactToOrigin`) | The skeptic over N8: the Reaction and the creature that set it off belong to two events |
| 10 | **`source` is back beside `action`** (the Action a Save or a damage comes from) | New here, over the dictionary's Q3. With one subject, Pressed (`action:trait:strike`) would also hit its bearer's Save against a [Strike, Save] Action; today a Save's own traits never hold the other Action's (`inline.mjs:1557`, `:1576`). It is also the form of the first example shown to Lucas (`source:trait:magical`) |
| 11 | A test has three answers (holds, fails, unknown), set by each fact's entry; a term that can't be read closes its rule | The skeptic (B2) over the dictionary's rule 4 and the stress test's D1. 2.6 |
| 12 | The reading point belongs to a part; a `when` that one of the rule's parts can't read is refused ("split this rule") | The skeptic (B1) over N8's one-case rule. 2.5 |
| 13 | A term has a class (now, roll, target) read from its subject; a miss of each class shows differently | The stress test (D2); the skeptic agreed. 2.7 |
| 14 | A number is tested only in a comparison; its second value is a number or a formula | The dictionary (rule 5) and the stress test (D9, for Rooted Line's "within your Reach") |
| 15 | Subjects and number names are one word, so a fact and a formula can share them: `given-by` becomes one word | The skeptic (risk 1): `formula.mjs:56` reads `@given` and then a minus, and `numberOf` then gives 0 without a word. The word itself is decision 2 |
| 16 | In a formula `@target` is the fact's `target`, never the bearer; the bearer is `@self` | The skeptic (B3). Shipped formulas use only `@origin.pow` and `@origin.wpn`, so nothing changes |
| 17 | "They use an Action" and "they roll" are two endings; `roll:any` is deleted | The stress test (D7); the skeptic agreed |
| 18 | Deleted: `action:targets:creature`, `X:marked`, `damage:nonlethal`, `X:behavior`, `action:is:host`, the subjects `turn`, `encounter`, `effect` | The stress test (D11, D12) and the skeptic (S6, its section 6, and on D14: an Action's rule is read only for its own roll, so it names nothing) |
| 19 | `target:became:*` is written without a tense: `target:becomes:*`; the event says "would" or "did" | The skeptic, on D8 |
| 20 | A Zone's and an Aura's rows are one list; `affects` says who, never a fact | The stress test (N12); the skeptic agreed. It also replaces the three synced copies `carry` / `carry2` / `carries[]` |
| 21 | `oncePer` is one key on every type; `nextRollOnly: true` | The stress test (N6) with the skeptic's S12 |
| 22 | The skeptic's name fixes (S12): `stat` and `what` as heads (never `changes`), three head values for Resistance / Weakness / Immunity, `cantWillinglyMove`, `effect` for every link to an Effect, `amount` and `dice` for every formula, no empty list that means "all", `keepsAfterEncounter` as an item field | The skeptic; nobody argued against |
| 23 | An Effect that names its origin can't be put on from the token HUD without one | Already built (v0.0.315: `effects.mjs:1131`, `conditions.mjs:203`); the skeptic's S10 missed it. What is left is section 4's change 1 |
| 24 | The three Boons and Heckle (Doomed) end on a use or a roll **against the creature they are aimed at** | The code, answering the stress test's question 22: `createEffect` adds the creature to the ending when it applies them (`effects.mjs:398`). The new data writes it |
| 25 | A fact is offered on a part only once that pair has a reader and a test | The skeptic (S13). It keeps your rule: a new Effect option is told to you and built one at a time |

## 2. The model

### 2.1 A rule, and where `when` lives

```
{ id, ruleType, when?, …the type's head and parts }
```

- **`when` is a list of terms; all must hold.** No `when` means "always". An empty list is never stored.
- **One `when` on a rule.** It covers every part of that rule. Each part declares the point it is read at (2.5), and a term one of the rule's parts can't read is refused.
- **`when` also lives on:** a Zone's or an Aura's row; the endings `theyUseAction` and `theyRoll`; later, a Reaction's trigger and a Version's Effect row (section 6, stages 7 and 8). Nowhere else.
- **A present part means on** (2.9). A head has no default and is always written.

### 2.2 The final key names

**The ten types** (`ruleType`):

| Type (was) | Head | Parts and fields |
|---|---|---|
| `rolls` (`act`) | `whoseRolls`: `theirs` \| `againstThem` | `boonsAndBanes { boons, banes, favored, doomed, named: field \| pressure \| support, timesValue }` · `empowered { amount }` · `extraDamage [ { dice, pool, subtype, tiers, effect, text } ]` · `ignores { … }` (below) · `raisesOwnCover` · `flanksWithAnyAlly` · `showsNote { title, text }` · `oncePer: round` · `nextRollOnly` |
| `stats` (`value`) | `stat`: `defense` \| `speed` \| `guard` \| `rally` \| `attributes` \| `frequencyUses` \| `resistance` \| `weakness` \| `immunity` | `amount` (a number or a formula; no default; none for `immunity`) · `defense: every \| armor \| ward \| body \| mind \| appeal \| instinct \| steadiness` · `countsAs: bonus \| increase \| setTo` (Defense and Speed; always written) · `named` · `timesValue` · `minimum` · `subtype` · `attributes[]` · `frequency: round \| encounter` · `alliesWithin` (Rally) |
| `actionPoints` (`ap`) | `how`: `moreAtTurnStart` \| `regainsLess` \| `losesNow` | `amount` (positive; "regains 1 less" is `1`) · `timesValue` · `restFromNextRegain` · `endsAtTurnEnd` |
| `atMoment` (`moment`) | `moment` + `does`: `damage` \| `givesEffect` \| `postsMessage` \| `raisesEscalation` | `dice`, `pool`, `subtype` · `effect { uuid, name }`, `effectValue { how: atLeast \| raiseBy \| halfLevel, amount, max }` · `message { to: ownersAndGm \| everyone, text }` · `oncePer: turn \| encounter`. Moments until stage 7: `turnStart`, `turnEnd`, `encounterStart`, `afterAction`, `dealsDamage`, `markedGoesDown`, `allyBloodiedOrDown`, `damagedEnemyGoesDown`, `enemyMissesStrike` |
| `grants` (`grant`) | `effect { uuid, name }` or `action { uuid, name }` | `effectValue` · `moment` (absent: while it lasts) · `actionAs: known \| uses \| offer` (always written with `action`) · `useCount` · `apCost` · `boonsAndBanes` · `distinctTargets` · `askOnHud` · `asReaction` · `tierRiders [ { tiers, text, onCritical } ]` · `message` |
| `changesAction` (`modact`) | `what`: `basicActionLine` \| `apCost` \| `evadeSquares` \| `weaponProperty` \| `startingMastery` \| `actionText` | line: `cardLine`, `line`, `secondUseOf`, `extraDice`, `extraDiceTier`, `spendAp`, `spendForDice`, `spendTiers` · cost: `toAp` · `squares` · weapon: `weapons: fists \| all`, `gainsOrLoses`, `property` · `masteryProperty`, `masteryValue` · `criticalText`, `effectsText`. Which Action: the rule's `when` |
| `limits` (`limit`) | none: each flag is a part | `blocksActions` (which Actions: the rule's `when`) · `cantReactToOrigin` · `cantWillinglyMove` · `movement { direction: closerToOrigin \| awayFromOrigin, is: difficultTerrain \| notAllowed }` · `allTerrainDifficult` · `ignoresDifficultTerrain` · `passesThroughCreatures` · `creaturesNotDifficultTerrain` · `movementTriggersNoReactions` · `actionsTriggerNoReactions` · `chosenWhenApplied` |
| `senses` (`sense`) | none | `sight: cantSee \| obscured` · `perceivedShift: -1 \| 1`, `perceivedBy: enemies \| allies \| everyone`, `exceptOrigin` · `light { bright, dim, color, alpha, animation { type, speed, intensity } }` · `givesSense { name, range, perceivesAs, needs, note }` |
| `aura` | `size` | `inside [rows]` · `drawn: false` · `outlineColor` · `fillColor` |
| `coreBehavior` (`core`) | `behavior`: `heldInReach` \| `forcedMoveLock` \| `lowPosture` \| `cornerPeek` \| `exhaustedSleep` | none |

- `ignores` holds `lowCover`, `mediumCover`, `highCover`, `oneCoverLevel`, `rangeBanes: one | all`, `engagedBane`, `engagedTargetBane`, `conditions[]`.
- `cardLine` takes the Action's own `stateLines` slot names, unchanged: `bloodied`, `strained`, `either`, `bloodiedBefore`, `strainedBefore`, `eitherBefore`. One name for one slot; they are renamed only with the Action's field.
- **Gone as second ways:** "can't use Reactions" is `blocksActions` with `when: ["action:reaction"]` (what Staggered's applied copy writes); "can't use consumables" is `blocksActions` with `["action:trait:consumable"]`.
- **Removed, never renamed** (dead or a mirror): `emp.mode`, `emp.enf`, `ap.maxDelta`, `moment.formula`, the Do's `heal` and `guard`, `modact.spendPer`, `grant.src`, `lifecycle.sustainAp`, a rule's own `minEsc` / `sees` / `origin`, `ends.down`, `ign.daunted`, `carry` / `carry2`, an Aura's old top-level fields, the marker `__leave`.

**Ends** (`ends`; each present key is an ending that is on):

| Key (was) | Value |
|---|---|
| `duration` (`time`) | `{ until: endOfTurn \| rounds \| fading \| endOfEncounter, rounds }`; `rounds` is always written with `until: rounds` |
| `save` | `{ attribute, dc, rolled: endOfTurn \| withShakeOff, onTier2: nothing \| ends \| halvedAndEnds }`, all written; `attribute` also takes `betterOfBodyInstinct` / `betterOfMindAppeal`; `dc` is a number or `"origin"` |
| `originBecomes` (`originState`, `down`) | `["down" \| "bloodied" \| "strained"]` |
| `theyUseAction` (`action`) | `true` (any Action's use, never a Save or a Check) or `{ when, lastsThroughIt }`; runtime: `inProgress` |
| `theyRoll` (`action` with `__save` / `__roll`) | `true` (their next roll of any kind) or `{ when }` |
| `theyLeaveSquare`, `originStopsThreatening`, `theyGainHigherGuard` | `true` |
| a Zone's: `someoneEndsIt`, `originPlacesAgain` | `{ who: origin \| originOrCreatureInReach, ap }`; `true` |

**If it's applied again** (`ifAppliedAgain`, was `lifecycle`): `stacking: onePerSubtype | stackSeparately | replace` (absent: keep the higher and longer), `exclusiveGroup`, `exclusiveGroupMax`.

**A Zone** (`zone`): `area: fromAction | setHere`, `shape`, `size`, `drawn: false`, `outlineColor`, `fillColor`, `inside [rows]`.

**A row** (in a Zone's or an Aura's `inside`): `{ row, affects: allies | enemies | everyone, alsoOrigin, when?, … }`. `alsoOrigin` covers a Zone's origin and an Aura's own creature.

| `row` (was) | Its fields |
|---|---|
| `givesEffect` (`carries[]`) | `effect { uuid, name }` |
| `heals` (`heal`), `gainsGuard` (`guard`) | `amount` |
| `hazardousTerrain` (`ht`) | `patterns ["entering" \| "turn" \| "movement"]` (never empty), `damage [ { dice, pool, subtype } ]`, `effect`; runtime, for an Action's own [HT] area: `note`, `save`, `savePoint`, `appearHandled` |
| `difficultTerrain` (`diff`) | none |

Two rows of one kind are allowed only when their `affects` or `when` differ.

**The Effect item's fields:** `where: onCreature | onMap`, `isCondition`, `hasValue`, `maxValue`, `appliedToUser`, `userIsOrigin`, `hoverText`, `keepsAfterEncounter`, and unchanged `automation`, `automationNote`, `description`.

**An applied Effect** (`flags.twod12`):

- `cause { originUuid, actionName, tier, ap, traits }` (was `context`); a placed Zone: `flags.twod12.zone.cause` (was `ctx` and `srcTraits`).
- `aimUuid` (was each rule's `targetUuid`: one creature for the Effect).
- `slug`: its item's name as a slug, written when applied; `X:effect:<slug>` reads it.
- `duration { until, rounds, remaining }` (was `{ type: "eot" | … }`): the same words as `ends.duration`.
- `rules`, `ends`, `ifAppliedAgain`, `value`, `spent`, `chosenLabel`.
- The passives' `minEscalation` flag goes: `passives.mjs` adds `{ atLeast: ["self:escalation", N] }` to each rule of a rung when it reads them (not stored).

### 2.3 The fact grammar

1. **A term** is a fact, `{ not: term }`, `{ or: [terms] }`, `{ and: [terms] }` (only inside an `or`), or a comparison `{ atLeast | atMost | equals: [number fact, number or formula] }`.
2. **A fact** is `subject:property` or `subject:property:value`: lowercase, each part `[a-z0-9-]`, kebab-case. The JSON keys around it stay camelCase.
3. **Subjects, a closed list of ten, each one word:** `self`, `target`, `user`, `origin` (creatures); `action`, `source`, `roll`, `weapon`, `damage` (things of the event); `cause` (what gave the Effect). A new subject is an engine change, told to Lucas first.
4. **A subject and a number's property never hold a hyphen**, so the same name works in a formula (`@cause.ap`). A flag's property and a value may (`moved-since-strike`, `break-free`).
5. **A value is the slug of the book's name** (lowercase, every run of other characters one `-`): `two-handed`, `break-free`, `basic-attack`, `lingering`, `fire`, `vigor`. Never a uuid: a link to an item is a key with `{ uuid, name }`.
6. **The config's keys stay for now** (settled 5), so one generated table maps each family's slug to its key and back (`evade` to `safeMovement`, `lingering` to `bleed`, `fire` to `Fi`). It is built from the config's labels, never written by hand. A test checks that every key of every family goes to a slug and back, and that no two share one. **Inside `when`: slugs. In the keys beside it: the config's key** (`subtype: "Fi"`, `masteryProperty: "light"`, `behavior: "lowPosture"`).
7. **A number fact is never bare and never has a third part** (`cause:ap:3` is not a fact). In a comparison the first value is a fact and the second is a number or a formula (`{ atMost: ["target:distance", "reach"] }`), read by the one resolver.
8. **One way to say each thing.** No opposite pairs (`{ not: "self:left-square" }`, never `self:stayed`). No duplicates. An `or` or an `and` has two terms or more. `{ not: { not: x } }` is refused. Nesting stops at two levels (`not` over `or`, `and` inside `or`). A Health State is never a Condition; a Condition is never an Effect. A trait the use already carries (`melee`, `ranged`, `projectile`, `firearm`) is `action:trait:*`; any other weapon property is `weapon:property:*`.
9. **Bare flags, the closed list:** `bloodied`, `strained`, `ally`, `enemy`, `moved-since-strike`, `left-square`, `own-turn` (creatures); `reaction`, `with-release` (`action`); `save`, `check` (`roll`). Everything else takes a value.
10. **A relation** is `<creature>:<relation>:<role>`: `self:sees:origin`, `user:hears:self`, `self:threatens:target`, `target:is:aim`. The roles: `self`, `origin`, `target`, `user`, `aim` (the creature an applied Effect is aimed at: `aimUuid`). Only the pairs in section 3 exist.
11. **Order.** The editor writes the terms in the sentence's order: what is rolled or used, the other creature, the damage, the bearer, the origin, the cause. A test checks shipped data. The normalizer never reorders and never drops.
12. **Three words for the bearer, each in its place:** `they` in a key (`theyUseAction`), `self` in a fact, `@self` in a formula. `user` is the creature that uses the Action (the book's "the creature that uses the Action"), never Foundry's User.

### 2.4 The subjects and who holds each role

**The roles are fixed by the event, never by `whoseRolls`.** `user` uses the Action; `target` is the creature it is done to; `action` is the Action being used or rolled in this event; `source` is the Action a Save or a damage comes from. `origin`, `cause` and `aim` belong to the applied Effect or the placed Zone the rule is on; on a passive host (a Feature, armor) they don't exist and a term naming them is refused.

| Event (point) | `user` | `target` | `action` | `source` | `roll` | `weapon` | `damage` |
|---|---|---|---|---|---|---|---|
| An Action would be used / was used (U1 / U2) | who uses it | none; at U2 `action:targets:<role>` reads its targets as a whole | the Action | no | no | its weapon, if any | no |
| An Action's roll is built / resolved (R1 / R2) | who rolls | each creature it is against, one at a time | the Action | no | `roll:check` and `roll:skill:*` when it rolls a Check (Seek); else no fact | its weapon | no |
| The user's side of a Save Action (R1) | the user (they roll nothing) | each saver | the Save Action | no | none: `roll:save` fails | its weapon | no |
| A Save is rolled (R1 / R2) | whose Action calls for it; none for a hazard or an End of Turn Save | the saver | none; Shake Off for a Shake Off (then `user` is the saver and there is no `target`) | the Action that calls for it, if any | `roll:save` | no | no |
| A bare Check is rolled, with no Action (R1 / R2) | none | none | no | no | `roll:check`, `roll:skill:*` | no | no |
| Damage would land / landed (D) | who deals it (a Zone's or an Effect's origin for its damage); none for a fall | who takes it | no | the Action behind it (for a Zone or a Lingering: the one that placed or gave it), if any | no | no | yes |
| A creature's state changes, it goes Down, or a Strike misses it (C) | who caused it, if a creature did | whose state changed | no | the Action behind it, if any | no | no | if damage did it |
| A turn starts or ends (T); an encounter starts (N); standing (S); applied (A) | none | none | no | no | no | no | no |
| A row is read (Z) | none | the creature the row would affect | no | no | no | no | no |

- **In a rule, `self` is the creature that has it.** A `whoseRolls: theirs` rule is read when the bearer rolls the dice: as `user` of an Action's roll, as the saver of a Save, as the roller of a Check. An `againstThem` rule is read for another creature's Action roll that has the bearer among its targets, on the bearer's line.
- **A role names another creature.** A property test on a role the bearer itself holds (`target:bloodied` in a rule read at the bearer's own Save, where the bearer is the saver) is **unknown**: ask the bearer with `self:`. Only `target:is:self` and `user:is:self` ask "is the bearer the one?". So no test changes its creature with the direction or the roll's kind (the skeptic's B6).
- **In a row** there is no `self` (a Zone has no bearer; an Aura's own creature is covered by `alsoOrigin`). This stage offers a row only `cause:*` facts, as today. `target:ally`, `target:enemy` and `target:is:origin` are refused there for good: `affects` says it, and a Zone's sides are its origin's.
- **A Save Action, turned around** (Chapter 1): the user's own rules are read on the user's side row, and their Banes become the savers' Boons; that step stays code. Whether a saver's `againstThem` rules count on its Save is decision 5.
- **At a "goes Down" or "ends" moment** a fact reads the state from just before the event, so "the creature they Judged goes Down" still sees the mark (the stress test's D16, widened by the skeptic).
- **An Effect needs an origin** when a `when`, a key or a formula of its rules or its Ends names `origin`: one walker over the terms replaces the field list in `condrules.mjs needsOrigin`, so the token HUD goes on asking for it.
- **Kept free:** a third `whoseRolls` value for "other creatures' Saves against their Actions" (the bearer is `user`, the saver `target`). Add when a card needs it.

### 2.5 The reading point of each part, and the check

| Point | What is read there |
|---|---|
| R1 | `rolls`: `boonsAndBanes`, `empowered`, `ignores`, `raisesOwnCover`, `flanksWithAnyAlly`, `showsNote` · `stats` Defense against one roll · a card line with its dice |
| R2 | `rolls`: `extraDamage` (the Tier is its own `tiers`: `action:tier` is refused on a `rolls` rule) |
| D | `stats`: `resistance`, `weakness`, `immunity` · `atMoment` and `grants` at `dealsDamage` |
| C | `atMoment` and `grants` at `allyBloodiedOrDown`, `damagedEnemyGoesDown`, `markedGoesDown`, `enemyMissesStrike` |
| U1 | `limits`: `blocksActions` (also asked when a Reaction is offered) · `changesAction`: `apCost`, `actionText`, `evadeSquares` |
| U2 | `atMoment afterAction` · the ending `theyUseAction` (the ending `theyRoll` is read at R2) |
| T, N | `actionPoints` · `atMoment` and `grants` at a turn's or an encounter's start or end · durations, Saves |
| S | `stats` (the sheet's number) · the other `limits` flags · `senses` · `aura` · `grants` while it lasts · `coreBehavior` · `changesAction`: `weaponProperty`, `startingMastery` |
| Z | a row |

- **The check (`ruleIssues`, and a test over every shipped item):** a `when` may hold a term only if every part the rule has can read it at its point. If not: "split this rule", and the rule is off. Immobilized's block and its "can't willingly move" become two rules (section 4).
- **A standing number never counts a rule with a roll or a target term.** Such a `stats` rule is drawn as its sentence ("+1 Armor Defense against Profane creatures") and counted at R1 or D (today's `isBase`).
- **A standing part that is drawn** (a token's light, an Aura, the sheet's number) is offered only facts that say what refreshes them (`self:bloodied`, `self:condition:*`, `self:effect:*`, `self:escalation`, `cause:*`). `self:sees:origin` and distances are read on demand (a roll, a drag), never drawn (the skeptic's S8).
- **Each point's fact builder declares the subjects it fills.** In the tests, asking a fact whose subject the point claims and the builder left out throws; in play it closes the rule and logs once (the skeptic's S9). One builder serves every site, so a block and `afterAction` see the use's traits like a roll does.

### 2.6 Holds, fails, unknown, invalid

A term **holds**, **fails** or is **unknown**. A rule works only when its whole `when` holds.

| What is missing | The term is | Example |
|---|---|---|
| The term can't be read; its subject, property or value isn't in the dictionary's lists; its shape breaks 2.3; its part's point never has the subject (2.5) | **invalid: the whole rule is off**, with an issue line under it and on the creature. It never turns a rule on | `action:trait:mele`; `target:bloodied` on an `actionPoints` rule; `cause:ap:3` |
| A creature this event could have and doesn't, as subject or as role: no target, no `user` (a fall), an applied Effect with no origin or no aim | **unknown** | `target:bloodied` on a roll with no target; `self:sees:origin` with no origin; `action:targets:origin` on a Check |
| The bearer itself holds the role asked about | **unknown** (`X:is:self` holds) | `target:strained` in a rule read at the bearer's own Save |
| A thing this event doesn't have, asked with a flag: no `action`, no `source` (a hazard's Save, a fall), no `weapon` (a spell), no `damage` | **fails** (so its `not` holds) | "Saves that aren't against a [Magical] Action" covers a hazard's Save; `{ not: "weapon:property:two-handed" }` holds for a spell |
| A number that isn't there: no Escalation on this creature, no Tier on a Zone's cause, no token to measure from | the comparison is **unknown** | `{ atLeast: ["self:escalation", 2] }` on an NPC without Escalation |
| A Condition's value, without the Condition | **0** | `{ atMost: ["self:condition:slowed", 1] }` holds with no Slowed |

- **`not`** of unknown is unknown. **`or`** holds when one term holds; else it is unknown when one is unknown; else it fails. **A list or an `and`** fails when one term fails; else it is unknown when one is unknown; else it holds.
- So "either against a Prone target or while they're Bloodied" works for a Bloodied creature with no target, and `{ not: { or: ["target:bloodied", "self:bloodied"] } }` is closed with no target.
- The number form of a Condition is allowed only on a Condition with a value; `atLeast 1` is refused (write the flag).
- A slug nothing in the world answers to (a renamed Effect, a Tag a GM made) is an issue line, not a silent miss (the skeptic's S4).
- **Today's hole, closed:** `normTerm` drops a term it can't read, so a `when` of misspelled terms is empty and the rule is always on (`fxrules.mjs:213-221`). The new normalizer keeps the term and marks the rule invalid.

### 2.7 The three classes, the n/a chips and "off because…"

| Class | A term is in it when it names | A miss means | The roll dialog shows |
|---|---|---|---|
| **now** | only `self`, `origin`, `cause` | the rule doesn't work now | an n/a chip with the reason ("they aren't Bloodied"), switchable by hand; left out on a card |
| **roll** | `action`, `source`, `roll`, `weapon` or `damage`, and no other creature (so `action:targets:origin` is here: it is tested once for the whole Action) | the rule isn't about this roll | an n/a chip with the clause ("only [Ranged, Strike] Actions"), switchable |
| **target** | `target` or `user`, as subject or as role (`self:threatens:target`, `target:is:aim`) | the rule isn't about this creature | the chip on the line of each target that passes; when none passes, n/a with the clause ("only against Goblin A") |

- A compound takes the narrowest class inside it (target, then roll, then now). When several terms miss, the reason shown is the first in the order now, roll, target. The words come from the fact's entry.
- **Target terms are tested once for each target** (Chapter 1, Several Targets), and the Boon, the Bane or the damage goes on that target's line. Today the gate reads the first target only (`effects.mjs modifierList`).
- **A surface that can't know a subject yet defers the term; it doesn't fail it.** A sheet or the "now" strip tests the now class only and says "depends on the roll" or "depends on the target". An Action's card and a HUD row also test the roll class. A deferred rule is drawn with its clause and never counted in a number. A roll that truly has no target is the "unknown" of 2.6: n/a, "needs a target", switchable.
- **No `when` on a `rolls` rule means every roll of that side**, Saves and Checks included, as an empty filter does today.
- **Outside a roll:** a block's roll terms say which Actions are blocked and a `self` term turns the block off with its reason; an ending or a row that misses does nothing, silently, as today.

### 2.8 Numbers, formulas and AP

- **Formulas use the facts' subjects with the facts' meaning:** `@self.` (the bearer), `@origin.`, `@target.` (the fact's `target`: the creature inside in a row, the roll's or the damage's target; anywhere else the formula is an issue and its part gives nothing), `@cause.tier`, `@cause.ap` (was `@context.`), `@value` (the Effect's own value: the only way to it). `diceText` learns the same names. A formula that can't be read is an issue line, never a silent 0.
- **A number fact becomes a formula name only when a card needs it** (`@damage.amount` for "Guard equal to the damage dealt"); rule 4 of 2.3 keeps every such name writable.
- **AP: two facts, one meaning each.** `action:ap` is the AP printed on the Version used (at U1: of the Version asked about); `cause:ap` is that same number, kept on what the use gave. `action:paid` is what this use cost after every cost change (0 for a free use); it exists from U2. A `changesAction apCost` rule can read only `action:ap`: the paid cost is what it produces. Fireblood: decision 4.
- **`amount` is one type:** a JSON number when it is a number, a string only when it is a formula.

### 2.9 A present part means on, and Foundry's merging update

- **Safe today:** everything inside an array is replaced whole by an update: `rules[]`, a rule's parts, `when`, `inside` (now a list), `extraDamage`.
- **Not safe:** `system.ends`, `system.ifAppliedAgain`, `system.zone` and an applied Effect's `flags.twod12.ends` / `.zone` are objects. Foundry merges them, so a key left out stays, and a removed ending would still be on while the editor shows it off (`fxsheet.mjs:602` says why they are stored whole today).
- **The rule:** every save of one of those objects replaces it whole. **Foundry test needed** (probe P, before the breaking version, each on an Effect item, the applied-Effect editor and a placed Zone): (1) V14's forced replacement (the `==` key, or its operator in `foundry.data.operators`); if it fails, (2) a deletion key for each removed part, built by one pure helper `replaceDiff(stored, next)`; if that fails too, (3) `ends` becomes a list like the rows.
- **Until one passes, no version stores those objects sparse.** The helper has a unit test; the three save paths get `to-test.md` entries (remove "when they leave their square" from Take Aim's item, from Kaela's applied Take Aim, and an ending from a placed Burning Ground; reopen each: it is gone).
- **Runtime state is not a part:** `theyUseAction.inProgress`, `duration.remaining`, a Zone's `cause` hold values and are only renamed.

### 2.10 Parts, fields and `when` terms (the editor)

- **A rule part owns key paths**, as in `architecture.md` 2.1, with the new names, plus its point (2.5).
- **A condition part is a slot of the sentence, and it owns the terms of its subjects:** Which Action or roll (`action`, `source`, `roll`, `weapon`) · Against whom (`target`, `user`, and `action:targets:*`) · The damage (`damage`, `target:becomes:*`) · While they… (`self`) · Its origin (`origin`) · What gave it (`cause`). Each fact family (`subject:property`) is declared once in the fact registry beside its words: its slot, its class, the rule parts it is approved for, its picker's list, the term "+" writes.
- **Every top-level term of a `when` belongs to exactly one slot:** a fact, a `not`, a comparison, or an `or` whose facts are all of that slot's subjects. `isSet` is "the list holds a top-level term of my slot"; "×" on a chip removes that term; nothing is pattern-matched across slots.
- **A top-level term that mixes slots** (an `or` of a target test and a damage test), or that holds an `and` inside its `or`, is "written in content": the editor shows its sentence and a "×", never a typed box. In shipped data that is Rooted Line's and Take the Opening's Triggers only (stage 7).
- **No "has all / one of / but not" rows.** A slot draws its top-level terms as chip groups joined by "and": a chip ("[Move]", "Evade", "a Round Action"), "A or B" as one group ("[Move] or Evade"), "not A" ("except Crawl, Stand and Break Free"). "+" adds a chip; "or" on a chip adds an alternative to it. So a chip never changes row after a save (the skeptic's B5).
- **"+ Add › Only when…" lists the slots; a slot lists only the families approved for this part** (settled 25). Each family opens its own picker on its own list (traits without the weapon-only properties; Action names, Conditions and Effects from an index). Never one flat list of facts.
- **t493 grows:** every family offered on a part has a reader test for that pair; every control's path is a declared key; a `when` control declares its families.
- **Before the editor is built:** one mockup of this picker (Fable, medium effort, reviewed), for the `rolls` part at R1.

## 3. The fact dictionary, final

**Marks.** **S**: a shipped rule, row or ending needs it. **W**: a card written in `book/cards` needs it. **E**: it exists today as an option and is kept under its new name. **R**: a shipped Reaction needs it (stage 7). "X" is any creature subject its row allows. Words are the clause, then its `not`. What a missing subject does to a fact is 2.6 (a creature's fact is unknown, a thing's flag fails, a number is unknown); an exception is written in the fact's own row.

| Fact | Type | Means | Where | Class | Words · `not` | Needed by |
|---|---|---|---|---|---|---|
| `X:bloodied`, `X:strained` | flag | its Health State now (after the damage, this damage counts) | wherever X exists | X's | "while they're Bloodied" · "while they aren't"; target: "against a Bloodied target" · "against a target that isn't Bloodied" | S Cornered (`self`); E (`target`); R Blood for Blood |
| `X:condition:<slug>` | flag; a number on a valued Condition | it has that Condition | wherever X exists | X's | "while they're Prone" · "while they aren't Prone"; "while their Slowed is 2 or more" | E (`hasCond`, `target:cond`); R Drop & Absorb |
| `X:effect:<slug>` | flag | it has an applied Effect, not a Condition, with that slug | wherever X exists | X's | "while they have Raised Shield" · "while they don't have…" | E (`self:effect`); R Shield Wall |
| `self:escalation` | number | their Escalation, 1 to 6 | all | now | "while their Escalation is 2 or more" | E (`minEsc`); W Killer's Focus, Radiant Zeal, Font of Mercy, Fleet, Lean and Loose, Roving Judgment, Armor of Faith; every passive's rung |
| `self:sees:origin` | relation | they perceive the origin with their Sight (Clear or Obscured) | all, on an applied Effect; on demand | now | "while they see Nari" · "while they don't see Nari" | S Daunted, both rules |
| `self:moved-since-strike` | flag | they moved since their last [Strike] this turn | in a turn | now | "after moving since their last Strike this turn" · "while they haven't moved since…" | S Shifting Aim |
| `self:left-square` | flag | they left their square this turn | in a turn | now | "once they have left their square this turn" · "while they haven't left their square this turn" | E (`stayedThisTurn`, as its `not`) |
| `self:own-turn` | flag | the turn in progress is theirs | in a turn | now | "on their own turn" · "outside their own turn" | E (`whenUse: outOfTurn`, as its `not`) |
| `target:is:origin` | relation | this target is the Effect's origin | R1 R2 D | target | "against Nari" · "against any creature but Nari" | S Hide (Tier 3) (decision 6) |
| `target:is:aim` | relation | this target is the creature the Effect is aimed at | R1 R2 D | target | "against Goblin A" (on an item: "against the creature it is aimed at") | S Boss Punch (Boon), Feint (Boon), Needling Word (Boon), Heckle (Doomed) |
| `user:is:self`, `target:is:self` | relation | the bearer is the one who does it / it is done to | D, and stage 7 | target | "from their own Action" · "from another creature's"; "against them" | S Unburnt; R nine Reactions |
| `action:targets:origin`, `action:targets:aim` | relation | the Action's targets include that creature, whatever the others (unknown with no target) | R1 R2 U2 | roll | "whose targets include Nari" · "against any creature other than Nari" | S Provoked; S the endings of the three Boons and of Heckle (Doomed) |
| `target:mark:<slug>`, `user:mark:<slug>` | flag | it carries the bearer's mark of that kind | R1 R2 D, stage 7 | target | "against the creature they Judged" | W Mark Quarry; R Shield of Faith, Bear the Blow, Judge |
| `target:tag:<slug>`, `user:tag:<slug>` | flag | it has that Tag (a creature the bearer Judged counts as Profane) | R1 R2 D, stage 7 | target | "against a Profane creature" | W Divine Power; E (`tags`); R Goblin Shriek |
| `target:distance`, `user:distance` | number | squares from the bearer; in a movement, the least over the squares it passes | C, stage 7 | target | "within 5 squares"; `atMost 1`: "adjacent to them" | W Kindled Wrath, Thrill of the Kill; E (`allyWithin`); R ten Reactions |
| `X:ally`, `X:enemy` (`target`, `user`) | flag | its side, seen from the bearer | stage 7 | target | "an ally's" / "an enemy's"; "an ally" / "an enemy" | R twelve Reactions |
| `user:hears:self` | relation | it can hear the bearer | stage 7 | target | "that can hear them" | R Heckle |
| `self:threatens:target` | relation | the bearer threatens it | stage 7 | target | "they threaten" | R Take the Opening |
| `target:becomes:bloodied` / `:strained` / `:down` | flag | this damage puts it in that state (it wasn't before) | D (a Reaction's Interrupt reads "would", its Trigger "did") | target | "that makes it Bloodied" | R Take the Opening, Dying Flare |
| `action:trait:<slug>` | flag | the Action in play has that trait | R1 R2 U1 U2 | roll | "[Melee] Actions" in the head; else "with a [Melee] Action" · ", not [Divine]" | S Prone, Pressed, Take Aim, Shifting Aim, Dirty Fighting, Fireblood, Immobilized, the three Boons, Staggered's copy |
| `action:name:<slug>` | flag | it is that Action, by the book's name (a Basic Action or any other) | R1 R2 U1 U2 | roll | "their Shove" · "any Action but Shove"; in a block: "except Crawl and Stand" | S Cornered, Buff Coat, Hide (Tier 3), Prone, Immobilized, the three card lines; W Lean and Loose |
| `action:ap` | number | the AP printed on the Version used | R1 R2 U1 U2 | roll | "of 2 AP or more"; `equals`: "its 1 AP Version" | W Lean and Loose, Roving Judgment (`fromAp`) |
| `action:paid` | number | the AP this use cost, after every cost change | U2 | roll | "that costs 2 AP or more" | S Fireblood (decision 4) |
| `action:frequency:<slug>` | flag | its Frequency (`at-will`, `turn`, `round`, `encounter`, `daily`) | U1 U2 | roll | "a Round Action" | S Staggered's copy; R Heckle |
| `action:reaction` | flag | this use is a Reaction | U1 U2 | roll | "a Reaction" · "that isn't a Reaction" | S Staggered's copy; R Heckle |
| `action:with-release` | flag | a Blood release went into this use | U2 | roll | "that a release went into" · "unless a release went into it" | S Fireblood |
| `action:tier` | number | the Tier this target got | stage 7, and stage 8's Effect rows | roll | "on a Tier 3"; `atLeast 2`: "on a Tier 2 or 3" | R Slip Aside, Catch the Blade, Steel Rebound |
| `source:trait:<slug>` | flag | the Action this Save or this damage comes from has that trait | a Save's R1 R2, D | roll | "against [Magical] Actions"; damage: "from [Fire, Spell] Actions" · ", not from…" | S Unbound Mind, Unburnt; R Stone Blood, Bulwark of Faith, Shield of Faith, Drop & Absorb |
| `source:tier` | number | the Tier that Action got on this target | D | roll | "from a Tier 3" | R Take the Opening |
| `roll:save`, `roll:check` | flag | the roll is a Save / a Check (Initiative included) | R1 R2 | roll | "their Saves", "their Checks" | S Unbound Mind (its rule and its ending); E (`__check`) |
| `roll:skill:<slug>` | flag | a Check with that skill | R1 R2 | roll | "their Stealth Checks" | S Gothic Harness |
| `weapon:property:<slug>` | flag | the weapon it is used with has that property | R1 R2 U1 U2 | roll | "with a Light weapon" | S Dirty Fighting; W Heavy Blows |
| `damage:pool:<slug>` | flag | that pool (`vigor`, `resolve`) takes some of it | D | roll | "that deals Vigor damage" | E (`onlyDamage`); R Blood for Blood, Drop & Absorb |
| `damage:subtype:<slug>` | flag | it holds damage of that subtype | D | roll | "that deals Holy damage" | W Divine Power; E |
| `cause:ap`, `cause:tier` | number | the AP of the Version that gave it; the Tier it got on this creature (a Zone has none) | all, on an applied Effect or a row | now | "from the 3 AP Version"; "from a Tier 3" | S Burning Ground (`cause:ap`); E |
| `cause:trait:<slug>` | flag | that Action had the trait | same | now | "from a [Fire] Action" | E (`context:trait`) |

**Names kept free** (none is built; each is a new option, told to Lucas when its card comes):

- **Creatures:** `X:down` and the other Health States · `X:rank:<slug>`, `X:minor` · `X:in-zone:<slug>` · `self:last-strike:<trait>` (**Blade and Bow** is written in `archer.json` and can't be stored without it: first in line).
- **The event:** `action:critical` · `action:mark:<slug>` ("the Action that places that mark": Roving Judgment) · `roll:attribute:<slug>`, `roll:attribute-action`, `roll:ending-save` (Venom) · `weapon:group:<slug>`, `weapon:mastery`, `weapon:is:host` · `damage:amount` · `cause:reaction`, `cause:stretch:<slug>` (Overcast).
- **Plainly coming, not designed:** a subject for another Effect ("end one effect that is [Woven]") · what the creature holds and wears · counts ("two or more enemies adjacent") · Guard, AP and Rally Points left · flanking, Engaged, Hidden and Cover as relations.

**Words.** Each entry gives a head form, a clause, a `why` and their `not`. The sentence heads for a block, an ending, a row, a damage rule and a Trigger, and the joins (a `user` term with `source` terms: "from their own [Fire, Spell] Actions") are written in stage 5 from a before-and-after table Lucas reads first (section 6).

## 4. Every shipped rule, before and after

"As today" means no change in play. Every change in play is in 4.6, each tied to a decision.

### 4.1 The 29 rules whose test changes form

| Host · rule | Before | After |
|---|---|---|
| Daunted r1 | `{kind:"act", bb:{on:true, banes:1}, gate:{sees:true}}` | `{ruleType:"rolls", whoseRolls:"theirs", boonsAndBanes:{banes:1}, when:["self:sees:origin"]}` |
| Daunted r2 | `{kind:"limit", moveDir:"closer", gate:{sees:true}}` | `{ruleType:"limits", movement:{direction:"closerToOrigin", is:"difficultTerrain"}, when:["self:sees:origin"]}` |
| Immobilized r2 | `{kind:"limit", blockActions:{on:true, traits:["move"], basic:["safeMovement"], exceptBasic:["breakFree"]}, blockDrag:true}` | two rules: `{ruleType:"limits", blocksActions:true, when:[{or:["action:trait:move","action:name:evade"]}, {not:"action:name:break-free"}]}` and `{ruleType:"limits", cantWillinglyMove:true}` |
| Prone r4 | the same block, `exceptBasic:["crawl","stand","breakFree"]` | `{ruleType:"limits", blocksActions:true, when:[{or:["action:trait:move","action:name:evade"]}, {not:{or:["action:name:crawl","action:name:stand","action:name:break-free"]}}]}` |
| Prone r1 | `{kind:"act", filter:{any:["melee"]}, bb:{on:true, banes:1, name:"field"}}` | `{ruleType:"rolls", whoseRolls:"theirs", boonsAndBanes:{banes:1, named:"field"}, when:["action:trait:melee"]}` |
| Prone r2, r3 | `{kind:"act", dir:"against", filter:{any:["melee"]}, bb:{on:true, boons:1, name:"field"}}`; r3: `ranged`, `banes:1` | `{ruleType:"rolls", whoseRolls:"againstThem", boonsAndBanes:{boons:1, named:"field"}, when:["action:trait:melee"]}`; r3: `banes:1`, `["action:trait:ranged"]` |
| Pressed | `{kind:"act", filter:{all:["strike"]}, bb:{on:true, banes:1, name:"pressure", byValue:true}}` | `{ruleType:"rolls", whoseRolls:"theirs", boonsAndBanes:{banes:1, named:"pressure", timesValue:true}, when:["action:trait:strike"]}` |
| Provoked | `{kind:"act", vs:"notorigin", bb:{on:true, banes:1, byValue:true}}` | `{ruleType:"rolls", whoseRolls:"theirs", boonsAndBanes:{banes:1, timesValue:true}, when:[{not:"action:targets:origin"}]}` |
| Staggered | `{kind:"limit", chosen:true}`; applied: `noReactions:"all"`, or `blockActions` with `freqs:["round"]` or `traits:[x]` | `{ruleType:"limits", chosenWhenApplied:true}`; applied: `{ruleType:"limits", blocksActions:true, when:["action:reaction"]}`, or `["action:frequency:round"]`, or `["action:trait:<x>"]` |
| Boss Punch (Boon) | `{kind:"act", filter:{all:["strike"]}, vs:"target", uses:"next", bb:{on:true, boons:1, byValue:true}}` | `{ruleType:"rolls", whoseRolls:"theirs", nextRollOnly:true, boonsAndBanes:{boons:1, timesValue:true}, when:["action:trait:strike","target:is:aim"]}` |
| Feint (Boon); Needling Word (Boon) | the same without `uses`; Needling Word: `all:["weapon"]` | the same without `nextRollOnly`; Needling Word: `"action:trait:weapon"` |
| Heckle (Doomed) | `{kind:"act", vs:"target", bb:{on:true, doomed:true}}` | `{ruleType:"rolls", whoseRolls:"theirs", boonsAndBanes:{doomed:true}, when:["target:is:aim"]}` |
| Hide (Tier 3) | `{kind:"act", filter:{any:["__name:seek","__name:point-out"]}, vs:"origin", bb:{on:true, banes:1}}` | `{ruleType:"rolls", whoseRolls:"theirs", boonsAndBanes:{banes:1}, when:[{or:["action:name:seek","action:name:point-out"]}, "target:is:origin"]}` (decision 6; as today it would be `"action:targets:origin"`) |
| Take Aim r1, r2 | `{kind:"act", filter:{all:["ranged","strike"]}, bb:{on:true, boons:1}}`; r2: `ign:{on:true, range:"one"}` | `{ruleType:"rolls", whoseRolls:"theirs", boonsAndBanes:{boons:1}, when:["action:trait:ranged","action:trait:strike"]}`; r2: `ignores:{rangeBanes:"one"}` |
| Unbound Mind | `{kind:"act", filter:{all:["__save"]}, from:["magical"], bb:{on:true, favored:true}}` | `{ruleType:"rolls", whoseRolls:"theirs", boonsAndBanes:{favored:true}, when:["roll:save","source:trait:magical"]}` |
| Dirty Fighting r1 | `{kind:"act", filter:{all:["weapon","__light"]}, uses:"round", dmg:{on:true, list:[{dice:"[Boons]d4!", pool:"M", sub:"Ps", tiers:[1,2,3]}]}}` | `{ruleType:"rolls", whoseRolls:"theirs", oncePer:"round", extraDamage:[{dice:"[Boons]d4!", pool:"M", subtype:"Ps", tiers:[1,2,3]}], when:["action:trait:weapon","weapon:property:light"]}` |
| Shifting Aim r1 | `{kind:"act", filter:{all:["ranged","strike"]}, bb:{on:true, boons:1, name:"field"}, gate:{turnMove:"movedSinceStrike"}}` | `{ruleType:"rolls", whoseRolls:"theirs", boonsAndBanes:{boons:1, named:"field"}, when:["action:trait:ranged","action:trait:strike","self:moved-since-strike"]}` |
| Cornered (Orc Warrior) | `{kind:"act", filter:{basic:"shove"}, bb:{on:true, boons:1}, gate:{selfState:"bloodied"}}` | `{ruleType:"rolls", whoseRolls:"theirs", boonsAndBanes:{boons:1}, when:["action:name:shove","self:bloodied"]}` |
| Buff Coat r2 | `{kind:"act", filter:{any:["__name:break-free","__name:tumble"]}, bb:{on:true, boons:1}}` | `{ruleType:"rolls", whoseRolls:"theirs", boonsAndBanes:{boons:1}, when:[{or:["action:name:break-free","action:name:tumble"]}]}` |
| Gothic Harness r4 | `{kind:"act", filter:{any:["__skill:stealth"]}, bb:{on:true, banes:1}}` | `{ruleType:"rolls", whoseRolls:"theirs", boonsAndBanes:{banes:1}, when:["roll:skill:stealth"]}` |
| Fireblood r2 | `{kind:"moment", trigger:"afterAction", do:"grantEffect", fx, fxName, filter:{all:["fire","spell"]}, minAp:2, oncePerTurn:true, valMode:"increase", val:1, valMax:3, notOnRelease:true}` | `{ruleType:"atMoment", moment:"afterAction", does:"givesEffect", effect:{uuid:"C.effects.Fireblood", name:"Fireblood"}, effectValue:{how:"raiseBy", amount:1, max:3}, oncePer:"turn", when:["action:trait:fire","action:trait:spell", {atLeast:["action:paid",2]}, {not:"action:with-release"}]}` |
| Unburnt | `{kind:"value", stat:"resist", rw:"immune", rwSub:"Fi", own:{on:true, traits:["fire","spell"]}}` | `{ruleType:"stats", stat:"immunity", subtype:"Fi", when:["user:is:self","source:trait:fire","source:trait:spell"]}` |
| Sworn Blade | `{kind:"modact", mode:"basicLine", lineText:"You can Slide the target 1.", gate:{targetState:"strained"}}` | `{ruleType:"changesAction", what:"basicActionLine", cardLine:"strained", line:"…", when:["action:name:basic-attack"]}` |
| Steady Draw | the same with `extraD:1, spendAp:1, spendDice:"2dE"`, `targetState:"strainedBefore"` | the same with `cardLine:"strainedBefore", extraDice:1, spendAp:1, spendForDice:"2dE"` |
| Low Blow | the same with `againOf:"Dirty Fighting"`, `targetState:"eitherBefore"` | the same with `cardLine:"eitherBefore", secondUseOf:"Dirty Fighting"` |
| Take the Opening (its own rule) | `{kind:"act", filter:{all:["__name:take-the-opening"]}, bb:{on:true, boons:1}}` | `{ruleType:"rolls", whoseRolls:"theirs", boonsAndBanes:{boons:1}}`: no `when`; an Action's rule is read only for its own roll |

### 4.2 The 54 rules with no test (renames only; all as today)

| Host · rule | Before | After |
|---|---|---|
| Blinded r1; Half-Blinded | `{kind:"sense", sight:"none"}`; `"obscured"` | `{ruleType:"senses", sight:"cantSee"}`; `"obscured"` |
| Blinded r2; Squeezing r2 | `{kind:"limit", allTerrainDifficult:true}` | `{ruleType:"limits", allTerrainDifficult:true}` |
| Dazed | `{kind:"ap", mode:"loseNow", byValue:true, maxDelta:false, carryToRegain:true}` | `{ruleType:"actionPoints", how:"losesNow", amount:1, timesValue:true, restFromNextRegain:true}` |
| Quickened | `{kind:"ap", byValue:true, endAfterSpend:true}` | `{ruleType:"actionPoints", how:"moreAtTurnStart", amount:1, timesValue:true}` (`endAfterSpend` isn't read in this mode: dropped) |
| Slowed | `{kind:"ap", mode:"regain", amount:"-1", byValue:true, endAfterSpend:true}` | `{ruleType:"actionPoints", how:"regainsLess", amount:1, timesValue:true, endsAtTurnEnd:true}` |
| Empowered | `{kind:"act", emp:{on:true, emp:1}}` | `{ruleType:"rolls", whoseRolls:"theirs", empowered:{amount:1}}` |
| Imperiled r1; Squeezing r1 | `{kind:"act", bb:{on:true, doomed:true}}` | `{ruleType:"rolls", whoseRolls:"theirs", boonsAndBanes:{doomed:true}}` |
| Vulnerable | `{kind:"act", dir:"against", bb:{on:true, boons:1, byValue:true}}` | `{ruleType:"rolls", whoseRolls:"againstThem", boonsAndBanes:{boons:1, timesValue:true}}` |
| Gang Up | `{kind:"act", ign:{on:true, flankAny:true}}` | `{ruleType:"rolls", whoseRolls:"theirs", flanksWithAnyAlly:true}` |
| Grabbed r1 | `{kind:"grant", item:"C.conditions…", itemName:"Immobilized", itemType:"effect"}` | `{ruleType:"grants", effect:{uuid:"C.conditions.Immobilized", name:"Immobilized"}}` |
| Grabbed r3; Afterglow r2; Imperiled r2; Squeezing r3 | the same for Vulnerable with `valued:true`; Imperiled: `val:3`; Squeezing: `valMode:"halfLevel"` | `{ruleType:"grants", effect:{…"Vulnerable"}, effectValue:{how:"atLeast", amount:1}}`; `amount:3`; `{how:"halfLevel"}` |
| Grabbed r2; Immobilized r4; Prone r6, r7 | `{kind:"grant", item, itemName:"Break Free", itemType:"action", amode:"offers"}`; Prone: Stand, Crawl | `{ruleType:"grants", action:{uuid:"C.actions.Break Free", name:"Break Free"}, actionAs:"offer"}`; Stand, Crawl |
| Slip Away (Interact) | `{kind:"grant", itemName:"Interact", itemType:"action", amode:"uses", wait:true}` | `{ruleType:"grants", action:{name:"Interact"}, actionAs:"uses", askOnHud:true}` |
| Judge (its own rule) | `{kind:"grant", itemName:"Judge", itemType:"action", when:"enc"}` | `{ruleType:"grants", action:{name:"Judge"}, actionAs:"known", moment:"encounterStart"}` |
| Grabbed r4; Immobilized r3; Leaning; Prone r5 | `{kind:"core", behavior:"heldInReach"}`; `"forcedMoveLock"`; `"cornerPeek"`; Prone: `{kind:"core"}` | `{ruleType:"coreBehavior", behavior:"heldInReach"}`; …; Prone: `behavior:"lowPosture"`, now written |
| Hindered; Immobilized r1 | `{kind:"value", stat:"speed", val:"floor(speed/2)", mode:"set"}`; `val:"0"` | `{ruleType:"stats", stat:"speed", amount:"floor(speed/2)", countsAs:"setTo"}`; `amount:0` |
| Gothic Harness r3 | `{kind:"value", stat:"speed", val:"-1", mode:"inc"}` | `{ruleType:"stats", stat:"speed", amount:-1, countsAs:"increase"}` |
| Riled; Winded | `{kind:"value", stat:"attribute", val:"-1", byValue:true, attrs:["mind","appeal"]}`; `["body","instinct"]` | `{ruleType:"stats", stat:"attributes", attributes:["mind","appeal"], amount:-1, timesValue:true}`; `["body","instinct"]` |
| Raised Shield | `{kind:"value", which:"armor", byValue:true}` | `{ruleType:"stats", stat:"defense", defense:"armor", amount:1, countsAs:"bonus", timesValue:true}` |
| Rooted Line; Gothic Harness r1 | `{kind:"value", which:"steadiness", val:"2", mode:"inc"}`; Gothic: no `val` | `{ruleType:"stats", stat:"defense", defense:"steadiness", amount:2, countsAs:"increase"}`; `amount:1` |
| Cinder Mantle r1, r2 | `{kind:"value", stat:"guard", val:"2 + @origin.pow"}`; `{stat:"resist", rwSub:"Fi", rwVal:"2 + @origin.pow"}` | `{ruleType:"stats", stat:"guard", amount:"2 + @origin.pow"}`; `{ruleType:"stats", stat:"resistance", subtype:"Fi", amount:"2 + @origin.pow"}` |
| Brigandine; Gambeson; Buff Coat r1; Gothic Harness r2 | `{kind:"value", stat:"resist", rwSub:"Pi", rwVal:2}`; `"Bl"`, 2; `"Sl"` with no value, twice | `{ruleType:"stats", stat:"resistance", subtype:"Pi", amount:2}`; `"Bl"`, 2; `"Sl"`, `amount:1`, twice |
| Lingering | `{kind:"moment", dmg:"1", pool:""}` | `{ruleType:"atMoment", moment:"turnEnd", does:"damage", dice:"1"}` |
| Fireblood r1 | `{kind:"moment", trigger:"encStart", do:"grantEffect", fx, fxName:"Fireblood"}` | `{ruleType:"atMoment", moment:"encounterStart", does:"givesEffect", effect:{uuid:"C.effects.Fireblood", name:"Fireblood"}}` |
| Kindled Wrath; Thrill of the Kill; Swing and a Miss | `{kind:"moment", trigger:"allyState", do:"escalation"}`; `"damagedDown"`; `"enemyStrikeMiss"` with `once:"encounter"` | `{ruleType:"atMoment", moment:"allyBloodiedOrDown", does:"raisesEscalation"}`; `"damagedEnemyGoesDown"`; `"enemyMissesStrike"` with `oncePer:"encounter"` |
| Dirty Fighting r2; Shifting Aim r2 | `{kind:"modact", mprop:"light", mval:5}`; `{kind:"modact", mval:5}` | `{ruleType:"changesAction", what:"startingMastery", masteryProperty:"light", masteryValue:5}`; `"projectile"`, now written |
| Feinted (Critical) | `{kind:"limit", noReactions:"vsOrigin"}` | `{ruleType:"limits", cantReactToOrigin:true}` |
| Light Step | `{kind:"limit", ignoreDifficultTerrain:true, noMoveReactions:true}` | `{ruleType:"limits", ignoresDifficultTerrain:true, movementTriggersNoReactions:true}` |
| Never the Same Way Twice; Drifting (Grave Wisp) | `{kind:"limit", noActionReactions:true}`; `{passCreatures:true, noCreatureDt:true}` | `{ruleType:"limits", actionsTriggerNoReactions:true}`; `{passesThroughCreatures:true, creaturesNotDifficultTerrain:true}` |
| Afterglow r1 | `{kind:"sense", light:{on:true, bright:2, alpha:0.2, anim:"sunburst", aspeed:2, aint:3}}` | `{ruleType:"senses", light:{bright:2, alpha:0.2, animation:{type:"sunburst", speed:2, intensity:3}}}` |
| Stone-Sense | `{kind:"sense", grant:{name:"Lesser Tremorsense", gives:"obscured", range:4, needs:"ground"}}` | `{ruleType:"senses", givesSense:{name:"Lesser Tremorsense", perceivesAs:"obscured", range:4, needs:"ground"}}` |

### 4.3 Endings (39 parts on 28 hosts) and "if applied again"

| Hosts | Before | After |
|---|---|---|
| Afterglow, Cinder Mantle, Hide (Tier 3), Raised Shield, Rooted Line, Slip Away (Interact) | `time:{on:true}` | `duration:{until:"rounds", rounds:1}` |
| Boss Punch, Feint, Needling Word (Boons), Feinted (Critical), Heckle (Doomed), Light Step, Never the Same Way Twice, Take Aim, Unbound Mind | `time:{on:true, mode:"eot"}` | `duration:{until:"endOfTurn"}` |
| Burning Ground, Cinder Stride, Covering Fire (2); Consecrated Ground (3) | `time:{on:true, mode:"rounds", rounds:2}` | `duration:{until:"rounds", rounds:2}` |
| Crack the Ground, Fireblood, Stoked | `time:{on:true, mode:"encounter"}` | `duration:{until:"endOfEncounter"}` |
| Daunted, Grabbed, Provoked, Fireblood, Stoked | `down:{on:true}, originState:{on:true}` | `originBecomes:["down"]` |
| Imperiled, Leaning, Take Aim; Cinder Mantle; Burning Ground | `leave:{on:true}`; `higherGuard:{on:true}`; `recast:{on:true}` | `theyLeaveSquare:true`; `theyGainHigherGuard:true`; `originPlacesAgain:true` |
| Lingering | `save:{on:true, attr:"bodyinstinct", dcValue:13, when:"shakeOff", t2:"halfEnd"}`; `lifecycle:{stacking:"perSubtype"}` | `save:{attribute:"betterOfBodyInstinct", dc:13, rolled:"withShakeOff", onTier2:"halvedAndEnds"}`; `ifAppliedAgain:{stacking:"onePerSubtype"}` |
| Boss Punch (Boon), Feint (Boon); Needling Word (Boon) | `action:{on:true, filter:{all:["strike"]}}`, and the creature added when applied | `theyUseAction:{when:["action:trait:strike","action:targets:aim"]}`; `"action:trait:weapon"` |
| Heckle (Doomed) | `action:{on:true, filter:{all:["__roll"]}}`, and the creature added when applied | `theyRoll:{when:["action:targets:aim"]}` |
| Unbound Mind | `action:{on:true, filter:{all:["__save"]}}` | `theyRoll:{when:["roll:save"]}` |
| Never the Same Way Twice | `action:{on:true, after:true}` | `theyUseAction:{lastsThroughIt:true}` |

A Zone's Ends also stop storing the eight parts that are off.

### 4.4 Zone rows (8 on 5 Zones; all as today)

| Zone | After (`inside`) |
|---|---|
| Burning Ground (`area:"fromAction"`, emanation 2) | `[{row:"hazardousTerrain", affects:"everyone", alsoOrigin:true, patterns:["entering","turn"], damage:[{dice:"2 + 1d6!", pool:"B", subtype:"Fi"}]}, {row:"difficultTerrain", affects:"everyone", alsoOrigin:true, when:[{equals:["cause:ap",3]}]}]` (was `when:["context:ap:3"]`) |
| Cinder Stride (Trail) (`area:"setHere"`, trail 1) | `[{row:"hazardousTerrain", affects:"everyone", alsoOrigin:true, patterns:["entering","turn"], damage:[{dice:"2", pool:"B", subtype:"Fi"}]}]` |
| Consecrated Ground | `[{row:"difficultTerrain", affects:"enemies"}, {row:"gainsGuard", affects:"allies", alsoOrigin:true, amount:"@origin.pow + 2"}]` |
| Covering Fire | `[{row:"hazardousTerrain", affects:"enemies", patterns:["entering","turn","movement"], damage:[{dice:"2 + @origin.wpn", pool:"B", subtype:"W"}]}, {row:"difficultTerrain", affects:"enemies"}]` |
| Crack the Ground | `[{row:"difficultTerrain", affects:"everyone", alsoOrigin:true}]` |

### 4.5 The 21 Reactions (stage 7; shown so the facts are proven, not approved here)

The event names are a draft (decision 9). Each `when` is what today's moment name, `MOMENTS` entry and `moment*` fields test.

| Reaction · event | `when` |
|---|---|
| Backhand, Slip Away · a turn ends | `["user:enemy", {atMost:["user:distance",1]}]` |
| Rebuke · a creature moves; Snap Shot · a creature would enter an adjacent square | `["user:enemy", {atMost:["user:distance",2]}]`; `["user:enemy"]` |
| Heckle · an Action would be used | `["user:enemy", {or:["action:frequency:round","action:frequency:encounter"]}, {not:"action:reaction"}, "user:hears:self", {atMost:["user:distance",5]}]` |
| Shield Wall · an Action picks its targets | `["action:trait:strike", "target:ally", {atMost:["target:distance",1]}]`; **the card adds** `"self:effect:raised-shield"` |
| Slip Aside · a roll gets its Tier | `["action:trait:strike", "target:is:self", {atMost:["action:tier",2]}]` |
| Catch the Blade, Steel Rebound · a roll gets its Tier | `["action:trait:melee", "action:trait:strike", "target:is:self", {atLeast:["action:tier",2]}]` |
| Bulwark of Faith · damage would land | `["user:enemy", "source:trait:strike", "target:ally", {atMost:["target:distance",5]}]` |
| Shield of Faith · damage would land | `["user:mark:judge", "source:trait:strike", "target:ally", {atMost:["target:distance",5]}]` |
| Bear the Blow · damage would land | `["target:mark:bound", {atMost:["target:distance",1]}]` |
| Drop & Absorb · damage would land | as built: `["user:enemy", "source:trait:strike", {or:["target:ally","target:is:self"]}, "damage:pool:vigor"]`; **the card:** `["source:trait:strike", "target:is:self", "damage:pool:vigor", {not:"self:condition:prone"}]` |
| Dying Flare · damage would land | `["target:is:self", "target:becomes:down"]` |
| Blood for Blood · damage landed | `["target:is:self", "damage:pool:vigor", "self:bloodied"]` |
| Stone Blood · damage landed | `["target:is:self", "source:trait:melee", "source:trait:strike"]` |
| Take the Opening · damage landed | `["user:ally", "source:trait:strike", "target:enemy", "self:threatens:target", {or:["target:becomes:bloodied","target:becomes:strained", {equals:["source:tier",3]}]}]` |
| Goblin Shriek · a creature goes Down | `["target:ally", "target:tag:goblin", {atMost:["target:distance",6]}]` |
| Judge (0R) · a creature goes Down | `["target:mark:judge"]` (read from just before the event) |
| Rooted Line · Forced Movement would move a creature | `[{or:["target:is:self", {and:["target:ally", {atMost:["target:distance","reach"]}]}]}]` |
| Unbound Mind · a Save would be made | `["target:is:self", "source:trait:magical"]` |

### 4.6 Every change in play (none is silent)

| # | Card or rule | Today | New | Decided by |
|---|---|---|---|---|
| 1 | Daunted (both rules), Provoked, put on with no origin (a macro or a drop; the token HUD already asks) | Daunted's Bane counts; Provoked's Banes count against everyone | off ("names its origin and has none"), said on the creature | decision 8 |
| 2 | Hide (Tier 3), a Seek at several creatures | 1 Bane on the whole roll once the hider is among the targets | 1 Bane on the hider's line only | decision 6 |
| 3 | Fireblood | reads the AP paid | the same (`action:paid`); the printed AP only if you choose it | decision 4 |
| 4 | Sworn Blade, Steady Draw, Low Blow | the line sits in its card slot | the same (`cardLine`); a tested line only if you choose it | decision 3 |
| 5 | Drop & Absorb | also opens when an ally anywhere takes an enemy Strike's Vigor damage; "while you aren't Prone" isn't tested | the card's Trigger | decision 7 (read from the code; not run) |
| 6 | Shield Wall | offered with no shield raised | "while your shield is raised" tested | decision 7 (not run) |
| 7 | Vulnerable at a Save Action | read from its status, the one case the book names | the same, unless decision 5 makes every `againstThem` rule count | decision 5 |
| 8 | A rule that names an Action (Cornered) or a creature (Feint (Boon) with another target) | no chip on the other rolls | an n/a chip with its reason, switchable, as Buff Coat's shows today | decision 8 |
| 9 | Every sentence, hover text and "why not" on the 56 hosts | `FACT_WORDS` ("on a [Melee] Action", "while Bloodied") | the dictionary's words | decision 8 (you read the table first) |
| 10 | A misspelled term; an NPC without Escalation under an `atMost` | the term is dropped (rule on); Escalation reads 0 | the rule is off with an issue; the comparison is unknown | settled 11; no shipped rule has either |
| 11 | Lingering's end-of-turn damage, every ending | read without their test | read with it; none ships one | settled; nothing changes today |
| 12 | A block and `afterAction` | see the item's raw traits | see the use's traits (the weapon's mode too) | a named exception in the parity test; expected to change no shipped card, proven only when the corpus runs |

Not changes: Immobilized stored as two rules; the Boons' and Heckle (Doomed)'s endings (what the code adds today is now written); Slowed's `amount: 1` (the sign moved into the name).

## 5. What stays code, and why

- **Searches in space:** the nearest square of a movement's path, Line of Effect, Cover, flanking, sneaking Hidden, who a row reaches (`affects`), Rally's range, a movement limit measured from the origin's token. A fact carries the answer for one creature (`target:distance`, `self:sees:origin`); the search is a loop.
- **Going through the targets:** the predicate answers for one target; the reader keeps the loop and the chip ids.
- **State a use changes:** `oncePer`, `nextRollOnly` (spent), `lastsThroughIt` (`inProgress`), a grant's uses left, a duration's count.
- **The events themselves:** a turn, a use, a roll, damage, a state change, every ending that is an event (`originBecomes`, `theyLeaveSquare`…). Only an event's filter is a `when`.
- **What a rule produces:** the AP cost (`toAp`), values, formulas, a `tiers` list, `[Boons]`, stacking, exclusive groups.
- **A card's layout:** `cardLine` (a slot of the Action's card) and the dice it switches.
- **The Save Action's turn-around** (the user's Banes become the savers' Boons; Cover against an area) and, until decision 5, Vulnerable at a Save.
- **Host gating:** worn, wielded, carried, active (`passives.mjs`); the Escalation rung it adds to a passive's rules.
- **The five engine behaviors** (`coreBehavior`), the apply step of `chosenWhenApplied` (it writes the `when`), a granted use's own exclusions (`coverIgnored`), the derived modifiers that are no rule (`derivedMods`).

## 6. The build plan

Version numbers assume nothing else lands first. Each stage is one version with its bump, changelog entry, `to-test.md` entries (each Do names its creature) and the backlog ticks.

| Stage | What | On screen | Only Foundry shows |
|---|---|---|---|
| **0. Paper and probes** (no version) | Your answers to section 7. Probe P (2.9). The picker mockup (2.10). A script writes today's sentence, hover text and "why not" for all 83 rules, 39 endings, 8 rows and 21 Triggers into one table; the new words are added beside them and you read it | nothing | probe P |
| **1. The freeze** (v0.0.745) | The parity corpus and its frozen answers, written once from today's code: every shipped rule, ending, row and Reaction field, the synthetic shapes and the contexts of the engine map's section 4. It records both lists (what matches, what is off and why) and the words. Rename the three other `when`s first (a grant's becomes `moment`; the registry's control spec; `messageWhen`) | nothing | nothing |
| **2. The fact engine, beside the old one** (v0.0.746) | The fact registry (section 3 as data). The three-answer test with its miss (term, class, words). One fact builder for every point. A resolver for the facts of the rule's own Effect (`origin`, `cause`, `aim`, `self:sees:origin`: lazy, cached for one use). The slug table. `compileWhen` (today's fields to terms). Parity: old matcher = new test on every corpus pair | nothing | nothing |
| **3. The readers move** (v0.0.747, and v0.0.748 if it must be split) | Family by family onto the compiled terms, stored data unchanged: rolls (with the three classes and each target tested); endings; `afterAction` and the release preview; Resistance; blocks; rows; `changesAction`; end-of-turn damage through `rulesOfKind`. The named exceptions are 4.6's rows 1, 2, 8, 10, 11, 12, each only if decided | the n/a chips of row 8 | two targets in the roll dialog (Feint (Boon); Hide (Tier 3)); a drag under Daunted; performance of a use |
| **4. The breaking version** (next) | Stored `when` and every renamed key at once, from one key map; `content.mjs`, `book/cards` (9 files) and the tests rewritten once; sparse storage by 2.9; `ruleIssues`; the compiler, the old matchers and the old fields deleted. The old editor keeps working: its paths renamed, its filter box, gate fold and a row's "Only" replaced by the read-only sentence of the `when`. **Breaks old worlds: a new world** | conditions are read-only in the editor until stage 6 | every save path (2.9); a placed Zone; a token's light; an applied Effect edited in play |
| **5. The words** (next) | The sentence builders for every head (a roll rule, a block, an ending, a row, a damage rule), the joins, the hover texts rebuilt, from the table read in stage 0 | every sentence | the roll dialog's reasons, the chat lines |
| **6. The editor, layout D** (five versions) | `architecture.md` section 6 as written, on the final shape, with 2.10's condition parts in the first of them | the new editor | as `architecture.md` lists |
| **7. Reactions** (own approval) | A Reaction's `trigger { event, when }` and `reactsTo`, one list of events shared with `atMoment` and a grant's `moment`, the facts marked R, rows 5 and 6 of 4.6 | Triggers as built sentences | every Reaction offered or not, on the map |
| **8. Later, each told to you first** | A `when` on a Version's Effect row and its chips (`\|on:2,3`, `\|vs:held`); the config's keys renamed to the slugs and the damage codes to words (the slug table then goes); the names kept free in section 3 | | |

**Frozen before any reader changes (stage 1):**

- **Answers:** `filterMatches` (both copies), `matches`, `afterActionMatches`, `resistApplies`, `actionEndMatches`, `originOk`, `blockingEffect`, `insideFor`, `gateWhyNot`.
- **Lists:** `modifierList` (with and without the dropped ones: ids, `match`, the reason), `collectBonuses` for each Tier, `bonusesNotNow`, `ignoredBy`, `basicLineRules`, `effectiveAp`, `offersOf`.
- **Words:** `sentence`, `endsSentence`, `gateClause`, `hoverCardText`.
- Every intended difference is a named exception with its reason; anything else that differs fails.

**Deleted in stage 4:**

- `fxrules.mjs`: `normFilter`, `filterMatches`, `filterText`, `filterGroups`, `afterActionMatches`, `resistApplies`, `normGate` and the typed half of `gateTerms`, `factsFromCtx`, the `targetAsLine` flag.
- The readers: `matches`, `ruleMatches`, `predText`, `againstOk` (no caller), the second and third `filterMatches`, `predOf`, `attrsOk`, `originOk`, `reactionsOff`, the list logic of `blockingEffect`, `strikeHookChipsFor`, `stateBoonChips`.
- The `__` markers in `rollsource.mjs`, `inline.mjs` and `actor-sheets.mjs`; `withVsTarget` and the ending's creature added in `createEffect`; Prone's basics in `actions.mjs:660-664`; the passives' `minEscalation` layer; every key of 2.2's "removed" list.

**Tests to add** (numbers checked for gaps first):

- The freeze · the truth table of 2.6 (every pair of answers under `not`, `or`, the list) · an invalid term closes its rule · "split this rule".
- The registry (every fact has its needs, class, points and all its words) · one test for each pair of point and fact (the builder fills what the point claims) · the slug table there and back.
- Zero issues over every shipped item, with no allowlist · shipped `when`s in the sentence's order · `replaceDiff`.
- t493 over the pairs of part and family · an Action's rule is read only for its own roll (t489) · t164, t495 and t498 with the new shapes.

**What only Foundry can show** is in the table's last column. I can't run Foundry: probe P and each stage's `to-test.md` entries are yours, or a browser smoke test with the Chrome extension.

## 7. Decisions for Lucas

1. **How the strings are spelled.** Three recommendations you haven't answered: fact strings in kebab-case (`action:name:break-free`) inside camelCase keys; combinators as words; `whoseRolls` stays a key. For the number words, the options are pf2e's `gte` / `lte` / `eq` or `atLeast` / `atMost` / `equals`. *Recommended: kebab-case; `or` / `and` / `not`; `atLeast` / `atMost` / `equals`, because `gte` is the kind of abbreviation the rename removes everywhere else; `whoseRolls` a key.* No change in play.
2. **The names.** Approve or edit 2.2. The ones most likely to be yours to change: `ruleType` and the ten type names; `stat`, `what`, `does` as heads; `cause` for what gave an Effect (was `given-by`: it must be one word to work in a formula; options: `cause`, `giver`, `cast`); `aim` for the creature an Effect is aimed at (was `chosen`, which collides with Staggered's "chosen when applied"; options: `aim`, `against`, `versus`); `source` back beside `action` (settled 10). *Recommended: as written.* No change in play.
3. **A card line's target state: a key or a test.** A key (`cardLine`): Sworn Blade, Steady Draw and Low Blow write their line into the Bloodied / Strained slot of Basic Attack, as today. A test: the line would show only once the target is in that state when the roll is read, which hides Sworn Blade's line until after the damage. *Recommended: the key.* No change in play.
4. **Fireblood: "costs 2 AP or more".** The AP paid (today: a 2 AP Fire spell made to cost 1, or used for free, raises nothing) or the AP printed on the Version (it would). *Recommended: the AP paid, `action:paid`; "costs" is what you pay.* No change in play.
5. **Two rules about Saves.**
   - (a) Is a Shake Off against a spell's Lingering "a Save against a [Magical] Action"? Today no: Unbound Mind doesn't help it. *Recommended: no; a Shake Off has no `source`.* No change in play.
   - (b) Does a "Rolls against them" rule count, turned around, on its bearer's Save against a Save Action? The book names only Vulnerable, and the code reads only Vulnerable, by its status. *Recommended: yes for every such rule (a Boon against them is a Bane on their Save), written as one line in Chapter 1; Vulnerable is then plain data.* In play: a Prone creature would take 1 Field Bane on its Save against a [Melee, Save] Action; nothing else shipped changes.
6. **A test on the target counts for each target.** Chapter 1's Several Targets, applied to every rule. Hide (Tier 3) is the one shipped card it touches: a Seek at three creatures takes its Bane on the hider's line only (today: on the whole roll). *Recommended: yes.*
7. **Two Reactions whose data doesn't do what the card prints** (read from the code; not run). Drop & Absorb opens for an ally's damage too and never tests "while you aren't Prone"; Shield Wall never tests "while your shield is raised". *Recommended: fix both toward the card in stage 7; check them in Foundry first.*
8. **Three small changes to accept, each refusable alone.** (a) An Effect that names its origin and has none is off and says so on the creature (today Daunted's Bane still counts). (b) A rule that names an Action or a creature shows an n/a chip with its reason on the other rolls (Cornered on a Basic Attack: "only Shove"). (c) Every sentence changes its words to the dictionary's; you read the before-and-after table first. *Recommended: yes to the three.*
9. **Reactions and moments: one list of events.** Today a new Reaction tends to add a moment name (`strikeTier12`, `meleeStrikeHit`, `allyStrikeState`…); with `when`, a name and a fact would say the same thing twice. One list of plain events for a Reaction's trigger, `atMoment` and a grant's `moment`, with who and what in `when`, built as stage 7 with its own approval; or keep the named moments and refuse the facts each name already says. *Recommended: one list, built last; until then the nine rule moments keep their names.* No change in play.
10. **The order of the build.** `architecture.md` built the editor first, on today's stored shape; it would then be rebuilt for `when`. *Recommended: section 6: the engine first with nothing on screen, one breaking version that stores `when` and renames everything, then layout D once, on the final shape. The cost: between stages 4 and 6 a rule's conditions are read-only in the editor (they are written in content), and one new world.*

## Assumptions I made

- `whoseRolls`, `countsAs`, `actionAs` and every head are always written (no hidden default); `amount` has no default. This makes some JSON one key longer.
- `cardLine` keeps the Action's `stateLines` slot names; `coreBehavior`'s values and the other key-side values stay the config's keys (settled 5).
- "Can't use Reactions" and "can't use consumables" fold into `blocksActions`; `reactionsOff` must then answer through the block. Parity proves it in stage 3.
- A row is offered only `cause:*` facts in this stage; an Aura row's tests on the creature inside wait for the first Aura card (none ships).
- The Reaction events of 4.5 and the stage 7 field names (`trigger`, `reactsTo`) are drafts.
- The stress test's counts (83, 39, 8, 21) were re-counted from `packs/_source`; its slugs `quarry` and `holy` were not checked against the book.
- Memory notes used: none beyond what CLAUDE.md already states (judge against the whole game).
