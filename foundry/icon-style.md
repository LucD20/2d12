# The icons' style (Lucas, 2026-12-21)

Lucas on the Build tab mockup's pictures: "Oh nice, these items look quite cool. Save this style, I will want it built for all current features we have, maybe even the conditions."

**Where they are:** the art `foundry/twod12/tools/icon-art.mjs`; `node tools/gen-card-icons.mjs` writes `foundry/twod12/icons/cards/<slug>.svg`; `tools/content.mjs` gives each card its icon by name (packs, NPCs, pregens). Weapons, armor, classes, folk and effects too (v0.1.84). An icon goes by its name, so every creature with a Bite shares one: draw a new one only for a new name. A card with no art keeps its old Foundry icon, and t608 names it.

**How a batch goes:** drawn by an agent on Opus at high effort (CLAUDE.md, the mockups' rule), on a sheet in `foundry/mockups/icon-sheets/` first. Lucas reviews the sheet. Only then the art moves to `icon-art.mjs` and into a version.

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

## Round 2 (Lucas, 2026-12-22)

- His words: "Centering things, making sure elements arent inside other elements or with their edges showing when it shouldnt, and the hand design."
- A subject is centered inside the frame, or runs right off the tile; it never stops at the frame. `foundry/mockups/icon-sheets/fit.mjs` measures it.
- Hands come from the one family in `foundry/mockups/icon-sheets/shapes.mjs` (`openHand`, `fist`, `grip`, `pointing`).
- The misread test, at 256 and 32 px: no round head on a smooth tube, no wound-like slit, nothing that reads as a body part it isn't (he flagged 43 and 45).
- A straight horizontal or vertical stroke can't take a `MATS` gradient: draw it as a thin shape.
- **Approved (Lucas, 2026-12-22: "Add all icons"):** the 115 are in `foundry/twod12/tools/icon-art.mjs` (`ART`, `COND_ART`); that file is the source now, the sheets are history.

## Damage icons (Lucas, 2026-12-22: "Build the set"; v0.0.924)

- The 12 damage types, the heart and the brain, read at 18 px beside a word: no tile, an outline of their own. Source: `foundry/twod12/tools/damage-icon-art.mjs`; `node tools/gen-damage-icons.mjs` writes `icons/damage/`; the book reads the same files (rebuild it after a change).
- The look is the older strategy games' (Dominions; `book/research/painted-icons.md`): a real thing, uneven, lit from the top left, its shadow side nearly black, strong colors, a tinted outline. He doesn't want it to feel like an app or a children's game.
- One set for both themes: check every change on the dark and the light ground at 18 px.
- Turned down: a drum for Thunder, a fist for Force, a dull brain ("a very important feature").

## The small icons have two looks (v0.0.926)

A small icon (a damage type, a stat, a tab, an Attribute, a Weapon Group in the HUD's hands) is drawn for Classic (painted, light from the top left) and, for a damage type, for Modern (Solid: one flat color, dark and light). The art is `twod12/tools/look/` and `twod12/tools/damage-icon-art.mjs`; `node tools/gen-look-icons.mjs` and `node tools/gen-damage-icons.mjs` write them; t618 fails when one is missing. A card's painted tile is the same in both.
