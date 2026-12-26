# The two looks: the other windows

Modern beside Classic for what `gallery/looks/` (sheets, HUD) doesn't show: the combat strip and Turn dock, the Reaction stack and system chat lines, the roll, damage, check and pick windows, the item sheets and 2d12 Settings, the drawers and bars on the map, character creation, Initiative, the logs, the builders, the card window, the special chat cards and the Reactions report. Drawn with the system's own modules and stylesheets.

`cd foundry/twod12 && node ../gallery/looks/rest/shoot.mjs` (about a minute; `g1 g3` shoots only those) writes `shots/<group>-dark.jpg` and `-light.jpg`, and prints text under 4.5:1 and boxes of another size (the AP marks and the bands' text differ on purpose).

## Shots

| File | Group |
|---|---|
| `strip-*.jpg` | Combat strip, the GM's AP buttons, Turn dock (Modern above, Classic below) |
| `stack-*.jpg` | Reaction stack, its report under a chat card, system cards and lines, end-of-turn card |
| `windows-*.jpg` | Roll (one weapon's uses, two weapons), damage, check and pick windows, the compact ones; an opened attack card |
| `sheets-*.jpg` | Item sheets (Action, weapon, Class) and 2d12 Settings |
| `map-*.jpg` | Tools drawer, token HUD and status palette, Effects tray, time bar, light, floating bars, zone tooltip |
| `creation-*.jpg`, `initiative-*.jpg`, `logs-*.jpg` | Character creation and choices; Initiative and Start of the Encounter; Encounter Log, Damage Report |
| `tools-*.jpg`, `builders-*.jpg`, `card-*.jpg` | Area height, World Clock and the other tools; Action and Encounter Builder; the card window |
| `chat-*.jpg`, `reactions-*.jpg` | The special chat cards; the Reactions report, closed and open |

## Drawn from live code

- Strip and dock: `renderCarousel` on stand-in combatants, `dockModel`, `dockHtml`, `endCardHtml`.
- Stack and chat: `stackPanelHtml`, `reportHtml`, `sysCard`, `sysLine`, the swap card, the thaw line.
- Windows: `dialogHtml`, the damage and check windows' functions, `pickWindowHtml`.
- Sheets: `item-sheet.hbs` with the Action tab, the weapon card and the Class book; the Settings window's `windowHtml`.
- Map: `toolboxHtml`, `hpHud`, `groupPalette`, the time bar's `barHtml`, `pickBarHtml`, `leanBarHtml`, the zone tooltip's groups.

All with the system's own stylesheets.

## Copied markup

- The GM's AP buttons under a plate: from `carousel.mjs` `ensureFloat`.
- The Effects tray's icons: from `effects.mjs` `renderPanel` (its hover card is `dockTipHtml`).
- The zone tooltip's frame: from `zonetip.mjs` `show`. The light indicator and its panel: from `lightlabel.mjs`.
- Foundry's own parts are stand-ins: the window frame and title bar, the token HUD's columns of buttons, Font Awesome's icons (not in the repository).

`node check-code.mjs` (v0.1.13) clicks through an item's `{ }` view in a real browser: add a key, a mistake, Save, Revert. `fields.mjs` stands in for Foundry's data fields.
