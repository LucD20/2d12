# 2d12 Effects & Rules Protocol (`v0.0.608+`)

> **TOP-PRIORITY RULE:** Every mechanical effect, condition, passive, aura, zone, or item rule in 2d12 lives on the single unified `system.rules[]` architecture. **Never invent a one-off flag, a hardcoded item/card name check, or a parallel schema field.** Always audit the current system first; only if no existing primitive can express the mechanic cleanly, extend the canonical model step-by-step with Lucas.

---

## Architecture Map (Single Source of Truth)

```
config.mjs ──► facts.mjs (pure: the fact registry, the slug table, the three-answer test)
   │              │
   └─────────► fxrules.mjs (pure: the ten rule types, ends, ifAppliedAgain, zone rows, words, ruleIssues)
                  │
                  ├──► passives.mjs (host gating across all 7 passive hosts)
                  │       │
                  │       └──► rulequery.mjs (THE ONLY runtime query layer)
                  │               │
                  │               └──► all runtime readers (roll, defense, speed, combat,
                  │                    actions, hooks, senses, aura, zone, areafx, hud, sheets)
                  │
                  └──► fxsheet.mjs (unified STYLE-3 editor on all 8 hosts + AppliedEffect)
```

- **The fact engine (v0.0.746; stage 5, v0.0.750, made it the only one; `foundry/mockups/fx-redesign/final-spec.md`):** `facts.mjs` is pure and imports no reader: the fact registry (section 3 as data), the term grammar (`termIssues`), the three-answer test over a `FactSet`. A rule's stored `when` is read as it is (the compiler and the old matchers are gone); `rulequery.mjs` holds one fact builder a reading point and `hostFacts`. t503 tests the engine, t504 its parity with the answers frozen before stage 5.
- **8 Item Hosts:** `effect` (Effects & Conditions), `feature`, `talent`, `action`, `weapon`, `armor`, `gear`, `folk`.
  - Host gating is automatic in [`passives.mjs`](../module/passives.mjs): *active* Feature/Talent/Action, *wielded* Weapon, *worn* Armor, *carried (`quantity > 0`)* Gear, *owned* Folk, *enabled* ActiveEffect.
  - **Built-in sources (v0.0.772, P2):** a PC's worn armor's category (none: "No armor") gives the drawbacks of `config.mjs armorCategories` / `armorDrawbacks` as sources (`categorySources`; a drawback source carries its key in `drawback`). Never write a drawback on an item; switch one off with `limits` `ignoresDrawbacks`.
  - **Weapon property sources (v0.0.853, M5):** a wielded weapon's Puncture and Vicious give the rules of `config.mjs weaponPropertyRules` (`passives.mjs propertySources`, PCs and NPCs); one source for each wielded weapon, its host; their `when` names `weapon:is:host` ("with this weapon", v0.0.856: the roll marks its weapon, `__weapon:<id>`, and a weapon's own rules have it as host too). A new property with a rule goes there, never on the weapon item. "N[D]" in an `extraDamage` is the weapon's die on that Tier (`bonus.mjs dieDamage`).
- **Class resources ride on the model too (v0.0.612, the Sorcerer):** a stack counter is a valued Effect raised by an `afterAction` `moment` rule; `blood.mjs` only reads it for the two Action fields `bloodRelease` and `diceRule: "heat"` (no hook, no counter on the actor).
- **No legacy systems:** `appliedflags.mjs`, `Feature.hooks`, `Feature.defenses`, `Talent.modifiers`, `Weapon/Armor.dmgMods`, `Armor.properties`, `TWOD12.effectSettings`, and `hazard.mjs` are **retired**. Never re-introduce them.
- **No old-data readers (the Effects cleanup; v0.0.750 renamed every stored key, so a world from before it breaks):** `migrate`, `compile`, `upgradeRule`, `liftZone`, the nine legacy kinds (`weap`, `esc`, `uses`, `light`, `move`, `zone`, `bleed`, `builtin`, `raw`), `settings` on items, legacy applied-effect flags (`modifiers`, `bonuses`, `defenses`, `speedMods`...), `rulesOn` and the `half` rider are gone. A rule of an unknown kind does nothing (one console warning). Write data in canonical `rules[]` / `ends` only.
- **One formula resolver (v0.0.739):** every number a rule writes as a formula is read by `module/formula.mjs resolve` (+ − × ÷, ( ), floor ceil round min max abs, has(Name), `@origin.` `@target.` `@self.` `@value` `@cause.`, bare names; names from its `REFERENCES` table). A runtime reader calls `rulequery.mjs numberOf(formula, { actor, effect, origin, value, cause })`; never a new evaluator, never `Function(` (t496). Damage dice: `evalFormula(..., { dice: true })`.
- **Never hardcode card names in `module/`** (enforced by `t164.mjs` — only Basic Actions and Conditions may be referenced by name, and even Conditions should prefer `rulesOfType()` / `hasCore()` / `effectEnds()` over name checks).
- **Ask the rule, never the status (v0.0.741):** a reader tests what a Condition does (`hasCore`, `rulesOfType`, `effectRules`, the doomed `rolls` rule), never `statuses.has("<id>")` of a Condition that has rules; the 11 left (health states, bare-status fallbacks, labels, a diagnostic) are listed with why in t498, which fails on a new one. A test creature with a Condition carries its Effect (`tools/tests/condfx.mjs condKit`), not only the status.

---

## Step 1 — Audit Existing Capabilities FIRST (Mandatory Gate)

Before proposing **any** code change for a new Effect, Condition, Feature, Talent, Action passive, Equipment rule, Aura, or Zone, check all 6 surfaces below in order. The names are those of v0.0.750 (the Effect redesign's stage 5; the whole shape: `foundry/mockups/fx-redesign/final-spec.md` 2.2). A rule is `{ id, ruleType, when?, ...its keys }`.

### 1. The ten rule types (`RULE_TYPES` and `TYPES` in `module/fxrules.mjs`)
| `ruleType` | What it already handles |
|---|---|
| `rolls` | `whoseRolls` (`theirs` / `againstThem`): `boonsAndBanes` (`boons`, `banes`, `favored`, `doomed`, `timesValue`, `named` field/pressure/support), `empowered` (`amount` 1 to 5), `extraDamage[]` (`dice`, `pool`, `subtype`, `tiers`, `effect`, `text`), `ignores` (Cover, Range, Engaged, `conditions[]`), `raisesOwnCover`, `flanksWithAnyAlly`, `showsNote`, `ignoresGuard` (v0.0.852: "all" or N, read for each target by `bonus.mjs guardIgnoredBy`; Gap Thrust, Puncture); `oncePer`, `nextRollOnly`. Which rolls: its `when`. |
| `stats` | `stat`: `defense` (`defense` every / armor / ward / attr / steadiness, `amount`, `countsAs` bonus / setTo / increase, `named`), `speed` (`amount`, `countsAs` setTo / increase / atMost (v0.0.879: a cap, its formula may read `@origin.`), `minimum`), `resistance` / `weakness` / `immunity` (`subtype`, `amount`; "only the damage of its own Actions" is a `when`: `resistRulesFor`), `frequencyUses` (`frequency` round / encounter), `guard`, `rally`, `attributes`, `surgeStart` (v0.0.772: the encounter's starting Surge, `amount`), `material` (v0.0.851: Natural Armor, "counts as wearing" `material`, no amount; read by `rulequery.mjs materialOf` and the fact `X:material`), `coverGiven` (v0.0.869: the cover the creature gives when in the way, `coverLevel` low / medium / high, no amount; read by `rulequery.mjs coverGivenBy` in `cover.mjs`); `timesValue`. A `speed` rule whose `when` names an Action counts only for that use (`speedmods.mjs speedFor`). |
| `actionPoints` | `how` (`moreAtTurnStart`: Quickened, `regainsLess`: Slowed, `losesNow`), `amount` (number or formula), `timesValue`, `restFromNextRegain`, `endsAtTurnEnd`. |
| `atMoment` | (v0.0.887: at `damage`, a `when` holding `target:is:self` is the damage its bearer takes, read on the damaged creature by `triggers.mjs matchingTriggers`: Anoint in Ash) `moment` (`MOMENTS`, since stage 7b: turnStart, turnEnd, encounterStart, actionUse, actionRoll, damage, stateChange, and v0.0.879 effectGain: another creature gains an Effect, `effectcopy.mjs`; who and what by its `when`) and `does` (damage, givesEffect, postsMessage, raisesEscalation, copiesApplied: the bearer gains the same Effect for as long); each moment runs only its pairs (`MOMENT_PAIRS`). `actionUse` gives an Effect after a use its `when` matches (`action:paid` for the AP, `{ not: "action:with-release" }`), its value by `effectValue` (`how` raiseTo / raiseBy, `amount`, at most `capValue`); `oncePer`. v0.0.971: `actionRoll` gives an Effect after the bearer's own roll (its `when` has `user:is:self`, and `action:tier` for the Tier): `givesTo: "target"` gives it to each target the rule holds for, else the bearer gains it; `against: "target"` stores that creature as its aim (`automation.mjs applyRollMoments`). |
| `grants` | An `effect` (`effectValue`: `how` raiseTo / raiseBy / halfLevel) or an `action` (`actionAs` `known`/`uses`/**`offer`**, `useCount`, `apCost`, `boonsAndBanes`, `tierRiders[]`, `asReaction`, `askOnHud`), while it lasts or at a `moment` (`GRANT_MOMENTS`; see section 7 for an Action at a moment); `message { to, text }`. |
| `changesAction` | `what`: `actionLine` (`cardLine`, `line`, `extraDice`, `spendForDice`), `apCost` (`toAp`), `evadeSquares` (`squares`), `weaponProperty` (`weapons`, `gainsOrLoses`, `property`), `startingMastery` (`masteryProperty` or "any", `masteryAlso`, `masteryCount`, `masteryValue`; v0.0.939), `actionText` (`criticalText`, `effectsText`), `surgeCost` (v0.0.772: `amount`, may be negative, never below 0; `oncePer` turn / encounter), `rollChoice` (v0.0.873: `modifier` signature; the Actions in its `when` may roll it instead, against a Defense they list, chosen by the user; v0.0.874: `always`, for their rolls and DCs, `hooks.mjs rollSourceFor`), `useOption` (v0.0.874: `options` unfailing / apLess, `oncePer` rest: asked before the roll, `hooks.mjs useOptionFor`). `distance` (v0.0.875: `plus`, `bandsPlus` per range band, `setTo`, `ifShorter`; only a Distance in squares) and `traits` (`gains`, `loses`): the Action's view while used, `split.mjs changedView`. `toll` (v0.0.876: `ap`, `orSquares`, `orEffect`, `oncePer` turn): asked on the bottom bar when a [Move] Action's movement starts (`move.mjs tollAsk`); refused, the movement is cut and the user gains the Effect. `chargeLine` (v0.0.877: `minSquares`, `throughDifficult`): the Charge picker's minimum (squares moved) and Difficult Terrain at its usual cost (`hooks.mjs chargeLineFor`). A use from another Action's card (an @Use button) carries the fact `action:via:<its slug>` (v0.0.877; `split.mjs viaView`, the card's flag `via`). A Feature's `choosesOnRest` (a Talent category) and `chosenId` are read by the fact `action:chosen:host`. Which Actions: its `when`. |
| `limits` | `blocksActions` (which: its `when`, e.g. `action:reaction`, `action:trait:move` with `{ not: "action:name:stand" }`; v0.0.946: on an Action's own rule, `action:name:<itself>` with `{ not: "self:effect:..." }` also hides it from the lists until its user has that Effect, `usage.mjs stanceHidden`), `cantReactToOrigin`, `cantWillinglyMove`, `movement` (`direction` closerToOrigin / awayFromOrigin, `is` difficultTerrain / cant), `allTerrainDifficult`, `ignoresDifficultTerrain`, `passesThroughCreatures`, `creaturesNotDifficultTerrain`, `movementTriggersNoReactions` / `actionsTriggerNoReactions` (`condrules.mjs quietBy`), `cantUseConsumables`, `chosenWhenApplied` (Staggered: `chosenBlock`), `ignoresDrawbacks` (v0.0.772: the armor drawbacks of `config.mjs armorDrawbacks` that don't apply, with the rule's own `when`; `rulequery.mjs rulesOfType` drops them, its `opts.event` for a roll's or a use's terms). |
| `senses` | `sight` (none / obscured), `perceivedShift` (`perceivedBy`, `exceptOrigin`), `light` (`bright`, `dim`, `color`, `alpha`, `animation { type, speed, intensity }`; live-synced via `syncAppliedLight`), `givesSense` (a sense: name, range, gives, needs from `senseneeds.mjs`; Stone-Sense). |
| `aura` | An Emanation of `size`, its `inside` rows (section 5), `outlineColor`, `fillColor`, `drawn`. |
| `coreBehavior` | The 5 irreducible engine behaviors (`CORE_BEHAVIORS`): `heldInReach` (Grabbed), `forcedMoveLock` (Immobilized), `lowPosture` (Prone), `cornerPeek` (Leaning), `exhaustedSleep` (Exhausted). |

**Stacking (v0.0.778; book, Chapter 2, Stacking):** the same effect counts once: `rulequery.mjs rulesOfType` keeps, for each `sameKey` (an Effect's card slug with its aim, chosen type and Lingering subtype; a passive's host and slug; a built-in's id) and rule, the instance with the highest value. A `stats` rule's `countsAs: "bonus"` is a bonus or a penalty: they add up, a name to +2 and -2, the whole to 4 on a Defense, Speed or Steadiness (`fxrules.mjs bonusTotal`); `"increase"` is part of the value (No armor's -2), outside the limits; `"setTo"` halvings are each worked out from the Speed after increases, the lowest counts.

**The base a stat is colored against (v0.0.948; Lucas, on Aveline's red Speed: worn items don't color a stat):** `rulesOfType(..., { baseOnly: true })` gives the rules that make a creature's usual value: its always-on passives, and every rule of an item it wears, wields or carries, with or without a `when` (`passives.mjs isGearSource`: a passive whose host is an armor, a weapon or gear). The sheet and the HUD color a stat green or red when its value now differs from that base, so Conditions and Effects color it and Bulky doesn't. The breakdown still lists every line.

**An Action's rules (test t489):** an Action may hold only rules about itself: a `rolls` rule whose `when` holds `action:name:<its slug>`, or a `grants` of itself at a `moment` (Judge). What using it does is an Effect its Version applies (`fx`).

### 2. A rule's `when` (the facts; `module/facts.mjs`)
Every rule, row and ending may hold `when`: a list of terms, all must hold. A term is a fact string `subject:family:value` (`self:bloodied`, `target:effect:prone`, `action:trait:strike`, `source:trait:fire`, `user:tag:profane`), `{ not }`, `{ or: [] }`, `{ and: [] }`, or a number test `{ atLeast | atMost | equals: ["self:escalation", 2] }`. The dictionary is `facts.mjs` (final-spec section 3 as data: each family's subjects, class, reading points and words); a new test is a new family there, with its words.
- **Reading points (2.5):** each part of a rule is read at one point (R1 a roll is built, R2 resolved, D damage, C a creature goes Down, U1 / U2 an Action chosen / used, T / N a turn / an encounter, S standing, Z a row). `rulequery.mjs` holds one fact builder a point (`rollFacts`, `againstFacts`, `useFacts`, `damageFacts`, `standingFacts`, `rowFacts`) and `hostFacts` (the rule's own Effect: origin, cause, aim, sees). A target term is tested once per target (`forTarget`).
- **One Action's facts (v0.1.FX):** a reader that has the Action calls `useFactsOf(actor, item, { version, traits, weapon, ap, ... })` (`rulequery.mjs`, its contract above it), never `useFacts` by hand: it reads the traits, Path, School, name, printed AP, Frequency, Reaction and marks from the item. What nobody can say there is `null`, unknown, never 0 or "": the term and its `not` both close the rule. t675 asks each `action:` and `weapon:` fact through each reader: a new fact, or a new reader, gets its case there.
- **A spell's Path and School after the roll (v0.1.FX):** the traits kept for later (a card's flag, its damage, an Effect's `cause`, a Zone's, a Save's Action) carry `spellMarks(ranks)` (`rollsource.mjs`) beside them, so `source:path`, `cause:path` and their Schools read there as they do at the roll (Unburnt). Code that stores an Action's traits adds them; code that prints a stored list skips what starts with `__`.
- **The answer:** `ruleHolds(rule, facts, effect)` (holds, fails or unknown; a term that can't be read closes the rule, never opens it). Why it is off: `whyNotWords`; the words of a `when`: `whenText`. The roll dialog's n/a chips: `effects.mjs modifierList(..., { withDropped: true })`; the player may switch one on by hand (its `force`).
- **The check (`ruleIssues`, `itemIssues`):** a term every part can't read at its point is "split this rule"; an invalid term, a key the type doesn't have, a missing head are issues; a slug nothing answers to is a warning. t507 runs it over every shipped item (zero, no allowlist); t509 checks that shipped `when`s are in the sentence's order (what is rolled or used, the other creature, the damage, the bearer, the origin, the cause).
- **The Action DC (v0.1.0):** an applied Effect that an Action gave keeps `flags.twod12.actionDc` (11 + the Modifier used). Break Free rolls against it, and so does a Check chip with `eases:<condition slug>` (Rouse; `helpally.mjs`), whose Tier lowers or ends the condition; one that another Effect brings (`linkedTo`) is never eased.
- **`heldInReach` on the map (v0.1.1; `held.mjs`):** its holder is the Effect's `origin`. It ends out of the holder's Reach, the holder moves its creature past the Immobilized, and the holder's Advance can drag it (the combatant flag `dragging`; the price is the mover's `drag` in `moverules.mjs`). Any Effect with this core behavior gets all three.
- **The cause:** an applied Effect stores what gave it, `flags.twod12.cause` = `{ originUuid, actionName, tier, ap, traits }` (`effects.mjs causeFrom`, from the sender's `origin.cause`; t499 lists the senders); its rules may name `cause:tier`, `cause:ap`, `cause:trait:x`, and a formula `@cause.tier`. The creature it is aimed at: `flags.twod12.aimUuid` (`createEffect`'s `over.aim`), read as `target:is:aim` / `aim:*`.

- **v0.0.939:** the fact `X:negative-effect` (a Condition but Empowered and Quickened, or an Effect with `negative` on: set it on every new Effect that is bad for its bearer; t629 checks the shipped ones). `rollChoice` takes `defense` instead of `modifier` (`hooks.mjs rollAgainstFor`, its `when` tested on each target). v0.0.976: `defense: "lowest"` is no choice: the roll faces the target's lowest Defense, its six compared with their bonuses (`hooks.mjs rollsLowest`, `defense.mjs computeDC`; Quick Study). `stats` has `overcastRank` (`amount`, `fromRank`, `when` action:path / action:school), and `frequencyUses` reads its `when` (`action:name`). An `actionLine`'s `when` sees the traits of the weapon used.

- **v0.0.957 (Hindered, or Hindered 2):** `hasValue` with `valueOptional` on an Effect: its value may be left out. The fact `cause:valued` (now) says whether it has one, so each rule holds for its own kind. Read the value given with `fxrules.mjs givenValue`, never `hasValue` by itself. The two kinds are separate instances (`rulequery.mjs sameKey`).

### 3. Ends (`ends` in `fxrules.mjs normEnds`)
- `duration` (`until` endOfTurn / rounds / fading / endOfEncounter, `rounds`)
- `save` (`attribute`, `dc` (a number or `origin`), `rolled` endOfTurn / **withShakeOff** (surfaces Shake Off in the HUD's Situational tab), `onTier2` nothing / ends / halvedAndEnds)
- `originSustains` (`{ ap }`, v0.0.939, [Sustained]): on each of its origin's turns after the first, once, that many AP make it last 1 more round (`sustain.mjs`; an Action with the trait needs nothing on its Effects, their cause names it).
- `originBecomes` (down / bloodied / strained), `theyUseAction` (true, or `{ when }`; `lastsThroughIt`: it lasts through that Action and ends once it is over: `inProgress`, set by `bonus.mjs expireOnUse`; a reader about a new Action passes `newAction`, v0.0.951), `theyRoll` (true or `{ when }`), `theyLeaveSquare`, `originStopsThreatening`, `theyGainHigherGuard`, `originPlacesAgain` (a Zone placed again ends the earlier one), `someoneEndsIt` (`who`, `ap`). An ending's `when` is read by `bonus.mjs actionEndHolds`.

### 4. If it's applied again (`ifAppliedAgain` in `fxrules.mjs`)
- `stacking`: none (v0.0.779: each instance keeps its own time and the highest applies; one that another covers, a value at least as high ending no sooner, is never made or goes; an Aura's, a Zone's or a linked instance is never covered), `onePerSubtype` (Lingering), `stackSeparately`, `replace`
- `exclusiveGroup` + `exclusiveGroupMax` (enforced via `rulequery.mjs enforceExclusivity`; the Effects one use gives to two creatures are one, v0.0.951: two on the same creature are two uses)
- `toggles` (v0.0.871; the book, Chapter 2, Toggle): applied again by the same origin, the one it has ends instead (`effects.mjs createEffect`); `useAction` switches it off first, at no cost (`effects.mjs toggleOff`)

### 5. Zones and Auras (`system.zone` on an Effect, an `aura` rule; `areafx.mjs` / `zone.mjs`)
- One row list, `inside[]` (`normRow`): `{ row, affects, alsoOrigin, when, ... }`, `row` givesEffect (`effect`) / heals (`amount`) / hazardousTerrain (`damage[]`, `patterns`) / difficultTerrain / gainsGuard (`amount`), `affects` allies / enemies / everyone (from the origin's side). A Zone adds `area` (fromAction / setHere), `shape` (emanation, burst, line, cone since v0.0.964, trail), `size`, `outlineColor`, `fillColor`, `drawn`; its endings are its Effect's Ends.
- A placed Zone's flags hold `inside` and `cause` (the placing Action's traits, AP and Tier): its Hazardous Terrain damage carries them and its origin, so a resistance limited by a `when` to the bearer's own Actions answers it, and the Effects it gives store the cause.
- **A row's `when` (Burning Ground):** terms over the cause (`{ atLeast: ["cause:ap", 3] }`), read through `insideFor(inside, cause)`: a failing row is off; no cause: off.
- **A row's terms about the creature (v0.0.887, Ashfall):** a `target:` term (`{ not: "target:resists:fire" }`) is kept by `insideFor` and read for each creature the row would reach (`areafx.mjs reaches`, `rowFits`, with `rulequery.mjs rowFacts`). The fact `X:resists:<subtype>`: a Resistance or an Immunity of that subtype (`rulequery.mjs resistsOf`: its own line or a `stats` rule).
- **An Area's creatures by their terms (v0.0.891, Censer Smoke):** `areaCfg.when`, terms about each creature (`target:…`, read at Z with `rulequery.mjs areaTargetFits` and `rowFacts`), filters who an Area affects after its side (`template.mjs startTemplate`). Checked by `fxrules.mjs areaWhenIssues` (an Area needed, each term about the creature); edited on the Action sheet's Area part ("Only", saved whole).
- **A movement Reaction that disrupts the movement (v0.0.899, Not One Step):** `disruptsMove` ("t2", "t3"; `fxrules.mjs DISRUPTS_MOVE`, checked in `itemIssues`: a Reaction at movement or entering). After a used row's Tier, `moment.mjs disruptsAt` decides and `disruptMove` sends the mover back to the moment's Move back square with no refund and ends its movement (`movestate.mjs` "ended"). Edited on the Reaction listing's "then" line (`fxlines.mjs TRIGGER_LINES`, `fxreaction.mjs TRIGGER_FIELDS`).

### 6. Compendium Conditions & Effects (`tools/content.mjs`)
- Check whether an existing Condition or Effect already exists and can simply be referenced via `@Apply[...]` or a `grant` rule.

### 7. The Situational tab: an offer, a question or a Reaction (v0.0.632 to v0.0.634, Lucas's I4 steps 1 to 6)
Nothing in `hud.mjs` names a cause or an Action: the cause says what it offers, and the shape follows the rule's `when`.
- **An offer (a standing line):** `grants` of an Action with `actionAs: "offer"` and no `moment` (Prone offers Stand and Crawl; Immobilized and Grabbed, Break Free). The creature keeps no copy; `rulequery.mjs offersOf(actor)` lists each Action once with all its causes, and the HUD draws one line per set of causes (an Action the creature lacks shows off). **Shake Off is implied** by an Effect whose Ends is a Shake Off Save: no rule. An offer is no buff (`effectPolarity`).
- **A question (Use / Skip at a moment):** `grants` of an Action with `moment` `encounterStart`, `turnStart` or `markedGoesDown` (any `actionAs` but `offer`): the creature is asked in its Situational tab at the grant's Uses cost (`apCost`, `asReaction`); an Action that marks asks "Which creature?" (`encstart.mjs`, one question at a time per creature). At the start of the encounter each one is a row of the GM's start stack, asked in turn on Begin (`startstack.mjs`, the book's Chapter 2).
- **A Reaction (the Reactions prompt: timer, stack; stage 7, v0.0.770-774):** the Action stores `trigger: { moment, when }` (v0.0.868: plus `also`, a list of other `{ moment, when }` it may come at; read with `fxrules.mjs triggerFor`) (one moment of `fxrules.mjs MOMENT_LIST`, 12; its `when` the same terms as a rule's, read at the moment's point by `moment.mjs collectTriggered` through `rulequery.mjs momentFacts` / `triggerTest`, checked by `triggerIssues`).
- **What goes off by itself (v0.0.887, v0.0.889):** a Last Gasp Reaction (Kindling, Dying Flare), and an Action with a `trigger` that is no Reaction and has no `reactionUse` (`moment.mjs isAutoFeature`: a Feature nothing stops). `collectTriggered` finds it as a Trigger and `openMoment` uses it at once on its owner's client (`runAuto`), no question. A Last Gasp Reaction still passes `blockedWhy` (Staggered, its Frequency, its cost); when blocked, the chat's "No Reactions" line says why. The Action sheet's "Goes off by itself" part is the Feature form.
- **What a Reaction stores beside it:** `reactionKind` (Interrupt: before it; Trigger: after), `reactsTo` (`user`, `target`, `self`, `pick`: chosen when used, `group`), `heldDamage` / `heldEffects` (what a used Interrupt does to what it holds) and `triggerText` (the card's line). A Reaction, or an Action whose cheapest Version is used as one (`system.reactionUse`: Judge's 0R). The Distance line, Line of Effect and perceiving stay code.
- **The Reaction editor (v0.0.774, `module/fxreaction.mjs`):** the Action sheet's Reaction section is a listing like a rule's (`fxlines.mjs TRIGGER_LINES`, its controls `TRIGGER_FIELDS`; t493): "is" Interrupt or Trigger, "on" the moment, its "if" lines, "used on", "holds", "card". "+ Add › Only when…" offers only what the moment reads (`triggerFamilies`); `{ }` shows the stored trigger (`fxcode.mjs triggerToCode` / `checkTrigger`). Each control writes only its own path; the trigger is saved whole (`replaceWhole`). Its sentence (`triggerSentence`) is frozen by t524.
- **A Chain Action (v0.0.783, `module/chainrun.mjs`):** the trait `chain` with `system.chainStops`, a `when` list read at each link through `rulequery.mjs chainLinkFacts` / `chainStopHolds` (`actionRoll` facts; the link's Tier is `action:tier`); `[]` never stops. Tumble: `[{ atMost: ["action:tier", 1] }]`. `fxrules.mjs chainIssues` checks the pair (a trait without the field, a field without the trait, bad terms) and `chainSentence` writes the card's line. No card name in `module/`.
  - **The Save kind (v0.0.784):** a [Chain, Save] Action's links are its targets' own Saves on its Save card (`chainrun.mjs saveHere`, `inline.mjs saveRoll` on the saver's answerer's client; rows found by token, never re-indexed); the fact `roll:critical` (the roller's own Critical, `performCheck`'s `crit`) is given by `chainLinkFacts`' `roll` (the link's kind, Attribute, Critical): `["roll:critical"]` stops on a Critical Save.
- **What stays hand-drawn:** blocks that show a state, not an offer: Hiding, the marks placed or carried, the Lingering list (its rows and the GM's Add / End), the Charge's waiting attack, Reload.
- **Never:** a `message` that names an Action (retired in v0.0.634; an old one is read as a grant at its moment), or a check of a card's name in the HUD.

---

## Step 2 — Decision Gate (Stop & Confirm Before Extending)

- **An Action's rules (v0.0.734, test t489):** an Action may hold only rules about itself (Step 1, section 1). What using it does is an Effect its Version applies (`fx`), never a rule on the Action (passives.mjs reads an Action's rules as always on).

1. **If existing primitives express it cleanly:** compose the Effect/Item directly in data (`tools/content.mjs` or `book/cards/stage0/*.json`) using `rules[]` (each with its `when`) + `ends` + `ifAppliedAgain` + `zone`. **Zero runtime code changes needed.**
2. **If it is NOT cleanly possible with what we have:** **STOP. Do NOT hack around it with a flag, a card-name check, or a partial patch.** Present to Lucas:
   - What the new mechanic requires.
   - Exactly why the ten rule types / the facts of a `when` / `ends` / `ifAppliedAgain` / `zone` cannot express it cleanly.
   - Where the smallest, most reusable extension belongs (in preference order):
     1. A new option on an **existing rule type** (e.g. a new `moment`, `limits` flag or `stat`), or a new fact family in `facts.mjs`.
     2. A new option on **`ends`**, **`ifAppliedAgain`**, or an **`inside`** row (Aura/Zone).
     3. A new **`CORE_BEHAVIORS`** entry (only if truly irreducible spatial/subsystem state).
     4. A new **11th `RULE_TYPES`** entry (last resort — requires strong justification).
   - Wait for Lucas to confirm the design before implementing.

---

## Step 3 — Step-by-Step Checklist When Extending the Engine

Execute these steps **in order** so no layer is missed or left half-wired:

1. **Facts (`module/facts.mjs`), when the mechanic needs a new test:** a family in the registry with its subjects, class, reading points and words (t503 checks each family has them). Never a new field that a reader tests by hand.
2. **Pure Model (`module/fxrules.mjs`):**
   - **The type registry:** a type's key goes into its `TYPES` entry: `heads`, `parts` (each with its reading point and its readers), `keys`, and its `normRule` / sentence / label / `isEmpty` / polarity (`normRule`, `sentence`, `ruleLabel`, `isEmptyRule` and `rulequery.mjs effectPolarity` only dispatch). Ends, `ifAppliedAgain` and rows keep `normEnds` / `normIfAppliedAgain` / `normRow`.
   - **The check:** `ruleIssues` reads `TYPES`, so a new key is allowed once it is there; a part's point decides which terms its `when` may hold. t507 must stay at zero issues over every shipped item.
   - **Items store rules sparse:** an item's `rules`, `ends` and `ifAppliedAgain` hold only what differs from the defaults (`sparseRule`, `sparseEnds`, `sparseIfAppliedAgain`; the editor saves whole lists through `replaceWhole`, so a deleted key is gone). A reader never reads `system.rules` raw (`itemRules` / `effectRules`, t495).
   - **A moment runs only its pairs** (`MOMENT_PAIRS`); a new moment or `does` adds its pair with its reader, and the editor's list follows.
   - Add the hover-card text (`hoverCardText`) when the sentence alone isn't enough.
3. **Runtime Query (`module/rulequery.mjs`):**
   - Keep the acyclic DAG intact (`config.mjs` → `facts.mjs` → `fxrules.mjs` → `passives.mjs` → `rulequery.mjs` → runtime readers).
   - Expose or update pure query helpers (`rulesOfType`, `ruleHolds`, the fact builders, `hasCore`, `effectPolarity`, `effectWhat`, `enforceExclusivity`).
   - **Runtime Reader(s) (`module/*.mjs`):** a new sender of Effects passes its cause (`applyEffects` / `createEffect` with `origin.cause = { actionName, tier, ap, traits }`, and a spell's Echo with `...echoRounds(echo)`; t499 lists the senders). Wire the consumer through `rulequery.mjs` only (`rulesOfType` + `ruleHolds` with the point's facts). If the rule affects `AppliedEffect` editing (token light, duration), wire live sync in `module/fxsync.mjs` + `module/fxapplied.mjs`; HUD polarity or Situational buttons go through `module/hud.mjs`'s capability and ends queries.
4. **Unified Editor UI (`module/fxsheet.mjs`):**
   - Since v0.0.752 (stage 6) the editor is a listing: a new key goes on one line of its type in `module/fxlines.mjs TYPE_LINES` (its `paths`, its keyword, its words, its `seed`), and its control in `fxsheet.mjs FIELDS[type][line]`, writing only that line's paths (t493 checks both; zero hardcoded `#hex`, zero unapproved `data-tooltip` / `title=`).
   - A new fact family gets its `slot`, `menu` words and `picker` in `facts.mjs` (`SLOTS`, `MENU`, `SEARCH`): "+ Add › Only when…" then offers it on the rules that can read it. A rule's `when` is edited in the listing. A key a Reaction stores goes on a line of `fxlines.mjs TRIGGER_LINES` and its control in `fxreaction.mjs TRIGGER_FIELDS` (v0.0.774).
   - Wire event binding and `saveUpdate` so both Item sheets (all 8 hosts) and `AppliedEffect` edit it identically.
5. **Compendium / Card Content (`tools/content.mjs` or `book/cards/stage0/*.json`):**
   - Author the card/effect using the new canonical field (in `rules[]`).
6. **Tests & Verification:**
   - Add a dedicated unit test `tools/tests/tNNN.mjs` covering: `normRule` / sentence / hover card / `ruleIssues`, `rulequery.mjs` evaluation (including the `when` + host gating), runtime behavior, and `fxsheet.mjs` render/save round-trip.
   - Run full verification: `node tools/tests/run.mjs` (0 changed, 0 failed — including `t164`, `t264`, `t337`, `t353`), `node book/ruler/spec.mjs --check`, `bash book/tools/guard.sh check`.
   - Update `system.json`, `docs/reference.md`, `foundry/to-test.md` + `node tools/build-checklist.mjs`, `foundry/foundry-backlog.md`, and `HANDOFF.md`.

---

## Step 4 — Merging / Pulling This Branch Into Another Active Branch (Safeguards)

When pulling `pack-effects-unify-4` (or `v0.0.606+`) into a parallel feature branch (e.g. `pack-magic-kit`), follow these rules strictly during conflict resolution:

1. **NEVER resurrect deleted legacy files.** Keep all 8 retired files deleted:
   - `foundry/twod12/module/halfhint.mjs`
   - `foundry/twod12/module/appliedflags.mjs`
   - `foundry/twod12/module/hazard.mjs`
   - `foundry/twod12/module/fxdetails.mjs`
   - `foundry/twod12/module/condnum.mjs`
   - `foundry/twod12/module/settingsmigrate.mjs`
   - `foundry/twod12/templates/parts/settings.hbs`
   - `foundry/twod12/templates/parts/preds.hbs`
2. **NEVER re-introduce retired schema/config keys.** Since v0.0.750 that includes the old rule shape (`kind` and its ten values `act` to `core`, `gate`, `filter`, `bb`, `emp` and its `enf`, `dmg`, `ign`), `lifecycle`, `flags.twod12.context` and `vsTarget`; keep `TWOD12.effectSettings`, `"called-out"` (in `twod12.mjs` & `statuspal.mjs`), `"hazard"` `RegionBehavior` (in `system.json` & `lang/en.json`), `Feature.hooks`/`defenses`, `Talent.modifiers`, `Weapon/Armor.dmgMods`, `Armor.properties`, and `settingsField` removed; also `rulesOn` and an Effect's `system.duration` (the Effects cleanup).
3. **Preserve BOTH branches' new features on shared files** (`tools/content.mjs`, `actions.mjs`, `hud.mjs`, `actor-sheets.mjs`, `to-test.md`, `docs/reference.md`, `HANDOFF.md`) — never blindly accept `ours` or `theirs`.
4. **Convert any new Effects, Features, Passives, Auras, or Zones from the target branch** to canonical `rules[]`, `ends`, `ifAppliedAgain`, `zone` (`flags.twod12.zone` / `areafx.mjs`), and `rulequery.mjs` imports — and grep the merged repo to verify **zero** remaining imports of `appliedflags.mjs` or `hazard.mjs` and **zero** legacy `settings:`/`hooks:` on active items.
5. **Post-merge sync & verification gate (must all pass before committing the merge):**
   - Bump `foundry/twod12/system.json` to a version **higher than both branches** (above `0.0.609`), merge both branches' changelog entries into `docs/reference.md` (the copy `foundry/reference.md` is gone since 2026-12-09).
   - Merge `foundry/to-test.md` (keeping failed/open tests + new tests from both branches, without re-adding already-pruned passed tests) and run `node foundry/twod12/tools/build-checklist.mjs`.
   - Refresh local `packs/_source` (`node foundry/twod12/tools/build-packs.mjs || true`).
   - Run syntax check on all `foundry/twod12/module/*.mjs`, `node foundry/twod12/tools/tests/run.mjs` (0 failed; `t353` parity 100% matched; `t164`, `t264`, `t268`, `t337`, `t354`–`t358` all ok), `node book/ruler/spec.mjs --check` (`ok`), and `bash book/tools/guard.sh check` (`69 files OK`).

**Done once (v0.0.612, 2026-12-02):** this branch was merged into the Sorcerer line (`claude/gifted-hopper-offo0i`: v0.0.604 to v0.0.606) under these rules; the record is `foundry/merge-plan-effects.md`, section 6. The Sorcerer line's tests t353 to t363 became t364 to t374; its Fireblood and Unburnt were ported from `Feature.hooks` to `rules[]` with the two options above (Lucas, Sorcerer S31).
