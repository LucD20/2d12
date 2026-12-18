# Movement code audit (read-only), 2026-12-17

**Status (v0.0.835):** steps 0 to 9 of section 6 are built and step 10 in part (v0.0.825 to v0.0.835), none tried in Foundry. Open from step 10: one function for the two pickers, the bars, the undo and the drag's hooks out of move.mjs, the cost function's single install way. The text below is the audit as written, before any step.

Scope: `foundry/twod12/module/move.mjs` (3,381 lines, 105 exports), `pathfind.mjs` (255), `roundrules.mjs` (306), `hide.mjs` (282), `cover.mjs` (149), plus the hooks of `moment.mjs`, `hooks.mjs`, `lean.mjs`, `areafx.mjs`, `zone.mjs` that fire on the same token move. Nothing in the repository was changed (`git status` clean).

Marks: **[V]** = verified by reading the code or running a command. **[I]** = inferred (needs a live Foundry drag to confirm; Foundry's own source is not in the repo).

Test run **[V]**: `node tools/tests/run.mjs` = 537 tests: 469 ok, 3 changed, 65 failed. The failures are this clone's missing compendiums (`ENOENT ... packs/_source`: the packs were not built, which would have written files), not movement regressions. 19 of the failing/changed tests import move.mjs (t87 t88 t108 t128 t140 t142 t173 t224 t288 t293 t296 t304 t305 t328 t407 t491 t492 t546 t548): build the packs before using the suite as a refactor gate.

---

## 7. Verdict (first, since it is the question)

**Yes, move.mjs is a mess, but a specific kind: the pure rule functions are good and well tested; the mess is the wiring.** Three things are wrong, in order of harm:

1. **The same rule ("what does this square cost / can I enter it") is written five times** (section 2.3), and each copy is fed by a differently-read copy of the same flags. Most movement bugs in the backlog are two of these copies disagreeing (ruler vs counter vs area).
2. **The live drag is one 135-line anonymous closure** (`move.mjs:2442-2577`) that validates, prices and starts an un-awaited charge, backed by a second, cheaper charging route on a 300 ms timer (`2581-2599`). No test can reach it except by string-matching its source.
3. **One file holds ten unrelated jobs** (section 1), including things that are not movement (ending "unthreatened" Effects, a `reloadWeapon` socket handler).

How bad: 6/10. It works today because each bug was patched where it showed; every new movement rule (Cuir Bouilli's "dt1", Sneak, Trail, lineTo) had to be added in 3 to 5 places and one was usually missed (section 5 lists two that look missed right now).

Worth it now? **Yes for steps 1-5 of section 6** (pure moves, low risk, and they are the precondition for the open movement items: backlog lines 174, 402, 417, 848). **Not as one big rewrite**: 86 tests read move.mjs as text, so a big-bang split would turn the suite red for reasons unrelated to behavior. The pipeline unification (steps 6-9) should follow, each step checked by Lucas in Foundry, because nothing in Node covers a real drag.

---

## 1. Map of move.mjs

Sizes **[V]** (`grep`/`awk`). "Importers" = other modules in `module/`; `tools/` imports move.mjs only from tests (119 test files import it; no other tool does).

| # | Lines | Responsibility | Exports (importers outside move.mjs; "tests" = tests only) |
|---|---|---|---|
| A | 1-65 | Imports (29 modules), the 200 ms Movement-limits cache, small helpers | none |
| B | 66-332 | Pure geometry of Forced Movement: push/pull/reposition shifts, tie sides, path analysis, collision ways, Break Free DC | `shiftKey awayDirs nearestOriginCell nearestMovedCells pushShifts pullShifts pullIntoOrigin repositionShifts onLineToward sideShifts lineShifts pathLines pathTo pathChoice analyzePath collisionWay forcedWays pathStepProblem heldMoveOutcome heldDc` (tests); `breakFreeCheck` (actions.mjs:805, 2013) |
| C | 333-452 | Paying for movement: `payMove`, `chargeMovement` (flags + AP + log + banner + undo), `moveDistance`, `moverToken` | `setSetupLog` (setup.mjs:101), `moveDistance` (inline.mjs:24, setup.mjs:111), `payMove oneSquareApart wholeCost chargeMovement moverToken` (tests) |
| D | 453-680 | Difficult Terrain inside Foundry's ruler cost: `hardStep`, `installDarknessCost` (5 fallback ways to install + prototype patch), `rulerInfo` | `rulerInfo` (twod12.mjs:61); `rulerCountsDifficult extraCost clumsyIn hardStepCost movedLeg legSquares installDarknessCost ownCorners` (tests / none) |
| E | 681-715 | Creature predicates: dead, down, way kind, Drifting, blocks | `deadTok downTok ignoresDtAlways blocksEnemies canPassCreatures ignoresCreatureDt isDrifting wayKind` (tests / none) |
| F | 716-829 | Movement outside combat; the Action's name; stow prompt; Charge stop range; `actionTerrain` | `movesOutsideCombat` (none), `clearLooseMove` (twod12.mjs, setup.mjs:92), `stowActorOf actionTerrain` (tests) |
| G | 830-1152 | Granting free movement (`grantFreeMove`, 94 lines), the free-move bar, the movement banner, Evade<->Advance, ending a movement | `evadeAsAdvance endMovement` (twod12.mjs; setup.mjs), `stripMove endMoveFor evadeToAdvance` (carousel.mjs:4), `closeMoveLine` (combat.mjs:191), `advanceAsEvade moveLine moveBanner` (tests) |
| H | 1153-1854 | Forced Movement UI and flow: `forcedBar`, `choosePush` (119), `choosePath` (158), `moveThrough`, Collision damage, Steadiness, `pushOne`, `pushFlow`, `pushPicker` | `spaceInWall pushNodeForCell pushCollisionResult pathWaypoints reducedValue steadyValue asksSteadiness advanceBlockedBy dragBlockedBy pushCandidates` (tests) |
| I | 1855-1868 | `handleMove`: the dispatcher of every `@Move` chip | `handleMove` (inline.mjs:24, setup.mjs:90, actions.mjs:1617, 2083, 2096, 2106, 2115) |
| J | 1869-2043 | The drag's dedupe map; whose movement a drag is; Charge follow-up; `creaturesOnPath`; Charge line and square checks; `measureSquares` | `currentCombatantFor turnStamp offTurnFree creaturesInReach creaturesOnPath chargeLine` (tests) |
| K | 2044-2128 | The GM's Alt-drag as Forced Movement, and its preview | `forcedDragPath` (tests) |
| L | 2129-2171 | Ending Effects whose origin stops threatening (`checkUnthreatenedEffects`) | `stillThreatens` (tests). **Not movement: an Effect rule that listens to moves.** |
| M | 2172-2370 | Drag range preview state; Ctrl+Z undo stack | `undoMoveShortcut undoLastMove` (twod12.mjs), `clearMoveUndo` (moment.mjs:1050), `dragRangeSquares snapshotMoveUndo recordMoveUndo peekMoveUndo canUndoMove pickUndoTokenId` (tests / none) |
| N | 2371-2610 | `registerMovement` (245 lines): every hook, 4 window listeners, 3 socket handlers | `registerMovement` (twod12.mjs:556) |
| O | 2612-2868 | The movement area: reachability, `moveRulesFor`, `showRange`, distance and Range band | `clearRange showRange` (carousel.mjs), `moveRulesFor spaceSplit` (pathfind.mjs:12), `squaresBetween` (inline.mjs:28, actions.mjs:49, hud.mjs:444, automation.mjs:172, fxsheet.mjs:838, freeuse.mjs:31), `rangeBand` (actions.mjs:49), rest tests |
| P | 2869-3381 | The Charge picker (`openChargePicker`, 246 lines) and the straight-line Advance picker (`pickStraightLine`, 176) | `pickStraightLine` (setup.mjs:111); `chargeAims chargeAim straightLineCosts chargePath openChargePicker` (tests / none) |

Facts **[V]**:
- 105 exports; **79 are used by no other module** (they exist for the tests, or for nothing). 7 are used by nothing at all, tests included: `awayDirs canPassCreatures ignoresCreatureDt movesOutsideCombat openChargePicker ownCorners peekMoveUndo` (they are used inside move.mjs, so the `export` word is what is dead). 4 are alive only in tests: `chargeAim chargeLine isDrifting moveLine`.
- 12 other modules import move.mjs; 9 of them by `await import("./move.mjs")` inside a function (a sign of import cycles: move.mjs statically imports combat.mjs, inline.mjs, template.mjs, pickbar.mjs; inline.mjs and pathfind.mjs statically import move.mjs back).
- `squaresBetween` and `rangeBand` (6 importers) are distance helpers for Range, not movement: they sit here only by history.

Neighbours (short) **[V]**:
- `pathfind.mjs`: clean. One wrap of `Token#findMovementPath` (`pathfind.mjs:238-254`), a pure A*, priced by `moveRulesFor`. 8 version notes.
- `roundrules.mjs`: pure rules, 60 exports, only 3 are movement (`creatureWay evadeCanCross tumbleNormal`). Not part of the tangle.
- `cover.mjs`: pure geometry, clean. move.mjs uses only `coverFromPoint`.
- `hide.mjs`: one `updateToken` hook (`hide.mjs:209`) that reads movement flags written by move.mjs on another client (section 2.4).

---

## 2. Hooks and wrappers

### 2.1 What move.mjs registers **[V]**

| Where | Hook / wrapper | What it does |
|---|---|---|
| 2373 | `refreshToken` #1 | GM + Alt held: draws the Forced Movement preview on the dragged preview token; clears it otherwise |
| 2381 | `refreshToken` #2 | In combat: shows the movement area for a dragged token (`showRange`), once per drag (`dragRangeId`) |
| 2400-2403 | `window` pointerup, keydown Escape, keyup Alt | Clear the drag area 80 ms later; clear the Alt preview |
| 2404 | `installDarknessCost()` | Wraps `CONFIG.Token.movement.actions.*.getCostFunction` (5 install attempts, `595-605`) **and** every `Token`/`TokenDocument` prototype method whose name matches `/cost.*function$/i` (`635-643`) |
| 2406 | `preMoveToken` #1 | GM + Alt: cancels Foundry's move (`return false`) and runs `forcedDrag` |
| 2415-2417 | `combatTurnChange`, `deleteCombat`, `canvasReady` | Clear the area and the undo stack |
| 2419 | `moveToken` | Trail undo; stamps the undo entry's `movementId`; `checkUnthreatenedEffects` |
| 2431 | `updateToken` | Clears the out-of-combat area; `checkUnthreatenedEffects` again |
| 2438, 2439 | `deleteToken`, `createActiveEffect` | `checkUnthreatenedEffects` |
| 2442 | `preMoveToken` #2 | **The pipeline**: undo guard, Immobilized, Prone, price, 9 refusals, then un-awaited `chargeMovement` |
| 2581 | `preUpdateToken` | **The fallback**: 300 ms later, if `preMoveToken` #2 did not mark this destination, charge it with a simpler price |
| 2600-2607 | socket `reloadWeapon`, `pushPath`, `pushMove` | GM-side moves for a non-owner; `reloadWeapon` is not movement |
| 961, 1040, 2979, 3058, 3127, 3327 | `updateCombatant`, `updateCombat`, `combatTurnChange`, `deleteCombat`, `controlToken`, `hoverToken`, `targetToken` | Per-bar / per-picker hooks, added and removed with the bar |

Elsewhere on the same move **[V]**: `pathfind.mjs:241` (wrap `findMovementPath`); `lean.mjs:154` `preUpdateToken`; `moment.mjs:1610` `preMoveToken` and `:1620` `moveToken`; `hooks.mjs:112` `moveToken`; `areafx.mjs:437-438` `updateToken` + `moveToken`; `zone.mjs:167, 169` `updateToken` + `moveToken`; `hide.mjs:209`, `mapfacts.mjs:36`, `aura.mjs:179`, `hud.mjs:1274`, `carousel.mjs:355`, `hidemark.mjs:82`, `lightoverlay.mjs:18` on `updateToken`.

### 2.2 Order during one drag

Registration order **[V]**: `registerPathfinding` (twod12.mjs:242) < `registerMovement` (:556) < `registerMomentHooks` (:562). Foundry order **[I]** (V13+/V14 document lifecycle):

1. Drag starts: the preview token refreshes many times -> `refreshToken` #1 and #2 on every refresh (plus 7 other modules' `refreshToken`).
2. Each ruler measure: `findMovementPath` wrap (`solve` -> `moveRulesFor`), then Foundry's cost function -> `hardStep` per step (reads `limitCache`, `bigMode`, combatant flags, every token on the canvas).
3. Drop: `preMoveToken` in registration order: move.mjs #1 (Alt) -> move.mjs #2 (pipeline; starts `chargeMovement` without awaiting) -> moment.mjs (snapshots flags "before"). A `false` from an earlier one stops the later ones.
4. `preUpdateToken`: lean.mjs, then move.mjs's fallback (starts its 300 ms timer).
5. The update reaches every client: `moveToken` (move.mjs, moment.mjs, hooks.mjs, areafx.mjs, zone.mjs) and `updateToken` (move.mjs, hide.mjs and 8 more).
6. +300 ms: the fallback timer checks `seen(k)`; hide.mjs's `reviewAll` timer (also 300 ms).
7. Meanwhile `chargeMovement`'s `c.update` lands on every client -> `updateCombatant` -> the bar and the banner count down or close.

### 2.3 Where two of them do the same or conflicting work

**T1. Two charging routes, different prices [V].** `preMoveToken` #2 prices with `movedLeg` + `ownLeg` + `legSquares` + `creaturesOnPath`/`extraCost` + `diagonalStep`, and enforces Movement limits, noFarther, lineTo, blocking, Evade's squares, off-turn squares. The fallback (`2581-2599`) prices with `ownLeg` + `legSquares` only: **no diagonal count carried (`par` not passed), no creatures' Difficult Terrain, no refusal of any kind, no off-turn limit.** They are deduped by `handled`: token id + rounded destination, 3 s (`1871-1874`). The fallback only runs when #2 left without marking: it threw (the `catch` at 2577 logs and lets the move through), or Foundry sent an update with no `preMoveToken`. **[I]** In V14 every x/y update goes through `preMoveToken`, so the fallback is in practice an "on error, charge something" path that hides exceptions in the main route. The header comment at `1870` ("Two routes so one of them always works") and at `2418` describe V13-era doubt, not a current need.

**T2. The charge is fire-and-forget with read-modify-write on flags [V].** `2573-2577` starts `chargeMovement` inside an un-awaited async block; `chargeMovement` reads `evadeMove/freeMove/moveLeft` (`366`), computes, then `await c.update` (`390`), then `setAP` (`401`) as a second write. There is no queue per combatant. A second piece arriving before the first write returns (Foundry splits a movement with waypoints into several updates: the code itself says so at `2485-2487` and `moment.mjs:1623`) reads the old flags: **both pieces can spend the same free squares, or both can buy an Advance** **[I]**. The refusals at `2552-2562` (Evade squares left, off-turn squares) read the same possibly stale flags. With an open Trail there is one more `await import` before the read (`2574`), widening the window.

**T3. Five implementations of the cost / blocking rule [V].**
1. `hardStep` (`528-571`): what Foundry's ruler shows.
2. `preMoveToken` #2 (`2476-2562`): what is charged.
3. The fallback (`2590-2591`): what is charged on the other route.
4. `moveRulesFor` (`2727-2786`): what the area shows and pathfinding routes by (shared by both: the one good example).
5. `chargeSquareProblem` / `chargePath` / `straightLineCosts` (`2014-2031`, `2893-2932`): Charge and the line Advance. Forced Movement has a sixth (`analyzePath`, `forcedDragPath`), which is fair: its rules differ.
Each reads "ignores terrain" its own way: `ignoresTerrain(doc)` = any truthy flag (`673`); the hook and `moveRulesFor` treat `"dt1"`/`"dt0"` as *not* ignoring (`2477`, `2734`); `creaturesOnPath` gets `cutThrough` only.

**T4. `checkUnthreatenedEffects` runs twice per move [V]**: from `moveToken` (2429) and from `updateToken` (2435), each a full scan of every token's effects on the active GM. The `endingUnthreatened` set (`2131`) exists to stop the double delete this causes. Harmless but wasted; its two calls also judge with different positions (the movement's destination vs the changed x/y).

**T5. Three independent "before the move" snapshots / refunds [V]**: `snapshotMoveUndo` (`2198`, for Ctrl+Z), `moment.mjs:1615-1617` (`moving`, for Move back), and the banner's own `info()/restore()` (`1064-1065`). `undoLastMove` (`2298-2315`) and `moment.mjs moveBack` (`1052-1061`) each carry their own copy of the `revertRecordedMovement` guard. moment.mjs's snapshot is "before" only because move.mjs's hook is registered first and its charge has not written yet **[I]**: an ordering accident, not a contract.

**T6. `twod12Forced` means two things [V].** It marks Forced Movement, and it is also the "the system moved it, don't charge again" switch for a creature's *own* Charge and line Advance (`moveThrough`, `1607`; `runCharge`, `3192`). v0.0.726 added `twod12Willing` to undo that for Hide only (`hide.mjs:215`). Every other reader still sees a Charge as forced: `moment.mjs:1617, 1625` skips the movement moment when `forced`, and nothing else calls `moveMoment` for a Charge (`grep moveMoment`: only `actions.mjs:2074` for Stand). **So a Charge, and Lay on Hands' line Advance, offer no movement Reaction (leaving a Reach), although the book's table (Chapter 3, `03-movement.md:124`) lists Charge as a Move Action that moved and left its square.** Verified in code; whether a playtest saw it is unknown.

**T7. Tests keep one handler per hook name [V].** t26, t30, t92, t349 stub `Hooks.on` as `handlers[n] = f`: they test whichever `preMoveToken` (and `refreshToken`) was registered **last**. The suite therefore depends on the pipeline hook being registered after the Alt-drag hook. Any reorder silently points those tests at the wrong handler.

### 2.4 Cross-client race: Sneak's last squares **[I]**
`hide.mjs:212-217` keeps Hide on a move only while `sneaking` is set **and** `freeMove > 0`, and its comment says the squares "are charged 300 ms after the move, so its own squares still count". That is true only of the fallback route. On the main route the charge's `c.update` is sent from `preMoveToken`, *before* the token's own update, so on the GM's client `freeMove` may already be 0 when `updateToken` fires for the move that used Sneak's last square: Hide would end on a legal Sneak. Which update arrives first depends on the number of awaits in each: a race. Worth one Foundry check (Sneak exactly its full distance in one drag).

---

## 3. Shared mutable state

### Module-level in move.mjs **[V]**

| Line | State | Written by | Read by | Note |
|---|---|---|---|---|
| 36 | `limitCache` (token id -> limits, 200 ms) | `moveLimitsOf` | `hardStep:563` | The hook deliberately bypasses it (`readMoveLimits`, `2494`). Never cleared on an effect change: up to 200 ms stale, ruler only |
| 337 | `setupLogName` | `setSetupLog` (setup.mjs:101) | `chargeMovement:381` | A global "current Action" for the log; wrong if two creatures' movements overlap |
| 455 | `rulerCountsDifficult` | `installDarknessCost:657` | `extraCost:458` | Changes what the hook adds; depends on what Foundry let be patched |
| 527 | `bigMode` (token id -> "tl"/"center") | `hardStep:539-540` | `hardStep:541` | Learned from a drag's first step; never cleared; a guess kept per token |
| 718 | `looseId` | `looseMove`, `clearLooseMove` | `updateToken:2432` | |
| 923 | `freeBar`, `moveAskSeq` | `freeMoveBar`, `moveBanner.add` | undo refresh (`2238, 2244, 2348`), hud.mjs via `dataset.askKey` | DOM node as state |
| 1009 | `moveBar`, `lastBar` (2.5 s grace) | `moveBanner` | `chargeMovement:404`, `snapshotMoveUndo:2215`, `undoLastMove`, `endMoveFor`, `closeMoveLine`, `evadeToAdvance` | Client-local: only the mover's client has it. `lastBar` is a timer papering over update order ("its last drag's update comes after") |
| 1871 | `handled` (key -> time, 3 s) | hook `2446, 2563`; fallback `2593`; undo `2298` | fallback `2589` | T1 |
| 2085 | `dragGfx` | Alt preview | `refreshToken` #1 | |
| 2131 | `endingUnthreatened` | `checkUnthreatenedEffects` | same | T4 |
| 2175 / 2615 | `dragRangeId`, `rangeGfx` | `refreshToken` #2, `showRange`, `clearRange`, `clearDragRange` | same | One overlay with two owners: `clearRange` (2616) also resets `dragRangeId`, and `refreshToken` #2 has a special case for "an area someone else drew" (`2389`) |
| 2193-2194 | `moveUndoStack`, `undoingTokens` | `recordMoveUndo`, `undoLastMove`, `clearMoveUndo` (also moment.mjs:1050, combat.mjs:191 via `closeMoveLine`) | hooks `2422, 2447, 2583, 2589` | Client-local: a GM can't undo a player's drag and vice versa |
| 2933 | `chargePick` | `openChargePicker` | hook `2547` | |

### Combatant flags (`flags.twod12.*`): the real shared state **[V]**

| Flag | Writers | Readers outside move.mjs |
|---|---|---|
| `evadeMove`, `freeMove`, `moveLeft` | move.mjs (`390, 847, 992, 1003, 1053, 1095, 1127, 2330, 3195`), combat.mjs:192, 480, moment.mjs (Move back), setup.mjs | carousel, turndock, hide (`freeMove`), sitframe, trail |
| `diagPar` | `390, 852, 2330`, combat.mjs:480 | pathfind.mjs |
| `ignoreTerrain` (`true` / `"dt"` / `"dt1"` / `"dt0"`) | `853, 854, 2540`, unset at `390, 992, 1053, 1095, 1127`, combat.mjs:192, 480 | none (4 encodings, 5 readers inside move.mjs) |
| `passEnemies`, `noFarther`, `lineTo`, `charge`, `offTurnAt`, `stowAfter`, `thenMove`, `trail` | move.mjs, actions.mjs, combat.mjs, trail.mjs | sitframe, actions, hud, enclog |
| `sneaking` | `856-857`, hide.mjs:231 | hide.mjs:189, 217; moment.mjs:344; `showRange:2836` |
| `advOwn`, `advInteract` | `390, 2330` | combat.mjs |
| actor flag `stillMove` | setup.mjs | hooks.mjs:122 (not move.mjs) |
| update options `twod12Forced` / `twod12Willing` / `twod12Undo` / `twod12Lean` | move.mjs, inline.mjs:933, combat.mjs:558, checkrecipes.mjs:50, moment.mjs:1061, lean.mjs | hide, moment, areafx, lean (T6) |

**The reset is written seven times with seven different lists [V]**: `390` (Evade ended: ignoreTerrain, passEnemies, noFarther), `992` (ignoreTerrain, passEnemies), `1053` (the banner: + moveLeft only for a drag), `1095` (`endMoveFor`: + moveLeft, noFarther, lineTo; **not** charge), `1127` (`endMovement`: + charge, noFarther, lineTo; **not** moveLeft), combat.mjs:192, combat.mjs:480 (turn start). None clears `sneaking` or `trail`. Which flags survive the end of a movement depends on which button ended it.

`grantFreeMove` writes its state as up to 8 separate awaited `setFlag` calls (`847-857` and after), not one update: every client sees the squares before it sees `ignoreTerrain`, `passEnemies` or `sneaking` **[V]**; a fast drag or a GM-side hook in that window reads a half-set movement **[I]**.

---

## 4. Dead or duplicated code; history comments

**Counts [V]:**
- 361 lines of move.mjs (10.7%) carry a version note (`v0.0.NNN`), naming **120 different versions**. 112 lines quote Lucas, a playtest or a checklist. 663 lines are comment-only (19.6%).
- 119 lines are longer than 200 characters; the longest is 605 (line 390: one `c.update` with six conditional spreads and a trailing history note).
- 16 places stack a `/** ... */` block on another with no code between them: the function the first block described was moved away. Examples: `339` ("Pure (v0.0.631): a movement's cost on a square grid" sits above `payMove`; its function `wholeCost` is at 358); `468-476` (two blocks for `hardStep` and `hardStepCost` above `clumsyIn`); `1891-1892` ("The straight line of a Charge" above `creaturesInReach`; `chargeLine` is at 1996); `2873-2874` (the `chargePath` block above `chargeAims`).
- 122 `catch (e)` blocks, most swallowing silently; 25 `await import(...)`.

**History instead of behavior (examples) [V]:**
- `1870`: "Two routes so one of them always works" (T1: why, and when the second runs, is not said).
- `2418`: "Foundry V13+/V14: ... hook both moveToken and updateToken" (the double `checkUnthreatenedEffects`, T4).
- `2558-2561`: four lines narrating v0.0.541, v0.0.599, v0.0.533, v0.0.589 and v0.0.468 above code that now adds nothing for the case they describe ("v0.0.533 added 1 a step ... v0.0.589: nothing added for it").
- `1019-1024`: `moveBanner`'s doc describes "ONE chat line ... changed when it ends"; movement chat lines were removed in v0.0.418 (`410`). `moveLine` (`1013`), `VERB`, `NOUN` survive only for test t(1).
- `5-6`: the file header describes v0.0.414's two jobs; the file has ten.
- `hide.mjs:214`: "charged 300 ms after the move" (true of the fallback only, section 2.4).
- `454-455`, `607-611`: "Two places are tried ... If Foundry has neither" (V13 discovery code; `adoptCostFunction`'s five attempts and the `hints` dump at `645-655` are a probe for an unknown Foundry, kept after V14 became the only target).

**Dead or redundant [V]:**
- `moveLine`, `VERB`, `NOUN` (above). `chargeAim` (2890), `chargeLine` (1996), `isDrifting` (709): tests only.
- `1148`: `const { sysLine } = await import("./sysmsg.mjs")` shadows the static import on line 8. `1145`: `game.socket.emit("system.twod12", ...)` beside the `SOCKET` constant (56). `926`: `freeMoveBar(c, kind, text)` reads its 4th parameter through `arguments[3]`.
- `DIRS` (69) and `NEIGH` (2618): the same eight directions twice.
- `2600`: the `reloadWeapon` socket handler lives in `registerMovement`.
- `moveToken` (1618, a function) shares its name with the `"moveToken"` hook; `chargeMovement` ("charge" = make pay) sits beside twenty "charge" = the Charge Action names.
- The Immobilized test `hasCore(a, "forcedMoveLock") || rulesOfType(a, "limits").some(x => x.rule.cantWillinglyMove)` is written out 3 times (`837`, `2182`, `2459`).
- `openChargePicker` (246 lines) and `pickStraightLine` (176) are the same picker twice: both build the same bar, hover, tie flip, target hook and confirm (`pickStraightLine`'s own comment: "Reuses Charge's straight-line tool").
- `undoLastMove` snapshots `passEnemies` (`2225`) but never restores it (`2325-2336`): undoing the last square of a Tumble's Evade brings back the squares without the pass. `charge`, `lineTo`, `sneaking`, `trail` are not snapshotted at all. **[V] in code; effect [I].**

---

## 5. Backlog bugs traced to the tangles

`foundry/foundry-backlog.md` names move.mjs on 24 lines; `archive/backlogs/foundry-backlog-to-2026-12-09.md` on 27 more (not read item by item). About 66 ticked items mention a drag, the ruler, pathfinding, undo, the movement area, Difficult Terrain, diagonals or squares left.

| Backlog line | Bug | Tangle |
|---|---|---|
| 415 (v0.0.541) | "The Advance's counter and the drag's ruler disagree on Difficult Terrain" (ruler 11 (+6), charged 5 of 6) | T3: hardStep vs the hook |
| playtest 20 (v0.0.599, comment at `2482`) | The Grave Wisp through the ford: ruler 11 (+6), Advance counted 4 | T3 + reading `pending` instead of `passed` |
| 386 (v0.0.589) | An Evade through an ally: ruler 3 for an Evade 2, "starts another Advance" | T3 (ruler vs rule) feeding T2's auto-buy |
| playtest 11 (v0.0.532, comment at `2802`) | "The Advance area isn't clear anymore ... allies being difficult terrain"; second diagonal not counted after a drop | T3 (area vs hook); `diagPar` carried in one route only (still missing in the fallback, T1) |
| 302 (v0.0.631) | Grave Wisp "moved 6, then not enough AP", strip "Move 5.74 sq" | T2: a fractional price silently bought an Advance |
| 207 (v0.0.716) | Dead tokens: "8 sq (+8)" for 5 squares; the highlight not following the line | T3: fixed in 3 places (`deadTok`, corners.mjs, pathfind.mjs) |
| 268 / 417 | Pathfinding: "shows 11, can be 7" | Solved the right way: one rules object (`moveRulesFor`) |
| v0.0.468 (comment at `535`) | A Large token paid nothing on the ruler | T3 + `bigMode` guessing Foundry's step shape |
| 134 (v0.0.726) | "it didnt remove hidden when moving without sneak" | T6 + `sneaking` flag with no single owner |
| 52 (v0.0.756) | Prone could be dragged off-turn / after a mid-turn Prone | Refusals living in the hook closure, the area deciding separately (`dragRangeSquares`) |
| 256 (v0.0.693-694), 199, 384 | Charge "pathfinding problem"; Lay on Hands' line dragged anywhere | T3 copy 5: the Charge's own rules, then a second picker cloned from it |
| 173 (v0.0.793) | Speed read at the movement's start | The state being 3 flags with 7 reset sites |
| v0.0.497 (comment at `2302`) | Undo reverted the whole turn's history | T5 |
| v0.0.277 (`moment.mjs:1623`) | A split movement lost its moment entry | T2/T5: per-piece state in a client-local map |
| 81 (open) | "the Advance's end of an armed Effect is not awaited before the move's Reactions" | T2: the un-awaited charge (`383`) |
| 174 (open) | Tumble doesn't stop the token before the creature it failed against | Needs a pipeline that can cut a move; the hook can only refuse or accept |
| 402 (open) | Should the area update at a waypoint? "the code behind several of this list's movement bugs" | T3/T2 |
| 848 (open) | Elevation in movement cost | Would have to be added to 5 cost copies |
| 932 (open) | Collision damage skips reductions | Section H applies damage itself (`pushOne`), outside the damage moment |

**Looks broken now, not in the backlog (found by this audit):**
1. **Cuir Bouilli's "dt1"/"dt0" [V in code, effect I]:** `hardStep:531` returns the bare step whenever `ignoreTerrain` is truthy, and `"dt1"`/`"dt0"` are truthy. So `ownLeg` and Foundry's wrapped cost both report no terrain, `priced.terrain` is 0, and neither the "first square free" branch (`2540`) nor the "Evade can't enter Difficult Terrain" refusal (`2541`) can fire for this system's own Difficult Terrain: the Evade pays nothing extra on every square, while the area (`2772`) shows first square free, then 1 more. The fallback has the same reading (`2591`).
2. **A Charge and the line Advance offer no movement Reaction** (T6).
3. **Sneak's last square may end Hide** (2.4), and **undo drops `passEnemies`** (section 4).

---

## 6. Proposed split and single pipeline, in small steps

Target layout (all in `module/move/` or flat `move-*.mjs`; `move.mjs` stays as a re-export facade until the last step, so the 12 importers and the 119 tests keep working):

| File | Holds | From |
|---|---|---|
| `forcedgeo.mjs` | Pure Forced Movement geometry | B |
| `movepay.mjs` | Pure: `payMove wholeCost oneSquareApart legSquares movedLeg hardStepCost extraCost clumsyIn diagonalsOn diagonalStep dragBlockedBy advanceBlockedBy` | parts of C, D, H, O |
| `movestate.mjs` | **The only reader and writer of the movement flags**: `readMove(c)`, `grant`, `spend`, `end(c, why)`, `snapshot/restore`; one per-combatant queue | C, G, M, the 7 reset sites |
| `moverules.mjs` | **The one cost / blocking model**: `moveRulesFor` extended to answer a step (`stepCost`, `canEnter`, `canEnd`), used by the ruler, the hook, the area, pathfinding and the Charge | D, E, J, O |
| `rulercost.mjs` | Installing the cost into Foundry (V14 only) | D |
| `movedrag.mjs` | `registerMovement`: one `preMoveToken` -> `planMove()` (pure: refusals + price) -> queued `spend` | N, J |
| `moveundo.mjs` | Undo stack; shared with moment.mjs's Move back | M |
| `movearea.mjs` | `showRange`, drag preview, reachability | O, K's preview |
| `movebars.mjs` | Free-move bar, banner, end movement | G |
| `forcedmove.mjs` | Push / Pull / Slid / Reposition flow and UI, Alt-drag | H, K |
| `chargepick.mjs` | One straight-line picker for Charge and line Advance | P |
| `distance.mjs` | `squaresBetween`, `rangeBand` | O |
| (to `effects`/`bonus.mjs`) | `checkUnthreatenedEffects` | L |

Steps. Each is one version; "Node" = what the suite can prove; "Foundry" = what only Lucas's drag can.

| # | Step | Risk | Node gate | Needs Foundry |
|---|---|---|---|---|
| 0 | Build the packs; get 537 green. Add a hook harness test that keeps **all** handlers per hook (replace `handlers[n] = f` in t26, t30, t92, t349) and drives a drag through every registered `preMoveToken` in order. Add tests for the fallback and for two pieces in a row. | None (tests only) | The new tests | No |
| 1 | Comments only: delete history notes that no longer describe the code (they stay in the changelog), fix the 16 orphaned doc blocks, one header per section. No code change. | Very low | All green; the 86 text-reading tests show which strings are pinned | No |
| 2 | Move pure geometry (B) to `forcedgeo.mjs`, re-exported from move.mjs. | Low | t-tests of B unchanged (they import from move.mjs) | No |
| 3 | Move pure pricing to `movepay.mjs`; `squaresBetween`/`rangeBand` to `distance.mjs`; re-export. | Low | Same | No |
| 4 | Move L (`checkUnthreatenedEffects`) out; call it from `updateToken` only (ends T4). Move `reloadWeapon`'s handler to inventory. Remove `moveLine`/`VERB`/`NOUN`, `chargeAim`, duplicate `NEIGH`, the redundant `sysLine` import. | Low | Tests that named the removed exports are deleted with them (say which) | One check: Pressed ends when its source walks away |
| 5 | Extract the hook's body into a **pure** `planMove(facts) -> { refuse, why, squares, par, logs }`; the hook only gathers facts and acts. Behavior identical. Rewrite the "wired in preMoveToken" text tests (t399, t513 and the like) to call `planMove`. | Medium (the 135-line closure moves) | New `planMove` tests replace source-regex tests: **this is where coverage gets real** | A normal Advance, an Evade, a refused move |
| 6 | `movestate.mjs`: one `end(c, why)` replacing the 7 resets; one `grant()` writing a single update (replaces 8 `setFlag`s); `ignoreTerrain` becomes a single reader `terrainMode(c)` returning `"all" / "dt" / "firstFree" / "firstUsed" / null`, used by hardStep, planMove, moveRulesFor (fixes the "dt1" finding). | Medium | Pure tests of `end`/`grant`/`terrainMode` | End movement, Advance instead, a Crawl, Cuir Bouilli's Evade |
| 7 | A per-combatant queue around `spend` (ends T2); `planMove` reads state through the queue's latest value. Delete the 300 ms fallback and `handled` (V14 always gives `preMoveToken`); the `catch` in the hook now **refuses the move and warns** instead of letting it through uncharged. | **High** (changes when things are charged) | The step-0 two-pieces test; a thrown-error test | A drag with waypoints, a split movement, a second drag started fast, undo right after |
| 8 | One cost model: `hardStep` and `planMove` call `moverules.stepCost`; the Charge's `chargeSquareProblem` too. Drop `extraCost`/`rulerCountsDifficult` and `bigMode` if V14's step shape is fixed; reduce `adoptCostFunction` to the one way V14 accepts (`rulerInfo` in Lucas's world says which: ask him for that console line first). | **High** (ruler numbers) | Table tests: the same path priced by ruler, hook, area and pathfinding must agree (ally, Darkness, region, Zone, limit, Large token, dead token) | Ruler vs counter on the ford map; a Large token; an Evade past an ally |
| 9 | Replace `twod12Forced`/`twod12Willing`/`twod12Undo`/`twod12Lean` with one option `twod12Move: "forced" / "own" / "undo" / "lean"`; hide.mjs and moment.mjs read it (fixes the Charge's missing Reaction, **after Lucas confirms that is the rule**). Merge the undo snapshot with moment.mjs's Move back. | Medium-high (5 modules) | Pure classification test | A Charge past an enemy's Reach; Sneak's full distance; Move back; Ctrl+Z |
| 10 | Merge the two straight-line pickers; split bars, area, forced flow into their files; move.mjs becomes the facade, then importers are pointed at the real files and the facade is deleted. | Medium (UI) | Text tests updated | Charge, Lay on Hands, a Push of several |

**What the Node tests cover today [V]:** 119 tests import move.mjs and cover nearly every pure export (98 of 105 named in some test). `chargeMovement` is exercised by 3 tests (t24, t27, t547); `registerMovement` by 5 (t26, t30, t88, t92, t349), of which 4 see only the last handler per hook. **86 tests assert on move.mjs's source text** ("wired:" checks): they prove a string exists, not that the drag works, and they are what makes moving code noisy.

**Not covered (needs a live drag) [V]:** hook order between move.mjs, moment.mjs, lean.mjs, hide.mjs; Foundry splitting a movement into pieces; whether the cost wrapper installed and which shape Foundry passes it; preview tokens and `refreshToken`; `revertRecordedMovement`; two clients (the GM-side `updateToken` vs the player-side charge); every bar and picker; sockets for a non-owner's push.

**Decisions only Lucas can make before steps 7-9:** (a) is a Charge's movement meant to offer movement Reactions (the book's table says it is a Move Action)? (b) when the pipeline throws, refuse the move or let it through uncharged? (c) keep Ctrl+Z client-local or let the GM undo a player's move?
