# Group B's live recipes: what stays open

13 tests, 72 parts: 69 auto, 3 look, none for a player. Every "script" claim of `ledger-B.json` has a part, and each test's main flow is walked by them. The eight "look" claims left are asked in three questions (the ledger's `asked` says where); four others became numbers (the ledger says "script" now: Heckle's question and the glance in Classic, the names and numbers beside the bigger pictures, the two arrows told apart).

## The three questions

- `n998-next-compact#1 look`: Classic, in a fight, all at once: the Down window, the panel "When is it offered?", the order over the HUD, the Order tab, the Combat tab. It answers n998, n993, n1014 and n1020.
- `n963-combat-window#1 look`: Classic, before the fight: the Initiative window with its creature lit on the map, the Combat window, the Combat tab. It answers n963 (steps 1 and 2) and n1029.
- `n956-token-size#1 look`: the figures in the HUD beside their tokens.

## After the first run in a real Foundry (2026-12-28, 14.368, system 0.1.24)

- Recipes that were wrong: Escape is an event of the page now (`emulateKeypress` makes none); "no text cut" over the HUD measures the letters (`cutLetters`), not the gem behind them; the order's edge is held against the macro bar when it is in the HUD; the party cards need characters with a player, so an empty world counts the two as owned; an SVG on the map is known by `resource.svg`.
- `stackPos` (where the Reactions window was dragged) is no setting of the settings window, so the runner's base keeps Lucas's own: n990 and n998 set it to `{}` themselves, and `n998#5` checks the window's height after a drag.
- Still open, and what the next run says: `n956#3.2` names what lies over the AP numbers of the strip (`over`), and clears Foundry's own notices first; `n963#3`, when the popped-out Combat window has no corner, says whether that window, the tab and its class are `resizable`.

## Red on the bench

Two benches were used. The plain one (`node smoke.mjs --only recipes-b.mjs`) has no Combat tab. The other is the same with what is listed under "Runner" added; there 53 parts pass, 18 FAIL and 1 is BROKE, each for want of a layout or a style sheet:

- `n987#1.2`, `n990#1.3`, `n993#1.2`: contrast, a frame, a font: no style sheet.
- `n987#3.2`: the red of "Use it anyway": no style sheet.
- `n990#1.2`: the gold line's color and height.
- `n998#2.2`, `n1014#1`: the blue of the numbers and of the pips, the diamond's turn.
- `n998#3.3`, `n998#4.2`: the icons' middle, the window's height against its lines: boxes of 0.
- `n956#1.2`, `n956#2.2`, `n956#3.2`: the pictures' size, fade and what covers what.
- `n941#5`, `n941#6`: the cards beside the pane, the strip at the top: boxes of 0.
- `n963#1.2`, `n963#2.2`: the top's parts, the bronze frame, the list that fills its window.
- `n1020#1.3`, `n1020#2`: the columns, and the × that the style sheet hides (the rest of `#2` holds).
- `n963#3` (the BROKE one): the bench's window has no corner to drag.

On the plain bench (34 pass, 24 FAIL, 9 BROKE, 5 SKIP) these are red or skipped too, only for what it lacks: `n998#1`, `#3`, `#3.2`, `#3.3`, `#1 look`, all of `n963`, `n1031#1` (its Combat tab checks), `n1032#1`: no Combat tab, no tooltip; `n987#4`, `n993#flow`: Foundry's question at a fight's end; `n1029#2`, `n990#3`: the map doesn't move when asked (`animatePan`); `n987#1`: pictures that load; `n990#4`: the map's canvas lies over the HUD there; `n993#4`, `n998#4.2`, `n998#5`, `n1023#1`: the Reactions window has no box.

None of the red parts shows a bug of the system. No certain bug is known in this group.

## Proof that they can fail

One mutation of each step of the ledger (51), in a copy of the tree, against the test's recipes: 48 go red. Three stay green on the bench: `n990#4` (the dock's place) and `n963#3` (the resizable window) need a layout, and `n1020#1` (the window waits for the dice) needs Dice So Nice.

## What Lucas decided (2026-12-28)

- `n1031#3`: Durgan's first turn after getting up begins with 3 AP (bugs-B.md, 1); the part checks it.
- An Action with one Version and too few AP says so in its window (bugs-B.md, 2); `n987-heckle-pick`'s headless test checks it.

## What the tests' texts got wrong

The eight "stale" lines of the ledger: the recipes test what the system does. Also: the Dying Table's roll has no animation of the system's own, so with Dice So Nice off its window has nothing to wait for (`n1020#1.2` checks that no dice are shown with it).

## Assumed

Checked in the public API (version 14): `Token#hover`, `#border`; `CombatTracker` with `renderPopout`, `popout`, its action `createCombat`; `Combat#endCombat` asks first; `TooltipManager#element`, `#tooltip`, 500 ms; `MainMenu#toggle`. Not found there, so the first run has to show it:

- a map's drawing keeps its shapes in `geometry.graphicsData` (`shape`, `lineStyle`, `fillStyle`, `holes`), also Foundry's own smooth Graphics. If not, the checks on rings, lines and arrows FAIL with an empty list, never PASS;
- Foundry's question at a fight's end has a button with `data-action="yes"`;
- a right-click on `#sidebar-tabs [data-tab="combat"]` pops the tab out; if not, `renderPopout()` is called and the report says so;
- the tooltip answers a `pointerenter` made by a script;
- `.window-resize-handle` takes pointer events; if not, `setPosition` is used and the report says so;
- a token moved by `update({ x, y }, { twod12Move: "forced" })` passes that option to the movement's hooks, as the system's own code expects.

## Runner

What had to be worked around in runner.mjs:

- cleaning up after a test ends its fight, and the system then asks how the encounter ended ("The encounter ends"). `closeAll` has run by then, so that window waits into the next test, where `t.window("pickwin")` finds it. Every setup here closes it first (`strays`). `clear()` should call `closeAll` again after `sweep()`: other groups' tests can meet the same window;
- `t.combat({ begin: false })` always gives everyone an Initiative (`init: { name: null }` too): n1029 writes `null` over it, n963 makes its fight with the tab's own New Encounter.
- `t.fight` doesn't know a fight that the page's own button made: n963 reads `game.combat`.

The bench (`_bench.mjs`) lacks: a docked Combat tab (`B.tracker()` is there, nobody calls it), `ui.combat.renderPopout`, Foundry's question in `endCombat`, `canvas.animatePan` that pans, `window.dispatchEvent` (the runner's `closeAll` throws there when a question's bar is open), the hook `createCombatant` for a fight's creatures, `game.tooltip`, `img.naturalWidth`; and `#board` is the page's last element, so it covers the HUD. These were added from outside to prove this file, without changing it.
