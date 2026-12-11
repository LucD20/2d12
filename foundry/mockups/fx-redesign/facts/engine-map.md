# The engine map: every place a rule is tested, and what one `when` needs

Research only (2026-12-11, system `v0.0.744`, commit d640aff). Nothing in `foundry/twod12/` was changed. Agent 3 of 4: the engine side of Lucas's plan to replace every Action filter, "Saves against", minimum AP, moment trait/range filter, ending Action filter, Zone-row and grant condition and the typed gate fields with one pf2e-style predicate list `when`. The fact names below follow Lucas's examples (`action:trait:melee`, `roll:save`, `source:trait:magical`, `given-by:ap:3`, `self:bloodied`, `target:condition:prone`); the final names are agent 1's (`fact-dictionary.md`). Line numbers are today's.

Shipped data that uses a field below (packs/_source, 235 documents): `filter` 13 rules (Take the Opening, Unbound Mind, Fireblood, Take Aim, Shifting Aim, Pressed, Boss Punch, Feint, Dirty Fighting, Needling Word, Buff Coat, Hide (Tier 3), Gothic Harness, Prone ×2, Cornered), `from` 1 (Unbound Mind), `attrs` 2 (Winded, Riled), `minAp` 1 (Fireblood), `own` 1 (Unburnt), `blockActions` 2 (Prone, Immobilized), `gate` 6 (Daunted, Cornered, Low Blow, Sworn Blade, Steady Draw, Shifting Aim), `ends.action.filter` 6 (Unbound Mind `__save`, Heckle `__roll`, Needling Word, Boss Punch, Feint, plus Never the Same Way Twice with no filter and `after`), `momentTraits` 2 (Unbound Mind, Stone Blood), a row `when` 1 (Burning Ground). No shipped data uses `__leave`, `hasCond`, `lacksCond`, `minEsc`, `gate.when`, `sees: "marked"`. Content is written in `tools/content.mjs` and `book/cards/archer.json`, `paladin.json`.

---

## 1. Every test site

Columns: where, what it tests today, when it runs, what is in hand there, and the call that replaces it. "P(r, F)" = `predTest(rule.when, F)`; F = the facts built for that site (section 2). Grouped by moment.

### 1.1 The rule's own gate (every kind, every moment)

| Site | Tests today | Moment | In hand | Replacement |
|---|---|---|---|---|
| `rulequery.mjs:151 rulesOfKind` → `fxrules.mjs:391 gateWhyNot` → `:360 gateTerms` | `gate` typed fields (minEsc, sees, selfState, targetState, turnMove, hasCond, lacksCond) then `gate.when`; per rule `seesOrigin(actor, e)` (spatial, `escalation.mjs:26`) only when `g.sees` | every query | actor, `opts.target` (one actor), `opts.traits/basic` (rarely passed), the Effect and its context | `gateWhyNot` = first failing term of `when`; typed fields compiled away; `self:sees:origin` a lazy fact (like `self:core:*` today) |
| `rulequery.mjs:104 factsOf` | builds the facts (2.1) | each `rulesOfKind` call | as above | gains `opts.facts` (a prebuilt use/roll fact set merged in) |
| `passives.mjs:31 itemSources` | an Escalation passive's rung raises the rule's `gate.minEsc` | item extraction (WeakMap cached) | the item, its class section | append `{gte:["escalation",N]}` to `when` |
| `escalation.mjs:32 effectOff` + `rulequery.mjs:137` | the whole Effect off below `flags.minEscalation` (passives group rules by rung into one pseudo-Effect each) | every query | actor, Effect | keep (it is the host gate), or drop once each rule carries its own `gte` term |
| `automation.mjs:180-189 turnStartEffectUuids` (gatedOnly) | reads `normGate(...).minEsc` and `flags.minEscalation` to find Escalation-gated grants | turn start, Escalation rung reached | actor | ask "does `when` name `escalation`" (a term walker), not a field |
| `fxsheet.mjs:120, :558`; `fxrules.mjs:328 hasGate`, `:332 gateSummary`, `:344 gateClause` | gate words | sheet render | the rule | `termWords` over `when` |

### 1.2 Roll built (the roll dialog, the card preview, the sheet)

| Site | Tests today | Moment | In hand | Replacement |
|---|---|---|---|---|
| `effects.mjs:182 modifierList` (`:195-226` by, `:234-268` against) | `ruleMatches` (`:68` → `matches` `:61`): `filter.all/any/not`, `from` (any-of the source traits; needs a `from` set), `attrs` (any-of, as traits); `vs` origin/notorigin (`condrules.mjs:11 originOk` over all targets), `vs: marked` and `vs: target` per target; skips rules with `gate.turnMove` or `filter.basic` (`:197`) | roll dialog open, Save card, card preview, Initiative | actor, `traits` (rollTraits: use traits + `__action`, `__name:`, attr, `__check/__attr/__save`, `__twohanded/__light/__attack`), target actors (gate reads only `targetActors[0]`), `from` (source traits, Saves only) | one `when` per rule over the roll facts; per-target facts for target terms; keep the result split `match` (roll facts) vs `inactive` (state facts): see 3.1 |
| `effects.mjs:87 damageSteps` | `ruleMatches(rule, traits)` without `from`; `vs: marked` | roll dialog, card, damage | actor, traits, first target | P(r, F) |
| `effects.mjs:51 notesFor` | a note shows when `attrKey` is in `attrs ∪ filter.all ∪ filter.any` (any-of; `not`, `basic` ignored) | roll dialog | actor, attrKey only | P(r, F) with `roll:attribute:<key>` (see 3.6) |
| `effects.mjs:140 derivedMods` | synthetic mods shaped like filters (`all: [strike, weapon, __twohanded]`) matched by `matches` | roll dialog | actor | stays code (no rule), or write its `when` in place |
| `effects.mjs:188-191` (in modifierList) | `ign.ignoreCond` rules whose filter matches | roll dialog | actor, traits | P(r, F) |
| `automation.mjs:100 ignoredBy` | `predOf` = all/any/not only (no `from`, `attrs`, `basic`) | range Bane, Engaged, Cover, Daunted (actions.mjs:852, 894, 947, 998; inline.mjs:1359; move.mjs:46 with an empty trait set) | actor, use traits | P(r, F) |
| `automation.mjs:112 coverIgnored` | same `predOf`; skips Effects with unspent `grants` unless it is the grant's own | Cover per target | actor, traits, grant Effect id | P(r, F); the grant exclusion stays code |
| `bonus.mjs:16 collectBonuses` (`:20` by, `:43` against) | local `filterMatches` (`bonus.mjs:7`: all/any/not, no `basic`, `from`, `attrs`); `vs` marked/origin/notorigin; per dmg entry `tiers` | dialog preview (3 Tiers), after the roll per target | actor, rollTraits, target, Tier, mod, Boons | P(r, F); Tier stays per entry |
| `bonus.mjs:71 bonusesNotNow` | the same filter, with words built from which keys miss ("it needs a Light weapon") | roll dialog, card | actor, traits | `gateWhyNot` restricted to roll facts (one words source) |
| `bonus.mjs:56 againstOk` | a 4th copy of the filter + vs + Tier | nowhere (no caller) | | delete |
| `hooks.mjs:51 strikeHookChipsFor` | `gate.turnMove === movedSinceStrike` + fxrules `filterMatches` (with `basic`) | roll dialog, useAction | actor, use traits, moveState | folds into modifierList once `self:turn:...` is an ordinary term |
| `hooks.mjs:67 stateBoonChips` | `filter.basic === item's basic` + filterMatches + gate (via rulesOfKind) | roll dialog, useAction | actor, the Action item | folds into modifierList (`action:basic:shove`) |
| `actionrows.mjs:34` | `matches` with attrs and from (from null) | sheet Action rows | actor, item traits | P(r, F) |
| `actioncard.mjs:57-66` | modifierList / damageSteps / collectBonuses / bonusesNotNow, no target | card render (sheet, HUD tooltip card) | actor, traits | same readers, card facts (no target, no roll kind but `roll:action`) |
| `rollinput.mjs:83, :116-118, :141, :165` | the dialog's chips from the readers above; Save targets' preview uses `from = c.useTraits` | roll dialog build | everything above | consumer only |
| `initwindow.mjs:56` | modifierList with `{attr, __check}` | Initiative roll | actor | `roll:check` + `roll:initiative`? (today an Initiative is a Check) |
| `defense.mjs:31 defenseBonus` | `value defense` `tags` all-of the attacking Action's traits | DC computed (defense.mjs:115), sheet (empty set) | target actor, attacker's traits | P(r, F) where the bearer is the defender: the attacker's Action is `action:*` (3.12) |
| `hooks.mjs:11 effectiveAp` | `modact apCost`: `markKind` or `targetBasic` and `fromAp === Version AP` | card, HUD, useAction | actor, item, Version | `when: ["action:basic:x", {eq:["version:ap",1]}]`; the result (toAp) stays a field |
| `hooks.mjs:20 basicLineRules` | `targetBasic` (string) + gate (`targetAsLine` skips its targetState) | card lines, useAction | actor, basic key | `action:basic:x`; `targetAsLine` stays a reader flag (3.9) |
| `actions.mjs:154 talentModsFor` | `spec` (`usage.mjs:10 grantMatches`: `category:`, `trait:`, or name) + `whenUse: outOfTurn` | card text, useAction | actor, item, combat | `action:category:x` / `action:trait:x` / `action:name:x`, `self:turn:outOfTurn` |

### 1.3 Action used (before the roll, after it, after its card)

| Site | Tests today | Moment | In hand | Replacement |
|---|---|---|---|---|
| `condrules.mjs:51 blockingEffect` ← `actions.mjs:669` | `limit.blockActions`: any-of `traits` (raw item traits), `basic` list, `freqs`; `exceptBasic` by basic key or Action name | useAction start | actor, item traits (no weapon-derived melee/ranged), basic, name, Frequency | `when` on the limit rule (`{any:["action:trait:move","action:basic:safeMovement"]}`, `{not:{any:[…]}}`) |
| `actions.mjs:666` | `limit.noConsumables` + `traits.has("consumable")` | useAction | actor, item | `limits` flag + `when: ["action:trait:consumable"]` |
| `actions.mjs:660-664` | Prone's Move Actions by `hasCore(lowPosture)` and hard-coded basic keys | useAction | actor, basic | already Prone's `blockActions` data: delete the code copy (check t164) |
| `moment.mjs:345 blockedWhy` | `blockingEffect` without basic key | a Reaction offered | actor, item | same as above with the Reaction's facts |
| `actions.mjs:1236 / move.mjs:366 / combat.mjs:392 → bonus.mjs:172 endArmed` | `ends.action.armed` (state) | a new Action starts, turn ends | actor | stays code (lifecycle state) |
| `actions.mjs:1388, inline.mjs:592/945/1596/1659, move.mjs:376 → bonus.mjs:149 expireOnUse → :163 actionEndMatches` | `ends.action.filter` all/any/not (no `basic`), `__roll` (with `rolled`), `targetUuid`, empty filter = `use` only, `after` arms instead | after an Action's roll, after a Save/Check, after an Advance drag | actor, rollTraits (Action) or only `{__save}`/`{__check}` (Saves, Checks) or `{move}` (drag), rolled, use, target uuids | `ends.action.when` over the use facts; `__roll` → `roll:any`; empty = `{"use": true}` default becomes the term `use:action` |
| `actions.mjs:1589 → automation.mjs:270 applyAfterActionMoments → rulequery.mjs:211 → fxrules.mjs:111 afterActionMatches` | `minAp` (AP paid ≥), `filter` (raw item traits, basic key), then `oncePerTurn`, `notOnRelease` | after the card | actor, item, AP paid (`apCost`), released | `when: [{gte:["action:ap",2]}, "action:trait:fire", "action:trait:spell"]`; once and release stay code or `use:released` |
| `blood.mjs:99, :121` | fxrules `filterMatches(rule.filter, item traits)` (no minAp) for the release preview | card, useAction | actor, item | P(r, F) with the same use facts (it then checks minAp too: 3.7) |
| `actions.mjs:37 enemyStrikeMissHooks` | trigger only + once per encounter | a Strike misses | target actor | trigger stays; `when` free |
| `triggers.mjs:13 matchingTriggers` | `onDamage` / grant `when: "damage"`: `dmgSub` in the damage, `dmgTag` on the target (Judged adds profane), `dmgPool` B/M with total > 0 | damage dealt, dialog notices | source, target, comps | `when: ["damage:subtype:fire", "target:tag:undead", "damage:pool:vigor"]` |

### 1.4 Save, Check, damage received

| Site | Tests today | Moment | In hand | Replacement |
|---|---|---|---|---|
| `inline.mjs:1557 saveStartMods`, `:1641` (one Save), `:1576` (Roll all) | traits `{chip traits, attr, __save}`; `from` = the source card's `flags.action.traits` (its use traits) or `cfg.fromTraits` | Save card | target actor, attr, source traits, source actor uuid | roll facts `roll:save`, `roll:attribute:mind`, `source:trait:*`, `source:self`? |
| `inline.mjs:1568 saveInterrupts → moment.mjs:1438 saveMoment` | `wouldSave` event with `traits` = source traits; matched by `momentTraits` | before a Save card's Save | target, source | the Reaction's `when: ["source:trait:magical"]` |
| `inline.mjs:570` (Check/Save chip), `:933` (Shake Off), `actor-sheets.mjs:1199` (sheet Save/Check), `:1221` (skill Check) | trait sets with `__save`/`__check`/`__attr`, `__skill:x` (sheet only) | roll dialog | actor, attr, chip traits, skill | one builder `rollFacts({kind, attr, skill, traits, source})` |
| `ccdamage.mjs:31, :48 → rulequery.mjs:219 resistRulesFor → fxrules.mjs:133 resistApplies` | `value resist` `own.on`: source creature is the bearer and the source Action has every `own.traits`; no src (sheet) = left out | damage card rows, sheet lines | actor, `{originUuid, traits}` (an Action's use traits, a Zone's `srcTraits`, a Lingering's) | `when: ["source:self", "source:trait:fire", "source:trait:spell"]` |
| `conditions.mjs:88 bleedAtTurnEnd` ← `condrules.mjs:89 bleedOf` | `moment turnEnd damage` read from `effectRules` raw: **no gate** | turn end | actor, Effect | through `rulesOfKind` so `when` counts (3.10) |

### 1.5 Reactions (Action items, `system.moment*`)

| Site | Tests today | Moment | In hand | Replacement |
|---|---|---|---|---|
| `moment.mjs:425 collectReactions` `:459` | `traitsOk(momentTraits, ev.traits)`: all-of, array `includes`; an event with no traits fails a non-empty list | every moment | owner, item, event (`kinds`, `traits`, `freq`, `pools`, `state`, `before`, `tier`, subjects, source) | `system.when` (on the Reaction) over event facts |
| `:456 freqOk(momentFreq, ev.freq)` | the triggering Action's Frequency | `wouldUse` | event freq | `action:freq:round` |
| `:449-451` momentPool, momentState, `became` | pool took damage; owner state after (or subject became, or Tier 3) | damage moments | event | `damage:pool:vigor`, `self:strained`, `subject:became:bloodied`, `{gte:["roll:tier",3]}` |
| `:452` momentTag | a subject has the Tag | `allyDown` | subjects | `subject:tag:x` |
| `:460-505` adjacency, closer/away, range, threat, mark, side, sneak, sight, hearing, `momentMarked`, Distance | spatial, per subject, nearest kept | every moment | tokens | code (section 6) |
| `:521 quiet` → `condrules.mjs:37 quietBy` | trigger creature's `limit.noActionReactions` / `noMoveReactions` (with `move` = the moment is a movement); not for `turnEnd` | every moment | trigger actor, `def.move` | one flag + `when: ["event:movement"]`, or keep the two flags (they are the payload, not a filter) |
| `condrules.mjs:43 reactionsOffVs` | `noReactions: vsOrigin` and the rule's origin = trigger | every moment | | `target:is:origin`-style fact on the trigger (or keep) |

### 1.6 Turn start / end, encounter start, grants offered

| Site | Tests today | Moment | In hand | Replacement |
|---|---|---|---|---|
| `combat.mjs:30, :43` | `ap` regain / turnStart + gate | turn start / regain | actor | P(r, F) |
| `automation.mjs:248-249` | `moment encStart grantEffect`, `grant when: enc` | encounter start | actor | `grant.when` is a moment name, not a test: rename (5.3) |
| `automation.mjs:326 messagesFor` | trigger / `grant.when` ∈ enc/turn/markDown; `amode != offers` | those moments | actor | same; the gate is the predicate |
| `rulequery.mjs:184 offersOf` → `hud.mjs:319` | `grant amode offers, when lasts` + gate | HUD render | actor | same |
| `states.mjs:21 escHooksOf` | `moment do escalation`, `range` (ally within N, `allyWithin`) | Bloodied/Down | actor, tokens | range stays code |
| `automation.mjs:166 rallyBonusFor` | `value rally` `rallyRange` (spatial) | Steel Yourself | holders | code |

### 1.7 Zones and Auras

| Site | Tests today | Moment | In hand | Replacement |
|---|---|---|---|---|
| `fxrules.mjs:763 insideFor` ← `:831 zoneRows` (areafx.mjs:30, zone.mjs:94, :152, areafx.mjs:271, :320), `areafx.mjs:36`, `aura.mjs:45` | a row's `when` over **context facts only** (`contextFacts`, no bearer facts, num empty); no context → a row with terms is off | enter, turn start, movement, render | Zone `ctx` {action, ap, traits} (no Tier), an Aura's Effect `context` | P(row, F_given-by) unchanged in kind; renamed facts |
| `fxrules.mjs:823 rowReaches` (areafx.mjs:52, zone.mjs:97) | `who` allies/enemies/all by disposition, `self` | per creature inside | dispositions, origin | code (or facts `subject:ally`, `subject:origin` per creature; 6) |
| `zone.mjs:134` | carries the Zone's ctx into the Effect it gives | entering | | sender of `given-by` facts |

### 1.8 Movement

| Site | Tests today | Moment | In hand | Replacement |
|---|---|---|---|---|
| `move.mjs:43 readMoveLimits` (cached 200 ms, `:34`) | `limit.moveDir` + origin token; Daunted skipped when `ignoredBy(daunted, ∅)` | drag, each step | token, actor | gate only (spatial part stays code) |
| `move.mjs:514, :2673, :669-670, :780, :2112, :2390` | `limit` flags (no filter) via rulesOfKind | path, drag | actor | gate only |
| `hooks.mjs:107 moveToken` → `:98 endLeaveEffects` | `ends.leave.on` (no filter); sets `moveState` {key, moved, left} | token moved | actor, movement | unchanged; it feeds `self:turn:*` facts |

---

## 2. Where facts come from

### 2.1 `factsOf` today (`rulequery.mjs:104`)

`has`: `self:sees:origin` (unless `opts.seesOrigin === false`; per rule in rulesOfKind), `self:state:bloodied|strained` (`actor.system`), `target:state:*` (`opts.target.system`), `self:turn:movedSinceStrike|stayed` (moveState flag in the turn in progress; `stayed` false with no combat), `self:cond:<status>` and `target:cond:<status>` (lowercased), `self:effect:<short name lowercased>` (every enabled applied Effect, "(2)" kept), `action:trait:<t>` and `action:basic:<k>` (only when a caller passes `opts.traits/basic`: none of today's readers do), the Effect's `context:*` (`contextFacts`, only when the rule has `when` terms: `rulesOfKind:156`), lazy `self:core:<behavior>` (class `Facts`, filled on first `self:core:` ask or iteration). `num`: `esc` (`escalationOf ?? 0`). Plus getters for the old keys and `targetAsLine`.

### 2.2 What a use/roll builder must add, and where each piece is

One pure builder, `useFacts({ item, version, apPaid, useTraits, rollKind, attr, skill, source, targets, released, rolled })`, returning a small `{has, num}` merged into `factsOf` through `opts.facts` (no copy of the bearer part).

| Fact family | Built today as | Available at |
|---|---|---|
| `action:trait:<t>` | `useTraits` (actions.mjs:835: item traits + weapon mode, projectile, firearm) | useAction; Save source via `flags.action.traits`; afterAction and blockingEffect pass **raw item traits** (3.4) |
| `action:name:<slug>` | `rollsource.mjs:41 nameKey` → `__name:` | useAction (rollTraits); not afterAction, not ends via drag |
| `action:basic:<key>` | item flag `basic` | useAction, effectiveAp, stateBoonChips, blockingEffect, afterAction |
| `action:freq:<f>`, `action:category:<c>` | `it.frequency`, `item.system.category` | useAction, wouldUse event, grantMatches |
| `roll:action` / `roll:attack` / `roll:attribute-action` / `roll:check` / `roll:save` / `roll:any` | `__action`, `__attack` (rollsAtOthers), `__attr`/`__check` (`rollsource.mjs:46`), `__save` (inline, sheet), `__roll` (ends only, `rolled`) | the five trait-set builders (1.4) + rollTraits |
| `roll:attribute:<key>` | the attr key added as a bare trait (`attrsOk`) | Save/Check/Attribute rolls only; never a Weapon/Power roll |
| `roll:skill:<key>` | `__skill:` | the sheet's skill Check only |
| `weapon:light` / `weapon:twohanded` | `__light` / `__twohanded` (actions.mjs:847) | useAction with a weapon |
| `{action:ap}` num (paid) / `{version:ap}` num (listed) | `apCost` / `version.ap` | useAction after payment; the dialog before (Version picked) |
| `given-by:ap|tier|trait|action` | `contextFrom` (`effects.mjs:376`); Zone `ctx` (template.mjs:473) | applied Effect, Zone, Aura |
| `source:trait:<t>`, `source:self` | `from` Set (Saves); `src.originUuid/traits` (damage) | Save card, damage card |
| `target:*` per target | `opts.target` (first target only today) | dialog per creature, collectBonuses per target |
| `target:is:origin`, `targets:include:origin`, `target:marked`, `target:is:given` | `originOk`, `isMarked`, `r.targetUuid` | modifierList, collectBonuses (need the rule's Effect: origin, context) |
| `damage:subtype|pool`, `subject:tag`, `subject:became:*`, `roll:tier` num | triggers.mjs, moment events | damage, Reaction events |
| `event:movement` / `event:action` | `def.move`, `def.turnEnd` | collectReactions |
| `use:released` | blood release | afterAction |

Per-Effect facts (`given-by:*`, `target:is:origin`, `self:sees:origin`) depend on the rule's own Effect: they cannot live in the shared use facts; `rulesOfKind` adds them per Effect as it does for context today (`:156`).

### 2.3 Cost

Measured here (Node, stand-ins, 8 Effects with 16 rules): `factsOf` 6.3 µs; `rulesOfKind(act)` 53 µs, most of it `normRule` per rule per call (`effectRules` normalizes applied Effects on every call, `rulequery.mjs:46`; passives are cached in a WeakMap, `passives.mjs:17`). One Action use calls the readers of 1.2-1.3 about 27 times in `actions.mjs` alone (modifierList, collectBonuses ×3 Tiers and per target, ignoredBy ×4, coverIgnored per target, damageSteps, effectiveAp, notesFor...), each building `factsOf` again: 30-60 fact builds per use, a few ms in all; fine. Per HUD render: offersOf, hasCore ×3, effectPolarity (no use facts). Per token drag: limits cached 200 ms (PACK PERF D34: 8 of 8.4 µs a step went to `allEffects`); path planning calls `rulesOfKind(limit)` twice per plan (move.mjs:2673). Needed: (1) build the use facts once per use and pass them (`opts.facts`), never per reader; (2) keep `self:sees:origin` lazy (a perception check, cached 2 s: conditions.mjs:34) and `self:core:*` lazy; (3) compile `when` once per normalized rule and cache normalized applied rules (WeakMap on the `flags.rules` array), or the compile cost multiplies `normRule`'s; (4) context facts only for rules that name them (today's rule).

---

## 3. Differences in meaning today (each one a parity decision)

1. **Match vs inactive.** A filter miss is not a gate miss. `modifierList` keeps a filter miss as a chip with `match: false` (dialog "n/a", force-able, words from `predText`); a gate miss is dropped (or `inactive` + `why` with `withDropped`). If filters move into `when`, `rulesOfKind` would drop them and the n/a chips and `bonusesNotNow` reasons vanish. The predicate must report its failing term's family: roll/action/source facts = "doesn't match this roll", the rest = "doesn't work now".
2. **Empty means different things.** `filter` empty = every roll, Saves and Checks included; `ends.action` empty = only an Action's use (`use: true`: an Advance drag counts, a Save or Check does not); `momentTraits` empty = any event, but non-empty fails an event with no traits (wouldUse, strikeAgainst carry none); `blockActions.traits` empty = blocks nothing (any-of); `own.traits` empty = any of the bearer's own Actions; `from` empty = no requirement, non-empty fails every non-Save roll; `attrs` empty = every roll; defense `tags` empty = all; a row `when` with terms and no context = off; `gate.when` missing numeric fact = 0.
3. **any-of vs all-of.** `filter.all`, `own.traits`, `momentTraits`, `tags`: all-of. `filter.any`, `from`, `attrs`, `blockActions.traits/basic/freqs`: any-of. `filter.not`/`none`: none-of. normFilter dedupes "all wins over any, any over not".
4. **Which traits.** useAction rolls see `rollTraits` (weapon mode, `__name`, attr, markers); `blockingEffect` and `afterActionMatches` see raw item traits (a Weapon Action blocked or answered by `melee` never matches); a Save's `from` is the source's use traits; Save/Check `expireOnUse` gets only `{__save}`/`{__check}` (no attr, no chip traits) while its modifiers get `{chip traits, attr, __save}`; an Advance drag ends on `{move}` only (no name, no basic); a skill Check from an inline chip has no `__skill:` (sheet only).
5. **`__save` in five places**: act `filter` + `from` (Unbound Mind's Boon; `matches` needs `from` non-null), `ends.action.filter {all:[__save]}` (Unbound Mind ends on any Save, whatever its source), the trait sets of five Save builders, the Reaction's `momentTraits` (source traits, no `__save`), the editor's roll group (`filterGroups`). `__check` also covers Initiative (initwindow.mjs:56) and Assess.
6. **`notesFor`** reads `attrs ∪ filter.all ∪ filter.any` as a list of Attributes, any-of against `attrKey`; `not`, `basic` ignored; a `{all:[strike]}` note never shows.
7. **`basic`** is a string in `filter`, a list in `blockActions`; ignored by `collectBonuses`, `bonusesNotNow`, `ignoredBy`, `coverIgnored`, `actionEndMatches`, `modifierList` (which skips basic rules entirely; `stateBoonChips` shows them). `afterActionMatches` and fxrules `filterMatches` check it (a basic rule fails with no key). `exceptBasic` also matches the Action's name, case-sensitive.
8. **`__roll`** short-circuits: with `rolled`, any Ends listing it in `all` or `any` matches whatever else it lists (`not` ignored).
9. **`targetAsLine`**: a `basicLine` rule's `targetState` is the card line it writes, not a test (gateTerms skips it when the reader says so). A term that is sometimes data and sometimes a test: keep `targetIs` out of `when` for `basicLine`, or keep the reader flag.
10. **Gates skipped**: turnEnd damage (`bleedOf` reads rules raw), Ends (`expireOnUse` reads `effectEnds` raw), `effectiveAp` hits use the gate but its `fromAp` is an equality, `minAp` a `>=`.
11. **Target facts read the first target only** (`modifierList` passes `targetActors[0]`; collectBonuses per target); `vs: origin/notorigin` reads every target (none = false for both); `vs: marked/target` produce one entry per matching target.
12. **"action" changes side.** For a `by` rule the facts are the bearer's roll; for an `against` rule and for `defense tags` they are the attacker's Action (`rulesOfKind(t, "act", {target: actor})`: `target:*` there is the attacker). For `resist own` and a Save's `from`, the Action is the other creature's ("source"). Decide one name per side (`action:` = the Action of the roll in hand; `source:` = the Action that caused the Save or the damage).
13. **AP has two values**: `minAp` reads the AP paid (`apCost`, after `apCost` rules and grants); `given-by:ap` (context) and `fromAp` read the Version's listed AP (`version.ap`). Fireblood's "costs 2 AP or more" is the paid one.
14. **Case and shape of fact strings**: `contextFacts` lowercases traits; `factsOf` does not lowercase `action:trait`; statuses and effect names are lowercased. `normTerm` (`fxrules.mjs:213`) accepts `^[a-z]+:[A-Za-z]+(:[^:]+)?$`: no hyphen in the first word (`given-by` fails), no third colon (`action:trait:__name:x` can't be written), so `__name:` / `__skill:` must become `action:name:x`, `roll:skill:x`.
15. **hasCond/lacksCond** match a status id or an Effect whose name *starts with* the text ("Rimebrand" matches "Rimebrand (2)"); a `self:effect:x` term is exact. Prefix matching is not a set lookup.
16. **`sees` with `origin: "marked"`** passes the string "marked" as an origin uuid; `originActor` finds none and the check returns true: it always "sees". `seesOrigin` defaults to true without a canvas.
17. **`factsFor` default**: `gateWhyNot` with a context lacking `seesOrigin` treats it as seen; `factsFromCtx` adds `self:sees:origin` unless `seesOrigin === false`.
18. **Zone/Aura rows** see only `given-by` facts: a row `when` naming the bearer (`self:bloodied`) is always false today; the Zone ctx has no Tier.
19. **Escalation in two layers**: a rule's `minEsc` (gate) and the passive pseudo-Effect's `minEscalation` (whole source off, `effectOff`); both read `escalationOf(actor) ?? 0`.
20. **Unknown keys**: normFilter drops unknown traits (a filter of only unknown keys becomes empty = matches everything); normTerm drops unreadable terms (a `when` of only bad terms = always on); predTest returns false for an unreadable term that slips through.
21. **Arrays vs Sets**: `traitsOk` uses `Array.includes` (an event's traits must be an array), the others `Set.has`.
22. **`ign` on Daunted**: `ignoredBy(actor, "daunted", ∅)` is called with an empty trait set in modifierList and move.mjs: only a filter-less rule counts there.
23. **The filter of a `grant`'s Action** (`flags.grants` spec, `talentModsFor`) is a third mini-language (`category:`, `trait:`, name, "weapon attack" alias).

---

## 4. The parity plan (freeze first)

As t496/t497 did: a corpus file, a frozen JSON written once by a script from today's code, then a test that must give the same answers through the new code. Do it in its own version, before any reader changes.

**Rules corpus** (`tNNN-corpus.mjs`): every shipped rule and Ends, read from `packs/_source` (rules, `ends`, Reaction `moment*` fields, Zone rows), plus synthetic shapes: each filter key alone and in pairs; empty; `{all:[__roll]}`; `{all:[__save]}` with and without `from`; `attrs` one and two; `basic` alone and with traits; `minAp` 0-4; `own` with and without traits; `blockActions` each list and `exceptBasic` by key and by name; `momentTraits` empty / one / two; `momentFreq`; a row `when` per given-by fact; the t497 gate corpus; `vs` any/origin/notorigin/marked/target.

**Context corpus**: a Weapon Strike melee (light, twohanded), ranged projectile, firearm; a Spell [Fire] at 1, 2, 3 AP (paid vs listed differing once, via an `apCost` rule); an Attribute Action (Break Free); a Check (body), a skill Check (stealth, sheet), an Initiative; a Save (mind) from a [Magical] Action, from nothing, a Shake Off Save; an Advance drag; Basic Shove; a named Action (take-the-opening); targets: none, one Bloodied, one Strained, two with the origin among them, the marked one; bearer states; `rolled` and `use` both ways; damage from self / another, with traits; each Reaction event kind with and without traits.

**Functions sampled** (pure, with the condfx.mjs stand-ins): `filterMatches` (fxrules and bonus.mjs's private copy, through collectBonuses), `matches`, `afterActionMatches`, `resistApplies`, `actionEndMatches`, `traitsOk`, `freqOk`, `attrsOk`, `originOk`, `grantMatches`, `blockingEffect`, `quietBy`, `insideFor`/`zoneRows`, `gateWhyNot` (t497 again); the list builders on stand-in actors: `modifierList` (with and without `withDropped`: ids, `match`, `naWhy`, `predicate`), `damageSteps`, `collectBonuses` per Tier, `bonusesNotNow` (`why`), `ignoredBy`, `coverIgnored`, `notesFor`, `stateBoonChips`, `strikeHookChipsFor`, `resistRulesFor`, `afterActionRules`, `effectiveAp`, `basicLineRules`, `talentModsFor`, `offersOf`, `messagesFor`; and the words: `sentence`, `filterText`, `endsSummaries`, `endsSentence`, `gateSummary`, `gateClause`, `predText`, for every corpus rule.

**Output**: per (function, rule, context) the boolean or the list as JSON, keyed by names (not indexes) so a reordered corpus still compares. The test then compares (a) old matcher vs `predTest(compile(rule), facts(ctx))` while both exist, and (b) the new readers vs the frozen file after the old ones are deleted. Every intended change (the fixes of section 3) is listed in the test as a named exception with its reason, as t496's "widened" rows; anything else that differs fails.

---

## 5. The build order

### 5.1 Steps (each a version; tests green at each)

1. **Freeze** (section 4): corpus, frozen JSON, test. No code change.
2. **Fact builders**: `useFacts` / `rollFacts` (pure), `factsOf(opts.facts)`, per-Effect facts in `rulesOfKind`, lazy `self:sees:origin`; `normTerm` accepts the new grammar (hyphen, names with colons replaced). Unit tests only; no reader reads them.
3. **The compiler** `compileWhen(rule)`: today's fields (`gate` typed fields, `filter`, `from`, `attrs`, `minAp`, `own`, `blockActions` lists, `ends.action`, `momentTraits`, `momentFreq`, `spec`, `targetBasic`/`fromAp`/`markKind`, `whenUse`) → terms. Parity (a): for every corpus pair the old matcher equals `predTest(compileWhen(r), F)`. This proves the vocabulary before a reader moves.
4. **Move the readers family by family** to `predTest` over the compiled terms, stored fields unchanged: (a) the roll family (modifierList, damageSteps, collectBonuses, bonusesNotNow, ignoredBy, coverIgnored, notesFor, actionrows, strikeHook/stateBoon chips folded in), with the match/inactive split of 3.1; (b) Ends (`actionEndMatches`); (c) afterAction and blood; (d) resist `own`; (e) blockActions and noConsumables; (f) Reactions (`momentTraits`, `momentFreq`, pool/state/tag); (g) modact (apCost, basicLine, actionText); (h) turnEnd damage through `rulesOfKind`. Frozen parity after each.
5. **Store `when`**: content.mjs and book/cards write `when`; `normRule`/`normEnds` stop reading the old fields; the compiler is deleted. Old worlds break (say so in the changelog).
6. **Rename** (naming table) in its own version: a key map, `sameData` on every pack before/after, no meaning change. Never in the same version as 4 or 5.
7. **The editor** (fxsheet `filterBox`, gate fold, row "Only" control) → the terms control; t493 options updated.

### 5.2 What gets deleted

`fxrules.mjs`: `normFilter`, `filterMatches`, `filterText`, `filterMarked`, `known`, `filterGroups` (→ a fact picker), `afterActionMatches`, `resistApplies`, `gateTerms` typed half, `factsFromCtx`/`factsFor`, `GATE_STATES`/`GATE_TURN_MOVES`/`TARGET_STATES` as gate fields, `leaves` and `"__leave"`, `AFTER_ACTION_FIELDS` `filter`/`minAp`, the top-level `minEsc`/`sees`/`origin` mirrors (`normRule:434`). `effects.mjs`: `matches`, `ruleMatches`, `predText`, `vis`/`tname`. `bonus.mjs`: the local `filterMatches`, `againstOk` (no caller), the trait-diff words of `bonusesNotNow`, `actionEndMatches`. `automation.mjs`: `predOf`. `condrules.mjs`: `attrsOk`, `originOk` (→ facts), the list logic of `blockingEffect`. `moment.mjs`: `traitsOk`, `freqOk`. `hooks.mjs`: `strikeHookChipsFor`, `stateBoonChips` (folded), the fxrules `filterMatches` import. `rollsource.mjs`: the `__` markers in `rollTraits` (`__action`, `__name:`, `__check`, `__attr`); `config.mjs rollKinds`; the `__save`/`__check` literals in inline.mjs and actor-sheets.mjs; `factsOf`'s old-key getters. `actions.mjs:660-664` (Prone's basics in code). Tests t497 part 1 and anything asserting the old keys (49 test files mention a filter, `gate` or `minAp`: list them before step 5).

### 5.3 Risky spots (same word, another meaning)

- `filter`: `Array.prototype.filter` everywhere; `ev.filter` in moment.mjs (a Set of `actor|item` keys, `:443`, `:1466`); `this.creatureFilter` (enclog). Rename with a parser, not a regex.
- `from`: `Array.from`; `askRoll({from})`, `modifierList(…, from)`, `useOnceModifiers(…, from)` (a Set of source traits); `damageMoment(actor, a, from)` (`{uuid, strike, tier, traits}`); `fromUuid`, `fromAp`, `fromId`.
- `own`: `value.own` (resist) vs card model `vm.own` (actioncard/cardmodel), combat `st.own`, enclog `turn.own`, move/pathfind `own` (a cell set).
- `when`: `gate.when` (terms); a row's `when` (terms); `grant.when` (a moment: lasts/turn/enc/damage/markDown) read by offersOf, messagesFor, triggers.mjs, automation.mjs:249; `messagesFor(actor, when)`; `modact.whenUse`; registry control specs `when` (architecture.md 2.2); `TWOD12.messageWhen`. Rename `grant.when` (e.g. `at`) before `gate.when` becomes the rule's `when`.
- `fx`: a Version's `fx` (Effects it applies), `moment.fx` (a uuid), `ht.gives.fx`, a carry's `fx`, the roll dialog's chip `fx` ids, `data.fx` (chosen modifier ids).
- `kind`: the rule's `kind`; `rollSource().kind` ("attribute"); moment `base.kind`; `ev.kinds`; `cc.kind`; `item.type`. `rulesOfKind` callers pass kind strings: rename the values (naming table) with one map.
- `.any`/`.all`/`.not`: filter keys and predicate operators share names; a filter object handed to `predTest` reads as an `any` term of trait strings and is silently false. `none` is a second name of `not` (`matches`, `againstOk`, derivedMods).
- `basic`: `filter.basic` (string), `blockActions.basic` (list), `exceptBasic`, item flag `basic`, `targetBasic`, the HUD's `basic` group.
- `traits`: Zone `srcTraits` and `ctx.traits`, context `traits`, `cfg.traits` (a chip's own), `flags.action.traits` (use traits).
- `targetState` on `basicLine` (3.9); `minEsc` read in `automation.mjs:182` and `passives.mjs`.

---

## 6. What can't be a fact test (stays code), and why

- **Space**: range and distance, threat, adjacency, closer/away, the movement path's nearest square, Line of Effect, cover, flanking, hearing, sneaking Hidden, `rowReaches` sides, `allyWithin`, Rally range, move limits by origin token. They are per subject or per square inside loops that choose the nearest; a fact can carry the answer for one creature (`self:sees:origin`, lazily, cached), not the search.
- **Which creature**: per-target entries (`vs: marked`, `vs: target`) and "the targets include the origin" are iteration over a list; the predicate decides per target, the reader keeps the loop and the ids.
- **State that a use changes**: `uses: round/next` (once keys, `spent`), `oncePerTurn`, once per encounter, Ends `after`/`armed`, a grant's uses left. The test "already used" can be a fact; writing it back is code.
- **Events**: Ends time, save, originState, leave, unthreatened, higherGuard, recast; Reaction moments; turn start/end. The event is code; only its filter is a fact test.
- **Numbers the rule produces**: AP cost (`toAp`), values, formulas, Tier lists of a Bonus Damage, `[Boons]`, valued stacking, exclusivity.
- **Prefix matching** of hasCond (3.15): needs a normalized base-name fact (`self:effect:rimebrand`) or code.
- **`targetAsLine`**: a reader decides the term is data (the card line), not a test.
- **Engine behaviors** (`core`): they are what facts read (`self:core:*`), not tests.
- **Old-world and mixed shapes**: none needed (Lucas: old worlds don't matter), so no compiler survives step 5.

## Assumptions I made

- Fact names follow Lucas's examples where he gave one and are otherwise mine (`action:name`, `roll:attribute`, `weapon:light`, `event:movement`, `version:ap`); agent 1's dictionary replaces them.
- I treated Reaction filters on Action items (`system.moment*`) as in scope ("moment trait/range filters"), with range kept as code.
- The cost figures come from a stand-in run in Node, not from Foundry.
