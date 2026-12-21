# The icons' style (Lucas, 2026-12-21)

Lucas on the Build tab mockup's pictures: "Oh nice, these items look quite cool. Save this style, I will want it built for all current features we have, maybe even the conditions."

**Where they are:** the art `foundry/twod12/tools/icon-art.mjs`; `node tools/gen-card-icons.mjs` writes `foundry/twod12/icons/cards/<slug>.svg`; `tools/content.mjs` gives each card its icon by name (packs, NPCs, pregens). A card with no art keeps its old Foundry icon.

**How a batch goes:** drawn by an agent on the Fable model, on a sheet in `foundry/mockups/icon-sheets/` first. Lucas reviews the sheet. Only then the art moves to `icon-art.mjs` and into a version.

## The rules

1. One 32 x 32 tile (the file is 128 px), square, original SVG only: no text, no picture taken from elsewhere, no real person or brand.
2. **The ground** is a dark radial gradient, lighter at the top left, in the card's own color. It is never plain black or grey unless the subject is stone or steel.
3. **One subject,** large (about 70 to 85% of the tile), readable at 28 px. It shows what the card does or its Flavor, never a letter or a generic symbol.
4. **Painted, not flat:** the subject uses the shared materials (`MATS`: stone, fire, gold, steel, skin, sand, leaf, light, violet, blood, ice, wood), a light edge where the light falls, a dark one opposite, and at most one soft glow (`filter="url(#bl)"`). A new material is added to `MATS`, never a one-off gradient.
5. **The light** comes from the top left. The last layers (light, black edge, thin inner line) are added by `iconSvg()`; the art never draws them.
6. **Different at a glance:** two cards of one character never share a subject and a ground color. Cards of one family (a Gate, a Path) share a ground hue and differ by subject.
7. It works on the dark and the light theme, since the tile carries its own ground.

## Conditions

Today they are line icons (`icons/conditions/`, `tools/gen-condition-icons.mjs`), read at about 16 to 20 px on a token. A painted set is only proposed until Lucas picks it on a sheet.
