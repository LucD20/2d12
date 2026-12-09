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
  - "book/tools/guard.sh"
---

# Magic

Moved word for word from CLAUDE.md on 2026-12-09 (lines 48 of `archive/old-notes/CLAUDE-to-2026-12-09.md`). Claude Code loads this file when a file above is read; any other AI reads it by hand. When a rule here changes, change its short form in CLAUDE.md too, if it has one.

- **Magic (Lucas, 2026-11-18; a brainstorm, nothing in the book yet): read `book/magic-design.md` before any work on magic and update it with every decision.** **Where it stands (2026-11-20): the skeleton is done** (in a fight, decisions 1 to 99; outside a fight, `book/magic-out-of-combat.md`, closed with decisions 112 to 128); left: the spell list, the small magic, a first caster, Magic Talents; next for magic, after playtest 6: a playtest kit (one test caster, a few spells). **`book/decided.md` is the one map** (what is decided, what the book already has, what Foundry must follow, what is open, which file is current). **Its files are guarded:** `book/magic-files.sha256`, checked with `bash book/tools/guard.sh check` (every file OK) and, after a change made on purpose, rebuilt with `bash book/tools/guard.sh rebuild` (add a new file's path to the script first); never delete or move one in a merge. It holds his brief, every decision (Paths + Schools on Dominions' theme), what the rules already fix, and the open questions. His standing requirements, checked on every magic decision: **the system grows horizontally** (a level gives options, never a number on a roll or a DC), **magic has to fit Talents and Classes** (Paths and Schools are traits a Talent or a Feature can key on), **complex is fine, but it must be intuitive**, and the least ambiguity (a new word gets its rule first). **The class charter does not bind magic (Lucas, 2026-11-18):** magic's only charter is the list of limits in the record's section 5m (neither is meant to be stronger; a spell's strength is the situation it is used in). The book's own rules and the card Structure still apply. Every batch of spell cards gets an independent audit against the record and the rulebook before it is shown (the second pass's lesson). **The spell cards are placeholders (Lucas, 2026-11-19):** reference only, "they aren't set in any shape or form"; never argue from one as settled or ask him to decide a single card's detail. One decision at a time; the research is in `book/research/` (`dominions-*.md`, `ars-magica.md`, `magic-schools.md`, `caster-class-shape.md`). **Talents are the meat, the rest is the skeleton (Lucas, 2026-11-19; record decision 121):** when designing any piece, decide how it works and its base rule, and leave to Talents what makes one character differ from another; his three traps for Talents: permission (Pathfinder 2e's skill feats), a tax to keep a number usable (3.5), combat and non-combat picks competing (Savage Worlds' Edges).
