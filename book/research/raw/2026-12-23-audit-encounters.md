# Audit: the Encounter Score, creature values and the validation data (raw, 2026-12-23)

**Asked for:** one of four audits of the research notes for the Ruler and SIM rebuild. My area: the Encounter Score, the ranks' values, the validation fights. The job was to refute. Nothing else in the repository was changed.

**Marks.** [read] a file opened, with file:line. [computed] run here with my own scripts (section 9). CONFIRMED = I reproduced it. REFUTED = it is wrong, with what is right. UNSETTLED = what would settle it.

**The four notes:** "past" = `2026-12-23-ruler-past-work.md`, "math" = `2026-12-23-2d12-math.md`, "balance" = `2026-12-23-balance-math-other-games.md`, "sim" = `2026-12-23-simulation-method.md`.

**Chapter 14's numbers are placeholders** (`.claude/rules/bestiary.md`). They are tested here because the score and the ruler use them. A creature is named only as the case that reproduces a number.

---

## 0. What changes the build, most damaging first

1. **The score's level was never tested by a model.** `cmp.py` and `fit.py` fit a free scale before they compare, so "the square holds" was a statement about shape. The level rests on eight playtests (section 6, N1).
2. **With the book's own printed numbers the normal fight costs about 52% of the party's Health in a turn-by-turn fight, not 38.** Standard 17 a turn and 50 Health, PC 16.65 a turn and 45.5 Health. The score reads right only if enemies deal about 13 a turn, or PCs about 23½ [computed].
3. **Line-ups of one score differ by a factor of 1.6.** Elite, 2 Grunts, 3 Minions (score 62): 51 in my model. 3 Standards and 2 Grunts (61): 82. 4 Standards (63): 88. The five 3-tick playtests of the first took 46; the four of the second took 74.
4. **The kill order moves that Elite line-up from 51 to 95** (fodder first, Elite first 74, biggest first 95). The score's 62 is the random-order value. A ruler that prints one number has picked an order.
5. **The Minion overflow (0.15) was fitted on a model with three faults that all make Minions cheap:** enemy damage ×0.78, no squads, and kills in the order the Minions act. With the book's rules eight Minions cost about 23, not 12 (N3).
6. **The zipper has two readings that differ by 4 to 10 points a fight** (N4): a dead creature's place is lost, or its side sends the next one.
7. **"Taken" in the Log includes self damage, ally damage and the GM's manual corrections; "attempted" does not** (`enclog.mjs:303-327`). The band is set by "taken".
8. **The data cannot give the Elite a weight.** The one Elite ever played dealt 59% of its rank's nominal damage in the four 3-tick fights that report it. Dice, its kit or the rank: the fights cannot tell.

---

## 1. Verdicts

Evidence names a section here, a file:line, or a script in section 9.

| # | Claim (note) | Verdict | Evidence |
|---|---|---|---|
| 1 | The score is the one-at-a-time kill count; it drops d×H ÷ (p×h) (past 0.1, math 7.1, balance 3.2) | CONFIRMED | `bestiary-design.md:843`; algebra in 2.1 |
| 2 | The dropped constant is 1.05 to 1.10 with d 17, H 50, p 17 to 17.8, h 45.5 (past 0.1) | CONFIRMED, incomplete | 850 ÷ (17 × 45.5) = 1.099; 850 ÷ (17.8 × 45.5) = 1.049. The turn-by-turn fight multiplies by a further 1.15 to 1.31 (2.2) |
| 3 | "A PC is assumed to deal about 18 a turn" (math 7.1) | CONFIRMED for the count; REFUTED as the level | 18.1 at h 47, 18.7 at 45.5. In a turn-by-turn fight three Standards cost 37.5 only at p about 23½ (`run`: 38.1 at 23, 37.0 at 24) |
| 4 | The book's 12 line-ups and its examples follow from the formula (past 1.5, math 7.1) | CONFIRMED | `node` on `roundrules.mjs encounterScore`: 38, 63, 44, 75, 12, 20, 32, 40; the rest by hand |
| 5 | mc.py's enemy swing averages 0.78 of its nominal; a Standard there deals 13.3 (balance E2, sim 11.1) | CONFIRMED | 0.43 × 0.80 + 0.22 × 1.98 = 0.7796; 400,000 draws of `swing(8.5)`: 6.63 |
| 6 | mc.py's PC turn is 18.2, not "about 17.8" (balance E3, sim 11.2) | CONFIRMED | 3 × 6.075 = 18.225; 400,000 draws: 18.23 |
| 7 | That slip is "very likely" the ×0.82 scale (balance E2) | UNSETTLED | mc.py's own k is 13.25 × 50 ÷ (18.2 × 45.5) = 0.80, close to 0.82. `grid.json` is not in the folder; rerun `grid.py`, then `cmp.py`, and read the fitted scale |
| 8 | In mc.py Standards-only line-ups sit at 0.9 of the score (past 0.3) | CONFIRMED | mc.py, 3,000 fights: 34.0 against 37.5; 56.4 against 62.5. My model with mc.py's two numbers: 35.9 and 57.7 |
| 9 | With the count's constant at 1, the turn-by-turn fight sits 8 to 14 above the score (math 7.2, balance 3.3) | CONFIRMED | Mine at p 18.68: 2 Standards 25.8, 3 Standards 45.9, 4 Standards 78.6 |
| 10 | The three notes disagree on the level | Explained | Taken = score × k × g. mc.py k 0.80; math and balance k 1.00; the book's numbers k 1.12. g is 1.15 to 1.31 in all three (2.2) |
| 11 | The Elite is about 165 by the chapter's own pricing rule (math 9.2) | CONFIRMED | √(99 ÷ 50) × √(1 + 17 ÷ 42) = 1.668 |
| 12 | A lone Elite is 1.73 to 1.87 by the count (balance E1) | CONFIRMED | 1.98 + P ÷ 50 units, P 50 to 75: √2.98 to √3.48 |
| 13 | A lone Elite costs 20.9% or 29%; the score says 25 (math 7.3) | CONFIRMED in shape | Mine, turn by turn, book numbers: 27.6 with 17 to one PC, 37.3 with 17 to each of two, 17.8 with no Encounter Action |
| 14 | "One big enemy counts more than its CV split in two" is reversed by the rank's own numbers (balance E1) | CONFIRMED | Mine: Elite and Standard 45.2, three Standards 52.0; a lone Elite 27.6, two Standards 27.3. The book: 44 against 38, 25 against 19 |
| 15 | "The playtests say 2" rests on playtests 15, 18, 19 (past E2) | CONFIRMED | `bestiary-design.md:881`. Those three: 100, 36, 53 taken. The five 3-tick fights: 46 against a score of 65 (section 3) |
| 16 | "With the Elite at 1.7" the fights fit (past 4) | REFUTED as a value | The five 3-tick fights alone need 1.43, not 1.7 (c² + 2c − 4.907 = 0). The Ogre's own damage explains the gap as well (4.3) |
| 17 | Two opposite line-up errors hide in the average (past 0.2) | CONFIRMED as arithmetic, UNSETTLED as a finding | 45.9 against 74.1. Welch t 2.23 on 3.3 degrees of freedom, p about 0.1. Fights differ in party, version and orc cards too |
| 18 | A 3-tick Minion at 0.3 is consistent with ticks (balance 3.4, E7) | CONFIRMED for the count only | 1.81 Actions at N 11 (my enumeration); √(7 × 10.5 ÷ 850) = 0.29. `bestiary-design.md:835` wrote "about 7", which gives 0.24 |
| 19 | Minions die before they act; the kill count gives the overflow "without a patch" (balance 3.4) | UNSETTLED | In my model a Minion takes 0.24 turns in a mixed line-up. At the table every goblin acted once (`playtest-19.md:20`); three dealt 26 in playtest 28 |
| 20 | Eight Minions 12, twelve 28 (balance 3.3); 12 and 24 (the record's dice model) | REFUTED for the book's rules | Squads of 2 and 7 a turn: 22.7 and 43.5. One place each, killed in act order, 5.46 a turn: 10.7 and 25.2, which is mc.py (N3) |
| 21 | A Grunt comes out at 49 (past 1.4, math 7.3) | CONFIRMED | √(8.5 × 24 ÷ 850) = 0.49 |
| 22 | The Grunt's 8½ is "42% under" its turn while the Standard's 17 is 16 to 29% under: two discounts (math 9.2 item 7) | REFUTED | Same turn for both (1 AP to move, the 2 AP Round Action, what is left): Standard 20.29, Grunt 10.03. 17 and 8½ are ×0.84 and ×0.85. The Minion's 7 is ×0.96 |
| 23 | "Damage in a fight" 42 contradicts the score (past E6, math 9.2, balance E9) | CONFIRMED | The count gives 22.75 a Standard in the normal fight. My model: 31.5 in 1.86 turns (book numbers), 40.4 in four Standards |
| 24 | "Every √(1 + X ÷ D) price rests on it" (past E6) | CONFIRMED only for lumps | When X is "more each act", X and D share the turn count and it cancels. It bites for a once-a-fight extra: a Reaction, an Encounter Action |
| 25 | "A rider on a Tier 3 lands about one time in five" is low (math 9.2, balance E4) | CONFIRMED for a normal roll | +2 against 11 to 15: 36.8, 32.2, 26.7, 23.3, 19.0%. Doomed against 13: 6.6%. A Basic used twice a turn averages 16.7% |
| 26 | "Riders are under-priced by a quarter to a half" (balance E4) | UNSETTLED | True for one normal roll, false for an At-will line used twice. A Save Action's rider lands on the target's Tier 1: 27.8% at +2, 41.7% at +0 |
| 27 | One fight's dice spread is 14 to 22 (past 0.4), 12 to 23 (math), about 17 at the normal fight (balance) | CONFIRMED | The spread is 0.32 to 0.40 of the mean in mc.py and in mine. It reads 14 at a mean of 34 and 20 at a mean of 52 |
| 28 | "A miss of about 15 a fight is the dice" (past 0.4, balance) | CONFIRMED, with a limit | Normal errors of sd 19 miss by 15 on average. The same sum cannot show the score is right (section 4) |
| 29 | The mean bias is known to ±12.8 (sim 4) | CONFIRMED as arithmetic | 2.228 × 19 ÷ √11. On my 14 usable fights: sd 18.9, ±10.9 |
| 30 | "53 predicted against 52 taken over 11 fights" (sim 4, given to it) | REFUTED as stated | No subset I rebuilt gives it. Playtests 19 to 29: 57.3 against 54.9; without 23: 59.3 against 48.7 |
| 31 | The validation table and its means (past 4) | CONFIRMED within 2 points, with three faults | Section 3. Scores mix the wisp at 0.5 and 0.55; playtest 13's "landed" contradicts its file; "taken" has a fourth meaning |
| 32 | "Health taken is three numbers" (past 0.5) | CONFIRMED, and a fourth | `enclog.mjs:317-327`: manual corrections and ally damage add to "taken" and not to "attempted" |
| 33 | Playtest 26's gap is "a PC's own damage" (past 0.5) | UNSETTLED | The code allows self, ally or manual damage. The file does not say which; the saved Encounter Log would |
| 34 | The builder called the Elite line-up "Normal" (past E7) | REFUTED | Section 5: the code gives 65, Deadly; the word is the Log's band for the result |
| 35 | Kill-order table: best, score form, random, worst (balance 3.2) | CONFIRMED | Brute force over all orders reproduces every cell (3.98, 4.39, 4.47, 4.96; 4.85, 6.14, 6.75, 8.66) |
| 36 | The model ÷ score ratio grows with party size (balance 3.4) | CONFIRMED for a fixed line-up only | 3 Standards against 3, 4, 5, 6 PCs: 1.38, 1.38, 1.44, 1.53. N − 1 Standards against N: 1.36, 1.38, 1.40, 1.38 |
| 37 | "Steel Yourself costs 2 AP" (balance 2, fact 8; its worked check in 3.7) | REFUTED | `book/cards/basic-actions.json:335`: 1 AP for 1 Rally Point, 2 AP for 2, Round. The AP displaced is one Doomed Strike (4.8), not 9.6 |
| 38 | A Standard's Basic is 7.20 (math) or 6.93 (balance) | Both right | 6.93 without a Critical row; +0.27 with the 1d10! row every creature card has. Chapter 14's rank table prints no Critical row |
| 39 | The normal fight "lasts 3 to 4 rounds" against fights of 2.0, 2.1 and 4.0 (past E4) | CONFIRMED | `14-bestiary.md:65`; `playtest-21.md`, `-22.md`, `-23.md` |
| 40 | The Elite's Encounter Action has two sizes in one paragraph (math 9.2 item 8) | CONFIRMED | `14-bestiary.md:131`. The two sizes are worth 1.6 to 1.7 and 1.8 to 2.0 (2.3) |

---

## 2. My fight model, and what each conclusion depends on

### 2.1 The count, restated

Enemies die one at a time. Enemy i deals d_i a round until the Health of all before it and its own is gone. Damage taken = Σ d_i × (H_1 + … + H_i) ÷ (N × p). Over the party's Health N × h, with n equal enemies: n(n + 1) ÷ (2N²) × d×H ÷ (p×h). The score is the first factor. The second, k, is taken as 1.

- The count has no turns. It treats a creature killed just before its turn and one killed just after as the same.
- k is 1 when a Standard's damage a round × its Health equals a PC's. With today's printed numbers it is 1.12 (PC 16.65 a turn) [computed].

### 2.2 The model

Built from `14-bestiary.md` and `01-roll.md`, with my own roll enumeration (`roll.py`: +2 against 13 gives 27.78 / 45.49 / 26.74, Critical 4.48; Doomed 56.71 / 36.65 / 6.63).

- **Enemies:** the rank table's Basic attacks with their dice, the references "15 / 23½" and "11½ / 18" for the Round Action, exact Tier odds, a Critical row of 1d10!. Each turn is the moving turn scaled to the table value (17, 8½, 7).
- **PCs:** 45.5 Health; a turn of three Strikes of 2.5 / 1 + 1d10! / 5 + 1d12! (normal, Doomed, Doomed): 16.66, sd 7.6. Scaled to set p.
- **The fight:** zipper, the first side at random, Minions in squads of 2, a dead creature's place lost. PCs kill in falling damage ÷ Health left. Enemies pick a standing PC at random. A Down PC stops. No map, Guard, Reaction or healing.
- **Taken:** enemy damage over the party's Health, counted past Down, as the Log does.

It is a model of the count with turns and dice added. It is not a forecast: it has no positions, no cards and one policy a side.

**The level** (three Standards against four PCs; 3,000 fights a cell):

| Standard's damage a turn | PC 12 | PC 14.5 | PC 16.65 | PC 18.2 | PC 20 |
|---|---:|---:|---:|---:|---:|
| 13.3 (mc.py) | 52.6 | 43.5 | 38.9 | 35.6 | 33.0 |
| 14 | 56.6 | 46.5 | 41.2 | 37.6 | 35.1 |
| 17 (the book) | 73.4 | 59.5 | 51.9 | 47.5 | 43.9 |
| 20.3 (the raw moving turn) | 93.1 | 75.6 | 65.7 | 60.2 | 54.9 |

- Taken is 1.15 to 1.31 times the count's k × 37.5 in every cell: whole turns, overkill, PCs that drop.
- **Why the notes disagree on who sits above the score:** they used different k. mc.py 0.80 (below), math and balance 1.00 (above by 8 to 14), the book's printed numbers 1.12 (above by 14).
- **The score's 38 is the value at about k 0.8:** a Standard at 13 to 14 a turn against a PC at 17 to 18. That is mc.py's pair of numbers, slip included.

**The variants** (taken, with sd in brackets; book numbers unless said):

| Assumption changed | 3 Standards | 4 Standards | Elite, 2 Grunts, 3 Minions | 3 Standards, 2 Grunts |
|---|---:|---:|---:|---:|
| The score | 37.5 | 62.5 | 62.4 | 60.9 |
| None | 52 (20) | 88 (28) | 51 (18) | 82 (28) |
| PCs go first / enemies go first | 47 / 56 | 81 / 94 | 47 / 54 | 76 / 86 |
| Enemies all strike the weakest PC | 59 (24) | 104 (28) | 57 (21) | 98 (28) |
| A Down PC fights on with 3 AP | 48 (16) | 78 (22) | 48 (15) | 73 (21) |
| Each PC may use 2 Rally Points (1 AP each) | 52 (20) | 91 (31) | 51 (18) | 83 (30) |
| Raw dice, no "at the table" discount | 72 (29) | 116 (27) | 66 (26) | 110 (29) |
| A dead creature's side sends its next one | 56 (19) | 94 (27) | 58 (19) | 92 (26) |
| Measured inputs: Standard 15.7, PC 18.3 | 43 (16) | 72 (26) | 47 (17) | 67 (24) |

What each conclusion needs:

- **"The score is the share of Health":** needs k × g = 1. It holds at the measured inputs for 4 Standards and for 3 Standards with 2 Grunts, and fails by 18 on the Elite line-up. It fails everywhere at the book's printed 17.
- **"Focus changes the mean little":** CONFIRMED at the normal fight (+7), not at a Deadly one (+16). A PC Down goes from 49% to 94%.
- **"Healing lowers the cost":** no. Taken counts damage, so healing leaves it or raises it (the fight goes on). It lowers Downs: 49% to 42%.
- **"The spread is the dice":** sd is 0.32 to 0.40 of the mean under every variant.

### 2.3 The Elite

Implied weight c, from four comparisons, 3,000 fights each:

| Encounter Action | Alone, against one Standard | With a Standard, against three | Two Elites, against four Standards | With 2 Grunts |
|---|---:|---:|---:|---:|
| None | 1.32 to 1.35 | 1.28 to 1.33 | 1.38 to 1.41 | 1.31 to 1.35 |
| About 17 to one PC | 1.65 to 1.67 | 1.57 to 1.68 | 1.68 to 1.72 | 1.59 to 1.70 |
| About 17 to each of two PCs | 1.91 to 1.94 | 1.83 to 2.00 | 1.85 to 1.98 | 1.87 to 2.02 |

(The range is over PC damage 14.5, 16.65 and 18.68.)

- **Why the notes give 1.65, 1.7, 1.73 to 1.87 and 1.83:** each answers another question. 1.65 is Chapter 14's pricing rule. 1.73 to 1.87 is the count for a lone Elite as party damage goes from 50 to 75. 1.83 is the same at 68. 1.7 is mc.py's fit.
- **CV 200 holds only if the Encounter Action lands about 34 in all.** `14-bestiary.md:131` says "about 17 more damage" and also "about twice a Standard's 2 AP Round Action" for one that hits several. The two sentences are worth 1.65 and 1.95.
- **The rank table maps damage × Health to CV two ways.** The Grunt's 0.24 of a Standard becomes 0.5, its root. The Elite's 1.98 becomes 2, itself. The score then squares both.
- **An Encounter Action is a lump, so no single weight fits.** It is worth more in a short fight and beside few enemies.

### 2.4 Kill order

| Line-up | Score | Fodder first | Elite first | Biggest first | Random |
|---|---:|---:|---:|---:|---:|
| Elite and Standard | 43.8 | 45.5 | 54.3 | 61.8 | 54.3 |
| Elite and 2 Grunts | 42.2 | 41.0 | 48.5 | 57.2 | 46.2 |
| Elite, 2 Grunts, 3 Minions | 62.4 | 50.6 | 74.4 | 95.0 | 63.2 |

The playtest party killed the fodder first (`playtest-15.md:75`: "the order the count assumes"). The 46 it took is the cheap end of a range whose other end is near 95.

### 2.5 Line-ups against the Standards' scale

Model ÷ score, divided by the same ratio for three Standards (1.39 at book numbers):

| Line-up | Relative cost |
|---|---:|
| 2, 3, 4 Standards | 1.05, 1.00, 1.02 |
| Standards with 1 or 2 Grunts | 0.91 to 0.97 |
| 4, 6, 8 Grunts alone | 0.88, 0.81, 0.84 |
| Elite; Elite and Standard; two Elites | 0.80, 0.74, 0.73 |
| Elite and 2 Grunts | 0.70 |
| Standard, 2 Grunts, 3 Minions | 0.73 |
| Elite, 2 Grunts, 3 Minions | 0.58 |
| 4 Minions alone (squads of 2) | 1.34 |

The square holds for Standards. Every line-up with an Elite or with a few Minions among bigger enemies is over-scored by a fifth to two fifths against them.

### 2.6 "Damage in a fight", measured in the model

| Fight | Standard | Elite | Grunt | Minion |
|---|---|---|---|---|
| The book | 42 | 85 | 21 | 7 |
| 3 Standards | 31.5 in 1.86 turns | | | |
| 4 Standards | 40.4 in 2.36 | | | |
| 3 Standards, 2 Grunts | 46.6 in 2.74 | | 4.2 in 0.50 | |
| Elite alone | | 50.2 in 1.96 | | |
| Elite, 2 Grunts, 3 Minions | | 69.5 in 3.05 | 9.0 in 1.05 | 1.7 in 0.24 |

The book's four numbers are 2.5 turns for the Standard and the Grunt, 5 for the Elite, 1 for the Minion. The model's turns depend on the kill order: the Grunt's 21 and the Minion's 7 assume they are killed late.

---

## 3. The validation table, rebuilt from `book/playtest-*.md`

All: four PCs, level 1, Momentum 0, a fresh party, Lucas alone on both sides. Score: today's formula, the Grave Wisp at 0.55 in every row. Pools: party A 182, party B 179 (from Tobin's 27 = 57%), the Ash Cult party 188.

"Log" = the Log's "taken": every point that reached a PC's Health. "Enemy" = enemy damage that reached Health. "Att." = before reductions.

| Fight | Version | Party | Line-up | Score | Rounds | Log | Enemy | Att. | Downs | Rule differences and bugs |
|---|---|---|---|---:|---:|---:|---:|---:|---:|---|
| 13 | 0.0.542 | A | Elite, Standard, Grunt, 2 Minions | 71 | 3.0 | 44.5 | 40.1 or 44.5 | 46.2 | 0 | 2 ticks; Rally a quarter; Strafe at one target; Backhand hit the ogre (bug); the file's 84 raw, 11 prevented, 81 landed don't add up |
| 14 | 0.0.582 | A | 3 Standards, 2 Grunts | 64 | 3.25 | 108.8 | 108.8 | 108.8 | 1 | Rally a quarter; Strafe at one target; War Howl orcs; a map; flanks stacked on one PC |
| 15 | 0.0.582 | A | Elite, 2 Grunts, 3 Minions | 65 | 3.75 | 100.0 | 100.0 | 100.0 | 1 | 2 ticks; Rally a quarter; Strafe at one target; the ogre 124 of 182 |
| 16 | 0.0.582 | A | 4 Standards | 63 | 3.0 | 69.2 | 69.2 | 69.2 | 0 | Rally a quarter; War Howl orcs; open field; no Reaction fired |
| 17 | 0.0.582 | A | Standard, 2 Grunts, 3 Minions | 34 | 1.75 | 23.6 | 23.6 | 23.6 | 0 | 2 ticks, swept by Strafe |
| 18 | 0.0.583/4 | A | Elite, 2 Grunts, 3 Minions | 65 | 3.25 | 36.3 | 36.3 | 44.5 | 0 | 2 ticks; first Rally of a third; an AP regain bug; two turns logged with wrong AP |
| 19 | 0.0.585+ | A | same | 65 | 3.3 | 53.3 | 53.3 | 56.6 | 0 | First 3 ticks; missed AP regain on a wisp and a PC |
| 20 | 0.0.595 | A | 3 Standards, 2 Grunts | 64 | 2.9 | 61.0 | 61.0 | 61.0 | 0 | War Howl orcs; a map |
| 21 | 0.0.59x | A | 3 Standards | 38 | 2.1 | 19.2 | 19.2 | 19.2 | 0 | The orcs never used War Howl; 4 enemy turns |
| 22 | 0.0.600 | A | 3 Standards | 38 | 2.0 | 50.5 | 50.5 | 50.5 | 0 | War Howl 69 of 92, 2.5 PCs caught |
| 23 | 0.0.604 | A, Kaela a Sorcerer | 3 Standards | 38 | 4.0 | 116.5 | 116.5 | 122.5 | 0 | Cleaving Arc replaces War Howl; Burning Ground dealt 0 when placed (bug); 7 Rally Points spent |
| 24 | 0.0.606 | A, Sorcerer | Elite, 2 Grunts, 3 Minions | 65 | 3.0 | 52 | 50.5 | 55 | 0 | The Log's 52 is about 3 above enemy damage |
| 25 | 0.0.630 | A, Sorcerer | 3 Standards, 2 Grunts | 64 | 3.1 | 73.6 | 73.6 | 77 | 0 | New 3 AP Versions; a map |
| 26 | 0.0.686/7 | B | 3 Standards, 2 Grunts | 64 | 3.0 | 53.1 | 48.6 | 49 | 0 | A new class; 30% of dice exploded; the Log's 95 is 8 above enemy damage |
| 27 | 0.0.690 | B | Elite, 2 Grunts, 3 Minions | 65 | 3.1 | 39.1 | 39.1 | 39 | 0 | Backhand's 8 credited to nobody (bug); a Doomed that did not apply |
| 28 | 0.0.702 | B, second Tobin | same | 65 | 3.0 | 41.9 | 41.9 | 42 | 0 | None noted |
| 29 | 0.0.712 | B | same | 65 | 4.0 | 43 | 43 | 46 | 0 | 28% of dice exploded; no report in the file, shares only |
| Ash 1 | 0.0.880 | New, no armor | Elite, Standard at 0.9, Grunt, 2 Minions | 66 | 4 | 63.8 | 63.8 | ? | 0 | Four other classes; Armor Defense 2 lower than in Ash 2; a report bug |
| Ash 2 | before 0.0.894 | New, armored | 2 Standards (0.9, 1.0), Grunt, 2 Minions | 35 | 4 | 21.8 | 21.8 | 23.9 | 0 | Two card rules changed after it; the Minions never acted |

Sources [read]: each file's numbers table; the pasted reports in `playtest-14.md:104`, `-15.md:97`, `-16.md:37`, `-17.md:31`, `-18.md:39`. Playtests 19 to 29 hold no report, only the review's table.

**Means** [computed, `val.py`], bias = Log taken − score:

| Set | Fights | Score | Taken | Bias | sd | Mean miss | 95% interval of the bias |
|---|---:|---:|---:|---:|---:|---:|---|
| All | 19 | 57.5 | 56.4 | −1.1 | 28.0 | 21.0 | −14.6 to +12.3 |
| Without 2-tick fights and 23 | 14 | 58.6 | 53.6 | −5.0 | 18.9 | 15.6 | −15.8 to +5.9 |
| 19 to 29 without 23 | 10 | 59.3 | 48.7 | −10.6 | 13.5 | 15.1 | −20.2 to −0.9 |
| Elite, 2 Grunts, 3 Minions, all | 7 | 65.2 | 52.3 | −13.0 | 22.0 | 22.9 | −33.3 to +7.4 |
| The same, 3 ticks | 5 | 65.2 | 45.9 | −19.3 | 6.4 | 19.3 | −27.3 to −11.4 |
| 3 Standards, 2 Grunts | 4 | 63.8 | 74.1 | +10.3 | 24.6 | 17.1 | −28.8 to +49.5 |
| The same without 14 | 3 | 63.8 | 62.6 | −1.2 | 10.4 | 7.8 | −27.0 to +24.5 |
| 3 Standards | 3 | 37.5 | 62.1 | +24.6 | 49.6 | 36.8 | −99 to +148 |
| 3 Standards without 23 | 2 | 37.5 | 34.9 | −2.6 | 22.1 | 15.7 | no interval worth printing |

- By "enemy damage" the means move by under 1 point; by "attempted", up by 1 to 2.
- The intervals treat fights as independent draws of one thing. They are not: one player, three parties, 14 versions, two sets of orc cards. The true intervals are wider.
- **Scaling the score by the party's damage (pt.py's "× party-dice") makes the fit worse:** sd 30.6 to 33.4 against 29.5 on the same 17 fights. Reason: N2.

---

## 4. What the data can and cannot support

### 4.1 Can

- **The score's average is not off by more than about 15 points** on four level 1 PCs and these line-ups (the 14 usable fights: −16 to +6).
- **Elite, 2 Grunts and 3 three-tick Minions, with this Elite and this party killing fodder first, costs 39 to 53%**, under its score of 65 in all five fights.
- **One fight tells nothing about a band.** The same line-up gave 19 and 51, 49 and 109.
- **Per-roll facts**, which nobody has extracted: Tier counts by Modifier and Defense, damage a hit, AP spent on movement, targets an area caught. Five pasted reports hold a few hundred rolls.

### 4.2 Cannot

- **Tell the score from a model with another structure.** At measured inputs my model reads 43, 72, 67, 47 for the four line-ups; the table 35 (2 fights), 69 (1), 74 (4), 46 (5); the score 38, 63, 64, 65. Both pass on three and the score fails on one. Twelve fights don't rank them.
- **Give the Elite, the Grunt or the Minion a weight.** No fight has an Elite without Minions or a Minion without an Elite or a Standard. One Elite creature, two Grunt creatures, two Minion creatures.
- **Show the two line-up errors are real at the usual 5%.** p is about 0.1, and playtest 14 (109%) carries half of it.
- **Say anything about** level 2, Stage 1 and up, 3, 5 or 6 PCs, a Boss, Momentum above 0, a second fight of a day, a second player, a GM who focuses.
- **Validate a spread.** The five Elite fights have sd 6.4 where my model says 17 to 18; that happens by chance about 3 times in 100. One person playing both sides may pull fights toward the middle. Five fights cannot say.

### 4.3 The Ogre, the one Elite

- Its damage in the 3-tick fights that report it: 63 (24), 40 (27), 26 (28), 43 (29). Mean 43 over 3.3 rounds.
- The rank's nominal for 3.3 rounds: 17 a turn and an Encounter Action of 17, about 73. It delivered 59%.
- 30 more damage a fight is 17 points of the party's Health: 46 would read 63, the score's 65.
- So the same five fights fit "the Elite is over-valued" and "this Elite under-delivers its rank". Its Armor Defense is 14 (`playtest-18.md`, "10/14"), its Backhand costs it AP, its Encounter Action is a Save.
- In my model the line-up reaches 47 to 51 another way: the Elite deals 64 to 70 and the fodder almost nothing. At the table the fodder dealt 30 to 49. The totals agree; the parts do not.

---

## 5. Why playtests 27 to 29 say "the builder's Normal held"

- **The code gives Deadly.** `encounterScore` on an Elite, two creatures of CV 55 and three Minions against 4: 65, Deadly; with the wisps at 50: 62, Deadly [computed with `node`].
- **The formula has not changed since v0.0.600** (`docs/reference.md:554`): same weights, same bands, the tracker showing the GM "Encounter Score NN · Band".
- **The Encounter Builder window did not exist for playtest 27.** It arrived in v0.0.702 (`reference.md:448`); playtest 27 ran on v0.0.690 (`playtest-27.md:4`).
- **"Normal" is the Log's word for the result.** `enclog.mjs:221 fightDifficulty` puts the taken share through the same bands: 39, 42 and 43% read "Normal". The tables say "39% (Normal)" (`playtest-27.md:11`).
- **Verdict:** the reviews took the result's band for a forecast. The forecast was Deadly, and the fight came in a band and a half under it, three times. Each review wrote the opposite of what the fight showed.
- The history is a shallow clone (228 commits, from 2026-12-18), so the code of v0.0.690 to 0.0.712 was not opened. The changelog is the evidence.
- Two more slips in the same reviews: "the middle of Normal (45%)" (`playtest-28.md:24`; 45 is its top edge), and "cost about what the Encounter Score expects" at 52 against 65 (`playtest-24.md:29`).

---

## 6. New errors found, ranked by damage

**N1. The dice model's "the square holds" is scale-free, and nothing tested the level.** `encounter-score/cmp.py` fits `k` by least squares before every error it prints; `fit.py` does the same in logs. `bestiary-design.md:871` reports "mean miss 4.5" from it. `grid.json` is not in the folder, so the result can't be rerun without `grid.py`.

**N2. "The party's damage a PC turn" is not a property of the party.** Elite line-ups: 11.3, 13.0, 11.7, 16.1, 11.9, 14, about 11.5 (mean 12.8). Standards and Grunts, without 23: 17.7, 17.8, 18.3, 18.8, 19.75, 16.2, 19.8 (mean 18.3). Strikes on Minions remove ticks and log almost no damage. past 6.3 ("parties measured 10 to 21") and pt.py's correction read a line-up effect as party strength.

**N3. The Minion overflow inherits mc.py's faults.** Eight Minions against four PCs, my model: 10.7 (one place each, killed in act order, 5.46 a turn: mc.py's set-up, which gave 9.8), 13.9 (7 a turn), 16.2 (killed in any order), 22.7 (squads of 2, `14-bestiary.md:104`). Twelve: 25.2 to 43.5. The book says 12 and 20. My PCs have no Strike against several targets; with one the cost falls.

**N4. Chapter 2's zipper can be read two ways, and the fight moves 4 to 10 points.** `02-turns.md:15`: each group takes "its highest remaining creature". A: when a creature is dead its side sends the next one. B: the order is fixed at the round's start and a dead creature's place is lost (PCs act back to back). 3 Standards 52 or 56; 3 Standards and 2 Grunts 82 or 92; 12 Minions 44 or 53. mc.py, my default and (I believe, not checked) Foundry's tracker are B.

**N5. The rank table has no Critical row; every creature has one.** `14-bestiary.md:75-78` against `cards/stage0/bestiary.json` (1d10! on each Basic attack). +3.9% on a Basic. It is the 7.20 against 6.93 between two notes.

**N6. past's table says "today's CVs (Grave Wisp 0.55)" and scores eight rows with the wisp at 0.5** (13, 14, 15, 17, 18, 19, 20, 24). Right values: 71, 64, 65, 34, 65, 65, 64, 65. "Score 62 to 65" and "61 to 64" are one number each: 65 and 64.

**N7. `playtest-13.md:13`: "84 (81 landed; Shield of Faith took 11)".** 84 − 11 is 73. The 81 matches 1.7 Rally Points × 48, so it is the Log's net, with about 8 of corrections in it (the file names two by hand). Taken is 40 or 44.5%.

**N8. Who goes first is not 50 / 50.** "The group with the highest single result goes first" (`02-turns.md:15`): the side with more rolls wins more often. A squad rolls once. Worth ±4.5 points on three Standards between the two cases; the bias from counts is about 1 point. Small, and no model has it.

**N9. balance's Steel Yourself** (row 37): its "net +9.5 to +11.7" becomes about +13 to +14, and healing in a fight is cheaper than that note prices it.

---

## 7. For Lucas, before a build

1. **What "Health taken" is.** Enemy damage that reached Health; or everything that reached Health (today's Log: self, ally and manual corrections too); or attempted. The score, the bands, the Log's band and the SIM's output need one.
2. **What the score promises.** A share of Health at which party damage and which enemy damage a turn? Today it is right at about 13 to 14 a turn for a Standard against 17 to 18 for a PC, and 14 points low at the book's 17.
3. **The zipper** (N4): A or B.
4. **The Elite's Encounter Action:** "about 17 more damage" or "about twice a Standard's 2 AP Round Action" to several. The first is CV about 165, the second about 195.
5. **Whether a CV is one number.** The rank table roots the Grunt and doesn't root the Elite (2.3). A creature's damage a round and its Health, kept apart, would remove the choice.
6. **Which kill order the score stands for:** the best one, a random one, or both printed. On a mixed line-up they differ by up to 1.9 times.
7. **Minions past one a PC:** 0.15 each rests on a model without squads. Keep it as a placeholder, or wait for a SIM with squads and areas.
8. **"Damage in a fight":** fixed numbers a rank (today), or the turns a creature lives in the fight it is built for.
9. **Whether the bands promise Downs.** The table's words do ("a PC may go Down"); the score predicts none, and focus moves a Down from 49% to 94% at the normal fight.

---

## 8. What I could not settle

- **The true level.** It needs a PC's real turn against a Standard (cards, Guard, movement) and a Standard's real turn against a PC. I used the book's "at the table" values and the measured 15.7 and 18.3; neither is derived.
- **Whether the "at the table" ×0.84 is right.** Orcs, 36 logged turns with their Reactions: 15.7 a turn (14.1 without playtest 23). That is within 2 of 17 and of 14.
- **The Minion's worth.** My PCs kill them before they act; the table's did not. It turns on reach and areas.
- **The spread at the table.** Too few repeats.
- **Foundry's turn order after a death** (N4): not opened.
- **Rows 7 and 33** of section 1.
- **The numbers under playtests 19 to 29:** I used the reviews' tables. The saved Encounter Logs were not in the files.

---

## 9. Scripts

In `/tmp/claude-0/s/049516769172/scratchpad/enc/` (Python 3, no packages; each under 30 seconds):

- `roll.py`: the 2d12 roll by enumeration (explosions to depth 5, Doubles, Critical, Favored, Doomed).
- `fight.py`: the fight model of 2.2; `python3 fight.py` prints the turn means (20.29, 23.78, 10.03, 14.83, 7.29, 9.83, PC 16.66).
- `run1.py` (variants), `run3.py` (level, Elite, kill order, party size), `run4.py` (the count's kill-order sums by brute force), `run5.py` (damage and turns a creature), `run6.py` (Minions, squads).
- `val.py`: the validation table and its statistics.
- mc.py was run as it stands, for comparison only: `mc.mc(list('SSS'),4,runs=3000)` and the like.

Monte Carlo error: 3,000 to 4,000 fights a cell, so a mean is good to about ±0.4 at sd 20 (one standard error) and differences under 1.5 points between cells are not resolved.
