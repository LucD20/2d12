# The PC sheet in the painted style (2026-12-22, mockup only)

Lucas, for fun, after the painted damage icons (v0.0.924): "what if I wanted the foundry implementation to follow this style, what would the sheet look like?"

- `index.html`: today's sheet, then A (restrained), B (full Dominions) and C (parchment and iron), close-ups, and what each would take. `compare.jpg`: the four side by side.
- Second pass (same day): B redrawn as bronze-bound stone slabs, C with forged iron straps, A with a slim bronze edge; the frames and pieces are drawn SVG now, not noise.
- `variations.mjs`: each variation's CSS over the real stylesheets; `kit.mjs`: the drawn pieces (frames, slabs, plates, sockets, tubes); `icons.mjs`: seven painted tile icons and ten tab icons; `contrast.json`: every text against the pixels under it.
- `node build.mjs` rebuilds everything (about 5 seconds); `--page` only the page. `sheet.html`, `sheet.mjs`, `serve.mjs` and `frame.css` are copies from `../light-colors/` with a theme switch.
- Nothing is decided and nothing here is loaded by the system.
