# 2d12 Foundry VTT v14 — Mechanics-to-UI Stability & Surface Map

**Base rules version:** `pack-action-economy` (`v0.0.542`)

---

## 1. Mechanics Stability Classification

Every mechanic is tagged so bespoke UI polish is invested only where rules are settled, while volatile or paused mechanics remain data-driven and extensible.

| Stability | Mechanics | UI Design Strategy |
|---|---|---|
| **Stable** | 4-AP turn economy (regained end of turn, no Reaction Point; Reaction reduces next turn's AP regain), repeated At-will `[Strike]` Doomed, rebuilt Level 1 Reactions, Arms Modifier vs. `[Weapon]` trait, Vigor `[V]` & Resolve `[R]` pools, Guard, Rally Points, Escalation Die (`dE`), Tiers 1–3 + Critical + Doubles, Boons/Banes + Favored/Doomed, Hide/Sneak/Seek/Point Out, Marks, Line of Effect / Cover, unified Action Card Structure (`cardmodel.mjs`) | Build bespoke, high-polish Direction 3 components, dedicated Stack Panel (Option A), responsive sheet headers, and keyboard/HUD turn shortcuts. |
| **Volatile** | Bestiary encounter math & NPC Builder rating tables (`npcbuilder.mjs`, `npcbudget.mjs`) | Apply a clean token compatibility pass (dark & light legibility) only — do **not** redesign Builder layout or controls until Bestiary numbers hold after Playtest 13+. |
| **Planned / Extensible** | **Magic** (Paths, Schools, Spells, caster kit), **Talents** (slot-based character differentiation), **Skills & Economy**, **Weapon Groups** beyond Bows/Swords, **Modes & Wounds**, **Progression past Stage 0**, **Classic HP Display** toggle | Reserve clean, data-driven layout slots (collapsible sections, generic tab/filter containers, abstracted `healthView` gauge renderer) so these plug in later with zero CSS/layout rewrite. |

---

## 2. Surface Ownership Boundaries (Zero Duplication)

Each player and GM moment has **one primary surface** so controls don't compete across the screen:

| Surface | Primary Job | Must NOT Duplicate |
|---|---|---|
| **Actor Sheet (PC / NPC)** | **Preparation, Full Stat Block & Build:** Full repertoire reading, Inventory/Hands/Loadout management, Class/Level/Build choices, Effects/Conditions management, Notes, and out-of-combat Rest/Recovery. | Live Reaction resolution prompts or map-targeting bars. |
| **Token HUD & Combat Strip** | **Fast In-Turn Combat Loop:** 1-click Action triggers (Basic / Repertoire / Favorites), AP/Strike/`dE` glance, active-turn Swap/Move/End Turn, and fixed-band Situational map prompts (`sitframe.mjs` Rule A). | Full character build editing or verbose multi-paragraph rule explanations. |
| **Dedicated Stack Panel (`stackpanel.mjs`)** | **Live Triggered-Mechanic & Reaction Resolution (MTG-style LIFO):** Single focal point whenever any Interrupt or Trigger fires. Shows Top→Bottom resolution order, owner/GM `Trigger` / `Pass`, GM drag-reorder + `Resolve`, and movement rewind. | Long-term combat history (once popped/resolved, the record lives on the triggering Chat card). |
| **Chat Cards (`chatcards.mjs`, `sysmsg.mjs`)** | **Chronological Resolution Record & Roll Follow-Ups:** Compact roll results, expandable written-sum breakdown (`v0.0.533`), flat `Roll Damage` / `Apply` buttons, and an **in-place `↳ Reactions Resolved` chain block** on the triggering card (zero delete-and-repost churn). | Live multi-step Reaction voting UI that scrolls off-screen or scrambles message order. |
| **Canvas Overlays (`rxoverlay.mjs`, etc.)** | **Immediate Spatial Cues:** Token rings, curved Reaction arrows + numbered stack pins (bidirectionally hovered with the Stack Panel), movement/range/light boundaries, `Alt` condition lines, Hide marks, and placed-zone cards (`zonetip.mjs`). | Dense interactive forms or modal choices (those belong in `pickbar.mjs` / `pickwindow.mjs`). |

---

## 3. Data-to-Template Boundary Rules

1. **Keep Handlebars & View Functions Dumb:** Normalize all derived numbers (effective AP, Strike slashes, Vigor/Resolve vs. future Classic HP display, Arms/Power modifiers, disabled reasons) in `sheetmodel.mjs`, `pcsheet.mjs`, `hudmodel.mjs`, and `cardmodel.mjs`.
2. **One Card Everywhere (`t260`):** Never fork Action card markup per surface. All card faces render from `cardmodel.mjs` → `cardview.mjs` / `actioncard.mjs`.
3. **General Automation Only (`t164`):** Never branch UI behavior on a hardcoded item/card name.
4. **No `DialogV2`:** All modals use `ApplicationV2` (`RollWindow`, `CheckRollWindow`, `PickWindow`, etc.) styled with `tokens.css` + `primitives.css`.
