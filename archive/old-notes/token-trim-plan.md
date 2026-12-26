# Plan: fewer tokens per session in this repository

Written 2026-12-09 for Lucas to approve. **Applied 2026-12-09** with his answers to section 6 (1, 2, 4, 6, 7: the recommended option; 3: yes, 800 characters; 5: `foundry/reference.md` deleted). Applied: 2.7 (the core CLAUDE.md, 9,056 bytes), 3.4 (HANDOFF.md), the ten `.claude/rules/*.md`, 4.4 (`archive/backlogs/`), 4.5 (`.claude/settings.json`, `.ignore`), 4.7 (t480, CLAUDE.md's limit set to 9,500 bytes; 11,000 since 2026-12-22), MASTER-PLAN's finished items archived. Not applied: 4.6 (splitting the changelog). Still to check by Lucas: that the rule files load by path (section 5).
Sources and quotes for every "the docs say" below are in that note.

A "token" is the unit Claude reads and is billed in: about 4 characters of English. A "request" is one
call to the model. One message from Lucas usually causes many requests, because every tool call (a file
read, a search, a test run) is followed by a new request that carries the whole conversation again.

## 0. The short version

- **Today every session starts with about 26,000 tokens that ride in every request:** CLAUDE.md (6,600),
  HANDOFF.md (16,100), MASTER-PLAN.md (3,300).
- **After this plan: about 6,500 to 9,400**, depending on what the session works on. That is 16,600 to
  19,500 fewer tokens in every request (64% to 75% less).
- **The biggest single step is HANDOFF.md** (16,100 to about 1,050 tokens). It is also the safest: the
  file is first copied word for word into the archive.
- **CLAUDE.md goes from 26,419 bytes to a core of about 8,500 bytes.** Every other rule moves, word for
  word, into ten small files that Claude Code loads by itself when a matching file is read. No rule is
  dropped; section 2.3 lists every line and where it goes.
- **The trim is not the largest lever.** By Claude's arithmetic (section 5.3) the fixed files are about
  9% of a typical pack's cost. Careless reads cost as much: one search today can pull 6,000 to 30,000
  tokens into the conversation (section 4.1), and they then ride in every later request. Sections 4.2 to
  4.6 deal with those.
- **Three things only Lucas can decide** change the cost more than any file: which model a pack runs on,
  the effort level, and starting a new session instead of resuming an old one after a break (section 4.8).

**Top risks:**

1. A rule that moved out of the core does not load when it is needed (section 2.2 says when that can
   happen and what guards against it).
2. After a compaction (when Claude Code shortens a long conversation), the lazy files are forgotten until
   a matching file is read again.
3. The changelog split touches the release path (two tests, the release check, the release workflow).
   It is last in the order, and optional.

**What Lucas decides:** the seven questions in section 6.

## 1. Baseline (measured 2026-12-09)

Tokens are bytes ÷ 4. The real count is probably a little higher (paths, code names and numbers take more
tokens than plain words); `/context` in a session shows the real figure.

### 1.1 Loaded or read in every session

| File | Bytes | Lines | Longest line | About tokens | When |
|---|---|---|---|---|---|
| `CLAUDE.md` | 26,419 | 65 | 2,540 | 6,600 | Loaded by Claude Code at the start; sent in every request; loaded again by every custom subagent |
| `HANDOFF.md` | 64,273 | 89 | 25,676 | 16,100 | Read first by rule; then rides in every request |
| `MASTER-PLAN.md` | 13,295 | 46 | 2,709 | 3,300 | Read second by rule; then rides in every request |
| **Total** | **103,987** | | | **26,000** | |

### 1.2 Read when the work needs them

| File | Bytes | Longest line | About tokens | Note |
|---|---|---|---|---|
| `foundry/twod12/docs/reference.md` (manual + changelog) | 892,772 | 6,497 | 223,200 | Lines 1 to 181 are the manual (39 KB); the changelog starts at line 182: 669 entries, median 1,072 characters, 102 over 2,000 |
| `foundry/reference.md` | 892,772 | 6,497 | 223,200 | An identical copy (t183 checks it) |
| `book/rules-backlog.md` | 646,887 | 9,380 | 161,700 | 420 ticked items (472 KB), 86 open (93.5 KB); 81 lines over 2,000 characters hold 247 KB |
| `foundry/foundry-backlog.md` | 489,584 | 7,594 | 122,400 | 827 ticked items (346 KB), 49 open (18.5 KB); 135 of its 161 sections have no open item (386 KB) |
| `book/magic-design.md` | 157,492 | 2,970 | 39,400 | |
| `book/bestiary-design.md` | 151,812 | 1,244 | 38,000 | |
| `book/talents-design.md` | 46,088 | 1,625 | 11,500 | |
| `book/rules-src/README.md` | 21,996 | 1,597 | 5,500 | |
| `foundry/twod12/styles/STYLE-MAP.md` | 18,386 | 651 | 4,600 | |
| `foundry/twod12/docs/EFFECTS-PROTOCOL.md` | 17,491 | 917 | 4,400 | |
| `foundry/to-test.md` | 11,586 | 570 | 2,900 | |
| The nine built books (`book/*.html`) | 8,830,054 | 318,705 | 2,200,000 | Never meant to be read; a search that includes them is a trap (section 4.1) |

## 2. The new CLAUDE.md

### 2.1 What the docs say, and the choice

- The root CLAUDE.md is sent whole with every request. The docs' target is under 200 lines; ours is 65
  lines but very heavy ones.
- `@path` imports do **not** help: an imported file is loaded at the start together with CLAUDE.md.
- Two ways are documented to load instructions only when needed:
  1. **A CLAUDE.md inside a subdirectory.** It loads when Claude reads, writes or edits a file in that
     subdirectory.
  2. **A file in `.claude/rules/` with a `paths:` list at its top.** It loads when Claude reads, writes or
     edits a file that matches one of the patterns.
- A third way, a **Skill**, loads when Claude judges that its description fits the task. That is less
  certain than a file match, so it is not used here for rules. (The three house skills stay as they are.)

**The choice: way 2, path-scoped rules.** Reason: the design records sit side by side in `book/`
(`magic-design.md`, `talents-design.md`, `bestiary-design.md`). One `book/CLAUDE.md` would load all the
book's rules at once. A rule file can name `book/magic-*.md` and nothing else. All the rule files are in
one folder, each is plain Markdown, and each says at its top which files wake it.

### 2.2 When a moved rule could fail to load, and the guards

| Case | What happens | Guard |
|---|---|---|
| Claude only searches (the Grep tool, or a piped command) and never opens a matching file | The docs list reading, writing, editing, and a plain `cat` / `head` / `sed -n` / `grep` on one file as triggers; a search tool or a pipe is not listed | The core has a table "Where each area's rules are: read the file for the area before you work there" (section 2.6). It does not depend on the automatic loading |
| A discussion with no file read ("what do you think of this card?") | Nothing matches | Same table; and the rules themselves say to read the record first, which is a match |
| A long session is compacted | The docs: path-scoped rules "load again on demand", at the next matching read. Until then they are gone | What must never be forgotten stays in the core, which is re-read from disk after every compaction. The core gets a "Compact instructions" section |
| Another AI (Gemini) works here | It does not load `.claude/rules/` by itself | Same table: "any other AI reads them by hand". `GEMINI.md` gets one line saying so |
| A rule file grows past 40,000 characters | Claude gets only its start | The largest is about 5,100; the doc-budget test (section 4.7) watches it |
| The feature behaves differently in Lucas's setup (desktop app, cloud sessions, subagents) | Not known until tried | Step 2 of the order (section 5.4) tries it with one rule file before anything else moves |

### 2.3 The ten rule files

Each is the current text moved **word for word**, with Lucas's dated quotes, under a short header that
lists its `paths:`. Sizes include that header.

| File in `.claude/rules/` | Wakes when Claude opens | Holds (CLAUDE.md lines, see 2.4) | Bytes | Tokens |
|---|---|---|---|---|
| `effects.md` | `foundry/twod12/module/fx*.mjs`, `rulequery.mjs`, `passives.mjs`, `tools/content.mjs`, `packs/_source/**`, `docs/EFFECTS-PROTOCOL.md` | 9 to 14 | 2,970 | 740 |
| `foundry.md` | `foundry/twod12/**`, `foundry/*.md`, `foundry/deprecated/**`, `.github/workflows/**`, `book/cards.py`, `book/cards/structure.json` | 18, 20, 23, 29, 36, 37, 39, 44, 63, 64, 65 | 5,080 | 1,270 |
| `foundry-style.md` | `foundry/twod12/styles/**`, `foundry/twod12/templates/**`, `foundry/mockups/**`, `foundry/twod12/tools/build-theme.mjs`, `docs/ui-redesign/**` | 38, 45, 62 | 3,640 | 910 |
| `book.md` | `book/rules-src/**`, `book/build_rules.py`, `book/diagrams/**` | 17, 56, 57, 59 | 1,380 | 340 |
| `cards.md` | `book/cards/**`, `book/class-charter.md`, the class and Gear chapters of `book/rules-src/`, `foundry/automation-ratings.md` | 40, 42, 43, 58 | 4,240 | 1,060 |
| `magic.md` | `book/magic-*.md`, `book/decided.md`, `book/cards/magic-*`, `book/cards/sorcerer-*`, `book/cards/stage0/sorcerer.json`, `book/cards/stage0/spells.json`, `book/rules-src/10-magic.md`, `book/rules-src/17-sorcerer.md`, `book/tools/guard.sh` | 48 | 2,790 | 700 |
| `talents.md` | `book/talents-design.md`, `book/cards/talents-*`, `book/research/talents.md`, `book/research/skill-talents.md`, `book/rules-src/set-aside/**` | 49 | 920 | 230 |
| `bestiary.md` | `book/bestiary-design.md`, `book/rules-src/14-bestiary.md`, `book/research/monster-building.md`, `enemies-at-the-table.md`, `encounter-difficulty.md` | 50 | 880 | 220 |
| `research.md` | `book/research/**` | 41 | 1,180 | 300 |
| `ruler.md` | `book/ruler/**`, `book/sim-brief.md`, `foundry/twod12/module/calc.mjs`, `roundrules.mjs` | 19, 21 | 1,320 | 330 |
| **Total** | | | **24,400** | **6,100** |

The core (8,500 bytes) plus the ten files (24,400) is more text than today (26,419). That is on purpose:
a few rules are in both places (a short form in the core, Lucas's full wording in the rule file). What
drops is what each session pays.

### 2.4 Where every line of the current CLAUDE.md goes

"Line" is the line number in today's file. **Kept** = stays in the core with the same words.
**Kept, short** = the core keeps the rule in fewer words and the full text moves too. **Moved** = the
full text goes to the rule file, word for word.

| Line | What it is | Characters | Goes to |
|---|---|---|---|
| 1 | Title | 59 | Kept |
| 3 | "Read first, in this order: HANDOFF, MASTER-PLAN, the pack" | 136 | Kept, word for word |
| 5 | **Price and judge against the whole game** (Lucas, 2026-12-02, raised 2026-12-05) | 666 | Kept, word for word, first rule of the core |
| 7 | The system's purpose (Lucas, 2026-11-15) | 280 | Kept, word for word |
| 9, 10 | TOP PRIORITY: the Effects gate, "read EFFECTS-PROTOCOL.md before..." | 211 | Kept, short (the gate and its four steps) + moved to `effects.md` |
| 11 | Effects 1: audit first; the 8 item hosts, the 10 rule kinds, the files | 670 | Kept, short ("audit what already exists first") + moved to `effects.md`. The lists are also in EFFECTS-PROTOCOL.md (checked: every name is there) |
| 12 | Effects 2: compose cleanly; never add flags, parallel fields, legacy keys, card-name checks | 421 | Kept (the "never" list in full) + moved to `effects.md` |
| 13 | Effects 3: if it cannot be done cleanly, STOP, step by step with Lucas; the order of layers | 831 | Kept, short (STOP, propose the smallest extension, wait, every layer in the protocol's order) + moved to `effects.md`. The order of preference and of layers is also in EFFECTS-PROTOCOL.md Steps 2 and 3 |
| 14 | Effects 4: merging; the 7 deleted files and the retired keys | 581 | Kept, short ("the protocol's Step 4; never bring back the deleted files or retired keys") + moved to `effects.md`. The names are also in EFFECTS-PROTOCOL.md Step 4 |
| 17 | `book/rules-src` is the only thing to edit; 8 HTML documents; conventions, numbers, diagrams | 398 | Moved to `book.md`. The core's Commands keep "edit only `book/rules-src/*.md`, never the built HTML" |
| 18 | `foundry/twod12/` layout; "332 tests"; build the packs first | 172 | Moved to `foundry.md`. The core's Commands keep "first thing in a fresh clone". **"332 tests" is out of date: 465 today** |
| 19 | The deterministic Ruler and Playtest Log Analyzer | 389 | Moved to `ruler.md` |
| 20 | `release-check.mjs` | 376 | Moved to `foundry.md` |
| 21 | The SIM; "a rule of the round goes into `roundrules.mjs` first" | 677 | Moved to `ruler.md` |
| 22 | Backlogs, `archive/`, `book/ideas/`, `book/cards/set-aside/` | 444 | Kept, word for word, with line 63 joined and a pointer to HANDOFF's table |
| 23 | `foundry/deprecated/`; automation ratings; tooltips inventory | 536 | Moved to `foundry.md`. "Deprecated content doesn't exist" is already in line 5, kept |
| 26 | Command: build the book | 146 | Kept |
| 27 | Command: tests, lint | 262 | Kept (the count corrected to 465) |
| 28 | Command: compendiums; never commit node_modules | 169 | Kept |
| 29 | A Foundry version: bump, changelog, copy, tests, `to-test.md`, checklist | 608 | Kept, short + moved to `foundry.md`. The details that leave the core (Rev + 1, delete a replaced test, the group) are in the head of `foundry/to-test.md`, which the core names |
| 32 | One pack per session; don't stop for minor questions; "Assumptions I made" | 294 | Kept, word for word |
| 33 | "analyze", "brainstorm"... = discuss only | 142 | Kept, word for word |
| 34 | Lucas decides; book first; log every change; **tick what you built** (Lucas, 2026-11-25); applies to every AI | 865 | Kept (as two bullets, the paths written in full; the tick rule word for word; "update README, backlogs and HANDOFF at the end of every pack" joins the "End of a pack" bullet) |
| 35 | Corrections apply going forward | 67 | Kept |
| 36 | Chat messages use `sysCard` / `sysLine` (Lucas, 2026-11-03) | 365 | Moved to `foundry.md` |
| 37 | No Foundry default windows (Lucas, 2026-11-05) | 407 | Moved to `foundry.md` |
| 38 | The design's direction; STYLE-3; fonts, colors, the two looks; mockups first | 1,944 | Moved to `foundry-style.md`, word for word. The core keeps only "Mockups first; nothing is applied until Lucas approves" |
| 39 | One card everywhere (pack CARD-ONE); the gallery | 744 | Moved to `foundry.md` |
| 40 | Cards are written Lucas's way; rebuild the charter with the next class; Bronze / Silver / Gold | 868 | Moved to `cards.md` |
| 41 | Research: read `book/research/` first; other games' rulebooks; the private repository | 931 | Moved to `research.md`. The core's table sends research there |
| 42 | Designing cards; the analysis format; price against the whole game (his second quote); Versions; list every candidate | 2,132 | Moved to `cards.md`, word for word |
| 43 | The class redesigns' working rules; read `class-charter.md` | 598 | Moved to `cards.md` |
| 44 | Tooltips (Lucas, 2026-11-18); t264 | 411 | Moved to `foundry.md` |
| 45 | Mockups are made by Fable at medium effort (Lucas, 2026-11-19) | 322 | Kept, short + moved to `foundry-style.md` (the brief's content: the request, the files, STYLE-3) |
| 46 | Concise text; write the Flavor line | 138 | Kept, word for word |
| 47 | You cannot run Foundry | 218 | Kept, word for word |
| 48 | Magic: read `magic-design.md`; where it stands; guarded files; his standing requirements; Talents are the meat | 2,540 | Moved to `magic.md`, word for word |
| 49 | Talents: read `talents-design.md`; T15, T17 | 669 | Moved to `talents.md` |
| 50 | The Bestiary: numbers from the ground up; placeholders | 625 | Moved to `bestiary.md` |
| 51 | HANDOFF and MASTER-PLAN hold the current state only | 297 | Kept (in the "End of a pack" bullet) |
| 52 | Commit after each pack; don't commit zips | 60 | Kept |
| 55 | b/b and r/w | 128 | Kept (it is about reading Lucas's messages, so every session needs it) |
| 56 | Names in examples; pronouns; "you" is Y; Bane and Boon; damage writes its pool; `[Strike] Action` | 380 | Moved to `book.md` |
| 57 | Trait groups; weapon properties; text colors | 176 | Moved to `book.md` |
| 58 | Weapons: only the bows and the swords are designed; the rest are placeholders | 390 | Moved to `cards.md`. **Looks out of date:** the Knives, Armor and Shields passes are applied (MASTER-PLAN 4.3) |
| 59 | Dist for areas: Emanation 1-2-1, Burst on a corner, Light | 168 | Moved to `book.md` |
| 62 | Modular Direction 3 UI architecture; STYLE-MAP.md; no hex literals; t337 | 1,122 | Moved to `foundry-style.md` |
| 63 | Known gaps: `foundry/foundry-backlog.md` | 64 | Kept (inside the Backlogs line) |
| 64 | Old worlds don't matter (Lucas, 2026-11-28) | 415 | Kept, short + moved to `foundry.md` with his quote |
| 65 | Foundry updates from a manifest; `pack-` branches; the repository must be public | 716 | Kept, short ("Releases") + moved to `foundry.md` |

Headings (lines 9, 16, 25, 31, 54, 61) and blank lines are not listed. Every other line is in the table.

### 2.5 Where the meaning could shift

1. **The Effects gate (lines 9 to 14).** It is marked TOP PRIORITY. The core keeps the gate and all four
   steps, but the long lists (the 10 rule kinds, the 7 deleted files, the order of layers) leave the
   always-loaded text. They stay in `effects.md` and in EFFECTS-PROTOCOL.md, which the gate orders Claude
   to read. If Lucas wants zero change here, keep lines 9 to 14 whole in the core: it costs 740 tokens.
2. **A rule in two places can drift apart** (lines 29, 45, 64, 65 and the Effects gate). The rule file
   holds the full wording; when one changes, change both. The doc-budget test can check that the core's
   short form still names its rule file.
3. **Line 59 (the area shapes)** also matters to Foundry's area code, not only to the book. Either add
   the area modules to `book.md`'s paths or keep the line in the core (168 characters).
4. **Line 38 (the look)** is the densest paragraph: it must move whole, never be summarized.
5. **"Read first" (line 3) is unchanged.** Section 3.5 asks whether MASTER-PLAN.md must still be read
   in full every time.
6. **Facts found out of date while mapping** (to correct when the text moves, each with Lucas's OK):
   "332 tests" (465 today; lines 18 and 27); line 58's list of designed weapons.
7. **No wording is "improved" in the move.** A later pass may shorten a rule file, with Lucas reading
   the difference. That is a separate job.

### 2.6 Lucas's quotes

- Each moved paragraph keeps its "(Lucas, date: "...")" as written.
- Before anything is cut, today's file is copied whole to `archive/old-notes/CLAUDE-to-2026-12-09.md`
  (the same way HANDOFF and MASTER-PLAN were archived on 2026-11-25). That copy is the record.
- The three memory notes (price against the Standard, loose rules outside combat, the GM's voice in
  guides) are not touched.

### 2.7 The proposed core (draft, 8,466 bytes, 66 lines, about 2,100 tokens)

````markdown
# 2d12 (Lucas's homebrew TTRPG + its FoundryVTT V14 system)

Read first, in this order: **HANDOFF.md** (state), **MASTER-PLAN.md** (the order of all open work), then the pack you were asked to run.

## Always

- **Price and judge against the whole game, never today's content (Lucas, 2026-12-02, raised to the top 2026-12-05 because it "keeps happening"):** a card, a class or a rule is judged against the Standard and every creature, class, party and situation the game will have. Never argue from today's four classes, today's creatures, one creature's numbers (its Vigor / Resolve split), the last playtest, an old example or a deprecated card (the Bandit Thug and everything in `foundry/deprecated/` don't exist). They are a margin, never the measure. Before writing a finding, ask: "would this still hold with every creature and class the game will have?"; if not, drop it.
- **The system's purpose (Lucas, 2026-11-15):** fun, engaging, tactical, and **with the least ambiguity possible** (ambiguity is what caused the most problems in the games he has played). When a card needs a word the rules don't define, the rule gets written, not left to the table.
- **Effects gate (mandatory, `v0.0.608+`):** before adding or changing ANY Effect, Condition, Passive, Aura, Zone or item rule, read `foundry/twod12/docs/EFFECTS-PROTOCOL.md` and follow its four steps:
  1. Audit what already exists first.
  2. If it composes cleanly, build it in data only (`system.rules[]`, `rulesOn: true`). Never add one-off flags, parallel schema fields, legacy `settings` / `hooks` / `modifiers`, or card-name checks in `module/`.
  3. If it cannot be done cleanly, STOP and go step by step with Lucas: say what the mechanic needs, propose the smallest reusable extension, wait for his approval, then build every layer in the protocol's order.
  4. Merging branches: the protocol's Step 4 (never bring back the deleted legacy files or the retired keys).

## How to work (Lucas's rules)

- **One pack per session** (see MASTER-PLAN.md). Run it start to finish. **Don't stop to ask minor questions:** choose, and list them under "Assumptions I made" in the final report so Lucas can revert any. Ask only when something is truly blocked or a rule is ambiguous (one batch, at the end).
- "analyze", "brainstorm", "not applying yet", "don't write yet" = discuss only; note decisions in the backlogs; no edits until told to apply.
- Lucas decides the rules. Rules go into the book first (`book/rules-src/`), then Foundry. Log every rule change in `book/rules-backlog.md`.
- **Tick what you built, in the same commit (Lucas, 2026-11-25, after work from other sessions went unrecorded):** every version or book change that does something an open item lists (`foundry/foundry-backlog.md` "- [ ]", `book/rules-backlog.md` "- [ ]", a `book/core-rework.md` row's Status) ticks or updates that item in the same commit, with the version ("- [x] **(v0.0.NNN: what was built)**"; a row's Status "Built (v0.0.NNN)"). A HANDOFF entry or a changelog line is not enough: the open lists are what the next session reads. **Before reporting an item as open, check the code or the book for it.** This applies to every AI working in this repository, whatever the tool.
- Corrections apply going forward, not retroactively, unless asked.
- Lucas writes **b/b** for "Boons and Banes" and **r/w** for "Resist and Weak" (chat and notes only; the book writes the words).
- Ability and item text: concise and direct. **Lucas doesn't write Flavor: write the Flavor line of every new Action, Talent or Feature.**
- **Mockups are made by Fable (Lucas, 2026-11-19):** every mockup is delegated to an agent on the Fable model at medium effort; Claude reviews it before showing it. Mockups first; nothing is applied until Lucas approves.
- You cannot run Foundry. Say plainly what could not be tried and give a diagnostic when possible (with the Chrome extension connected you may smoke-test in the browser, but Lucas's own test stays the source of truth).
- **Old worlds don't matter (Lucas, 2026-11-28):** never write migrations or keep old data readable; rename freely. When a version breaks an old world, say so plainly in the report and in its changelog entry.
- **End of a pack:** update the README, the backlogs, HANDOFF.md and MASTER-PLAN.md. Those two hold the current state only: replace the lines that stopped being true, never stack a dated entry on top (history is the changelog, the backlogs and `archive/old-notes/`). Commit after each pack (clear message). Don't commit zips.

## Commands

- Book: `cd book && python3 build_rules.py` (goal: `unresolved refs: 0`; it also runs checks: names, pronouns, headings). Needs Python `markdown`. Edit only `book/rules-src/*.md`, never the built HTML.
- Tests: `cd foundry/twod12 && node tools/tests/run.mjs` (Node 18+; 465 tests, all must pass; `--update tNN` only for a change I meant). Test numbers have gaps: check before creating one.
- Lint: `npx eslint@8 --no-eslintrc -c tools/eslint.json --ext .mjs module`.
- Compendiums (first thing in a fresh clone): in `foundry/`, `npm install @foundryvtt/foundryvtt-cli`, then `node twod12/tools/build-packs.mjs`. **Never commit or ship node_modules or package files.**
- **A Foundry version:** bump `version` in `system.json`; add the changelog entry at the top of the Changelog in `docs/reference.md` and copy the file to `foundry/reference.md`; run the tests; add its tests to `foundry/to-test.md` (Do / Expect; **each Do names the PC or NPC to test it with**; how the list is kept: the head of that file), then `node tools/build-checklist.mjs` (t268 checks it). The final report names the tests added; when Lucas pastes a report, delete the passed tests from the list.
- **Releases:** a push to main or a `pack-*` branch whose `system.json` version has no release yet publishes it, and that is how Lucas's Foundry updates. So every Foundry version needs its bump, and a pack branch starts with `pack-`.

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

Backlogs: `book/rules-backlog.md` (rules log), `foundry/foundry-backlog.md` (what Foundry must follow; its known gaps and unverified items). `archive/` = applied change logs, old notes (`old-notes/`), old drafts (`book-drafts/`), the retired card builders (`card-builder/`) and old mockups (`mockups/`). `book/ideas/` = ideas for much later (base building, the expedition loop). `book/cards/set-aside/` = the cards the book doesn't show (Techniques, Talents, Opportunity Attack). Which file is current, by topic: the table in HANDOFF.md.

## Read little

- Never read a backlog, the changelog or a design record whole. List its headings (`grep -n '^## ' FILE | cut -c1-150`), then read only the section you need (`sed -n 'A,Bp' FILE`).
- When a search can hit a long line, cut it: `grep -n 'WORD' FILE | cut -c1-300`.
- A new line in any document stays under 600 characters: one item, one short paragraph. One changelog entry is one paragraph.
- A long read whose text you will not need again (a playtest log, a whole record, a wide search) goes to a subagent that returns a short summary.

## Compact instructions

When compacting, keep: the pack being run and its open steps; every decision Lucas made in this session, in his words; the list of assumptions; the versions, tests and files added or changed; what is still untested in Foundry.
````

## 3. The new HANDOFF.md

### 3.1 The approach

HANDOFF.md says of itself "the current state only [...] Keep this file short", but it is 64 KB and one
line alone has 25,676 characters (the versions from v0.0.612 to v0.0.724, written one after another).

1. Copy today's file, word for word, to `archive/old-notes/HANDOFF-to-2026-12-09.md`.
2. Write the one-screen file (the draft in 3.4).
3. Move the few facts that live nowhere else to their records (the "Move" rows in 3.2).

**Why the archive copy is needed:** every version named in HANDOFF has its changelog entry (checked: 102
versions in line 10, 24 in line 22, 29 in line 23, none missing). But the wording is different: only
about a tenth of HANDOFF's text is found in the changelog or the backlogs. So the copy keeps the words;
the changelog and the records keep the facts.

### 3.2 Where every paragraph goes

"Archive" = only in the archive copy from now on; the last column says where the live fact is.

| Line | Paragraph | Characters | Goes to | The live fact is in |
|---|---|---|---|---|
| 1, 3 | Title; "read CLAUDE.md first..." | 262 | Kept | |
| 5 | "Rewritten 2026-11-25 as the current state only... Keep this file short" | 387 | Kept, rewritten: a hard size limit, and the new archive file's name | |
| 9 | Foundry v0.0.725: the checklist on v0.0.724, two rules; next: the checklist | 856 | Kept, in two short lines | The changelog entry v0.0.725 |
| 10 | Foundry v0.0.724 back to v0.0.612, one paragraph | 25,676 | Archive | The changelog, one entry a version |
| 11 | The two lines merged in v0.0.612; the Sorcerer on `rules[]`; "t135 and t162 CHANGED" | 1,377 | Archive | The changelog (v0.0.612); `foundry/merge-plan-effects.md`; EFFECTS-PROTOCOL.md. **Out of date:** t135 and t162 pass today (run 2026-12-09); the open item at `foundry/foundry-backlog.md` line 382 can be ticked |
| 12 | Playtest 24 played; its mockups decided; "Nothing is built" | 1,056 | Archive | `book/playtest-24.md`; foundry-backlog "PLAYTEST 24"; `foundry/mockups/pt24/`. **Out of date:** built in v0.0.613 (MASTER-PLAN section 0) |
| 13 to 21 | Decided 2026-12-02 and built in v0.0.613 (Versions, Safe, range bands, the Sorcerer's numbers, 3 AP Versions, Cinder Stride, pricing, what was written in the book) | 2,406 | Archive | `book/class-charter.md` rule 10; `book/magic-design.md` 137 and 138; `book/cards/sorcerer-redesign.md` S22 to S33; `paladin-redesign.md`, `archer-redesign.md`; `book/research/bestiary-frequencies.md`; rules-backlog "PLAYTEST 24" (Terrain control is open there) |
| 22 | The Sorcerer line, v0.0.606 back to v0.0.583 | 7,767 | Archive | The changelog. (Its last 300 characters are repeated at the end of line 23: a paste left over) |
| 23 | The Effects Unification line, v0.0.611 back to v0.0.607 | 8,615 | Archive | The changelog; EFFECTS-PROTOCOL.md |
| 24 | The book: which chapters exist; the build's numbers | 776 | Kept, shorter | |
| 25 | Magic's playtest kit: the Sorcerer; decisions 129 to 136; the [Basic] trait | 1,054 | Archive | `book/cards/sorcerer-redesign.md`; `book/magic-design.md`; MASTER-PLAN 4.2; rules-backlog (the [Basic] trait is open there, lines 192 and 193, written twice) |
| 26 | The `--ui-faint` fix and the Impeccable review | 454 | Archive | The changelog (its own entry); `foundry/impeccable-audit.md`; `.claude/skills/diagnose/` |
| 27 | The core rework: batches 1 to 4 built, batch 5 waits | 315 | Archive; one word stays in the "Paused" line | MASTER-PLAN section 3; `book/core-rework.md` |
| 28 | The Bestiary: what is decided; the retune; the designers' measure; the Boss parked | 1,331 | Kept as two lines ("every number is a playtest value"; the bands wait) | `book/bestiary-design.md` (checked: the retune, "The designers' measure of a fight", "The bands after playtest 16"); Chapter 14 |
| 29 | The Hide package: in the book and Foundry, tested | 121 | Archive | The changelog (v0.0.513 to v0.0.518) |
| 30 | Playtests 8, 9, 10 | 636 | Archive | `book/playtest-8.md` to `playtest-10.md`; foundry-backlog "PLAYTEST 8 PLAYED" |
| 34 | 0. The sheets pass is built; "then playtest 26" | 344 | Archive | `foundry/handoff-sheets-pass.md`. **Out of date:** playtests 26 to 29 are played |
| 35 | 1. Playtests 12 and 13; the fight's length | 726 | Archive | `book/playtest-12.md`, `playtest-13.md`; `book/bestiary-design.md`, the last section |
| 36 to 41 | 2. Playtests 14 to 19 | 3,443 | Archive; what is still open stays as one line (the bands' edges) | `book/playtest-14.md` to `playtest-19.md`; `book/bestiary-design.md`; foundry-backlog "PLAYTEST 14", "18", "19"; rules-backlog "FOR LATER (Lucas, 2026-11-30, playtest 14...)". (Line 38 has a broken sentence: "...future playtests.**5")") |
| 42 | 3. The cleanup audit | 214 | Archive | MASTER-PLAN 1.2; `book/audit-2026-11-25/` |
| 46 | Waiting: his checklist on v0.0.584 to v0.0.588 | 246 | Archive. **Out of date:** replaced by "his checklist on v0.0.725" | `foundry/to-test.md` |
| 47 | Waiting: his answers of 2026-11-29; the Actions review not applied | 522 | Archive | rules-backlog; `book/cards/review-2026-11-27/answers.md` |
| 48, 49 | Waiting: the audit's held questions; an NPC losing its weapon (much later) | 345 | Kept as one line | `book/bestiary-design.md`, "An NPC losing its weapon"; `work-order.json` |
| 50 | Waiting: playtests 9 and 10; the class Actions' pass | 376 | Archive | rules-backlog line 325 ("The class Actions' rebalance", open) |
| 51 | On watch: Crack the Ground | 58 | Archive | rules-backlog line 364 ("ON WATCH", open) |
| 52 | "The older list... is in the archived copy" | 104 | Archive (the header names both archive files) | |
| 56 | Broken: the gallery's reference shots predate the UI overhaul | 327 | Kept, shorter | |
| 58 | The Ruler is live; the SIM is frozen | 490 | Kept as one line | `book/ruler/README.md` |
| 59 | The NPC Builder tab still works on the old tables | 101 | Archive. **Looks out of date:** MASTER-PLAN 2.6 says it was built on the new rules in v0.0.665; check, then drop | |
| 60 | Three creature cards leave something by hand | 125 | Kept | `foundry/automation-ratings.md` |
| 61 | The SIM still plays the old economy (which functions) | 350 | **Move** to `book/ruler/sim/README.md` (it is not written there today) | |
| 62 | The late regain's cause is not found; the Encounter Log's misses | 329 | Kept, shorter | foundry-backlog "PLAYTEST 8 PLAYED" |
| 64 to 81 | The table "Which file is current, by topic" | 2,200 | Kept. Rows brought up to date (weapons, Skills); the Playtests row (518 characters) becomes one short row | |
| 83 | Paused: magic, combat Talents, the weapon line | 187 | Kept, brought up to date | MASTER-PLAN section 4 |
| 85, 87 | Starting a session | 170 | Removed: the same words are in CLAUDE.md line 3 and `SETUP.md` step 6 | |
| 89 | House skills, with the story of `/diagnose` | 361 | Kept as one line of names | Each skill's own `SKILL.md` |

### 3.3 How it stays short

A rule in the file has not been enough (it was rewritten "as the current state only" on 2026-11-25 and
grew back to 64 KB in two weeks). So:

- The file states its own limit: 55 lines, 4,500 characters.
- The doc-budget test (section 4.7) fails when the file passes it. A test cannot be forgotten.
- A new version changes the "Now" lines; it never adds a paragraph. What the version did is its changelog
  entry and its ticked backlog items, which CLAUDE.md already requires.

### 3.4 The proposed HANDOFF.md (draft, 4,201 bytes, 49 lines, about 1,050 tokens)

Every line must be checked against the code and the book by the session that applies it.

````markdown
# 2d12: project handoff (the current state only)

Read `CLAUDE.md` first, then this file, then `MASTER-PLAN.md` (the order of what is left).

**Keep this file to one screen: at most 55 lines and 4,500 characters.** Replace a line when it stops being true; never add a dated entry on top. What a version did is its changelog entry (`foundry/twod12/docs/reference.md`). This file as it stood until 2026-12-09, word for word: `archive/old-notes/HANDOFF-to-2026-12-09.md` (before that: `HANDOFF-to-2026-11-25.md`).

## Now (2026-12-09)

- **Foundry v0.0.725** (branch `claude/nice-newton-zzyjyx`, from main at v0.0.724): Lucas's checklist on v0.0.724 and his four notes, plus two rules, book first (Imperiled, Shove's Follow). 465 tests pass. Not tried in Foundry.
- **Next: Lucas's checklist on v0.0.725** (`foundry/to-test.md`, 18 tests).
- **The book:** Chapters 1 to 9 (Core Rules), 10 Magic (a playtest trial), 11 Folk, 12 Paladin, 13 Archer, the Sorcerer (Fire Bloodline, level 1 only), the Scoundrel, 14 Bestiary, 15 Gear (the Knives, Armor and Shields passes applied 2026-12-07 to 12-08). Only Stage 0 (levels 1 to 3) is written. Eight HTML documents; the Talents document is set aside. The build: 0 unresolved refs.
- **Every number in the Bestiary is a playtest value.** The normal fight is about 3 rounds; a Rally Point heals a third of the Health Pool; a Minion has 3 ticks. The bands' edges wait on playtests (`book/bestiary-design.md`, "The bands after playtest 16").

## Waiting on Lucas

- His checklist on v0.0.725.
- Leaving Imperiled: should it cost more than a square of movement? (`book/rules-backlog.md`, the top section.)
- The shared Encounter and Daily uses (Zenith): his open answers (`book/rules-backlog.md`, "SHARED ENCOUNTER AND DAILY USES").
- Much later (his words: "so specific"): an NPC losing its weapon (`book/bestiary-design.md`, "An NPC losing its weapon").

## Known to be broken or behind

- The card gallery's reference shots predate the UI overhaul: all 98 differ (`node tools/gallery/shoot.mjs --update` once the look is settled).
- The SIM (`book/ruler/sim/`) is frozen on the old Bestiary's tables and the old economy; the deterministic Ruler is live on today's rules.
- Three creature cards leave something by hand: Pass Through, Hurled Goblin, Crushing Grip (`foundry/automation-ratings.md`).
- The late regain's cause is not found; the Encounter Log still misses a turn's "[AP 4/4]" now and then (`foundry/foundry-backlog.md`, "PLAYTEST 8 PLAYED").

## Which file is current, by topic

| Topic | The record | Also |
|---|---|---|
| The order of work | `MASTER-PLAN.md` | `book/core-rework.md` section P |
| Rule decisions, logged | `book/rules-backlog.md` | |
| What Foundry has left | `foundry/foundry-backlog.md` | the changelog: `foundry/twod12/docs/reference.md`; the checklist: `foundry/to-test.md` |
| The Bestiary | `book/bestiary-design.md` | each creature: `book/cards/*-redesign.md` |
| Reactions | `book/reactions-design.md` | |
| Classes and cards | `book/class-charter.md`, `book/cards/README.md`, `book/cards/card-structure.md` | the cards: `book/cards/stage0/` |
| Weapons, armor, shields | `book/cards/bows-redesign.md`, `swords-redesign.md`, `knives-redesign.md`, `armor-redesign.md`, `shields-redesign.md` | every other weapon is a placeholder |
| Magic, play outside a fight | `book/decided.md` (the map), `book/magic-design.md`, `book/magic-out-of-combat.md` | guarded: `bash book/tools/guard.sh check` |
| Talents | `book/talents-design.md` | the current cards: `book/cards/talents-playtest.md` |
| Skills | `book/skills-design.md` | |
| The look | `foundry/mockups/style-book.md`, `foundry/mockups/style-audit.md` | `foundry/twod12/styles/STYLE-MAP.md` |
| Playtests | `book/playtest-NN.md` (2 to 6, 8 to 29) | the screenshots: `book/playtest-NN/` |
| Research outside the project | `book/research/README.md` (the index) | |
| The numbers and tools | `book/ruler/README.md` | `foundry/twod12/tools/release-check.mjs` |

Paused, each with its record above: magic's rest, combat Talents (they start at level 2), the core rework's batch 5.

House skills (`.claude/skills/`): `/testpack <branch>`, `/mergepack <branch>`, `/diagnose <bug>`.
````

### 3.5 MASTER-PLAN.md (optional)

13,295 bytes. About 3,900 bytes are in items that begin "Done", "built" or are struck through. Moving
those to `archive/old-notes/` in the same way would bring it to about 7,000 to 9,000 bytes (about 2,000
tokens). It is Lucas's order of work, so nothing is proposed beyond that. Question 6 in section 6: must
a session still read it whole at the start, or only when a pack is chosen and when it ends?

## 4. Other changes in the repository

### 4.1 What a careless read costs today (measured)

A result under about 30,000 characters is put into the conversation whole. A larger one is saved to a
file and only a preview is shown, so the search has to be run again.

| Command | Bytes returned | About tokens |
|---|---|---|
| `grep -n 'v0.0.724' HANDOFF.md` | 26,539 | 6,600 |
| `grep -n 'Rally Point' HANDOFF.md` | 24,524 | 6,100 |
| `grep -n 'Minion' foundry/twod12/docs/reference.md` | 85,665 | 21,400 |
| The same with `\| cut -c1-300` | 11,567 | 2,900 |
| `grep -n 'Smite' book/rules-backlog.md` | 120,980 | 30,200 |
| The same with `\| cut -c1-300` | 20,127 | 5,000 |
| `head -200 foundry/twod12/docs/reference.md` (to find the changelog's top) | 60,617 | 15,200 |
| `sed -n '182,186p'` on the same file (the right way) | 5,490 | 1,400 |
| `grep -rn 'Smite' book/` over the Markdown files only | 284,740 | 71,200 |
| `grep -rn 'Smite' book/` with the built HTML included | 5,006,921 | 1,250,000 |

Whatever lands in the conversation is then sent again with every later request. A 20,000-token result
early in a pack of 200 requests costs as much as the whole CLAUDE.md and HANDOFF.md trim.

### 4.2 Reading habits, written into the core

Already in the draft core ("Read little"): list a file's headings before reading it; read a section, not
a file; cut long lines in a search; send a long read that will not be needed again to a subagent.

- **Saving:** 3,000 to 30,000 tokens for each read it prevents, carried through the rest of the session.
- **Cost / risk:** none in the repository. It is an instruction, so it works most of the time, not every
  time; 4.3 to 4.5 make the files themselves cheaper.
- **Tests:** none.

### 4.3 No more very long lines

A rule for every document: **a new line stays under 600 characters** (one item, one short paragraph).

- **Why:** a search prints whole lines. Today's longest: HANDOFF 25,676; rules-backlog 9,380;
  foundry-backlog 7,594; the changelog 6,497.
- **Saving:** each search hit costs a quarter or less of what it costs now (table above).
- **Cost / risk:** a changelog entry is also the release note on GitHub (`release.yml` takes the entry's
  line). Shorter entries mean shorter notes; the detail then lives in the backlog item the version ticks.
  Old lines are left as they are.
- **Tests:** none read line lengths today. The doc-budget test (4.7) would check new changelog entries.

### 4.4 Move finished backlog sections to the archive

- `foundry/foundry-backlog.md`: 135 of 161 sections have no open item. Moving them, word for word, to
  `archive/backlogs/foundry-backlog-to-2026-12-09.md` leaves about 104 KB of 490 KB.
- `book/rules-backlog.md`: it is also the rules log, and its sections mix ticked and open items. Moving
  the ticked items of finished topics, word for word, to `archive/backlogs/rules-log-to-2026-12-09.md`
  leaves the open items (93.5 KB) and the latest sections: about 150 KB of 647 KB.
- Each file's head gets one line: "Not found here? `grep` in `archive/backlogs/`."
- **Saving:** a search or a paged read of a backlog returns a quarter of today's text. A session that
  reads a backlog end to end today spends 122,000 or 162,000 tokens; after, about 26,000 or 38,000.
- **Cost / risk:** code comments and tests name backlog sections by their title (for example t347, t348,
  t399 in comments; `module/checklist.mjs`, `gridrules.mjs`, `data.mjs`, `inline.mjs`, `assess.mjs`).
  A moved section is then found in the archive, not in the backlog. Low risk: they are comments.
- **Tests that read a backlog:** only **t219**, which checks that one sentence is *absent* from
  `foundry/foundry-backlog.md`; moving sections out cannot break it. `book/tools/guard.sh` guards one
  archived backlog slice, not the live backlogs.
- Also found: `foundry/foundry-backlog.md`'s head says "Current version: v0.0.671 ... 392 tests". The
  version and the test count should be written in one place only (HANDOFF.md).

### 4.5 Keep the built books and the duplicate changelog out of searches

1. **The nine built books** (`book/*.html`, 8.8 MB, lines of 318,705 characters). CLAUDE.md already says
   never to edit them. Add to a new `.claude/settings.json`:
   `"permissions": { "deny": ["Read(./book/*.html)"] }`. The docs: a Read deny rule blocks opening the
   file and Claude Code makes "a best-effort attempt" to leave it out of its own search tools. A `grep -r`
   typed in Bash is not covered, so the core's habit stays: search `book/rules-src/` or add
   `--include='*.md'`.
   - **Saving:** a search that touches them returns megabytes; Claude Code then saves the result to a
     file and the search must be run again. Each accident avoided is one or two wasted requests, and up
     to 7,500 tokens of noise when a result lands just under the limit.
   - **Cost / risk:** Claude can no longer open a built book to check how something came out. The build's
     own checks and `grep -c` still work. The hand-written pages (`book/cards/desk/index.html`, the
     mockups) are in subfolders and are not matched by this pattern.
   - **Tests:** none read these through Claude's tools.
2. **`foundry/reference.md`** is an identical copy of `foundry/twod12/docs/reference.md` (893 KB). A
   search over `foundry/` returns every changelog hit twice. If Lucas no longer needs the copy, delete
   it and drop "copy it to `foundry/reference.md`" from the version steps.
   - **Tests:** **t183** prints "the copy matches"; it must change (its expected output too). The
     `/diagnose` skill and `GEMINI.md` mention the copy.
3. **To try, not promised:** a `.ignore` file at the root listing `archive/`, `foundry/deprecated/` and
   `book/*.html`. Claude Code's search is built on ripgrep, which normally honours such a file; the docs
   only state that `.gitignore` is respected. If it works, those folders stay readable by name but stop
   appearing in broad searches. One session's test settles it.

### 4.6 Split the changelog (last, and optional)

`foundry/twod12/docs/reference.md` is the user manual (39 KB) followed by 669 changelog entries (850 KB:
v0.0.700 and later 32 KB, each earlier hundred 115 to 143 KB).

- **Proposal:** `docs/reference.md` keeps the manual. `docs/changelog.md` holds the current hundred
  (v0.0.700 onward), newest first. Older entries move, word for word, to
  `archive/changelog/v0.0.000-099.md` ... `v0.0.600-699.md`.
- **Saving:** adding an entry means reading the top five lines of a 32 KB file. A search for an old
  version goes to one 130 KB file instead of 893 KB (twice, with the copy). The system folder that
  Foundry downloads holds about 820 KB less text.
- **Cost / risk:** it touches the release path. Do it as its own version, tested with
  `node foundry/twod12/tools/release-check.mjs --check-gh --full`.
- **What reads the file and must change:**
  - **t183**: looks for "v0.0.243" in `docs/reference.md` and compares it with `../reference.md`.
  - **t324**: looks for "- **v0.0.527 (LUCAS'S DECISIONS AFTER PLAYTESTS 8, 9 AND 10" in `docs/reference.md`.
  - **`tools/release-check.mjs`** (`checkVersionParity`): looks for "- **v<version>" in `docs/reference.md`.
  - **`.github/workflows/release.yml`**: takes the release note from the same line of the same file.
  - Text only: CLAUDE.md (Commands), `GEMINI.md`, `.claude/skills/diagnose/SKILL.md`, HANDOFF.md.
  - Not affected: **t268** and **t401** read `foundry/to-test.md`, which does not move.
- **A smaller version with no risk:** leave the file as it is and only write the habit into
  `foundry.md`: "the changelog starts at the line `## Changelog`; find it with `grep -n`, read two lines,
  insert; never read the file from its top."

### 4.7 A doc-budget test

One new test in `foundry/twod12/tools/tests/` (check the next free number first) that prints, and so
fails as CHANGED when a limit is passed:

- `CLAUDE.md`: at most 9,000 bytes, no line over 700 characters.
- `HANDOFF.md`: at most 4,500 bytes and 55 lines (6,000 bytes since 2026-12-24).
- Each `.claude/rules/*.md`: at most 6,000 bytes, and it starts with a `paths:` list.
- The newest changelog entries (the versions after this one): at most 800 characters each, if Lucas
  agrees to 4.3.
- **Saving:** none by itself. It stops the files from growing back, which a written rule did not do.
- **Cost / risk:** a pack that needs a longer line must shorten it or raise the limit on purpose.

### 4.8 How the sessions are run (Lucas's side, nothing in the repository)

1. **The model.** The sessions run on Fable 5.2. API list prices per million tokens (input / output):
   Fable 5.2 $8 / $40, Opus 5.5 $4 / $20, Sonnet 5.5 $2 / $10. The docs call Opus 5.5 the default that
   "handles most coding well" and say "Sonnet costs less on routine work". A checklist's fixes, a merge
   or a changelog are routine; a design session or the mockups (his rule: Fable) are not. How the weekly
   limit weighs each model is not published; the prices are the nearest measure.
2. **The effort level.** `medium` is the default. Thinking is billed as output, the most expensive kind
   of token. `high` and above are for hard bugs; `low` for quick back-and-forth.
3. **Choose the model and the effort at the start of a session and keep them.** A model switch makes
   the next request re-read the whole conversation at full price.
4. **After a break of more than an hour, start a new session** instead of resuming. On a subscription
   the cache lasts one hour; the first request after that re-reads everything at full price, which on a
   long conversation is the most expensive single request of the day. HANDOFF.md exists for this.
5. **One pack per session** is already the docs' advice ("`/clear` between unrelated tasks"). `/clear`
   costs nothing; `/compact` is itself a large request.
6. **Measure:** `/context` shows what fills the context; `/usage` shows, on a subscription, what the week
   went to (skills, subagents, long context, cache misses) with its own recommendations. Run both before
   and after the plan.
7. **Subagents** each load CLAUDE.md again and keep their cache only five minutes. The trim makes each
   one 4,500 tokens cheaper at its start. They pay off for long reads and for mockups, not for small jobs.

### 4.9 Small things found on the way

- `GEMINI.md` (15 KB) holds a state that is now old (v0.0.712). It is not loaded by Claude Code, so it
  costs nothing unless read; once Gemini's work is merged it can go to `archive/old-notes/`.
- `SETUP.md` step 6 repeats "Read HANDOFF.md and MASTER-PLAN.md and run pack N"; fine as it is.
- The house skills use `disable-model-invocation: true`, so they cost nothing until typed. Keep that.

## 5. Tokens before and after, and the order

### 5.1 The fixed part of every request

| | Today | After |
|---|---|---|
| CLAUDE.md (the core) | 6,600 | 2,100 |
| Rule files that load | 0 | 0 to 2,900 (see 5.2) |
| HANDOFF.md | 16,100 | 1,050 |
| MASTER-PLAN.md | 3,300 | 3,300 (2,000 if trimmed, 3.5) |
| **Total** | **26,000** | **6,500 to 9,400** |

### 5.2 By kind of session (after; MASTER-PLAN.md as it is today)

| Session | Rule files loaded | Fixed tokens | Less than today |
|---|---|---|---|
| A Foundry fix in `module/` only | `foundry.md` | 7,700 | 18,300 (70%) |
| A Foundry pack with Effects and CSS | `foundry.md`, `effects.md`, `foundry-style.md` | 9,400 | 16,600 (64%) |
| A card or class session | `book.md`, `cards.md` | 7,900 | 18,100 (70%) |
| A magic design session | `magic.md`, `book.md`, `cards.md` | 8,600 | 17,400 (67%) |
| A rules chapter with research | `book.md`, `research.md` | 7,100 | 18,900 (73%) |
| A discussion with no file read | none | 6,500 | 19,500 (75%) |

With MASTER-PLAN.md trimmed, each row is about 1,300 lower.

### 5.3 What that is worth (Claude's arithmetic, not a published figure)

Take a pack of 200 requests on Fable 5.2, an average conversation of 150,000 tokens and 150,000 tokens
of output, at API list prices: cached reads $6.00, cache writes $4.80, output $6.00, about $17 in all.

- The fixed 26,000 tokens cost about $1.50 of that (9%). After the trim, about $0.45. **Saved: about 6%.**
- Each avoided 20,000-token read early in the pack saves about as much again (4.1).
- Each custom subagent starts 4,500 tokens lighter.
- Running a routine pack on Opus 5.5 instead of Fable 5.2 halves the output and cache-write costs, which
  is about a third off the whole pack. Not resuming after a long break saves one full-price re-read of
  the conversation.

So: the trim is worth doing and is safe, the reading habits and file hygiene are worth about the same or
more, and the choices in 4.8 are worth the most.

### 5.4 The order to apply (each step its own commit; the tests pass after each)

1. **Measure first.** In a normal pack session: `/context` and `/usage`; write the numbers down.
2. **Prove the lazy loading with one file.** Create `.claude/rules/magic.md` from the shell (the docs:
   create it outside Claude, then ask Claude to read a matching file). In a new session ask Claude to
   read the first 20 lines of `book/magic-design.md` and to quote the rule file's first sentence. Try it
   in the desktop app, in a cloud session and in a subagent. If it does not load, use subdirectory
   CLAUDE.md files (`book/`, `foundry/`) instead, or keep only the core's "read first" table.
3. **HANDOFF.md.** Archive copy, the one-screen file, the "Move" rows of 3.2, the out-of-date items
   checked. The largest saving for the least risk.
4. **CLAUDE.md.** Archive copy; the ten rule files, by moving text; the core. Then check by script that
   every sentence of the old file is found in the core or in a rule file (except the short forms listed
   in 2.4). Add one line to `GEMINI.md`.
5. **The doc-budget test** (4.7).
6. **Searches:** the Read deny rule for the built books; try the `.ignore` file; decide on
   `foundry/reference.md` (4.5).
7. **The backlogs:** the finished sections to `archive/backlogs/` (4.4), the foundry one first.
8. **Optional:** MASTER-PLAN.md's finished items (3.5).
9. **Optional, as its own Foundry version:** the changelog split (4.6), with t183, t324,
   `release-check.mjs` and `release.yml` changed together.
10. **Measure again** as in step 1.

## 6. Questions for Lucas

1. Path-scoped rule files in `.claude/rules/` (recommended), or a CLAUDE.md in `book/` and in `foundry/`?
2. The Effects gate: the short form in the core (as drafted), or lines 9 to 14 whole (740 tokens more)?
3. May a changelog entry be capped at about 800 characters from now on? (The release note gets shorter.)
4. May finished backlog sections move, word for word, to `archive/backlogs/`?
5. Do you still use `foundry/reference.md`, the copy? If not, it goes.
6. Must every session read MASTER-PLAN.md whole at the start? And may its finished items be archived?
7. May Claude be blocked from opening the nine built books (`book/*.html`)?
