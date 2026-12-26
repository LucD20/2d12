# The audit of v0.0.672 to v0.0.685: the plan for v0.0.686

The audit (2026-12-05, an Opus agent, read-only; every finding below checked in the code by Claude) covered the Scoundrel's Foundry pass and the
senses work. **One bug, three gaps, one missing editor control, and cleanup.** No new feature was found unnecessary. This plan orders the fixes;
**Built in v0.0.686** (Lucas: "Default for all": Q1 (a), Q2 one version).

## 1. What was found (grouped)

### A. Bugs and gaps in the effects (behaviour changes)

| # | What | Where | Severity |
|---|------|-------|----------|
| A1 | **A "vs. the target" Effect forgets its first target.** Applied again on another creature, the old copy is replaced (the higher value kept, the new target taken): Feint 2 Boons on A, then 1 on B leaves 0 on A and 2 on B. Same for Needling Word on two creatures, and two Hecklers on one creature. A regression of v0.0.683 (the old code-built Feint kept one per target). | `effects.mjs:409` `createEffect`: `olds` is filtered by item only | **bug** |
| A2 | **Gang Up flanks with its "Ignore" part switched off.** Every other `ign` reader checks `ign.on` first. | `flanking.mjs:16` `flanksWithAny` | gap |
| A3 | **A Critical row can't carry an Effect.** A no-damage Tier's `@Effect` applies since v0.0.683; the Critical row still takes only conditions. Needed for B1. | `actions.mjs:1790` | gap |
| A4 | **Low Blow's second use reads "Bloodied or Strained" from code**, not its rule's own setting: right for Low Blow, wrong for a future rule set to Bloodied only. | `actions.mjs:1010` `againFor` (`targetHurt`) | gap |

### B. Data where code is left (no behaviour change)

| # | What | Where |
|---|------|-------|
| B1 | **Feint's Critical is still built in code** (`applyFeintNoReactions`, its socket message, the `basicKey === "feint"` block): its Boon moved to data in v0.0.683, its Critical didn't. It becomes an Effect item "Feinted (Critical)" (on the target: a `limit` rule `noReactions: vsOrigin`, ends at the end of the feinter's turn), written in the Critical row as an `@Effect` chip. Data only: an existing kind and option (EFFECTS-PROTOCOL step 1). | `effects.mjs:131`, `actions.mjs:1809`, `damage.mjs:183`, `basic-actions.json` |
| B2 | **The "who caused it?" question's word comes from a list of condition names in code** (Daunted, Frightened, Provoked, Grabbed). See question Q1. | `conditions.mjs:285` |

### C. The Effect editor (incomplete layer)

| # | What | Where |
|---|------|-------|
| C1 | **Staggered's "chosen when applied" has no switch in the editor**: the rule has it (`fxrules.mjs`, `createEffect`), the editor shows "Reactions: Allowed" on Staggered. EFFECTS-PROTOCOL asks every layer. A switch in the `limit` rule's row, in the editor's existing style. | `fxsheet.mjs` ~349 |
| C2 | Its help line still says "Staggered's own rule ... (its Reaction Point waits)" (Staggered is chosen now; no Reaction Point since v0.0.535). | `fxsheet.mjs:471` |

### D. Leftovers (cleanup, no behaviour change)

| # | What | Where |
|---|------|-------|
| D1 | **Frightened** (no longer a condition: not in the book or the compendium) is still in the editor's common conditions, the "who caused it" word list, and the card reader's patterns. | `fxsheet.mjs:68`, `conditions.mjs:285`, `gen.mjs:76`, `gen.mjs:134` |
| D2 | **"Reaction Point"** in comments. | `moment.mjs:337`, `actions.mjs:540` |
| D3 | `allyStrikeState`'s `strike: true` is never read. | `moment.mjs` MOMENTS |
| D4 | **Needling Word's automation note** says its Boon ends on any [Weapon] Action (since v0.0.683, only against that target). | `book/cards/stage0/scoundrel.json` |
| D5 | **A backlog line** says "The extensions wait for Lucas's yes" (all ten are built). | `foundry/foundry-backlog.md:9` |

### E. Tests

| # | What |
|---|------|
| E1 | t442, t450, t451 and t452 mostly check source text (`includes("...exact line...")`): a harmless rewrite breaks them and they missed A1. Replace those checks with behaviour tests where the code can run outside Foundry (`createEffect`'s stacking with two targets, `flanksWithAny`, the Critical row's chips, `raisedValue`, `freqOk`, the chip parser), and keep a source check only where nothing runs without Foundry (the hold's place in `useAction`). |
| E2 | A new test for A1: two vs-target applications keep two Effects; the same target again keeps the higher value. |

## 2. The order of the work (one version, v0.0.686)

1. **A1** first (the bug), with its test E2.
2. **A2, A3, A4** (the gaps), each with its test.
3. **B1** Feint's Critical as an Effect item (needs A3); remove `applyFeintNoReactions`, its socket case and the `feint` block; Feint's
   automation note; the ratings (Feint stays Gold).
4. **C1, C2** the editor switch and its help line.
5. **B2 and D1 to D5** the cleanup (B2 after Lucas's answer to Q1).
6. **E1** the tests rewritten.
7. The gate: packs, the full suite, lint, the gallery (Feint's Critical row now shows a button: a change meant), `spec.mjs --check`,
   `guard.sh check`, `release-check.mjs`; the changelog, to-test (a Feint-on-two-creatures test; Staggered in the editor), the backlog
   (this plan's items as ticked lines), HANDOFF, MASTER-PLAN; bump, commit, push both branches, the release.

**Old worlds:** a Feint Critical made before keeps its old Effect until its turn ends; nothing else stored changes. No new world needed.

## 3. Questions for Lucas (one batch)

- **Q1. The "who caused it?" word** (the condition window, when a condition needs its origin: Daunted "of whom", Provoked "by whom",
  Grabbed "held by whom"). Today a list of names in code. Options: **(a, recommended)** one neutral question for every condition
  ("Caused by whom?"), nothing to store; **(b)** a short text field on the condition item (its own word), data like the rest.
- **Q2. One version or two?** Recommended: one (v0.0.686), all of it small. Two would be: the bug and the gaps first (A, B1), the editor,
  cleanup and tests after.
