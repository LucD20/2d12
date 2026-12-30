# 2d12 (Lucas's homebrew TTRPG + its FoundryVTT V14 system)

Read first, in this order: **HANDOFF.md** (state), **MASTER-PLAN.md** (the order of all open work: list its headings, then read the part for the pack; read it whole only when choosing a pack or ending one), then the pack you were asked to run.

## Always

- **Price and judge against the whole game, never today's content (Lucas, 2026-12-02, raised to the top 2026-12-05 because it "keeps happening"):** a card, a class or a rule is judged against the Standard and every creature, class, party and situation the game will have. Never argue from today's four classes, today's creatures, one creature's numbers (its Vigor / Resolve split), the last playtest, an old example or a deprecated card (the Bandit Thug and everything in `foundry/deprecated/` don't exist). They are a margin, never the measure. Before writing a finding, ask: "would this still hold with every creature and class the game will have?"; if not, drop it.
- **The system's purpose (Lucas, 2026-11-15):** fun, engaging, tactical, and **with the least ambiguity possible** (ambiguity is what caused the most problems in the games he has played). When a card needs a word the rules don't define, the rule gets written, not left to the table.
- **Effects gate (mandatory, `v0.0.608+`):** before adding or changing any Effect, Condition, Passive, Aura, Zone or item rule, read `foundry/twod12/docs/EFFECTS-PROTOCOL.md` and follow its four steps:
  1. Audit what already exists first.
  2. If it composes cleanly, build it in data only (`rules[]`: `ruleType` + `when`). Never add one-off flags, parallel schema fields, legacy `settings` / `hooks` / `modifiers`, or card-name checks in `module/`.
  3. If it cannot be done cleanly, stop and go step by step with Lucas: say what the mechanic needs, propose the smallest reusable extension, wait for his approval, then build every layer in the protocol's order. **An `effects-reviewer` agent (`.claude/agents/`) reviews the proposal before Lucas sees it and the diff before the commit;** a new option gets its row in `foundry/effects-options.md` (t769).
  4. Merging branches: the protocol's Step 4 (never bring back the deleted legacy files or the retired keys).

## How to work (Lucas's rules)

- **One pack per session** (see MASTER-PLAN.md). Run it start to finish. **Don't stop to ask minor questions:** choose, and list them under "Assumptions I made" in the final report so Lucas can revert any. Ask only when something is truly blocked or a rule is ambiguous (one batch, at the end).
- **AI-writing check (Lucas, 2026-12-16):** reread all you write (mockups too) against `book/research/ai-writing-signs.md`; cut what it flags.
- "analyze", "brainstorm", "not applying yet", "don't write yet" = discuss only; note decisions in the backlogs; no edits until told to apply.
- Lucas decides the rules. Rules go into the book first (`book/rules-src/`), then Foundry. Log every rule change in `book/rules-backlog.md`.
- **Tick what you built, in the same commit (Lucas, 2026-11-25, after work from other sessions went unrecorded):** every version or book change that does something an open item lists (`foundry/foundry-backlog.md` "- [ ]", `book/rules-backlog.md` "- [ ]", a `book/core-rework.md` row's Status) ticks or updates that item in the same commit, with the version ("- [x] **(v0.0.NNN: what was built)**"; a row's Status "Built (v0.0.NNN)"). A HANDOFF entry or a changelog line is not enough: the open lists are what the next session reads. **Before reporting an item as open, check the code or the book for it.** This applies to every AI working in this repository, whatever the tool.
- Corrections apply going forward, not retroactively, unless asked.
- Lucas writes **b/b** for "Boons and Banes" and **r/w** for "Resist and Weak" (chat and notes only; the book writes the words).
- Ability and item text: concise and direct. **Lucas doesn't write Flavor: write the Flavor line of every new Action, Talent or Feature.**
- **Mockups are made by Opus 5.6 at high effort (Lucas, 2026-12-26; Fable before):** every mockup is delegated to an agent on that model; Claude reviews it before showing it. Mockups first; nothing is applied until Lucas approves.
- **Two looks, one layout (Lucas, 2026-12-22):** a layout change serves Modern and Classic at once; `look-classic.css` only paints; run `foundry/gallery/looks/shoot.mjs` and look at both before a release (STYLE-MAP.md section 7).
- You cannot run Foundry. Say plainly what could not be tried and give a diagnostic when possible (a browser smoke test never replaces his test).
- **Old worlds don't matter (Lucas, 2026-11-28):** no migrations; rename freely; say when a version breaks an old world (report, changelog).
- **End of a pack:** update the README, the backlogs, HANDOFF.md and MASTER-PLAN.md. Those two hold the current state only: replace the lines that stopped being true, never stack a dated entry on top (history is the changelog, the backlogs and `archive/old-notes/`). Commit after each pack (clear message). Don't commit zips.

## Commands

- Book: `cd book && python3 build_rules.py` (goal: `unresolved refs: 0`; it also runs checks: names, pronouns, headings). Needs Python `markdown`. Edit only `book/rules-src/*.md`, never the built HTML.
- Tests: `cd foundry/twod12 && node tools/tests/run.mjs --strict` (Node 18+; 725 tests, all must pass; `--update tNN` only for a change I meant). Test numbers have gaps: check before creating one.
- Path alarm: `node tools/check-paths.mjs` (t754 runs it, and GitHub on every push): it finds a moved or misspelled path that would otherwise break without an error, in the manifest, the code, the rule files, imports and links. Red means a wrong path: fix the path.
- Lint: `npx eslint@8 --no-eslintrc -c tools/eslint.json --ext .mjs module`.
- Compendiums (first thing in a fresh clone): in `foundry/`, `npm install @foundryvtt/foundryvtt-cli`, then `node twod12/tools/build-packs.mjs`. **Never commit or ship node_modules or package files.**
- **A Foundry version:** bump `version` in `system.json`; add the changelog entry at the top of the Changelog in `docs/reference.md` (one paragraph, at most 800 characters, Lucas 2026-12-09: find the line `## Changelog` with `grep -n`, never read the file from its top); run the tests; place its checks as the head of `foundry/to-test.md` says (**what code can answer: a headless test and `foundry/tested-by-code.md`, never Lucas's list**; else a run, at most 3 of 12 tests; else Watch), then `node tools/build-checklist.mjs` (t268, t637). The final report names the tests in his runs; when Lucas pastes a report, delete the passed tests from the list.
- **Version numbers (Lucas, 2026-12-25):** 0.0.999 is followed by 0.1.0, then 0.1.1 and so on; 0.1.999 by 0.2.0.
- **Releases:** a push to main or a `pack-*` branch whose `system.json` version has no release yet publishes it, and that is how Lucas's Foundry updates. So every Foundry version needs its bump. **Every branch is a `pack-*` branch unless the session is research only** (Lucas, 2026-12-09: "From now on, unless it is a research session, all branches should be pack-"), even when the tool suggests another name. After pushing a version, check its run started (`gh api "repos/LucD20/2d12/actions/runs?branch=BRANCH"`); if not (a push that changed nothing in `foundry/twod12/`), start it: `gh api -X POST repos/LucD20/2d12/actions/workflows/release.yml/dispatches -f ref=BRANCH`.

## Where each area's rules are

Read the file for the area before you work there. In Claude Code these load by themselves when a matching file is read; any other AI reads them by hand. They hold Lucas's decisions word for word.

| Working on | Read first |
|---|---|
| Effects, Conditions, item rules | `.claude/rules/effects.md`, then `foundry/twod12/docs/EFFECTS-PROTOCOL.md` |
| Foundry code (chat, windows, cards, tooltips, releases) | `.claude/rules/foundry.md` |
| The look, CSS, templates, mockups | `.claude/rules/foundry-style.md`, then `foundry/twod12/styles/STYLE-MAP.md` |
| The rulebook's chapters | `.claude/rules/book.md`, then `book/rules-src/README.md` |
| Cards, classes, weapons | `.claude/rules/cards.md`, then `book/class-charter.md` |
| Magic | `.claude/rules/magic.md`, then `book/magic-design.md` |
| Talents | `.claude/rules/talents.md`, then `book/talents-design.md` |
| NPCs, ranks, encounters | `.claude/rules/bestiary.md`, then `book/bestiary-design.md` |
| Research outside the project | `.claude/rules/research.md`, then `book/research/README.md` |
| The ruler and the SIM | `.claude/rules/ruler.md`, then `book/ruler/README.md` |

Backlogs: `book/rules-backlog.md` (rules log), `foundry/foundry-backlog.md` (what Foundry must follow; its known gaps and unverified items). `archive/` = applied change logs, old notes (`old-notes/`), old drafts (`book-drafts/`), finished Foundry plans and audits (`foundry-plans/`, `audits/`), the retired card builders (`card-builder/`) and old mockups (`mockups/`). `book/ideas/` = ideas for much later (base building, the expedition loop). `book/cards/set-aside/` = the cards the book doesn't show (Techniques, Talents, Opportunity Attack). Which file is current, by topic: the table in HANDOFF.md.

## Read little

- Never read a backlog, the changelog or a design record whole. List its headings (`grep -n '^## ' FILE | cut -c1-150`), then read only the section you need (`sed -n 'A,Bp' FILE`).
- Search a named folder (`foundry/twod12/module`, `book/rules-src`), never the repository's root: in a cloud session a root search also reads `archive/` and the mockups.
- Which file does it: `grep -n -i 'WORD' foundry/module-map.md` (each file of `module/`) or `foundry/mockups/README.md` (what each mockup decided). A new file or mockup gets its line there.
- When a search can hit a long line, cut it: `grep -n 'WORD' FILE | cut -c1-300`.
- A new line in any document stays under 600 characters: one item, one short paragraph (a changelog entry: one paragraph, at most 800). The doc-budget test checks CLAUDE.md, HANDOFF.md, the rule files and new changelog entries.
- The built books (`book/*.html`) are never read (blocked in `.claude/settings.json`); search `book/rules-src/` or pass `--include='*.md'`.
- Finished backlog sections, the changelog to v0.0.999 and old notes are in `archive/` (`archive/backlogs/`, `archive/old-notes/`): grep there when a backlog doesn't have it.
- A long read whose text you will not need again (a playtest log, a whole record, a wide search) goes to a subagent that returns a short summary.

## Compact instructions

When compacting, keep: the pack being run and its open steps; every decision Lucas made in this session, in his words; the list of assumptions; the versions, tests and files added or changed; what is still untested in Foundry.
