# Brief for an artist of this batch

Draw painted 32 x 32 SVG tiles for Lucas's tabletop RPG, in the style he already approved. You own one file, `art-<id>.mjs`; touch no other file.

1. Read `foundry/icon-style.md` (the rules). Look at `foundry/mockups/icon-sheets/sheet-1.png` and `sheet-2.png` (the approved look, and the subjects already used).
2. Read `foundry/mockups/icon-sheets/shapes.mjs` (hands, boots, arrows, stars, the glow: import from `../icon-sheets/shapes.mjs`) and a dozen entries of `foundry/mockups/icon-sheets/art-1.mjs` (the format and the level of finish).
3. `briefs/<id>.json` lists every name to draw, with its card's text. Search `book/rules-src` (`grep -rn "### NAME" -A12`) when the text isn't enough to know what a card does. Never read `book/*.html`.
4. Write `art-<id>.mjs`: `export const GROUPS = [["Group title", ["Name", ...]], ...]`, `export const ART = { "Name": ["#light ground", "#dark ground", `svg`], ... }`, and, when needed, `LEAVES = [...]` (subjects that run off the tile on purpose) and `HEAVY = [...]` (a centred box with its weight to one side; few). ASCII only.
5. Run `node foundry/mockups/icon-sheets-2/build.mjs <id> --1x` from the repository's root. It centres each subject, checks it, and writes `sheet-<id>.png`. Fix every FAIL.
6. **Look at the sheet with Read, and look hard.** Judge each tile at 96 px and at 32 px: would a player who doesn't know the name see what it is? Redraw the weak ones. Do at least two full rounds of looking and redrawing. Crop and enlarge parts when unsure (write crops to your scratch folder, not here).

What makes one good: one large subject filling 70 to 85% of the tile, a clear silhouette, volume (a lit edge at the top left, a dark one opposite), a ground color that fits (an element's or a class's family color), little detail. What fails: a stick figure, a flat glyph, a letter, a generic arrow or plus sign, a cluttered scene, thin lines that vanish at 32 px, a thing that needs its caption. A human figure is hard to draw well: prefer a hand, a boot, an object, a head in profile, or a plain solid silhouette. No two tiles of your batch may look alike at 32 px, and none may copy one of the approved ones.

Report in under 150 words: the count, that the build passes, and the names you think are weakest.
