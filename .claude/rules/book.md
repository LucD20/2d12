---
paths:
  - "book/rules-src/**"
  - "book/build_rules.py"
  - "book/diagrams/**"
  - "foundry/twod12/module/template.mjs"
  - "foundry/twod12/module/areafx.mjs"
  - "foundry/twod12/module/areavisuals.mjs"
  - "foundry/twod12/module/linearea.mjs"
  - "foundry/twod12/module/light*.mjs"
---

# The rulebook's chapters and conventions

Claude Code loads this file when a file above is read; any other AI reads it by hand. When a rule here changes, change its short form in CLAUDE.md too, if it has one.

- `book/rules-src/*.md` = **the rulebook source (the only thing to edit)**. `python3 build_rules.py` (in `book/`) builds 12 HTML documents (the Sorcerer's and the Scoundrel's are playtest trials, the Fighter's, the Kineticist's and the Witch's Party 1 draft classes; the Talents document shows the playtest PCs' Talents; the old Talents chapter is set aside: `rules-src/set-aside/`); never edit the HTML. Conventions: `book/rules-src/README.md`. Numbers: `book/ruler/` (README + scripts). Diagrams: `book/diagrams/diagrams.py`.
- Names in examples: only the list in the README, each used once before any repeats; he/him except Krysta and Lana; **in diagrams "you" is Y** (never O or K). Bane and Boon capitalized. Damage always writes its pool: `[V] 1[W] + [Mod]` ([V] Vigor, [R] Resolve since pack R-core; the old [B] / [M] are still read, don't write them). Write `[Strike] Action` when you mean the trait.
- Trait groups: Roll, Requires, Kind, Damage, Keywords (`GROUPS` in build_rules.py). Weapon properties have no color. Text colors come from `CLASS_TOKEN` and the CSS variables.
- Dist for areas: an Emanation is the 1-2-1 shape (a 2 Emanation = 21 squares); a Burst is on a corner. Light uses the same shapes and only matters where the TARGET is.
- **The Core Rules stay general (Lucas, 2026-12-23):** no rule or example in a Core chapter names a class or a class's card, and nothing the game doesn't use now is described there; it goes to `rules-src/set-aside/`.
- **Numbers on a card:** target counts are written in words (One enemy); distances, areas and other mechanical values use numerals. **A Skill Talent's card** doesn't repeat "outside a fight" or "the GM sets the DC": the chapter says it once. (Both moved here from the book, 2026-12-23.)
- **Durations and held spells on cards (Lucas, 2026-12-28):** keep `(X rounds)` at the end of short condition or stat lines (`Riled 2 (1 round).`); lead with `For X rounds, ...` on multi-clause sentences (especially ones with `Prone` or another parenthetical). On [Woven] and [Sustained] cards, write `while woven` or `while sustained`, never "while held".
