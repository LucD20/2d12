# Playtest 15: the Elite with fodder (the setup)

**Why (2026-11-30, after playtest 14):** playtest 14 (three Orc Warriors and two Grave Wisps, CV 400) cost 4.1 Rally Points a PC on ordinary dice. Claude's count (`bestiary-design.md`, "Playtest 14 against the decisions") explains it: a fight's enemy damage grows with **the enemies' damage a round × their Health**, and CV only prices the Health. The count says a line-up built on an Elite and Minions is cheap for its CV: about **2** against playtest 14's line-up's 2.5 (3 with its Reactions). **This fight tests that from the other end:** the same budget, no Standard, an Elite with fodder. If it lands near 2 and playtest 14's line-up near 3, the count holds and CV is the thing to fix. If both land high, the creatures' damage is. Lucas: "I will run more playtests, give me a next one." Nothing in the book, the cards or Foundry changes for it.

This file is the setup; the record and Claude's review go under it after the fight, as in `playtest-14.md`.

## 1. The line-up

| Creature | Rank | CV | Health | Count | CV in all |
|---|---|---:|---:|---:|---:|
| Ogre Chieftain | Elite | 200 | 99 | 1 | 200 |
| Grave Wisp | Grunt | 50 | 24 | 2 | 100 |
| Goblin Sneak | Minion | 30 | 2 ticks | 3 | 90 |
| | | | | **6 bodies** | **390** |

The party: the four level 1 pregens (Aveline, Durgan, Kaela, Sylwen), fresh, Momentum 0. **The goblins:** a squad of two (G1 and G2) and G3 alone (Minions act in squads of up to 2): five places in the turn order, as in playtest 14.

## 2. The map (`playtest-15/map.png`; the source `playtest-15/map.svg`)

![The goblin camp](playtest-15/map.png)

20 × 14 squares, Bright light everywhere. **A goblin camp behind a broken palisade.**

- **The palisade** (column I): solid, like a wall (no creature enters it; it blocks Line of Effect and gives Cover). **Two gaps:** **I4 to I5**, 2 squares wide (the only one the Large ogre fits through), and **I11**, 1 square (Medium creatures only).
- **Two tents** (L2 to M3, L12 to M13): solid, like the palisade.
- **The fire pit** (O7 to P8): Difficult Terrain (cold; it doesn't burn).
- **The brush** (B12 to D13): Difficult Terrain.
- **The start:** Aveline E6, Durgan E8, Kaela C5, Sylwen C9; the Ogre Chieftain Q6 to R7; goblins G1 N4, G2 N10, G3 O12; Grave Wisps W1 S2, W2 S12. The party may set up anywhere west of column I instead (Lucas's choice: note it in the record).
- **Initiative as usual.** Nobody is surprised.

**What the map asks** (why each piece is there):
- **The ogre has one way out, the wide gap,** 8 squares from where it starts (Speed 5): it reaches the party in round 2 unless the party goes in. Holding the gap or storming the camp is the party's first choice.
- **The goblins can use the narrow gap** to come round behind a PC for Knife in the Back (it needs a flank). The palisade cuts the Roar and Jeer lines.
- **Hurled Goblin needs a goblin within the ogre's Reach:** goblins that run ahead leave the ogre nothing to throw. That is the GM's choice each round.
- **The wisps drift through creatures but not through the palisade:** they come through the gaps like everyone else, or round the ends.

## 3. What to expect (Claude's count, not a decision)

- **Length: about 3 rounds.** The enemies' staying power is about **171** (the ogre 99, two wisps 48, three goblins about 24 of the party's damage) against playtest 14's 198. The count gives about 2.5 rounds once the sides meet, and round 1 is mostly closing in.
- **Cost: about 2 to 2.3 Rally Points a PC** (the Normal / Hard edge) if the party kills the goblins first: about 1.7 from the count, plus the Reactions (two Dying Flares, Goblin Shriek, Backhand). **About 2.6 or more if the party goes for the ogre first** and lets the goblins and wisps keep acting.
- **The goblins are the swing.** Each acts at about 7 a turn on 2 ticks, so one dead goblin removes a lot of damage per party hit. A party that leaves them alive pays for it.

## 4. What to watch (the Encounter Log keeps most of it)

1. The round and the PC turn on which the last enemy falls.
2. Rally Points spent a PC, and Downs.
3. **The order the party killed them in** (goblins first or the ogre first), the count's main variable.
4. Whether the party held the gap or went in, and whether that felt like a choice.
5. Hurled Goblin, Knife in the Back and Crack the Ground: how often each came out, and what they did.
6. The Foundry console: any "its turn ended without its regain" line (paste it in the report).

## 5. After this one (a suggestion)

**The book's own normal fight: four Orc Warriors** (CV 400, one Standard a PC), on an open field. It checks the count's other line (about 2.6 before Reactions) and decides whether the Standard or the CV moves.

---

# The record (played 2026-11-30)

Lucas ran it solo on v0.0.582. **His note on sending it: "I noticed I have been misusing Strafe, it can shoot three creatures and I haven't shot more than one ever. I just realized that now."** The Encounter Report is the record (section 9). Where the party set up is not in the report; the log shows the party crossing to the camp side. No console line was pasted.

## 6. The numbers

| | Playtest 14 | **Playtest 15** | Predicted (section 3) |
|---|---:|---:|---:|
| The last enemy fell | round 4, the 1st PC (about 3.25) | **round 4, the 4th turn (Aveline's Smite on the ogre; about 3.75)** | about 3 |
| PC turns / enemy turns | 13 / 13 | **15 / 13** (and 4 enemy Reactions: 2 Backhands, 2 Dying Flares) | |
| The party's damage | 17.7 a turn | **11.3 a turn** (170 in 15 turns) | about 17 |
| The enemies' staying power | 198 | **about 171** | 171 |
| Raw enemy damage | 198 | **182** (0 prevented); **the ogre 124 of it** | |
| Cost, Rally Points a PC | 4.1 (Deadly) | **3.8 (Deadly)** | 2 to 2.3 |
| The worst-hit PC | Durgan 160% | **Durgan 154%** (healed 26 + 26: 4 Rally Points); Sylwen 132% | |
| Downs | 1 | **1** (Durgan, round 4, Crushing Grip's Tier 3 for 31; Sylwen's Tend brought him back in round 5) | |

**Section 4's watch list:** (1) round 4, Aveline's turn. (2) 3.8 Rally Points a PC; 6 Rally Points spent (Durgan 4, Sylwen 2); 1 Down. (3) **The goblins first** (G3 round 1, G1 round 2, G2 round 3), then the wisps, the ogre last: the order the count assumes. (4) The party went through the palisade; the ogre was Immobilized by Binding Light in round 1 and Broke Free in round 2. (5) Crack the Ground once (Durgan and Sylwen, 47 between them); Knife in the Back once (Tier 1); Hurled Goblin never. (6) No console line.

## 7. Claude's reading (luck this time, both ways)

1. **This one was luck, on both sides, unlike playtest 14.**
   - **The party rolled low: 11.3 a PC turn against its usual 16 to 17.** Of its 28 attack rolls, 11 were Tier 1, 12 Tier 2, 5 Tier 3 and no Critical. Sylwen had 5 Tier 1s in 9 rolls.
   - **The ogre rolled high: 3 Tier 3s in 5 rolls,** and both Crack the Ground Saves it forced went its way on Sylwen (Tier 1, 28). It dealt **124 in 4 turns, about 31 a turn**; its default is about 17, about 85 for those 4 turns with Crack the Ground. The 4 Backhand points and its 5 Vigor on Aveline are on top.
2. **The count held once the real party damage is put in.** With the party removing 45 a round (11.3 × 4) instead of 68, the count gives **3.8 rounds** (the fight lasted about 3.75) and **about 2.3 Rally Points a PC** before Reactions, about 2.6 with them. The rest, up to 3.8, is the ogre's dice (about 40 over its default). With the usual 17 a PC turn, the same count gives about 2.5 rounds and about 2.
3. **What the two fights say together:** playtest 14's line-up lands about 3 on ordinary dice, and it played Deadly on ordinary dice. This one lands about 2 on ordinary dice, and it played Deadly only on bad dice for the party and good dice for the ogre. **The count's reading stands** (CV prices the Health, not the damage × the time it lives), but this fight can't confirm the "about 2" itself. **A rerun of this fight, or the four Orc Warriors (section 5), is the next check.**
4. **The Elite carries the danger:** when the fodder dies first, the fight becomes the ogre alone for one or two rounds, and its Tier 3s are big (Great Sweep 20 on each of two, Crushing Grip 7 + 1d12!). One PC takes most of it (Durgan 77 raw). The swing on one Elite is wider than on three Standards.

## 8. Strafe (Lucas's note) and what it does to the earlier fights

- **The card:** Strafe (Round, 2 AP) targets **up to three creatures**, a roll each (Tier 1 [Mod], Tier 2 1[W] + [Mod], Tier 3 the same and Pushed 1). Foundry's automation (Gold) asks for up to three targets.
- **In the playtests it was always one target.** Kaela used it 4 times here (round 4's had only the ogre left to shoot) and 3 times in playtest 14.
- **What it cost [Claude's estimate]:** each extra target is about 4 to 5 damage on average, so a Strafe with three targets adds about 8 to 10. Where other enemies were in range, **about 10 to 20 more damage a fight, about 1 more a PC turn (about 6%).** That would make the fights about a quarter round shorter and their cost about 5% lower. **It doesn't explain playtest 14 or 15** (both were 1.5 to 2 Rally Points over), but **the party's 16 to 17 a turn in playtests 12 to 15 is a little low,** and Strafe's single-target numbers sit in the class Actions' margin.
- **For the next fights:** Strafe at three targets where it can. If Lucas misread it from the card, the card or the targeting step may need to show "up to three" more clearly: his call.

## 9. The Encounter Report, as Lucas sent it

```
2d12 Encounter Report — vs Grave Wisp, Ogre Chieftain, Goblin Sneak (5 rounds)
Party Health Cost: 182/182 HP (100% taken vs 100% attempted · 0 prevented · 3.8 RP a PC · Deadly)

Incoming (Raw / Net [V]/[R] / Max HP / Heal (RP) / Current / Taken %):
Sylwen   54 (37/17) / 41 / 22 (2) / 9  / 132%
Kaela    11 (0/11)  / 41 / 0 (0)  / 30 / 27%
Aveline  40 (29/11) / 50 / 0 (0)  / 10 / 80%
Durgan   77 (70/7)  / 50 / 52 (4) / 24 / 154%
Party   182 (136/46) / 182 / 74 (6) / 73 / 100%
Grave Wisp 1 29 / 24; Ogre Chieftain 109 (60/49) / 99; Goblin Sneaks 2 ticks each; Grave Wisp 2 26 (18/8) / 24

Offense (Dealt [V]/[R], /Rd, T1/T2/T3/Crit, Rx Used/Off, AP Kept, States):
Sylwen 31 (31/0) 6.2 5/3/1/0 1/1 0 Bloodied R2, Strained R4
Kaela 30 (30/0) 6.0 4/4/0/0 — 0
Aveline 77 (35/42) 15.4 1/2/3/0 2/6 0
Durgan 32 (17/15) 6.4 1/3/1/0 — 4 Bloodied R4, Down R4
Grave Wisp 1 39 (0/39) 7.8 0/3/2/0 1/1 Bloodied R1, Down R4
Ogre Chieftain 124 (120/4) 24.8 2/0/3/0 2/4 Strained R4, Down R4
Goblin Sneak 1 0 1/0/0/0 Down R2; Goblin Sneak 2 9 (9/0) 1/0/1/0 Down R3; Goblin Sneak 3 0 Down R1
Grave Wisp 2 3 (0/3) 1/1 Bloodied R2, Down R2

Round 1
- Sylwen [AP 4/4]: Advance 3; Lean; Sylwen: Leaning (EoT); Basic Attack vs GS3 T1 [5,4+2 = 11/13]; GS3 becomes Bloodied ([V]); GS3 takes 1 tick (of 2 damage); Basic Attack vs GS3 T1 [1,1+2 Doomed = 3/13]; GS3 goes Down; GS3: Dead; GS3 takes 1 tick (of 2 damage).
- GW1 [AP 3/3]: Advance 6; Advance 6; Guttering Glance vs Kaela T3 [12,10,6+2 = 29/12]; Kaela takes 7 Resolve; Kaela: Half-Blinded (EoT).
- Kaela [AP 4/4]: Advance 4; Strafe vs GW1 T2 [6,7+2 Doomed = 15/12]; GW1 takes 7 Vigor; Darting Blade vs GW1 T1 [4,3+2 -1 B/B = 8/12]; Evade 2; GW1 becomes Bloodied ([V]); GW1 takes 2 Vigor.
- OC [AP 4/4]: Advance 1; Advance 4; Roar vs Kaela T3 [12,4,3+2 = 20/12]; Kaela takes 4 Resolve; Kaela: Staggered (EoT); Advance 4; Advance 5; OC: 1 Pressure Bane on the next Strike (EoT); Aveline Rx Rebuke vs OC.
- Aveline [AP 4/4]: OC takes 3 Resolve; Binding Light vs OC T2 [5,5+2 = 12/14]; OC takes 11 Vigor, 1 Resolve; OC: Immobilized; Advance 4.
- GS1 [AP 3/3]: Advance 5; Jeer vs Kaela T1 [3,2+2 -1 B/B = 6/12]; Advance 1; Advance 1; Advance 1; Advance 1.
- GS2 [AP 3/3]: Advance 1; Advance 4; Charge vs Kaela; Charge 4; Shiv vs Sylwen T3 [6,10+2 +1 B/B = 19/12]; Sylwen takes 9 Vigor.
- Durgan [AP 4/4]: Judge 1A vs OC; Advance 2; Basic Attack vs OC T1 [1,9+1 = 11/14]; OC takes 6 Vigor; Advance 4.
- GW2 [AP 3/3]: Advance 6; Advance 5; Advance 2; [Rx passed: Aveline Rebuke].

Round 2
- Sylwen [AP 4/4]: Darting Blade vs GS2 T1 [4,2+2 = 8/13]; GS2 becomes Bloodied ([V]); GS2 takes 1 tick (of 2 damage); Evade 2; Quick Shots vs GW2 T1 [3,1+2 = 6/12]; GW2 takes 7 Vigor.
- GW1 [AP 3/3]: Guttering Glance vs Durgan T2 [7,10+2 = 19/13]; Durgan takes 7 Resolve; Advance 5; [Rx passed: Aveline Rebuke]; Advance 1; [Rx passed: Aveline Rebuke]; Pass Through vs Aveline T2 [5,8+2 -1 B/B = 14/13]; Aveline takes 8 Resolve.
- Kaela [AP 4/4]: Darting Blade vs GS1 T2 [9,6+2 = 17/13]; GS1 goes Down; GS1: Dead; GS1 takes 2 ticks (of 13 damage); Evade 2; Advance 7; Strafe vs OC T2 [2,11+2 = 15/14]; OC takes 6 Vigor.
- OC [AP 4/4]: Break Free [5,9+3 = 17/13]; Advance 4; OC: 1 Pressure Bane on the next Strike (EoT); Aveline Rx Rebuke vs OC; OC takes 5 Resolve; Crack the Ground vs Durgan, Sylwen (Instinct Save); Durgan: Instinct Save 15 vs DC 13 T2; Sylwen: Instinct Save 8 vs DC 13 T1; Durgan takes 19 Vigor; Sylwen becomes Bloodied ([V]); Sylwen takes 28 Vigor.
- Aveline [AP 4/4]: Binding Light vs GW2 T2 [4,10+2 = 16/12]; GW2 becomes Bloodied ([V]+[R]); GW2 goes Down; GW2: Dead; GW2 takes 11 Vigor, 8 Resolve; GW2: Immobilized; GW2 Rx Dying Flare vs Aveline, GW1 (Instinct Save); Aveline: Instinct Save 8 vs DC 13 T1; GW1: Instinct Save 25 vs DC 13 T3; Aveline takes 3 Resolve; Aveline: Hindered (EoT); Advance 2.
- GS2 [AP 3/3]: OC Rx Backhand vs Aveline; Aveline takes 5 Vigor; Aveline Pushed 2; Advance 1; Knife in the Back vs Durgan T1 (flanked) [4,1+2 +1 B/B = 8/14].
- Durgan [AP 4/4]: Steel Yourself 2A; Durgan heals 26 (2 RP); Durgan: Feint (Ogre Chieftain) (EoT); Feint vs OC T2 [7,4+1 = 12/10]; OC: Vulnerable 1 (EoT); Demoralize vs OC T2 [4,11-1 = 14/12].

Round 3
- Sylwen [AP 4/4]: [Rx passed: OC Backhand]; Steel Yourself 2A; Sylwen heals 22 (2 RP); Basic Attack vs GS2 T1 [5,6+2 -1 B/B = 12/13]; GS2 goes Down; GS2 takes 1 tick (of 5 damage); GS2: Dead; Advance 3.
- GW1 [AP 3/3]: Slipping Touch vs Sylwen T2 [1,9+2 = 12/12]; Sylwen takes 1 Resolve; Advance 4; Sylwen Evade 1; Sylwen Rx Snap Shot vs GW1 T2 [7,2+2 +1 B/B = 12/12]; GW1 takes 4 Vigor; Advance 1; Slipping Touch vs Sylwen T3 [7,10+2 Doomed = 19/12]; Sylwen takes 10 Resolve.
- Kaela [AP 4/4]: Advance 6; Strafe vs GW1 T1 [2,7+2 = 11/12]; GW1 takes 2 Vigor; Basic Attack vs GW1 T2 [5,10+2 -1 B/B = 16/12]; GW1 takes 7 Vigor; Advance 4.
- OC [AP 4/4]: Advance 1; Great Sweep vs Durgan T1, Aveline T1 [7,2+2 = 11/14].
- Aveline [AP 4/4]: Advance 1; Demoralize vs OC T1 [4,2+1 = 7/12]; Trip 1A vs OC T3 [11,12,2+2 = 26/14]; OC takes 1 Vigor; OC: Prone.
- Durgan [AP 4/4]: OC Rx Backhand vs Aveline; Aveline takes 2 Vigor; Aveline takes 2 Vigor; Aveline Pushed 1 (hits a wall); Advance 1; Durgan: Feint (Ogre Chieftain) (EoT); Feint vs OC T2 [11,2+1 = 14/10]; Smite vs OC T3 [6,11+2 +2 B/B = 21/14]; OC takes 11 Vigor, 15 Resolve.

Round 4
- Sylwen [AP 4/4]: [Rx passed: OC Backhand]; Darting Blade vs GW1 T2 [2,9+2 = 13/12]; GW1 goes Down; GW1: Dead; GW1 takes 7 Vigor; GW1 Rx Dying Flare vs Sylwen (Instinct Save); Sylwen: Instinct Save 9 vs DC 13 T1; Sylwen becomes Strained ([R]); Sylwen takes 6 Resolve; Sylwen: Hindered (EoT); Evade 1; Basic Attack vs OC T3 [12,10,11+2 -1 B/B = 33/14]; OC takes 9 Vigor.
- Kaela [AP 4/4]: Advance 1; Strafe vs OC T1 [1,5+2 -1 B/B = 7/14]; OC takes 2 Vigor; Basic Attack vs OC T1 [7,2+2 -2 B/B = 9/14]; OC takes 2 Vigor; Advance 3.
- OC [AP 4/4]: Great Sweep vs Durgan T3 [11,9+2 = 22/14]; Advance 1; [Rx passed: Aveline Rebuke]; Durgan takes 20 Vigor; Aveline takes 20 Vigor; Crushing Grip vs Durgan T3 [12,5,3+2 = 21/14]; Durgan becomes Bloodied ([V]); Durgan goes Down; Durgan: Dying; Durgan takes 31 Vigor; Durgan: Grabbed (Ogre Chieftain); Durgan: Immobilized; Durgan: Vulnerable 1.
- Aveline [AP 4/4]: Advance 1; Aveline: Feint (Ogre Chieftain) (EoT); Feint vs OC T3 [11,9+0 = 20/10]; Smite vs OC T3 [7,12,5+2 +3 B/B = 28/14]; OC becomes Strained ([V]+[R]); OC goes Down; OC: Dead; OC takes 12 Vigor, 25 Resolve.
- Durgan [AP 0/3, kept 4]: (nothing).

Round 5
- Sylwen: Advance 8; Tend vs Durgan T2 [1,11+2 = 14/13]; Durgan heals 26 (2 RP); Durgan is back up.

Watchlist: flanking Boons PCs 0, enemies 1 (R2 GS2 Knife in the Back vs Durgan).
```
(Some repeated state lines are trimmed; nothing else is changed.)
