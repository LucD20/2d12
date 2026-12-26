# Playtest 18 (2026-11-30): the Elite with fodder again, a Rally Point of a third

Lucas ran playtest 15's line-up again (the Ogre Chieftain, two Grave Wisps, three Goblin Sneaks, CV 390; by the screenshot, the goblin camp), on v0.0.583 or v0.0.584 (the report doesn't say): **the first fight with a Rally Point of a third.** His notes: "Should Durgan and Aveline flank here?" (then: "Sorry, I meant Sylwen") (`playtest-18/1-flank.png`) and "Aveline for some reason didn't regain APs on round 2." (then: "I mean the round 2 non AP regain": it was Sylwen) Strafe at three targets.

## 1. The numbers

| | Playtest 15 (same line-up) | **Playtest 18** | The count (ordinary dice) |
|---|---:|---:|---:|
| The last enemy fell | about 3.75 | **round 4, the ogre's turn and then Durgan's (about 3.25)** | about 2.5 at 17 a turn |
| PC turns | 15 | **13** | |
| The party's damage | 11.3 a turn | **13.0** (169; the goblins' 3 hits overkill) | 17 |
| Raw enemy damage | 182 | **81**; **15 prevented** (Shield of Faith twice); 66 landed | about 100 with Reactions |
| Cost (Rally Points a PC) | 3.8 (a quarter) | **1.1 in the new unit** (66 ÷ 62; **1.4** in the old) | about 1.6 in the new unit (2.1 in the old) |
| Downs | 1 | **0** | |

## 2. Claude's reading

1. **Luck the other way this time.** The ogre rolled 6 Tier 1s in 10 (playtest 15: 3 Tier 3s in 5), and Shield of Faith took 15 of its 58. The party was a little low (13 a turn). **Playtests 15 and 18 together** come to about 2.6 Rally Points a PC in the old unit, **about 2.0 in the new**, close to the count. One line-up, two fights, the dice on each side.
2. **All three goblins died in round 1, again before acting much:** Sylwen's Basic Attack, Kaela's Basic Attack, and a three-target Strafe that also hit the ogre and a wisp. The goblins dealt 1 damage in all. Second fight in a row (`playtest-17.md`): **Minions don't earn their 30 CV against a party with Strafe.** For the Minion rule and the budget, not now.
3. **For the bands (open, "let future playtests dictate it"):** this fight read 1.1, Easy under the old edges, and played like one: the ogre alone from round 1, two wisps down in round 2. A data point, not a decision.

## 3. Lucas's two notes

**"Should Durgan and Aveline flank here?"**, then **"Sorry, I meant Sylwen"** (the screenshot: Durgan diagonally up-left of the Bloodied Grave Wisp, Sylwen right below it, the Ogre Chieftain two squares down-left). **By Chapter 3: no, for two reasons, either one enough.**
- **Sylwen threatens no one.** A creature threatens with "the normal range of a Melee weapon, for as long as it qualifies to use that weapon's Basic Attack". Sylwen holds her Recurve Bow, a ranged weapon; her Dagger is stowed (Darting Blade's Setup draws it, and she didn't use Darting Blade in this fight). Her Fists are Non-threatening. **With the Dagger drawn she would threaten**, and her square is across from Durgan's (the three squares across from a diagonal include it; the 45° edge counts).
- **The ogre threatens both of them.** "If an ally of that enemy threatens the flanker, it gains no Boon." The Ogre Chieftain is Large with Reach 2, 2 squares from each. So even with Sylwen's Dagger drawn, neither would gain the Boon.
- The log agrees: Durgan's Basic Attack on the wisp in round 2 had no Boon.

**"Aveline didn't regain AP in round 2"**, corrected: **"I mean the round 2 non AP regain" was Sylwen.** Sylwen was 4th in round 1 (after Durgan and the first goblin), **not the last creature of the round**, so it isn't the round-wrap case. The log's round 2 line reads "Sylwen [AP 4/4]", so something gave her the AP back by her own turn, most likely the older safety net at a turn's start (its console line: "the AP of the end of its last turn were regained late (at its turn's start)"). **Claude can't find the cause from the log alone.** Open: `foundry/foundry-backlog.md`, "PLAYTEST 18", with what to paste next time.

## 4. Foundry: what else the log shows

- **Round 1's first two enemy turns show wrong AP:** "OC [AP 2/4, kept 2]" then three Advances; "GS1 [AP 0/3, kept 3]" then six Actions. Every creature starts an encounter with 4 AP (a Minion 3). Either the log read their AP before the encounter's AP were given, or they really had too few and the turns ran anyway. Open, with the note above.

## 5. The Encounter Report, as Lucas sent it

```
2d12 Encounter Report — vs Ogre Chieftain, Goblin Sneak, Grave Wisp (4 rounds)
Party Health Cost: 66/182 HP (36% taken vs 45% attempted · 15 prevented · 1.1 RP a PC · Easy)

Incoming (Raw / Reduced / Net [V]/[R] / Max HP / Current / Taken % / Attempted %):
Durgan 10 / 0 / 10 (9/1) / 50 / 40 / 20% / 20%
Sylwen 5 / 0 / 5 (0/5) / 41 / 36 / 12% / 12%
Kaela 34 / 10 / 24 (11/13) / 41 / 17 / 59% / 83%
Aveline 32 / 5 / 27 (26/1) / 50 / 23 / 54% / 64%
Party 81 / 15 / 66 (46/20) / 182 / 116 / 36% / 45%
Ogre Chieftain 103 (60/43) / 99; Grave Wisp 1 36 / 24; Grave Wisp 2 24 / 24; Goblin Sneaks 2 ticks each

Offense (Dealt [V]/[R], /Rd, T1/T2/T3/Crit, Rx Used/Off, AP Kept, States):
Durgan 45 (27/18) 11.3 2/1/2/0 2/2 0
Sylwen 45 (45/0) 11.3 0/4/2/0 — 0
Kaela 30 (30/0) 7.5 2/4/2/0 1/2 0
Aveline 49 (24/25) 12.3 1/4/1/0 0/1 0
Ogre Chieftain 43 (43/0) 10.8 6/2/2/0 1/3 2 Strained R3, Down R4
Goblin Sneak 1 1 (0/1) 0/0/1/0 3 Down R1; Grave Wisp 1 4 (0/4) 0/1/0/0 0/1 Down R2; Grave Wisp 2 15 (0/15) 0/2/0/0 1/1 Down R2; Goblin Sneaks 2 and 3 0, Down R1

Round 1
- OC [AP 2/4, kept 2]: Aveline Judge 0A vs GS2; Advance 1; Advance 4; Advance 3.
- Durgan [AP 4/4]: Advance 4; Advance 2; Judge 1A vs OC; Basic Attack vs OC T1 [5,4+1 = 10/14]; OC takes 3 Vigor.
- GS1 [AP 0/3, kept 3]: OC Rx Backhand vs Durgan; Durgan takes 3 Vigor; Durgan Pushed 1; Advance 6; Jeer vs Sylwen T3 [9,11+2 = 22/12]; Sylwen takes 1 Resolve; Sylwen: Taunted (Goblin Sneak); Advance 2; Advance 1; Advance 1.
- Sylwen [AP 4/4]: Advance 7; Advance 1; Basic Attack vs GS1 T2 [5,11+2 +1 B/B = 19/13]; GS1 goes Down; GS1: Dead; GS1 takes 2 ticks (of 14 damage); Advance 2; Advance 2.
- GW1 [AP 3/3]: Advance 6; Advance 5; Guttering Glance vs Sylwen T2 [9,3+2 = 14/12]; Sylwen takes 4 Resolve.
- Kaela [AP 4/4]: Advance 4; Advance 2; Basic Attack vs GS2 T2 [5,9+2 Doomed = 17/13]; GS2 goes Down; GS2: Dead; GS2 takes 2 ticks (of 4 damage); Advance 4; Strafe vs GS3 T2, OC T2, GW2 T2 [6,9+2 = 17/13]; GS3 goes Down; GS3: Dead; GS3 takes 2 ticks (of 5 damage); OC takes 5 Vigor; GW2 takes 5 Vigor.
- GW2 [AP 3/3]: Advance 6; Slipping Touch vs Kaela T2 (flanked) [5,6+2 +1 B/B = 14/12]; Kaela takes 5 Resolve; Slipping Touch vs Kaela T2 (flanked) [4,8+2 Doomed = 15/12]; Kaela takes 8 Resolve.
- Aveline [AP 4/4]: Kaela Rx Slip Away; Judge 0A vs GW2; Advance 5; Advance 5; Aveline: Feint (Grave Wisp) (EoT); Feint vs GW2 T3 [12,2,9+0 = 22/13]; Basic Attack vs GW2 T2 [3,7+1 +2 B/B = 13/12]; GW2 becomes Bloodied ([V]); GW2 takes 13 Vigor.

Round 2
- OC [AP 4/4]: Advance 1; [Rx passed: Aveline Rebuke]; Great Sweep vs Kaela T3 (flanked), Aveline T3 [9,11+2 +1 B/B = 23/12]; OC: Taunted (Durgan); Durgan Rx Shield of Faith vs Kaela; Kaela takes 11 Vigor (raw 21, −10); Aveline takes 21 Vigor.
- Durgan [AP 4/4]: [Rx passed: Kaela Slip Away]; Advance 4; Basic Attack vs GW2 T2 [7,6+1 = 14/12]; GW2 goes Down; GW2: Dead; GW2 takes 6 Vigor; GW2 Rx Dying Flare vs Aveline, Kaela, Durgan (Instinct Save); Aveline: Instinct Save 16 vs DC 13 T2; Kaela: Instinct Save 30 vs DC 13 T3; Durgan: Instinct Save 11 vs DC 13 T1; Aveline takes 1 Resolve; Durgan takes 1 Resolve; Durgan: Hindered (EoT); Aveline Judge 0A vs OC; Demoralize vs OC T1 [4,6-1 = 9/12].
- Sylwen [AP 4/4]: Quick Shots vs GW1 T3 [9,12,4+2 = 26/12]; GW1 becomes Bloodied ([V]); GW1 takes 18 Vigor; Basic Attack vs GW1 T2 [2,10+2 = 14/12]; GW1 takes 4 Vigor; Basic Attack vs GW1 T3 [11,8+2 Doomed = 21/12]; GW1 goes Down; GW1: Dead; GW1 takes 14 Vigor; [Rx passed: GW1 Dying Flare].
- Kaela [AP 4/4]: Darting Blade vs OC T1 [3,2+2 = 7/14]; OC takes 2 Vigor; Evade 2; Advance 3; Strafe vs OC T3 [10,9+2 +1 B/B = 22/14]; OC takes 4 Vigor.
- Aveline [AP 4/4]: Advance 3; Aveline: Feint (Ogre Chieftain) (EoT); Feint vs OC T2 [5,11+0 = 16/10]; Smite vs OC T1 [3,4+2 +1 B/B = 10/14]; OC takes 8 Resolve.

Round 3
- OC [AP 4/4]: [Rx passed: OC Backhand]; Great Sweep vs Durgan T1, Aveline T1 [4,1+2 = 7/14]; Crushing Grip vs Aveline T2 [3,11+2 = 16/14]; OC: Taunted (Durgan); Durgan Rx Shield of Faith vs Aveline; Aveline takes 5 Vigor (raw 10, −5); Crushing Grip vs Aveline T1 [2,3+2 Doomed = 6/14].
- Durgan [AP 4/4]: Advance 1; Smite vs OC T3 [9,12,2+2 +1 B/B = 25/14]; OC takes 10 Vigor, 18 Resolve.
- Sylwen [AP 4/4]: [Rx passed: OC Backhand]; Advance 1; Advance 1; Advance 2; OC: Vulnerable 1 (EoT); Demoralize vs OC T2 [1,10+1 = 12/12]; Quick Shots vs OC T2 [9,8+2 +1 B/B = 20/14]; OC takes 7 Vigor.
- Kaela [AP 4/4]: Advance 2; Strafe vs OC T1 [3,2+2 Doomed = 8/14]; OC takes 2 Vigor; Darting Blade vs OC T3 (flanked) [12,3,11+2 +1 B/B = 28/14]; OC takes 8 Vigor; OC: Staggered (EoT); Evade 2.
- Aveline [AP 4/4]: Aveline: Feint (Ogre Chieftain) (EoT); Feint vs OC T2 [4,10+0 +1 B/B = 15/10]; Smite vs OC T2 [8,2+2 +3 B/B = 15/14]; OC becomes Strained ([V]+[R]); OC takes 11 Vigor, 17 Resolve.

Round 4
- OC [AP 4/4]: Great Sweep vs Aveline T1, Durgan T1 [1,6+2 = 9/14]; Crushing Grip vs Durgan T1 [1,10+2 = 13/14]; Crushing Grip vs Durgan T2 [5,7+2 Doomed = 14/14]; Durgan takes 6 Vigor.
- Durgan: Trip 2A vs OC T3 [8,12,7+2 = 28/12]; OC goes Down; OC: Dead; OC takes 8 Vigor; OC: Prone.

Watchlist: flanking Boons PCs 1, enemies 3 (R1 GW2 ×2 vs Kaela; R2 OC Great Sweep vs Kaela; R3 Kaela Darting Blade vs OC).
```
(Some repeated state lines are trimmed; nothing else is changed.)
