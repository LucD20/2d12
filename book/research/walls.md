# Walls in tactical TTRPGs

**Asked 2026-12-28** (Lucas, for designing a unified Wall rule in 2d12's Chapter 3 beside `Rime Barrier`, `Fault Line`'s Stone Slab, `Ice Pillar`, and future `Veil Wall` / `Wall of Fire` / `Wall of Stone`).

**Evidence key:** `[read]` = primary rules text opened in full (or full local file read); `[checked]` = discussion/article opened and read; `[lead]` = search snippet only.

**2d12 baseline `[read]`:** Chapter 3 (`03-movement.md`) already has `Solid corners`, `Line of Effect` (plus `[!tbd]` on targeting walls/objects & hitting behind a broken wall), `Cover` (`None/Low/Medium/High/Total`), `thick wall` (`>= 1 sq.` thick blocks Hearing/Tremorsense), `[HT]` (once per turn-cycle), `[OT]` (Sight only), `Replacing an area`, `Climbing` (rough = DT; sheer = 1 AP Athletics DC 13, Actions Doomed), and `Collision` (2 Lethal Blunt Vigor dmg/unused sq. vs. object).

## 1. How tactical TTRPGs handle walls & created barriers

### Grid squares vs. grid edges
- **Whole squares (modern tactical consensus):**
  - **D&D 4e `[read]`:** `Wall X` picks up to `X` contiguous squares connected by full sides (1–2 shared sides; no corner-only links, no 3+ shared sides to stop thick blobs). Solid walls cannot enter occupied squares.
  - **Draw Steel `[read]`:** `X wall` builds `X` contiguous squares sharing at least one side (not just a corner); squares can stack vertically for height; default = cannot enter occupied squares, blocks LoE.
  - **Lancer `[lead]`:** Deployable hard cover occupies full `Size 1` free spaces (*Jericho Deployable Cover*, *Omnibus Plate*).
  - **PF2e `[read/lead]`:** General `Walls` rule (`ID=302`) picks path *"square by square"*; *Wall of Fire* / *Thorns* / *Wind* are 5-ft thick (whole squares).
- **Grid edges / borders (legacy headache):**
  - **PF2e *Wall of Stone* `[read]`:** Uniquely says *"1-inch-thick... placing each 5 feet of the wall on the border between squares."* Meanwhile *Wall of Force* (`ID=1749`) `[read]` omits border-placement language, sparking years of RAW vs. RAI fights (`1c4gc6v` `[checked]`).
  - **D&D 5e / 2024 `[lead]`:** 1/4-in (*Wall of Force*) to 1-ft (*Wall of Fire*) panels placed freely in space, ignoring grid alignment.

### Solid/blocking vs. permeable/energy/hazardous walls
- **Solid:** Block movement, LoE, and (if opaque) Sight; give Cover (*Wall of Stone*, *Wall of Ice*). *Wall of Force* (PF2e `[read]`, D&D 2024 `[lead]`) blocks physical effects/LoE without blocking Sight and lets teleportation pass.
- **Permeable / hazardous:** Occupy squares as terrain, don't block LoE, impose movement cost + once-per-turn damage:
  - **D&D 4e *Wall of thorns* `[read]`:** +3 sq. movement cost; blocks LoS except from adjacent squares; start-of-turn or enter = damage + ongoing, **capped at 1/turn** (Dec 2011 errata stopped forced-movement ping-pong).
  - **D&D 2024 *Wall of Fire* `[read]`:** Opaque; asymmetric heat (chosen side hits within 10 ft on turn end + inside on first entry/turn end; opposite side safe); Dex save on creation only.
  - **PF2e *Wall of Fire* / *Wind* `[lead]`:** *Fire* = concealed across it, 4d6 crossing/start-of-turn. *Wind* = DT on foot, blocks small ammo/gases, Fort save to fly through.
- **Illusory:** See `illusions.md` (4e *Illusory Wall* blocks LoS + Will check to cross; no disbelief subsystem).

### Breaking / destroying walls
- **HP + Hardness + Crit/Precision Immunity (PF2e `[read/lead]`):** Per 10×10-ft section (*Wall of Stone*: AC 10, Hardness 14, 50 HP; *Wall of Ice*: AC 10, Hardness 10, 40 HP, Fire Weakness 15; *Wall of Force*: AC 10, Hardness 30, 60 HP, auto-destroyed by *Disintegrate*).
- **HP per inch (D&D 5e/2024 `[lead]`):** *Wall of Stone* = 30 HP/in (180 HP/panel); *Wall of Force* = immune to all damage.
- **Per-square flat HP / Armor (Lancer `[lead]`):** Universal object baseline (`Evasion 5, 10 HP/Size`, `1–4 Armor`).
- **Material Damage Threshold + Forced-Movement Breaching (Draw Steel `[read/lead]`):** Wood 3 / Stone 6 / Metal 9 per square; slamming a creature with enough remaining forced movement smashes through and continues the move. **Contrast with 2d12's `Ice Pillar` / `Stone Slab`:** single-hit threshold (5+ dmg in one Action, less does nothing and doesn't add up) — zero HP tracking.
- **1-AP shatter (2d12 `Rime Barrier` `[read]`):** No roll, no damage math; trades 1 AP directly to clear 1 square.

### Placement, climbing, jumping, and height
- **Contiguous & unoccupied (default):** 4e `[read]`, Draw Steel `[read]`, PF2e `[read]` (*"unbroken open space"*).
- **Support / grounding:** 4e *Wall of thorns* `[read]`, 2024 *Wall of Fire* `[read]`, and `Rime Barrier` require solid ground. PF2e *Wall of Stone* `[read]` omits grounding (bridges/stairs); *Wall of Force* floats.
- **Map-sealing ban:** Gloomhaven `[lead]` forbids created obstacles from completely sealing off one map area from another.
- **Height & Climbing:** Low cover = waist-high (`Rime Barrier` = Medium cover, LoE/Sight open); standard wall = 1–2 sq. PF2e *Wall of Stone* famously omits a Climb DC (`1jp7gz5`, `1vyupt6` `[checked]`), causing wild GM swings.

## 2. Most disliked wall mechanics

1. **Zero-counterplay lockouts (*Wall of Force* / *Forcecage*):** Removes turns with no save and no damage route (`j60fdc` `[checked]`).
2. **Hardness + HP slog & per-panel bookkeeping:** Tracking HP across 10×10 segments crawls; in `1vyupt6` `[checked]`, Hardness 14 turned a Moderate fight into a 3.5-hour, 14-round slog.
3. **Edge-placement & diagonal ambiguity on grids/VTTs:** Endless arguments over border placement, 0-thickness diagonals, and self-crossing (`1c4gc6v`, `netehy`, `1na2nbj` `[checked]`).
4. **Missing Climb DCs / missing break stats:** Forces GM improvisation mid-fight (`1jp7gz5`, `1vyupt6` `[checked]`).
5. **LoE vs. LoS ("closed window") arguments:** Invisible solid walls confuse spells, teleports, and gases (`j60fdc` `[checked]`).
6. **Splitting your own party / non-dismissible permanent walls:** Accidentally trapping PCs for hours (`1vyupt6` `[checked]`).

## 3. How players like to use walls

- **Divide & conquer:** Splitting a 4v4 into two 4v2s (`j60fdc`, `ogqfml` `[checked]`).
- **Choke points & funneling:** Protecting backline, blocking doorways and flanking angles (`ogqfml` `[checked]`).
- **Instant cover & LoS breaks:** Shutting down ranged fire or enabling stealth/retreat (`j60fdc` `[checked]`).
- **Forced Movement / Collision combos:** Building backstops to slam enemies into (Draw Steel `[read]`; 2d12 `Collision`).
- **Creative terrain:** Ramps, stairs, bridges, rescuing a low-HP ally (`1vyupt6` `[checked]`).

## 4. Munchkin exploits & guardrails

1. **"The Microwave" (hazard dome):** Indestructible box + lingering AoE (`j60fdc` `[checked]`). **Guardrail:** No indestructible roofs/domes; every solid wall square is breakable and has a Climb/over-top route; `[HT]` stays 1/turn-cycle.
2. **Boxing in a solo boss / zigzag hallway clog:** 1-in edge cages or 120-ft zigzag corridors (`1jp7gz5`, `1vyupt6` `[checked]`). **Guardrail:** Whole-square walls, bounded shape (`Line` or `Wall X`), short tactical duration, dismissible.
3. **Floating-inch / drop-on-heads cheese:** Hovering domes 1 in off the floor (`j60fdc` `[checked]`) or dropping stone roofs (`netehy` `[checked]`). **Guardrail:** Require **solid ground** by default; no micro-gaps.
4. **Forced-movement ping-pong / spawning inside creatures:** Fixed in 4e Dec 2011 errata `[read]`. **Guardrail:** Unoccupied squares only by default; `[HT]` once per turn-cycle.
5. **Stacking overlapping walls / permanent bunker spam:** (`tpx3gq` `[lead]`). **Guardrail:** `Replacing an area` (new cast ends old unless `Persistent`).
6. **2d12-specific — cheap `Collision` backstop:** Placing a wall adjacent behind a target + `Pushed 4` deals 8 Lethal Blunt Vigor dmg (`03-movement.md`). Fine for a 2 AP · 1 Surge spell, dangerous on cheap 1-AP walls; clarify how Collision damages the wall itself.

## 5. Pitfalls & traps specific to 2d12

1. **Three existing wall-like effects already contradict each other `[read]`:**
   - `Rime Barrier` (`spells.json`): solid ground, unoccupied, blocks movement, solid corners, **Medium cover**, no LoE/Sight block, **1 AP shatter** (no roll, no free hand).
   - `Fault Line`'s **Stone Slab** (`kineticist.json`): empty sq., blocks movement & **LoE**, "gives Cover like a wall", Defenses = Power DC, breaks on **5+ dmg in one Action**. Missing: solid corners, Sight, Areas, Saves, Collision damage to slab.
   - `Ice Pillar` (`talents-pt.json`): adjacent empty sq., EoE, one at a time, solid corners, blocks movement & **LoE**, Defense = Action DC, **Tier 1 vs. Save**, **Areas hit it**, breaks on **5+ dmg in one Action** (doesn't add up), **Collision deals it the damage the creature takes**. Missing: Sight/Hearing, climbing, height.
2. **`Collision` vs. Break Threshold:** When `Collision` breaks a Threshold 5 wall, does the creature stop in the last legal square (taking full Collision) or crash through (Draw Steel style)?
3. **Cover levels vs. Height & LoE:** A full-height solid square blocks all 4 corners (`Total` = no LoE). A waist-high wall (`Rime Barrier`) must explicitly be a **Low Wall** (Medium cover, LoE/Sight open) so top-down 4-corner Cover doesn't turn it into Total Cover.
4. **`thick wall` vs. Senses:** In `03-movement.md`, a wall `>= 1 sq.` thick blocks Hearing/Tremorsense. A 1-square conjured pillar shouldn't mute shouts around it; clarify that conjured/partial walls don't block Hearing unless enclosing.
5. **Chapter 3 `[!tbd]` hooks:** Targeting walls/objects and whether breaking a wall lets the same Strike/Area spill through onto creatures behind it (default: no spill-through).
6. **Future spells (`Veil Wall`, `Wall of Fire`, `Wall of Stone`):** Need **Low**, **Full**, and **Passable** wall kinds.

## 6. Three concrete design models for 2d12

- **Model A — Standardized Threshold Walls:** Chapter 3 defines whole-square placement (solid ground, unoccupied, LoE, `Replacing an area`, dismissible) + 3 kinds (**Low**, **Full**, **Passable**) + zero-HP single-hit **Break Threshold** (Defense = Action/Power DC or 10; Tier 1 vs. Saves; Areas hit it; breaks on >= Threshold in one Action or Collision; no spill-through). Harmonizes `Rime Barrier`, `Stone Slab`, and `Ice Pillar` immediately.
- **Model B — Hybrid "Threshold + Shatter" (Model A + Escape Valve):** Same as Model A, plus every non-reinforced conjured wall allows an adjacent **Clear/Break** action (e.g., 1 AP for brittle/ice, 2 AP for stone) so low-damage creatures are never soft-locked (`1vyupt6` fix).
- **Model C — Lancer-style Per-Square HP + Armor:** Flat HP per square (e.g., 10 HP, Armor 2). Adds HP tracking to terrain and fights `Ice Pillar`'s existing Threshold 5 design.

## 7. Sources

- **D&D 4e `[read]`:** D&D4 Wiki — [Range (Area Wall)](https://dnd4.fandom.com/wiki/Range), [Wall of thorns](https://dnd4.fandom.com/wiki/Wall_of_thorns); `[lead]`: [Athletics](https://dnd4.fandom.com/wiki/Athletics), RPG.SE — [Wall of fire dimensions](https://rpg.stackexchange.com/questions/77276/wall-of-fire-dimensions).
- **Draw Steel `[read]`:** Steel Compendium — [Wall](https://steelcompendium.io/v2/Browse/rule/combat/wall/), [Movement](https://steelcompendium.io/v2/Browse/rule/combat/movement/); `[lead]`: [Creation Domain](https://steelcompendium.io/v2/Browse/feature/conduit/level-1/domain-piety-and-effects/), [Wall of Ice](https://steelcompendium.io/v2/Browse/feature/null/level-6/6th-level-tradition-ability/), RPG.SE — [Wall of Stone](https://rpg.stackexchange.com/questions/218484/how-does-one-destroy-a-wall-of-stone).
- **Pathfinder 2e `[read]`:** Archives of Nethys — [Walls](https://2e.aonprd.com/Rules.aspx?ID=302), [Wall of Stone](https://2e.aonprd.com/Spells.aspx?ID=1751), [Wall of Force](https://2e.aonprd.com/Spells.aspx?ID=1749); `[lead]`: [Wall of Fire](https://2e.aonprd.com/Spells.aspx?ID=362), [Wall of Ice](https://2e.aonprd.com/Spells.aspx?ID=364), [Wall of Thorns](https://2e.aonprd.com/Spells.aspx?ID=366), [Wall of Wind](https://2e.aonprd.com/Spells.aspx?ID=367).
- **D&D 5e / 2024 `[read]`:** Wikidot 2024 — [Wall of Fire](https://dnd2024.wikidot.com/spell:wall-of-fire); `[lead]`: Roll20 — [Wall of Force](https://roll20.net/compendium/dnd5e/Spells:Wall%20of%20Force?expansion=33335), [Wall of Stone](https://roll20.net/compendium/dnd5e/Wall%20of%20Stone).
- **Lancer / Gloomhaven `[lead]`:** `r/LancerRPG` — [Cover Hit Points](https://www.reddit.com/r/LancerRPG/comments/13oe976/cover_hit_points/); [Lancer Rules](https://lancer-rules.carrd.co/); Gloomhaven — [Obstacles](https://rules.dized.com/game/I7lEsCGOS2-zgol-ZRNf3g/qak6GupsSd23phryvp1KZw/tKCRa-gKRFymqzeEKZTNFw/movingcreating-obstacle-tiles).
- **Community threads `[checked]`:** `r/Pathfinder2e` — [Wall of Force placement](https://www.reddit.com/r/Pathfinder2e/comments/1c4gc6v/is_this_wall_of_force_placement_valid/), [Surrounding with Wall of Stone](https://www.reddit.com/r/Pathfinder2e/comments/1jp7gz5/surrounding_characters_with_wall_of_stone/), [How Does Wall of Stone Work?](https://www.reddit.com/r/Pathfinder2e/comments/netehy/how_does_wall_of_stone_work/), [Enclosed box?](https://www.reddit.com/r/Pathfinder2e/comments/1na2nbj/pf2e_raw_can_wall_of_stone_create_a_fully/), [An Entire Session of Wall of Stone](https://www.reddit.com/r/Pathfinder2e/comments/1vyupt6/an_entire_session_of_wall_of_stone/), [Wall of Stone/Force too good](https://www.reddit.com/r/Pathfinder2e/comments/ogqfml/wall_of_stoneforce_is_incredibly_good_maybe_too/); `r/dndnext` — [Wall of Force](https://www.reddit.com/r/dndnext/comments/j60fdc/wall_of_force_what_am_i_missing/).
