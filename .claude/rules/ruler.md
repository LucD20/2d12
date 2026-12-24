---
paths:
  - "book/ruler/**"
  - "book/sim-brief.md"
  - "foundry/twod12/module/calc.mjs"
  - "foundry/twod12/module/roundrules.mjs"
---

# The ruler and the SIM

Claude Code loads this file when a file above is read; any other AI reads it by hand. When a rule here changes, change its short form in CLAUDE.md too, if it has one.

- **The rebuild (`book/ruler/rebuild-plan.md`, ten packs):** `book/ruler/exact/` + `book/ruler/check/` = the new exact core and its checks (README, first section). Never copy between it and `check/referee.py`: two readings of the book are the point. After a change run `check/check.mjs`, `check/cards.mjs`, `check/turn.mjs`, `check/creature.mjs`, `check/lineup.mjs`, `test.mjs` and `check/mutate.mjs`.
- **What a card deals: `node book/ruler/cli.mjs cards [name]`** (pack 2). A card whose words changed reads "unread" until its note in `exact/notes.json` is read again and rewritten (README, The cards). `check/bookcards.py` is the second reader: never copy between it and `exact/`.
- **Is a card in its band: `cli.mjs verdict [name]`** (pack 3; `--draft` for a class Foundry doesn't have); `turn` = what an AP is worth; `weapons`. Damage is exact; the riders' prices (`exact/prices.json`) are mostly guesses; the model's range is printed below the table. Never quote a verdict without saying which part is riders.
- **What a creature does and how long it lasts: `cli.mjs creature [name]`; what a Condition is worth: `cli.mjs conditions`** (pack 4). Two currencies: on a PC a price is Health the party loses, on a creature it is PC damage. Say which one, and which fight.
- **What a fight costs: `cli.mjs lineup "3 standard"`; what the logs say: `cli.mjs facts`** (pack 5). Always name the party's weapon and the kill order. A log is "not contradicted", never "validated". Before Lucas plays, write the forecast in `book/ruler/stop-1.md`.
- `book/ruler/core/` = **creatures, the Encounter Score and the Playtest Log Analyzer** (`npc`, `encounter`, `analyze`; self-test: `node book/ruler/test.mjs`). Imports `calc.mjs` and `roundrules.mjs` directly. Superseded pre-Pack-R/Pack-R scripts & reports are archived in `archive/ruler-old/legacy-2026-11/`.
- `book/ruler/sim/` = the automated playtest environment's engine (SIM; its README; the brief: `book/sim-brief.md`). It imports the system's pure rules (`foundry/twod12/module/calc.mjs`, `roundrules.mjs`, `config.mjs`): **a rule of the round goes into `roundrules.mjs` first, never a second copy in the ruler.** The one exception: the old Bestiary's tables and the Elite ladder, which the system dropped, are the SIM's own frozen copy (`sim/tables.mjs`, `sim/npcbudget.mjs`) until the Bestiary's numbers hold. After a change to the engine, `node book/ruler/spec.mjs --check` prints only "ok" and the reports must come out unchanged unless a rule or decision changed on purpose.
