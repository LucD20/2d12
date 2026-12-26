# 2d12 Foundry VTT v14 — UI/UX Overhaul Inventory

**Base branch:** `pack-action-economy` (`v0.0.542`)  
**Working branch:** `pack-ui-overhaul` (`v0.0.582` — Complete)  
**Target Foundry:** v14 (`ApplicationV2` / `ActorSheetV2` / `ItemSheetV2`, native `.theme-dark` / `.theme-light`)  
**Aesthetic:** Direction 3 — Rich Illuminated Fantasy (deep espresso/obsidian dark + warm vellum light, double-ruled antique gold framing, `Source Serif 4` small-caps headers, `Source Sans 3` body, **flat colored buttons with zero bevel/gradient**).  
**Developer & Architecture Guide:** [`foundry/twod12/styles/STYLE-MAP.md`](../../foundry/twod12/styles/STYLE-MAP.md)

---

## 1. Foundation & Design System (Phase 1)

| Status | Surface / Asset | Files (`foundry/twod12/`) | Key States & Notes |
|---|---|---|---|
| [x] | Semantic Design Tokens | `styles/tokens.css`, `module/config.mjs` (`UI_HEX`) | Dark (`:root, .theme-dark`) & Light (`.theme-light`), locked Direction 3 muted earthy palette + `--s-*` legacy bridge |
| [x] | Core Component Primitives | `styles/primitives.css` | `.ui-frame`, `.ui-band`, flat `.ui-btn` variants, `.ui-tier-*`, `.ui-guard`, `.ui-ap-pip`, Option F `.ui-strike-pip`, inputs, tabs |
| [x] | Theme Registration & Portals | `system.json`, `module/theme.mjs` | Universal `renderApplicationV2` & `themePortals` sync; all 11 stylesheets registered in `system.json` & `gallery.html` |
| [x] | Legacy CSS Retirement & Hygiene Guards | `styles/system.css`, `styles/theme.css`, `tools/build-theme.mjs`, `tools/tests/t337.mjs` | All Phase 2–6 legacy surface blocks retired from `system.css` & `build-theme.mjs` and permanently guarded by `t337.mjs` |

---

## 2. Chat Cards & MTG-Style LIFO Reaction Stack (Phase 2)

| Status | Surface / Component | Files (`foundry/twod12/`) | Key States & Notes |
|---|---|---|---|
| [x] | **Active Stack Panel (Option A)** | `module/stackpanel.mjs`, `styles/stack.css` | LIFO Top→Bottom, colored `[V]`/`[R]`, Trigger/Pass (owner/GM), `Deciding…` (non-owner), hover sync with `rxoverlay.mjs` |
| [x] | Moment, Start-Stack & Resolved Reaction Cards | `module/moment.mjs`, `module/startstack.mjs`, `module/triggers.mjs`, `styles/stack.css` | Sequential `landedMoment`, in-place `attachReactionChain`, `.twod12.chat.rx2` migrated to `stack.css`, `UI_HEX` avatar tokens |
| [x] | Unified Action/Feature/Weapon Cards | `module/cardmodel.mjs`, `cardview.mjs`, `actioncard.mjs`, `cardlines.mjs`, `preview.mjs` | Option A unified layout across Foundry & Book (`t260` parity preserved) |
| [x] | Attack, Multi-Target, Save & Non-Roll Chat Cards | `module/chatcards.mjs`, `ccdamage.mjs`, `inline.mjs`, `styles/cards-chat.css` | Clickable small-caps title, trailing-middot traits, written-sum roll & polyhedral SVG damage breakdowns, settled AoE fold |
| [x] | System Messages (`sysCard`, `sysLine`) | `module/sysmsg.mjs`, `initcard.mjs`, `rest.mjs`, `styles/cards-chat.css` | `.twod12.chat.action.sysmsg` & `.twod12.chat.sysline` migrated to `cards-chat.css` (`UI_HEX.band`, zero legacy leaks) |

---

## 3. Item Sheets, Roll Dialogs & Utility Windows (Phase 3)

| Status | Surface / Component | Files (`foundry/twod12/`) | Key States & Notes |
|---|---|---|---|
| [x] | Live Roll/Pick Windows on `ApplicationV2` | `module/rollwindow.mjs`, `checkwindow.mjs`, `pickwindow.mjs` | All live dialogs run on `ApplicationV2` (`actions.mjs` fallback kept solely for headless `t87`) |
| [x] | Attack & Save Roll Dialogs | `module/rolldlg.mjs`, `rollinput.mjs`, `styles/items-dialogs.css` | Flat editorial Option A card + inline `.rd-area`, crisp SVG modifier pips, single-line target ladder, live formula footer; dead pre-Option-A helpers removed |
| [x] | Check / Save / Shake Off Window | `module/checkwindow.mjs`, `styles/items-dialogs.css` | `.application.ckwin` migrated out of `build-theme.mjs` into `items-dialogs.css` with semantic `.a-body`/`.a-mind`/`.a-appeal`/`.a-instinct` classes |
| [x] | Pick Windows, Split Mode, Hands, Class & Species | `module/pickwindow.mjs`, `classwindow.mjs`, `specieswindow.mjs`, `styles/items-dialogs.css` | `.application.pickwin` migrated out of `build-theme.mjs` into `items-dialogs.css` |
| [x] | Item Sheet (9 Types) & Utility Windows | `module/item-sheet.mjs`, `actionsheet.mjs`, `fxsheet.mjs`, `initwindow.mjs`, `enclog.mjs`, `clock.mjs`, `styles/items-dialogs.css` | Unified Direction 3 framing, flat bronze primary buttons, `UI_HEX` Escalation chips |

---

## 4. Actor Sheets — PC & NPC (Phase 4)

| Status | Surface / Component | Files (`foundry/twod12/`) | Key States & Notes |
|---|---|---|---|
| [x] | PC & NPC Sheets (`character`, `npc`) | `module/actor-sheets.mjs`, `pcsheet.mjs`, `templates/actor-sheet-pc.hbs`, `styles/actor-sheets.css` | Illuminated gold PC / rank-colored NPC nameplates, fixed-width `5.8ch` HP numbers, diamond frequency marks, blue AP diamonds, upright crimson Strike tally bars, stepped gold Escalation bars (NPC Elite), Down-in-Hooks cell (0px jump), zero inline hexes, `!important`-free |
| [x] | NPC Builder Tab (Volatile — Light Touch) | `module/pcsheet.mjs`, `npcbudget.mjs`, `styles/tokens.css` | Inherits Direction 3 palette cleanly via `--s-*` bridge |

---

## 5. Token HUD & Combat Chrome (Phases 5a & 5b)

| Status | Surface / Component | Files (`foundry/twod12/`) | Key States & Notes |
|---|---|---|---|
| [x] | 4-Zone Bottom Token HUD & Party Strip | `module/hud.mjs`, `hudview.mjs`, `styles/hud.css` | Fixed `172px` translucent (`82%` + `blur(8px)`) ledger: Lean Identity (`260px`) \| 3-Tab Action Deck \| Situational & Target Glance + Docked `.hud-ask` (`298px`) \| Docked 2×5 Macro Hotbar (`70px`) |
| [x] | Top Combat Strip & GM AP Float | `module/carousel.mjs`, `styles/chrome.css` | Medallion plate geometry preserved in translucent Direction 3 tokens with unified sheet AP/RP/Strike/Escalation pips |
| [x] | Turn Dock & End-of-Turn Card | `module/turndock.mjs`, `styles/chrome.css` | Editorial Ledger Turn Dock (`#twod12-dock`) and `.twod12.chat.turnend` card |
| [x] | Right-Click Token HUD & Alphabetical Status Palette | `module/hudhp.mjs`, `statuspal.mjs`, `styles/chrome.css` | `HUD_LAYER_Z = 70`, zoom-invariant scaling, `#token-hud button.control-icon` styling, left-aligned headers, alphabetically sorted status groups |
| [x] | 2d12 Tools Drawer | `module/toolbox.mjs`, `styles/chrome.css` | Translucent Direction 3 popover with flat `ON`/`OFF` pills |

---

## 6. Canvas Overlays, Final Audit & Developer Guide (Phase 6)

| Status | Surface / Component | Files (`foundry/twod12/`) | Key States & Notes |
|---|---|---|---|
| [x] | HTML Map Overlays & Zone Tooltips | `module/effects.mjs`, `zonetip.mjs`, `clock.mjs`, `lightlabel.mjs`, `styles/overlays.css` | Slim centered hour-only `.twod12-timebar`, drag- & token-aware `.twod12-zonetip` auto-hide, `#twod12-effects`, `#twod12-lightlevel`/`#twod12-lightpop`, fallback `.twod12-linebar` |
| [x] | PIXI Overlays & Player-Colored Zones | `module/rxoverlay.mjs`, `condline.mjs`, `template.mjs`, `healthbar.mjs` | Antique gold placement preview + owning player's Foundry color on placed regions (`template.mjs`); `UI_HEX`-synced `rxoverlay.mjs` & `condline.mjs`; `healthbar.mjs` preserved as requested |
| [x] | Surface-by-Surface Audit & Developer Guide | `styles/STYLE-MAP.md`, `CLAUDE.md`, `tools/tests/t337.mjs` | Dead helpers/imports/inline hexes purged (`0` ESLint warnings/errors across all `module/*.mjs`); authoritative UI & new-feature guide written in `styles/STYLE-MAP.md` |
