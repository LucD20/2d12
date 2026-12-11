# 2d12 Effects & Rules Protocol (`v0.0.608+`)

> **TOP-PRIORITY RULE:** Every mechanical effect, condition, passive, aura, zone, or item rule in 2d12 lives on the single unified `system.rules[]` architecture. **Never invent a one-off flag, a hardcoded item/card name check, or a parallel schema field.** Always audit the current system first; only if no existing primitive can express the mechanic cleanly, extend the canonical model step-by-step with Lucas.

---

## Architecture Map (Single Source of Truth)

```
config.mjs ──► facts.mjs (pure: the fact registry, the slug table, the three-answer test)
   │              │
   └─────────► fxrules.mjs (pure 10-kind model, gate, ends, lifecycle, zone; compileWhen)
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

- **The fact engine (v0.0.746, the redesign's stage 2; `foundry/mockups/fx-redesign/final-spec.md`):** `facts.mjs` is pure and imports no reader: the fact registry (section 3 as data), the term grammar (`termIssues`), the three-answer test (`testWhen`: holds, fails, unknown, with its miss) over a `FactSet`. `fxrules.mjs compileWhen` turns today's stored fields into terms (cached by the rule object); `rulequery.mjs` holds one fact builder a reading point (`rollFacts`, `againstFacts`, `useFacts`, `damageFacts`, `standingFacts`, `rowFacts`) and `hostFacts` (a rule's own Effect: origin, cause, aim, sees; lazy). t503 tests the engine, t504 its parity with the old matchers.
- **8 Item Hosts:** `effect` (Effects & Conditions), `feature`, `talent`, `action`, `weapon`, `armor`, `gear`, `folk`.
  - Host gating is automatic in [`passives.mjs`](../module/passives.mjs): *active* Feature/Talent/Action, *wielded* Weapon, *worn* Armor, *carried (`quantity > 0`)* Gear, *owned* Folk, *enabled* ActiveEffect.
- **Class resources ride on the model too (v0.0.612, the Sorcerer):** a stack counter is a valued Effect raised by an `afterAction` `moment` rule; `blood.mjs` only reads it for the two Action fields `bloodRelease` and `diceRule: "heat"` (no hook, no counter on the actor).
- **No legacy systems:** `appliedflags.mjs`, `Feature.hooks`, `Feature.defenses`, `Talent.modifiers`, `Weapon/Armor.dmgMods`, `Armor.properties`, `TWOD12.effectSettings`, and `hazard.mjs` are **retired**. Never re-introduce them.
- **No old-data readers (the Effects cleanup):** `migrate`, `compile`, `upgradeRule`, `liftZone`, the nine legacy kinds (`weap`, `esc`, `uses`, `light`, `move`, `zone`, `bleed`, `builtin`, `raw`), `settings` on items, legacy applied-effect flags (`modifiers`, `bonuses`, `defenses`, `speedMods`...), `rulesOn` and the `half` rider are gone. A rule of an unknown kind does nothing (one console warning). Write data in canonical `rules[]` / `ends` only.
- **One formula resolver (v0.0.739):** every number a rule writes as a formula is read by `module/formula.mjs resolve` (+ − × ÷, ( ), floor ceil round min max abs, has(Name), `@origin.` `@target.` `@self.` `@value` `@context.`, bare names; names from its `REFERENCES` table). A runtime reader calls `rulequery.mjs numberOf(formula, { actor, effect, origin, value, context })`; never a new evaluator, never `Function(` (t496). Damage dice: `evalFormula(..., { dice: true })`.
- **Never hardcode card names in `module/`** (enforced by `t164.mjs` — only Basic Actions and Conditions may be referenced by name, and even Conditions should prefer `rulesOfKind()` / `hasCore()` / `effectEnds()` over name checks).
- **Ask the rule, never the status (v0.0.741):** a reader tests what a Condition does (`hasCore`, `rulesOfKind`, `effectRules`, the doomed act rule), never `statuses.has("<id>")` of a Condition that has rules; the 11 left (health states, bare-status fallbacks, labels, a diagnostic) are listed with why in t498, which fails on a new one. A test creature with a Condition carries its Effect (`tools/tests/condfx.mjs condKit`), not only the status.

---

## Step 1 — Audit Existing Capabilities FIRST (Mandatory Gate)

Before proposing **any** code change for a new Effect, Condition, Feature, Talent, Action passive, Equipment rule, Aura, or Zone, check all 6 surfaces below in order:

### 1. The 10 Canonical Rule Kinds (`RULE_KINDS` in `module/fxrules.mjs`)
| Kind | What it already handles |
|---|---|
| `act` | Rolls `by` or `against` the bearer filtered by traits/roll kind/attributes/Basic Action, `vs` (`any`/`origin`/`marked`/`notorigin`/`target`), `uses` (`every`/`round`/`next`): Boons/Banes (`byValue` supported), Favored/Doomed, named (`field`/`pressure`/`support`), Empowered/Enfeebled, extra Damage instances (per tier, `[W]` subtype, optional rider), Ignore penalties (Cover, Range, Engaged, `ignoreCond[]`), Roll Note. |
| `value` | `defense` (`all`/AD/WD, `vs`, `tags[]`, named, `byValue`), `speed` (`bonus`/`inc`/`set`, `byValue`, `min`), `guard` (per-source Guard Effect formula evaluated on apply, shown on HUD pill, reduced in parallel on Guard damage), `rally` (formula + range), `resist` (`resist`/`weak`/`immune` + subtype + number/formula; **`own`**, v0.0.612: only against the damage of the bearer's own Actions with the listed traits, its Zones' Hazardous Terrain and the Lingering it gives included: `rulequery.mjs:resistRulesFor(actor, { originUuid, traits })`), `uses` (extra `round`/`encounter` frequency uses). |
| `ap` | `turnStart` (up only: Quickened) / `regain` (down only: Slowed) / `loseNow`, `amount` (number/formula, `byValue`), `carryToRegain`, `endAfterSpend` (regain). `maxDelta` is never read (Max AP always moves). |
| `moment` | Triggers (`turnStart`, `turnEnd`, `encStart`, `onDamage`, `markDown`, `allyState`, `damagedDown`, **`afterAction`**) → Do (`damage`, `grantEffect`, `message` (text only since v0.0.634: never an Action button), `escalation`; each trigger runs only its pairs, `KINDS.moment.pairs`; `heal` and `guard` have no reader), with pool/subtype/tag/range filters. **`afterAction`** (v0.0.612; runs `grantEffect` only): after the bearer uses an Action matching `filter` (traits, Basic Action) that cost `minAp` AP or more, `oncePerTurn`; a valued Effect is `valMode: "set"` or `"increase"` by `val`, at most `valMax`, and `notOnRelease` skips an Action a release went into (`automation.mjs:applyAfterActionMoments`, `rulequery.mjs:afterActionRules`). |
| `grant` | Grants a linked Effect (valued `set`/`increase`/`halfLevel`, `lasts`/`turn`/`enc`/`damage`/`markDown`, optional `wait` HUD prompt) or Action (`has`/`uses`/**`offers`**, AP override, b/b, tier riders, `asR`; see section 7 for an Action at a moment). |
| `modact` | `basicLine` (modify Basic Action line/extra dice/spend AP for dice), `apCost` (change Action/mark AP cost), `evadeMore` (+squares), `weaponProp` (gain/lose property), `mastery` (starting Mastery), `actionText` (Critical/Effects text). |
| `limit` | `noReactions` (`all`/`vsOrigin`), `blockActions` (by traits, Basic Actions, or `exceptBasic`), `blockDrag`, `moveDir` (`closer`/`away` + `difficult`/`cant`), `allTerrainDifficult`, `passCreatures`, `noCreatureDt`, `noConsumables`, `ignoreDifficultTerrain`, `noMoveReactions` / `noActionReactions` (v0.0.703; read since v0.0.734: the creature triggers no enemy Reactions with its movement / its Actions, `condrules.mjs quietBy`). |
| `sense` | `sight` (`none`/`obscured`), `perceiveShift` (`-1`/`+1`, `shiftWho`, `shiftExcludeOrigin`), `light` (`bright`/`dim`/`color`/`alpha`/animation — live-synced via `syncAppliedLight`), `grant` (a sense: `name`, `range`, `gives`, `needs` from `senseneeds.mjs`; Stone-Sense). |
| `aura` | Emanation of `size` with unified `inside`: repeatable `carries[]` (Effect UUIDs with per-row `who`/`self`), `heal`, `ht` (Hazardous Terrain), `diff` (Difficult Terrain), `guard` (Guard at turn start). |
| `core` | The 5 irreducible engine behaviors (`CORE_BEHAVIORS`): `heldInReach` (Grabbed), `forcedMoveLock` (Immobilized), `lowPosture` (Prone), `cornerPeek` (Leaning), `exhaustedSleep` (Exhausted). (v0.0.725: `hazardRescue` retired: Imperiled ends with `ends.leave`.) |

### 2. Shared Per-Rule Conditional Gate (`gate` / "When it works" in `fxrules.mjs`)
Every rule on every host already supports `ruleActive(rule, ctx)` with:
- `minEsc` (Escalation ≥ N)
- `sees` (can see `origin`: `""`/`origin`/`marked`)
- `selfState` (`bloodied`/`strained`) & `targetState` (`bloodied`/`strained`/`bloodiedBefore`/`strainedBefore`; v0.0.614: a `modact` `basicLine` rule has no `state` of its own: its gate's `targetState` is the card line it writes, read with `fxrules.mjs lineState`, and its query passes `targetAsLine` so the state isn't tested)
- `turnMove` (`movedSinceStrike` / `stayedThisTurn`)
- `hasCond` / `lacksCond`
- `when` (v0.0.740): a list of terms, all must hold: a fact (`"target:cond:prone"`), `{ not }`, `{ any: [] }`, `{ all: [] }`, `{ gte | lte | eq: ["esc", 2] }` (`fxrules.mjs predTest`). The editor writes Who · has / doesn't have · Condition rows; other shapes are written in content and show as their words (`FACT_WORDS`).
- **Facts (v0.0.740):** a gate reads only the bearer's facts, `rulequery.mjs factsOf(actor, opts)` → `{ has: Set, num: Map }`: `self:state:*`, `self:cond:<status id>`, `self:effect:<name>`, `self:core:<behavior>`, `self:sees:origin`, `self:turn:movedSinceStrike`, `self:turn:stayed` (the moveState flag), `target:state:*`, `target:cond:*`, `action:trait:*` / `action:basic:*` (opts.traits / basic), num `esc`. A new gate test is a new fact there plus its words in `FACT_WORDS`.
- **Context (v0.0.742):** an applied Effect stores what gave it, `flags.twod12.context` = `{ origin, action, tier, ap, traits }` (`effects.mjs contextFrom`, from the sender's `origin.ctx`; read with `rulequery.mjs contextOf`). Its own rules' `when` may name `context:tier:N`, `context:ap:N`, `context:trait:x`; a formula reads `@context.tier` / `@context.ap` (`numberOf` defaults to the Effect's context); `rulesOfKind` entries carry `context`.

**Why a gate is closed (v0.0.649):** `gateWhyNot(rule, ctx)` returns the first failing test as words ("your Escalation is 1 (it works at 2 or more)", "you don't see Ogre Chieftain now"), or `""`; `ruleActive` is `!gateWhyNot(...)`, so a new gate option is written once, in `gateTerms` (v0.0.740: the typed fields compiled to tests over facts, then the `when` terms), with its words. Two opt-in options carry the reasons to the roll dialog only: `rulequery.mjs rulesOfKind(actor, kind, { withInactive: true })` (the dropped entries come back with `inactive: true, why`) and `effects.mjs modifierList(..., { withDropped: true })` (also once-used, ignored Conditions and origin mismatches, with `match: false, naWhy`). Every other caller keeps the list of active rules. Since v0.0.652 (Lucas: "allow manually toggling on/off") the dialog lets the player switch such a line on by hand (the chip's `force`); its id is then sent in `fx` and `resolveModifiers` counts it, as it counts any id it is given.

### 3. Unified Ending Triggers (`ends` in `fxrules.mjs`)
- `time` (`turnStart` / `turnEnd` / `rounds` / `encounter` / `fading`)
- `save` (End of Turn / Start of Turn / **Shake Off** — automatically surfaces Shake Off in HUD Situational; `t2: "halfEnd"` supported)
- `action` (when bearer uses a matching Action; no filter = any Action, met only by an Action's use, never a Save or a Check; **`after`** (v0.0.736, Never the Same Way Twice): it lasts through that Action and ends once it is over: the first matching use arms it (`armed`, runtime state on the applied Effect's `flags.twod12.ends`), and `bonus.mjs endArmed` deletes it when its bearer starts another Action (not a use its card grants) or its turn ends), `leave` (leaves square), `unthreatened` (origin stops threatening), `originState` (origin becomes Down / Bloodied / Strained), `higherGuard` (bearer gains a strictly higher Guard, including unspent-AP Guard), `keepAfterCombat` (opt-out checkbox: by default EoT/rounds/Fading/EoE, Guard, and Lingering end when combat ends), `hit` (hit by attack/damage)

### 4. Lifecycle & Stacking (`lifecycle` in `fxrules.mjs`)
- `stacking`: `default` (keep higher & longer), `perSubtype` (Lingering), `separate`, `replace`
- `exclusiveGroup` + `exclusiveMax` (enforced via `rulequery.mjs:enforceExclusivity`)
- `sustainAp` (reserved for sustain costs)

### 5. Spatial Zones (`system.zone` on Effect items + `areafx.mjs` / `zone.mjs`)
- Shares the exact same `inside` structure as `aura` (`carries[]`, `heal`, `ht`, `diff`, `guard`) plus `shape`, `size`, `outline`, `fill`, and `ends` (a Zone's own: `time` in rounds or EoE, `originState`, `someone`, and **`recast`**: its origin placing it again ends the earlier one).
- A placed Zone keeps the placing Action's traits (`flags.twod12.zone.srcTraits`): its Hazardous Terrain damage carries them and its origin, so a `resist` rule limited to the bearer's own Actions (`own`) answers it.
- A placed Zone also keeps the placing Action's context (`flags.twod12.zone.ctx`: action, AP, traits; v0.0.742): the Effects it gives store it.
- **A row's `when` (v0.0.744, Burning Ground):** any `inside` row (a carry, `heal`, `guard`, `ht`, `diff`) may hold `when`, terms over the context of the Action that placed or gave it (`context:ap:3`); kept only when it has terms. Read through `insideFor(inside, context)` (`zoneRows` with `zone.ctx`; an Aura with its Effect's context): a failing row is off. No context or AP: off. Editor: the row's "Only" control.

### 6. Compendium Conditions & Effects (`tools/content.mjs`)
- Check whether an existing Condition or Effect already exists and can simply be referenced via `@Apply[...]` or a `grant` rule.

### 7. The Situational tab: an offer, a question or a Reaction (v0.0.632 to v0.0.634, Lucas's I4 steps 1 to 6)
Nothing in `hud.mjs` names a cause or an Action: the cause says what it offers, and the shape follows the rule's `when`.
- **An offer (a standing line):** `grant` of an Action with `amode: "offers"`, only `when: "lasts"` (Prone offers Stand and Crawl; Immobilized and Grabbed, Break Free). The creature keeps no copy; `rulequery.mjs offersOf(actor)` lists each Action once with all its causes, and the HUD draws one line per set of causes (an Action the creature lacks shows off). **Shake Off is implied** by an Effect whose Ends is a Shake Off Save: no rule. An offer is no buff (`effectPolarity`).
- **A question (Use / Skip at a moment):** `grant` of an Action with `when: "enc"`, `"turn"` or `"markDown"` (any `amode` but `offers`): the creature is asked in its Situational tab at the grant's Uses cost (`ap`, `asR`); an Action that marks asks "Which creature?" (`encstart.mjs`, one question at a time per creature). At the start of the encounter each one is a row of the GM's start stack, asked in turn on Resolve (`startstack.mjs`, the book's Chapter 2).
- **A Reaction (the Reactions prompt: timer, stack):** a moment of `moment.mjs MOMENTS` on the Action itself (`system.moment`): a Reaction, or an Action whose cheapest Version is its Reaction use (`system.reactionUse`: Judge's 0R to `markedDown`). `momentTarget: "pick"`: the creature is picked when used (an Action that marks asks "Which creature?").
- **What stays hand-drawn:** blocks that show a state, not an offer: Hiding, the marks placed or carried, the Lingering list (its rows and the GM's Add / End), the Charge's waiting attack, Reload.
- **Never:** a `message` that names an Action (retired in v0.0.634; an old one is read as a grant at its moment), or a check of a card's name in the HUD.

---

## Step 2 — Decision Gate (Stop & Confirm Before Extending)

- **An Action's rules (v0.0.734, test t489):** an Action may hold only rules about itself: an `act` on its own roll (`__name:<its slug>`) or a `grant` of itself at a moment (Judge). What using it does is an Effect its Version applies (`fx`), never a rule on the Action (passives.mjs reads an Action's rules as always on).

1. **If existing primitives express it cleanly:** compose the Effect/Item directly in data (`tools/content.mjs` or `book/cards/stage0/*.json`) using `rules[]` + `gate` + `ends` + `lifecycle` + `zone`. **Zero runtime code changes needed.**
2. **If it is NOT cleanly possible with what we have:** **STOP. Do NOT hack around it with a flag, a card-name check, or a partial patch.** Present to Lucas:
   - What the new mechanic requires.
   - Exactly why the current 10 kinds / `gate` / `ends` / `lifecycle` / `zone` cannot express it cleanly.
   - Where the smallest, most reusable extension belongs (in preference order):
     1. A new option on an **existing rule kind** (e.g. a new `moment.trigger`, `limit` flag, `value.stat`, or `gate` predicate).
     2. A new option on **`ends`**, **`lifecycle`**, or **`inside`** (Aura/Zone).
     3. A new **`CORE_BEHAVIORS`** entry (only if truly irreducible spatial/subsystem state).
     4. A new **11th `RULE_KINDS`** entry (last resort — requires strong justification).
   - Wait for Lucas to confirm the design before implementing.

---

## Step 3 — Step-by-Step Checklist When Extending the Engine

Execute these steps **in order** so no layer is missed or left half-wired:

1. **Pure Model (`module/fxrules.mjs`):**
   - **The kind registry (v0.0.737):** a kind's field goes into its `KINDS` entry: `defaults`, `normalize`, `sentence`, `label`, `isEmpty`, `polarity` (`normRule`, `sentence`, `ruleLabel`, `isEmptyRule` and `rulequery.mjs effectPolarity` only dispatch). A gate field: `normGate` / `gateWhyNot` and `KINDS._gate.options`; Ends, lifecycle and inside keep `normEnds` / `normLifecycle` / `normInside`.
   - **Every field gets an options entry** in its kind's `OPTIONS_<kind>`: `readers` (the modules that read it; `match` when its name is common), `pane: true` when the editor shows it, or `dead: "why"` (kept in data, hidden from the editor). Test t493 fails on a field with no entry, a reader that doesn't read it, or a pane control for an undeclared or dead option.
   - **Items store rules sparse (v0.0.738):** an item's `rules`, `ends` and `lifecycle` hold only what differs from the defaults (`sparseRule`, `sparseEnds`, `sparseLifecycle`; the packs and the editor's save). So a new field needs only its default in `KINDS`; a reader never reads `system.rules` raw (`itemRules` / `effectRules`, t495). Applied effects and Zones stay full.
   - **A moment trigger runs only its pairs** (`KINDS.moment.pairs`, e.g. turnEnd: damage); a new trigger or Do adds its pair with its reader, and the editor's Do list follows.
   - Add the hover-card text (`hoverCardText`) when the sentence alone isn't enough.
2. **Runtime Query (`module/rulequery.mjs`):**
   - Keep the acyclic DAG intact (`config.mjs` → `fxrules.mjs` → `passives.mjs` → `rulequery.mjs` → runtime readers).
   - Expose or update pure query helpers (`rulesOfKind`, `hasCore`, `effectPolarity`, `effectWhat`, `factsOf`, `enforceExclusivity`).
3. **Runtime Reader(s) (`module/*.mjs`):**
   - **A new sender of Effects passes its context (v0.0.742):** `applyEffects` / `createEffect` with `origin.ctx = { action, tier, ap, traits }` (the Tier this creature got; t499 lists the senders).
   - Wire the consumer module(s) through `rulequery.mjs` only (never read `item.system.rules` raw without `itemRules`/`effectRules` + `ruleActive`).
   - If the rule affects `AppliedEffect` editing (e.g. riders, token light, duration), wire live sync in `module/fxsync.mjs` + `module/fxapplied.mjs`.
   - If the rule affects HUD polarity or Situational buttons, wire it through capability/ends queries in `module/hud.mjs`.
4. **Unified Editor UI (`module/fxsheet.mjs`):**
   - Add the control to the corresponding rule pane (`renderFxTab`) using existing STYLE-3 `.fr-*` classes (zero hardcoded `#hex`, zero unapproved `data-tooltip` / `title=`).
   - Wire event binding and `saveUpdate` so both Item sheets (all 8 hosts) and `AppliedEffect` edit it identically.
5. **Compendium / Card Content (`tools/content.mjs` or `book/cards/stage0/*.json`):**
   - Author the card/effect using the new canonical field (in `rules[]`).
6. **Tests & Verification:**
   - Add a dedicated unit test `tools/tests/tNNN.mjs` covering: `normRule` / sentence / hover card, `rulequery.mjs` evaluation (including `gate` + host gating), runtime behavior, and `fxsheet.mjs` render/save round-trip.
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
2. **NEVER re-introduce retired schema/config keys.** Keep `TWOD12.effectSettings`, `"called-out"` (in `twod12.mjs` & `statuspal.mjs`), `"hazard"` `RegionBehavior` (in `system.json` & `lang/en.json`), `Feature.hooks`/`defenses`, `Talent.modifiers`, `Weapon/Armor.dmgMods`, `Armor.properties`, and `settingsField` removed; also `rulesOn` and an Effect's `system.duration` (the Effects cleanup).
3. **Preserve BOTH branches' new features on shared files** (`tools/content.mjs`, `actions.mjs`, `hud.mjs`, `actor-sheets.mjs`, `to-test.md`, `docs/reference.md`, `HANDOFF.md`) — never blindly accept `ours` or `theirs`.
4. **Convert any new Effects, Features, Passives, Auras, or Zones from the target branch** to canonical `rules[]`, `ends`, `lifecycle`, `zone` (`flags.twod12.zone` / `areafx.mjs`), and `rulequery.mjs` imports — and grep the merged repo to verify **zero** remaining imports of `appliedflags.mjs` or `hazard.mjs` and **zero** legacy `settings:`/`hooks:` on active items.
5. **Post-merge sync & verification gate (must all pass before committing the merge):**
   - Bump `foundry/twod12/system.json` to a version **higher than both branches** (above `0.0.609`), merge both branches' changelog entries into `docs/reference.md` (the copy `foundry/reference.md` is gone since 2026-12-09).
   - Merge `foundry/to-test.md` (keeping failed/open tests + new tests from both branches, without re-adding already-pruned passed tests) and run `node foundry/twod12/tools/build-checklist.mjs`.
   - Refresh local `packs/_source` (`node foundry/twod12/tools/build-packs.mjs || true`).
   - Run syntax check on all `foundry/twod12/module/*.mjs`, `node foundry/twod12/tools/tests/run.mjs` (0 failed; `t353` parity 100% matched; `t164`, `t264`, `t268`, `t337`, `t354`–`t358` all ok), `node book/ruler/spec.mjs --check` (`ok`), and `bash book/tools/guard.sh check` (`69 files OK`).

**Done once (v0.0.612, 2026-12-02):** this branch was merged into the Sorcerer line (`claude/gifted-hopper-offo0i`: v0.0.604 to v0.0.606) under these rules; the record is `foundry/merge-plan-effects.md`, section 6. The Sorcerer line's tests t353 to t363 became t364 to t374; its Fireblood and Unburnt were ported from `Feature.hooks` to `rules[]` with the two options above (Lucas, Sorcerer S31).
