# Bugs found by the tests of group I (Foundry's interface)

Two probable, both about an empty tick box: the first is fixed here, the second isn't. Two doubts that only his Foundry or he can settle.

## Bug 1, probable, FIXED on this branch. An empty tick box was almost invisible in Modern

- What the test says: "The fields, tick boxes, sliders and tabs are easy to read."
- What the code did: `foundry/twod12/styles/core.css` section 4 gave every tick box `--checkbox-background-color: var(--ui-panel-2)` on a window of `--ui-panel`: **1.09 to 1** in the dark, 1.18 to 1 on Light. A V12 copy of Foundry's sheet draws the empty box as a letter `::before` in that color alone, with no edge.
- How sure: of the colors, very; that V14 draws the box as V12 did, probable (its style sheet isn't here).
- The fix: in Modern, a box (or a radio button) that is neither ticked nor disabled takes `--ui-mute`: 7.33 to 1 in the dark, 8.16 on Light. Ticked stays bronze (`--ui-gold`), disabled stays fainter (`--ui-faint`: 4.98 and 5.34). Classic's rules aren't touched.
- To see it: core-ui-modern#3 and core-ui-switch#1.2 (live), "a tick box on a window's panel" (core-ui-modern.mjs, core-ui-switch.mjs). Not seen in Foundry: if V14's letter is a full square, an empty box is a tan square (dark brown on Light) beside a ticked one in bronze.

## Bug 2, probable, not fixed. The same box in Classic, if V14 gives it no edge

- What the code does: Classic gives the box a well and a bronze `border-color` (`look-classic.css` section 37), but no border: that is Foundry's. If V14 draws one, all is well. If it draws none, as the V12 copy, what is left is the letter in `--ui-panel-2` on the well: 1.23 to 1 in the dark, 1.33 on Light.
- To see it: core-ui-classic#1.2 and core-ui-switch#1.4 are red on the bench, whose box has no edge; with an edge there, classic#1.2 is green. The live run settles it.
- Smallest fix, if it is red there: drop `html:not(.look-classic)` from the new rule in `core.css`, or give the color in section 37.

## Doubt 1. In Modern the scene that is on isn't bronze, though the test's text reads so

- What the test says: "the ones that are on solid bronze with a light icon, easy to tell even while the bars are faded", after naming the scenes among the bars.
- What the code does: `core.css` section 2 gives `#scene-navigation .scene:is(.active, .view)` the band (#32271e), a bronze line and lighter words. Its fill is 1.21 to 1 against another scene's (1.37 on Light), the same difference that Lucas found too weak on the buttons. In Classic it is bronze.
- By design as far as the notes go: `mockups/toggled-controls/notes.md` says "the scene tabs (left as today)", and v0.1.71 names the scene controls, the sidebar's tabs and the chat's buttons. The ledger has it as stale; the recipe checks the band and the line.
- Smallest fix, if he wants it: `background-color: var(--ui-btn-primary-bg); color: var(--ui-btn-primary-ink)` in that rule.

## Doubt 2. A slider keeps Foundry's own paint if V14 draws it by variables

- `core.css` sets only `accent-color` on `input[type="range"]`. If this Foundry paints a slider by its own variables (`--range-...`; their names are a guess, no note of ours lists them), the accent does nothing, and the slider takes what those variables point at. core-ui-modern#3 reads them where they exist, and is red when one is blue, purple or orange.

## Not the system's: the tests' own

- `foundry/live-tests/recipes-d.mjs` line 7: `onBench()` looks for "the bench" in `game.version`, but `_bench.mjs` says "14.371 (a stand-in)", so `_bench-d.mjs`'s `dress()` never runs. Only the bench's results are touched, never Foundry's.
- `foundry/twod12/tools/tests/t637.mjs`: the constant LIVE reads `recipes-[a-f].mjs` only. A test of groups G to I that checks nothing headless would fail there ("it checks nothing"). None of group I does.
