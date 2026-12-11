# The fact dictionary: every question a `when` can ask

Draft for Lucas (2026-12-11), agent 1 of 4. Nothing is built. A rule's `when` is a list of facts, all of which must hold. This file says which facts exist, when each can be known, how each is written and how each reads on the sheet.

Sources read: `module/fxrules.mjs` (`predTest`, `gateTerms`, `FACT_WORDS`, `contextFacts`, `filterMatches`, `insideFor`), `module/rulequery.mjs` (`factsOf`, `rulesOfKind`), `module/effects.mjs` (`matches`, `modifierList`), `module/moment.mjs` (`MOMENTS`, `collectReactions`), `module/bonus.mjs` (`actionEndMatches`), `module/condrules.mjs` (`originOk`, `blockingEffect`), the rules of every item in `packs/_source`, `naming-table.md`, `research-inventory.md`, `research-future-effects.md` (rows cited as A1 to J3), `book/research/effect-editors.md`, and the book's Chapters 1, 2, 3, 4, 7, 8.

**Marks.** **S** = shipped data needs it (the card is named). **F** = a future shape needs it (its row in `research-future-effects.md`). **—** = not needed yet: **add only when a card needs it**, told to Lucas and built one at a time.

**Where the drafts change** (each is an open question in section 6): `source:trait:magical` becomes `action:trait:magical` (Q3); `given-by:ap:3` becomes `{ "eq": ["given-by:ap", 3] }` and `escalation` becomes `self:escalation` (Q4); the "against whom" choice and the Reaction's filters join `when` (Q6).

## 1. The evaluation points

A fact is **a state at the moment the rule is read**, never an event. The event is the rule's type, its moment or its ending ("after they use an Action", "at the end of their turn"). So what a `when` can ask depends on the point at which its rule is read.

**The roles are fixed by the event, not by the rule.** `self` is always the creature that has the rule. `user` is always the creature doing the thing (using the Action in play, moving, ending its turn). `target` is always the creature it is done to. They never swap with `whoseRolls`. When a role is the bearer, the rule writes `self` (section 2, rule 9).

| # | Point | Rules read there | Subjects that exist | Not knowable (never offered) |
|---|---|---|---|---|
| R1 | **A roll is built** (the roll dialog, before the dice) | `rolls`, `changesAction` (a line above the Tiers), a Defense in `stats` | `self` `roll` `turn` `encounter`; `action` `weapon` (an Action's roll); `target` (one at a time); `user` (rolls against them); `origin` `given-by` `effect` (the rule is on an applied Effect) | the Tier (`action:tier`), `damage:*`, `target:became:*` |
| R2 | **A roll is resolved** (Tier known, for each target) | extra damage by Tier, riders, a line after the Tiers | R1's, plus `action:tier` | the damage's amount until it is rolled; `target:became:*` |
| D | **Damage** would be dealt (an Interrupt's side) or was dealt (a Trigger's side) | Resistance / Weakness / Immunity, `dealsDamage` moments and grants, damage Reactions | `self` `target` (who takes it) `user` (who deals it: a Zone's or an Effect's origin for its damage) `action` (the Action it comes from: for a Zone or an Effect, the one that placed or gave it) `damage` `turn` `encounter` | before it lands: `target:became:*`. `roll:*` (damage dice aren't a Roll, Chapter 1) |
| U1 | **An Action would be used** (the HUD row, the refusal, `wouldUse`) | `limits` blocks, AP cost changes, `changesAction` | `self` `action` `weapon` `turn` `encounter` | `target` (not chosen yet), `roll:*`, `action:tier`, `action:release` |
| U2 | **An Action was used** | `atMoment afterAction`, the ending "they use an Action" | U1's, plus `action:ap` as paid, `action:targets:*`, `action:release`, `roll:*` (when it rolled) | `target:*` one at a time (the use is one event for all its targets), `damage:*` |
| M | **A Reaction's moment** (`MOMENTS`) | a Reaction's Interrupt or Trigger | `self` (the Reaction's owner), `user` (the triggering creature), `action` (the triggering Action), then by family: damage moments add `target` and `damage` (as D); Strike moments add `target` and, after the roll, `action:tier`; movement and end-of-turn moments have no `target` and no `action` (a turn ending is no Action); "goes Down" moments have `target` (who went Down) and maybe no `user` | what the Reaction itself will roll. The Reaction's own Target line is a choice, not a fact (section 4.5) |
| C | **A state changes** (Bloodied, Strained, Down) | `allyBloodiedOrDown`, `damagedEnemyGoesDown`, `markedGoesDown` | `self`, `target` (whose state changed), `user` (who caused it, if a creature did), `action` and `damage` (if damage did) | `roll:*` |
| T | **A turn starts or ends** (the bearer's) | `actionPoints`, `turnStart` / `turnEnd` moments, End of Turn durations and Saves | `self` `origin` `given-by` `effect` `turn` `encounter` | `action` `roll` `target` `user` `damage` `weapon` |
| N | **A round or an encounter starts or ends** | `encounterStart` moments and grants | `self` `origin` `given-by` `effect` `encounter` | T's list, and `turn` (no turn is in progress) |
| Z | **A Zone or an Aura row is read** (a creature enters, stays, moves inside, leaves; an Aura moves) | the `inside` rows | `given-by` and `origin` (the Zone's), `target` (the creature the row would affect), `self` (an Aura's creature; a Zone has none), `turn` `encounter` | `action` `roll` `damage` `user` (nobody is acting: the row is) |
| A | **An Effect is applied** | "If it's applied again", a value given, `chosenWhenApplied` | `self` (who receives it) `origin` `given-by` `effect` | `roll` `target` `user` |
| S | **Standing** (the sheet, the HUD, a token's senses and light, a grant that lasts) | `stats`, `limits`, `senses`, `aura`, `grants` while it lasts, `coreBehavior` | `self` `origin` `given-by` `effect` `encounter`; `turn` while one is in progress | `action` `roll` `target` `user` `damage` `weapon` |

**An ending** is read at the point of its event: "they use an Action" at U2 (or at R2 for a Save or a Check), a duration at T, a Save at R1.

**A Save at R1.** With `whoseRolls: theirs`, `self` is the creature saving. `user` is the creature whose Action calls for the Save, and `action` is that Action. A Save with no Action behind it (a hazard, an End of Turn Save) has no `action` and no `user`. Shake Off is an Action the saver uses: `action:name:shake-off`.

**How a rule can't ask an impossible question.**

1. **The registry says it.** Each rule type, each ending and each row declares its point (`point: "R1"`). Each fact declares the points that provide it (the "Where" column in section 3).
2. **The editor offers only what exists.** The fact picker lists only the facts of the rule's point. A GM can't pick "the target is Prone" on a rule read at the start of a turn.
3. **A stored fact outside its point is an error in words**, under the rule (`ruleIssues`, architecture 3.2): "Read at the start of their turn: there is no target then." A test runs this over every shipped item, with no allowlist.
4. **Unknown is not false.** Today a missing fact is false, so `{ "not": "target:bloodied" }` passes when there is no target. New rule: a term about a subject that doesn't exist at the point is **unknown**, and a `when` with an unknown term is **closed**, under `not` too. A preview (the sheet, "On this creature now") shows it as "depends on the target: read at the roll" (architecture 3.4).
5. **A standing number never counts a roll-time rule.** A `stats` rule whose `when` names `target`, `user`, `action`, `roll` or `damage` is not in the sheet's number: it is drawn as its sentence ("+1 Armor Defense against Profane creatures") and counted at R1. This is today's `isBase`.

**One target at a time.** `target:*` facts are tested once for each target, and the Boon, Bane or damage goes on that target's line (Chapter 1, Several Targets). Today the gate reads only the first target (`effects.mjs modifierList`, `target0`): the build must fix that.

## 2. The grammar

1. **A fact is `subject:property` or `subject:property:value`.** Two or three parts, never more.
2. **Lowercase kebab-case, singular:** `[a-z0-9-]` in each part. `two-handed`, `break-free`, `moved-since-strike`. The JSON keys around the facts stay camelCase (`whoseRolls`); only the strings inside `when` are kebab-case (Q1).
3. **Subjects are a closed list:** `self`, `target`, `user`, `origin` (creatures); `action`, `roll`, `weapon`, `damage` (the event); `given-by`, `effect` (the Effect the rule is on); `turn`, `encounter` (time). A new subject is an engine change, told to Lucas first.
4. **A flag is a bare fact:** `self:bloodied`, `roll:save`, `turn:own`. A closed set whose members are book terms on their own (the Health States, the roll kinds, the sides) is written bare. An open list takes the value form: `action:trait:fire`, `self:condition:prone`.
5. **A number is a fact with no value, and is read only inside `gte`, `lte` or `eq`:** `{ "gte": ["self:escalation", 2] }`. A number is never written as a third part (`given-by:ap:3` is not a fact). A number that doesn't exist at the point is unknown (rule 4 above), never 0.
6. **A value is the slug of the book's name:** lowercase, every run of other characters becomes one `-`. Traits (`fire`, `two-handed`), Conditions (`half-blinded`, `lingering`), Actions (`break-free`, `basic-attack`, `evade`), skills, Attributes, Tags, damage subtypes (`fire`, not `Fi`), Frequencies, ranks. Where a code key differs today (`twohanded`, `safeMovement`, `basicWeaponAttack`, `bleed`, `Fi`), the fact uses the book's slug and one table maps it.
7. **Never a uuid in a fact.** A link to an item is a key with `{ uuid, name }` (naming table, principle 4). A fact names things the way the book does. A build test checks that every name in a shipped `when` exists.
8. **Combinators:** the list itself is "all of these". `{ "or": [ … ] }` is "at least one". `{ "not": term }` is the only negation: no `non-`, `no-` or `un-` facts, and no opposite pairs (`{ "not": "self:left-square" }`, never `self:stayed`). `{ "and": [ … ] }` exists only inside an `or`. `gte`, `lte`, `eq` take `[number fact, number]`.
9. **One way to say each thing.**
   - When a role is the bearer, write `self`. In a `whoseRolls: theirs` rule `user:` is refused; in an `againstThem` rule `target:` is refused. The test "is it the bearer?" is the one exception (`user:is:self`).
   - A Health State is never a Condition: `self:bloodied`, never `self:condition:bloodied`. A Condition is never an Effect: `self:condition:prone`, never `self:effect:prone`.
   - A list has no duplicates; an `or` or an `and` with one term is written as that term; `{ "not": { "not": x } }` is refused.
   - The normalizer sorts nothing and rewrites nothing: a `when` that breaks a rule here is refused with its reason, so what is stored is what was written.
10. **A relation's value is a role:** `self:sees:origin`, `target:is:origin`, `target:hears:self`. The roles a value can name: `self`, `origin`, `target`, `user`, `chosen` (the creature an applied Effect was applied against; today's `targetUuid`).
11. **Nobody types these.** The editor writes them with pickers; the sheet shows sentences (section 5); the strings appear only in the "{ }" view and in card files.

## 3. The dictionary

"Words" is the clause on the sheet, then its `not` form. The roll dialog's "why it doesn't apply" words and the short chip come from the same entry (today's `FACT_WORDS`: why, sum, clause).

### 3.1 Creatures: `self`, `target`, `user`, `origin`

One list of properties for the four. Each exists where its subject exists (section 1). The words change with the subject:

| Subject | Is | Words | `not` |
|---|---|---|---|
| `self` | the creature that has the rule | "while they're Bloodied" | "while they aren't Bloodied" |
| `target` | the creature the Action, the roll or the damage is against; in a row, the creature inside | "against a Bloodied target" | "against a target that isn't Bloodied" |
| `user` | the creature using the Action in play, when it isn't the bearer | "from a Bloodied creature" | "from a creature that isn't Bloodied" |
| `origin` | the creature that gave the Effect the rule is on (Chapter 1, Rules Language) | "while Nari is Bloodied" | "while Nari isn't Bloodied" |

| Fact | Type | Meaning | Where | Needed by |
|---|---|---|---|---|
| `X:bloodied`, `X:strained` | flag | Its Health State now (Chapter 4). "Now" is the point: at R1 it is "already when the Action is used"; after the damage (D, a line after the Tiers) this damage counts (Effect Timing) | all | S: Cornered (`self`); Sworn Blade, Steady Draw, Low Blow (`target`); Blood for Blood (`self`, at M) |
| `X:down` | flag | Its damage has reached its Health Pool (Desperate, Dying, Shattered or Unconscious) | all | S: the ending "origin goes Down" is an event, not this fact. F: F4 |
| `X:unconscious`, `X:desperate`, `X:dying`, `X:shattered` | flag | That Health State | all | — |
| `X:condition:<slug>` | flag; number in `gte` / `lte` / `eq` (its value, 0 without it) | It has that Condition (Chapter 8's list) | all | F: F1 (Freeze's Overcast "while Slowed"), E5 (Strained raises Provoked). Replaces `hasCond` / `lacksCond` (unused) |
| `X:effect:<slug>` | flag; number as above | It has an applied Effect of that name that is not a Condition (`raised-shield`, `feint-boon`) | all | — (today's `self:effect:<name>`, unused) |
| `X:behavior:<slug>` | flag | It has that `coreBehavior` (`low-posture`, `held-in-reach`…), whatever gives it | all | — (today's `self:core:*`, unused) |
| `X:tag:<slug>` | flag | It has that Tag, or counts as having it for the bearer (a creature you Judged counts as Profane) | `target` `user` | S: Goblin Shriek (`target:tag:goblin`). F: F6 "against a Profane creature", B2. The Tags list isn't written (Chapter 7, tbd) |
| `X:rank:<slug>` | flag | `minion`, `grunt`, `standard`, `elite` | `target` `user` | — |
| `X:minor` | flag | A Minor enemy: a Minion or a Grunt (Chapter 14) | `target` `user` | F: I2 (Sleep, Terror, Gust, Nightmare), F6 |
| `X:ally`, `X:enemy` | flag | Its side, seen from the bearer. The bearer is neither (Rules Language) | `target` `user` | S: Shield of Faith and Bulwark of Faith ("an enemy's [Strike]": `user:enemy`), Take the Opening (`user:ally`) |
| `X:escalation` | number | Its Escalation, 1 to 6 (Chapter 2). A creature with no Escalation: unknown | `self` | S by the book (every Escalation Passive, F5); 0 shipped rules use it today |
| `X:distance` | number | Squares from the bearer | `target` `user` `origin` | S: every Reaction's "within N" (Rebuke 2, Bulwark of Faith 5); `allyWithin`. F: H4 |
| `X:marked` | flag | It carries a mark placed by the bearer, of any kind | `target` `user` | — (today's `vs: marked`, unused) |
| `X:mark:<slug>` | flag | It carries the bearer's mark of that kind (`judge`, `bound`) | `target` `user` | S: Shield of Faith (`user:mark:judge`), Bear the Blow (`target:mark:bound`) |
| `X:is:<role>` | flag | It is that creature: `target:is:origin`, `target:is:chosen`, `user:is:origin`, `user:is:self`, `target:is:self` | `target` `user` | S: Hide (Tier 3) (`target:is:origin`); Feint (Boon), Needling Word (Boon), Boss Punch (Boon), Heckle (Doomed) (`target:is:chosen`); Unburnt (`user:is:self`) |
| `self:sees:<role>` | flag | They perceive it with their Sight: it is Clear or Obscured to them (Daunted, Chapter 8) | wherever `self` and the role exist | S: Daunted, both rules (`self:sees:origin`) |
| `X:hears:self` | flag | It can hear the bearer (Senses) | `target` | S: Heckle |
| `self:threatens:<role>` | flag | The bearer threatens it (Chapter 3, Flanking) | wherever both exist | S: Take the Opening (`self:threatens:target`) |
| `self:moved-since-strike` | flag | They have moved since their last [Strike] this turn | while a turn is in progress | S: Shifting Aim |
| `self:left-square` | flag | They have left their square this turn (Chapter 3). "Hasn't left" is its `not` | while a turn is in progress | — (today's `stayedThisTurn`, unused; Take Aim uses the ending) |

Words for the rows that don't follow the pattern:

- `self:condition:prone` "while they're Prone"; with a value, "while their Slowed is 2 or more". `X:effect:…` "while they have Raised Shield".
- `target:tag:profane` "against a Profane creature"; `target:minor` "against a Minor enemy"; `target:distance` "within 5 squares".
- `target:is:origin` "against Nari" (the origin's name; "against its origin" on an item); `target:is:chosen` "against the creature it was applied against"; `user:is:self` "from their own Action"; `user:mark:judge` "from the creature they Judged".
- `self:sees:origin` "while they see Nari" / "while they don't see Nari"; `self:escalation` "while their Escalation is 2 or more".
- `self:moved-since-strike` "after moving since their last Strike this turn"; `{ "not": "self:left-square" }` "while they haven't left their square this turn".

### 3.2 `action`: the Action in play

The Action being used, whose roll this is, that calls for this Save, that deals this damage, or that set off this moment, whoever uses it. A Check the GM calls for has none.

| Fact | Type | Meaning | Where | Words / `not` | Needed by |
|---|---|---|---|---|---|
| `action:trait:<slug>` | flag | It has that trait (Chapter 7). Class, Path and School traits are traits | R1 R2 D U1 U2 M C | "with a [Melee] Action" / ", not [Divine]". Several fold into one bracket: "[Fire, Spell]"; an `or` of traits: "[Melee or Ranged]" | S: Prone, Pressed, Take Aim, Shifting Aim, Fireblood, Unbound Mind, Unburnt, Stone Blood, Immobilized, the three Boons. F: A1, C3 |
| `action:name:<slug>` | flag | It is that Action, by the book's name. One way for a Basic Action and any other | same | "with Shove" / "with any Action but Shove" | S: Cornered (`shove`), Buff Coat (`break-free`, `tumble`), Hide (Tier 3) (`seek`, `point-out`), Immobilized and Prone (`evade`, `crawl`, `stand`, `break-free`), Take the Opening |
| `action:ap` | number | The AP of the Version used (a Version is its cost, Chapter 1). At U1, of the Version being asked about | R1 R2 D U1 U2 M | "that costs 2 AP or more" | S: Fireblood (`gte` 2) |
| `action:frequency:<slug>` | flag | Its Frequency: `at-will`, `turn`, `round`, `encounter`, `daily` | U1 U2 M | "with a Round Action" | S: Heckle (Round or Encounter), Staggered (Round) |
| `action:reaction` | flag | This use is a Reaction (its cost is written with an R) | U1 U2 M | "with a Reaction" / "that isn't a Reaction" | S: Heckle ("not a Reaction"), Staggered (Reactions) |
| `action:tier` | number | The Tier this target got, 1 to 3 | R2 D M C | "on a Tier 3" (`eq`), "on a Tier 2 or 3" (`gte` 2) | S: Take the Opening (a Tier 3 Strike also opens it); Slip Aside (Tier 1 or 2) |
| `action:targets:creature` | flag | It has at least one creature among its targets | R1 R2 U2 | "against a creature" | S: Provoked (a Check or a Save takes none of its Banes, `originOk`) |
| `action:targets:origin` | flag | Its targets include the origin, whatever the others | R1 R2 U2 | "whose targets include Nari" / "against any creature other than Nari" | S: Provoked (Chapter 8: one target among several is enough) |
| `action:release` | flag | A Blood release went into this use (Stoke) | U2 | "that a release went into" / "unless a release went into it" | S: Fireblood (`notOnRelease`). The one fact that names a class's own mechanic (Q6) |
| `action:critical` | flag | This target's result is a Critical | R2 D M | "on a Critical" | — |
| `action:area` and the like | | Not facts: an Area Action has the [Area] trait | | | |

### 3.3 `roll`: the roll being made

Chapter 1's kinds. An Arms, Power or Signature roll has no fact: the book's effects name the trait (`action:trait:arms`), never the kind. Add `roll:arms` only if a card says "Arms rolls".

| Fact | Type | Meaning | Where | Words | Needed by |
|---|---|---|---|---|---|
| `roll:save` | flag | A Save | R1 R2 U2 | "their Saves" / "on a Save" | S: Unbound Mind (its rule and its ending) |
| `roll:check` | flag | A Check (a skill Check and Initiative included) | R1 R2 U2 | "their Checks" | S: the editor's Roll group; F: J1 |
| `roll:attribute-action` | flag | An Attribute Action roll (Break Free, Tumble, Aid inside an Action too) | R1 R2 U2 | "their Attribute Actions" | — (today's `__attr`, unused) |
| `roll:attribute:<slug>` | flag | It rolls that Attribute: its Checks, its Saves and its Attribute Actions ("Body Rolls", Chapter 1's table). "Body Checks" is `roll:check` and `roll:attribute:body` | R1 R2 | "their Body Rolls" | — (today's `attrs`, no control). F: D2 |
| `roll:skill:<slug>` | flag | A Check with that skill | R1 R2 | "their Stealth Checks" | S: Gothic Harness |
| `roll:any` | flag | A roll of any kind is being made (an Action's roll, a Save, a Check) | U2 (an ending only) | "their next roll of any kind" | S: Heckle (Doomed)'s ending (`__roll`) |
| `roll:against-this` | flag | A Save to end the Effect this rule is on (its Shake Off, its End of Turn Save) | R1 | "on Saves to end it" | F: D2 (Venom: Shake Off takes 1 Bane) |

`action:trait:body` and `roll:attribute:body` are two facts for two things: a [Body] Action (Chapter 7) and a roll of Body. Today one key (`body` in the roll's trait set) does both.

### 3.4 `weapon`: the weapon the Action in play is used with

| Fact | Type | Meaning | Where | Words | Needed by |
|---|---|---|---|---|---|
| `weapon:property:<slug>` | flag | It has that property (`light`, `two-handed`, `projectile`…) | R1 R2 D U1 U2 | "with a Light weapon" | S: Dirty Fighting (`light`). `two-handed`: the editor's Requires group |
| `weapon:group:<slug>` | flag | Its Weapon Group (`bows`, `swords`…) | same | "with a Bow" | — (F: B8) |
| `weapon:mastery` | number | The user's Mastery with its group | same | "at Mastery 20 or more" | F: B8 (unlocks at 20, 30, 45, 60; Doomed under 10) |

### 3.5 `damage`: the damage in hand

| Fact | Type | Meaning | Where | Words | Needed by |
|---|---|---|---|---|---|
| `damage:pool:<slug>` | flag | `vigor` or `resolve`: that pool takes some of it | D M C | "that deals Vigor damage" | S: Blood for Blood, Drop & Absorb (Vigor) |
| `damage:subtype:<slug>` | flag | It holds damage of that subtype (`fire`, `slash`…; a weapon's own is resolved first) | D M C | "that deals Fire damage" | F: D5 (Freeze ends on Fire damage), `onlyDamage` (unused today) |
| `damage:nonlethal` | flag | It is Nonlethal | D | "that is Nonlethal" | — |
| `damage:amount` | number | What it deals to this target, after everything | D (dealt) | "of 5 or more" | — (F: B3, B5 need it as a formula value, not a test) |
| `target:became:bloodied`, `:strained`, `:down` | flag | This damage put the target in that state (it wasn't before) | D (dealt) M C | "that makes the target Bloodied" | S: Take the Opening, Kindled Wrath, Thrill of the Kill. F: F4, D6 |

`became` is the one property that looks like an event. It is a state of the damage in hand ("this damage did it"), and it exists only at D, M and C.

### 3.6 `given-by`: the Action use that gave this Effect or placed this Zone

Today's `flags.twod12.context` and a Zone's `ctx`. It never changes while the Effect lasts. It is not `action`: `action` is what is being used now, `given-by` is what gave the Effect the rule lives on.

| Fact | Type | Meaning | Where | Words | Needed by |
|---|---|---|---|---|---|
| `given-by:ap` | number | The AP of the Version used | every point, on an applied Effect or a Zone row | "from the 3 AP Version" (`eq`); "from a Version of 2 AP or more" (`gte`) | S: Burning Ground's Difficult Terrain |
| `given-by:tier` | number | The Tier it got on this creature | same (a Zone has none: unknown) | "from a Tier 3" | — (today's `context:tier`, unused; Tier-only Effects ship as their own items) |
| `given-by:trait:<slug>` | flag | That Action had the trait | same | "from a [Fire] Action" | — (today's `context:trait`, unused). F: E5 "end one effect that is [Woven]" |
| `given-by:reaction` | flag | It was a Reaction use | same | "from its Reaction" | — |
| `given-by:stretch:<slug>` | flag | That Overcast stretch was bought (`safe`, `echo`, `carry`) | same | "with Safe bought" | F: H3 (every spell prints an Overcast line) |

### 3.7 `effect`, `turn`, `encounter`

| Fact | Type | Meaning | Where | Words | Needed by |
|---|---|---|---|---|---|
| `effect:value` | number | The value of the Effect the rule is on | every point, on a valued Effect | "while its value is 2 or more" | — (F: A4 charges, D7) |
| `turn:own` | flag | The turn in progress is the bearer's | while a turn is in progress | "on their own turn" / "outside their own turn" | — (today's `changesAction` `whenUse: outOfTurn`, unused). F: F2 |
| `encounter:active` | flag | An encounter is running | all | "in an encounter" | — |
| `encounter:round` | number | The round's number | all, in an encounter | "from round 2 on" | — |

### 3.8 Asked for by a future shape, with no fact yet

Each needs a rule or an engine piece first. None is designed here.

- **In an Area** (F6 "in a Zone of mine", H4 "origin or target in the Area", D5 "starts a turn in the Area"): `X:in-zone:<slug>`. A carried Effect covers "a creature in it" today.
- **Light** (H4 Darkness): `X:in:darkness`. **Cover and Senses** (Clear, Obscured, Hidden to the bearer): fixed rules today, not rule data.
- **What the bearer did last** (F6 Blade and Bow "alternated"): `self:last-strike:<trait>`.
- **Surge, Sustain** (B7, C4): numbers on the creature, once Magic writes them.
- **"This weapon"** on a weapon's own rule: `weapon:is:host`.

## 4. Today → the dictionary

### 4.1 Fact strings, operators and formulas

| Today | New | Note |
|---|---|---|
| `self:state:bloodied` / `strained` | `self:bloodied` / `self:strained` | |
| `target:state:*` | `target:bloodied` / `target:strained` | |
| `self:cond:<status id>`, `target:cond:*` | `self:condition:<slug>`, `target:condition:<slug>` | the book's slug (`bleed` → `lingering`) |
| `self:effect:<name, lowercase>` | `self:effect:<slug>` | not a Condition |
| `self:core:<behavior>` | `self:behavior:<slug>` | `lowPosture` → `low-posture` |
| `self:sees:origin` (`FACT_SEES`) | `self:sees:origin` | unchanged; no longer true by default when nobody asked (unknown without an origin) |
| `self:turn:movedSinceStrike` | `self:moved-since-strike` | |
| `self:turn:stayed` | `{ "not": "self:left-square" }` | closed outside a turn, as today |
| `action:trait:<key>` | `action:trait:<slug>` | |
| `action:basic:<key>` | `action:name:<slug>` | `breakFree` → `break-free` |
| `context:tier:N` | `{ "eq": ["given-by:tier", N] }` | |
| `context:ap:N` | `{ "eq": ["given-by:ap", N] }` | |
| `context:trait:<key>` | `given-by:trait:<slug>` | |
| num `esc` | `self:escalation` | |
| `{ any: [..] }` / `{ all: [..] }` | `{ "or": [..] }` / the list itself (`{ "and": [..] }` inside an `or`) | |
| `{ not }`, `{ gte / lte / eq }` | unchanged | |
| `@context.tier`, `@context.ap` | `@given-by.tier`, `@given-by.ap` | Q5 |

### 4.2 The Action filter and its markers

| Today | New | Note |
|---|---|---|
| `filter.all: ["ranged", "strike"]` | `"action:trait:ranged", "action:trait:strike"` | Take Aim, Shifting Aim |
| `filter.any: ["melee"]` | `"action:trait:melee"` | one term: no `or` (Prone) |
| `filter.any: [a, b]` | `{ "or": ["action:trait:a", "action:trait:b"] }` | |
| `filter.not` / `filter.none` | `{ "not": "action:trait:x" }`, one for each | unused |
| `filter.basic: "shove"` | `"action:name:shove"` | Cornered |
| `"__name:break-free"` | `"action:name:break-free"` | the same fact as `basic`: one way |
| `"__save"` | `"roll:save"` | not `action:trait:save` (a [Save] Action doesn't roll) |
| `"__check"` | `"roll:check"` | |
| `"__attr"` | `"roll:attribute-action"` | |
| `"__attack"` | `"action:targets:creature"` | no book word for the marker; unused |
| `"__roll"` | `"roll:any"` | endings only |
| `"__skill:stealth"` | `"roll:skill:stealth"` | Gothic Harness |
| `"__light"`, `"__twohanded"` | `"weapon:property:light"`, `"weapon:property:two-handed"` | Dirty Fighting |
| `"__leave"` | removed | the ending `theyLeaveSquare` |
| an Attribute key in a filter (`body`) | `action:trait:body` (a [Body] Action) or `roll:attribute:body` (a roll of Body) | say which |
| `from: ["magical"]` ("saves against") | `"action:trait:magical"` beside `"roll:save"` | several: an `or` |
| `attrs: ["body", "instinct"]` on a `rolls` rule | `{ "or": ["roll:attribute:body", "roll:attribute:instinct"] }` | `stats` `attributes` is not a test: it stays (Riled, Winded) |
| `minAp: 2` | `{ "gte": ["action:ap", 2] }` | Fireblood |
| `notOnRelease` | `{ "not": "action:release" }` | Fireblood (Q6) |
| `own: { on, traits }` (`onlyOwnActions`) | `"user:is:self", "action:trait:fire", "action:trait:spell"` | Unburnt; read at D |
| `blockActions.traits` / `basic` / `freqs` (any of all three) | one `or`: `{ "or": ["action:trait:move", "action:name:evade", "action:frequency:round"] }` | Immobilized, Prone |
| `blockActions.exceptBasic` | `{ "not": { "or": ["action:name:crawl", "action:name:stand"] } }` | one name: `{ "not": "action:name:break-free" }` |
| `limits` `noReactions: all` / `vsOrigin` | `"action:reaction"` / `"action:reaction", "user:is:origin"` in the same block list | if the schema merges it with `blocksActions`; else it stays a key |
| `changesAction` `targetBasic`, `spec` | `"action:name:basic-attack"`: the Action the rule changes is the one its `when` matches | also says C3 (Hallowed Stance: a [Divine] Action) |
| `changesAction` `whenUse: outOfTurn` | `{ "not": "turn:own" }` | unused |

### 4.3 "Against whom" and the damage filters

| Today | New | Note |
|---|---|---|
| `vs: "origin"` | `"target:is:origin"` (`user:is:origin` in an `againstThem` rule) | Hide (Tier 3). Now for each target (Several Targets) |
| `vs: "notorigin"` | `"action:targets:creature", { "not": "action:targets:origin" }` | Provoked: the whole Action, as Chapter 8 says |
| `vs: "target"` + `targetUuid` | `"target:is:chosen"` | the three Boons, Heckle (Doomed). The stored creature stays on the applied Effect |
| `vs: "marked"` | `"target:marked"` | unused |
| `stats` `vs`, `tags` | `"user:is:origin"`, `"user:marked"`, `{ "or": ["user:tag:profane", …] }` | a Defense against some creatures: read at R1 |
| `atMoment` `range` (`allyWithin`) | `{ "lte": ["target:distance", 6] }` | |
| `dmgPool` / `dmgSub` / `dmgTag`, a grant's `pool` / `sub` / `tag` (`onlyDamage`) | `"damage:pool:vigor"`, `"damage:subtype:fire"`, `"target:tag:profane"` | unused today |

### 4.4 The gate's typed fields

| Today | New | Note |
|---|---|---|
| `minEsc: 2` | `{ "gte": ["self:escalation", 2] }` | |
| `sees: true` (+ `origin: ""` / `"origin"`) | `"self:sees:origin"` | Daunted |
| `sees` + `origin: "marked"` | `self:sees:<role>` for the marked creature | — add when a card needs it |
| `selfState: "bloodied"` | `"self:bloodied"` | Cornered |
| `targetState: "bloodied"` / `"strained"` | `"target:bloodied"` / `"target:strained"` | |
| `targetState: "either"` | `{ "or": ["target:bloodied", "target:strained"] }` | |
| `…Before` (`strainedBefore`, `eitherBefore`) | the same fact. "Before the roll" is the point the line is read at (R1), which is the line's place on the card (above or after the Tiers): a key of the `changesAction` rule, not a fact | Steady Draw, Low Blow |
| `turnMove: "movedSinceStrike"` | `"self:moved-since-strike"` | Shifting Aim |
| `turnMove: "stayedThisTurn"` | `{ "not": "self:left-square" }` | |
| `hasCond: "Prone"` / `lacksCond` | `"self:condition:prone"` / `{ "not": … }`; an Effect: `self:effect:<slug>` | no more matching by the start of a name |
| `gate.when` | `when` | |
| the rule's own `minEsc`, `sees`, `origin` copies | removed | naming table, section 1 |

### 4.5 Endings, rows, grants and a Reaction's moment

| Today | New | Note |
|---|---|---|
| `ends.action.filter: { all: ["__save"] }` | `"theyUseAction": ["roll:save"]` | Unbound Mind. The words: "until they make a Save" |
| `ends.action.filter: { all: ["strike"] }` | `["action:trait:strike"]` | the three Boons |
| `ends.action.filter: { all: ["__roll"] }` | `["roll:any"]` | Heckle (Doomed) |
| `ends.action` with no filter | an empty list: any Action's use, never a Save or a Check | Never the Same Way Twice. `after` (`lastsThroughIt`) is not a test: it stays a key |
| `ends.action.targetUuid` | `"target:is:chosen"` → at U2: `"action:targets:chosen"` (the same pattern as `action:targets:origin`) | — add when a card needs it |
| `originState`, `leave`, `unthreatened`, `higherGuard` | stay keys: they are events | |
| a Zone or Aura row's `when: ["context:ap:3"]` | `"when": [{ "eq": ["given-by:ap", 3] }]` | Burning Ground |
| a row's `who`, `self` (`affects`, `alsoOrigin`) | stay keys | a choice of who, read with the row |
| a grant's `when: "lasts" / "turn" / "enc" / "damage" / "markDown"` | not a predicate: it is the grant's `moment` (naming table 2.5). The name `when` is now free for the predicate | |
| `momentTraits: ["melee", "strike"]` | `"action:trait:melee", "action:trait:strike"` | Stone Blood, Unbound Mind |
| `momentFreq: ["round", "encounter"]` | `{ "or": ["action:frequency:round", "action:frequency:encounter"] }, { "not": "action:reaction" }` | Heckle |
| `momentPool: "B"` | `"damage:pool:vigor"` | Blood for Blood, Drop & Absorb |
| `momentState: "bloodied"` (the owner, after the damage) | `"self:bloodied"` | Blood for Blood |
| `momentState` on `allyStrikeState`, and its built-in "or a Tier 3" | `{ "or": ["target:became:bloodied", "target:became:strained", { "eq": ["action:tier", 3] }] }` | Take the Opening: what is code today becomes data |
| `momentTag: "goblin"` | `"target:tag:goblin"` | Goblin Shriek |
| `momentMarked: "judge"` | `"user:mark:judge"` | Shield of Faith |
| `MOMENTS[k].mark: "bound"` | `"target:mark:bound"` | Bear the Blow |
| `momentHears` | `"target:hears:self"` | Heckle |
| `momentThreat` | `"self:threatens:target"` | Take the Opening |
| `momentRange: 5`, `momentRangeExpr` | `{ "lte": ["target:distance", 5] }` (`user:distance` for a movement); a formula stays a formula key | |
| `MOMENTS[k].who`, `sourceSide`, `momentSelf` | `target:ally` / `user:enemy` / `{ "or": ["target:ally", "target:is:self"] }`, or they stay in the moment's own name (`enemyMoves`) | the schema agent's choice |
| `momentTarget` (`subject` / `source` / `pick` / `group`), `momentSplit` | stay keys: who the Reaction targets and what it does are choices | in a fact, `target` is the triggering event's target, never the Reaction's Target line |

## 5. From a `when` list to one clause

The head of the sentence comes from the rule type and `whoseRolls`. The `when` adds to it in a fixed order, so the same list always reads the same way.

1. **What is rolled or used** (`roll`, `action`, `weapon`) joins the head's noun: "Their Saves against [Magical] Actions", "Their [Ranged, Strike] Actions", "[Melee] Actions against them", "Their Shove with a Light weapon that costs 2 AP or more". With no such fact: "Their Rolls" / "Rolls against them" (Chapter 1: "Your Rolls" means all of them).
2. **The other creature** (`target`; `user` in a rule about rolls against them): "against a Prone target", "from a Bloodied creature".
3. **The damage** (`damage`, `target:became`): "that deals Fire damage".
4. **The bearer** (`self`): "while they're Bloodied".
5. **The origin** (`origin`, `self:sees:origin`): "while they see Nari".
6. **Time** (`turn`, `self:moved-since-strike`, `encounter`, `self:escalation`): "on their own turn", "while their Escalation is 2 or more".
7. **What gave it** (`given-by`, `effect`): "from the 3 AP Version".

**Joining.**

- Groups 2 to 7 follow the head after a comma, each as its own clause, joined with commas and a last "and".
- Two "while they…" facts share the opener: "while they're Bloodied and Prone".
- **`or` in one subject** folds: "[Melee or Ranged]", "against a Bloodied or Strained target", "with Break Free or Tumble". **`or` across subjects** is spelled out: "either against a Prone target or while they're Bloodied".
- **`not`** uses the fact's own negative words, never "not (…)": "while they aren't Prone", ", not [Divine]", "unless a release went into it". `not` over an `or`: "neither Prone nor Hindered"; in a block list: "except Crawl, Stand and Break Free".
- **Numbers:** `gte` "2 or more"; `lte` "2 or less"; `eq` the bare number ("from the 3 AP Version", "on a Tier 3"); `gte` and `lte` on one fact: "from 2 to 4".
- **Two nested levels at most are worded** (an `or` inside a `not`, an `and` inside an `or`). A deeper shape is shown as its terms in brackets with a badge, "written in content", as today.
- **A shared `when` is written once** above the rules that share it (architecture 3.1): "While they see Nari:".

**Worked examples.**

1. **Unbound Mind** (`rolls`, theirs): `["roll:save", "action:trait:magical"]`, Favored → "Their Saves against [Magical] Actions are Favored."
2. **Prone**, second rule (`rolls`, `againstThem`): `["action:trait:melee"]` → "[Melee] Actions against them gain 1 Field Boon."
3. **Fireblood** (`atMoment afterAction`): `["action:trait:fire", "action:trait:spell", { "gte": ["action:ap", 2] }, { "not": "action:release" }]` → "After they use a [Fire, Spell] Action that costs 2 AP or more, unless a release went into it, once a turn: they gain Fireblood, 1 higher (at most 3)."
4. **Burning Ground**, the Difficult Terrain row: `[{ "eq": ["given-by:ap", 3] }]` → "Difficult Terrain for everyone, from the 3 AP Version."
5. **Cornered** (`rolls`, theirs): `["action:name:shove", "self:bloodied"]` → "Their Shove gains 1 Boon, while they're Bloodied."
6. **The drafted gate:** `["self:bloodied", "target:condition:prone", { "gte": ["self:escalation", 2] }]` → "…against a Prone target, while they're Bloodied and their Escalation is 2 or more."
7. **Prone**, its block (`limits`): `[{ "or": ["action:trait:move", "action:name:evade"] }, { "not": { "or": ["action:name:crawl", "action:name:stand", "action:name:break-free"] } }]` → "They can't use [Move] Actions or Evade, except Crawl, Stand and Break Free."
8. **Provoked** (`rolls`, theirs, times its value): `["action:targets:creature", { "not": "action:targets:origin" }]` → "Their Actions against any creature other than Nari take 1 Bane, times its value."
9. **Take the Opening**, its Trigger: `["user:ally", "action:trait:strike", "target:enemy", "self:threatens:target", { "or": ["target:became:bloodied", "target:became:strained", { "eq": ["action:tier", 3] }] }]` → "Trigger: an ally's [Strike] Action against an enemy they threaten makes it Bloodied or Strained, or gets a Tier 3."

## 6. Open questions for Lucas

1. **Kebab-case inside `when`, camelCase for the keys around it?** The strings are data in the book's words (`break-free`, `two-handed`); the keys are the JSON's own. *Recommendation: yes. It also sets the slug rule: the book's name, lowercase, hyphens.*
2. **The subjects:** `self`, `target`, `user`, `origin`, and the roles never swap with `whoseRolls` (`target` is always who it is done to, `user` always who does it; when one is the bearer, write `self`). The alternative is one "other creature" word that changes meaning with the direction. *Recommendation: the fixed roles; a Reaction needs all three anyway (Shield of Faith: Zack, the orc, Nari). `user` could be `attacker`, but it also names a creature that moves or uses a Save Action.*
3. **Unbound Mind writes `action:trait:magical`, not `source:trait:magical`.** `action` is the Action in play, and for a Save that is the Action that calls for it; a second subject would be a second way to say it. The book also uses "source" for Daunted's creature. *Recommendation: drop `source`.*
4. **Numbers are always numbers:** `{ "eq": ["given-by:ap", 3] }` and `{ "gte": ["self:escalation", 2] }`, never `given-by:ap:3` or a bare `escalation`. It is longer to read in the "{ }" view, and the sheet still says "from the 3 AP Version". *Recommendation: yes; pf2e allows both forms, which is two ways to say one thing.*
5. **`given-by` has a hyphen, and a formula reads a hyphen as minus.** Either the formula reader learns the closed list of subjects (`@given-by.ap`), or the subject becomes one word (`cause:ap`, `@cause.ap`). *Recommendation: keep `given-by` (the clearest words) and teach the formula reader; it is the only two-word subject.*
6. **How far `when` goes.** This draft also folds in "against whom" (`opponent`), `opponentTags`, `onlyOwnActions`, `onlyDamage`, `skipIfReleased` and a Reaction's filters (section 4.5). What stays a key: `whoseRolls`, how often (`howOften`, `oncePer`), who a row affects, a movement's direction, a Reaction's own target, `lastsThroughIt`. *Recommendation: fold them all; each is a test, and a test in two places is what the redesign removes. `action:release` names one class's mechanic: keep the key `skipIfReleased` if you want no class word in the dictionary.*
7. **Unknown is closed, under `not` too** (section 1, rule 4). `{ "not": "target:bloodied" }` on a turn-start rule would hold today, because there is no target. *Recommendation: yes; the editor never offers it, and shipped data with it fails a test.*
8. **Three ways a creature "has" something, each with its own fact:** a Health State (`self:bloodied`), a Condition (`self:condition:prone`), any other Effect by name (`self:effect:raised-shield`). Naming a card by its name means a renamed card breaks the rules that name it; a build test would catch it. *Recommendation: yes, with the test. `self:behavior:*` and every "—" row wait until a card needs them.*
