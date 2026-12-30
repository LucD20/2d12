# Why We Changed Existing Actions (Decision Log)

A complete record of every existing card and class feature modified across `pack-zenith` and `pack-exploration` (`a72014b..e010da5`), grouped by theme, with the exact **Before → After** change and **Why**.

---

## 1. Classes, Level 2 & Removed Class Arts

### Weaponmaster (`Fundamentals`: `Cutting Feint` & `Iron Grit` + `Battle Rhythm`)
- **Change:** Expanded `Fundamentals` in `fighter.json` from 4 options to **6** (adding `Cutting Feint` and `Iron Grit`), and added `Battle Rhythm` as Weaponmaster's Level 2 Escalation hook.
- **Why:** Level 1 Weaponmaster picks 2 of 4 Fundamentals, and Level 2 grants a 3rd. With only 4 options, choosing 3 of 4 meant nearly every Level 2 Weaponmaster had the exact same toolkit (the "4-choose-3" sameness trap flagged in `level2-pacing.md`). Expanding the pool to 6 keeps builds distinct. `Iron Grit` was picked over `Quick Recovery` so we wouldn't hand out free `Stand` upgrades.

### Archer (`Thrill of the Kill`)
- **Change:** Promoted out of `set-aside.txt` as Archer's Level 2 Escalation hook in `archer.json`, and narrowed its trigger from *"an enemy you have damaged [this encounter] goes Down"* to *"an enemy you have damaged **since the start of your most recent turn** goes Down."*
- **Why:** Tracking every single enemy an Archer scratched 4 rounds ago is annoying table bookkeeping. Scoping it to since the start of your most recent turn keeps the trigger punchy and easy to remember.

### 6 Old Class Arts (`Lantern of Faith`, `Hold the Line`, `Commandment`, `Footwork`, `Trick Shots`, `Spotter`)
- **Change:** Removed from `paladin.json`, `archer.json`, `set-aside.txt`, and Foundry (`content.mjs` + deprecated dump); archived as plain text in `class-arts.md`.
- **Why:** They had already left the classes on 2026-11-25 to cut bloat, but keeping them in the JSONs and Foundry's `deprecatedDocs` kept dead cards in the card gallery, forced test maintenance, and caused a name collision (`Spotter → Keep Low` vs. Chapter 12's `Keep Low` Exploration Posture).

---

## 2. "Fake Passives" (`0R` → `1R`) & Playtest Talents

### `Stone Blood` (Dwarf Folk feature)
- **Change:** Reaction cost changed from **`0R` → `1R`** in `folk.json`.
- **Why:** Part of the "fake passives" pass. A `0R` Encounter Reaction costs no Reaction slot and triggers automatically with zero tactical trade-off, behaving like an invisible passive. Making it `1R` makes using it a real choice against your other Reactions.

### `Bear the Blow` (from `Shared Burden`)
- **Change:** Reaction cost changed from **`0R` → `1R`** in `talents-pt.json`.
- **Why:** Same "fake passives" pass—absorbing an ally's damage should spend your Reaction slot rather than firing for free alongside another Reaction on the same turn.

### `Opportunity Attack`
- **Change:** In `talents-party1.json`:
  - Removed the `Stand` trigger (*"or would use the Stand Action"*).
  - Tightened *"within your Reach"* → ***"you threaten"***.
  - Removed `[Mod]` from its Basic Attack damage (*"without adding [Mod] to its damage"*).
- **Why:** Triggering on `Stand` punishes Prone recovery too harshly (consistent with keeping `Stand` un-taxed elsewhere); *"you threaten"* respects Line of Effect and engagement rules; dropping `[Mod]` keeps Opportunity Attack from out-damaging dedicated class Reactions on the Ruler.

### `Vicious Swing`
- **Change:** Removed *"This Action deals **2 extra damage** if the target has Guard"* in `talents-party1.json`.
- **Why:** During the Level 2 Talents review, Lucas noticed a pattern of too many features specifically punishing Guard. Cutting the bonus Guard damage keeps `Vicious Swing` clean as a pure heavy hit (`1[W] + 1[D] / 3[D]`).

### `Reach Spell`
- **Change:** Added the **`[Spellweave]`** trait in `talents-party1.json`.
- **Why:** We introduced `[Spellweave]` as 2d12's metamagic trait so casters can apply **at most 1 `[Spellweave]`** modifier per casting (preventing stacking `Reach Spell` + `Veiled Cast` + future metamagics on one spell).

### `Weapon Infusion`
- **Change:** In `talents-party1.json`, the `Thrown` mode now explicitly ***"loses `[Melee]` and gains `[Ranged]`"*** (mirroring how `Reach` loses `[Ranged]` and gains `[Melee]`).
- **Why:** Without swapping the trait, a `Thrown` melee spell would still count as `[Melee]` for flanking, Engaged rules, and melee-only triggers even when thrown 12 squares away.

### `Take Aim`
- **Change:** Added the **`[Focus]`** trait and moved its theme from `Archery` → **`Ranged`** in `talents-pt.json`.
- **Why:** As part of the `[Focus]` audit, Lucas wanted `[Focus]` to cover deliberate martial concentration/setup abilities as well as spells (so anti-`[Focus]` triggers matter against martials too). Group names were unified across all Stage 0 Combat Talents (`Melee`, `Ranged`, `Defense`, `Tactics`, `Magic`, `Domain`).

### `Cold Domain`, `Ricochet`, `Shared Burden`, `Rime Strike`
- **Change:**
  - `Cold Domain` flavor broadened beyond gods (*"a frozen homeland, a cold oath, or a frost god"*), theme `Faith` → `Domain`.
  - `Ricochet` theme `Archery` → `Ranged`; `Shared Burden` theme `Guardian` → `Defense`.
  - `Rime Strike`'s `Ice Pillar` replaced a 9-line bespoke wall paragraph with the new shorthand **`[Wall: Full 1, 5 or 2 AP]`**.
- **Why:** Domains represent character origin/theme rather than strictly clergy; talent groups were standardized to the 6 official groups; and Chapter 3's new Wall rules + shorthand eliminated duplicated wall prose across cards.

---

## 3. Existing Spells — Fire, Earth, Astral & Innate Passes

### `Cinder Stride`
- **Change:** In `spells.json`:
  - School changed from **`Evocation 1` → `Alteration 1`**.
  - Traits changed from `[focus, move, spell]` → **`[power, move, spell]`** (removed `[Focus]`, added `[Power]`).
  - Simplified `Cinder Mantle`: removed the 3-sentence partial-Guard tracking clause (*"while that Guard lasts; if you already have a higher Guard, the Resistance ends once you have lost as much Guard..."*) so both Guard and Fire Resistance simply last 1 round.
- **Why:** A movement + self-mantle spell belongs in Alteration, not Evocation; `[Focus]` was removed during the `[Focus]` pass because an explosive dash isn't quiet concentration; and tracking "how much of *this specific* Guard was lost under a higher Guard" was brutal bookkeeping for a 1-round buff.

### `Burning Ground`
- **Change:** In `spells.json`:
  - Overcast (`Lingering [V] 1d4 Fi`) cost raised from **`1` → `2` Surge**.
  - 3 AP Version wording changed from *"also Difficult Terrain"* to ***"and while it is Hazardous Terrain, it is Difficult Terrain."***
- **Why:** Adding Lingering fire to an entire multi-round AoE zone for only 1 Surge was underpriced on the Ruler. Tying the Difficult Terrain to *"while it is Hazardous Terrain"* fixes an audit edge case: if `Flash Flood` extinguishes the fire `[HT]`, the Difficult Terrain goes away with it instead of awkwardly lingering on wet stone.

### `Fire Bolt`
- **Change:** Overcast changed from *"another creature ... is also a target (the same roll)"* to ***"another creature within the spell's normal range and 2 squares of the target takes `[V] 1d4! Fi` on a Tier 2 or `[V] 1d6! Fi` on a Tier 3 (no Critical or Bloodied)."***
- **Why:** Full target-duplication on a 1-Surge Overcast doubled the entire spell's damage, Critical rider, and Bloodied bonus, breaking the Ruler for Rank 1 spells. A smaller secondary splash keeps the Fork fantasy balanced.

### `Elemental Blast (Earth)`
- **Change:** Added the **`[Ranged]`** trait in `kineticist.json`.
- **Why:** Caught in the Phase 1 trait audit: `Elemental Blast (Earth)` is a ranged projectile attack (unlike melee `Earth Uppercut`) and was missing `[Ranged]`, which broke Cover, Engaged, and `[Ranged]` trigger interactions.

### `Heat Shimmer`
- **Change:** In `kineticist.json`:
  - Trigger tightened from *"uses an Action that doesn't move them"* to ***"spends AP on an Action on their turn during which they don't leave their square."***
  - Added **`Safe`** to its Overcast list.
- **Why:** The old wording fired on `0 AP` actions and off-turn Reactions (double-dipping damage outside the creature's turn) and had ambiguous Linked Action wording. Adding `Safe` lets Kineticists protect allies inside the shimmer.

### `Fault Line`
- **Change:** In `kineticist.json`:
  - Removed **`[Focus]`**.
  - Smoothed damage dice from `2 + 1d6! / 2 + 1d4! / 1d4!` → **`1d8! / 1d6! / 1d4!`**.
  - Harmonized `Stone Slab` to **`[Wall: Full 1, 5 or 2 AP]`** and updated the 1-Surge Overcast so it can raise a slab on the 2 AP Version too (or a 2nd slab on the 3 AP Version).
- **Why:** Dropping `[Focus]` fits a visceral ground-stomp; smoother dice scale cleanly without flat-number bloat; and using the standard Wall shorthand keeps all wall spells consistent.

### `Stonebind Grit`
- **Change:** In `kineticist.json`:
  - Clarified *"The square the target occupies"* → ***"One square the target occupies, chosen by you, on solid ground."***
  - Added **`Echo`** Overcast and tightened the stretch wording to *"Target a second creature adjacent to the first and within Distance."*
- **Why:** Large (2×2) creatures occupy multiple squares and flying creatures aren't on solid ground; specifying *"one square ... on solid ground"* closes both loopholes.

### `Crooked Step`
- **Change:** In `witch.json`:
  - Tier 1 & 2 replaced *"The first `[Move]` Action the target uses on their turn costs 1 extra AP, or they fall Prone..."* with ***"the first time on each of the target's turns they move with an Action, they take `[R] 1d6! Ps` or fall Prone after their first square and the Action ends, as they choose."***
  - Tier 3 broadened `"[Move] Action"` → *"movement with an Action"*.
- **Why:** Taxing 1 extra AP on movement acted like a pseudo-Slowed lockout and broke on actions that include movement without having the `[Move]` trait (like `Setup: Advance` or `Evade` riders). Switching the tax to `[R] 1d6! Ps` or fall Prone creates a crisp, painful tactical dilemma without breaking the AP economy.

### `Borrowed Pace`
- **Change:** In `witch.json`:
  - Standardized *"while you hold this spell"* → ***"while woven"***.
  - Scoped Prone/Hindered mirroring to ***"Whenever an enemy's Action makes you Prone / Hindered"*** (instead of any time you become Prone/Hindered).
  - Clarified Tier 3: *"No effect (the spell isn't held `[Woven]`)"* and added `Echo` Overcast.
- **Why:** The old wording let a Witch drop Prone voluntarily on their own turn to auto-trip a boss with no Save! Scoping it to *enemy Actions* kills the self-trip exploit, and `while woven` aligns with Chapter 10's Held Magic rule.

### `Frays of Sleep`
- **Change:** In `witch.json`:
  - Tier 1 replaced **`Exhausted 1`** with **`Hindered 1 and takes 1 Bane on all Rolls`**.
  - Clarified *"3 less damage **to each target** (minimum 0)"* and fixed T1/T2 punctuation (`;` instead of `.`) for the Foundry parser.
  - Added `(EoT on Tier 3)` to the Overcast (*"can't use Evade while this spell lasts"*).
- **Why:** `Exhausted` is a long-term sleep/attrition condition (Chapter 4), not a 2-round combat debuff—using `Hindered 1 + 1 Bane` gives the exact intended drowsiness without entangling combat spells with the 24-hour Sleep track.

### `Mind Needle`
- **Change:** In `witch.json`, Strained Tier 3 Cover reduction changed from *"against your allies' Actions"* to ***"against you and your allies' Actions."***
- **Why:** Feels much better when the Witch also benefits from cracking the target's Cover on their own follow-up actions.

### `Heartfire`, `Blood Bloom`, `Hexing Stare` (Innate Spells)
- **Change:** In `sorcerer.json` and `witch.json`:
  - Removed **`[Focus]`** from `Heartfire` and `Blood Bloom` (innate blood-magic blasts shouldn't be disrupted like delicate concentration spells).
  - Lowered `Heartfire` and `Blood Bloom`'s `Lingering` Overcast from **`2` → `1` Surge** (since both only trigger conditionally on Tier 3 / Tier 1, unlike `Burning Ground`'s guaranteed zone).
  - Gave `Hexing Stare` a `Carry` Overcast + 1-Surge stretch (*"While the target is Riled by this spell, Obscured doesn't apply to your Actions against them"*), since it previously had no Overcast at all.
