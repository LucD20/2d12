# The brief every agent of this audit reads first

2d12 is Lucas's homebrew tabletop RPG. Its purpose: fun, tactical, and **with the least ambiguity possible in a fight**. You are one of several agents auditing its rulebook. **You only read. Change nothing** outside your own output file. No commits. Never open `book/*.html`, `archive/`, or a backlog whole. Don't start agents of your own.

## Where things are
- The book: `book/rules-src/NN-name.md` (the source of every chapter; `@@CARD:Name@@` is where a card is drawn). Not part of it: `README.md`, `INDEX.md`, `set-aside/`. HTML comments in a chapter are notes and aren't printed.
- The cards as plain lines: `book/audit-2026-12-27/cards-text/*.md`. Quote cards from there. "Foundry's copy" means the book doesn't print the card; the creatures' Actions are printed in Chapter 14's own text.
- Every mention of a term: `cd book && python3 build_rules.py --where Term` prints them. Use `grep -n` on `book/rules-src/` too, with `| cut -c1-300`.

## What counts as a finding
A real reader at a table would be stopped, misled or could rule it two ways; or two places disagree; or a word used as a term has no rule. Give the concrete situation in which it goes wrong. **Before writing one, search the whole book for the rule you think is missing** (another chapter, the Glossary, a link). Most false findings are rules that exist elsewhere.

## What is not a finding
- **Balance, damage numbers, Health, CV, prices.** They wait on playtests.
- **Loose rules outside a fight.** Lucas wants them loose ("a journey", "sooner"): tools for the table, not procedures. Only fights must be tight. Skills, Talents used outside a fight and Folk flavor get only contradictions and typos.
- **Anything argued from today's content.** Ask: "would this still hold with every creature, class and party the game will have?" If not, drop it. Weapons that are placeholders (all but the bows, swords, knives, picks and shields) aren't argued from. Deprecated cards don't exist.
- What isn't written on purpose: levels 4 and up, the Air Gate, a `[!tbd]` box, combat Talents, Wounds, the Boss.
- Flavor lines. Taste. A new mechanic you would like. A repeated rule that agrees with itself, unless it would confuse.
- "What if a player argues that...", when the plain reading is clear.

House conventions, so you don't report them: a creature is "they", "it" is a thing; damage writes its pool ([V] Vigor, [R] Resolve); one defined word and never a synonym; (EoT) and the like are defined in the Conditions or Turns chapters; Core chapters name no class or class card (a Core chapter that does is a finding).

## Your output
One JSON array, in the file you were given. Write it with a tool, then run `node book/audit-2026-12-27/check.mjs <your file>` until it reports 0 problems.

    { "id": "R1-001", "where": "Chapter 2, Unspent AP",
      "kind": "contradiction | undefined-word | two-readings | missing-rule | stale | wrong-example | card-vs-rule | foundry-vs-book | wording | typo",
      "weight": "decision | fix | tidy",
      "quotes": [{ "file": "book/rules-src/02-turns.md", "quote": "one line or part of a line, copied exactly" }],
      "problem": "one to three plain sentences: what is wrong and the situation where it goes wrong",
      "readings": ["reading 1", "reading 2"],
      "searched": "the terms you searched and where, to be sure the rule isn't elsewhere",
      "confidence": "high | medium | low" }

- **weight:** `decision` = Lucas must choose how the game works. `fix` = the right answer is plain from the rest of the book. `tidy` = a typo, a leftover, a sentence to cut.
- `quotes` holds every side of a contradiction. `readings` only for two readings. Don't write solutions; planners do that later.
- **Quality over count.** There is no target number. Ten that hold are worth more than fifty that don't: each is checked by someone trying to prove it wrong. Merge the same problem into one finding. Order them most serious first.
- Write plainly: short sentences, no "it's important to note", no praise.

Your last message: the number of findings by weight, your three most serious in a line each, and anything you were asked to read and didn't.
