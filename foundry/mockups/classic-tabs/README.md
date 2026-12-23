# Classic tab pictures (2026-12-23, mockup only)

Lucas: "The classic tab buttons need new mockups, since the modern changed". Modern's tab symbols were redrawn in v0.0.955 (`twod12/module/statsyms.mjs` TAB_SYM); Classic still has the older pictures (`twod12/icons/classic/tab/`). **Lucas picked A (2026-12-23); built in v0.0.960.** The other sets, the button P and the 26 px picture are not built.

- `compare.png`: today's Classic, Modern, and sets A, B, C: the 12 pictures at 48 px and at the tab's size, dark and light, numbered A1 to C12.
- `index.html`: the same, then each set on Aveline's sheet and as the Orc Warrior's tab bar (selected, under the pointer, unselected), then two options: the button's paint (P) and a 26 px picture.
- `sets.mjs`: the drawings. A Painted (Classic's materials), B Steel and brass (two materials), C On a plate (A on a dark plate, the subject a fifth smaller). `svg/` holds each as a file.
- `plate.css`: option P, paint only. `set.mjs` puts a set, P or a size on the real sheet: `sheet.html?look=classic&set=a&btn=plate&size=26` (it loads the gallery's `sheet.mjs`, not a copy).
- `node build.mjs` rebuilds everything (about 30 seconds; needs Playwright); `--page` keeps `shots/`. It fails if a set or P changes the tab bar's height, a tab's width or the sheet's height.
- `node check.mjs OUT.png [today a b c]` draws a check sheet: every picture at 64 px and at 22 px on both grounds.
- If a set is picked: its parts go to `TABS` in `twod12/tools/look/classic-icons.mjs` under today's keys, then `node tools/gen-look-icons.mjs`.
