# The rename stage: a naming table for the stored JSON of Effect rules

Draft for Lucas (2026-12-11). Nothing is built until you approve or edit it. It covers the stored JSON of `system.rules[]`, `ends`, `lifecycle`, a Zone's and an Aura's `inside` rows, the Effect item's own fields and the applied-context flag. Old worlds don't matter: no migration. The packs are rebuilt from `tools/content.mjs` and `book/cards/**`.

Sources read: `module/fxrules.mjs` (`KINDS`, `OPTIONS_*`, `normGate`, `normEnds`, `normLifecycle`, `normInside`, `normZone`, `FACT_WORDS`, `contextFacts`), `module/rulequery.mjs factsOf`, `module/data.mjs EffectData`, `architecture.md` (the parts), `research-inventory.md` (what is used), the shipped JSON in `packs/_source`, and the book's words in `book/rules-src/`.

## 0. The principles

1. **Words a GM understands without the code.** Use the book's own term where the book has one (Boons, Banes, Favored, Doomed, Field / Pressure / Support Boon, Empowered, Guard, Resistance / Weakness / Immunity, Hazardous Terrain, Difficult Terrain, Escalation, Bloodied, Strained, Tier, AP, Reaction, Shake Off, Fading, End of Turn, End of Encounter, Frequency, Version, Emanation, Trail). camelCase. No abbreviations (`bb`, `dir`, `vs`, `emp`, `ign`, `rw`, `eot`, `ht`, `diff`, `lc`, `val`, `fx`, `msg`, `t2`, `gl`, `asR`). No internal markers (`__save`, `__name:`).
2. **A present part means on.** The `on: true` switches go. With sparse storage a part is either absent (off) or present (on). A yes/no part is stored as `true`. A part with fields gets a **head field with no default**, so a present part always holds at least one key (Raised Shield's Ends: `"duration": { "until": "rounds" }`, never `{}`). A part with no head field (Boons and Banes) may hold only a non-default value: Unbound Mind's Favored-only part is `"boonsAndBanes": { "favored": true }`. `normRule` fills defaults **inside a present part only** and never creates an absent one.
3. **Names read as a sentence** where possible: `"whoseRolls": "againstThem"`, `"opponent": "origin"`, `"ends": { "originBecomes": ["down"] }`.
4. **One name for one idea across kinds, Ends, the gate and Zones.** One Action-match shape everywhere (`allTraits` / `anyTraits` / `noTraits` …). One "which other creature" word (`opponent`) with one set of values. One "who inside" pair (`affects` + `alsoOrigin`). One Effect reference (`{ uuid, name }`). One way to give a valued Effect (`effectValue`). One damage filter (`onlyDamage`). One `onlyWhen` for the rule's gate and a row's condition. One moment list (`moment`) for a moment rule and a grant.
5. **Enum values get renamed too**, not only keys (Ends modes, opponents, uses, stacking, moments and their Do's, limits, stats, fact strings).
6. **Rule ids, `uuid`, and Foundry's own fields stay** (`id`, `uuid`, `name`, `type` of a Foundry item, `flags`, the Token light's `alpha` and `animation`).

**Where this draft breaks a principle** (marked ⚠ in the tables):
- ⚠1: the damage `pool` codes (`B`, `M`) and the subtype codes (`Fi`, `Sl`…) stay in this stage. They are shared by every Action's damage, weapons and NPCs, far beyond the Effect rules (question Q6).
- ⚠1: `ap`, `minimumAp`, `apCost` keep "AP" (it is the book's own term, not an abbreviation of ours). `dc` keeps "DC" for the same reason.
- ⚠4: `rolls` uses `actions` for its match, even though a Save is a roll's kind rather than an Action (it keeps one shape for all four places).
- ⚠2: an Effect's runtime fields (`armed`, a Zone's `ctx`) are state, not parts; they keep a value, and are renamed only.

## 1. The rule itself

| Today | Proposed | Why | Shipped? |
|---|---|---|---|
| `kind` | `ruleType` | "what is kind?"; `type` alone collides with Foundry's `item.type` in code | yes |
| `id` | `id` | principle 6 | yes |
| top-level `minEsc`, `sees`, `origin` (copies of the gate) | **remove** | mirrors of `onlyWhen`; two places for one idea | no |
| `gate` | `onlyWhen` | the editor's "Only when…"; reads as a sentence | yes (7) |

`ruleType` values:

| Today | Proposed | Editor title | Shipped? |
|---|---|---|---|
| `act` | `rolls` | On matching Rolls | yes (25) |
| `value` | `stats` | Changes a value | yes (15) |
| `ap` | `actionPoints` | AP & Economy | yes (3) |
| `moment` | `atMoment` | At a Moment | yes (6) |
| `grant` | `grants` | Grants an Effect or Action | yes (11) |
| `modact` | `changesAction` | Modifies an Action / Weapons | yes (5) |
| `limit` | `limits` | Limits & Movement | yes (10) |
| `sense` | `senses` | Senses & Light | yes (4) |
| `aura` | `aura` | Aura | no (0) |
| `core` | `coreBehavior` | Core Engine Behavior | yes (4) |

### 1.1 The shared Action match (was `filter`, `from`, `own.traits`, `blockActions.traits`)

One shape wherever a rule names which Actions or rolls: the `rolls` rule, `atMoment afterAction`, Ends "They use an Action", `limits blocksActions`, `stats onlyOwnActions`, `rolls savesAgainst`. The keys that don't apply aren't offered.

| Today | Proposed | Why | Shipped? |
|---|---|---|---|
| `filter` | `actions` | "what is filter?" | yes |
| `filter.all` | `allTraits` | | yes |
| `filter.any` | `anyTraits` | | yes |
| `filter.not` / `filter.none` | `noTraits` | one name (two today) | no |
| `filter.basic` | `basicAction` | | yes (1) |
| `"__save"`, `"__check"`, `"__attack"`, `"__attr"` in a list | `rollKinds: ["save" \| "check" \| "attack" \| "attributeRoll"]` | no markers | yes (`__save` 2, `__check`) |
| `"__roll"` | `anyRoll: true` | "its next roll of any kind" | yes (Ends) |
| `"__name:break-free"` … | `actionNames: ["break-free", "tumble"]` (any of them) | no markers | yes (4 rules) |
| `"__skill:stealth"` | `skills: ["stealth"]` | no markers | yes (1) |
| `"__light"`, `"__twohanded"` | `weaponProperties: ["light", "twoHanded"]` | no markers | yes (`weapon+__light`) |
| `"__leave"` | **remove** (Ends `theyLeaveSquare` does it) | two ways to say one thing | check in build |

The lists combine with AND between them and OR inside `anyTraits` / `actionNames` / `skills` (Q4: a mix of a trait OR a name in one list can no longer be written; nothing ships one).

## 2. The ten kinds

### 2.1 `act` → `rolls`

| Today | Proposed | Why | Shipped? |
|---|---|---|---|
| `dir`: `by` / `against` | `whoseRolls`: `theirs` / `againstThem` | principle 3 | yes (`against` 3) |
| `filter` | `actions` (1.1) | | yes |
| `from` | `savesAgainst` (an Action match: `anyTraits`) | "Saves against [Magical] Actions" | yes (1) |
| `attrs` | `attributes` | no control | no |
| `vs`: `any` / `origin` / `marked` / `notorigin` / `target` | `opponent`: absent (anyone) / `origin` / `markedCreature` / `anyoneButOrigin` / `target` | the other creature of the roll, in both directions | yes (`target` 4, `origin` 1, `notorigin` 1) |
| `targetUuid` | `targetUuid` | principle 6 | no |
| `uses`: `every` / `round` / `next` | `howOften`: absent (every roll) / `onceARound` / `nextRollOnly` | | yes (`next` 1, `round` 1) |
| `sees`, `origin` | **remove** (in `onlyWhen`) | mirrors | no |
| `bb` | `boonsAndBanes` | book | yes (21) |
| `bb.on` | **remove** (present = on) | P2 | yes |
| `bb.boons` / `bb.banes` | `boons` / `banes` | | yes |
| `bb.favored` / `bb.doomed` | `favored` / `doomed` | | yes (1 / 3) |
| `bb.name`: `field` / `pressure` / `support` | `named`: `field` / `pressure` / `support` | book: Named Boons and Banes | yes (5) |
| `bb.byValue` | `timesValue` | book: "times its value" | yes (6) |
| `emp` | `empowered` | book | yes (1) |
| `emp.on` | **remove** | P2 | yes |
| `emp.emp` | `amount` | | yes |
| `emp.mode` (dead) | **remove instead of rename?** | never read | no |
| `emp.enf` (dead) | **remove instead of rename?** | no rule makes Enfeebled | no |
| `dmg` | `extraDamage` | | yes (1) |
| `dmg.on` | **remove** | P2 | yes |
| `dmg.list[]` | `extraDamage.list[]` → `extraDamage: [ … ]` (the part is the list) | | yes |
| entry `dice` | `dice` | | yes |
| entry `pool`: `B` / `M` | `pool` ⚠1 (Q6) | shown as Vigor / Resolve | yes |
| entry `sub` | `subtype` | | yes |
| entry `tiers` | `tiers` | book | yes |
| entry `fx` + `fxName` | `thenEffect: { uuid, name }` | one Effect reference | no |
| entry `text` | `text` | | no |
| `ign` | `ignores` | | yes (2) |
| `ign.on` | **remove** | P2 | yes |
| `ign.low` / `medium` / `high` | `lowCover` / `mediumCover` / `highCover` | | no |
| `ign.range`: `none` / `one` / `all` | `rangeBanes`: absent / `one` / `all` | | yes (`one` 1) |
| `ign.engaged` | `engagedBane` | | no |
| `ign.engagedTarget` | `engagedTargetBane` | | no |
| `ign.coverLower` | `oneCoverLevel` | "ignore one level of each target's Cover" | no |
| `ign.coverHigher` | `raisesOwnCover` (its own part, not under `ignores`) | it isn't an ignore | no |
| `ign.ignoreCond` | `conditions` | | no |
| `ign.daunted` | **remove** (a copy of `conditions: ["daunted"]`) | mirror | no |
| `ign.flankAny` | `flanksWithAnyAlly` (its own part) | it isn't an ignore | yes (1) |
| `note` | `showsNote` | | no |
| `note.on` | **remove** | P2 | no |
| `note.title` / `note.text` | `title` / `text` | | no |

### 2.2 `value` → `stats`

| Today | Proposed | Why | Shipped? |
|---|---|---|---|
| `stat` | `changes` (head, no default) | "Changes: Defense" | yes |
| `stat` values `defense` / `speed` / `rally` / `resist` / `uses` / `guard` / `attribute` | `defense` / `speed` / `rally` / `resistance` / `frequencyUses` / `guard` / `attributes` | book | yes (all but rally, uses) |
| `which` | `defense` | which Defense | yes (3) |
| `which` values `all` / `armor` / `ward` / `body` / `mind` / `appeal` / `instinct` / `steadiness` | `every` / `armor` / `ward` / `body` / `mind` / `appeal` / `instinct` / `steadiness` | | yes (`armor`, `steadiness`) |
| `val` | `amount` | | yes (7) |
| `mode`: `bonus` / `inc` / `set` | `countsAs`: `bonus` / `increase` / `setTo` | | yes (`inc` 3, `set` 2) |
| `name` | `named` (as in `boonsAndBanes`) | P4 | no |
| `vs`: `any` / `origin` / `marked` | `opponent`: absent / `origin` / `markedCreature` | P4 | no |
| `tags` | `opponentTags` | | no |
| `byValue` | `timesValue` | P4 | yes (3) |
| `min` | `minimum` | | no |
| `sees`, `origin` | **remove** (in `onlyWhen`) | mirrors | no |
| `rally` | `rallyHeals` | "each Rally Point heals … more" | no |
| `rallyRange` | `rallyAlliesWithin` | squares | no |
| `rw`: `resist` / `weak` / `immune` | `resistance`: `resistance` / `weakness` / `immunity` | book: Resistance, Weakness, Immunity | yes (`immune` 1) |
| `rwSub` | `subtype` | | yes (6) |
| `rwVal` | `amount` (merged with `val`) | one name for one idea | yes (3) |
| `freqWhich`: `round` / `encounter` | `frequency`: `round` / `encounter` | book: Frequency | no |
| `attrs` | `attributes` | | yes (2) |
| `own: { on, traits }` | `onlyOwnActions: { allTraits }` (1.1) | P2, P4 | yes (Unburnt) |

### 2.3 `ap` → `actionPoints`

| Today | Proposed | Why | Shipped? |
|---|---|---|---|
| `mode`: `turnStart` / `regain` / `loseNow` | `how` (head): `moreAtTurnStart` / `regainsLess` / `losesNow` | Quickened / Slowed / Dazed | yes (one each) |
| `amount` | `amount` | | yes |
| `byValue` | `timesValue` | P4 | yes (3) |
| `carryToRegain` | `restFromNextRegain` | Dazed: what can't be lost now comes off the next regain | yes |
| `endAfterSpend` | `endsAtTurnEnd` | Slowed: ends at the end of the turn (regain only) | yes |
| `maxDelta` (dead) | **remove instead of rename?** | Max AP always moves | yes (default) |

### 2.4 `moment` → `atMoment`

| Today | Proposed | Why | Shipped? |
|---|---|---|---|
| `trigger` (default `turnEnd`) | `moment` (head, no default) | | yes |
| `turnStart` / `turnEnd` | `turnStart` / `turnEnd` | | `turnEnd` 1 |
| `encStart` | `encounterStart` | P1 | yes (1) |
| `onDamage` | `dealsDamage` | | no |
| `markDown` | `markedGoesDown` | | no |
| `allyState` | `allyBloodiedOrDown` | | yes (1) |
| `damagedDown` | `damagedEnemyGoesDown` | | yes (1) |
| `afterAction` | `afterAction` | | yes (1) |
| `enemyStrikeMiss` | `enemyMissesStrike` | | yes (1) |
| `do` (default `damage`) | `then` (head, no default) | reads "moment turnEnd, then damage" | yes |
| `damage` / `grantEffect` / `message` / `escalation` | `damage` / `givesEffect` / `postsMessage` / `raisesEscalation` | | yes (no `message`) |
| `heal`, `guard` (Do's with no reader) | **remove instead of rename?** | no trigger runs them | no |
| `dmg` | `damage` (the dice) → stored as `damageDice` | `damage` is a Do value | yes (1) |
| `pool` / `sub` | `pool` ⚠1 / `subtype` | | yes |
| `formula` (dead) | **remove instead of rename?** | only heal and guard read it | no |
| `fx` + `fxName` | `effect: { uuid, name }` | P4 | yes |
| `range` | `allyWithin` | allyBloodiedOrDown's squares | no |
| `dmgPool` / `dmgSub` / `dmgTag` | `onlyDamage: { pool, subtype, creatureTag }` (shared with `grants`) | P4 | no |
| `msg: { to, text }`, `to`: `owners` / `all` | `message: { to, text }`, `to`: `ownersAndGm` / `everyone` | | no |
| `filter` | `actions` (1.1) | | yes (1) |
| `minAp` | `minimumAp` | | yes |
| `oncePerTurn: true` and `once: "encounter"` | `oncePer`: `turn` / `encounter` | one idea, one name | yes (both) |
| `valMode` / `val` / `valMax` | `effectValue: { how, amount, max }` (2.5) | P4 | yes |
| `notOnRelease` | `skipIfReleased` | a Blood release went into the Action | yes |

### 2.5 `grant` → `grants`

| Today | Proposed | Why | Shipped? |
|---|---|---|---|
| `item` + `itemName` + `itemType` | `item: { uuid, name, type }` | one reference shape; `type` is Foundry's | yes |
| `valued` + `val` + `valMode` | `effectValue: { how, amount }` (present = valued) | P2, P4 | yes (`valued` 4) |
| `valMode`: `set` / `increase` / `halfLevel` | `how`: `atLeast` / `raiseBy` / `halfLevel` | "set" keeps the higher value: it is "at least" | yes (`halfLevel` 1) |
| `src` | **remove?** (label text only, no control, no reader outside the sentence) | unexplained | no |
| `origin` | **remove** (in `onlyWhen`) | mirror | no |
| `when`: `lasts` / `turn` / `enc` / `damage` / `markDown` | `moment`: absent (while it lasts) / `turnStart` / `encounterStart` / `dealsDamage` / `markedGoesDown` | the same list as `atMoment` (P4) | yes (`enc` 1) |
| `amode`: `has` / `uses` / `offers` | `actionAs`: `known` / `uses` / `offer` | "has" vs "uses" vs "offers" | yes (`offers` 4, `uses` 1) |
| `uses` | `useCount` | | no |
| `ap` | `apCost` | | no |
| `bbn` + `bbk` | `boonsAndBanes: { boons }` or `{ banes }` | P4, the same part as `rolls` | no |
| `distinct` | `distinctTargets` | | no |
| `wait` | `askOnHud` | the HUD prompt before it applies | yes (1) |
| `asR` | `asReaction` | | no |
| `riders[] { tiers, text, crit }` | `tierRiders[] { tiers, text, onCritical }` | | no |
| `pool` / `sub` / `tag` | `onlyDamage: { pool, subtype, creatureTag }` | P4 | no |
| `msg: { on, to, text }` | `message: { to, text }` | P2 | no |

### 2.6 `modact` → `changesAction`

| Today | Proposed | Why | Shipped? |
|---|---|---|---|
| `mode` (default `mastery`) | `changes` (head, no default) | | yes |
| `basicLine` / `apCost` / `evadeMore` / `weaponProp` / `mastery` / `actionText` | `basicActionLine` / `apCost` / `evadeSquares` / `weaponProperty` / `startingMastery` / `actionText` | | `basicLine` 3, `mastery` 2 |
| `targetBasic` | `basicAction` | P4 (the Action match's word) | yes (default) |
| `lineText` | `line` | | yes (3) |
| `againOf` | `secondUseOf` | Low Blow | yes (1) |
| `extraD` / `extraDTier` | `extraDice` / `extraDiceTier` | | yes / no |
| `spendAp` / `spendDice` / `spendTiers` | `spendAp` / `spendForDice` / `spendTiers` | | yes (1) |
| `spendPer` (dead) | **remove instead of rename?** | once an encounter, always | no |
| `markKind` | `mark` | | no |
| `fromAp` / `toAp` | `fromAp` / `toAp` | | no |
| `squares` | `squares` | | no |
| `weapon`: `fists` / `all` | `weapons`: `fists` / `all` | | no |
| `gl`: `gains` / `loses` | `gainsOrLoses`: `gains` / `loses` | | no |
| `prop` | `property` | | no |
| `mprop` / `mval` | `masteryProperty` / `masteryValue` | | yes (2) |
| `spec` | `actionName` | | no |
| `whenUse`: `always` / `outOfTurn` | `onlyOutOfTurn: true` | P2 | no |
| `critical` / `effects` | `criticalText` / `effectsText` | | no |
| (in `gate.targetState`) the card line | stays in `onlyWhen.targetIs`, shown as this mode's head "Card line" | architecture 2.2 | yes (3) |

### 2.7 `limit` → `limits`

Every flag is `true` when on and absent when off.

| Today | Proposed | Why | Shipped? |
|---|---|---|---|
| `chosen` | `chosenWhenApplied` | Staggered (X) | yes (1) |
| `noReactions`: `""` / `all` / `vsOrigin` | `cantUseReactions`: absent / `anyone` / `origin` | the `no…Reactions` trio said three different things | yes (`vsOrigin` 1) |
| `blockActions: { on, traits, basic, exceptBasic, freqs }` | `blocksActions: { anyTraits, basicActions, exceptBasicActions, frequencies }` | P2, P4 | yes (2) |
| `blockDrag` | `cantDrag` | | yes (1) |
| `moveDir`: `""` / `closer` / `away` | `movement: { direction: "closerToOrigin" \| "awayFromOrigin" }` | | yes (`closer` 1) |
| `moveHow`: `difficult` / `cant` | `movement.is`: `difficultTerrain` / `notAllowed` | | no (default) |
| `allTerrainDifficult` | `allTerrainDifficult` | | yes (2) |
| `passCreatures` | `passesThroughCreatures` | | yes (1) |
| `noCreatureDt` | `creaturesNotDifficultTerrain` | "Dt" | yes (1) |
| `noConsumables` | `cantUseConsumables` | | no |
| `ignoreDifficultTerrain` | `ignoresDifficultTerrain` | | yes (1) |
| `noMoveReactions` | `movementTriggersNoReactions` | enemies get no Reactions from its movement | yes (1) |
| `noActionReactions` | `actionsTriggerNoReactions` | | yes (1) |
| `sees`, `origin` | **remove** (in `onlyWhen`) | mirrors | no |

### 2.8 `sense` → `senses`

| Today | Proposed | Why | Shipped? |
|---|---|---|---|
| `sight`: `""` / `none` / `obscured` | `sight`: absent / `cantSee` / `obscured` | | yes (both) |
| `perceiveShift`: `-1` / `+1` | `perceivedShift`: `-1` / `1` | | no |
| `shiftWho`: `enemies` / `allies` / `all` | `perceivedBy`: `enemies` / `allies` / `everyone` | P4 (the `affects` values) | no |
| `shiftExcludeOrigin` | `exceptOrigin` | | no |
| `light` | `light` | | yes (1) |
| `light.on` | **remove** | P2 | yes |
| `light.bright` / `dim` / `color` | `bright` / `dim` / `color` | | yes |
| `light.alpha` | `alpha` | Foundry's own | yes |
| `light.anim` / `aspeed` / `aint` | `animation: { type, speed, intensity }` | Foundry's own light shape | yes |
| `grant: { name, range, gives, needs, note }` | `givesSense: { name, range, perceivesAs, needs, note }` | `grant` is also a kind; `gives` = how it perceives (`obscured`) | yes (Stone-Sense) |

### 2.9 `aura` → `aura`

| Today | Proposed | Why | Shipped? |
|---|---|---|---|
| `size` | `size` | | no |
| `inside` | `inside` (section 6) | | no |
| `show` | `drawn` (default true; stored `false` only) | | no |
| `outline` / `fill` | `outlineColor` / `fillColor` | | no |
| legacy `carry`, `aff`, `self` at the top | **remove** (read only when `inside` is missing) | old data | no |

### 2.10 `core` → `coreBehavior`

| Today | Proposed | Why | Shipped? |
|---|---|---|---|
| `behavior` (default `lowPosture`) | `behavior` (head, no default) | | yes (4) |
| `heldInReach` / `forcedMoveLock` / `lowPosture` / `cornerPeek` / `exhaustedSleep` | unchanged | already words; each names its Condition in the editor | yes (4 of 5) |

## 3. "Only when…" (was `gate`)

| Today | Proposed | Why | Shipped? |
|---|---|---|---|
| `gate` | `onlyWhen` | | yes (7) |
| `minEsc` | `escalationAtLeast` | | no |
| `sees: true` + `origin: "" / "origin" / "marked"` | `theySee`: `origin` / `markedCreature` | one field for one idea | yes (2) |
| `selfState`: `bloodied` / `strained` | `theyAre`: `bloodied` / `strained` | | yes (1) |
| `targetState`: `bloodied` / `strained` / `bloodiedBefore` / `strainedBefore` / `either` / `eitherBefore` | `targetIs`: `bloodied` / `strained` / `bloodiedBeforeRoll` / `strainedBeforeRoll` / `bloodiedOrStrained` / `bloodiedOrStrainedBeforeRoll` | | yes (3, all card lines) |
| `turnMove`: `movedSinceStrike` / `stayedThisTurn` | `thisTurn`: `movedSinceLastStrike` / `stayedInSquare` | | yes (1) |
| `hasCond` / `lacksCond` | **fold into `tests`** (`they:haveCondition:x`, `{ not: … }`) (Q8) | two ways to say one thing | no |
| `when` | `tests` | `when` also names a grant's moment today | no |

Term operators inside `tests`:

| Today | Proposed |
|---|---|
| `{ not: t }` | `{ not: t }` |
| `{ any: [..] }` / `{ all: [..] }` | `{ anyOf: [..] }` / `{ allOf: [..] }` |
| `{ gte: ["esc", 2] }` / `lte` / `eq` | `{ atLeast: ["escalation", 2] }` / `atMost` / `equals` |

### 3.1 Fact strings (`rulequery.mjs factsOf`, `contextFacts`, `FACT_WORDS`)

Grammar: `who:what:which`, read as a sentence. `they` is the creature that has the rule (the book's "they").

| Today | Proposed | Shipped? |
|---|---|---|
| `self:cond:<status>` | `they:haveCondition:<status>` | no |
| `self:effect:<name>` | `they:haveEffect:<name>` | no |
| `self:state:bloodied` / `strained` | `they:are:bloodied` / `strained` | no |
| `self:core:<behavior>` | `they:haveBehavior:<behavior>` | no |
| `self:sees:origin` | `they:see:origin` | no |
| `self:turn:movedSinceStrike` | `they:thisTurn:movedSinceLastStrike` | no |
| `self:turn:stayed` | `they:thisTurn:stayedInSquare` | no |
| `target:state:*` | `target:is:*` | no |
| `target:cond:<status>` | `target:hasCondition:<status>` | no |
| `action:trait:<key>` | `action:hasTrait:<key>` | no |
| `action:basic:<key>` | `action:is:<key>` | no |
| `context:tier:N` | `givenBy:tier:N` | no |
| `context:ap:N` | `givenBy:ap:N` | yes (Burning Ground) |
| `context:trait:<key>` | `givenBy:trait:<key>` | no |
| num `esc` | `escalation` | no |
| formula `@context.tier` / `@context.ap` | `@givenBy.tier` / `@givenBy.ap` | no |

`normTerm`'s pattern must then allow a camelCase first word (`givenBy`).

## 4. Ends

| Today | Proposed | Why | Shipped? |
|---|---|---|---|
| `ends` | `ends` | book | yes |
| `time: { on, mode, rounds }` | `duration: { until, rounds }` (`until` is the head) | | yes (22) |
| `mode`: `eot` / `rounds` / `fading` / `encounter` | `until`: `endOfTurn` / `rounds` / `fading` / `endOfEncounter` | book: End of Turn, Fading, End of Encounter | yes (no `fading`) |
| `save: { on, attr, dc, dcValue, when, t2 }` | `save: { attribute, dc, rolled, onTier2 }` (`attribute` is the head) | | yes (1) |
| `attr`: `body` / `mind` / `appeal` / `instinct` / `bodyinstinct` / `mindappeal` | `attribute`: … / `betterOfBodyInstinct` / `betterOfMindAppeal` | "better of" is what it does | yes (`bodyinstinct`) |
| `dc`: `"13"` / `origin` / `set` + `dcValue` | `dc`: a number (13 by default) or `"origin"` | two fields for one idea | yes (13) |
| `when`: `eot` / `shakeOff` | `rolled`: `endOfTurn` / `withShakeOff` | book: Shake Off | yes (`shakeOff`) |
| `t2`: `none` / `eot` / `ends` / `halfEnd` | `onTier2`: `nothing` / `ends` / `halvedAndEnds` | `eot` and `ends` do the same thing (conditions.mjs) | yes (`halfEnd`) |
| `down: { on }` | **remove** (a copy of `originBecomes`) | mirror | no |
| `originState: { on, states }` | `originBecomes: ["down" \| "bloodied" \| "strained"]` | P2, P3 | yes (5) |
| `action: { on, filter, targetUuid, after }` | `theyUseAction: { actions, targetUuid, lastsThroughIt }` | P3; `after` said nothing | yes (6; `after` 1) |
| `action.armed` (runtime) | `theyUseAction.inProgress` ⚠2 | runtime state | runtime |
| `leave: { on }` | `theyLeaveSquare: true` | P2, P3 | yes (3) |
| `unthreatened: { on }` | `originStopsThreatening: true` | | no |
| `higherGuard: { on }` | `theyGainHigherGuard: true` | | yes (1) |
| `keepAfterCombat` | `keepsAfterEncounter: true` | book says encounter; it is an opt-out, not an ending | no |
| `someone: { on, who, ap }` (a Zone) | `someoneEndsIt: { who, ap }` | | no |
| `someone.who`: `origin` / `reach` | `who`: `origin` / `originOrCreatureInReach` | | no |
| `recast: { on }` (a Zone) | `originPlacesAgain: true` | | yes (1) |

## 5. Lifecycle

| Today | Proposed | Why | Shipped? |
|---|---|---|---|
| `lifecycle` | `ifAppliedAgain` | the editor's "If it's applied twice"; `lc` in code | yes (1) |
| `stacking`: `default` / `perSubtype` / `separate` / `replace` | `stacking`: absent (keep the higher and longer) / `onePerSubtype` / `stackSeparately` / `replace` | | yes (`perSubtype` 1) |
| `exclusiveGroup` / `exclusiveMax` | `exclusiveGroup` / `exclusiveGroupMax` | | no |
| `sustainAp` (reserved, no reader) | **remove instead of rename?** (re-add with Magic's sustain) | dead today | no |

## 6. Zone and Aura `inside` rows

Each row: `affects` (`allies` / `enemies` / `everyone`, judged from the origin's side) + `alsoOrigin` (the origin, or the Aura's creature) + its own fields + optional `onlyWhen: { tests }`. A row present = on. **A Zone stops being stored full** (it follows P2 like everything else).

| Today | Proposed | Why | Shipped? |
|---|---|---|---|
| row `on` | **remove** | P2 | yes |
| row `who`: `allies` / `enemies` / `all` | `affects`: `allies` / `enemies` / `everyone` | P4 | yes |
| row `self` | `alsoOrigin` | "Allies inside, and Nari" | yes |
| row `when` | `onlyWhen: { tests }` | P4 (the same name as the rule's) | yes (1) |
| `carry`, `carry2`, `carries[]` (three synced copies) | `givesEffects: [{ affects, alsoOrigin, effect: { uuid, name }, onlyWhen }]` | one list | no |
| `heal: { formula }` | `heals: { formula }` | | no |
| `guard: { formula }` | `gainsGuard: { formula }` | | yes (1) |
| `ht` | `hazardousTerrain` | book | yes (3) |
| `ht.entering` / `turn` / `movement` | `patterns: ["entering", "turn", "movement"]` (empty = Entering and Turn) | book: its patterns | yes |
| `ht.list[] { dice, pool, sub }` | `damage[] { dice, pool ⚠1, subtype }` | | yes |
| `ht.gives: { on, fx, fxName }` | `givesEffect: { uuid, name }` | P2, P4 | no |
| `ht.note` / `ht.save` / `ht.point` / `ht.appearHandled` (written by `template.mjs` for an Action's own [HT] area) | `note` / `save` / `savePoint` / `appearHandled` | runtime, not in the editor | runtime |
| `diff` | `difficultTerrain` | book | yes (4) |
| Zone `src`: `action` / `here` | `area`: `fromAction` / `setHere` | | yes (`here` 1) |
| Zone `shape` / `size` | `shape` / `size` | book: Emanation, Burst, Line, Trail | yes |
| Zone `show` / `outline` / `fill` | `drawn` / `outlineColor` / `fillColor` (as `aura`) | | yes |
| `flags.twod12.zone.ctx` / `srcTraits` | `flags.twod12.zone.givenBy` (holds the traits) | P4 | runtime |

## 7. The Effect item's own fields (`data.mjs EffectData`, fxsheet `ITEM_FIELDS`)

| Today | Proposed | Why | Shipped? |
|---|---|---|---|
| `where`: `creature` / `map` | `where`: `onCreature` / `onMap` | | yes (`map` 5) |
| `isCondition` | `isCondition` | book: Condition | yes (21) |
| `valued` | `hasValue` | "a Condition with a value" | yes (13) |
| `valueMax` | `maxValue` | | yes (1) |
| `selfApplied` | `appliedToUser` | "placed on the user" | yes (12) |
| `originFromUser` | `userIsOrigin` | | yes (3) |
| `hover` | `hoverText` | | yes (13) |
| `automation` / `automationNote` | unchanged | | yes |
| `description` | unchanged (Foundry's convention) | | yes |

## 8. The applied context flag

| Today | Proposed | Why | Shipped? |
|---|---|---|---|
| `flags.twod12.context` | `flags.twod12.givenBy` | what gave it; the fact prefix `givenBy:` matches | runtime |
| `.origin` / `.action` / `.tier` / `.ap` / `.traits` | `.originUuid` / `.actionName` / `.tier` / `.ap` / `.traits` | says what each holds | runtime |

## 9. Before and after

**Unbound Mind** (an Effect; Favored-only Boons and Banes):

```json
// before
{ "rules": [{ "id": "r1", "kind": "act", "filter": { "all": ["__save"] }, "from": ["magical"], "bb": { "on": true, "favored": true } }],
  "ends": { "time": { "on": true, "mode": "eot" }, "action": { "on": true, "filter": { "all": ["__save"] } } },
  "selfApplied": true }
// after
{ "rules": [{ "id": "r1", "ruleType": "rolls", "actions": { "rollKinds": ["save"] }, "savesAgainst": { "anyTraits": ["magical"] },
              "boonsAndBanes": { "favored": true } }],
  "ends": { "duration": { "until": "endOfTurn" }, "theyUseAction": { "actions": { "rollKinds": ["save"] } } },
  "appliedToUser": true }
```

**Prone**, its first two rules:

```json
// before
{ "id": "r1", "kind": "act", "filter": { "any": ["melee"] }, "bb": { "on": true, "banes": 1, "name": "field" } },
{ "id": "r2", "kind": "act", "dir": "against", "filter": { "any": ["melee"] }, "bb": { "on": true, "boons": 1, "name": "field" } }
// after
{ "id": "r1", "ruleType": "rolls", "actions": { "anyTraits": ["melee"] }, "boonsAndBanes": { "banes": 1, "named": "field" } },
{ "id": "r2", "ruleType": "rolls", "whoseRolls": "againstThem", "actions": { "anyTraits": ["melee"] }, "boonsAndBanes": { "boons": 1, "named": "field" } }
```

**Burning Ground** (the Zone and its Ends; today stored full, 60 lines):

```json
// before (the rows that are on, and the Ends parts that are on; the other 9 rows and parts are stored off)
"zone": { "src": "action", "shape": "emanation", "size": "2", "show": true, "outline": "#e8582a", "fill": "#e8582a",
  "inside": { "ht": { "on": true, "who": "all", "self": true, "entering": true, "turn": true, "movement": false,
                      "list": [{ "dice": "2 + 1d6!", "pool": "B", "sub": "Fi" }], "gives": { "on": false, "fx": "", "fxName": "" } },
              "diff": { "on": true, "who": "all", "self": true, "when": ["context:ap:3"] }, "carry": { "on": false, … }, "carries": [] } },
"ends": { "time": { "on": true, "mode": "rounds", "rounds": 2 }, "recast": { "on": true }, "save": { "on": false, … }, … }
// after
"zone": { "area": "fromAction", "shape": "emanation", "size": "2", "outlineColor": "#e8582a", "fillColor": "#e8582a",
  "inside": { "hazardousTerrain": { "affects": "everyone", "alsoOrigin": true, "patterns": ["entering", "turn"],
                                    "damage": [{ "dice": "2 + 1d6!", "pool": "B", "subtype": "Fi" }] },
              "difficultTerrain": { "affects": "everyone", "alsoOrigin": true, "onlyWhen": { "tests": ["givenBy:ap:3"] } } } },
"ends": { "duration": { "until": "rounds", "rounds": 2 }, "originPlacesAgain": true }
```

**Vulnerable** (a valued Condition):

```json
// before
{ "isCondition": true, "valued": true,
  "rules": [{ "id": "r1", "kind": "act", "dir": "against", "bb": { "on": true, "boons": 1, "byValue": true } }] }
// after
{ "isCondition": true, "hasValue": true,
  "rules": [{ "id": "r1", "ruleType": "rolls", "whoseRolls": "againstThem", "boonsAndBanes": { "boons": 1, "timesValue": true } }] }
```

**Raised Shield** (a valued Effect on a Defense; its Ends are a part with only defaults):

```json
// before
{ "selfApplied": true, "valued": true, "rules": [{ "id": "r1", "kind": "value", "which": "armor", "byValue": true }],
  "ends": { "time": { "on": true } } }
// after
{ "appliedToUser": true, "hasValue": true,
  "rules": [{ "id": "r1", "ruleType": "stats", "changes": "defense", "defense": "armor", "timesValue": true }],
  "ends": { "duration": { "until": "rounds" } } }
```

Today `"stat": "defense"` and `"rounds": 1` are invisible defaults; after, the head fields `changes` and `until` are always written, so the JSON says what it does.

**Fireblood** (a Feature; the moment rule after an Action):

```json
// before
{ "id": "rmxjb52sfha5", "kind": "moment", "trigger": "afterAction", "do": "grantEffect",
  "fx": "Compendium.twod12.effects.Item.GoyGNvEzqWVUsgzl", "fxName": "Fireblood",
  "filter": { "all": ["fire", "spell"], "any": [], "not": [] }, "minAp": 2, "oncePerTurn": true,
  "valMode": "increase", "val": 1, "valMax": 3, "notOnRelease": true }
// after
{ "id": "rmxjb52sfha5", "ruleType": "atMoment", "moment": "afterAction", "then": "givesEffect",
  "effect": { "uuid": "Compendium.twod12.effects.Item.GoyGNvEzqWVUsgzl", "name": "Fireblood" },
  "actions": { "allTraits": ["fire", "spell"] }, "minimumAp": 2, "oncePer": "turn",
  "effectValue": { "how": "raiseBy", "amount": 1, "max": 3 }, "skipIfReleased": true }
```

## 10. Open questions for Lucas

1. **`kind` → `ruleType`?** Alternatives: `type` (clashes with Foundry's `item.type` all over the code), `does`. *Recommendation: `ruleType`.*
2. **The ten type names** (`rolls`, `stats`, `actionPoints`, `atMoment`, `grants`, `changesAction`, `limits`, `senses`, `aura`, `coreBehavior`). Mixed nouns and verbs; an all-noun set would be `rolls`, `stats`, `actionPoints`, `moments`, `grants`, `actionChanges`, `limits`, `senses`, `aura`, `coreBehavior`. *Recommendation: the table's set; edit freely.*
3. **Present = on, with a head field that has no default** (Raised Shield writes `"until": "rounds"`; a yes/no part is `true`). This also means a rule with only defaults no longer exists, and Zones and applied Effects are stored sparse like items. *Recommendation: yes; it is what makes P2 work.*
4. **The Action match loses "a trait OR a named Action" in one list** (`anyTraits` and `actionNames` are AND'ed). No shipped card mixes them. *Recommendation: accept; add `anyOf: [match, match]` later if a card needs it.*
5. **Fact strings** as `they:haveCondition:prone`, `target:is:bloodied`, `givenBy:ap:3` (and the flag `givenBy`, `@givenBy.ap`). *Recommendation: yes; `they` is the book's word for the creature with the rule.*
6. **Damage `pool` (`B`/`M`, shown as Vigor/Resolve) and subtype codes (`Fi`, `Sl`)** are shared by every Action, weapon and NPC. *Recommendation: keep them in this stage; a separate system-wide rename (`vigor`/`resolve`, `fire`/`slash`) later.*
7. **Remove instead of rename** the dead options (`emp.mode`, `emp.enf`, `ap.maxDelta`, `moment.formula`, `modact.spendPer`), the Do's `heal`/`guard` with no reader, `grant.src`, `lifecycle.sustainAp`, and every mirror (`sees`/`origin`/`minEsc` on rules, `ends.down`, `ign.daunted`, `carry`/`carry2`, `aura`'s legacy top-level fields). *Recommendation: remove all; the deprecated test fixtures get rewritten, not kept readable.*
8. **The gate's typed fields vs `tests`:** fold the unused `hasCond`/`lacksCond` into `tests` now; keep `escalationAtLeast`, `theySee`, `theyAre`, `targetIs`, `thisTurn` typed (they have their own controls and words). *Recommendation: yes; folding the rest can wait for the editor.*

## 11. The rename's reach

Counts are files (grep, 2026-12-11). Patterns matched `.key`, `"key"`, `key:`, so common words over-count.

| Where | Files | Notes |
|---|---|---|
| `module/` | 203 files; 54 import `fxrules.mjs` or `rulequery.mjs`; 132 mention `rules`, `ends` or `gate` | the model, the query layer and about 25 readers (`effects`, `automation`, `bonus`, `defense`, `speedmods`, `attrmods`, `ccdamage`, `combat`, `conditions`, `condrules`, `move`, `senses`, `areafx`, `aura`, `template`, `triggers`, `states`, `actions`, `hooks`, `fists`, `mastery`, `blood`, `hud`, `flanking`, `usage`) and the editor `fxsheet.mjs` (827 lines, 25 `data-f` paths) |
| `tools/` | `content.mjs` (the content); 79 of 496 test files write rule literals; 159 tool files touch the model | tests that snapshot sentences shouldn't change (words stay); tests that check stored JSON will need `--update` |
| `book/cards/` | 9 JSON files hold rules (`stage0/*.json` ×6, `archer.json`, `paladin.json`, `basic-actions.json`, `set-aside/talents.json`) | |
| `packs/_source/` | rebuilt, never hand-edited | |
| docs | `EFFECTS-PROTOCOL.md`, `.claude/rules/effects.md`, the redesign mockups | the names are written in prose there |

Hits per old key (module / tools / book cards): `bb` 24/54/4 · `vs` 27/53/7 · `dir` 16/22/4 · `emp` 12/15/0 · `ign` 5/9/3 · `rw*` 7/13/1 · `byValue` 12/14/0 · `eot` 18/25/0 · `ht` 14/14/0 · `diff` 7/10/0 · `carry2` 6/2/0 · `valMode` 5/6/1 · `amode` 6/12/1 · `minEsc` 6/21/4 · `selfApplied` 5/11/0 · `isCondition` 7/8/0.

**Risky spots** (a key that is also a common word, or a name another system uses):

- `filter` (159 module files: mostly `Array.filter`): rename by path (`r.filter`, `ends.action.filter`), never by word.
- `kind` (514 `kind ===` in module/, most of them not rules: card lines, sources, `bbchip` kinds): only `r.kind` / `rule.kind` / `x.kind` and the `kind:` literals of rules.
- `on` (124 files): every `.on` of a part goes, but `on` is also Foundry's event API and HTML classes; do it part by part with the tests between.
- `mode` (59), `val` (14), `when` (22: the gate, a grant's moment, an inside row, and Foundry hooks), `do`, `src` (a Zone's, a grant's, and Foundry `src`), `which`, `stat`, `uses` (also an Action's Uses), `trigger` (also an Action's `system.moment`), `fx` (also an Action Version's `fx`, which is **not** renamed here), `t2` (also weapon damage `t1/t2/t3`), `ht` (also the `[HT]` trait text), `msg`, `name` (Foundry's).
- `OPTIONS_*` `match` patterns and test t493 (it fails on an option with no reader): every renamed key needs its entry and pattern rewritten in the same version.
- `sparseRule` / `diffOf` and the "present = on" change (Q3) touch every save and every pack; this is the one real model change in the stage, and it should go first, with its own tests.
- t164 (no card names in `module/`), t489 (an Action's rules), t495 (no raw `system.rules`), t498 (status checks) read rule shapes and need their literals updated.

Estimate: one version, done in this order: the model (`fxrules.mjs` defaults, normalizers, sparse, words) → `rulequery.mjs` facts → the readers → `fxsheet.mjs` → `content.mjs` and `book/cards` → tests and `--update`. It breaks old worlds (new world needed).
