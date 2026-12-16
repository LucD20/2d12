# Movement Modes & Speeds: Single Speed vs. Separate Typed Speeds

**Date:** 2026-12-15. **Asked by Lucas:** Compare single-Speed architectures (*Draw Steel*) vs. separate typed Speeds (*Pathfinder 2e*) and other tactical TTRPGs (*D&D 4e/5e, Lancer, ICON, Beacon, Savage Worlds, Shadow of the Weird Wizard*) for `2d12`'s 3–8 Speed scale and 4 AP turns.

**Decided (Lucas, 2026-12-15):** Single `Speed` + Movement Features + `2/sq` granularity for slower/clumsy media; Routine vs. Hazardous Climb/Swim (`Climb` Action written in full, other modes as placeholders).

---

## 1. Why Separate Typed Speeds (PF2e / 5e) Hurt `2d12`

1. **PF2e's mode-switch action tax:** Locking `Stride`, `Climb`, `Swim`, and `Fly` to separate actions creates the "1-square ledge tax" (burning 1 AP to walk 1 sq. to a cliff + 1 AP to climb) and forces every movement-granting ability to list which modes it allows.
2. **Dead secondary speeds under flat penalties:** On `2d12`'s tight 3–8 Speed scale, flat penalties (`Strained −2`, `Exhausted −1`) can reduce a secondary `Climb 3` or `Burrow 2` to **0** (immobilizing a spider on a wall).
3. **5e subtraction & mid-move math bugs:** Mixing two different numeric speeds in one turn creates order-of-operations exploits (*walk 3 then fly 3* works; *fly 4 then walk 0* strands you) and breaks if a Reaction inflicts `Hindered` mid-Advance.
4. **Bestiary alignment:** `14-bestiary.md` already decided that flying, climbing, burrowing, and teleporting are **Features**, not part of the Speed rating (3–8).

---

## 2. How to Fix *Draw Steel*'s Granularity Gap Without Separate Speed Stats

| Need | Clean Single-Speed Rule | Example |
| :--- | :--- | :--- |
| **Standard specialist** | `Speed` + Mode Feature (`1/sq` in that medium, seamless mixing in one `Advance`). | Spider: `Speed 5 (Climb)` — run 2 + climb 3 = 5. |
| **Fast primary / clumsy secondary (Hawk, Mole)** | Primary mode uses `Speed` (`1/sq`); clumsy/slower medium costs **`2/sq`** (Difficult Terrain). | Hawk: `Speed 8 (Fly)`, *Clumsy on Land* (`2/sq` walking). Hop 1 sq (`2`) + fly 6 (`6`) = `8`. |
| **Aquatic-only (Shark, Fish)** | Primary mode is `Swim`; *Aquatic* trait forbids walking on land. | Shark: `Speed 7 (Swim)`, *Aquatic*. |
| **Faster temporary mode (*Fly* spell)** | All-in-mode bonus: *"+2 Speed if your entire `Advance` uses Fly."* | PC Speed 5 + *Fly* = Fly 7 (no mid-move subtraction). |
| **Burrow anti-exploit** | `Burrow` costs `2/sq` by default (unless *Tunnel Master*); vertical surfacing/submerging gated (TBD with Burrowing). | Prevents zero-counterplay "pop-up, strike, vanish." |

---

## 3. Climbing & Swimming Without the Mode (Hybrid Model)

- **Routine** (ladders, ropes, rough walls, low ledges, calm water): **No Check** — costs `2/sq` (Difficult Terrain) inside a normal `Advance`. Having the `Climb` / `Swim` Feature reduces it to **`1/sq`**, unlocks `Evade`, and removes combat penalties.
- **Hazardous** (sheer/slick cliffs, raging rapids, **pulling yourself up from a ledge while `Imperiled`**): Uses the **`Climb`** Basic Action (`1 AP · Move, Handle`, Athletics Check vs. GM DC, usually 13: T1 no progress, T2 Climb 2, T3 Climb up to Speed). Having the `Climb` Feature makes the Check **Favored** and prevents falling on Tier 1.
- **Minimum 1-square rule:** As long as your Speed is at least 1, spending your entire `Advance` can always move 1 square, even into Difficult Terrain or while climbing.
