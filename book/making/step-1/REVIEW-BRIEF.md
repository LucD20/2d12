# The source check (for the reviewers)

Read `CLAUDE.md` and `BRIEF.md` first. Seven gatherers each wrote a report here. They can be wrong: a rule called current may have been replaced, a contradiction may be a misreading, a quote may be cut so that it says something else. Your job is to open the sources and decide. Don't trust a report because two of them agree: they may share the same misreading.

1. **Every contradiction:** open both sides, and grep `book/rules-backlog.md`, the later records and the live cards for a decision that settles it. Verdict: `real, for Lucas` / `settled` (name the decision, with path:line and date) / `not a contradiction` (say why) / `restated` (the true version).
2. **Current rules:** check at least 15 in each report, choosing those a guide would lean on most and those most likely to be stale (old dates, numbers, anything touched on or after 2026-12-28). List only the wrong or imprecise ones, with the fix.
3. **"Replaced" rows:** check that the replacement is real, for the ones that matter.
4. **Questions for Lucas:** for each contradiction that stays, write one plain question he can answer without opening a file, 2 or 3 options, your recommendation and its reason. Say what depends on it. Judge against the whole game, never today's roster.

Write only your own file, named in your task: at most 25 KB, lines under 600 characters, plain words. Edit no other file, don't commit, don't push, don't start agents. Final message: the count of each verdict, the reports' worst errors, and the questions that matter most.
