# The rulebook audit (2026-12-27)

Lucas: "I wont be able to test things out by hand, lets plan a long audit"; then the agents' plan, and "Fable for checkers, opus 5.6 for all others." **The audit changes nothing in the rulebook, the cards or Foundry:** what survives the checks becomes a question on an answer page.

1. **Readers (7):** `findings/r1` to `r4` (chapters), `c1` and `c2` (cards), `x1` (contradictions across every chapter).
2. **Fights on paper (3):** `situations.json`, ruled twice by agents who don't see each other (`rulings-a.json`, `rulings-b.json`); where they differ: `findings/p1`.
3. **Foundry against the book (2):** `findings/f1` (the rules code), `f2` (the cards' data).
4. **Checkers (2, Fable):** `verdicts-*.json`.
5. **Planners (2):** `options-*.json`.

`BRIEF.md` is what every agent reads first. `dump-cards.py` writes `cards-text/` (the cards as plain lines, to quote from); `check.mjs` checks that every quote is in its file.
