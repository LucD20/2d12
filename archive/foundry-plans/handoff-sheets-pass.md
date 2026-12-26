# Handoff: the sheets pass (from the design chat, 2026-12-04)

For the coding chat on `pack-613` (Foundry v0.0.652 when this was written). Everything below is decided by Lucas; the design chat worked on branch `claude/nice-thompson-dq6klh` (book, records, mockups; no Foundry code). Read `CLAUDE.md`, then this file, then the item you build.

## Step 0: bring the design branch in (no Foundry version)

Merge `origin/claude/nice-thompson-dq6klh` into `pack-613` (merge base `e1dc3159`; about 100 commits, almost all in `book/`, `foundry/mockups/`, `foundry/foundry-backlog.md`, `archive/old-notes/`, `CLAUDE.md`).

- **Expected conflicts:** `foundry/foundry-backlog.md` (both branches added sections at the top: keep both), `CLAUDE.md` (keep both; the design branch changed the "Cards are written Lucas's way" bullet), `HANDOFF.md` / `MASTER-PLAN.md` (keep both, then make the current-state lines true), the built book HTML (rebuild: `cd book && python3 build_rules.py`, goal "unresolved refs: 0").
- **The book on `pack-613` is behind:** it still has `rules-src/11-species.md`; the design branch replaced it with `rules-src/11-folk.md` (the Folk chapter). Take the design branch's `book/` whole unless `pack-613` changed the same lines since `e1dc3159` (check `git log e1dc3159..origin/pack-613 -- book/`).
- After the merge: `bash book/tools/guard.sh check` (every file OK), the full Foundry test suite, the release check.

## The build, in order (each item its own Foundry version(s), ending green; to-test entries name the PC)

1. **Assess, the new Basic Action** (Lucas: "Create Assess then create this [Quick Study]"). The approved card and its rules: `book/rules-backlog.md`, the Assess item; Foundry: `foundry/foundry-backlog.md` "ASSESS". The card enters the book's Chapter 6 (`book/cards/basic-actions.json`) and Foundry in the same commit (t260 parity). Remove the "can't be used yet" box under Quick Study in `book/rules-src/11-folk.md` when it lands.
2. **The Folk and Class item sheets**: `foundry/mockups/folk-class-sheets/foundry-plan.md` (phases 1 to 6, with **Lucas's answers at its end**: they override the plan's defaults where they differ, e.g. Steadiness is any number, `bodyMod` / `mindMod` renamed to `vigor` / `resolve`). Mockups: `folk.html`, `folk-human.html`, `class.html` in that folder (`?edit=1`; self-contained copies in `standalone/`). Species → Folk is a rename of the document type (a new world). The nine folk features become cards (book and Foundry together); their automation goes through `foundry/twod12/docs/EFFECTS-PROTOCOL.md` (stop and ask Lucas where the 10 rule kinds can't express one).
3. **The Skills tab**: `foundry/foundry-backlog.md` "THE SKILLS TAB"; mockup `foundry/mockups/skills-tab/skills-A.html` (variation A), answers in its `brief.md`.
4. **The character creation window**: "THE CHARACTER CREATION WINDOW"; mockup `foundry/mockups/creation-window/create-A.html` (variation A), answers in its `brief.md`. Includes **the Health floor: PCs only** (`module/data.mjs` keeps it for PCs, none for NPCs; the book, 2026-12-04).
5. **The NPC Builder, remade**: "THE NPC BUILDER, REMADE"; mockup `foundry/mockups/npc-builder/builder.html` plus Lucas's later answers in its `brief.md` (Assess with several skills and a custom DC; Common knowledge as a Markdown field; no damage dice).

## Smaller Foundry follow-ups from the same days (top of `foundry/foundry-backlog.md`)

Point Out's duration; Linked Actions written without "(1A)" when one Version; [Magical] on every spell card plus a check; the folk feature swappable only during Stage 0; Light Step and Never the Same Way Twice stop enemies' Reactions only; Senses and sleeping; Break Free, Tumble and Aid as Attribute Actions; Stage increases. Each section says what the book now says.

## Rules from CLAUDE.md that bite here

Mockups are the target, not new design: anything the mockup or the answers don't settle goes to Lucas in one batch at the end ("Assumptions I made"). STYLE-MAP sole-owner stylesheets, `--ui-*` tokens, no hex (t337), no Dialogs (pick windows), no new hover texts (t264), the card model for every card (gallery after a card change). Tick each backlog item with its version in the same commit.
