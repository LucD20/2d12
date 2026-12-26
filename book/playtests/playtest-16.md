# Playtest 16 (2026-11-30): four Orc Warriors, the book's own normal fight

**Why:** playtests 14 and 15 both played Deadly, and Claude's count (`bestiary-design.md`, "Playtest 14 against the decisions") says why the line-up matters: a fight's enemy damage grows with the enemies' damage a round × their Health, and CV only prices the Health. This fight is **the book's own normal fight, one Standard a PC** (CV 400), where the count says **about 2.6 Rally Points a PC before Reactions** on ordinary dice. **Strafe was played at three targets for the first time** (Lucas found it had been played at one in every earlier fight; `playtest-15.md` section 8).

**The setup (Lucas):** "Complete open field, starting 5ish of each group, paladins in front, archers 2 sq back, enemies in the exact same formation." The four level 1 pregens, fresh, Momentum 0, on v0.0.582. Nothing in the book, the cards or Foundry was changed for it.

## 1. The numbers

| | Playtest 14 | Playtest 15 | **Playtest 16** | The count (ordinary dice) |
|---|---:|---:|---:|---:|
| Line-up (CV) | 3 Standards, 2 Grunts (400) | Elite, 2 Grunts, 3 Minions (390) | **4 Standards (400)** | |
| The last enemy fell | about 3.25 | about 3.75 | **round 3, the last PC (about 3.0)** | 2.9 |
| PC turns / enemy turns | 13 / 13 | 15 / 13 | **12 / 9** | |
| The party's damage | 17.7 a turn | 11.3 | **17.8** (214; 14 of it overkill) | 17 |
| Raw enemy damage | 198 | 182 | **126** (0 prevented), **14 an orc turn** (default about 17) | about 125 |
| Cost, Rally Points a PC | 4.1 | 3.8 | **2.6 (Hard)** | 2.6 before Reactions |
| The worst-hit PC | Durgan 160% | Durgan 154% | **Sylwen 98%** (2 Rally Points); Durgan 78% | |
| Downs | 1 | 1 | **0** | |
| Reactions used / offered | 6 | 6 | **0 / 5** (Rebuke 0/4, Slip Away 0/1; Blood for Blood never offered) | |

## 2. Claude's reading

1. **On ordinary dice, the book's normal fight is Hard: 2.6 Rally Points a PC, the count's number exactly.** The orcs rolled a little low (14 a turn against about 17; Tiers 5 / 8 / 4, no Critical), the party a little high (17.8 a PC turn, Aveline 3 Tier 3s in 5), and no Reaction fired. Those roughly cancel. Blood for Blood never came up: its 2 squares never reached Kaela, who Bloodied two orcs from range.
2. **The count now holds three fights out of three** once the real party damage is put in (14: about 3 with its Reactions, played 4.1 with the flanks; 15: about 2.6, played 3.8 on the ogre's dice; 16: 2.6, played 2.6). **It is a good enough anchor to price the next decision with.**
3. **Strafe at three targets: Kaela 72 damage, 24 a round, her best fight** (playtests 14 and 15: 50 and 30). Her two three-target Strafes dealt 12 and 27 where one target would have dealt 4 and 9: **about +26 in the fight**, more than Claude's estimate of 10 to 20 (round 2's was three Tier 3s). The party's damage with Strafe played right is about 18 a PC turn, not 16 to 17.
4. **The length is at the aim's floor (3.0 rounds), so the cost can't come down by making the fight shorter.** Fewer enemies or less enemy Health cut the cost and the length together: three Standards would cost about 1.6 but end in about 2.2 rounds. **The lever that keeps the length is the enemies' damage a turn:** the cost goes with it, so **×0.75 brings the normal fight to about 1.95** (the top of Normal) and **×0.6 to about 1.55** (the aim of 1½). The other levers (CV, the Reactions in the price, calling this fight Hard) are in `bestiary-design.md`.
5. **What changes with it [not decided]:** the "nailed it" of playtest 13 (1.7) was a low-rolled fight of a cheaper line-up; on ordinary dice that fight was about 2.0. **Lucas's decision:** which lever, and how far.

## 3. Foundry

Nothing new in the log. Strafe's three targets rolled once and applied to each, as its Gold automation says.

## 4. The Encounter Report, as Lucas sent it

```
2d12 Encounter Report — vs Orc Warrior (3 rounds)
Party Health Cost: 126/182 HP (69% taken vs 69% attempted · 0 prevented · 2.6 RP a PC · Hard)

Incoming (Raw / Net [V]/[R] / Max HP / Heal (RP) / Current / Taken %):
Aveline 29 (19/10) / 50 / 0 (0) / 21 / 58%
Durgan  39 (35/4)  / 50 / 0 (0) / 11 / 78%
Sylwen  40 (40/0)  / 41 / 22 (2) / 23 / 98%
Kaela   18 (0/18)  / 41 / 0 (0) / 23 / 44%
Party  126 (94/32) / 182 / 22 (2) / 78 / 69%
Orc Warriors 1 to 4 taken: 51, 51, 52, 60 (Health 50)

Offense (Dealt [V]/[R], /Rd, T1/T2/T3/Crit, Rx Used/Off, AP Kept, States):
Aveline 74 (50/24) 24.7 0/2/3/0 0/4 0
Durgan 38 (38/0) 12.7 3/2/2/0 — 0 Bloodied R3
Sylwen 30 (30/0) 10.0 4/1/0/0 — 0 Bloodied R2
Kaela 72 (72/0) 24.0 2/7/3/0 0/1 0 Strained R2
Orc Warrior 1 36 (28/8) 12.0 3/1/1/0 Bloodied R2, Down R3
Orc Warrior 2 7 (7/0) 2.3 0/2/0/0 Bloodied R2, Down R2
Orc Warrior 3 43 (19/24) 14.3 2/2/1/0 AP kept 1; Bloodied R3, Down R3
Orc Warrior 4 40 (40/0) 13.3 0/3/2/0 Bloodied R2, Down R3

Round 1
- Aveline [AP 4/4]: Judge 0A vs OW2; Durgan Judge 0A vs OW3; Charge vs OW2; Charge 5; Basic Attack vs OW2 T2 [3,11+1 +1 B/B = 16/13]; OW2 takes 9 Vigor; Binding Light vs OW2 T3 [10,12,1+2 = 24/13]; OW2 takes 17 Vigor, 6 Resolve; OW2: Immobilized.
- OW1 [AP 4/4]: Advance 5; Barbed Javelin vs Durgan T2 [7,6+2 = 15/14]; Durgan takes 13 Vigor; Advance 5; Advance 2; Advance 1.
- Durgan [AP 4/4]: [Rx passed: Kaela Slip Away]; Advance 3; Basic Attack vs OW1 T2 [7,11+1 = 19/13]; OW1 takes 5 Vigor; OW1: Hindered (EoT); Trip 2A vs OW1 T1 [7,1+2 = 10/13].
- OW2 [AP 4/4]: Trip 2A vs Aveline T2 [2,12,4+2 = 19/13]; Aveline takes 4 Vigor; Aveline: Prone; Hamstringing Axe vs Aveline T2 [10,2+2 +1 B/B = 15/14]; Aveline takes 3 Vigor; Break Free [12,3,6+2 = 22/13].
- Sylwen [AP 4/4]: Advance 4; Quick Shots vs OW4 T1 [2,3+2 = 7/13]; OW4 takes 6 Vigor; Basic Attack vs OW4 T1 [1,10+2 -1 B/B = 12/13]; OW4 takes 5 Vigor.
- OW3 [AP 3/4, kept 1]: Advance 4; [Rx passed: Aveline Rebuke]; Hamstringing Axe vs Aveline T2 (flanked) [9,4+2 +2 B/B = 17/14]; Aveline takes 3 Vigor; Hamstringing Axe vs Aveline T1 (flanked) [1,4+2 Doomed = 9/14].
- Kaela [AP 4/4]: [Rx passed: Aveline Rebuke]; Darting Blade vs OW1 T1 (flanked) [8,1+2 = 11/13]; Evade 2; OW1 takes 2 Vigor; Advance 4; Strafe vs OW1 T2, OW3 T2, OW2 T2 [11,4+2 = 17/13]; OW1 takes 4 Vigor; OW3 takes 4 Vigor; OW2 takes 4 Vigor.
- OW4 [AP 4/4]: Advance 5; [Rx passed: Aveline Rebuke]; Charge vs Sylwen; Charge 4; Hamstringing Axe vs Sylwen T2 [8,6+2 +1 B/B = 17/12]; Sylwen takes 6 Vigor; Hamstringing Axe vs Sylwen T2 [1,9+2 = 12/12]; Sylwen takes 5 Vigor.

Round 2
- Aveline [AP 4/4]: Stand; Binding Light vs OW2 T2 [4,4+2 = 10/13]; OW2 becomes Bloodied ([V]+[R]); OW2 goes Down; OW2: Dead; OW2 takes 11 Vigor, 4 Resolve; OW2: Immobilized; Advance 2.
- OW1 [AP 4/4]: Barbed Javelin vs Durgan T3 [10,10+2 Doomed = 22/14]; Durgan takes 10 Vigor; Durgan: Lingering [V] 1d10 Pi (Bo/In); Advance 1; Advance 1; War Howl vs Durgan, Kaela (Mind Save); Durgan: Mind Save 21 vs DC 13 T3; Kaela: Mind Save 13 vs DC 13 T2; Kaela takes 8 Resolve.
- Durgan [AP 4/4]: Basic Attack vs OW1 T3 [3,12,5+1 = 20/13]; OW1 takes 15 Vigor; Aveline Judge 0A vs OW4; Basic Attack vs OW1 T1 [5,2+1 Doomed = 8/13]; OW1 takes 2 Vigor; OW1: Hindered (EoT); Trip 2A vs OW1 T1 [1,5+2 = 8/12].
- Sylwen [AP 4/4]: Durgan takes 5 Vigor; Darting Blade vs OW4 T1 [9,1+2 = 12/13]; OW4 takes 2 Vigor; Evade 2; Quick Shots vs OW4 T2 [7,4+2 +1 B/B = 14/13]; OW4 takes 11 Vigor.
- OW3 [AP 4/4]: Hamstringing Axe vs Aveline T3 [12,9,5+2 = 27/14]; Aveline takes 9 Vigor; Aveline: Hindered (EoT); Advance 2; [Rx passed: Aveline Rebuke]; War Howl vs Aveline, Kaela (Mind Save); Aveline: Mind Save 14 vs DC 13 T2; Kaela: Mind Save 19 vs DC 13 T2; Aveline takes 10 Resolve; Kaela becomes Strained ([R]); Kaela takes 10 Resolve.
- Kaela [AP 4/4]: Advance 3; Strafe vs OW3 T3, OW1 T3, OW4 T3 [2,12,5+2 = 20/13]; OW3 takes 9 Vigor; OW3 Pushed 1; OW1 becomes Bloodied ([V]); OW1 takes 9 Vigor; OW1 Pushed 2; OW4 becomes Bloodied ([V]); OW4 takes 9 Vigor; OW4 Pushed 2; Basic Attack vs OW1 T2 [5,11+2 -1 B/B = 17/13]; OW1 takes 6 Vigor; Basic Attack vs OW1 T1 [6,1+2 Doomed = 8/13]; OW1 takes 3 Vigor.
- OW4 [AP 4/4]: Charge vs Sylwen; Charge 5; Hamstringing Axe vs Sylwen T3 [6,10+2 +1 B/B = 19/12]; Sylwen takes 11 Vigor; Sylwen: Hindered (EoT); Hamstringing Axe vs Sylwen T3 [6,12,11+2 = 30/12]; Sylwen becomes Bloodied ([V]); Sylwen takes 15 Vigor; Hamstringing Axe vs Sylwen T2 [6,7+2 Doomed = 15/12]; Sylwen takes 3 Vigor.

Round 3
- Aveline [AP 4/4]: Advance 4; Aveline: Feint (Orc Warrior) (EoT); Feint vs OW4 T3 [12,7,6+0 = 24/10]; Smite vs OW4 T3 [6,11+2 +2 B/B = 21/13]; OW4 goes Down; OW4: Dead; OW4 takes 13 Vigor, 14 Resolve.
- OW1 [AP 4/4]: Barbed Javelin vs Durgan T1 [2,6+2 = 10/14]; Advance 2; Hamstringing Axe vs Durgan T1 [7,3+2 Doomed = 12/14]; Hamstringing Axe vs Durgan T1 [3,7+2 Doomed = 12/14].
- Durgan [AP 4/4]: Basic Attack vs OW1 T2 [8,5+1 = 14/13]; OW1 goes Down; OW1: Dead; OW1 takes 5 Vigor; Advance 1; Charge vs OW3; Charge 3; Basic Attack vs OW3 T3 [5,12,10+1 +1 B/B = 28/13]; OW3 takes 11 Vigor.
- Sylwen [AP 4/4]: Steel Yourself 2A; Sylwen heals 22 (2 RP); Quick Shots vs OW3 T1 [2,3+2 -1 B/B = 6/13]; OW3 takes 6 Vigor.
- OW3 [AP 4/4]: Hamstringing Axe vs Durgan T1 [2,4+2 = 8/14]; War Howl vs Durgan (Mind Save); Durgan: Mind Save 18 vs DC 13 T2; Durgan takes 4 Resolve; Hamstringing Axe vs Durgan T2 [5,8+2 Doomed = 15/14]; Durgan becomes Bloodied ([V]); Durgan takes 7 Vigor.
- Kaela: Basic Attack vs OW3 T2 [8,7+2 -1 B/B = 16/13]; OW3 becomes Bloodied ([V]); OW3 takes 5 Vigor; Basic Attack vs OW3 T2 [9,5+2 Doomed = 15/13]; OW3 takes 6 Vigor; Strafe vs OW3 T2 [3,10+2 -1 B/B = 14/13]; OW3 goes Down; OW3: Dead; OW3 takes 11 Vigor.

Watchlist: flanking Boons PCs 1, enemies 2 (R1 OW3 ×2 vs Aveline; R1 Kaela vs OW1).
```
(Some repeated state lines are trimmed; nothing else is changed.)
