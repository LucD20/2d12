---
paths:
  - "foundry/twod12/module/fx*.mjs"
  - "foundry/twod12/module/facts.mjs"
  - "foundry/twod12/module/rulequery.mjs"
  - "foundry/twod12/module/passives.mjs"
  - "foundry/twod12/module/effects.mjs"
  - "foundry/twod12/module/conditions.mjs"
  - "foundry/twod12/tools/content.mjs"
  - "foundry/twod12/packs/_source/**"
  - "foundry/twod12/docs/EFFECTS-PROTOCOL.md"
---

# The Effects gate: every Effect, Condition, Passive, Aura, Zone and item rule

Claude Code loads this file when a file above is read; any other AI reads it by hand. When a rule here changes, change its short form in CLAUDE.md too, if it has one.

## Adding or extending Effects (a gate Lucas set, `v0.0.608+`)
**Read `foundry/twod12/docs/EFFECTS-PROTOCOL.md` before adding or changing any Effect, Condition, Passive, Aura, Zone, or item rule.**
1. **Audit what already exists first.** Every mechanical rule across all 8 item hosts (`effect`, `feature`, `talent`, `action`, `weapon`, `armor`, `gear`, `folk`) runs on the single unified `system.rules[]` architecture (v0.0.750 names, the Effect redesign's stage 5): the 10 `RULE_TYPES` (`rolls`, `stats`, `actionPoints`, `atMoment`, `grants`, `changesAction`, `limits`, `senses`, `aura`, `coreBehavior` with its 5 `CORE_BEHAVIORS`) + each rule's `when` (terms over the facts of `module/facts.mjs`, read by `ruleHolds`) + `ends` + `ifAppliedAgain` + the Zone and Aura rows (`inside[]`: `givesEffect`, `heals`, `hazardousTerrain`, `difficultTerrain`, `gainsGuard`) in `foundry/twod12/module/fxrules.mjs`, checked by `ruleIssues`, queried exclusively through `module/rulequery.mjs` and `module/passives.mjs`, and edited in `module/fxsheet.mjs`.
2. **Compose cleanly when possible.** If the new effect can be expressed cleanly using existing rule types, `when` terms, ends, ifAppliedAgain, zone/aura rows, or existing compendium Conditions/Effects (`tools/content.mjs`), build it purely in data (`rules[]`; `rulesOn` was removed in v0.0.735) with zero runtime hacks. **Never** add one-off flags, parallel schema fields, legacy `settings`/`hooks`/`modifiers`, or hardcoded card-name checks in `module/`.
3. **If it cannot be done cleanly with what we have, stop and go step by step with Lucas.** Explain what the mechanic needs, why the current 10 types / `when` facts / `ends` / `ifAppliedAgain` / `zone` cannot express it cleanly, and propose the smallest reusable extension (preferring: option on an existing type or a new fact family → option on `ends`/`ifAppliedAgain`/a row → new `CORE_BEHAVIORS` → new 11th `RULE_TYPES` only as last resort). Wait for Lucas's approval, then implement **every layer in order** per `EFFECTS-PROTOCOL.md`: `facts.mjs` (a new fact family) → `fxrules.mjs` (`TYPES`, `normRule`, sentences, labels, hover card, `ruleIssues`) → `rulequery.mjs` (pure query, keeping the acyclic DAG) → runtime reader(s) + `fxsync.mjs`/`fxapplied.mjs`/`hud.mjs` if applicable → `fxsheet.mjs` (STYLE-3 editor UI + `saveUpdate`) → content → unit test (`tNNN.mjs`) + full test suite.
   **The second look (Lucas, 2026-12-30):** the `effects-reviewer` agent (`.claude/agents/effects-reviewer.md`) reviews the proposal before Lucas sees it, and the diff before the commit. A new option gets its row in `foundry/effects-options.md`; t769 fails without it.
4. **Pulling / merging into another branch:** Follow Step 4 of `foundry/twod12/docs/EFFECTS-PROTOCOL.md` — never resurrect the 8 deleted legacy files (`appliedflags.mjs`, `hazard.mjs`, `fxdetails.mjs`, `condnum.mjs`, `settingsmigrate.mjs`, `settings.hbs`, `preds.hbs`, `halfhint.mjs`) or retired keys (`TWOD12.effectSettings`, `"called-out"`, `"hazard"` RegionBehavior, `settings`/`hooks`), preserve both branches' features on shared files, convert any new effects/zones from the target branch to canonical `rules[]` (v0.0.750 names)/`zone`/`rulequery.mjs`, and pass the full verification gate before committing.

## What exists since (documented, not a new decision)
- **A Reaction's trigger (stage 7, v0.0.770-774):** `trigger: { moment, when }` on the Action (one list of 12 moments, `fxrules.mjs MOMENT_LIST`; checked by `triggerIssues`), with `reactsTo`, `heldDamage`, `heldEffects`, `triggerText`; edited in `module/fxreaction.mjs` (the Action sheet's Reaction section as a listing; `EFFECTS-PROTOCOL.md` section 7).
