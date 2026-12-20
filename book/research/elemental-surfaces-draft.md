# Elemental Surfaces Draft (v1.0 — Lean Cut)

**Date:** 2026-12-15. **Status:** Design draft (nothing decided). Companion to `elemental-interactions.md`.

> **Design Philosophy:** Delivers *Divinity*'s emergent battlefield chemistry in **half a page of rules** with **zero new creature counters**, **zero new Chapter 8 conditions**, and **no global creature-reaction table**. Plugs directly into `2d12`'s existing `Zone`, `[HT]`, `[DT]`, `[OT]`, Forced Movement, and `dE` (Escalation Die) rules.

---

## 1. The Five Surfaces

A **Zone** (Burst, Emanation, Trail, or environmental area) can carry **at most 1 Surface** at a time:

| Surface | Built On | What It Does |
| :--- | :--- | :--- |
| **Burning** | `[HT: Entering, Turn]` | Deals `Fi` damage *(as written on the card or environmental source, e.g., `Burning Ground`, `Cinder Stride`)*. |
| **Soaked** | Terrain tag | Creatures inside have **`Fire Resistance 2`** and **cannot gain `Lingering Fi`**. |
| **Frozen** | `[DT]` | **Difficult Terrain**; Forced Movement across it slides **+1 sq.** |
| **Charged** | `[HT: Entering, Turn]` | Deals `El` damage *(as written, or `[V] 2 El` by default)*; creatures inside pay **+1 AP for Reactions** while they remain in it. |
| **Oily** | `[DT]` | **Difficult Terrain**; **Flammable** *(ignites on `Fi`)*. |
| **Steam** *(result only)* | `[OT]` | **Obscuring Terrain** *(blocks clear sight; no hazard damage)*. |

### Surface Rules
- **One Surface per Zone:** A Zone holds at most one Surface. If a new Surface overlaps an existing one, resolve a **Surface Transform** below if applicable; otherwise the newer Surface replaces the older one in the overlapping squares.
- **Anti-Necrofire Rule:** A transformed Surface **keeps the original Zone's remaining duration** (never refreshes or extends it). If the original Surface was environmental (no duration), the transformed Surface lasts **2 rounds**.

---

## 2. The Five Surface Transforms

When an `[Area]` Action—or a spell/effect dealing the Trigger Subtype (on **Tier 2+**, **Save Tier 1–2**, or automatic Zone effect)—hits a **Surface Zone**, the contiguous Zone transforms immediately:

| Current Surface | Hit By | New Surface | Immediate One-Shot Effect on Creatures Inside |
| :--- | :--- | :--- | :--- |
| **Oily** | `Fi` | **Burning** (`[HT: Entering, Turn]`: `[V] 2 Fi`) | Explodes once for **`[V] 1dE Fi`** *(at most once per Action per creature)*. |
| **Soaked** | `El` | **Charged** (`[HT: Entering, Turn]`: `[V] 2 El`) | Creatures inside become **`Dazed 1`**. |
| **Soaked** | `Co` | **Frozen** (`[DT]`, Forced Movement `+1 sq.`) | Creatures inside are **`Hindered`** until EoT *(or `Immobilized` on a Tier 3 / Crit)*. |
| **Burning** | `Co` / Water | **Steam** (`[OT]`) | Extinguishes the fire *(ends `[HT]`)*; creatures inside get `Shake Off` DC 10 on `Lingering Fi`. |
| **Frozen** | `Fi` | **Soaked** | Melts the ice *(ends `[DT]`)*; no bonus damage. |

---

## 3. Martial & Weapon Interactions (Grounded Fiction)

Martials and weapon users engage directly with Surfaces without needing magic:

- **`Draw / Dip` (1 AP · Turn · `[Handle]`):** While standing **in or adjacent to** a `Burning`, `Frozen`, `Charged`, or `Oily` Surface, you dip your weapon or ammo into it. Until the end of your turn, your `[Weapon]` Strikes add **`+2` bonus damage** of that Surface's subtype (`Fi`, `Co`, `El`, or `Ac` for caustic/oily). *(Also lets a martial ignite an `Oily` Zone or electrify a `Soaked` Zone with a dipped Strike!)*
- **Conductive Arc (Passive):** Any metal `[Projectile]` whose Line of Effect passes *through* a **`Charged`** Surface automatically picks up **`+2 El`** *(no AP cost, once per turn)*.
- **Forced Movement:** Pushing, pulling, or sliding a creature into a `Burning` or `Charged` Surface triggers its `[HT]` (once per turn-cycle as normal), and sliding them across `Frozen` adds **`+1 sq.`** for Collision payoffs.

---

## 4. Card-Local Combos (DOS Board Game Pattern)

Instead of a global creature-reaction chart, **specific spells, Talents, and monster abilities** hook directly into Surfaces and existing `2d12` conditions:
- *Example (Water Spell):* *"If the target is in a `Soaked` Surface, it is also `Immobilized` (1 round)."*
- *Example (Air Spell):* *"If the target is in a `Soaked` Surface, this arcs `[V] 1dE El` to 1 adjacent creature."*
- *Example (Archer Talent):* *"Your `Draw / Dip` costs 0 AP once per round."*

This keeps the core rules at **half a page** while letting individual Paths, classes, and bosses add rich combo hooks wherever they shine.

---

## 5. Foundry VTT Fit (`foundry/twod12/module/zone.mjs`)

- Add one optional field on `flags.twod12.zone`: `surface: "burning" | "soaked" | "frozen" | "charged" | "oily" | "steam"`.
- Existing `[HT]`, `[DT]`, and `[OT]` behaviors remain completely standard; the 5 Transforms swap `surface` + its `inside` rows while preserving `ends` (remaining duration).

---

## 6. Why We Cut Creature States & Reactive Levels (Stress-Test Notes)

An earlier prototype (v0.3) tested **5 creature-level Elemental States** with `Fading 1–3` Reactive Levels, 5 Breakthroughs, and an 11-row Creature Reaction table against Stage 0 cards (`spells.json`, `sorcerer.json`, `bestiary.json`). Key findings that drove the lean cut:
1. **Working-memory budget:** Tracking a 4th ticking counter (`State 1–3` alongside `Fireblood 1–3`, `Escalation 1–6`, and `Lingering`) inside a 3-round fight added high bookkeeping for marginal gain.
2. **Guardrails needed for creature reactions:** Required 3 extra meta-rules (Tier 2+ attack gate so `Fire Bolt` Tier 1 failures couldn't spam-detonate; +1/turn per-source cap; and a per-Action Splash Cap to stop quadratic `Combust`/`Conduct` AoE chain-nukes).
3. **80/20 Pareto win:** The 5 Zone Surfaces + 5 Transforms + `Draw / Dip` delivered ~85% of the *Divinity* tabletop feel at ~25% of the rules weight.

**For the pass (2026-12-20):** two Ash Cult cards (Chapter 14, Ash Acolyte) are to be rewritten on its terms when it is run: **Anoint in Ash**, the first card that primes a creature for one subtype and is set off by it (here: Weakness (Fire), then Lingering Fi on the first Fire damage), and **Ashfall**, a natural candidate for an ash Surface.
