# 2d12 Effects & Rules Protocol (`v0.0.608+`)

> **TOP-PRIORITY RULE:** Every mechanical effect, condition, passive, aura, zone, or item rule in 2d12 lives on the single unified `system.rules[]` architecture. **Never invent a one-off flag, a hardcoded item/card name check, or a parallel schema field.** Always audit the current system first; only if no existing primitive can express the mechanic cleanly, extend the canonical model step-by-step with Lucas.

---

## Architecture Map (Single Source of Truth)

```
config.mjs ──► fxrules.mjs (pure 10-kind model, gate, ends, lifecycle, zone)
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

- **8 Item Hosts:** `effect` (Effects & Conditions), `feature`, `talent`, `action`, `weapon`, `armor`, `gear`, `species`.
  - Host gating is automatic in [`passives.mjs`](../module/passives.mjs): *active* Feature/Talent/Action, *wielded* Weapon, *worn* Armor, *carried (`quantity > 0`)* Gear, *owned* Species, *enabled* ActiveEffect.
- **No legacy systems:** `appliedflags.mjs`, `Feature.hooks`, `Feature.defenses`, `Talent.modifiers`, `Weapon/Armor.dmgMods`, `Armor.properties`, `TWOD12.effectSettings`, and `hazard.mjs` are **retired**. Never re-introduce them.
- **Never hardcode card names in `module/`** (enforced by `t164.mjs` — only Basic Actions and Conditions may be referenced by name, and even Conditions should prefer `rulesOfKind()` / `hasCore()` / `effectEnds()` over name checks).

---

## Step 1 — Audit Existing Capabilities FIRST (Mandatory Gate)

Before proposing **any** code change for a new Effect, Condition, Feature, Talent, Action passive, Equipment rule, Aura, or Zone, check all 6 surfaces below in order:

### 1. The 10 Canonical Rule Kinds (`RULE_KINDS` in `module/fxrules.mjs`)
| Kind | What it already handles |
|---|---|
| `act` | Rolls `by` or `against` the bearer filtered by traits/roll kind/attributes/Basic Action, `vs` (`any`/`origin`/`marked`/`notorigin`/`target`), `uses` (`every`/`round`/`next`): Boons/Banes (`byValue` supported), Favored/Doomed, named (`field`/`pressure`/`support`), Empowered/Enfeebled, extra Damage instances (per tier, `[W]` subtype, optional rider), Ignore penalties (Cover, Range, Engaged, `ignoreCond[]`), Roll Note. |
| `value` | `defense` (`all`/AD/WD, `vs`, `tags[]`, named, `byValue`), `speed` (`bonus`/`inc`/`set`, `byValue`, `min`), `rally` (formula + range), `resist` (`resist`/`weak`/`immune` + subtype + number/formula), `uses` (extra `round`/`encounter` frequency uses). |
| `ap` | `turnStart` / `regain` / `loseNow`, `amount` (number/formula, `byValue`), `maxDelta`, `carryToRegain`, `endAfterSpend`. |
| `moment` | Triggers (`turnStart`, `turnEnd`, `encStart`, `onDamage`, `markDown`, `allyState`, `damagedDown`, `onReaction`) → Do (`damage`, `heal`, `guard`, `grantEffect`, `message`, `escalation`), with pool/subtype/tag/range filters. |
| `grant` | Grants a linked Effect (valued `set`/`increase`/`halfLevel`, `lasts`/`turn`/`enc`/`damage`/`markDown`, optional `wait` HUD prompt) or Action (`has`/`uses`, AP override, b/b, tier riders, `asR`). |
| `modact` | `basicLine` (modify Basic Action line/extra dice/spend AP for dice), `apCost` (change Action/mark AP cost), `evadeMore` (+squares), `weaponProp` (gain/lose property), `mastery` (starting Mastery), `actionText` (Critical/Effects text). |
| `limit` | `noReactions` (`all`/`vsOrigin`), `blockActions` (by traits, Basic Actions, or `exceptBasic`), `blockDrag`, `moveDir` (`closer`/`away` + `difficult`/`cant`), `allTerrainDifficult`, `passCreatures`, `noCreatureDt`, `noConsumables`. |
| `sense` | `sight` (`none`/`obscured`), `perceiveShift` (`-1`/`+1`, `shiftWho`, `shiftExcludeOrigin`), `light` (`bright`/`dim`/`color`/`alpha`/animation — live-synced via `syncAppliedLight`). |
| `aura` | Emanation of `size` with unified `inside`: repeatable `carries[]` (Effect UUIDs with per-row `who`/`self`), `heal`, `ht` (Hazardous Terrain), `diff` (Difficult Terrain), `guard` (Guard at turn start). |
| `core` | The 6 irreducible engine behaviors (`CORE_BEHAVIORS`): `heldInReach` (Grabbed), `forcedMoveLock` (Immobilized), `lowPosture` (Prone), `cornerPeek` (Leaning), `hazardRescue` (Imperiled), `exhaustedSleep` (Exhausted). |

### 2. Shared Per-Rule Conditional Gate (`gate` / "When it works" in `fxrules.mjs`)
Every rule on every host already supports `ruleActive(rule, ctx)` with:
- `minEsc` (Escalation ≥ N)
- `sees` (can see `origin`: `""`/`origin`/`marked`)
- `selfState` (`bloodied`/`strained`) & `targetState` (`bloodied`/`strained`)
- `turnMove` (`movedSinceStrike` / `stayedThisTurn` / `alternatedStrike`)
- `hasCond` / `lacksCond`

### 3. Unified Ending Triggers (`ends` in `fxrules.mjs`)
- `time` (`turnStart` / `turnEnd` / `rounds` / `encounter` / `fading`)
- `save` (End of Turn / Start of Turn / **Shake Off** — automatically surfaces Shake Off in HUD Situational; `t2: "halfEnd"` supported)
- `action` (when bearer uses a matching Action), `leave` (leaves square), `unthreatened` (origin stops threatening), `originState` (origin becomes Down / Bloodied / Strained), `hit` (hit by attack/damage)

### 4. Lifecycle & Stacking (`lifecycle` in `fxrules.mjs`)
- `stacking`: `default` (keep higher & longer), `perSubtype` (Lingering), `separate`, `replace`
- `exclusiveGroup` + `exclusiveMax` (enforced via `rulequery.mjs:enforceExclusivity`)
- `sustainAp` (reserved for sustain costs)

### 5. Spatial Zones (`system.zone` on Effect items + `areafx.mjs` / `zone.mjs`)
- Shares the exact same `inside` structure as `aura` (`carries[]`, `heal`, `ht`, `diff`, `guard`) plus `shape`, `size`, `outline`, `fill`, and `ends`.

### 6. Compendium Conditions & Effects (`tools/content.mjs`)
- Check whether an existing Condition or Effect already exists and can simply be referenced via `@Apply[...]` or a `grant` rule.

---

## Step 2 — Decision Gate (Stop & Confirm Before Extending)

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
   - Add defaults in `DEFAULTS`, normalization in `normRule` (or `normGate` / `normEnds` / `normLifecycle` / `normInside`).
   - Add live sentence generation (`sentence` / `endsSentence` / `insideSentences`), list label (`ruleLabel`), `isEmptyRule`, and hover-card text (`hoverCardText`).
2. **Runtime Query (`module/rulequery.mjs`):**
   - Keep the acyclic DAG intact (`config.mjs` → `fxrules.mjs` → `passives.mjs` → `rulequery.mjs` → runtime readers).
   - Expose or update pure query helpers (`rulesOfKind`, `hasCore`, `effectPolarity`, `effectWhat`, `actorGateCtx`, `enforceExclusivity`).
3. **Runtime Reader(s) (`module/*.mjs`):**
   - Wire the consumer module(s) through `rulequery.mjs` only (never read `item.system.rules` raw without `itemRules`/`effectRules` + `ruleActive`).
   - If the rule affects `AppliedEffect` editing (e.g. riders, token light, duration), wire live sync in `module/fxsync.mjs` + `module/fxapplied.mjs`.
   - If the rule affects HUD polarity or Situational buttons, wire it through capability/ends queries in `module/hud.mjs`.
4. **Unified Editor UI (`module/fxsheet.mjs`):**
   - Add the control to the corresponding rule pane (`renderFxTab`) using existing STYLE-3 `.fr-*` classes (zero hardcoded `#hex`, zero unapproved `data-tooltip` / `title=`).
   - Wire event binding and `saveUpdate` so both Item sheets (all 8 hosts) and `AppliedEffect` edit it identically.
5. **Compendium / Card Content (`tools/content.mjs` or `book/cards/stage0/*.json`):**
   - Author the card/effect using the new canonical field (`rulesOn: true`).
6. **Tests & Verification:**
   - Add a dedicated unit test `tools/tests/tNNN.mjs` covering: `normRule` / sentence / hover card, `rulequery.mjs` evaluation (including `gate` + host gating), runtime behavior, and `fxsheet.mjs` render/save round-trip.
   - Run full verification: `node tools/tests/run.mjs` (0 changed, 0 failed — including `t164`, `t264`, `t337`, `t353`), `node book/ruler/spec.mjs --check`, `bash book/tools/guard.sh check`.
   - Update `system.json`, `docs/reference.md` + `foundry/reference.md`, `foundry/to-test.md` + `node tools/build-checklist.mjs`, `foundry/foundry-backlog.md`, and `HANDOFF.md`.
