# Bugs found by the tests of group H

## 1. A condition disc covers the picture of the token beside it (fixed on this branch)

- The test says (grit-bars, step 5): "Beside the orc, no disc covers the orc's picture."
- What the code did (v0.0.885 to v0.1.80): a disc that lies on another token went among the tokens' pictures at its own token's `sort` + 0.5. Foundry draws the pictures by elevation, layer, then `sort`. So the orc was free only when its `sort` was higher than Durgan's: put on the map after him.
- **With the same `sort` the orc was covered in both orders:** the disc's 0.5 is over the orc's 0. That is every token a script or a macro makes (they all get 0), so also the live tests' own. One dropped by hand from the sidebar likely gets the highest `sort` + 1. A creature higher up covered one lower down, whatever their `sort`.
- Where: `foundry/twod12/module/tokenhalo.mjs`, `HALO_OVER` and the end of `place()`.
- The fix: such a disc stands one layer under the tokens (`sortLayer` - 1: still over the tiles, 500, and the drawings, 600), at the lowest elevation among its own token and those it lies on (`haloUnder`). A disc that lies on none is over the frame, as before.
- Seen headless: `node foundry/twod12/tools/tests/checklist/grit-disc-order.mjs` (red in 4 checks with the old code, green now). Live: `grit-bars#5.beside` (same `sort`), `#5.last` (Durgan over the orc), `#5.up` (Durgan 5 up).
- What it costs: the disc goes under its own token's picture too. It stands outside that token's square, so it shows whole, unless the picture is drawn larger than its square. Beside a creature under a bridge (a tile higher than that creature), a disc that lies on it is under the bridge too.
- How sure: the numbers the code writes are certain. Foundry's order of drawing and the `sort` it gives are from what is known of its code, not read here: the live parts show it.

## For the lists, not bugs

- grit-heal, step 2: the Do leaves out that Durgan must also miss Resolve. With his Resolve whole there is nothing to split and no "Change the split" (healwin.mjs healWinHtml `sides`; so since v0.1.58, and right by the book). Corrected in by-code-h.md.
- grit-bars, step 6: "click a bar" on its middle falls on the number, which opens the edit window (healthshape.mjs, `hpnum`; as before v0.1.58). The text now says "beside its number".
- t637.mjs reads only `recipes-[a-f].mjs` for the tests that check nothing headless. None of group H needs it; groups g and i may.
- For Lucas: the bars' red and Classic's blue on the empty track are under 3 to 1 (Modern red 2.8; Classic red 2.2, blue 2.1, green 2.7, its shine counted). The pale line at a bar's end is over 3 everywhere, so the length can be read; the colors are his picks and nothing was changed.
- grit-heal, step 2: "use a Rally Point" is Steel Yourself for 1 AP, then the Rally button on its card. A click on a coin of the sheet only sets how many are left (actor-sheets.mjs setRally).
