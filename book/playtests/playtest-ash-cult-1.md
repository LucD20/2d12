# Playtest: the Ash Cult, Party 1 (2026-12-19, Foundry v0.0.880)

Lucas's encounter report: "vs Ash Acolyte, Wolf, Ash Priest, Ash Templar (4 rounds)". Party 1: Thaugrim (Fighter), Tirza (Witch), Ragde (Kineticist), Durnik (Paladin). One fight: nothing here changes a number. The bugs it showed are in `archive/foundry-plans/fix-plan-880-notes.md` (built in v0.0.881).

## The budget

The fight is the kit's Fight 2 (The Pyre on the Hill, score 54) plus the Wolf. With the Wolf: T = 2 + 0.9 + 0.5 + 0.3 + 0.3 = 4.0; Q = 4 + 0.81 + 0.25 + 0.09 + 0.09 = 5.24; (16 + 5.24) ÷ 32 × 100 = **66, Deadly**.

The party took **64%** of its Health (120 of 188). The score said 66. Chapter 14 says the score is the share of Health the fight takes on average dice: here it was off by 2 points.

| Creature | Reference damage in a fight | Dealt | Turns it acted |
|---|---:|---:|---:|
| Ash Acolyte ×2 (Minion) | 7 each | 0 | 1 (one of them) |
| Wolf (Grunt) | 21 | 15 | 1 |
| Ash Priest (Standard, Low damage) | about 38 | 38 | 3 |
| Ash Templar (Elite) | 85 | 67 | 3 |

Each creature dealt its reference or less. The Templar's 67 in 3 turns is the Elite's rate: 17 a turn plus its Encounter Action.

## Where the damage went

- **The front line took it:** Durnik 94%, Thaugrim 91%, Ragde 44%, Tirza 20%. No PC went Down. Durnik healed 34 (2 RP), Thaugrim 16 (1 RP).
- **Pyre Burst was the biggest hit:** 46 of the Templar's 67 (Durnik 28, Ragde 18). Both rolled 8 on the Instinct Save against DC 13. It sits at the Elite's reference (an Encounter Action priced as hitting two). The report's Actions table showed it as 0 (bug A3, fixed).
- **Correction:** `fix-plan-880-notes.md` named Searing Cut as the source of the front line's damage. It was not: Searing Cut landed 12.
- The Ash Priest's Choking Smoke landed 27 in 3 uses; 19 of it was one Tier 2 with an exploded d10 on Durnik.
- The Acolytes dealt nothing: 3 Sickle Cuts at Tier 1, then both went Down in round 1 to two Charges. This is what the 0.3 CV of a Minion expects.

## The party's damage

| PC | Dealt | Main source |
|---|---:|---|
| Thaugrim | 93 | Vicious Swing: 87 in 3 uses (16, 25, 46) |
| Tirza | 51, all Resolve | Mind Needle 32 in 5 uses; Frays of Sleep 17 |
| Ragde | 38 | Elemental Blast 35 in 4 uses |
| Durnik | 25 | Basic Attack, one Critical |

- **Vicious Swing dealt 42% of the party's damage.** Its 46 had 5 exploded dice (+17). Without them it was 29: inside a Tier 3 of `1[W] + 3[D] + [Mod]`. To watch over more fights, not to change on one.
- **Durnik's damage is low on purpose:** he spent his turns on Oath of Burden, Raise Shield, Steel Yourself twice and three Reactions.
- **Exploding dice added 16% of the raw damage** (14 of 43 damage rolls). This is in line with rolls of several dice each.

## What the bugs changed

- **Exhausted did nothing to the Templar** (A6, fixed). Frays of Sleep's Tier 1 should have given it Exhausted 1: 1 Bane on its round 3 Searing Cuts and 4 less Resolve. It went Down in round 4 before it acted, so the result would not change; the damage taken by Ragde and Tirza in round 3 might.
- **Frays of Sleep's less damage:** the Templar's first Searing Cut on Ragde (Tier 2, 1 + 1d10) dealt nothing, the second (Tirza, Tier 3) dealt 8. This fits Lucas's note that the line showed only on the first Strike (checklist test n864, Rev 1).
- **The Wolf was not over its 3 AP:** its "Advance 6" from O7 to I7 is Pounce's own Advance, logged as a line. One Advance (1 AP) and Pounce (2 AP) make 3.

## No armor (Lucas, 2026-12-21: "the last playtest likely the pcs didnt have armor as well")

Party 1 had no armor in the compendium in v0.0.880 (`party1-playtest.mjs`, `armor: ""`), so unless armor was added by hand, every PC fought with Armor Defense 2 lower (no armor: −2): Durnik 12, Thaugrim 11, Tirza 9, Ragde 11. Every Arms vs. Armor Defense roll against them hit more often than the budget assumes, so part of the 64% (against a score of 66) comes from that. They wear armor since v0.0.893.

## What the fight didn't test

- **Sermon of Ash** (the Priest's Aura 2): no ally Saved inside it.
- **Feed the Pyre** (6 sq.): both Acolytes went Down at I6 and I7 in round 1 while the Priest stood at S7, 10 squares away. Correct that it didn't fire.
- **The pyre's Hazardous Terrain:** Call of the Pyre pulled Thaugrim 1 square; no one entered the fire.
- **Fault Line's placement** (it was cast once, on the Priest).

## For the next fight

- Run Fight 2 as written (54, Hard) to see a Hard fight's cost.
- Watch Vicious Swing's share of the damage, and whether Pyre Burst catches 3 or more PCs: the book prices it for 2.
