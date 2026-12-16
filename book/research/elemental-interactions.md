# Elemental & Type Interactions: Research for 2d12

**Date:** 2026-12-15. **Asked by Lucas:** Research elemental and type interaction systems across *Divinity: Original Sin*, other acclaimed video games, and complex TTRPGs, and evaluate how they could fit into `2d12`'s traits, 12 damage subtypes, Zones, and 3-round tactical combat. Follows up on `divinity-original-sin-2.md` (which left surfaces and ambient interactions for a dedicated pass).

**Other games' opinions, never 2d12's rules. Nothing here is decided.**

---

## 1. Why Divinity's System Is Praised—and What Breaks at a Table

### What Makes *Divinity: Original Sin 1 & 2* Feel So Good
1. **Intuitive Physical Logic:** Players don't memorize arbitrary rock-paper-scissors tables. *Water conducts Electricity; Oil burns; Fire evaporates Water into Steam; Smoke blocks line of sight.*
2. **Spatial Persistence & Geometry:** Surfaces reshape the battlefield (chokepoints, LoS denial, forced-movement payoffs like Teleporting enemies into hazards).
3. **Two-Step Status Escalation:** Soft states simultaneously shift resistances *and* prime hard crowd control (`Wet + Cold → Frozen`, `Wet + Shocked → Stunned`), rewarding 2-action or 2-player combos without 1-hit stunlocks.
4. **World-to-Combat Continuity:** Puddles, torches, rain, and barrels follow the same rules as spells.

### What Breaks When Ported Literally to a TTRPG
1. **The Dual-Layer Bookkeeping Explosion:** Tracking irregular puddle shapes, simultaneous **Ground Surface + Airborne Cloud** layers per square, contiguous spread, and Blessed/Cursed polarity is trivial for a CPU and brutal for a GM.
2. **The "Fire Everywhere" Entropy Sink:** Because `Oil + Fire = Fire`, `Poison + Fire = Explosion + Fire`, and `Fire + Curse = Necrofire`, late-game fights collapse into one permanent hazard that erases tactical variety.
3. **Armor-Gating Anti-Synergy (DOS2):** Blocking soft statuses until Magic Armor hits 0 punishes mixed parties and delays combos (already flagged in `divinity-original-sin-2.md`). `2d12` avoids this naturally because Riders apply even when damage is reduced to 0 by Guard or Resistance.

### How *Divinity: Original Sin – The Board Game* (2023) Solved Tabletop Translation
Larian spent nearly six years redesigning their own system for tabletop and made three decisive cuts:
- **One Surface Tag per Zone** (replacing rather than stacking; no separate cloud layer).
- **Card-Local Triggers Instead of a Global Physics Table:** Instead of looking up a matrix, the skill itself says *"If target is in a Wet space, inflict Frozen."* This also let non-elemental martials participate with the same combo grammar (e.g., *Invisible → Poisoned → Bleeding → Life Drain*).
- **Unified Duration/Cooldown Track:** Short, automatic expiration prevents permanent battlefield clutter.

---

## 2. Best-in-Class External Models (Video Games & TTRPGs)

| Reference | Core Engine | What It Does Best | Tabletop Cost | Key Lesson for `2d12` |
| :--- | :--- | :--- | :--- | :--- |
| **Guild Wars 2** | **Combo Fields × Combo Finishers** (orthogonal 2-axis table) | Martials (`Leap`, `Projectile`, `Whirl`, `Blast`) combo off caster ground zones without destroying/mutating the field. | **Low–Med** | Bridges martials & casters cleanly using Action Traits + `Zone`s. |
| **Genshin Impact** | **Aura (Primer) + Trigger (Detonator)** on entities | Zero map clutter; 1 elemental tag on a creature pops when hit by a second element for distinct effects (Amplify, AoE knockback, DEF shred, spread). | **Very Low** (if Gauge → binary) | Entity-bound 1-tag Primers work in both Grid and Theater of the Mind, though full Gauge math is CPU-only. |
| **Breath of the Wild** | **Chemistry Engine** (Material Tags + Element Axioms) | 3 universal rules over tags (`Flammable`, `Conductive`, `Soaked`, `Brittle`) instead of hardcoded spell pairs. | **Low** | Lets any new creature, armor, or Zone participate automatically without $O(n^2)$ tables. |
| **Magicka** | **Element Queuing** (opposites cancel, pairs fuse) | `Water + Fire → Steam`, `Water + Cold → Ice`; opposing elements cancel cleanly. | **Medium** | Good inspiration for quenching/cancellation rules, less for battlefield state. |
| **Pokémon / Pokérole / Fabula Ultima** | **Affinity Chart + 1 Global Weather/Terrain** | High strategic loadout depth; Fabula Ultima puts affinities on **monsters** (not global type-vs-type) and adds `Study` + `Elemental Shards` + `Anomaly`. | **Low–Med** (with flat math / ≤8 types) | Global 12×12 charts don't scale; **per-creature affinities** + flat math do. |
| **Pathfinder 2e** | **Traits + Flat W/R/I + Persistent Recovery + Kineticist** | Flat Weakness/Resistance avoids rocket-tag; Persistent damage has light elemental interaction (water lowers fire recovery DC); *Extract Element* prevents immunity lockouts. | **Low–Med** | Matches `2d12`'s existing flat `Resistance N / Weakness N` and multi-subtype `Lingering` model. |
| **Lancer / Draw Steel / ICON** | **Primers (`Lock On`), Gauges (`Heat`), Forced Movement + Hazards** | ICON 1.5 cut its elemental Blights subsystem because tracking status procs slowed turns; Lancer's `Lock On` + `Heat` and Draw Steel's Forced Movement + Collision deliver huge tactical payoff cleanly. | **Low** | Put complexity in **meaningful decisions** (positioning, teamwork, sequencing), not passive bookkeeping. |
| **Gubat Banwa** | **Elemental Status Pairs + Cancellation** | One of the rare TTRPGs with explicit elemental status reactions (e.g., *Burning* + *Soaked* cancel each other out). | **Medium** | Limiting explicit interactions to **4–5 iconic states** keeps a Divinity feel playable at the table. |

---

## 3. Evaluating Architectural Patterns Against `2d12`

`2d12`'s constraints: ~3-round fights, 12 damage subtypes (`Ac`, `Bl`, `Co`, `El`, `Fi`, `Fo`, `Ho`, `Pi`, `Ps`, `Sl`, `Th`, `Un` + planned `Poison`/`False`), 8 Magic Paths, flat `Resistance N / Weakness N`, 20 existing conditions in `08-conditions.md`, Reactions paid from next turn's AP, Escalation (`dE`), Surge, class stacks (`Fireblood 1–3`), and existing `Zone` / `[HT]` / `[DT]` / `[OT]` terrain rules.

1. **Explicit Pair Matrix ("write each interaction"):** Unusable across all 12 subtypes ($\binom{12}{2} = 66$ pairs). Works **only** when collapsed to **5 iconic Surfaces** (5 intuitive transforms memorized in 30 seconds).
2. **Pokémon-Style Type Chart:** Clashes with `2d12`'s flat Resistance/Weakness math and creates solo loadout memory overhead rather than spatial teamwork. Keep affinities **per-creature** on monster stat blocks instead.
3. **Creature-Level Reactive Level (`Fading 1–3`) + 11-Row Reaction Table:** Stress-tested against Stage 0 cards (`spells.json`, `sorcerer.json`, `bestiary.json`). While fun in isolation, stacking a 4th ticking counter (`State 1–3` alongside `Fireblood 1–3`, `Escalation 1–6`, and `Lingering`) plus 3 guardrails (Tier 2+ gate, +1/turn buildup cap, AoE Splash cap) onto an already high-crunch 3-round system crosses into **bloat**.
4. **Recommended Direction — Lean Elemental Surfaces + Card-Local Combos:** See `elemental-surfaces-draft.md` for the distilled half-page v1.0 draft.
