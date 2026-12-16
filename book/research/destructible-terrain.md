# Destructible Terrain, Objects & Attacking Through Walls: Research & Draft for 2d12

**Date:** 2026-12-15. **Asked by Lucas:** Research destructible terrain, object durability, attacking through thin walls (e.g., thin wood), Collision smash-through, and the `[Breach]` trait across tactical TTRPGs and video games/wargames, calibrated to `2d12`'s existing rules.

**Other games' opinions, never 2d12's rules. Nothing here is decided.**

---

## 1. Existing Foundations in `2d12`

`2d12` already built the best tabletop primitive for destructible terrain on **`Ice Pillar`** (`book/cards/stage0/talents-pt.json` L51–53) and Foundry's `foundry/twod12/module/objects.mjs`:
> *"It breaks when one Action deals it 5 or more damage; less does nothing and doesn't add up. Against a Save it gets Tier 1. An Area that covers its square hits it, whoever made the Area. A creature that collides with it deals it the damage the creature takes."*

Existing hooks already in the repo:
- **`breakAt` (single-hit Damage Threshold):** Already implemented in `objects.mjs` (`twod12.object = { solid, breakAt, saveTier }`).
- **Thin vs. Thick Walls:** `03-movement.md` L496–498 & `senses.mjs` (`flags.twod12.thick`): thin walls (< 1 sq.) let **Hearing** through (`Hidden` → `Doomed`); thick walls (≥ 1 sq.) block Hearing and Tremorsense.
- **Collision:** `2 Blunt` per unused Forced Movement square (`03-movement.md` L184–202).
- **Already decided (`book/decided.md` L88):** Objects get **Tier 1** on Saves; **Areas** hit objects inside them.
- **Open TBDs addressed here:** Object immunities, Defense, `breakAt` table, Collision damage to objects (`book/rules-backlog.md` L700), and the **`[Breach]`** trait (`03-movement.md` L360).

---

## 2. Cross-Game Research Summary

| System | Durability Model | Shooting *Through* Thin Cover | Wall Smash / Breach | Tabletop Verdict |
| :--- | :--- | :--- | :--- | :--- |
| **XCOM 2 / BG3** | **Damage Threshold (`DT`)** — hits `< DT` deal 0; hits `≥ DT` break/damage it. Material Weaknesses help clear DT. | Binary Soft/Full cover destruction; explosives clear cover. | Heavy weapons/explosives blow open LoS in 1 hit. | **Best baseline** — stops dagger chip-damage & avoids tracking HP on 15 crates. |
| **Into the Breach** | **2-Step Degradation** (`Intact → Cracked → Broken`), no HP math. | N/A | Pushing enemies into obstacles deals flat bump damage & cracks/breaks tiles. | **Best for thick walls** — 2 hits ≥ `breakAt` instead of 40 HP subtraction. |
| **Savage Worlds (SWADE)** | Hardness (non-exploding damage vs. objects). | **Cover-as-Armor:** Attack takes Cover penalty; if it hits through, obstacle adds flat Armor (`+2` Thin Wood, `+4` Thick Wood) to Toughness. **Zero wall HP tracked.** | Breaking Things checks Hardness. | **Best fast rule for shooting through thin wood** — 1 roll, 1 subtraction, zero wall HP. |
| **Rainbow Six Siege** | **Soft vs. Hard Walls** (2 visual line styles on the map). | Soft walls are penetrable (blind/obscured + damage drop-off); Hard walls stop everything until breached. | Soft breach vs. Hard breach (`[Breach]` trait). | **Best map grammar** — players read Soft vs. Hard walls at a glance. |
| **Draw Steel** | Flat Stamina per square (`Glass 1 / Wood 3 / Stone 6 / Metal 9`), no AC/DR. | Solid walls block LoE until broken. | **Forced Movement Budget:** Spend `3` unused squares to smash a foe *through* a Wood wall (`+5` dmg) and keep moving. | **Best Forced Movement smash-through rule** — plugs straight into `2d12`'s `2 dmg/sq` Collision. |
| **Cyberpunk RED** | 2-column HP (`Thin/Thick`, e.g., Thin Wood `5`, Thick Wood `20`, Thin Plaster `0 = Not Cover`). | Single bullets lose excess damage when cover breaks; Explosives carry through. | Destroy 1 square at a time. | Clean Thin/Thick split; useful reference for set-piece HP exceptions. |
| **PF2e / D&D 3.5e / GURPS** | Hardness (flat DR) + HP + Broken Threshold (or HP/inch + Cover DR). | GURPS subtracts `Cover DR` & carries remainder; PF2e blocks LoE completely. | Slow multi-hit subtraction. | **Too much bookkeeping** for generic cover (only worth HP on boss set-pieces). |

---

## 3. Draft Rules for `2d12`: `breakAt` + Soft/Hard Walls

### A. Material Durability Table (4×2 Thin / Thick — Zero Mental Multiplication)
*Calibrated to Stage 0 hits (`Mod +2`): Bow T2 **6** / T3 **10**; 1H Sword/Mace T2 **8** / T3 **14**; 2H Maul/Longsword T2 **11** / T3 **19**; `Blood Bloom` T1 **8 Fi**; `Heartfire` T2 **11–19 Fi**; 1 AP Shove Collision **4–6 Bl**; 2 AP Shove Collision **6–10 Bl**; Ogre `Crack the Ground` **30 Bl**. Because `2d12`'s math stays tight across Stages 0–3, these values scale cleanly.*

| Material | **Thin** *(1 hit ≥ `breakAt` breaks)* | **Thick** *(≥ 1 sq.; 2 hits: Cracked → Broken)* | **Weakness** *(helps clear `breakAt`)* |
| :--- | :--- | :--- | :--- |
| **Flimsy** *(glass, screen, ice pillar, rotten wood)* | **`breakAt 5`** · **Soft** *(Barrier `0`)* | **`breakAt 8`** · **Soft** *(Barrier `2`)* | `Fi` (cloth/wood), `Bl`/`Th` (glass/ice) |
| **Wood** *(door, table, crate, log wall)* | **`breakAt 10`** · **Soft** *(Barrier `5`)* | **`breakAt 16`** · **Hard** *(blocks)* | **Weakness 4 `Fi`** |
| **Stone** *(brick partition, pillar, castle wall)* | **`breakAt 14`** · **Hard** *(blocks)* | **`breakAt 20`** · **Hard** *(blocks)* | **Weakness 4 `Bl`, `Th`** |
| **Metal** *(sheet iron, iron gate, steel vault)* | **`breakAt 20`** · **Hard** *(blocks)* | **`breakAt 28`** · **Hard** *(blocks)* | **Weakness 4 `Ac`** |

- **Thin Stone vs. Mace check:** A 1H Mace (`Bl`) gets `+4` Weakness vs. Stone — hitting `12` on Tier 2 (holds) and **`18` on Tier 3 (smashes through)**, while a 2H Maul (`11 + 4 = 15`) breaks Thin Stone on Tier 2. Thick Stone (`20`, 2 steps) still demands heavy blows, `[Breach]`, or sustained siege.
- **Custom Materials (1-line fallback):** Pick a Thick `breakAt`, set **Thin ≈ `× 0.75`** (rounded down), and if **Soft**, set **Barrier = `½ breakAt`** (rounded down).
- **When Broken:** That 1-square section opens Line of Effect and leaves **`[DT]` (Difficult Terrain)** rubble/splinters. *(For set-piece objectives like a castle gate, the GM can assign an explicit HP pool instead.)*

### B. Attacking Through a Thin Wooden Wall (Soft Cover Penetration)
1. **Line of Effect Exception:** You may make a **`[Strike]`** through **1 Soft Wall** (`Flimsy` or `Thin Wood`) if you perceive the target on the other side (e.g., **Hidden** via Hearing within 10 sq., Tremorsense, or `Point Out`). **Hard Walls** (`Thick Wood`, `Stone`, `Metal`) block Line of Effect completely until broken (or via `[Breach]`).
2. **Doomed Roll (Automatic):** Because you can't see through wood, the target is **Hidden → Doomed**. Even with Tremorsense/Heatsight or glass, firing through a solid barrier counts as **High Cover → Doomed** (`03-movement.md` L375: Hidden + High Cover is only Doomed once).
3. **Barrier Reduction & Simultaneous Break:** Subtract the wall's **Barrier** (`5` for Thin Wood, `0` for Thin Flimsy, `2` for Thick Flimsy) from the attack's damage. Check the **pre-reduction damage** (plus Weakness) against `breakAt`:
   - *Bow T2 (`6 Pi`) through Thin Wood:* `6 < 10` (wall holds); target takes `6 − 5 = 1 Pi`.
   - *Bow T3 (`10 Pi`) through Thin Wood:* `10 ≥ 10` (**wall splinters open!**) AND target takes `10 − 5 = 5 Pi`.
   - *2H Maul T2 (`11 Bl`) through Thin Wood door:* `11 ≥ 10` (**door shatters!**) AND target takes `11 − 5 = 6 Bl`.

### C. Object Rules, `Lingering`, Collisions & `[Breach]`
1. **Object Defense, Saves & Immunities (`rules-backlog.md` L700):**
   - **Defense:** **AD 10** *(or caster's Action DC for magical barriers like `Ice Pillar`)*.
   - **Saves:** Automatically **Tier 1** *(already decided)*.
   - **Areas:** Hit objects in the Area *(already decided)*.
   - **Immunities:** Immune to **Resolve `[R]`**, `Psychic`, `Poison`, `False damage`, and all **Conditions *except* `Lingering`** (of non-immune subtypes like `Ac`, `Fi`, `Co`, `El`, `Th`).
   - **`Lingering` Erosion Rule:** Objects take `Lingering` damage at the end of each round (and cannot `Shake Off`). Unlike normal chip hits, **each `Lingering` tick lowers the object's `breakAt` by the damage dealt** (counting Weakness) until it reaches 0 and breaks *(or steps `Intact → Cracked` on a Thick wall, resetting `breakAt` for the second step)*.
2. **Collision Smash-Through (`03-movement.md` L184–202 + *Draw Steel*):**
   - Universalize `Ice Pillar`'s rule: **an object takes the same Collision damage the creature takes (`2 Blunt` per unused square)**.
   - If Collision damage (counting Weakness) `≥ breakAt` on a **Thin** wall, the wall **shatters**, the creature takes the Collision damage for the squares needed to break it, and **continues moving** with any leftover Forced Movement squares!
   - *Examples:* 1 AP Shove (`3 sq.` = `6 Bl`) smashes a Goblin through Flimsy/Ice Pillar (`5`); 2 AP Shove (`5 sq.` = `10 Bl`) smashes an Orc through Thin Wood (`10`) — and because Stone has `Weakness 4 Bl`, a **5+ sq. Forced Movement** (`10 + 4 = 14`) can even smash a creature through Thin Stone!
3. **`[Breach]` Trait (`03-movement.md` L360 TBD — Prime Talent & Heavy Weapon Space):**
   - Actions with **`[Breach]`** (siege spells, demolition charges, heavy monster slams like Ogre's `Crack the Ground`, or martial *Wallbreaker* / *Battering Ram* Talents):
     - Treat an object's `breakAt` as **halved** (Thin Stone `7`, Thick Stone `10`, Thin Metal `10`, Thick Metal `14`).
     - **Unified Carry-Through (`[Strike]` and `[Area]`):** When a `[Breach]` Action breaks a wall (even a **Hard/Thick** wall), it carries through to the creature(s) behind it at **half damage (rounded down)** — keeping Total Cover meaningful while rewarding wall-breaching blows and blasts with one consistent rule.

---

## 4. Foundry VTT Fit

- **`foundry/twod12/module/objects.mjs`:** Already implements `twod12.object = { solid, breakAt, saveTier }`. Add optional `steps: 2` (`Intact → Cracked → Broken`) and `barrier: 5`.
- **`foundry/twod12/module/senses.mjs`:** Already has `flags.twod12.thick` on Wall documents—pair with `material: "flimsy" | "wood" | "stone" | "metal"`.
- **`foundry/twod12/module/move.mjs`:** Already computes `collisionDamage` on wall impact—route that damage into `objectHit()` when colliding with a destructible object/wall.
