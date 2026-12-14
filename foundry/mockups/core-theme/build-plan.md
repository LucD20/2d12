# Core theme: build plan (research only, 2026-12-14)

How to build the approved mockup (Lucas, 2026-12-12: "Theme mockup was pretty good"): Foundry's own interface in the system's `--ui-*` tokens, colours, fonts, borders and corners only, layout untouched. Nothing here is built: no system code, no version. The mockup is `notes.md` + `after.css`; this file answers "how, small, and lasting".

## 1. What is publicly known (with sources)

**Short answer: yes, V13+ draws its interface from its own CSS variables, and they sit in the lowest cascade layer, so a system can remap them without specificity tricks.** Most of the work is a variable map; a short list of selectors covers the rest.

### 1.1 Foundry's cascade layers (seen, official + wiki)

- V13 put all core CSS into cascade layers: release notes 13.332 ("we have also fully implemented CSS Layers ... making it easier for them to override core styles without needing to match the same level of specificity") and 13.341 ("migrated entirely to using CSS Layers for Foundry VTT-controlled UI elements"). https://foundryvtt.com/releases/13.332, https://foundryvtt.com/releases/13.341
- The community wiki (up to date with 13.334): the declared order is `reset, variables, elements, blocks, applications, compatibility, layouts, system, modules, exceptions`. **A stylesheet listed in `system.json` "styles" is imported into the `system` layer by itself**, which beats every core layer; the `modules` layer beats `system`. A `{ "src": ..., "layer": null }` entry opts out (unlayered beats all layers, modules included: not wanted). https://foundryvtt.wiki/en/development/guides/css-cascade-layers
- Our 11 stylesheets are plain strings in `system.json`, so they are all in the `system` layer today. A new `styles/core.css` added the same way lands there too.

### 1.2 Where the variables live (seen in a public copy of V13.351's source; V14 unverified)

- Source: a public GitHub repository that holds Foundry V13.351's client files (`package.json` "version": "13.351.0"): `public/css/foundry2.css`, `public/less2/variables.less`, `public/less2/themes/dark.less`, `light.less`. https://github.com/umplacable/foundryVTT (path `foundryvtt/public/...`). **It is an unofficial copy of Foundry's licensed code: read for names only, never copy its text into the repo.** Every name in section 3 marked "V13.351" comes from there.
- Raw palette in `@layer variables.base` on `:root`: `--color-warm-1/2/3` (orange #ee9b3a, red-orange #c9593f, wine), `--color-cool-3/4/5` and `--color-cool-5-25/50/75/90`, `--color-light-1..6`, `--color-dark-1..6`; fonts `--font-sans` ("Signika"), `--font-serif` ("Amiri"), `--font-body: var(--font-sans)`, `--font-primary`, `--font-h1..h6`, `--font-size-*`.
- Theme variables in `@layer variables.themes`, nested as `general` (on `body.theme-dark` / `body.theme-light`) and `specific` (on `.themed.theme-dark` / `.themed.theme-light`, a window with its own scheme). My parse of `foundry2.css` shows `general` and `specific` nested **inside** `variables.themes` (the wiki lists them as top-level; the file says nested). Either way they sit below `system`.
- **The semantic variables are declared on the element that uses them, not only on body**: `--button-*` on `a.button, button, kbd`; `--input-*` on `input, select, textarea, code-mirror`; `--checkbox-*` on checkboxes; `--control-*` and `--toggle-*` on `.ui-control, .placeable-hud`; `--slot-color`, `--key-*` on `#hotbar`; `--text-color`, `--background-color`, `--border-color` on `#chat-message`, `#players`, `#context-menu`; `--entry-hover-bg`, `--entry-active-bg` on `.combat-tracker`; `--background`, `--color-border`, `--color-header-background`, `--color-tabs-border`, `--color-form-label`, `--color-form-hint` on `.application` (dark) or body (light).
- How far they reach (V13.351 `foundry2.css`): of about 1,270 colour / background / border / font declarations, about 680 use a variable and about 170 carry a literal colour (most in the V1 `compatibility` layer, the dice roll, the pause caption, tooltips' faint text). The core palette is also used directly (not through a semantic variable) about 800 times, e.g. `--color-cool-4` ×107, `--color-light-1` ×82, `--color-dark-1` ×76, `--color-warm-2` ×57.

### 1.3 V14 (seen in official release notes; the variable list itself unverified)

- V14 keeps the scheme system and the variable approach: 14.354 "Fixed a bug where the color-scheme css property was not set properly for the #interface and #hud elements"; 14.357 "styling from custom themes (including light mode) was not applied to Custom elements"; 14.364 "Removed the "Palatino Linotype" font from the list of fallback options for --font-sans"; 14.369 "Fixed a bug where OS/Browser theme changes overrode the configured theme". https://foundryvtt.com/releases/14.354, /14.357, /14.364, /14.369
- V14 adds a Placeables sidebar tab (14.359). https://foundryvtt.com/releases/14.359
- Official API (v13 and v14): `CONST.CSS_THEMES` only lists the setup-screen themes (dark / fantasy / scifi); the API docs do not list the CSS variables. https://foundryvtt.com/api/v14/variables/CONST.CSS_THEMES.html

### 1.4 Systems that already do this (seen)

- **Dolmenwood** (system, `compatibility.verified: "14"`): `styles/ui-theme.css`, 412 lines, recolours Foundry's interface by remapping the palette and the semantic variables on `[data-dolmen-ui] :is(body, .theme-dark, .theme-light)` plus about 40 per-element blocks (buttons, inputs, tabs, `.chat-message`, `#chat-message`, `#context-menu`, `.ui-control`, `.combat-tracker`, `#hotbar`, `#players`). Gated by a `uiTheme` setting that toggles `data-dolmen-ui` on `<html>`. https://github.com/NecroticGnome/dolmenwood-foundry-system/blob/HEAD/styles/ui-theme.css
- **Fabula Ultima** (system): `styles/css/global/theme-foundry.css` sets `--control-*`, `--hud-icon-filter`, `--token-effect-filter`, `--color-text-*` per scheme under `.system-projectfu.apply-theme-foundry`; a Boolean setting (default true) toggles `apply-theme-foundry` on body. https://github.com/League-of-Fabulous-Developers/FoundryVTT-Fabula-Ultima/blob/HEAD/styles/css/global/theme-foundry.css
- **K4LT** (system): `styles/foundry/theme.css` sets `--button-*` per `.themed.theme-light` / `.theme-dark`. https://github.com/YanKlInnomme/FoundryVTT-k4lt/blob/HEAD/styles/foundry/theme.css
- A community cheatsheet of theme variables (V12+, partial, not authoritative: it claims some names are gone that V13.351 still declares): https://github.com/Chapel-Studios/DnD35e/blob/HEAD/docs/reference/foundry-css-variables-cheatsheet.md

## 2. What this repo already does with core variables

- `styles/system.css` (frozen) reads `--color-border-light-tertiary` (8 rules, a V1 name), `--font-primary`, `--font-body`, `--font-size-13`, `--font-awesome`; sets `--font-primary` on `.twod12, .application.twod12-styled` (line 407) and `--color-text-*`, `--input-*`, `--button-*`, `--color-border` on `.application.twod12-styled` (lines 882-884). `styles/theme.css` (generated) repeats those for both schemes and sets `--input-background-color`, `--button-background-color` on `.twod12-styled`.
- `styles/hud.css` reads `--font-awesome`. No modular stylesheet sets a core variable; `module/theme.mjs` sets none (it only moves the `theme-dark` / `theme-light` / `themed` classes).
- Our token prefix `--ui-*` is also used by core: `--ui-scale`, `--ui-fade-delay`, `--ui-fade-duration`, `--ui-fade-opacity` (V13.351). No clash today (none of ours has those names); a future core name could clash.
- `tokens.css` defines the dark set on `:root, .theme-dark` and the light set on `.theme-light`, the same elements Foundry's theme variables use, so a value written as `var(--ui-*)` resolves to the right scheme wherever it is declared.

## 3. The build

### 3.1 Shape

- **One new sole-owner file `styles/core.css`**, listed last in `system.json` "styles" as a plain string (the `system` layer: it beats core, modules beat it). No JS (unless the off switch, 4), no template, no data.
- **Part A, variables (the bulk).** One scheme-free block: every value is a `--ui-*` token, so the same lines serve dark and light. Declared on `:is(:root, body, .theme-dark, .theme-light)` and on the same elements Foundry declares them on (`button`, `input`, `.ui-control`, `#hotbar` ...), because a custom property declared on an element beats the one it inherits.
- **Part B, selectors.** Only where core writes a literal or a palette colour we want different, or a property no variable carries (the bronze rule under a window head, the acting combatant's initiative in gold).
- **Prefix:** `.twod12-type` (on `<html>`, `theme.mjs`) before every selector; with an off switch it becomes the switch's class.

### 3.2 The inheritance trap (why the palette lines go on every themed element)

A custom property computes its `var()` where it is declared; children inherit the result. So `--color-warm-1: var(--ui-gold)` on `:root` alone would freeze the dark gold for a light window. Every palette and semantic line therefore sits on `:is(:root, body, .theme-dark, .theme-light)`, the way Dolmenwood does it. Core variables Foundry derives from the palette on `:root` only (e.g. `--color-text-accent: var(--color-warm-1)`, `--color-shadow-primary: var(--color-warm-2)`) must be re-declared in the same block or they keep Foundry's orange.

### 3.3 The variable map (Foundry var -> our token)

All names "seen in V13.351" unless marked; "D" = also set by Dolmenwood (verified on 14), so very likely present in V14. Values are proposals; the mockup's `after.css` is the reference look.

| Foundry variable | Our token | Where declared | Seen |
|---|---|---|---|
| `--font-sans`, `--font-body`, `--font-primary` | `--ui-font-body` | root block | V13.351 (`--font-sans` also in 14.364 notes) |
| `--font-serif`, `--font-h1`, `--font-h2` | `--ui-font-display` (big titles only) | root block | V13.351 |
| `--font-h3`..`--font-h6`, `--font-blockquote` | `--ui-font-body` | root block | V13.351 |
| `--color-warm-1` (bright accent: checkbox, hover rim, focus) | `--ui-gold` | root block | V13.351, D |
| `--color-warm-2` (active rim, button hover, pips) | `--ui-rule-gold` | root block | V13.351, D |
| `--color-warm-3` (defeated name, deep accent) | `--ui-border` | root block | V13.351, D |
| `--color-text-accent`, `--color-shadow-primary`, `--color-shadow-highlight` | `--ui-gold`, `--ui-rule-gold`, `--ui-gold` | root block (re-derive, 3.2) | V13.351 |
| `--color-text-emphatic`, `--color-text-primary` | `--ui-ink` | root block | V13.351, D |
| `--color-text-secondary` | `--ui-mute` | root block | V13.351, D |
| `--color-text-subtle` | `--ui-faint` | root block | V13.351, D |
| `--color-text-selection`, `--color-text-selection-bg` | `--ui-ink`, `--ui-band` | root block | V13.351, D |
| `--color-scrollbar`, `--color-scrollbar-track` | `--ui-border`, `transparent` | root block | V13.351, D |
| `--background` (window body) | `--ui-panel` | `.application` | V13.351 |
| `--color-header-background` | `--ui-band` | `.application` | V13.351 |
| `--color-border`, `--color-tabs-border`, `--color-fieldset-border` | `--ui-border`, `--ui-hairline`, `--ui-hairline` | `.application` | V13.351, D |
| `--color-form-label`, `--color-form-label-hover`, `--color-form-hint`, `--color-form-hint-hover` | `--ui-ink`, `--ui-ink`, `--ui-mute`, `--ui-ink` | `.application` | V13.351 |
| `--color-select-option-bg` | `--ui-panel-2` | `.application` | V13.351 |
| `--input-background-color`, `--input-border-color`, `--input-text-color`, `--input-placeholder-color`, `--input-focus-outline-color` | `--ui-panel-2`, `--ui-border`, `--ui-ink`, `--ui-faint`, `--ui-rule-gold` | `input, select, textarea, code-mirror, label.icon` | V13.351, D |
| `--checkbox-checked-color`, `--checkbox-background-color`, `--checkbox-disabled-color` | `--ui-gold`, `--ui-panel-2`, `--ui-faint` | `input[type=checkbox], input[type=radio]` | V13.351, D |
| `--button-background-color`, `--button-border-color`, `--button-text-color` | `--ui-btn-secondary-bg`, `--ui-btn-secondary-border`, `--ui-ink` | `a.button, button, kbd` | V13.351, D |
| `--button-hover-background-color`, `--button-hover-border-color`, `--button-hover-text-color`, `--button-focus-outline-color` | `--ui-btn-secondary-hover`, `--ui-rule-gold`, `--ui-ink`, `--ui-rule-gold` | same | V13.351, D |
| `button.bright` / `a.button.bright`: the same six | `--ui-btn-primary-bg`, transparent, `--ui-btn-primary-ink`, `--ui-btn-primary-hover` ... | `button.bright` | V13.351, D |
| `--control-bg-color`, `--control-border-color`, `--control-icon-color` | `--ui-panel`, `--ui-border`, `--ui-mute` | `.ui-control` (not `.placeable-hud`: the token HUD is `chrome.css`'s) | V13.351, D |
| `--control-hover-bg-color`, `--control-hover-border-color`, `--control-hover-icon-color` | `--ui-panel`, `--ui-rule-gold`, `--ui-ink` | same | V13.351, D |
| `--control-active-bg-color`, `--control-active-border-color`, `--control-active-icon-color` | `--ui-band`, `--ui-rule-gold`, `--ui-gold` | same | V13.351, D |
| `--control-button-border-color`, `--control-button-hover-bg-color`, `--control-button-hover-border-color` | `--ui-rule-gold`, `--ui-band`, `--ui-gold` | same | V13.351 |
| `--toggle-bg-color`, `--toggle-border-color`, `--toggle-active-bg-color`, `--toggle-active-border-color` (core's purple; the scene tabs' active border) | `--ui-panel`, `--ui-border`, `--ui-band`, `--ui-rule-gold` | same | V13.351, D |
| `--sidebar-background` | `color-mix(in srgb, var(--ui-bg) 90%, transparent)` (keeps core's see-through) | root block | V13.351, D |
| `--sidebar-separator`, `--sidebar-entry-hover-bg`, `--sidebar-folder-color` | `1px solid var(--ui-hairline)`, `--ui-hover`, `--ui-band` | root block | V13.351 |
| `--slot-color`, `--key-bg-color-empty`, `--key-bg-color-full`, `--key-text-color`, `--page-control-color` | `color-mix(--ui-panel 84%)`, `--ui-panel`, `--ui-panel`, `--ui-faint`, `--ui-panel` | `#hotbar` | V13.351, D |
| `--text-color`, `--placeholder-color`, `--background-color`, `--border-color` | `--ui-ink`, `--ui-faint`, `--ui-panel-2`, `--ui-border` | `#chat-message` | V13.351, D |
| `--background-color`, `--border-color` (players' own colours untouched) | `--ui-panel`, `--ui-border` | `#players` | V13.351, D |
| `--entry-hover-bg`, `--entry-active-bg`, `--active-input-bg-color` | `--ui-hover`, `--ui-band`, `--ui-panel-2` | `.combat-tracker` | V13.351, D |
| `--background-color`, `--border-color`, `--text-color`, `--hover-text-color`, `--group-separator`, `--hover-entry-border`, `--hover-entry-background` | `--ui-panel`, `--ui-border`, `--ui-mute`, `--ui-ink`, `--ui-hairline`, `--ui-border`, `--ui-band` | `#context-menu` | V13.351, D |
| `--chat-message-background`, `--chat-message-border-color` (core's parchment image) | `--ui-panel`, `--ui-border` | `.chat-message` | V13.351 |
| `--color-whisper-background`, `--color-whisper-border`, `--color-emote-background`, `--color-emote-border` (and blind / roll variants) | `--ui-panel-2`, `--ui-border` (one look; assumption) | `.chat-message` | V13.351 (whisper, emote); blind variants unverified |
| `--table-background-color`, `--table-header-bg-color`, `--table-row-color-even`, `--table-row-color-highlight` | `--ui-panel`, `--ui-band`, `--ui-hover`, `--ui-band` | root block | V13.351, D |
| `--content-link-background`, `--content-link-border-color`, `--content-link-icon-color`, `--content-link-text-color` | `--ui-panel-2`, `--ui-border`, `--ui-mute`, `--ui-ink` | root block | V13.351 |
| `--tooltip-background-color`, `--tooltip-text-color` (code-mirror only) | leave | | V13.351 |
| `--color-cool-3..5`, `--color-light-*`, `--color-dark-*` (raw palette) | **leave** (see 3.4) | | V13.351 |

Not mapped on purpose: `--player-name-*`, `--player-color`, `--color-rating-*` (the players' colours and the ping rating mean something), `--color-level-*` (notification error / warning / success colours, meaning), `--color-ownership-*`, the syntax colours, `--token-effect-filter`, `--hud-icon-filter`, `--ui-scale` and every size variable.

### 3.4 Remap the raw palette or not

- **Recommended: no.** In the dark scheme `--color-light-*` is ink and `--color-cool-*` the surfaces; in the light scheme `--color-light-1` is the input background and `--color-dark-*` the ink. Remapping them means two blocks (`.theme-dark`, `.theme-light`) of about 20 lines each and touches some 800 direct uses we have not looked at (the compatibility layer, the journal, the canvas HUDs).
- Only the three accents (`--color-warm-1/2/3`) are remapped: they mean "highlight" in both schemes and swap core's orange for the bronze everywhere in three lines (the directory's active rim, the acting combatant's rim, the hotbar hover, the chat input focus, the notification pip).
- What stays core grey afterwards: the directory row lines (`--color-dark-1`), the window title text (`--color-light-1`), tooltips (`--color-cool-5-90`), the pause banner. Part B covers the ones the mockup shows; the rest stays Foundry's (never broken, only plain).

### 3.5 Selectors still needed (Part B)

Read off V13.351; each needs a look in V14's DOM.

1. `.application .window-header`: `border-bottom-color: var(--ui-rule-gold)`; `.window-header, .window-title { color: var(--ui-ink) }` (core writes `--color-light-1` directly, unreadable on a light band); `.window-icon { color: var(--ui-gold) }`.
2. `.chat-message { color: var(--ui-ink) }`, `.chat-message .message-header { color: var(--ui-mute); border-bottom: 1px solid var(--ui-hairline) }`, `.message-sender { color: var(--ui-ink) }` (core: `--color-dark-1`, `--color-dark-4`, written as properties).
3. `.dice-roll .dice-formula`, `.dice-roll .dice-total`: background, border, no inset glow (core: literal rgba, `#999`, `#FFF` inset); the total on `--ui-band`. Keep `.success` / `.failure` green and red.
4. `.combat-tracker .combatant .token-initiative { color: var(--ui-gold) }`; `.combatant { border-bottom: 1px solid var(--ui-hairline) }` only if V14 has no separator variable.
5. `#scene-navigation .scene.active` background (if `--control-active-bg-color` does not reach it) and `.scene-player` border (core: `--color-bg` + literal `#FFF`).
6. `.directory .directory-item` row lines (`--color-dark-1` literal use) -> `--ui-hairline`.
7. `nav.tabs` inside windows (the settings' tabs): active tab on `--ui-band` (Dolmenwood needs 2 rules here).
8. `.notification` text (`--color-light-3` direct) and `#tooltip` (`--color-cool-5-90` + `--color-light-1` direct): optional, Lucas's call (the notes left them out).
9. Font sizes and weights stay core's; only `font-family` follows `--ui-font-body` through the variables.

### 3.6 Size

- Part A: about 60-80 declarations in about 15 blocks, roughly **90-110 lines** with comments.
- Part B: about **20-35 lines**.
- **Total about 110-150 lines**, against 350-500 by selectors (the notes' estimate). Dolmenwood's full version of the same idea is 412 lines because it also remaps the whole palette, V1 windows and the setup pages.
- Plus: one STYLE-MAP row (file 12, sole owner of "Foundry's own interface"), one or two tests, the to-test list.

## 4. Setting: one or none

- The style rule: the look follows Foundry's colour schemes, no system Theme setting. That stays: core.css has no dark / light of its own.
- Because the file sits in the `system` layer, **any module that sets the same variables (in the `modules` layer) wins without a fight**; a module that styles by selectors also wins whenever its rule reaches the property. So conflicts are softer than the notes feared.
- An off switch would be one Boolean world setting "Style Foundry's interface" (default on) that toggles a class on `<html>` (both precedents do this: Dolmenwood's `uiTheme`, Fabula Ultima's `apply-theme-foundry`). Cost: one setting, about 8 lines of JS in `theme.mjs`, the prefix becomes that class. **Lucas's call: question 1.**

## 5. Risks

1. **V14 names unverified.** Every name comes from V13.351. Dolmenwood (verified on 14) uses most of them, and the V14 notes still name `--font-sans` and the theme classes, but a rename in V14 leaves that part Foundry's own (never broken). Fix: Lucas's file (7).
2. **Variables on elements outside the interface.** `button`, `input`, `.application` rules reach **every** window, ours and modules'. Ours mostly set their own colours (`.twod12-styled` already sets `--button-*`, more specific, same layer, so it wins), but any of our windows that leaned on core's default button or input colours changes look. Needs a pass over our windows in both schemes.
3. **The font swap changes widths.** Source Sans 3 is narrower than Signika: no overflow expected, but sidebar names and tab labels may sit differently. Lucas's check.
4. **Chat messages lose the parchment in both schemes.** By design (the mockup); Dice So Nice and other chat modules that rely on the parchment for contrast may need a look.
5. **Prefix clash.** Core already uses `--ui-scale` and `--ui-fade-*`; a future core `--ui-panel`, say, would collide with ours. A test can pin it (6).
6. **Layer order.** If V14 moved the theme variables above `system` (no sign of it), Part A would lose silently. One look in Lucas's file settles it.
7. **Mixed schemes.** Interface dark + Applications light: the variables follow each element's nearest theme class, so it should work; it needs a test in Foundry.
8. **Licensing.** Foundry's CSS is not open source: Claude reads Lucas's copy for names only; it is never committed (keep it outside the repo or in a git-ignored folder).

## 6. Tests that would guard it

- **`t337` already covers the new file** with no change: `_css.mjs` reads `system.json` "styles", so core.css gets the zero-hex check and the "every `--ui-*` used is defined" check.
- **New test (next free number; 513 is the highest today, check gaps):**
  - core.css declares only custom properties and the allowed visual properties (`color`, `background*`, `border*` colour / style / width / radius, `outline-color`, `box-shadow`, `font-family`, `font-weight`): no `width`, `height`, `margin`, `padding`, `position`, `display`, `inset`, `transform` (the "layout untouched" rule, as a test). The one padding exception in the mockup (hotbar page number) is out unless Lucas keeps it.
  - no `!important`.
  - every core variable it sets is in a pinned list in the test (`CORE_VARS`), so a Foundry rename is one place to audit.
  - none of our `--ui-*` token names equals a known core `--ui-*` name (`--ui-scale`, `--ui-fade-delay`, `--ui-fade-duration`, `--ui-fade-opacity`).
  - core.css is the last entry in `system.json` "styles" and a plain string (the `system` layer, not `layer: null`).
- **to-test.md** rows (Do / Expect, with a PC named): each surface in dark, in light, and Interface dark + Applications light; one module window; the PC sheet (Aveline) and an NPC sheet unchanged.

## 7. What Claude needs from Lucas's Foundry install to confirm the names

**One file is enough: Foundry's main stylesheet, `foundry2.css`** (V13.351's name; check V14 keeps it).

- **Easiest (no searching):** with Foundry running and a world open, open `http://localhost:30000/css/foundry2.css` in the browser, then Save As. If the page is empty, press F12 in Foundry, Elements tab, open `<head>`, and read the `<link rel="stylesheet">` lines: the file Foundry loads first is the one (its name if V14 renamed it).
- **From the install on Windows:** the default place is `C:\Program Files\Foundry Virtual Tabletop\resources\app\public\css\foundry2.css`. If Foundry is installed elsewhere: right-click the Foundry shortcut, "Open file location", then go into `resources\app\public\css\`. Or search the install folder for `foundry2.css` in Explorer.
- **Nice to have (if V14 ships them):** `resources\app\public\less2\themes\dark.less`, `light.less` and `resources\app\public\less2\variables.less` (the readable sources of the same variables).
- **For Part B's selectors (optional):** in a world, F12, Console, paste `copy(document.getElementById("interface").outerHTML)`, then paste into a text file. That is V14's real interface HTML.
- Put the files in Claude's chat or a folder outside the repo; they are not committed.

## 8. Questions for Lucas (one batch, each with a recommendation)

1. **An off switch?** A world setting "Style Foundry's interface" (on by default), for a module conflict or a player who prefers core's look. **Recommendation: yes, world scope, default on** (cheap, and both systems that do this have one); no if you want zero settings.
2. **Remap only the accents, or the whole raw palette?** **Recommendation: accents only** (3.4): smaller, safe in both schemes; the rest stays core's grey until a surface shows it needs more.
3. **Chat messages: drop core's parchment in both schemes** (our panel and border, as the mockup)? **Recommendation: yes**, so core's messages and our cards are one kind of card; whispers and emotes take `--ui-panel-2` (one look, no new colour).
4. **Notifications and core tooltips** (not in the mockup)? **Recommendation: variables only** (panel, border, ink); no selector work until you see them.
5. **Headings in core windows:** h1 / h2 in Source Serif 4, everything else Source Sans 3? **Recommendation: yes** (the "big title only" rule).
6. **The hotbar page number's small panel** (the mockup's one size exception)? **Recommendation: drop it**, so the test can forbid every size property.
7. **Before the build, send `foundry2.css`** (section 7)? **Recommendation: yes**: it turns every "V13.351" in 3.3 into "seen in V14" and settles the layer order (risk 6) in one read.

## Lucas's answers (2026-12-14)

"Yes to all default": the plan as written, with the world setting "Style Foundry's interface", on by default. Waits on `foundry2.css` from Lucas's install to confirm the V14 variable names.
