# The Classic look (2026-12-22, mockup only)

Lucas, after the painted sheet's second pass: "Do that, get A and borrow B's best parts. I think I will make this an alternative version." The system would have two looks: Modern (today's) and Classic (this one).

- `index.html`: Modern and Classic side by side, dark then light; close-ups; Smite's chat card; the part of the HUD that can be drawn; three candidates for Body's icon; what the choice would switch. `compare.jpg`: the four sheets side by side.
- `classic.mjs`: the look's CSS for the sheet, the chat card and the HUD. `kit.mjs` and `icons.mjs` are copies from `../painted-sheet/` (a calmer corner for the slim edge; the Body candidates). `contrast.json`: every text against the pixels under it, and the blocks' heights.
- `node build.mjs` rebuilds everything (about 15 seconds). The sheet is `sheet.html` (a copy of painted-sheet's); the chat card is `../../gallery/gallery.html` and the HUD `hud.html` over `../hud3/built.mjs`, each with the look's CSS added.
- The HUD page's model is hud3's, written by hand for v0.0.441: it draws no AP marks and no cost buttons with today's stylesheets, in either look.
- Nothing is decided and nothing here is loaded by the system.

## Fourth pass (2026-12-22)

The HUD is drawn by the live code: `hud.html` + `hud.mjs` (hudview.mjs tokenBarHtml / partyStripHtml, pickbar.mjs, hudhotbar.mjs; made-up data), four states (`s=ask|entries|target|strip`). `hudsize.mjs` compares every HUD box between Modern and Classic. The sheet feeds the ten stat symbols (`statSym`; painted `STATS` in `icons.mjs` for Classic), Modern loads `../modern-symbols/css/s.css`. Body's icon is the torso; the candidates picture is gone. `hudprobe.mjs` is a quick look at the HUD states (`node hudprobe.mjs OUTDIR today|classic`).
