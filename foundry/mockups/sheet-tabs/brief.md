# Sheet tabs (mockup, nothing applied)

**Lucas's request (2026-12-22, with a screenshot of the light sheet at 540 px, tabs reading "☆ Actio… Spel… Effec… Invento… Bui… Skil… Maste… Upke… Not…"):** "This needs refitting because there are too many tabs now. We can [use] symbols like [Pathfinder] 2e or reduce the words, also making the tabs more obvious (the one you have selected) would be better too."

**Lucas's answer (2026-12-22):** "A but no mouse hover tooltips and the number tooltip needs to be clearer like the build one". Built in v0.0.914 for the PC and the NPC: no hover names, every count in a box (Build's in the warning's colors), after the name on the open tab. The page below still shows the mockup as he saw it.

**Files:** `index.html` (dark; `?theme=light`), `standalone/index.html` (CSS and fonts inlined), `shots/`. Built by `node build.mjs` from `tabs.css` and `app.js`; checked and shot by `node shoot.mjs` (`--standalone` for the inlined copy).

## The three variations

| | Layout | Selected tab | Narrowest width, PC (NPC) |
|---|---|---|---|
| 0 | Today, drawn from the system's CSS: every word cut at 540 px | a gold word on a 2 px line | |
| A | Nine symbols; the selected tab opens to symbol + full name (13.5 px bold) | filled with the page's color and joined to it, 3 px gold top edge, a line at each side | 455 px (277 px) |
| B | Ten symbols in equal cells; the tab's name is a heading under the bar | filled cell on a 3 px gold bottom edge | 374 px (194 px) |
| C | Words at 13.5 px, semibold; Favorites keeps its star | solid bronze block, light bold word | 506 px (310 px) |

The widths are measured in the page (every tab selected in turn, nothing cut or past the bar's edge) and printed under each variation.

**Shared:** tabs 32 to 36 px high and at least 32 px wide; hover = ink color and a faint fill, plus the name under a symbol; keyboard focus = a 2 px gold outline (arrow keys move, Enter selects); each tab has an `aria-label` with its count ("Spells, 3"; "Build, 1 choice open").

**Counts:** Spells and Effects show a plain gold number (after the word, or at the symbol's top right). Build's number means something is open or wrong, so it sits in the warning's small box (`--ui-warn-*`).

**Contrast (computed by shoot.mjs, lowest found):** selected tab 5.27 dark and 5.40 light (need 4.5); everything unselected 7.33 dark and 6.14 light (need 3).

## Symbols

Drawn here as line SVGs (18 px, one stroke weight). In the build each would be a Font Awesome 6 icon, as the star already is:

| Tab | Drawn | Font Awesome |
|---|---|---|
| Favorites | star | `fa-regular fa-star` (as today) |
| Actions | crossed swords | `fa-swords` (Pro) |
| Spells | wand with sparks | `fa-wand-sparkles` |
| Effects | hourglass | `fa-hourglass-half` |
| Inventory | backpack | `fa-backpack` (Pro) |
| Build | stacked layers (the levels) | `fa-layer-group` |
| Skills | checked list | `fa-list-check` |
| Mastery | award | `fa-award` |
| Upkeep | campfire | `fa-campfire` (Pro) |
| Notes, GM notes | quill | `fa-feather` |
| Builder (NPC) | wrench | `fa-wrench` |
| Loot (NPC) | gem | `fa-gem` |

## Choices I made

- **C's words:** only Inventory changes, to **Gear**. The other nine names are short already. With "Inventory" whole, C still fits at 13.5 px but holds only to 536 px, 4 px under the default width.
- **C's size:** 13.5 px. At 14 px with Gear it holds to 519 px; at 13 px, to 493 px.
- C keeps the star for Favorites, as today, with a hover name.
- Build's count is drawn as a warning; today it is gold like the others.
- The Mastery tab's own text uses `fa-bullseye`; I drew an award because a target reads as "aim".
- Section 0 is rebuilt from `actor-sheets.css` section 5 and `system.css` 3483. It cuts a letter or two more than his screenshot.
- Tab content other than Actions is a placeholder line.

## Open questions

1. A, B or C?
2. In C: "Gear" for Inventory, or keep "Inventory" and accept the 4 px margin?
3. Are the symbols for Build (layers), Effects (hourglass) and Upkeep (campfire) the right pictures?
4. Should Build's count look like a warning, or stay a plain gold number?
5. Does the NPC sheet take the same variation as the PC's?

## Not checked

Foundry itself (the real sheet, Foundry's tooltip, the Font Awesome glyphs at this size); the mockup draws stand-in SVGs. Widths other than 540 px were measured only for the narrowest fit.
