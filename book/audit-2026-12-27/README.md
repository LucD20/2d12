# The rulebook audit (2026-12-27)

Lucas: "I wont be able to test things out by hand, lets plan a long audit"; then the agents' plan, and "Fable for checkers, opus 5.6 for all others." **The audit changes nothing in the rulebook, the cards or Foundry:** what survives the checks becomes a question on an answer page.

1. **Readers (7):** `findings/r1` to `r4` (chapters), `c1` and `c2` (cards), `x1` (contradictions across every chapter).
2. **Fights on paper (3):** `situations.json`, ruled twice by agents who don't see each other (`rulings-a.json`, `rulings-b.json`); both gave the same answer to all 117 questions; the gaps both marked: `findings/p1`.
3. **Foundry against the book (2):** `findings/f1` (the rules code), `f2` (the cards' data).
4. **Checkers (2, Fable):** `verdicts-*.json`.
5. **Planners (2):** `options-*.json`.

`BRIEF.md` is what every agent reads first. `dump-cards.py` writes `cards-text/` (the cards as plain lines, to quote from); `check.mjs` checks that every quote is in its file.

**The result:** 175 findings, 149 after merging (`merge.mjs`), 7 refuted, 4 already open elsewhere, so 136 entries on the answer page: 30 decisions, 45 corrections, 42 small wordings, 19 for Foundry. **Waiting on Lucas's answers:** https://claude.ai/artifact/H84JfpQRjJa8ufQnrqqTyP (`page/`, built by `page-data.mjs`; his answers are in its database, collection `answers`: `choice` counts from 0, on a correction 0 is approve and 1 is refuse).

**To apply them:** the exact old and new texts are in `options-1.json` and `options-2.json`. `extras.json` holds the marks "Read this one", and `clash`: two pairs that change the same sentence and need writing by hand. `check-options.mjs N` checks a file's quotes; `try-all.mjs FOLDER` applies everything to a scratch copy and builds it. A card edit names the Foundry copy that takes the same words. Then one new agent reviews the result against his answers.
