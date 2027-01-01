# Step 1: gather the current rules for making cards (the brief)

**Goal.** Later sessions write short guides in `book/making/` (principles, wording, numbers, checklist, and one each for class, Action, Reaction, Talent, spell, creature, item). This step only gathers: every rule that is **current** for whoever makes one of those, and every contradiction between sources. No guide is written yet. **No existing file is changed**; each gatherer writes only its own report in this folder.

## What counts as current, strongest first
1. Lucas's latest dated decision, in his words or logged as decided.
2. The book (`book/rules-src/*.md`) and the live cards (`book/cards/stage0/*.json`), which should follow it.
3. CLAUDE.md, `.claude/rules/*.md`, the standing guides.
4. Claude's proposals, assumptions and prices: never a rule; mark them.

A later decision replaces an earlier one. A record often keeps both, so read on to the end and grep `book/rules-backlog.md` for the topic before calling a rule current. If the book or a live card does something else than a decision, that is a contradiction to report, not yours to settle. Archived text is history: use it only to say what was dropped. Old cards and the Bandit Thug don't exist.

## Traps
- Judge against the whole game, never today's roster, classes or last playtest.
- "Least ambiguity" is for combat. Rules outside combat and Skill Talents are loose on purpose: that is not a fault.
- A number measured once (a playtest value, a SIM price) is an anchor, not a rule. Say so.
- Cite only what you opened. Quote Lucas exactly; never make a quote.
- Never read `book/*.html`. Files are long: list headings with `grep -n '^#'`, read the sections that matter, cut long lines.

## The report: `book/making/step-1/<letter>-<area>.md`
At most 25 KB, every line under 600 characters, plain words. Sections:
1. **Current rules.** One line each: `A1. The rule, as an instruction. [decision | book | guide | Claude's] (YYYY-MM-DD; path:line)`. Add "For: class / Action / Reaction / Talent / spell / creature / item / all". Merge repeats and cite each place they stand.
2. **Replaced: looks current but isn't.** The old rule, what replaced it, where the old text still stands.
3. **Contradictions.** For each: both sides with path:line and date, what depends on it, a recommendation, and who can settle it: **clear** (a later decision already does; name it) or **Lucas**.
4. **Gaps.** What someone making one of these needs and no source says.
5. **Good examples.** Up to 5 live cards or records worth teaching from, with the reason.
6. **Not read.** What you skipped, honestly.

Your final message: the counts, and the five findings that matter most. Nothing else. Don't commit, don't push, don't start other agents.
