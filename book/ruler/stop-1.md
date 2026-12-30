# Stop 1: what the numbers say, and what is Lucas's to decide

**2026-12-24, after pack 5. Lucas: "Apply all three":** sections 1, 3 and 4 are in Chapter 14, and 3 is in Foundry v0.0.970. "Score today" in section 3 is the old one. Every number comes from `cli.mjs lineup`, `creature` or `facts`. The count: four PCs of 45.5 Health making only Basic Attacks, against each rank's default, raw dice on both sides, no map, nobody goes Down.

## 1. The Encounter Score holds, for a party that hits like Longswords

| Enemies | Score | Longswords | Arming Swords | Hunting Bows |
|---|---|---|---|---|
| 2 Standards | 19 | 23 | 28 | 33 |
| 3 Standards | 38 | 39 | 49 | 60 |
| 4 Standards | 63 | 60 | 75 | 93 |
| An Elite, 2 Grunts, 3 Minions | 62 | 46 to 56 | 52 to 70 | 58 to 84 |
| 2 Elites | 75 | 60 | 70 | 81 |

("a to b": the smallest killed first, then the biggest first.) The party's weapons move a fight by half as much again, and the score can't see them. **Recommended:** keep the score; add one sentence to Chapter 14: a party of light or ranged weapons finds the same score harder.

## 2. An Elite is two Standards

Two Elites cost 60, four Standards 60. **CV 200 holds**, if its Encounter Action is worth a turn. The score puts two Elites at 75, so it asks too much of them. Beside other enemies it is within 6 points when the biggest is killed first. **Recommended:** leave it.

## 3. Minions past one a PC are too cheap

The score counts them 0.15 each (Lucas, 2026-12-01). That came from an older model with no squads.

| Minions | Score today | Score at 0.3 each | The count |
|---|---|---|---|
| 8 | 12 | 20 | 24 |
| 12 | 20 | 44 | 45 |

In mixed fights 0.3 fits too: a Standard and 8 Minions 41 (the count 41 to 43; 0.15 gave 29), an Elite and 6 Minions 59 (47 to 60), 3 Standards and 6 Minions 83 (76 to 81). A party with Areas does better: in the logs a PC's Area catches 1.6 creatures. No logged fight has more than three Minions, so his table hasn't tested this. **Recommended:** 0.3 for every Minion, one rule fewer.

## 4. "Damage in a fight" is too high for a Standard

Chapter 14 prices an extra ability against 42 for a Standard, 21 for a Grunt, 85 for an Elite. Against Longswords, with the smallest killed first, the count gives about 24 to 28, 4 to 8 and 55 to 62 in raw dice. A smaller number makes the same extra dearer: 10 more damage takes a Standard from CV 100 to 111 today, and to 118 against 26. Weaker weapons raise all three, and the Grunt's low number assumes it is killed first. **Recommended:** Standard 26 and Elite 58; leave the Grunt until a fight kills it late.

## 5. What his ten fights say

- **The dice are as expected** for the enemies (24% Tier 3, 24% expected). The PCs had 30% where 24% was due, in 212 rolls. Luck does that about once in 30, so it is worth another look after the next four fights.
- **A turn at the table lands less than its raw dice:** enemies 58%. PCs deal 12.8 a turn, about half a Longsword's 25.2, plus some ticks. Both sides lose a similar share, which is why the count can still land near the fights.
- **"About 17 damage to Health a turn" for a Standard isn't what was logged:** 8.6 in 29 turns. The Orc Warrior made 14.3 (17.1 raw on its sheet), the Ash Priest 4.8 (13.7), the Pyre Guard 3.8 (11.8).
- **The second party's last three fights took less than the lowest count:** 22, 9 and 23 against 26, 26 and 32. Its PCs didn't hit harder (about 10 a turn). The enemies landed little: 6 damage in 7 turns in the third fight. Three fights can't say why.

## 6. Is the SIM worth building?

**Recommended: not yet.** It would add Downs, how the damage spreads, and healing. The biggest unknown now is why a turn lands about 60% of its dice, and that needs either the map (pack 8, the largest pack) or more fights.

1. Lucas plays his four fights. Each forecast is written here first.
2. The Ruler is ready for the Fighter's cards (`verdict --draft`).
3. Then decide on packs 6 to 10. Pack 6 (one copy of the damage order in Foundry) is useful with or without a SIM.

## Forecasts

**Written 2026-12-24, before any was played** (Lucas: "Choose the party yourself"). Not to be changed afterwards: only "Took" is filled in.

- **The count:** the middle of three weapons (Longsword, Arming Sword, Hunting Bow) and both kill orders, with the party's own Health.
- **Best guess:** the count × 0.75. His ten logged fights took 0.75 of their count on average.
- **Range:** ± 0.29 of the count, the spread of those ten. About two fights in three should land inside.

| Fight | Party | Line-up | Score | The count | Best guess | Range | Took |
|---|---|---|---|---|---|---|---|
| 1 | Durgan, Tobin, Kaela, Sylwen | 3 Orc Warriors | 38 | 42 | 32 | 19 to 44 | 43 |
| 2 | The same | Ogre Chieftain, Orc Warrior | 44 | 38 | 29 | 17 to 40 | 16, 77, 46 |
| 3 | The same | Orc Warrior, 8 Goblin Sneaks | 42 | 57 | 43 | 26 to 59 | 35, 44 |
| 4 | Durnik, Thaugrim, Tirza, Ragde | 3 Orc Warriors | 38 | 40 | 30 | 18 to 42 | 31 |

**Fight 1 is played again** (Lucas, 2026-12-24): in the first try, on v0.0.982, NPCs charged with their Fists and Lingering ticked twice. All four are played on v0.0.984 or later. The cards these fights use stay as they are until all four are in.

**Played 2026-12-25 on v0.0.984, with Aveline where the forecast has Kaela:** 27.7% (Normal), 3 rounds, nobody Down (`logs/four-fights-1.json`). The same sum for this party (Health 188, count 40) is 30, range 18 to 42, worked out after the fight. Lucas played it again with Kaela, so this one doesn't count.

**Fight 1, played 2026-12-25 on v0.0.984 with Kaela:** 43.0% (Normal), 3 rounds, nobody Down, 2 Rally Points (31 healed). Inside its range, near the top. A drag over a pew's edge was charged too much in it (fixed in v0.0.989): the log has 2 AP too many for Tobin and 1 for Kaela in round 2, and both still acted with their full 4, so the AP was given back at the table. An orc's diagonal was refused and it went around for 5 squares, inside the Advance it had.

**Fight 2, played three times on 2026-12-26 on v0.1.2** (`logs/four-fights-2.json`). First: 15.6% (Easy), 3 rounds, nobody Down; the Orc Warrior died in round 1 and the enemies rolled 5 / 1 / 1 (Tier 1 / 2 / 3). Second: 77.1% (Deadly), 3 rounds, Tobin Down and brought back, 3 Rally Points; the enemies rolled 2 / 10 / 2. Lucas: "I ran two playtest 2 because I think the first one had too much luck". One is just under the range, the other far over.

Third, the same day: 45.8% (Hard), 3 rounds, nobody Down, 2 Rally Points; the enemies rolled 4 / 6 / 2. Tobin took 38 Vigor from one Crack the Ground. The three average 46: over the forecast (29) and its range (17 to 40), and two points over the guess (44).

**Fight 3, played 2026-12-26 on v0.1.7** (`logs/four-fights-3.json`): 35.2% (Normal), 2 rounds, nobody Down, no Rally Point. Inside its range, under the guess. Kaela ended at 73% taken. A bug gave one goblin its Encounter Reaction twice in one Action (4 of the 63 damage).

Lucas: "This fight is extremely on Kaela side since its lots of enemies and she has a strong AoE." Her first turn, third in the order, killed 3 goblins that never acted: Blood Bloom removed 8 ticks and dealt 8 to the orc. Her second Bloom removed 1 tick and hit Tobin for 7. In all, Bloom removed 9 of the 24 ticks for 4 AP; the party's Strikes removed 15 for 7. If a turn without an Area kills one goblin, hers was worth two more: the count with 6 goblins is 42, so a guess of 32, not 43. One fight; no change from it alone.

**Played again the same day, on v0.1.7:** 43.6% (Normal), 3 rounds, nobody Down, 2 Rally Points (28 healed). The guess was 43, the range 26 to 59. The two plays average 39. Kaela went third again, this time by a Swap.

Two things made the party weaker: Stoke's 2d8! was not added to her Blood Bloom (Foundry left it by hand; fixed in v0.1.11), and her round 3 turn was skipped by accident. One roll made it look worse: a Critical Jeer from a Goblin Shriek dealt her 32 Resolve (both of its dice exploded), 18% of the party's 179 Health. No number changes from it.

**Fight 4, played 2026-12-28 on v0.1.23** (`logs/four-fights-4.json`): 30.9% (Normal), 4 rounds, nobody Down, no Rally Point. The guess was 30, the range 18 to 42. The last orc fell on the first turn of round 4. Armor, Guard and Shield of Faith stopped 19 of the 77 damage; in fight 1 the first party stopped 12 of 89. One orc hit on Tirza has no damage in the log; at most it moves the result by a few points.

What each fight was to answer, written before they were played:

- **Fight 1 against fight 4:** the same enemies on the same map. The second party's last three fights took less than the lowest count. If fight 4 is again far under fight 1, the party is a likelier reason than its enemies.
- **Fight 2:** is an Elite worth two Standards? It should cost about as much as fight 1.
- **Fight 3:** the new Minion rule. Under the old one the score was 29. Kaela's Areas may bring it down; the count has none.

## The four fights together (2026-12-28)

| Fight | Score | Guess | Took, average |
|---|---|---|---|
| 1 | 38 | 32 | 43 |
| 2 | 44 | 29 | 46 (three plays) |
| 3 | 42 | 43 | 39 (two plays) |
| 4 | 38 | 30 | 31 |
| Average | 40.5 | 33.5 | 40 |

- **The book's score did better than the guess.** The two averages are within a point. Four of the seven plays landed inside the guess's range, where about two in three were due.
- **One fight says little:** fight 2 took 16, 77 and 46 with the same creatures and party. No number changes from a single play.
- **An Elite as two Standards holds so far:** fight 2 averaged 46, fight 1 took 43.
- **The new Minion rule holds so far:** 39 taken against a score of 42. Under the old rule the score was 29.
- **The second party is not proven stronger:** 31 against 43 is one play each, and the first party with Aveline took 28.
- **The guess's 0.75:** with these fights, each line-up counted once, the share of the count is 0.80. Too close to change.
- **All 17 logged fights:** enemies land 62% of their raw dice (58% before). The PCs' Tier 3 is 28% where 24% was due, in 320 rolls (30% in 212 before): the gap is shrinking.
- **Where these came from:** `cli.mjs facts` on the cards of v0.1.11, because the audit's new card texts (v0.1.18 to v0.1.23) stop the Ruler until someone reads them again.
