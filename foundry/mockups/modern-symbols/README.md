# Modern damage symbols (2026-12-22, mockup only)

Lucas: "mockup the subtype symbols but with the more modern style, so we can have a Modern/Classic version completely". Classic is the built painted set (`foundry/twod12/icons/damage/`).

- `index.html`: the 14 symbols drawn three ways (Solid S1-S14, Two-tone W1-W14, Line L1-L14) on dark and light, at 56 px and 18 px, with Classic under each; then each on the real sheet with Smite open, in damage lines and as the 12 type chips. `compare.jpg`: the four sets side by side.
- `sets.mjs`: the drawings (24 grid) and the colors; `text.mjs`: the page's words; `icons/` and `css/`: what `build.mjs` writes for the sheet (one folder per treatment and ground).
- `node build.mjs` rebuilds everything (about 10 seconds); `--page` skips the sheet pictures. `node look.mjs DIR` and `node zoom.mjs DIR` draw the check sheets (each symbol's box and ink; the 18 px pixels four times larger).
- `sheet.html`, `sheet.mjs`, `serve.mjs`, `frame.css` are copies from `../painted-sheet/`.
- Nothing is decided and nothing here is loaded by the system.
