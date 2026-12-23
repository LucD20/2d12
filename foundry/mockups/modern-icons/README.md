# Modern sheet icons (2026-12-23, mockup only)

Lucas: "I am not a fan of the current modern sheet icons, specially the tab cons, they arent very clear. Mockup a few different icon sheets in fable."

- `index.html`: today's tab bar and four sets (A Solid, B Two-tone, C Heavy line, D Badge), dark and light; then each set's 12 tabs and 10 stat symbols at 48 px and at the sheet's size, numbered A1 to D22, on Aveline's sheet and as the Orc Warrior's tab bar; last, set A with each tab's name under its icon.
- `compare.png`: the first part of the page at 2x.
- `sets.mjs`: the drawings (24 grid; ink is `currentColor`, the bronze part is `--acc`) and the line saying what each shows.
- `node build.mjs` rebuilds everything (about 15 seconds; needs Playwright); `--page` keeps the sheet pictures in `shots/`. It prints whether the ten tabs fit, the contrast of an unselected icon, and whether the page scrolls sideways at 390, 720 and 1280 px.
- `node sheetcheck.mjs OUT.png` draws the check sheets: every icon at 64 px and at its real size, and the real size four times larger.
- `sheet.html`, `sheet.mjs`, `serve.mjs` are copies from `foundry/gallery/looks/` with a `set` parameter; `frame.css` holds the sets' sizes on the sheet.
- The sets are drawn at 20 px in the tab bar (today: 16 px). Today's row uses the repository's stand-in drawings: Font Awesome Pro is not in the repository.
- Names under the icons is a change of layout: Classic would get it too.
**Lucas picked B, Two-tone (2026-12-23); built in v0.0.955 (`foundry/twod12/module/statsyms.mjs`).** The other sets and the names under the icons are not built.
The stat symbols of "today" are read live from that file: a rebuild now shows B there, not the old ones.
