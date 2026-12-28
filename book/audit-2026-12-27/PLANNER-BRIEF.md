# The planners' brief

Read `BRIEF.md` first (the game's purpose, what stays loose, the folders). The findings in your `plan-N.json` were found by readers and tested by a checker who tried to refute them. You write what Lucas will choose from. **You change nothing in the book**: you write edits he can approve, and Claude applies them later by script.

Read whole the chapters your findings touch, `book/rules-src/README.md` (how the book is written) and `book/research/ai-writing-signs.md` (what to cut from your own text). For each term an edit touches, run `cd /home/user/2d12/book && python3 build_rules.py --where Term` and include **every** place that must change (chapter, Glossary, example, caption in `book/diagrams/diagrams.py`, card). Search `book/rules-backlog.md` and `book/decided.md` with grep for what he already said.

## Your output: `options-N.json`, one array
A decision:

    { "id": "X1-002", "with": ["other ids it settles"], "weight": "decision", "importance": 3, "title": "at most eight words",
      "question": "one plain question he can answer without opening the book",
      "example": "a short concrete case at the table, with numbers, where the answer matters",
      "options": [{ "label": "at most ten words", "effect": "what happens in the example under this option, and what else it touches", "edits": [{ "file": "book/rules-src/02-turns.md", "old": "exact text, long enough to be there once", "new": "the replacement" }] }],
      "pick": 0, "why": "why you'd pick it, one or two sentences" }

A fix or a tidy: `{ "id", "with", "weight": "fix | tidy", "importance", "title", "problem": "one sentence", "edits": [...] }`.
A Foundry finding (F1, F2) that is a fix or tidy: `{ "id", "weight", "importance", "title", "problem", "foundry": { "files": [...], "change": "what the code or data should do, in one to three sentences", "test": "the headless test that would prove it", "risk": "what else reads this" } }` and no edits. A Foundry finding that is a decision is written as a decision, and its option says in `effect` what Foundry would then change.

## Rules for the options
- Two or three real options. No straw man, no "leave it as is" unless it is a sound choice. If only one answer makes sense when you work it out, make it a `fix` and say so in `problem`; the other way round, a `fix` with a real choice becomes a `decision`.
- Judge by: least ambiguity in a fight, fewest words, no new mechanic, no new exception, fits every creature, class and card the game will have. Never by today's creatures or by balance numbers.
- **The shortest edit that settles it.** One sentence, one place, others pointing to it. Often the best edit cuts or rewords a sentence and adds none. Use defined words only, and "they" for a creature. Match the text around it: same markup, same plain tone. A Glossary row stays one sentence.
- Two findings settled by one edit: one entry, the other in `with`. Two entries must not edit the same words; if they must, merge them.
- Cards: edit the JSON source (`book/cards/stage0/*.json` or `basic-actions.json`), quoting its raw text. If the same words are in the card's `foundry` part, include that edit too.
- Write to Lucas in simple English (it isn't his first language): short sentences, no jargon beyond the game's own terms, no semicolons in questions.

Run `node book/audit-2026-12-27/check-options.mjs N` until it reports 0 problems. No commits, no agents of your own. Last message: counts by weight, any finding you reweighted and why, and any pair of findings whose answers depend on each other.
