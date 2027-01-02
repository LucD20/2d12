# Notes on recipes-i.mjs

22 parts: 19 auto, 3 looks (one for Modern, one for Classic, one for Light). Nobody else is needed.

## On the bench

`node smoke.mjs --only recipes-i.mjs`: 22 PASS since v0.1.89. With v0.1.86's style sheets it gives the reds of Lucas's run of 2027-01-01 with the same numbers (an empty tick box 1.09, 1.23; a slider's thumb; the journal's window): the bench now has what that report said of V14.368.

**The rest says little about Foundry:** the bench has no page of Foundry's, so `_bench-i.mjs` draws a stand-in (its ids and classes are those of core.css, look-classic.css section 37 and coreui.mjs, after `gallery/looks/core.mjs`) under `gallery/looks/core-foundry.css`. It shows that the recipes read what they say, and that a wrong color turns them red. Each name this Foundry doesn't have ends as BROKE with its name and its selector.

- `_bench-i.mjs` makes its own cascade: Foundry's sheet counts nothing against ours (a lower layer), and a background or a border said by one variable is worked out. It takes the table's own border out of core-foundry.css, whose color is a name of the gallery's.
- It is as awkward as V14 may be: the tests' scene is in the folded part of the list, the bars are at a quarter of their strength, the HUD hides Foundry's hotbar again once, an empty tick box is a letter in one color with no edge (as a V12 copy of Foundry's sheet has it), a field is off, one is read-only, one is on a hidden tab, one slider's variable is no color.
- `smoke-rects-i.json` gives the sidebar, the players and the hotbar a size.

## Broken on purpose

Each of these changes to the system, made in this tree and taken back, turned the part named red (30 tried with the first version, none stayed green; after the review's changes 12 of them were tried again, all red):

- core.css: what is on a band and not bronze (modern#1, switch#1); blue-black controls (modern#1, #1.2); the scene's line purple (modern#1.2); a line of 4 px (modern#1); the players' box purple-grey (modern#1.3, classic#3); parchment, a dim time, letters of 9 px (modern#2); no bronze line, dim hints, every tab filled, every button filled, an orange slider, a dim page (modern#3 to #3.3, classic#1.3); its @scope without an edge (modern#4); the menu's entry unlit (classic#2); a dim tick (modern#3); a black message box (classic#3).
- look-classic.css: what is on not bronze (classic#1); a head with no leather, no bronze rim (classic#1.2, #1.3, #2); the players' box with no bronze, purple tools (classic#3); the line with the sidebar closed, no line beside the list (classic#4).
- tokens.css: a dark panel on Light (switch#1 to #1.4). theme.mjs: messages dark on a light table (switch#1, #1.3), messages that don't go back, a switch that does nothing at once (switch#2). A rule that marks our sheet and card (modern#4, switch#2).

The review's changes, each undone or broken in turn:

- the scene list left folded: modern#1.2, classic#1, switch#1, #1.3 and #2 BROKE, the rest of each part still read. The hotbar not looked at again: modern#1.3, classic#1, switch#1 and #2 BROKE. The bars left faded: modern#1, #1.3, classic#1, #3 red;
- disabled, read-only and hidden fields read: modern#3 red. A slider's value read by `t.rgba` alone: modern#3.3 falsely red. An orange `--range-fill-color`, a dim accent: #3.3, #3 red;
- sizes read by `changed()` when only a width differs: modern#4 and switch#2 falsely red (as it is now, green). No players' box, no writing tools: classic#3 BROKE with the name, the other half read. Writing tools whose letters alone change, a dark picture with light words: switch#2 red;
- core.css without its rule for an empty box: modern#3 and switch#1.2 red, also with no empty box on the tab. A dim tick: modern#3 red.

Never seen red: "the same elements in both readings", "it is off within 3 seconds" (a slow switch), another entry of the menu as before once the mouse has left (it was red once, by a fault of the bench). Each reads one value, stated in the recipe.

## What isn't a full proof

- The limits are stated in the recipe (`kind`, `bronze`, `dark`, `light`). A picture behind a word can't be measured: the note says so. In Classic only a window's head has one, and `readable` counts the color under the leather.
- Faded bars: worked out from the two fills and the opacity (0.5, and `--ui-fade-opacity` if this Foundry says one); the check's label says so. The bars aren't seen fading: `still()` holds them at full strength while they are read, and lets go at the part's end.
- An empty tick box: what is read is the letter, the edge or the fill that shows most, 3 to 1. V14.368 draws the letter U+f0c8: solid (700) in the dark, an outline (400) in the light; core.css makes it the outline in both. With no empty box on the tab, a ticked one is turned over for the reading (no event, so nothing is saved) and back. A box that the browser draws by itself is a note.
- `changed()` reads no width or height: a word in another font is wider, its parents too, and its neighbours move. A size that core.css set in our windows would not be seen here; t804 checks that core.css sets none.
- One roll in Modern and one in the switch's test, read again by the later parts. The looks show a line and a whisper, no roll.
- A slider's track and thumb can't be read by a script. The part reads `--range-fill-color`, `--range-thumb-background-color`, `--range-track-color` where the element has them (the thumb's name is V14.368's, by the report of 2027-01-01; none is asked for), else the accent. A value that is no color is a note.
- Foundry's hotbar is hidden while the HUD holds the macros (the default). The parts take the class `twod12-hot-docked` off `<body>` to read it, and put it back. What he sees at the bottom of his screen is the HUD's own bar.
- "Both look as they did in v0.1.59": read as "styling Foundry's interface changes nothing in them" (the class on `<html>` on and off). The sheet itself has changed on purpose since. A word that has no ink or font of its own took Foundry's and takes ours: a note counts them.
- core-ui-switch#2 writes the real setting, in Modern and dark. Light with the switch off, and Classic, aren't read.
- Modern on Light is measured, not asked: the Light question shows Classic.
- `t.hover` copies the page's `:hover` rules; the real mouse isn't moved.
- A window popped out of the page is only in the headless test.

## Assumed

- `ui.chat.processMessage` reads a typed line (`/w gm`, `/r`), `game.settings.sheet` is Configure Settings, `ui.context` is the open menu, a right click's `contextmenu` event opens it.
- An actor in the sidebar has `data-entry-id`; a sidebar's tab `data-action="tab"`; an entry of the menu is an `li`. The tests' scene is in the scene list while he views it.
- What is on carries `aria-pressed="true"`, `.active` or `.view`, as look-classic.css has it.

## Bench

`recipes-d.mjs` and its own `_bench-d.mjs`: its `onBench()` looks for "the bench" in `game.version`, which now says "a stand-in", so that dress never runs. Not touched. `t637.mjs` looks for a test's recipe in recipes-a to -f only.
