---
paths:
  - "book/ruler/**"
  - "foundry/twod12/module/calc.mjs"
  - "foundry/twod12/module/roundrules.mjs"
---

# The ruler

Claude Code loads this file when a file above is read; any other AI reads it by hand. When a rule here changes, change its short form in CLAUDE.md too, if it has one.

- **The rebuild (`book/ruler/rebuild-plan.md`, ten packs):** `book/ruler/exact/` + `book/ruler/check/` = the new exact core and its checks (README, first section). Never copy between it and `check/referee.py`: two readings of the book are the point. After a change run `check/check.mjs`, `check/cards.mjs`, `check/turn.mjs`, `check/creature.mjs`, `check/lineup.mjs`, `test.mjs` and `check/mutate.mjs`.
- **What a card deals: `node book/ruler/cli.mjs cards [name]`** (pack 2). A card whose words changed reads "unread" until its note in `exact/notes.json` is read again and rewritten (README, The cards). `check/bookcards.py` is the second reader: never copy between it and `exact/`.
- **Is a card in its band: `cli.mjs verdict [name]`** (pack 3; `--draft` for a class Foundry doesn't have); `turn` = what an AP is worth; `weapons`. Damage is exact; the riders' prices (`exact/prices.json`) are mostly guesses; the model's range is printed below the table. Never quote a verdict without saying which part is riders.
- **What a creature does and how long it lasts: `cli.mjs creature [name]`; what a Condition is worth: `cli.mjs conditions`** (pack 4). Two currencies: on a PC a price is Health the party loses, on a creature it is PC damage. Say which one, and which fight.
- **What a fight costs: `cli.mjs lineup "3 standard"`; what the logs say: `cli.mjs facts`** (pack 5). Always name the party's weapon and the kill order. A log is "not contradicted", never "validated". Before Lucas plays, write the forecast in `book/ruler/stop-1.md`.
- `book/ruler/core/` = **creatures, the Encounter Score and the Playtest Log Analyzer** (`npc`, `encounter`, `analyze`; self-test: `node book/ruler/test.mjs`). Imports `calc.mjs` and `roundrules.mjs` directly. Superseded pre-Pack-R/Pack-R scripts & reports are archived in `archive/ruler-old/legacy-2026-11/`.
- **The old SIM is archived** (`archive/ruler-old/sim-2026-12/`, 2026-12-31): it ran on the old cards. Don't use its class files or numbers. **A rule of the round goes into `roundrules.mjs` first, never a second copy in the ruler.** The map model (`map.mjs`, `maps/`) and the log reader (`logs/logreader.mjs`) are still in use.
