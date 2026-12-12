# Core theme: Foundry's own interface in the system's look (mockup notes)

Mockup only (Lucas, 2026-12-12: "test the waters"). Nothing in `foundry/twod12/` changed. Open `index.html`; the three screens are also `before.png`, `after-dark.png`, `after-light.png`.

Rebuild: `node foundry/mockups/core-theme/build.mjs`, then `NODE_PATH=/opt/node-tools/node_modules node foundry/mockups/core-theme/shots.cjs`.

## How it is drawn

- **Ours** (the combat strip, Aveline's Smite card, the Guard line) come from the system's own functions and real stylesheets, so they are exact.
- **Foundry's parts are drawn by hand** (`core.css`): V14's layout, its blue-black panels, Signika, its orange highlight. "Today" is an approximation, not a capture. Lucas's own Foundry is the truth for the before.
- **The proposal is `after.css` alone**: about 75 rules, every value a `--ui-*` token, no size or position in it (one exception below).

## Restyled

| Part | What changes |
|---|---|
| Scene controls, sidebar tabs, chat and hotbar buttons | Panel surface, the border token, muted icon; the active one takes the band, the bronze rule and the gold ink (as the strip's buttons do) |
| Scene navigation | The active scene on the band with the bronze rule; the others muted |
| Players list | Panel, border, hairline under the title. The players' own colors stay (they mean the player) |
| Hotbar | Slots on the panel (empty ones 84% like the strip), key numbers faint |
| Sidebar, chat log | The log on `--ui-bg`, so Foundry's messages and our cards are the same kind of card: panel, border, 3 px corner, a hairline under the sender. No left bar on Foundry's messages (the bar means a Tier) |
| A core dice roll | Formula on panel-2, total on the band |
| Chat input | Panel-2, the border token; its form on the panel |
| Foundry's windows (Configure Settings, a popped-out tab) | The band head with the bronze rule, as the system's roll window has; panel body; 4 px corner |
| Combat Tracker | Hairlines between rows, the acting row on the band between bronze rules, initiative in gold |
| Forms | Fields on panel-2, the checkbox and slider in bronze, Save Changes the filled primary button, the others outlined (one filled button for the thing clicked) |
| Type | Source Sans 3 everywhere; Source Serif 4 only on the settings page's heading |

## Left alone, and why

- **Layout, sizes, positions, icons**: a reskin survives Foundry's updates and modules; a rebuild does not.
- **The canvas** and everything drawn on it.
- **Players' colors, the tokens' disposition rings**: colors with a meaning that isn't ours.
- **Module windows and module settings content**: they would inherit the window and form rules, never their own rules.
- **No new hover texts**, no new elements, no gradients or glows.
- **Not drawn here**: the Actors / Items / Journal directories (they would take the tracker's row rules: hairlines, the band on hover, folders on the band), context menus, notifications, core tooltips, the pause mark, the compendium browser, the journal sheet, the file picker, the setup screens (outside a world, the system's CSS doesn't load there).

## Risks

1. **Foundry renames its HTML.** V13 rebuilt the whole interface (ApplicationV2); V14 kept it. A rename leaves that part plain again (never broken, since no layout depends on it). Cost: a check after each Foundry major.
2. **Safer route to try first: Foundry's own CSS variables.** V13+ draws most of this from variables (its palette, the control colors, the fonts). Setting those under `.twod12-type` would do much of the work in far fewer lines and survive renames better. I could not open Foundry's stylesheet here, so which variables exist and how far they reach is unverified: it is the first thing to check before a build.
3. **Modules that style the same parts** (interface themes, hotbar and sidebar modules, Dice So Nice's chat rolls): the last stylesheet wins part by part, so a mix is possible. A world setting "Style Foundry's interface" (on by default) would be the way out. That is a new setting: Lucas's call.
4. **Specificity against core**: `actor-sheets.css` forbids `!important`; a new `styles/core.css` should hold itself to the same and win by the `.twod12-type` prefix.
5. **Light scheme**: Foundry's Interface and Applications schemes are set apart, so the sidebar can be dark while windows are light. The tokens already scope by `.theme-dark` / `.theme-light`, so each part follows its own scheme; it needs a test with mixed schemes.
6. **Readability over the map**: the controls sit on the scene. The light controls on a dark map are loud (see `after-light.png`); core's light scheme has the same trait.
7. **Cannot be tried here** (no Foundry): the before is approximate, and every selector needs to be read off the real V14 DOM.

## Size estimate

- The mockup's reskin: 77 lines, about 75 rules, for the parts drawn.
- A real build: one new sole-owner file `styles/core.css`, roughly **350 to 500 lines** by selectors (hover, focus and disabled states, the directories, context menus, notifications, every form control, the tabs inside windows), or roughly **80 to 150 lines** if Foundry's variables carry most of it, plus selector rules for what they don't reach.
- No JS, no template, no data change. One test in the style of `t337` (no hex in the file), a STYLE-MAP row, and a pass over each core surface in Foundry, dark and light.

## One exception to "colors only"

- The hotbar's page number gets a small panel behind it (1 px / 6 px padding) so it reads over a map. Drop it if "no size change at all" is the rule.
