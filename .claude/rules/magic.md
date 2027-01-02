---
paths:
  - "book/magic-*.md"
  - "book/decided.md"
  - "book/cards/magic-*"
  - "book/cards/sorcerer-*"
  - "book/cards/stage0/sorcerer.json"
  - "book/cards/stage0/spells.json"
  - "book/rules-src/10-magic.md"
  - "book/rules-src/17-sorcerer.md"
---

# Magic

Claude Code loads this file when a file above is read; any other AI reads it by hand. When a rule here changes, change its short form in CLAUDE.md too, if it has one.

- **Before writing a spell, read `book/making/README.md` and `spell.md` there** (the guides, from 2027-01-01).
- **Magic (Lucas, 2026-11-18; the book has only a playtest trial, Chapter 10): read `book/magic-design.md` before any work on magic and update it with every decision.** **The skeleton is done** (decisions 1 to 151; outside a fight, `book/magic-out-of-combat.md`). **To write Chapter 10, start from `book/magic-rules-draft.md`** (every rule in force, checked against the book; its section 12 is what Lucas is still deciding). **`book/decided.md` is the one map** (what is decided, what the book already has, what Foundry must follow, what is open, which file is current). Never delete or move one of its files in a merge. It holds his brief, every decision (Paths + Schools on Dominions' theme), what the rules already fix, and the open questions. His standing requirements, checked on every magic decision: **the system grows horizontally** (a level gives options, never a number on a roll or a DC), **magic has to fit Talents and Classes** (Paths and Schools are traits a Talent or a Feature can key on), **complex is fine, but it must be intuitive**, and the least ambiguity (a new word gets its rule first). **The class charter does not bind magic (Lucas, 2026-11-18):** magic's only charter is the list of limits in the record's section 5m (neither is meant to be stronger; a spell's strength is the situation it is used in). The book's own rules and the card Structure still apply. Every batch of spell cards gets an independent audit against the record and the rulebook before it is shown (the second pass's lesson). **The spell cards are placeholders (Lucas, 2026-11-19):** reference only, "they aren't set in any shape or form"; never argue from one as settled or ask him to decide a single card's detail. One decision at a time; the research is in `book/research/` (`dominions-*.md`, `ars-magica.md`, `magic-schools.md`, `caster-class-shape.md`). **Talents are the meat, the rest is the skeleton (Lucas, 2026-11-19; record decision 121):** when designing any piece, decide how it works and its base rule, and leave to Talents what makes one character differ from another; his three traps for Talents: permission (Pathfinder 2e's skill feats), a tax to keep a number usable (3.5), combat and non-combat picks competing (Savage Worlds' Edges).
- **Affinity and Circle (Lucas, 2026-12-30):** a caster's number in a Path or a School is their Affinity; a spell's is its Circle, the higher of the two it writes, Heighten included. Never "rank" in magic: that word is an NPC's rank or the Size Rank. Casting checks both Affinities, never the Circle; a card doesn't print its Circle.
- **Design notes stay out of the book (Lucas, 2026-12-23):** a limit on what spells may be written, a plan or a reason goes in `book/magic-design.md`, section 8; Chapter 10 holds only what a player or GM applies at the table.
- **`[Illusion]` card guardrails (Lucas, 2026-12-28; `book/research/illusions.md`):** Model A (zero-disbelief tactical). Every `[Illusion]` card writes its exact trigger, Save/roll, and end rule; no freeform disbelief. Illusory barriers/fog default to symmetric `[OT]` (caster included; pierced steps down at most to `[OT: Obscured]`), place only in unoccupied squares, and never grant free `Blinded`/`Half-Blinded` without a Save. Decoys state explicitly whether they Flank and that they aren't creatures (no Engage, no blocking, no Cover).
- **Dice fit the Flavor (Lucas, 2026-12-28 for spells, 2026-12-31 for every card): read `book/dice-guide.md` before writing damage dice.** Average first (the balance), then the shape from the Flavor: many small hits `3d4!`; one big hit `1d12!`; small sure hit `2 + 2d4!`; big sure hit `4 + 1d6!`; two things at once `1d8! + 1d4!`. Never repeat one ladder.
