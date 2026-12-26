# Playtest 23 (2026-12-01): three Orc Warriors vs. the first Fire Sorcerer (Kaela)

First playtest of **Magic's playtest kit (`v0.0.604`)** with Kaela as a Human Fire Sorcerer and the Orc Warriors' new **Cleaving Arc** (replacing War Howl), on the Normal benchmark encounter (3 Orc Warriors, Encounter Score 38).
Lucas: *"Dont apply anything, log bug fixes and improvements, organize it, review my notes and the playtest."*
Foundry notes logged in `foundry/foundry-backlog.md` ("PLAYTEST 23"); rules/design notes logged in `book/rules-backlog.md` ("PLAYTEST 23").

---

## 1. The Numbers (Playtest 23 vs. Playtests 21 & 22)

All three fights are the exact same Encounter Score **38 (Normal)** lineup (3 Orc Warriors vs. 4 PCs):

| Metric | Score Average | Playtest 21 | Playtest 22 | **Playtest 23** |
|---|---:|---:|---:|---:|
| Party Health taken | ~38% | 19% (Easy) | 51% (Hard) | **116% (212/182 HP · Deadly)** |
| Rally Points spent | ~1.5/PC | — | — | **7 total (1.75 spent / 3.4 RP cost a PC)** |
| Rounds | ~3 | ~2.1 | 2.0 | **4.0** |
| Enemy turns / Reactions | ~7–8 | 4 / 0 | 6 / 1 | **11 / 2** (2× Blood for Blood) |
| Orcs' damage | ~17/turn | 9/turn | 15/turn | **212 net (223 raw) in 11 turns + 2 Rx: ~19.3/turn** |
| Party's damage | ~17/PC-turn | 19/PC-turn | 20/PC-turn | **161 in 16 PC turns: ~10.1/PC-turn** |
| Downs | 0 | 0 | 0 | **0** (kept up by 7 Rally Points) |
| Exploding dice | ~14.3% | — | — | **10 of 52 (19.2%)** — PCs 9/33 (27.3%), Orcs 1/19 (5.3%) |

---

## 2. Review: Why the Party Took a Beating (116% HP)

1. **Party offense dropped by nearly half (~10.1 dmg/PC-turn vs. 19–20 in Playtests 21–22):**
   - **Kaela (Fire Sorcerer):** **30 dmg total (7.5/rd)** vs. Archer Kaela's 25.5/rd in Playtest 22. Round 1 went to moving + **Burning Ground** (which dealt 0 on placement due to the Foundry bug); Round 2 Stoke + Heartfire rolled Tier 1 (8 + 1 + 3 = 12); Round 3 Dagger Basic Attack T3 (13) + Heartfire T2 (5); Round 4 Burning Ground + Fire Bolt T2 (4).
   - **Durgan:** **28 dmg total (7.0/rd)** — spent AP healing (3 RP) and setting up Feint/Demoralize.
   - **Sylwen:** **50 dmg total (12.5/rd)** — **note:** her Round 2 **Critical Quick Shots (`T3!`, 37/13)** on OW1 has **no damage line in the log** (~16–20 damage missing). Had that landed, OW1 would have dropped in Round 2 instead of surviving to deal another **22 damage** in Round 3.
   - **Aveline:** **53 dmg total (13.3/rd)** — spent 4 RP on Steel Yourself to stay upright.
2. **Longer fight = 50% more enemy turns:** Stretching to 4 full rounds gave the Orcs **11 turns + 2 Blood for Blood Reactions** (vs. 6 turns + 1 Rx in Playtest 22).
3. **Cleaving Arc performed very strongly:**
   - Used 4 times (OW1 R2 & R3, OW2 R2 & R3), catching **both Aveline and Durgan every time** (8/8 hits, 0 Tier 1s, **99 total raw damage ≈ 24.8/cast**).
   - Compare to War Howl in Playtest 22 (69 dmg in 4 casts ≈ 17.3/cast). Worth watching: Cleaving Arc is reliable 2-target Vigor pressure when two melee PCs stand adjacent; once party offense is back to ~17/PC-turn it should average ~2 casts/fight instead of 4.
4. **Exploding dice were actually in the PCs' favor overall (9/33 vs. 1/19)**, though OW1's single explosion was a brutal Round 1 **24-damage T3 Hamstringing Axe** opener on Aveline that put the frontline on the back foot immediately.

---

## 3. Rules Answer: Burning Ground Triggers

> **Lucas:** *"Burning ground didnt deal damage on placement, nor when OW3 turn begun. Shouldnt it?"*

- **On placement: YES, it should have dealt damage.** Chapter 3 / `hazard.mjs` defines `Entering` as *"when a creature enters it (a creature in it when it appears counts as entering)"*. Burning Ground not firing on placement is a **Foundry bug** (logged below).
- **When OW3's turn began: NO, by the book `Turn` triggers at the *END* of the creature's turn**, not the start (`[HT: Entering, Turn]` = entering/appearing, or ending your turn in it). OW3 Charged out of the zone on its turn, so `Turn` did not fire. (If you *want* zones to tick on start-of-turn instead, that would be a rules change — currently logged as a bug only for placement.)

---

## 4. Review of Lucas's Design Notes

1. **Burning Ground damage (`1d8!` → flat + small die, e.g. `3 + 1d6`) & slightly larger area:**
   - **Strongly supported by the log:** In Round 4 OW3 took **`1 Vigor`** from Burning Ground (`1d8!` rolled a 1 — feels terrible for a 2 AP spell!). Moving to **`3 + 1d6`** (or `3 + 1d6!`, avg 6.5–7 vs. `1d8!` avg 5.0) guarantees a meaningful floor (minimum 4) so stepping through fire always hurts, while keeping a swingy die.
   - **Area size:** `1 Burst` (2×2 = 4 squares) forced movement around it, which felt good; bumping to `2 Burst` or `1 Emanation` (3×3 = 9 squares) makes it a much stronger control tool — worth pricing carefully against 2 AP Round frequency (especially once on-placement damage works!).
2. **Fire Bolt rarely used & no melee option:**
   - Agree with Lucas's diagnosis: this is a **build/kit overlap** rather than a Fire Bolt flaw — Fire Sorcerer already has Heartfire as a primary ranged spell. Once more spells/schools exist (or a melee Fire cantrip/touch spell), a Sorcerer will pick a complementary At-will instead of two overlapping ranged spells.
3. **Spell range (`6 sq.`) vs. Ranged Weapons:**
   - Worth testing both options in `book/magic-design.md`: (a) giving spells **range bands** like weapons (Normal / Far −1 Bane / Max −2 Banes), or (b) simply increasing spell `Distance` (e.g. `8–10 sq.`). Range bands reward positioning and reuse a mechanic players already know; flat higher distance keeps spell cards simpler.

---

## 5. Organized Bugs & Improvements (NOT APPLIED)

### Foundry Bugs (logged in `foundry/foundry-backlog.md`)
1. **Token HUD layout broken by Surge & Fireblood** (overflow/formatting break).
2. **PC sheet still opens in Light mode** when user is in Dark mode.
3. **Double horizontal line** at the bottom of Stoke / Judged cards.
4. **Stoke `1dE` coloring:** only `[V]1` is colored red, `dE` is uncolored.
5. **Multi-target Roll Dialog (`Cleaving Arc`) target list misaligned:** `> [image] Name` starts in the middle of the window.
6. **Roll Dialog Critical label wraps mid-word** (`Criti` / `cal`).
7. **Hazardous Terrain tooltip/chip still shows `"2 round"` at end of Round 2** instead of remaining rounds.
8. **Burning Ground does not deal damage on placement** (bug in `createRegion` / `zone.mjs` / `hazard.mjs` Entering-on-appear trigger).
9. **Encounter Log minor anomalies spotted:** Durgan's final Round 4 turn missing `[AP 4/4]` tag; OW2 Round 1 logged `Charge vs OW1` (target mismatch); Sylwen's R2 Crit Quick Shots had no applied damage line (check if user skipped Apply or card failed).

### Foundry Improvements (logged in `foundry/foundry-backlog.md`)
1. **Move Surge on the Token HUD** up to the right of Portrait + Name, make it visually clear/prominent, and make it **clickable** to edit and inspect its change history (what spent/raised/edited it).
2. **Move Fireblood off the HUD stat row** → display as an **Effect on the token** or in the **Situational tab**.
3. **Add Speed, Reach, Size, and Steadiness** to the Token HUD.
4. **Roll Dialog Critical layout:** format `Critical` as a clean subtitle header above the indented text (keeping the background tint and left vertical accent bar).

### Rules / Design Notes (logged in `book/rules-backlog.md`)
1. **Burning Ground:** consider flat + small die (`3 + 1d6`) instead of pure `1d8!`, and a slightly larger area.
2. **Fire Bolt / melee option:** build-choice overlap (revisit when more spells exist).
3. **Spell range:** either add Normal/Far/Max range bands like ranged weapons, or increase base spell distance.
4. **Watch:** **Cleaving Arc** (99 raw dmg across 4 casts = ~25/cast when two melee PCs stand adjacent).
