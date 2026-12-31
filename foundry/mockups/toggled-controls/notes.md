# The controls that are on, clearer (2026-12-31)

Lucas: "looks good, just need to make the 'toggled' ones a bit more clear, quick mockups please." He picked B ("solid bronze, build it"), built in v0.1.70. Modern only; the off buttons don't change. `sheet.png` compares the options, `context.png` shows the same rules on the sidebar's tabs, the chat's buttons and the scene tabs (left as today). `node build.mjs` draws both again from the current styles, so "Now" will change if core.css does.

Each block goes in `core.css` section 2. The variables replace the ones of the same name in `.ui-control`.

**A, double gold edge**
```css
.ui-control {
  --control-active-bg-color: color-mix(in srgb, var(--ui-gold) 30%, var(--ui-panel)); --toggle-active-bg-color: var(--control-active-bg-color);
  --control-active-border-color: var(--ui-gold); --toggle-active-border-color: var(--ui-gold); --control-active-icon-color: var(--ui-chev);
}
.ui-control:not(.scene):is([aria-pressed="true"], .active) { box-shadow: inset 0 0 0 1px var(--ui-gold); }
```
**B, solid bronze**
```css
.ui-control {
  --control-active-bg-color: var(--ui-btn-primary-bg); --toggle-active-bg-color: var(--ui-btn-primary-bg);
  --control-active-border-color: var(--ui-gold); --toggle-active-border-color: var(--ui-gold); --control-active-icon-color: var(--ui-btn-primary-ink);
}
```
**C, gold bar below** (along the bottom, so it reads the same in a column and in the chat's row)
```css
.ui-control:not(.scene):is([aria-pressed="true"], .active) { box-shadow: inset 0 -4px 0 var(--ui-gold); }
```
**D, solid gold**
```css
.ui-control {
  --control-active-bg-color: var(--ui-gold); --toggle-active-bg-color: var(--ui-gold);
  --control-active-border-color: var(--ui-gold); --toggle-active-border-color: var(--ui-gold); --control-active-icon-color: var(--ui-panel);
}
```

## Contrasts

Icon on its fill, unfaded (3 to 1 wanted), then the fill of an "on" button against an "off" one, unfaded and at 50% over the map's grey.

| | Icon, dark | Icon, light | Fill, dark (faded) | Fill, light (faded) |
|---|---|---|---|---|
| Now | 6.83 | 4.48 | 1.21 (1.13) | 1.37 (1.20) |
| A | 7.90 | 9.31 | 1.89 (1.41) | 1.56 (1.29) |
| B | 5.27 | 5.46 | 2.83 (1.69) | 5.23 (2.39) |
| C | 6.83 | 4.48 | 1.21 (1.13), the bar 6.83 on its fill | 1.37 (1.20), the bar 4.48 |
| D | 8.23 | 6.14 | 8.23 (2.88) | 6.14 (2.58) |

Classic today, dark: icon 6.01 on the flat bronze under its shine; fill 2.06 (1.41 faded), plus its bright rim.

Not tried in Foundry: the page is the looks check's stand-in. In Foundry a toggle may read `--toggle-active-*`, so A, B and D set both names.
