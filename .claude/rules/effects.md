---
paths:
  - "foundry/twod12/module/fx*.mjs"
  - "foundry/twod12/module/rulequery.mjs"
  - "foundry/twod12/module/passives.mjs"
  - "foundry/twod12/module/effects.mjs"
  - "foundry/twod12/module/conditions.mjs"
  - "foundry/twod12/tools/content.mjs"
  - "foundry/twod12/packs/_source/**"
  - "foundry/twod12/docs/EFFECTS-PROTOCOL.md"
---

# The Effects gate: every Effect, Condition, Passive, Aura, Zone and item rule

Moved word for word from CLAUDE.md on 2026-12-09 (lines 10, 11, 12, 13, 14 of `archive/old-notes/CLAUDE-to-2026-12-09.md`). Claude Code loads this file when a file above is read; any other AI reads it by hand. When a rule here changes, change its short form in CLAUDE.md too, if it has one.

## TOP PRIORITY — Adding or Extending Effects (`v0.0.608+`, Mandatory Gate)
**Read `foundry/twod12/docs/EFFECTS-PROTOCOL.md` before adding or changing ANY Effect, Condition, Passive, Aura, Zone, or item rule.**
1. **Audit what already exists FIRST.** Every mechanical rule across all 8 item hosts (`effect`, `feature`, `talent`, `action`, `weapon`, `armor`, `gear`, `folk`) runs on the single unified `system.rules[]` architecture: the 10 canonical `RULE_KINDS` (`act`, `value`, `ap`, `moment`, `grant`, `modact`, `limit`, `sense`, `aura`, `core` with its 5 `CORE_BEHAVIORS`) + per-rule `"When it works"` `gate` (`ruleActive`) + unified `ends` + `lifecycle` + `zone`/`aura` `inside` (`carries[]`, `heal`, `ht`, `diff`, `guard`) in `foundry/twod12/module/fxrules.mjs`, queried exclusively through `module/rulequery.mjs` and `module/passives.mjs`, and edited in `module/fxsheet.mjs`.
2. **Compose cleanly when possible.** If the new effect can be expressed cleanly using existing rule kinds, gates, ends, lifecycle, zone/aura, or existing compendium Conditions/Effects (`tools/content.mjs`), build it purely in data (`rules[]`; `rulesOn` was removed in v0.0.735) with zero runtime hacks. **Never** add one-off flags, parallel schema fields, legacy `settings`/`hooks`/`modifiers`, or hardcoded card-name checks in `module/`.
3. **If it CANNOT be done cleanly with what we have, STOP and go step-by-step with Lucas.** Explain what the mechanic needs, why the current 10 kinds / `gate` / `ends` / `lifecycle` / `zone` cannot express it cleanly, and propose the smallest reusable extension (preferring: option on an existing kind → option on `gate`/`ends`/`lifecycle`/`inside` → new `CORE_BEHAVIORS` → new 11th `RULE_KINDS` only as last resort). Wait for Lucas's approval, then implement **every layer in order** per `EFFECTS-PROTOCOL.md`: `fxrules.mjs` (defaults, `normRule`, sentences, labels, hover card) → `rulequery.mjs` (pure query, keeping the acyclic DAG) → runtime reader(s) + `fxsync.mjs`/`fxapplied.mjs`/`hud.mjs` if applicable → `fxsheet.mjs` (STYLE-3 editor UI + `saveUpdate`) → content → unit test (`tNNN.mjs`) + full test suite.
4. **Pulling / merging into another branch:** Follow Step 4 of `foundry/twod12/docs/EFFECTS-PROTOCOL.md` — never resurrect the 8 deleted legacy files (`appliedflags.mjs`, `hazard.mjs`, `fxdetails.mjs`, `condnum.mjs`, `settingsmigrate.mjs`, `settings.hbs`, `preds.hbs`, `halfhint.mjs`) or retired keys (`TWOD12.effectSettings`, `"called-out"`, `"hazard"` RegionBehavior, `settings`/`hooks`), preserve both branches' features on shared files, convert any new effects/zones from the target branch to canonical `rules[]`/`zone`/`rulequery.mjs`, and pass the full verification gate before committing.
