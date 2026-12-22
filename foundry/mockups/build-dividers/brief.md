# Build tab: dividers and picture size (2026-12-22)

**Lucas's answer (2026-12-22): "Build A at 24 px".** Built in v0.0.919, on the sheet and in the creation, Choices and class windows.

## The request (Lucas, with a screenshot of today's tab)

"Mock up in fable a few different Build tabs: I think some dividers need to be places so we can quickly reference things, and the pictures are too big. PF2e does it well. Dont change the base layout, I just want the dividers"

## What is fixed

The order, the headings and their bands, the stat columns, the indents and arrows, the text, the fonts, the colors, the Frequency at the right, the Choices button.
The markup is the system's own: `build.mjs` calls `buildOutline` and `buildTabHtml` of `module/outline.mjs`, and `actioncard.mjs` for the open card.
The data is the pregens of `tools/content.mjs`: Tobin (the Scoundrel of the screenshot) and Ragde (Kineticist).
The page loads every stylesheet of `system.json`, then `bd.css` (the options, 40 lines) and `page.css` (the page around the sheets).

## The options

Every value is a variable in `bd.css`, set per option. All three have rows with no space above them (today: 3 px) and 3 px of padding above and under the picture (today: 2 px).

| | Today | A | B | C |
|---|---|---|---|---|
| Picture | 32 px | 24 px | 22 px | 26 px |
| A row every | 39 px | 31 px | 28 px | 33 px |
| Between two rows | nothing | 1 px `--ui-hairline` | nothing | 1 px `--ui-hairline` |
| Under the stats | nothing | 1 px `--ui-hairline` | 1 px `--ui-border` | 1 px `--ui-hairline` |
| Above a section's band | nothing | nothing | 1 px `--ui-border` | 2 px `--ui-border` |
| Above Fire (a second sub-section) | nothing | nothing | 1 px `--ui-hairline` | 1 px `--ui-hairline` |
| Hover and open ground's corner | 2 px | 0 | 2 px | 0 |
| Tobin's height | 589 px | 522 px (11% shorter) | 507 px (14%) | 546 px (7%) |
| Ragde's height, Fault Line open | 1162 px | 1090 px (6%) | 1072 px (8%) | 1115 px (4%) |

- **A** is the closest to what I know of PF2e's Feats tab: small pictures and a thin line between entries. I did not copy its measurements.
- **B** keeps round 3's bare rows and marks only where a group starts.
- **C** is A with each section's start marked by a thicker rule.

## How the lines are drawn

1. A line is the `border-top` of the block under it. No block has a line under it, so two lines cannot meet.
2. The first section under a level's band has no rule: the band is the divider there. The same for Earth under Gates.
3. A row's line is as wide as its list, so an indented list has shorter lines and the indent still reads.
4. The arrow's place is computed from the picture's size (`top: pad + picture / 2 - 5px`), so it sits half a pixel under the row's middle, as today.
5. In A and C the hover and open grounds have square corners, so they fill the space between two lines.
6. The open card keeps the system's 6 px under it; the next row's line comes after that space.

## Choices I made (veto any)

1. **Picture sizes 24, 22 and 26**, one per option, so the three sizes can be compared. The page's "Pictures" switch sets one size (20, 22, 24 or 26) on A, B and C to judge the lines alone.
2. **The lines use two tokens the system has**: `--ui-hairline` and `--ui-border`. No gold rule: gold stays on buttons and chosen options.
3. **The rule sits above a section's band**, in the 4 px space the system leaves there. Under the band it would stand between a heading and its own rows.
4. **The stats count as a row** in A and C (a hairline under them). In B the line under them is the stronger one, as the request's "stats from features".
5. **My pick: A at 24 px.** Every row gets an edge, so the eye can follow a name to its Frequency, and the bands still mark the sections with no second kind of line. C's 2 px rule above a band reads as a frame around the band.

## What to check

1. Is 24 px small enough, or 22? The switch also shows 20, which I did not shoot.
2. Light theme: are the hairlines strong enough on the light panel?
3. B's rule above a band: it is hard to tell from the band's own edge in dark.
4. The same `.ol-*` rows draw the creation, Choices and class windows. This mockup shows the sheet only; say if the windows should follow.

## Stand-ins and limits

- The pictures are the cards' real icons (`foundry/twod12/icons/cards/*.svg`, from each card's `img`). None is a stand-in.
- The Edit and Remove links of a hovered row are left out: their icons are Foundry's font. They sit before the Frequency and add no height.
- In the open card, the Place Area chip is plain text ("Place Area"): Foundry's enricher draws it.
- Ragde's Skill Talent is Strong Back, as in his pregen today.
- Not tried in Foundry. The sheet's frame, tabs and Stage band are not drawn; the outline is 521 px wide as in the screenshot.

## Files

- `index.html`: Today, A, B and C side by side for both sheets; Theme and Pictures switches; `?theme=light`, `?pic=22`. The headings fold on a click.
- `standalone/index.html`: the same in one file (1.9 MB: all the system's CSS, three font faces, 17 pictures inlined).
- `shots/`: `compare-*`, the four side by side, dark and light, 2x (`shoot.mjs` also writes one per option, a hover and a narrow one; not committed).
- `node build.mjs` writes both pages. `node shoot.mjs` writes the shots and runs the checks; `node shoot.mjs --standalone` fails on any request that leaves the file.

## What shoot.mjs checks

Each row's picture, name and Frequency within 1 px of the row's middle; each arrow against its first row; no name cut or wrapped; every picture loaded; no two lines with nothing between them; the outline 521 px wide; no sideways scroll of the page at 390 and 700 px; the same at each picture size.
