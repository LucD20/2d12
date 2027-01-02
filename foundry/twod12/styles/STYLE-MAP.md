# 2d12 Foundry UI — Modular Architecture & New-Feature Guide

Authoritative developer guide for the **Direction 3 (Rich Illuminated Fantasy — Editorial Ledger)** UI architecture. Read this before changing any styling or building new mechanics, windows, tabs, cards, HUD items, or canvas overlays.

---

## 1. Stylesheet Load Order & Sole-Owner Architecture (`system.json`)

Every active UI surface has **one modular CSS owner** loaded after legacy `system.css` and `theme.css`. Modular files use **100% `--ui-*` tokens** with **zero hardcoded hex colors** (enforced automatically by `tools/tests/t337.mjs`).

| Order | File | Role & Ownership | Hard Rules |
|---:|---|---|---|
| 0 | `styles/core.css` | **Sole owner** of Foundry's own interface (v0.1.60): scene controls, scenes, players, hotbar, sidebar, plain chat messages, Foundry's windows, forms, menus, tooltip. Section 8 | First in the list, so every sheet of ours beats it. Only colors, fonts, corners, shadows (t804) |
| 1 | `styles/system.css` | Legacy structural base (unmigrated Item Sheet editor grids, NPC Builder table layout, Checklist bar) | **Frozen.** Never add new styles here. Retired Phase 2–6 blocks are permanently stripped and guarded by `t337.mjs`. |
| 2 | `styles/theme.css` | Generated from `tools/build-theme.mjs` for remaining `system.css` rules | **Never edit by hand.** Run `node foundry/twod12/tools/build-theme.mjs` only if retiring another legacy block. |
| 3 | `styles/tokens.css` | **Single source of truth** for all `--ui-*` CSS tokens (`.theme-dark` & `.theme-light`) + `--s-*` legacy bridge | **Only CSS file allowed to contain `#hex` values.** |
| 4 | `styles/primitives.css` | Shared Direction 3 frames (`.ui-frame`), header bands, flat buttons (`.ui-btn`), AP/RP/Strike/Escalation pips, hairlines | 100% `var(--ui-*)`; zero hexes. |
| 5 | `styles/cards-chat.css` | **Sole owner** of Chat Cards (`.twod12.chat.cc`), System Cards (`.twod12.chat.action.sysmsg`), and System Lines (`.twod12.chat.sysline`) | Prefix `.cc` selectors with `.twod12-type .twod12.chat.cc .cc-card`. Zero hexes. |
| 6 | `styles/stack.css` | **Sole owner** of the live MTG-style LIFO Reaction Stack (`#twod12-stack`) and Resolved/Start-Stack Chat Cards (`.twod12.chat.rx2`) | 100% `var(--ui-*)`; zero hexes. |
| 7 | `styles/items-dialogs.css` | **Sole owner** of Roll Dialogs (`.twod12.rolldlg`), Unified Option A Action Cards (`.twod12.acard.d2.st`), Check/Save Windows (`.twod12.rolldlg.ckd`, option D since v0.0.653), Pick/Class/Folk Windows (`.application.pickwin`, `.classwin`), Item Sheets, and Utility Windows | 100% `var(--ui-*)`; zero hexes. |
| 8 | `styles/actor-sheets.css` | **Sole owner** of PC & NPC Actor Sheets (`.twod12.sheet.pcs.ps2`) | **Zero `!important`** (not even the literal word inside comments — guarded by `t337.mjs`). Zero hexes. |
| 9 | `styles/hud.css` | **Sole owner** of the 4-Zone Bottom Token HUD & Party Strip (`.twod12-hud`) and docked Macro Hotbar (`.h3-hot`, `.hud-hot`) | 100% `var(--ui-*)`; zero hexes. |
| 10 | `styles/chrome.css` | **Sole owner** of Top Combat Strip (`#twod12-carousel`), GM AP Float (`#twod12-apfloat`), Turn Dock (`#twod12-dock`, `.twod12.chat.turnend`), Right-Click Token HUD (`#token-hud .twod12-hphud`, `.twod12-statuspal`, `button.control-icon`), 2d12 Tools Drawer (`.twod12-toolbox`), and the Combat tab (`.twod12-ctw`, v0.0.963) | 100% `var(--ui-*)`; zero hexes. |
| 11 | `styles/overlays.css` | **Sole owner** of Active Effects Tray (`#twod12-effects`), Zone Hover Tooltip (`.twod12-zonetip`), World Time Bar (`.twod12-timebar`), Light Indicator/Popover (`#twod12-lightlevel`, `#twod12-lightpop`), and Map Prompt Bars (`.twod12-linebar`, `#twod12-targeting`, `#twod12-movebar`, `#twod12-movetag`, the area's side view `.twod12-areaside`) | 100% `var(--ui-*)`; zero hexes. |
| 12 | `styles/look-classic-tokens.css` | The Classic look's values: its sizes (`--look-*`), pictures (`--art-*`) and paint (`--cl-*`). Section 7 | May hold `#hex`, as `tokens.css` does |
| 13 | `styles/look-classic.css` | The Classic look's paint over every surface above. Section 7 | **Paint only** (t618); every rule starts with `html.look-classic` |

---

## 2. Surface → JS / Template → CSS Lookup Table

| UI Surface | JS / Template Source (`foundry/twod12/`) | CSS Owner |
|---|---|---|
| **Global Palette, Fonts & Radii** | `module/theme.mjs`, `module/config.mjs` (`UI_HEX`) | `styles/tokens.css` |
| **Shared Buttons, Frames & Pips** | — | `styles/primitives.css` |
| **PC & NPC Actor Sheets** | `templates/actor-sheet-pc.hbs`, `module/actor-sheets.mjs`, `module/pcsheet.mjs`, `module/statsyms.mjs`, `module/skillstab.mjs` (v0.0.662: the Skills tab, section 6b), `module/npcbuildertab.mjs` (v0.0.665: the NPC Builder tab, section 6c) | `styles/actor-sheets.css` |
| **Unified Action / Feature / Weapon Cards** | `module/cardmodel.mjs`, `module/actioncard.mjs`, `module/cardlines.mjs`, `module/preview.mjs` | `styles/items-dialogs.css` (`.twod12.acard.d2.st`) |
| **Attack & Save Roll Dialogs** | `module/rollwindow.mjs`, `module/rolldlg.mjs`, `module/rollinput.mjs` | `styles/items-dialogs.css` (`.twod12.rolldlg`) |
| **The damage window** (v0.0.764) | `module/dmgwindow.mjs`, `module/dmgdlg.mjs` (input: `actions.mjs damageInput`) | `styles/items-dialogs.css` (section 8, `.twod12.rolldlg.dmgwin`: the roll dialog's rules and its own few) |
| **Check / Save / Shake Off Window** | `module/checkwindow.mjs` | `styles/items-dialogs.css` (`.twod12.rolldlg.ckd`: the roll dialog's `.rd-*` rules, section 2 its own few) |
| **The Class sheet's Magic part; `{ }`, an item as text** (v0.1.13) | `module/classsheet.mjs` (`magicHtml`), `module/itemcode.mjs` | `styles/items-dialogs.css` (the two last blocks: `.mg-*`, `.cv-*`) |
| **Pick, Confirm, Split, Hands, Class & Folk Windows** | `module/pickwindow.mjs`, `module/classwindow.mjs`, `module/folkwindow.mjs`, `module/split.mjs`, `module/hands.mjs` | `styles/items-dialogs.css` (`.application.pickwin`, `.classwin`) |
| **The character creation window** (v0.0.664) | `module/createwin.mjs` | `styles/items-dialogs.css` (section 7, `.application.crwin`) |
| **Item Sheets (9 Item Types)** | `templates/item-sheet.hbs`, `module/item-sheet.mjs`, `module/actionsheet.mjs`, `module/fxsheet.mjs`; the book-look sheets (v0.0.657: Folk; v0.0.659: Class): `module/itemview.mjs`, `module/folksheet.mjs`, `module/classsheet.mjs` (section 4b, `.is-*`) | `styles/items-dialogs.css` (+ structural grids in `system.css`) |
| **A check's line in the rule editor** (v0.1.3) | `module/fxsheet.mjs issueHtml` (under a rule, an ending, a row, a Reaction's line, a Chain's stop) | `styles/items-dialogs.css` (`.fr-tab .fl-issue`; `.warn` for a warning) |
| **Utility Windows (Initiative, Encounter Log, Damage Log, Clock, Cover/Height)** | `module/initwindow.mjs` (HTML: `initview.mjs`; the map's marks and Build Squad's bar: `initmap.mjs`, its CSS in `overlays.css`), `module/enclog.mjs`, `module/damagelog.mjs`, `module/clock.mjs`, `module/heightcover.mjs`, `module/areaheight.mjs`, `module/areapics.mjs` (v0.0.933) | `styles/items-dialogs.css` |
| **Chat Cards (Attack, Multi-Target, Save, Non-Roll, Damage)** | `module/chatcards.mjs`, `module/ccdamage.mjs`, `module/inline.mjs`, `module/twod12.mjs` | `styles/cards-chat.css` (`.twod12.chat.cc`) |
| **System Chat Cards & One-Liners (`sysCard`, `sysLine`)** | `module/sysmsg.mjs`, `module/initcard.mjs`, `module/rest.mjs`, `module/mark.mjs` | `styles/cards-chat.css` (`.sysmsg`, `.sysline`) |
| **Active Reaction Stack & Resolved Reaction Cards** | `module/stackpanel.mjs`, `module/moment.mjs`, `module/startstack.mjs` | `styles/stack.css` (`#twod12-stack`, `.twod12.chat.rx2`) |
| **Bottom Token HUD & Party Strip** | `module/hud.mjs`, `module/hudview.mjs`, `module/marks.mjs`, `module/hide.mjs` | `styles/hud.css` (`.twod12-hud`) |
| **Top Combat Strip, Turn Dock, Status Palette, Tools Drawer & the Combat tab (v0.0.963)** | `module/carousel.mjs`, `module/turndock.mjs`, `module/hudhp.mjs`, `module/statuspal.mjs`, `module/toolbox.mjs`, `module/tracker.mjs`, `module/trackerview.mjs` (rows and buttons shared with the Order tab: `hud.css` 3b) | `styles/chrome.css` |
| **HTML Map Overlays (Effects Tray, Zone Tip, Time Bar, Light, Linebars)** | `module/effects.mjs`, `module/zonetip.mjs`, `module/clock.mjs`, `module/lightlabel.mjs`, `module/pickbar.mjs`, `module/setup.mjs`, `module/linearea.mjs`, `module/leanbar.mjs` (v0.0.843), `module/areaplace.mjs` (v0.0.931) | `styles/overlays.css` |
| **PIXI Map Overlays (Reaction Arrows/Pins, Alt Conditions, Zone Placement)** | `module/rxoverlay.mjs`, `module/condline.mjs`, `module/mapmark.mjs`, `module/template.mjs`, `module/healthbar.mjs` | `module/config.mjs` (`UI_HEX`) + `module/mapmark.mjs` |

---

## 3. How to Restyle or Re-Theme the UI in Minutes

Because colors, fonts, borders, and radii are centralized, global visual updates require **no per-component hunting**:

1. **Change Palette, Contrast, Typography, or Corner Radii Globally:**
   - Edit **only** `foundry/twod12/styles/tokens.css` (`:root, .theme-dark` and `.theme-light`).
   - Mirror any changed JS/PIXI hex values in `export const UI_HEX` inside `foundry/twod12/module/config.mjs` (and `book/rules.css` `:root` if changing shared book Tier/Frequency colors).
   - Because `tokens.css` also bridges `--s-*` → `--ui-*`, even remaining legacy `system.css`/`theme.css` surfaces update automatically.
2. **Change Pips (AP, RP, Strike, Escalation) or Shared Buttons:**
   - Edit the `--ui-pip-*`, `--ui-strike-*`, `--ui-btn-*` tokens in `styles/tokens.css` and shared classes in `styles/primitives.css`. Actor Sheet (`actor-sheets.css`), Token HUD (`hud.css`), and Combat Chrome (`chrome.css`) all reference the same `--ui-*` pip/button tokens.
3. **Change Layout of a Specific Surface:**
   - Open Section 2 above, locate the single CSS owner file (e.g. `styles/hud.css`), and edit only that file. Never copy rules back into `system.css` or `tools/build-theme.mjs`.

---

## 4. Developer Playbook: Building New Features & Mechanics

Follow these patterns whenever adding new game systems (e.g., **Talents**, **Magic Paths/Schools/Spells**, **Skills**, **Upkeep**, **Bestiary abilities**, or **new combat tools**) so new features inherit the UI automatically with zero tech debt:

### A. Adding New Cards, Traits, Spells, or Item Mechanics
1. **One Card Everywhere (`cardmodel.mjs` — guarded by `t260`):**
   - Never hand-write bespoke card HTML inside a sheet, dialog, or tooltip.
   - Add new card lines or trait groups in `module/cardmodel.mjs` (and mirror structural changes in `book/cards/structure.json` + `book/cards.py` so `t260` passes) and `module/actioncard.mjs`.
   - Every face — Actor Sheet expandable row, Item Sheet preview, Roll Dialog Option A card, Chat `Card` popup, Class/Pick Window, and Zone Hover Tooltip (`zonetip.mjs`) — updates from that single model.
2. **Data-Driven Automation Only (Zero Hardcoded Card Names — guarded by `t164`):**
   - Never write `if (item.name === "Fireball")` in `module/`.
   - Express new mechanics as general settings on Actions/Effects/Passives (`module/data.mjs`, a rule in `rules[]`: `docs/EFFECTS-PROTOCOL.md`) or inline enrichers (`@Damage`, `@Save`, `@Check`, `@Condition`, `@Boon`, `@Guard`, `@Move`, `@Use`) in `module/inline.mjs`.

### B. Opening Choices, Prompts, or New Windows
1. **Never use Foundry's `Dialog` or `DialogV2`:**
   - **Confirmation, Number/Text Input, or Option Choice in a Window:** Call `pickConfirm(...)`, `pickInput(...)`, or `pickOne(...)` from `module/pickwindow.mjs`. It automatically renders in Direction 3 (`.application.pickwin` in `styles/items-dialogs.css`). Choosing a creature is never a window: `pickTarget(...)` from `module/pickbar.mjs` asks in the HUD (v0.0.987).
   - **Check / Save / Shake Off Roll Prompt:** Call `askRoll(...)` (`module/actions.mjs`), which opens `module/checkwindow.mjs` (`.twod12.rolldlg.ckd`): the roll dialog's option D, built from `rolldlg.mjs`'s pieces (since v0.0.653).
   - **On-Map / Tactical Step Prompt (Targeting, Movement, Area, Critical Choice):** Render a `.twod12-linebar` via `pickbar.mjs` / `sitframe.mjs` into `hudAskSlot()` (`hud.mjs`). It docks cleanly into the right pane of the Token HUD with zero floating-window clutter (`styles/hud.css` + fallback in `styles/overlays.css`).
   - **Brand-New Custom Window:** Subclass `HandlebarsApplicationMixin(ApplicationV2)` (or `ApplicationV2`). `module/theme.mjs` (`renderApplicationV2` hook) automatically attaches `.twod12-type` and syncs `.theme-dark` / `.theme-light`. Put its styles in `styles/items-dialogs.css` using `var(--ui-*)`.

   - **Something that counts on an Attack or Save roll (a new Effect, Talent or spell that adds a Boon, a Bane, a Flat or damage):** never a new chip or row in the roll dialog. It reaches the dialog as a chip from `rollinput.mjs` and the dialog draws it as a line of the ledger (`rolldlg.mjs` `lineOf` / `ledger`: the groups "The roll", "Each target" / "Their Saves", "Damage", "Defense"; option D, v0.0.646 to v0.0.651); its sum shows in the result box (`sumTerms`). Its words come from the rule's sentence; a gate that is closed says why (`fxrules.mjs gateWhyNot`). The group headings' fold is remembered per user (the user flag `twod12.rollFolds`).

### C. Posting to Chat
1. **Never post unstyled HTML or raw strings to `ChatMessage.create`:**
   - **Short One-Line Follow-Up** (mark change, heal, movement, resource tick, reminder): Call `sysLine(faIcon, html)` from `module/sysmsg.mjs` (styled by `.twod12.chat.sysline` in `styles/cards-chat.css`).
   - **Titled Event Card** (Rest, Breather, Sleep, Initiative, summary): Call `sysCard(title, lead, body)` from `module/sysmsg.mjs` (styled by `.twod12.chat.action.sysmsg` in `styles/cards-chat.css`).
   - **Reactions / Encounter-Start Triggers:** Register moments in `module/moment.mjs` or `module/startstack.mjs`; live prompts render automatically in `#twod12-stack` (`module/stackpanel.mjs`, `styles/stack.css`) and attach `↳ Triggered` / `↳ Interrupted` in-place onto the triggering Chat card.

### D. Adding Actor Sheet Sections or Tabs (e.g., Magic, Skills, Upkeep)
1. **Compute in `module/pcsheet.mjs`, Render Cleanly in `templates/actor-sheet-pc.hbs`:**
   - Normalize all numbers, labels, and state flags in `pcSheetContext` (`module/pcsheet.mjs`).
   - **Never** put `#hex` literals in `templates/*.hbs` (guarded by `t337.mjs`) or new hex strings in `pcsheet.mjs`. Emit semantic class names (e.g., `rc-{{k}}`, `fq-{{key}}`, `ps-dot gold`) and map them to `var(--ui-*)` in `styles/actor-sheets.css`.
   - Keep `styles/actor-sheets.css` **100% free of `!important`** (do not even write the substring `!important` inside a CSS comment in `actor-sheets.css`, as `t337.mjs` checks raw file text).
   - Keep `.ps-body` as `display: block; width: 100%; max-width: 100%; min-width: 0; box-sizing: border-box;` so wide tab content never overflows narrow windows.

### E. Adding Status Conditions, HUD Situational Entries, or Canvas Overlays
1. **New Condition / Status:** Add the document in `tools/content.mjs` and list its status ID under the appropriate category in `STATUS_GROUPS` in `module/statuspal.mjs` (entries sort alphabetically by display name automatically; styled by `styles/chrome.css`).
2. **New HUD Situational Section:** Build a collapsible block following `marks.mjs` / `hide.mjs` and wire it in `hud.mjs` + `hudview.mjs` (`rightHtml`). Hairline tabs in `.hb-right` automatically appear only when `Situational` or `Target` has content.
3. **New Body Portal or PIXI Overlay:**
   - If appending a new fixed HTML element to `document.body` or `#interface`, add its selector to `PORTAL_SELECTORS` in `module/theme.mjs` (`themePortals()`) so it receives `.twod12-type` and `.theme-dark`/`.theme-light`, and style it in `styles/chrome.css` or `styles/overlays.css`.
   - For PIXI canvas graphics, import `UI_HEX` from `module/config.mjs` or `INK, GOLD, PLATE_BG, plate` from `module/mapmark.mjs` (note: placed scene regions use the owning player's Foundry color via `userColor` in `module/template.mjs`, while active placement preview uses antique gold).

### F. Damage Text Colors (which part of "[V] 1dE Fi" takes which color; playtest 24, B13)
The book's rule (`book/rules.css`), the same on every surface: card, chat card, roll dialog, sheet, HUD, tooltip.
| Part | Example | Color | Weight | Where it comes from |
|---|---|---|---|---|
| The pool's tag or icon | `[V]` → heart, `[R]` → brain | painted, its own colors (v0.0.924) | 18px at least | `poolIcon` / `poolIc`; `i.dti.dti-v`, `i.dti.dti-r` |
| The damage type's icon | the flame before "Fire" | painted, its own colors | 18px at least | `TWOD12.subtypeIcons` → `i.dti.dti-fi` (`primitives.css`; files: `icons/damage/`, drawn in `tools/damage-icon-art.mjs`) |
| The pool's numbers and dice | `1dE`, `1[W] + [Mod]`, `1d8! + 2` | the pool's ink | **the surrounding text's** (no bold of its own) | `config.mjs colorToken` → `.pool-b` / `.pool-m` |
| The damage code | `Fi`, `Sl` | its damage type's color (`TWOD12.subtypeInk` on light, `subtypeColors` via `--sc-d` on dark) | 600 | `.dcode`, `.dtamt`, `.cc-sub`, `.rd-sub` |
- A surface never restyles these classes with its own weight. A surface whose page tokens are wrong for it gives the shared classes its inks by setting `--c-body` / `--c-mind` on its root (the roll dialog: `items-dialogs.css`, `.twod12.rolldlg`), never a `.pool-b { … font-weight }` rule of its own.
- A Tier line's own damage, drawn as the line's subject and not as rules text, keeps its line's weight: the roll dialog's `.rdc-pv` (bold, in the pool's ink), the chat card's `.cc-dmgline` (600, in ink with the pool's icon).
- A change to these colors is checked on every surface with the gallery (`node tools/gallery/shoot.mjs`: the roll dialog is its `roll` face in the `dialog` wrap), not by a text test on one surface.

### G. Washes: a Heading That Fades from a Color (v0.0.911)
- Add `${wash(key)}` (`module/util.mjs`) to the heading's class: a Frequency, an Attribute, `vigor` / `resolve`, `cond` / `fx` or a Path. It gives `.wh-<key>` (`primitives.css`), which only sets `--wh`; an unknown key gives nothing, so the heading stays plain.
- The surface's own stylesheet draws the fade, under `[class*="wh-"]`, with the strengths and grounds of `tokens.css` (`--ui-wash-*`). A new hue: its token in both themes, its `.wh-` line, its name in `WASHES` (t610 checks the three).
- Behind words over another ground, draw it on a `::before` with `z-index: -1` and `isolation: isolate` on the heading, and fade to `transparent`. The actor sheet's page, heading words and wash are its own tokens (`--ui-sheet-bg`, `--ui-head`, `--ui-wash-sheet`, `--ui-wash-sheet-end`, v0.0.922).
- A rule for the light sheet only goes in `actor-sheets.css` section 9, inside `@scope (.theme-light) to (.theme-dark)`: there a selector starts at the themed element or below it, so never with `.twod12-type` or `.twod12-actor`.

### H. The Button in a Text (v0.0.920)

`a.twod12-inline` (every @Condition, @Save, @Damage..., `module/inline.mjs mkEl`) has one look on every surface, in `primitives.css`. Never restyle it for one surface; only the typed message's states (`.used`, `.none`) are in `cards-chat.css`.

---

## 5. Preserved Test-Compatibility Invariants (Do Not Delete)

During future cleanups, preserve these intentional paths asserted by the test suite:
- **`module/actions.mjs` (`askRoll` → `DialogV2.prompt` fallback):** Never reached in live Foundry (`ApplicationV2` routes to `openCheckRoll` / `RollWindow`), but required by headless Node test `t87.mjs` where `ApplicationV2.prototype.render` is absent.
- **`module/hudview.mjs` (`oldBarHtml` / `sideHtml`):** Used when the HUD is folded (`m.folded`) and asserted by `t254.mjs` and `t279.mjs`.
- **`module/moment.mjs` (`PALETTE`):** Exact `["#f0b54a", "#5fc4c0", "#b48ce0", "#7fc97f"]` array is asserted by `t210.mjs`.
- **`module/pcsheet.mjs` (`rowOf` → `fc:`):** Exact `fc: (SHEET_FREQ[reaction ? "reaction" : sec] ...)` line is asserted by `t217.mjs`.
- **`templates/actor-sheet-pc.hbs` (Basic Action `--lnf`):** `style="--lnf:{{#if off}}var(--s-faint){{else}}var(--s-fq-{{fq}}){{/if}}"` is asserted verbatim by `t281.mjs` (`--s-faint` and `--s-fq-*` map to `--ui-*` in `tokens.css`).
- **Tooltip Discipline (`t264.mjs`):** Icon-only buttons use `aria-label="..."`, never `title` or `data-tooltip`. Only HP bars, disabled-button reasons, and `zonetip.mjs` use hover tooltips unless explicitly requested by Lucas.

---

## 6. Mandatory Pre-Push Verification Checklist

Run all five checks from the repo root before bumping `system.json` and pushing:

1. **CSS & Template Hygiene + Retirement Guards (`t337`):**
   `node foundry/twod12/tools/tests/run.mjs t337` → `1 ok, 0 changed, 0 failed` (verifies zero undefined `--ui-*` tokens, zero `#hex` in modular CSS & `.hbs` templates, `!important`-free `actor-sheets.css`, and zero retired rules in `system.css`/`theme.css`).
2. **ESLint Across All Modules:**
   `npx eslint@8 --no-eslintrc -c foundry/twod12/tools/eslint.json --ext .mjs foundry/twod12/module` → `0 errors, 0 warnings`.
3. **Full 334-Test Suite:**
   `node foundry/twod12/tools/tests/run.mjs` → `334 ok, 0 changed, 0 failed`.
4. **Checklist Sync (`t268`):**
   `node foundry/twod12/tools/build-checklist.mjs --check` → clean.
5. **The changelog (`t183`):** the version's entry is at the top of `foundry/twod12/docs/reference.md` (the copy `foundry/reference.md` was removed on 2026-12-09).

---

## 7. The Two Looks: Modern and Classic (v0.0.926, v0.0.927)

Lucas, 2026-12-22: "Is there a way for we to make sure both are affect on future changes of layout?", then "Build it this way". The player's setting `look` puts the class `look-classic` on `<html>` (`module/theme.mjs applyLook`); Modern has no class.

- **A layout change is made once**, in the surface's own file and markup. Never write a second markup or a second layout for a look.
- **`look-classic.css` only paints:** colors, backgrounds, border colors, radii, shadows, and `::before` / `::after` overlays. A size, margin, padding or display there fails t618.
- **A size Classic needs different** is a `--look-*` token: the surface's file reads it, `tokens.css` holds Modern's value, `look-classic-tokens.css` Classic's.
- **Modern's stat and tab symbols are drawn in `module/statsyms.mjs`** (v0.0.955): filled, on a 24 grid, one part in bronze (`sym-b`); a new stat or tab gets one there and a painted one for Classic.
- **A picture is asked for by name** (`--art-dmg-fi`, `--art-stat-speed`, `--art-tab-actions`): a new damage type, stat, tab, Attribute or Weapon Group needs its picture in both looks. The art is `tools/look/`; `node tools/gen-look-icons.mjs` writes `icons/modern/` and `icons/classic/` (the painted damage icons stay `icons/damage/`, `gen-damage-icons.mjs`; the book uses them too).
- **A token's picture off the map** is written with `module/tokenpic.mjs` (`tokenPic`, `picHtml`), never `texture.src` (v0.0.956; t642): it carries the token's scale, and a large one fades past its frame (`primitives.css`, `.tkp`). A new frame that cuts its picture joins the `:has(> img.tkp.big)` list there.
- **A new kind of element** works in Classic at once but looks plain: paint it in `look-classic.css` in the same version.
- **Before a release that changes a sheet, the HUD or a chat card:** `node ../gallery/looks/shoot.mjs` (from `foundry/twod12`, about 15 s) draws both looks, dark and light, in `foundry/gallery/looks/shots/`. Look at each picture. It also prints low contrast and HUD boxes of another size.
- **One AP mark, one cost chip (Lucas, v0.0.927: "The AP chips should all be the same, sheet, chat, strip etc"; t619):** an AP is drawn alike on the sheet, the HUD, both strips, the Turn dock and the end-of-turn card; only its size differs (`--look-pip`, `--look-mark*`). A cost standing alone is the chip of `primitives.css` ("The cost chip"): give a new one the class `apmark` or `rmark`.
- **What is drawn on the map (v0.0.934):** the hit and the numbers on tokens are PIXI, where CSS can't reach. Classic's pictures are in `module/classicfx.mjs`; place and time are shared (`floattext.mjs`, `impactfx.mjs`). Classic's motion is held pictures (`step-end` keyframes named `cl*`), never a glide or a fade.
- **A color rule reads its own window's scheme (v0.0.946):** `.twod12-actor.theme-light ...`, never `.theme-light .twod12-actor ...`: a sheet can be light on a dark Foundry. A new window or bar also needs `color: var(--ui-ink)`. After a change of a color or a theme rule: `node ../gallery/looks/nested.mjs` (about 40 s) must end with "leaks: 0"; t635 checks the rule's form.
- **The other windows:** `node ../gallery/looks/rest/shoot.mjs` (about a minute; name groups to draw fewer) draws every other window, the special chat cards and the Reactions report in both looks, in `foundry/gallery/looks/rest/shots/`. Run it too before a release that touches them.

---

## 8. Foundry's Own Interface (`styles/core.css`, v0.1.60)

- **How it works:** Foundry's stylesheet sits in lower cascade layers than a system's, so `core.css` sets Foundry's own CSS variables on the elements that read them (a variable set only on `<html>` would not reach a window of another scheme), and paints by selector only what no variable carries. Names and reasons: `foundry/mockups/core-theme/build-plan.md`.
- **The edge:** its `@scope` stops at every 2d12 window, bar and card (`.twod12`, an id or class starting `twod12-`). A new window needs the class `twod12`, as all have. The one exception: Foundry's players' box, which the HUD carries inside itself, is styled past the scope (section 8 of the file).
- **The switch:** the world setting "Style Foundry's interface" puts `twod12-core` on `<html>` (`theme.mjs applyCoreUi`). A plain chat message takes the Interface's scheme (`themeCoreMessages`); Foundry draws it light.
- **Classic:** `look-classic.css` section 37; every rule there starts `html.look-classic.twod12-core`. The journal's list of pages has a bronze seam there (`--clr-core-side-sh`), and no leather (v0.1.90). Inside `core.css`'s `@scope` no selector may name `<html>`: it would reach nothing (v0.1.89, t804).
- **Check:** `node ../gallery/looks/shoot-core.mjs` (15 s) draws both looks, dark, light and mixed, over a stand-in for Foundry; its three lists must be 0. In Foundry, `game.twod12.coreUi()` lists the variables that Foundry doesn't have.
