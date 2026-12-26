# Impeccable detector: a one-off review of 2d12's UI files

- Date: 2026-12-02. Tool: `impeccable` 4.13.0 (npm, Paul Bakaus, Apache-2.0). The engine shipped as the npm platform package `@impeccable/cli-linux-x64`, so nothing was downloaded at run time. URL scans used the pre-installed Google Chrome.
- Commands, each run from the scratchpad with `DO_NOT_TRACK=1` and `HOME` pointed at the scratchpad: `impeccable detect --list-rules --json`; `impeccable detect --json --no-config --no-design-system <the 9 modular stylesheets>`; the same on `foundry/mockups/` (the whole folder, recursive) and on `foundry/twod12/templates/`; then the same on 7 URLs served by `python3 -m http.server` on 127.0.0.1 (`sit-review/final.html`, `turn-tracker/index.html`, `hud2/index.html`, `chat-frame.html`, `npc-hud-sheet.html`, `npc-hud-hud.html`, `npc-hud-screen.html`).
- Telemetry off (`DO_NOT_TRACK=1`, which also skips the update check). `--no-config --no-design-system`: no project config, no DESIGN.md, nothing read from or written to `.impeccable/`.
- Nothing installed in the repository: no `npx impeccable install`, no skill, no hook, no `.claude/` or `.impeccable/` written. This file is the only change.
- Review only: no steering command (polish, bolder, colorize...) was run and nothing was fixed. **The decisions stay Lucas's.**

## What the detector could read

- **The 9 modular stylesheets: 0 findings, but that is not a clean bill.** A bare `.css` file gets the regex rules only (the tool says so: "findings are an undercount"). A test file with `transition: all`, `font-family: Inter`, a 9px uppercase tracked label and a purple hex got only `bounce-easing`. So the stylesheets were judged through the pages that load them: `sit-review/final.html` inlines the system's own stylesheets for its "Today" side (the replica), so its findings are mostly the live `hud.css` and `overlays.css`.
- **The templates (`.hbs`): 0 findings, regex only**, for the same reason (no parsed page). Not useful; skip them in future.
- **The mockups folder: 66 HTML pages + 7 CSS + some `.mjs`, 6,966 findings** (static parse: the element rules ran on the HTML). **The 7 URLs: 1,262 findings** (rendered in Chrome at 1280x800, dark scheme).
- The gallery (`tools/gallery/`) has no HTML harness (`shoot.mjs`, `surfaces.mjs`, `data.mjs` and PNGs), so nothing to scan there.
- 21 of the 62 rules fired. The detector has **no** rule for `transition: all` or a missing `:focus-visible`, and none for hardcoded colors without a DESIGN.md (`design-system-color` needs one, which was switched off on purpose). t337 stays the guard for hex colors.

## Findings by rule

Counts: folder scan (file mode) + URL scan. Files: the main hits. "Adv." = advisory (never counted as a failure).

| Rule | Count (files + URLs) | Files hit (main) | One representative line |
|---|---:|---|---|
| `undersized-ui-text` | 2011 + 444 | sit-review (index 1188, final 374), chatone, chatsize, chat-frame, hud2, granted-C2-ladder, turn-tracker | `10px functional text "Advance" (below 11px floor)` (final.html, the HUD's pick bar) |
| `cramped-padding` | 1314 + 3 | sit-review, sit-fixed, npc-hud-sheet, tiers, hud2, granted-C2-ladder | `<span> "tt-seg": children flush against border+bg on top/bottom (no inset)` |
| `border-accent-on-rounded` | 1271 + 200 | sit-review (index 772, final 418), npc-hud-screen/sheet, npc-hud.css, turn-tracker | `#twod12-hud .hb-bar-wrap.h3-wrap`: `border-top: 2px + border-radius: 3px` |
| `tiny-text` | 1004 + 118 | sit-review, sit-fixed, turn-tracker, hud2, chat-frame | `8.75px body text`; `10.5px body text` (`.twod12-linebar .lb-text`) |
| `side-tab` | 884 + 243 | sit-review, npc-hud-hud (84), npc-hud-screen, granted-C2-ladder, style-dark.css, npc-hud.css, ~20 old mockups once each | `.twod12-hud .hb-ask`: `border-left: 3px` (hud.css line 869: gold left bar + `--ui-warn-bg` tint) |
| `tight-leading` | 238 + 40 | sit-review, sit-fixed, npc-hud-screen | `line-height 1.20x (need >=1.3)` (12px/15px HUD lines) |
| `low-contrast` (adv.) | 101 + 41 | 29 pages; npc-hud-sheet worst (21 + 20) | `3.8:1 (need 4.5:1) — text #87755d on #241c16`; `3.9:1 — #87755d on #1f1813` = **`--ui-faint` on `--ui-panel` / `--ui-bg`** |
| `dark-glow` | 29 + 3 | sit-review/final (the live HUD), ~20 old mockups once each | `Zero-offset box-shadow glow (#a88540)` = the bronze pulse, hud.css `@keyframes twod12-sit-pulse` (v0.0.591) |
| `gradient-text` | 28 + 0 | card/ (9), group1-4, hud3, pt6, sheets, save-card (old mockups) | `background-clip: text + gradient` (not in any modular stylesheet) |
| `repeating-stripes-gradient` (adv.) | 20 + 2 | turn-tracker, hud2, and old mockups | `repeating-gradient decorative stripes` (hud.css line 305/312, and `.tt-seg.pre` hatching) |
| `skipped-heading` | 19 + 0 | sit-review/index (14), chatsize, turn-breakdown | `<h1> "Foundry Chat Size" followed by <h3>` |
| `codex-grid-background` (adv.) | 16 + 1 | npc-hud-*, hud3, pt6, chat-frame, group2 | `two-axis grid-line gradient background` (the mock map behind the HUD) |
| `nested-cards` | 9 + 117 | sit-review/final (109), npc-hud-hud/screen/sheet | `Card inside card`: `.h3-pane.h3-p-sit > .h3-sit.on > .hb-ask` (80), `.h3-sit-urg > .h3-si.pulse` |
| `repeated-container-text` | 8 + 1 | sit-review/index, npc-hud-hud | `"1 AP" rendered 3x in distinct spots inside div.hud.npc.rk-elite` |
| `pulsing-dot` | 7 + 2 | turn-tracker, chat-frame, chatone, chatsize, turn-breakdown | `.twod12 .td-tl .td-live — 6x6px dot with infinite "twod12-tdpulse" animation` |
| `line-length` | 0 + 40 | sit-review/final, hud2, turn-tracker (page captions) | `~162 chars on 2 of 2 rendered lines (aim for <80)` |
| `straggler` | 0 + 7 | turn-tracker, hud2, npc-hud-sheet | `"opened)" alone on the last of 2 lines` |
| `icon-tile-stack` | 3 + 0 | class-details, class-levels, class-picker | `48x48px icon tile above h1 "Paladin"` |
| `cream-palette` | 2 + 0 | card/index, card/src | `cream/beige page background rgb(251, 248, 241)` |
| `gray-on-color` | 1 + 0 | effect-rules-mockups | `text #6d6456 on bg gradient(#e6d6a6)` |
| `aphoristic-cadence` | 1 + 0 | sit-review/index | `8 aphoristic constructions` (the review page's prose) |

## Reading the findings for 2d12

### (A) Agrees with STYLE-3 and the STYLE-MAP: real misses, worth a backlog item (proposals)

- **`low-contrast`: `--ui-faint` (#87755d) fails WCAG AA on the dark surfaces** (3.8:1 on the panel #241c16, 3.9:1 on `--ui-panel` #1f1813, 4.2:1 on `--ui-bg` #16110e), and `--ui-mute` (#b8a589) on a gradient segment falls to 4.1:1. It is one token in `tokens.css`, so one change would lift every surface; worth checking the light theme the same way. This is the most useful finding of the run.
- **`nested-cards`: the question box (`.hb-ask`, a tinted box with a gold left bar) sits inside the Situational pane, which is itself a framed panel; the urgent rows (`.h3-si.pulse`, `.rxg`) likewise.** STYLE-3 names "boxes inside boxes" among what Lucas dislikes. Proposal: look at whether the ask can be a ruled band (a line, no fill) inside the pane.
- **`gray-on-color`** (1, effect-rules-mockups): the same family as low contrast; only matters if that mockup's colors went into the system.
- **`icon-tile-stack`** (3, the class picker / details / levels mockups): the 48 px icon tile above the class name is the "AI feature card" template STYLE-3 avoids. Only matters if those mockups are still the reference for the class window.
- **`gradient-text`** (28, old mockups only; none in the modular stylesheets): an "AI feel" tell. Nothing to do in the system; just don't carry it forward.

### (B) Noise for a game UI (why it doesn't apply)

- **`skipped-heading`, `line-length`, `straggler`, `aphoristic-cadence`**: they hit the mockup *review pages'* own headings and captions, not the system's surfaces; Foundry windows have no document outline.
- **`border-accent-on-rounded`**: aimed at big rounded cards; here the radius is 1 to 5 px (`--ui-radius-sm`) under a 2 px rule line, which reads as a ruled edge, the stat-block look STYLE-3 asked for.
- **`tight-leading`**: the hits are single-line 12px/15px HUD bands sized to a fixed row height; the rule is about multi-line body text.
- **`codex-grid-background`**: the mock map behind the HUD; the rule itself exempts map and canvas surfaces.
- **`pulsing-dot`**: the turn tracker's dot marks the live turn, genuine state, which the rule allows.
- **`repeated-container-text`**: "1 AP" three times is each Action's own cost on the NPC HUD, data, not repetition.
- **`repeating-stripes-gradient`**: the hatching marks a state (a pending / spent segment, hud.css 305 and 312, `.tt-seg.pre`), a color for a meaning, not decoration.
- **`cream-palette`**: only the old book-card mockup (`card/`), the printed page's paper; the system's light theme is not flagged.

### (C) Unsure: Lucas decides

- **`tiny-text` / `undersized-ui-text` (the biggest counts).** The HUD and pick bars use 10 to 10.5 px for functional text ("Advance", "Undo", "End move", "Tier 3") and a few spots reach 8.75 px; the detector's floor is 11 px (12 px for body). STYLE-3 chose a dense table look, and Foundry's own UI is small, so a floor is Lucas's call. If he wants one, the sub-10 px cases are the first to look at.
- **`side-tab` (884 + 243).** The colored left bar is used on purpose (the frequency's color, the rank, the gold question bar). STYLE-3 keeps a color for a meaning, so most are fine; the detector's alternative (a full border or a tint) would add a box. The one worth a look is `.hb-ask`, which has both a bar *and* a tint (see nested-cards above).
- **`dark-glow`**: the bronze pulse (hud.css, v0.0.591, decisions G8 and G11) is a decided look and already stops under reduced motion. Flagged as an "AI tell"; only reopen if Lucas wants.
- **`cramped-padding`**: chips and segments with text flush to their filled edge (e.g. `.tt-seg`). Some are dense by design, some may genuinely clip descenders; worth an eye only on surfaces that reach the system.

**Totals by bucket** (rule ids / findings, both scans together): A = 5 rules / 300 findings (low-contrast 142, nested-cards 126, gradient-text 28 counted as A though they are in old mockups, icon-tile-stack 3, gray-on-color 1; note low-contrast is advisory). B = 11 rules / 1,875 findings. C = 5 rules / 6,053 findings (8,228 in all) (dominated by text size and side-tab). Most findings come from two pages, `sit-review/index.html` and `final.html`, which repeat the same HUD many times.

## Verdict

As a recurring gate, no: on the files the repository actually ships (the modular `.css` and the `.hbs`) it runs regex rules only and found nothing, and on the mockups most of its volume is text-size and "side tab" counts that STYLE-3 chose on purpose, so a test like t337 would be red forever or need a long ignore list. As an occasional one-line step after a mockup round (`DO_NOT_TRACK=1 npx impeccable detect --json --no-config --no-design-system http://127.0.0.1:PORT/<mockup>.html`), it earns a place for **`low-contrast`, `gray-on-color`, `nested-cards`, `text-overflow`, `text-occlusion`, `gradient-text`, `icon-tile-stack`, `broken-image`, `script-error`**; ignore **`side-tab`, `border-accent-on-rounded`, `tight-leading`, `skipped-heading`, `heading-rhythm`, `line-length`, `straggler`, `codex-grid-background`, `pulsing-dot`, `repeated-container-text`, `repeating-stripes-gradient`, `aphoristic-cadence`, `cream-palette`**, and keep `tiny-text` / `undersized-ui-text` only if Lucas sets a size floor. A proposal; the decision is Lucas's.

## What could not be tried

- The live Foundry surfaces themselves (Foundry cannot run here): the rendered checks only saw the mockups, of which `sit-review/final.html` is the closest to the live HUD; sheets, chat cards, dialogs and the stack were seen only through older mockups.
- The modular stylesheets and the `.hbs` templates on their own: regex rules only, by the tool's design.
- The light theme: the URL scans ran in Chrome's default (dark) scheme; `--ui-faint` and `--ui-mute` in `.theme-light` were not measured.
- `design-system-*` rules: they need a DESIGN.md, deliberately not given (`--no-design-system`).
- No network block was met: the npm install worked and the engine came with it.
