# 2d12 Foundry VTT v14 — UI/UX Overhaul Inventory

**Base branch:** `pack-action-economy` (`v0.0.542`)  
**Working branch:** `pack-ui-overhaul`  
**Target Foundry:** v14 (`ApplicationV2` / `ActorSheetV2` / `ItemSheetV2`, native `@scope` `.theme-dark` / `.theme-light`)  
**Aesthetic:** Direction 3 — Rich Illuminated Fantasy (deep espresso/obsidian dark + warm vellum light, double-ruled antique gold framing, serif small-caps headers, readable sans body, **flat colored buttons with zero bevel/gradient**).

Tick each row only after its HTML prototype is approved, Foundry code + CSS are migrated, automated tests pass, and live Foundry QA passes.

---

## 1. Foundation & Design System (Phase 1)

| Status | Surface / Asset | Files (`foundry/twod12/`) | Key States & Notes |
|---|---|---|---|
| [x] | Semantic Design Tokens | `styles/tokens.css` (NEW) | Dark (`:root, .theme-dark`) & Light (`.theme-light`), locked Direction 3 muted earthy palette |
| [x] | Core Component Primitives | `styles/primitives.css` (NEW) | `.ui-frame`, `.ui-band`, flat `.ui-btn` variants, `.ui-tier-*`, `.ui-guard`, `.ui-ap-pip`, Option F `.ui-strike-pip`, inputs, tabs |
| [x] | Theme Registration & Fonts | `system.json`, `module/theme.mjs` | `tokens.css` & `primitives.css` registered in `system.json`; `Source Serif 4` display/small-caps + `Source Sans 3` body |
| [ ] | Legacy CSS Retirement | `styles/system.css`, `styles/theme.css`, `tools/build-theme.mjs` | Strangler-fig cutover across Phases 2–5; deleted in Phase 6 |

---

## 2. Chat Cards & MTG-Style LIFO Reaction Stack (Phase 2)

| Status | Surface / Component | Files (`foundry/twod12/`) | Key States & Notes |
|---|---|---|---|
| [x] | **Active Stack Panel (Option A)** | `module/stackpanel.mjs` (NEW), `styles/stack.css` (NEW) | Built `v0.0.543` (`t336`) — LIFO Top→Bottom, colored `[V]`/`[R]`, Trigger/Pass (owner/GM), `Deciding…` (non-owner), hover sync with `rxoverlay.mjs` |
| [x] | Moment & Reaction State Machine | `module/moment.mjs`, `module/startstack.mjs`, `module/triggers.mjs` | Built `v0.0.543` — sequential `landedMoment`, live Stack Panel sync, in-place `attachReactionChain` (zero repost churn) |
| [x] | Unified Action/Feature/Weapon Cards | `module/cardmodel.mjs`, `cardview.mjs`, `actioncard.mjs`, `cardlines.mjs`, `preview.mjs` | `t260` parity preserved |
| [x] | Attack, Save & Check Chat Cards | `module/chatcards.mjs`, `chatframe.mjs`, `chatchips.mjs`, `inline.mjs`, `followup.mjs`, `aftersteps.mjs`, `styles/cards-chat.css` (NEW) | Built `v0.0.543` — Direction 3 muted palette, flat buttons, solid muted Tier badges, written-sum breakdown (`v0.0.533`), in-place reaction chain |
| [x] | Area & Single-Target Damage Cards | `module/ccdamage.mjs`, `damage.mjs`, `dmgcard.mjs` | Built `v0.0.543` — Direction 3 flat controls + in-place reaction chain |
| [x] | System Messages (`sysCard`, `sysLine`) | `module/sysmsg.mjs`, `styles/cards-chat.css` | Built `v0.0.543` — illuminated frame & hairline follow-up lines |
| [x] | Initiative, Turn Ticker, Wounds & Shared Cards | `module/initcard.mjs`, `ticker.mjs`, `rest.mjs`, `share.mjs`, `gencard.mjs`, `artcard.mjs` | Built `v0.0.543` — Direction 3 illuminated framing |

---

## 3. Item Sheets, Roll Dialogs & Utility Windows (Phase 3)

| Status | Surface / Component | Files (`foundry/twod12/`) | Key States & Notes |
|---|---|---|---|
| [ ] | Final `DialogV2` Holdout Removal | `module/actions.mjs:365` (`usedlg`) | Migrate to `RollWindow` / `PickWindow` (`ApplicationV2`); assert zero `DialogV2` in `module/` |
| [ ] | Attack & Save Roll Dialogs | `module/rollwindow.mjs`, `rolldlg.mjs`, `rollinput.mjs`, `rollsource.mjs` | Upgrade bare Save Action dialog (target tiles, caster Banes/Boons, Nonlethal toggle, card preview, triggers) |
| [ ] | Check / Save / Shake Off Window | `module/checkwindow.mjs` | Direction 3 tokens + flat buttons |
| [ ] | Pick Windows, Split Mode & Hands Prompts | `module/pickwindow.mjs`, `split.mjs`, `hands.mjs` | Redesign `[Split]` mode choice & weapon hands prompt; preserve instant click-and-done `pickOne` |
| [ ] | Item Sheet (9 Types) | `module/item-sheet.mjs`, `actionsheet.mjs`, `fxsheet.mjs`, `fxeditor.mjs`, `fxdetails.mjs`, `fxapplied.mjs`, `dmglines.mjs`, `templates/item-sheet.hbs`, `templates/parts/settings.hbs`, `preds.hbs` | Action, Weapon, Armor, Gear, Effect, Feature, Talent, Class, Species; dark + light |
| [ ] | Class, Levels & Species Windows | `module/classwindow.mjs`, `classeditor.mjs`, `classlevels.mjs`, `specieswindow.mjs` | Illuminated framing, flat buttons, highlighted text |
| [ ] | Utility & GM Windows | `module/initwindow.mjs`, `initview.mjs`, `enclog.mjs`, `damagelog.mjs`, `healwin.mjs`, `heightcover.mjs`, `areaheight.mjs`, `clock.mjs`, `builder.mjs`, `genwindow.mjs`, `genaction.mjs`, `refresh.mjs`, `checklist.mjs` | Unified window chrome, dark + light support (including `heightcover` fixed-text cleanup) |

---

## 4. Actor Sheets — PC & NPC (Phase 4)

| Status | Surface / Component | Files (`foundry/twod12/`) | Key States & Notes |
|---|---|---|---|
| [ ] | PC Sheet (`character`) | `module/actor-sheets.mjs`, `pcsheet.mjs`, `sheetmodel.mjs`, `actionrows.mjs`, `inventory.mjs`, `healthview.mjs`, `escblock.mjs`, `templates/actor-sheet-pc.hbs`, `styles/actor-sheets.css` (NEW) | Responsive 540–900px (zero clipped `Use` stamps), remove oversized Down section (compact inline banner when Down), Vigor/Resolve + Classic HP slot, 4-AP + Strike slashes + `dE`, extensible slots for Talents/Magic/Skills |
| [ ] | NPC Sheet (`npc` Main & Loot) | `module/actor-sheets.mjs`, `pcsheet.mjs`, `inventory.mjs`, `templates/actor-sheet-pc.hbs` | Printed stat-block clarity, rank-colored nameplate, always-on Features |
| [ ] | NPC Builder Tab (Volatile — Light Touch) | `module/npcbuilder.mjs`, `npcbudget.mjs`, `templates/actor-sheet-pc.hbs` | Clean Direction 3 token pass only (dark + light readable); no structural rework until Bestiary numbers hold |

---

## 5. Token HUD & Combat Chrome (Phase 5)

| Status | Surface / Component | Files (`foundry/twod12/`) | Key States & Notes |
|---|---|---|---|
| [ ] | Bottom Action HUD | `module/hud.mjs`, `hudview.mjs`, `hudmodel.mjs`, `marks.mjs`, `hide.mjs`, `styles/hud-chrome.css` (NEW) | Flat cost stamps, Basic/Repertoire/Situational/Hands tabs, `v0.0.542` AP/Strike/Esc marks, `Marked by` / `Marks` |
| [ ] | Situational Fixed-Band Frame | `module/sitframe.mjs`, `pickbar.mjs`, `linearea.mjs`, `setup.mjs` | Strictly preserve `v0.0.529` Rule A (buttons never shift height/position) |
| [ ] | Top Combat Strip (Carousel) | `module/carousel.mjs` | High-visibility active-turn gold frame, Ally/Foe plates, `+ / −` AP, Move/Evade, Swap, `R!` Stack badge |
| [ ] | Turn Dock | `module/turndock.mjs` | Direction 3 card chrome, Turn Breakdown clarity |
| [ ] | Token HUD HP Inputs & Status Palette | `module/hudhp.mjs`, `statuspal.mjs` | Preserve `HUD_LAYER_Z = 70` (`v0.0.531`) & zoom-invariant status palette (`v0.0.533`) |
| [ ] | 2d12 Tools Drawer | `module/toolbox.mjs` | Flat illuminated drawer controls |

---

## 6. Canvas Overlays & Final QA (Phase 6)

| Status | Surface / Component | Files (`foundry/twod12/`) | Key States & Notes |
|---|---|---|---|
| [ ] | Reaction Map Overlay | `module/rxoverlay.mjs`, `styles/canvas-overlays.css` (NEW) | Synced rings/arrows/numbered pins with Stack Panel, high contrast over busy maps |
| [ ] | Range, Flanking & Light Overlays | `module/rangeoverlay.mjs`, `flankoverlay.mjs`, `lightoverlay.mjs`, `lightradius.mjs`, `lightlabel.mjs`, `loe.mjs` | Direction 3 semantic palette, legible backing plates |
| [ ] | Zones, Auras & Zone Tooltips | `module/zone.mjs`, `aura.mjs`, `areafx.mjs`, `zonetip.mjs`, `hazard.mjs` | Crisp borders & illuminated hover card (`zonetip.mjs`) |
| [ ] | Token Bars, Conditions, Hide & Fear Lines | `module/healthbar.mjs`, `condnum.mjs`, `condline.mjs`, `hidemark.mjs`, `fearline.mjs`, `mapmark.mjs`, `floattext.mjs`, `effects.mjs` | Legible at all zoom levels, `#twod12-effects` tray in Direction 3 |
| [ ] | Legacy CSS Deletion & Final Audit | `styles/system.css`, `styles/theme.css`, `tools/build-theme.mjs`, `tools/tests/t248.mjs` | Delete legacy files, verify all tests (`run.mjs`, `eslint`, `surfaces.mjs`, `shoot.mjs`) & 1080p stress tests |
