# Classic look: the rest (mockup)

Classic for what v0.0.926 left in Modern: the combat strip and Turn dock, the Reaction stack and the system's chat lines, the roll, damage, check and pick windows, the item sheets and 2d12 Settings, the drawers and bars on the map. Nothing here is applied.

## Files

- `classic-rest.css`: the paint, in the form that would be appended to `styles/look-classic.css` (sections 14 to 23). Every selector starts with `html.look-classic`; paint only.
- `classic-rest-tokens.css`: the new values (`--clr-*`), which would join `look-classic-tokens.css`.
- `sizes.css`: the two proposed sizes and the rules that read them.
- `g1.html` to `g5.html` with `g1.mjs` to `g5.mjs`: one page per group. `lib.mjs` (Foundry stand-ins, icon stand-ins, the window frame), `cards.mjs` (the real cards from `gallery/data.json`), `page.css` (the page, never the surfaces).
- `serve.mjs`, `shoot.mjs`: `cd foundry/twod12 && node ../mockups/classic-rest/shoot.mjs` (about 20 seconds; `g1 g3` shoots only those). It writes `shots/<group>-dark.jpg` and `-light.jpg` (Modern beside Classic, scale 2) and `shots/report.txt`.

## Shots

| File | Group |
|---|---|
| `strip-*.jpg` | Combat strip, the GM's AP buttons, Turn dock (Modern above, Classic below) |
| `stack-*.jpg` | Reaction stack, its record under a chat card, system cards and lines, end-of-turn card |
| `windows-*.jpg` | Roll, damage, check and pick windows |
| `sheets-*.jpg` | Item sheets (Action, weapon, Class) and 2d12 Settings |
| `map-*.jpg` | Tools drawer, token HUD and status palette, Effects tray, time bar, light, floating bars, zone tooltip |

## Drawn from live code

- Strip and dock: `renderCarousel` on stand-in combatants, `dockModel`, `dockHtml`, `endCardHtml`.
- Stack and chat: `stackPanelHtml`, `chainSummaryHtml`, `sysCard`, `sysLine`, the swap card, the thaw line.
- Windows: `dialogHtml`, the damage and check windows' functions, `pickWindowHtml`.
- Sheets: `item-sheet.hbs` with the Action tab, the weapon card and the Class book; the Settings window's `windowHtml`.
- Map: `toolboxHtml`, `hpHud`, `groupPalette`, the time bar's `barHtml`, `pickBarHtml`, `leanBarHtml`, the zone tooltip's groups.

All with the system's own stylesheets.

## Copied markup

- The GM's AP buttons under a plate: from `carousel.mjs` `ensureFloat`.
- The Effects tray's icons: from `effects.mjs` `renderPanel` (its hover card is `dockTipHtml`).
- The zone tooltip's frame: from `zonetip.mjs` `show`. The light indicator and its panel: from `lightlabel.mjs`.
- Foundry's own parts are stand-ins: the window frame and title bar, the token HUD's columns of buttons, Font Awesome's icons (not in the repository).

## Sizes proposed

Two, both for the same thing: a band's text stood flush against the band's ends.

- `--look-win-band-l: 0px -> 7px` and `--look-win-band-r: 0px -> 7px`: left and right padding of a band inside a window.
- Read by (all in `styles/items-dialogs.css`): `.twod12.rolldlg .rdc-head` (the card name in the roll, damage and check windows), `.twod12.rolldlg .rd-gh` (a roll group's strap), `.application.classwin .cw-sec h2` and `.application.pickwin .cw-sec h2`, `.application .fr-tab .fr-sec > h3`, `.is-sheet .is-h`.
- In the mockup the tokens and those rules are in `sizes.css`. No text wraps or is cut: every changed box keeps its height.

Boxes that differ between the looks (`shoot.mjs` compares every element): 9 in the windows group, all the children of those bands, 14px narrower (the name in a card's band, the note in a group's strap). 0 in strip, sheets and map (a heading with bare text has no child box to change). 24 in the stack group, all inside the Action's chat card, which v0.0.926 already sizes with `--look-card-rim`.

## Checks

- `classic-rest.css` passes the two rules of `tools/tests/t618.mjs` (only paint; every rule waits for the look). `shoot.mjs` runs a copy of them.
- Contrast is measured as `gallery/looks/shoot.mjs` does (text hidden, 5th percentile of the ratio), on the middle band of each line box so the rule under a name is not counted, and skipping text a scrolling box cuts off and states dimmed on purpose.
- Under 4.5:1 from this paint: none in the last runs, apart from the light panel's hint in the dark theme (3.81).
- Under 4.5:1 in both looks (not from this paint): the Reaction icon in the Turn dock (2.45), "Critical" (4.37) and "Ho" (3.99) in the damage window (light), the "2d" badge in the Action sheet (1.94), the weapon card's head in the light theme (1.81).
- The map page in the light theme is flagged in some runs and clean in others, in both looks alike (8 to 13 lines): the page moves between the reading and the picture without text. Not found why. Those lines are not real (the text read as on the page's ground).

## Unsure

- Windows take the thin rim (the HUD's), not the sheets' wide corner frame.
- Headings inside windows are straps (roll groups, pick sections, sheet sections). In the light theme the straps in the roll and pick windows are lighter than the sheets', so the Boon and Bane counts on them reach 4.5:1.
- The strip's Move line is dark in both themes so its green stays readable.
- In the dark theme Modern draws Cancel on a floating bar as a red outline; Classic draws it as a plain plate, as in the light theme.
- In the light theme the status palette's icons are almost invisible in both looks (white pictures on a light panel). Not touched here.
