---
paths:
  - "book/ruler/**"
  - "book/sim-brief.md"
  - "foundry/twod12/module/calc.mjs"
  - "foundry/twod12/module/roundrules.mjs"
---

# The ruler and the SIM

Moved word for word from CLAUDE.md on 2026-12-09 (lines 19, 21 of `archive/old-notes/CLAUDE-to-2026-12-09.md`). Claude Code loads this file when a file above is read; any other AI reads it by hand. When a rule here changes, change its short form in CLAUDE.md too, if it has one.

- `book/ruler/core/` + `book/ruler/cli.mjs` = **the live deterministic 2d12 Ruler & Playtest Log Analyzer** (`card`, `npc`, `encounter`, `analyze`, `report`; self-test: `node book/ruler/test.mjs`; snapshot: `book/ruler/current-report.md`). Imports `calc.mjs` and `roundrules.mjs` directly. Superseded pre-Pack-R/Pack-R scripts & reports are archived in `archive/ruler-old/legacy-2026-11/`.
- `book/ruler/sim/` = the automated playtest environment's engine (SIM; its README; the brief: `book/sim-brief.md`). It imports the system's pure rules (`foundry/twod12/module/calc.mjs`, `roundrules.mjs`, `config.mjs`): **a rule of the round goes into `roundrules.mjs` first, never a second copy in the ruler.** The one exception: the old Bestiary's tables and the Elite ladder, which the system dropped, are the SIM's own frozen copy (`sim/tables.mjs`, `sim/npcbudget.mjs`) until the Bestiary's numbers hold. After a change to the engine, `node book/ruler/spec.mjs --check` prints only "ok" and the reports must come out unchanged unless a rule or decision changed on purpose.
