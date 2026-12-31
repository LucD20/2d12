---
name: diagnose
description: Diagnose a hard bug in 2d12 in six gated phases - a red-capable feedback loop first, then reproduce, rank hypotheses, instrument with tagged logs, fix the root cause behind a regression test, and clean up. Use when Lucas types /diagnose <bug>.
argument-hint: <bug>
disable-model-invocation: true
---

# /diagnose <bug>

Find the root cause of `$ARGUMENTS` and fix it. If no bug was given, ask for it and stop. Run from the repository root.

Each phase has a gate: don't start the next one until the gate is met. Don't guess a fix before Phase 3.

**Where the evidence is:** the playtest's record (`book/playtests/playtest-NN.md`, its screenshots in `book/playtests/playtest-NN/`), the Encounter Log Lucas pastes (`module/enclog.mjs` writes it), the open bug lists in `foundry/foundry-backlog.md` (the `## PLAYTEST NN` sections), and the changelog `foundry/twod12/docs/reference.md` and `archive/backlogs/changelog-to-v0.0.999.md` (search both for the feature: a bug often has an earlier version that touched it). Read these before Phase 1.

## Phase 1: a feedback loop that can go red

Build one command that passes or fails on this exact bug, every time, in seconds. **No red-capable command, no Phase 2.**

Claude cannot run Foundry, so where the loop lives depends on the bug:

- **The pure rules** (`module/calc.mjs`, `roundrules.mjs`, `config.mjs`, `cardmodel.mjs`, and any module the tests already import with stand-ins for Foundry, such as `combat.mjs` in t342): the loop is a test in `foundry/twod12/tools/tests/`. A test is a script that prints; the runner compares its output with `tools/tests/expected/tNN.txt` (FAIL if it throws, CHANGED if the output differs).
- **The ruler:** the checks in `book/ruler/check/` (`node book/ruler/check/check.mjs` and the others `.claude/rules/ruler.md` lists).
- **Foundry itself** (hooks, sheets, the HUD, chat cards, the canvas): the loop is Lucas's. The red is a Do / Expect entry in `foundry/to-test.md` (the Do names the PC or NPC to test with) plus a console line that prints the state at the moment it goes wrong. Precedent: v0.0.582 caught the late regain at the next turn change and wrote the hook's prior state to the console (`foundry/twod12/module/combat.mjs`, the `console.warn` in the missed-regain safety net); Lucas's report showed "found" was always the new creature, and v0.0.584 fixed the cause.

```bash
cd foundry/twod12 && node tools/tests/run.mjs            # all tests
cd foundry/twod12 && node tools/tests/run.mjs t342       # one test
cd foundry/twod12 && node tools/tests/t342.mjs           # its raw output
node book/ruler/check/check.mjs                           # the ruler's core
```

**A Foundry-side bug runs across sessions:** Phases 1 and 4 ship as a version with the console line and the checklist entry; Lucas plays; his report and the console output come back; only then are the hypotheses ranked or killed. Say so in the report, and don't pretend a fix is confirmed before his test.

If a loop can't be built at all, stop and ask Lucas for what is missing (a log, a screenshot, the world's state).

## Phase 2: reproduce and shrink

Confirm the loop shows the symptom Lucas described, not a nearby one. Then cut the scenario down (one PC, one NPC, one Action, one round) until every piece left is needed for the red. Gate: the smallest red you can get.

## Phase 3: hypotheses

Write 3 to 5 hypotheses, ranked by likelihood. Each one is falsifiable: it says what you would see if it is true and what would kill it. Gate: the list is written down (in the message, or in the backlog item for a Foundry bug) before any instrument or fix.

## Phase 4: instrument

Test the top hypothesis first. Change one variable at a time. Every debug line carries one tag with a random 4-hex id, chosen once for this bug:

```js
console.log("[DEBUG-a4f2] prior.combatantId", prior?.combatantId);
```

`console.log` only. Print the named fields, never a whole actor, item or combat document (it floods the console and hides the signal). Kill or confirm each hypothesis with its evidence line, then move to the next. Gate: one hypothesis confirmed by its evidence.

## Phase 5: the regression test, then the fix

First the test, at the seam where the bug really lives (the pure function, or the module with its stand-ins), so it is red without the fix. Test numbers have gaps: check the next free one before creating it. Copy the head of a recent test (t342: the `ROOTURL` import, the `globalThis` stand-ins, then `---` sections that print plain values). Then fix the root cause, not the symptom, and see the test go green and the original loop pass. If no seam can hold the test, say so as a finding; the to-test.md entry is then the only guard.

```bash
ls foundry/twod12/tools/tests/ | grep -E '^t[0-9]+\.mjs$' | sort -V | tail -3
cd foundry/twod12 && node tools/tests/run.mjs --update tNNN   # only for the new test, or a change meant
```

The house rules bind the fix:
- A rule of the round goes into `roundrules.mjs` first, never a second copy in the ruler. A rule change goes into the book first (`book/rules-src/`) and is logged in `book/rules-backlog.md`.
- No code that looks for a card's name (t164): use the card's settings.
- Chat output uses `sysCard` / `sysLine` from `module/sysmsg.mjs`; a prompt uses the pick window or the pick bar, never `DialogV2`.
- Shipped as a version: bump `version` in `foundry/twod12/system.json`, the changelog entry in `docs/reference.md` (one paragraph, at most 800 characters), the checks placed as the head of `foundry/to-test.md` says (code first, else a run or Watch; a failed test rewritten with Rev + 1), then `node tools/build-checklist.mjs` (t268, t637). Tick the backlog item in the same commit: `- [x] **(v0.0.NNN: what was built)**`.

## Phase 6: cleanup

The original loop is green, the regression test passes, and no debug line is left. Grep the tag out before the version ships:

```bash
grep -rn "DEBUG-" foundry/twod12/module foundry/twod12/tools book/ruler   # must print nothing
cd foundry/twod12 && node tools/tests/run.mjs && npx eslint@8 --no-eslintrc -c tools/eslint.json --ext .mjs module
```

A console line meant to stay for Lucas's test (like v0.0.582's) is not a debug line: it has the `twod12 |` prefix, says what it caught in words, and is named in the changelog.

## Report

The final message to Lucas holds:
- the bug, and the hypothesis confirmed (and those killed), each with its evidence line;
- the root cause in one sentence, and the fix;
- the regression test's number (and the tests updated), the summary line of the run;
- the version, and the to-test.md entries added (or, for a Foundry bug still open, what to play and which console line to paste back);
- **Assumptions I made**, so Lucas can revert any.
