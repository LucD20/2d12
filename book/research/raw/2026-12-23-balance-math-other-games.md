# The mathematics of encounter balance, and how other games budget a fight (raw report)

**Date:** 2026-12-23. **For:** the rebuild of the Ruler (`book/ruler/core`, `cli.mjs`) and the SIM (`book/ruler/sim`). One researcher, one pass. Nothing here is decided; it is input for the audit and the plan.

**The question.** Which models of combat can price a card, a creature and an encounter; what each assumes; whether 2d12 meets the assumptions; which quantities the exact Ruler can compute and which need the SIM.

**Marks.** [read] = the page or file was opened (link or file:line given). [computed] = I ran it; the method is said. [lead] = a search summary or memory, page not opened. [opinion] = my reading.

**How far to trust it.** Web pages were read through a summarizing tool: check a quote on its page before repeating it. Every formula below was re-derived or run, not copied. My fight model (section 3) is a rank-level abstraction built for comparing shapes; its absolute levels depend on two calibration constants and prove nothing about the real game.

**Scripts.** `/tmp/claude-0/s/049516769172/scratchpad/othergames/` (`roll.py`, `lan.py`, `sim.py`, `misc.py`, `extra.py`; Python 3, no packages, under 20 seconds each). The scratchpad is not kept: section 3 states each model fully so it can be rebuilt.

---

## 1. What the research folder already held

- `encounter-difficulty.md`: the eight yardsticks of difficulty; Dunn's "difficulty = rounds the party needs ÷ rounds the monsters need"; the identity "enemy Health = rounds × party damage"; a pooled total hides a drop. [read]
- `monster-building.md`: ranks as multiples in 4e, 13th Age, Draw Steel, Lancer, ICON, Daggerheart; Draw Steel's printed formulas; every retune on record cut hit points and raised damage. [read]
- `difficulty-levers.md`: 2d12's Health measure checked line by line; the list of levers; "the worst-hit PC takes about twice the party's share" (three fights). [read]
- `combat-length.md`, `action-economy.md`, `nova-burst.md`: length targets, the AP count of playtests 8 to 10, nova sizes. [read: headings and the parts cited below]
- **Not in the folder before this file:** Lanchester's laws, the derivation behind 5e's multiplier, the kill-order problem, overkill, the value of an AP as a function of the encounter, cost curves from card games. `grep -ril lanchester` finds only four archived progression notes. [computed: the grep]

---

## 2. The rules of 2d12 that decide which model fits

Read in `book/rules-src/` (the authority). Each line is a fact a model must respect.

1. **Three Tiers, not hit or miss.** Tier 1 below the DC, Tier 2 from the DC, Tier 3 from DC + 7; Doubles raise a Tier; a 12 explodes (01-roll.md:12-37). [read]
2. **A repeated At-will Strike is Doomed** (3d12, keep the two lowest; 02-turns.md:307-311, 07-traits.md:92). [read]
3. **One roll for all targets of an Action; damage rolled once per Tier** (01-roll.md:215-224). [read]
4. **4 AP regained at the end of the turn; a Reaction spends next turn's AP** (02-turns.md:48-52, 72-76). [read]
5. **Zipper initiative:** sides alternate, one creature at a time (02-turns.md:15). [read]
6. **Escalation rises each round for PCs only; Momentum carries between fights** (02-turns.md:402-434). [read]
7. **A PC that goes Down can keep fighting, Slowed 1** (Dying and Shattered, 04-health.md:198-234); damage keeps accumulating after Down (04-health.md:30). [read]
8. **A Rally Point removes ⌈Health ÷ 3⌉;** NPCs have none (04-health.md:92-108). Steel Yourself costs 2 AP (cards/paladin-analyses.md:32). [read]
9. **Guard absorbs first, does not stack, ends with the fight** (04-health.md:110-120). [read]
10. **Ranks:** Minion 3 ticks, Grunt 24, Standard 50, Elite 99 Health; "about 7 / 8½ / 17 / 17 and its Encounter Action" damage a turn; every rank Defenses 13 and Modifiers +2 (14-bestiary.md:73-81). [read]
11. **The Encounter Score = (T² + Q) ÷ (2 × N²) × 100,** read as the share of the party's Health taken (14-bestiary.md:10-28). [read]
12. **A PC's Armor Defense starts at 11, Ward at 12, plus Defense points** (05-characters.md:112-121): an NPC attacks DC 11 to 14, a PC attacks DC 13. [read]

**The exact roll [computed: `roll.py`, full enumeration of 2d12 and 3d12 with explosions to depth 4 and Doubles].**

| Roll | Tier 1 | Tier 2 | Tier 3 | A PC Strike of 2.5 / 7 / 12 |
|---|---:|---:|---:|---:|
| +2 against DC 13 | 27.8% | 45.5% | 26.7% | 7.09 |
| +2 against DC 12 (or +3 against 13) | 22.2% | 45.6% | 32.2% | 7.61 (×1.074) |
| +2 against DC 14 (or +1 against 13, or one Bane) | 34.7% | 42.0% | 23.3% | 6.60 (×0.931) |
| Doomed, +2 against 13 | 56.7% | 36.7% | 6.6% | 4.78 (×0.674) |
| Favored, +2 against 13 | 6.9% | 40.5% | 52.6% | 9.32 (×1.314) |

- An NPC Basic attack of 0 / 7 / 14 averages 6.93 against DC 13; ×1.111 a point of Modifier up, ×0.895 down; Doomed ×0.504. [computed]
- Tier 3 for an NPC at +2: 36.8% against Defense 11, 32.2% against 12, 26.7% against 13, 23.3% against 14, 19.0% against 15. [computed]
- A turn of three Basic Strikes (normal, Doomed, Doomed) deals 16.65, not 3 × 7.09 = 21.3. The marginal AP is worth 4.8, the first 7.1. [computed]

---

## 3. The models

Symbols: N PCs, each with Health h and damage p a round; n enemies, each with Health H and damage d a round; P = N × p.

### 3.1 Lanchester's two laws

**Formulas [read: https://en.wikipedia.org/wiki/Lanchester%27s_laws; the conserved quantities derived by me].**

- **Square law** (aimed fire, every unit can reach any enemy): dA/dt = −βB, dB/dt = −αA. Dividing the two: αA² − βB² is constant. Fighting strength = quality × numbers².
- **Linear law** (each unit fights one opponent at a time, or unaimed fire into an area): αA − βB is constant. Fighting strength = quality × numbers.
- The page says mixed cases are often fitted with an exponent of 1.5. [read]

**Worked check [computed by hand].** Write each side as a pool of Health whose damage is proportional to the Health left: dA/dt = −(d/H)B, dB/dt = −(p/h)A, with A₀ = N×h, B₀ = n×H. Define **ρ = (d × H × n²) ÷ (p × h × N²)**. When the enemies are wiped out, the party keeps √(1 − ρ) of its Health: it lost **1 − √(1 − ρ)**. If ρ ≥ 1 the party loses. With d×H = p×h, ρ = (n/N)².

**Assumptions, and 2d12.**

| Assumption | Holds in 2d12? |
|---|---|
| Any unit can attack any enemy (square law) | Partly. Melee, reach, cover and Engaged limit it; ranged PCs meet it. A fight in a corridor moves toward the linear law. [opinion] |
| Damage output falls in step with Health lost | No. A creature deals full damage until it is Down; a Down PC can still act (fact 7). Four PCs are not a fluid. |
| Continuous time, no first strike | No. Turns are whole; a creature killed before its turn deals nothing; one that acts before dying deals a full turn. |
| No healing, no protection | No. Rally Points, Guard, Reactions. |
| Constant damage rates | No. Escalation raises PC damage by round; Encounter Actions are spent early. |
| One kind of unit a side | No. Ranks, roles. |

**Verdict [opinion].** The square law gives the right first answer to "why is one more enemy worth more than its CV": it holds for ranged, open fights. It must not be used as the fight model itself. Its two useful products are the strength measure quality × numbers² and the warning that losses explode as ρ nears 1.

### 3.2 The one-sided sequential kill (focus fire): 5e's multiplier and 2d12's score are this model

**Formula [computed by hand; Dunn's version read at https://tomedunn.github.io/the-finished-book/theory/encounter-multiplier-p1/].** The party never loses damage. It kills the enemies one at a time in an order 1..n. Enemy i lives until the Health of all enemies before it and its own are removed, so:

> **Damage taken = Σᵢ dᵢ × (H₁ + … + Hᵢ) ÷ P**

- For n identical enemies: (d × H ÷ P) × n(n+1)/2. Dunn writes this as the encounter multiplier (n+1)/2 on a creature's "XP = effective Health × effective damage", and reports it equals the 2014 DMG's multiplier for 1, 2 and 3 monsters. [read]
- **2d12's score is this formula.** Divide by the party's Health N×h, set d×H = p×h for a Standard, and write each enemy as c = √(d×H): (T² + Q)/2 = Σcᵢ² + Σᵢ<ⱼ cᵢcⱼ, which is Chapter 14's score. Its derivation is in bestiary-design.md:837-845. [read + computed]
- **It is also the first term of the square law.** 1 − √(1 − ρ) = ρ/2 + ρ²/8 + …; the score without Q is ρ/2. The Q term is the discrete part: each enemy must be killed whole. [computed]

**The kill order is a solved problem [computed; the theorem from memory, not opened].** Minimizing Σ dᵢ × Cᵢ (Cᵢ = the time enemy i dies) is the single-machine weighted completion time problem; the optimum is Smith's rule: **kill in falling order of d ÷ H.** Checked by brute force over all orders (`lan.py`).

**The scalar CV is exact only when every enemy has the same d ÷ H [computed].** The true cross term between enemies i and j is dⱼ × Hᵢ (j dies after i). The score uses √(dᵢHᵢdⱼHⱼ), the geometric mean of the two possible orders. Since min(a, b) ≤ √(ab) ≤ (a + b)/2:

> **best order ≤ the score's form ≤ the average over random orders ≤ worst order**

In units of one Standard's d×H÷P, with the ranks' printed numbers (Standard 17, 50; Elite 17, 99; Grunt 8.5, 24; a Minion 7, about 7) and c = √(d×H):

| Line-up | Best order | Score's form | Random order | Worst order |
|---|---:|---:|---:|---:|
| 3 Standards | 6.00 | 6.00 | 6.00 | 6.00 |
| Elite + Standard | 3.98 | 4.39 | 4.47 | 4.96 |
| Elite + 2 Grunts | 3.66 | 4.08 | 4.17 | 4.68 |
| Standard + 2 Grunts + 3 Minions | 3.87 | 4.47 | 4.68 | 5.49 |
| Elite + 2 Grunts + 3 Minions | 4.85 | 6.14 | 6.75 | 8.66 |

The spread between best and worst order is up to 1.8× in a mixed line-up. **Which enemy the party kills first is worth as much as a whole rank.** A ruler that returns one number for a mixed line-up has chosen an order without saying so.

**Assumptions, and 2d12.**

| Assumption | Holds? |
|---|---|
| The party's damage is constant (no PC drops, no AP lost) | Up to about a score of 40 to 50; fails above (3.3). |
| All party damage can be put on one target | Partly: positions, cover, Engaged, a 3-Strike cap. |
| No damage is wasted | No: overkill (3.4), Minions' ticks. |
| Enemies deal their rate from time 0 to their death | No: zipper turns and first strike (3.4). |
| d and H are the creature's alone | No: d depends on the PCs' Defenses, Guard and Reactions; H on the party's damage types. |

### 3.3 Two-sided attrition: where the one-sided model breaks

**Model [computed: `sim.py`, 4,000 fights a cell].** PCs of 45.5 Health; a PC turn is three Strikes (normal, Doomed, Doomed) of 2.5 / 1+1d10! / 5+1d12! scaled ×1.123 so that p×h = 850 = a Standard's d×H (the score's hidden calibration). Enemies roll the ranks' reference Actions at the exact Tier odds, scaled ×0.85 to the book's "at the table" 17 and 8½ a turn. Zipper turns, the first side random. PCs kill in falling d÷H. Enemies either **spread** (a random standing PC) or **focus** (the standing PC with least Health). No healing, no Guard, no positions.

| Line-up | N | Book score | Spread: mean (sd), a PC Down | Focus: mean (sd), a PC Down | Square law |
|---|---:|---:|---|---|---:|
| 1 Standard | 4 | 6 | 10 (6), 0.5% | 9 (6), 1% | 3 |
| 2 Standards | 4 | 19 | 25 (11), 12% | 25 (11), 44% | 13 |
| 3 Standards | 4 | 38 | 46 (17), 41% | 51 (21), 92% | 34 |
| 4 Standards | 4 | 63 | 77 (27), 74% | 95 (29), 100% | 100 |
| 3 Standards | 3 | 67 | 82 (30), 69% | 95 (32), 97% | 100 |
| 3 Standards | 5 | 24 | 31 (11), 26% | 34 (12), 85% | 20 |
| 3 Standards | 6 | 17 | 23 (8), 17% | 24 (9), 77% | 13 |
| 6 Standards | 6 | 58 | 74 (23), 87% | 93 (27), 100% | 100 |
| Elite + Standard | 4 | 44 | 40 (14), 40% | 43 (16), 87% | 34 |
| Elite + 2 Grunts + 3 Minions | 4 | 62 | 49 (17), 48% | 55 (20), 95% | 78 |
| 2 Elites | 4 | 75 | 65 (22), 72% | 73 (25), 98% | 100 |
| 8 Minions | 4 | 12 | 12 (7), 0.2% | 12 (7), 6% | 20 |
| 12 Minions | 4 | 20 | 28 (10), 3% | 30 (12), 57% | 56 |

What the table shows (shapes only; the levels are my calibration):

1. **The mean barely sees the enemies' targeting; the Downs are decided by it.** Three Standards against four PCs: 46 against 51 on the mean, 41% against 92% on "a PC goes Down". The score predicts the first number and says nothing of the second. Chapter 14 already says focus "makes the fight harder than its CV says" (14-bestiary.md:67); the size of it is this. [computed]
2. **Above a score of about 55 the one-sided form under-predicts and the spread widens:** four Standards score 63 and take 77 (spread) or 95 (focus), sd 27 to 29. This is the ρ²/8 term: PCs that stop acting lengthen the fight. [computed]
3. **One fight's dice floor is about 17 points at the normal fight** (sd ÷ mean about 0.37). The reported miss of about 15 points a fight over 11 playtests is the size of the dice alone. [computed]
4. **The same model contradicts the book on the Elite** (section 6, E1). [computed]

**Verdict [opinion].** The exact Ruler can own the one-sided form (a mean under stated conditions). The chance of a Down, the tail above 55 and anything where targeting matters are SIM quantities: no closed form here survives the first PC dropping.

### 3.4 Discrete turns: first strike, overkill, ticks

- **First strike.** In a zipper an enemy that the party cannot kill before its turn deals one full turn regardless of ρ. That adds a term linear in T ÷ N. bestiary-design.md:880 measured it (version B, about 1 point of 4.5) and dropped it. In my table the model ÷ score ratio grows with party size for the same reason: 1.23 at N = 3 and 4, 1.29 at 5, 1.37 at 6. [computed]
- **Overkill [computed: `misc.py`, 60,000 kills each, the Strike pattern normal / Doomed / Doomed].** The last hit wastes about 4.4 damage whatever the target's Health: 4% of an Elite's 99, 9% of a Standard's 50, 18% of a Grunt's 24, 34% of a 12-Health creature. Expected Strikes to kill a Standard: 9.64, against 50 ÷ 5.56 = 9.00. **Health ÷ damage a round understates kill time, and more for small creatures.**
- **Ticks [computed].** A 3-tick Minion takes 1.81 damaging Actions at normal odds, 1.89 in the turn pattern, 2.25 if all are Doomed. A naive 3 ÷ 1.99 ticks an Action gives 1.51: 17% of ticks are wasted (50% on a 1-tick, 21% on a 2-tick, 14% on a 4-tick). In damage-equivalents a 3-tick Minion soaks about 10.5, so c = √(7 × 10.5 ÷ 850) = 0.29: the book's 0.3 is consistent with the tick rule.
- **Minions die before acting.** Their d÷H is the highest of any rank, so Smith's rule kills them first; many never act. The book's "past one a PC, 0.15" is a patch for this; the kill-order sum gives it without a patch.

### 3.5 Party sizes 3 to 6

- **What N² assumes:** party damage and party Health both grow in proportion to N, and one PC = one Standard in d×H. Then the same score needs enemies in proportion to N. [computed]
- **The Q term bends it slightly:** to hold a score of 37.5 with Standards alone takes 2.15 for 3 PCs (0.72 a PC), 3.0 for 4 (0.75), 3.86 for 5 (0.77), 4.72 for 6 (0.79). [computed: `extra.py`]
- **Published games go further.** 13th Age 2e gives 5 monster-equivalents to four heroes, 7 to five, 9 to six (1.25, 1.4, 1.5 a hero; research/monster-building.md:112). [read in our file] Draw Steel adds a flat one hero's strength to reach Standard and three to reach Hard, whatever the party's size. [read: https://steelcompendium.io/v2/Read/bestiary/monster-basics/]
- **Why a big party is more than N times stronger [opinion]:** less overkill a kill, more cover of each other's weak defense, more Reactions on each enemy Action, areas and auras that scale with allies in reach. **Why a small one is weaker:** one Down is a third of its damage.
- **All 11 playtests have four PCs:** nothing measured supports N² at 3, 5 or 6. [from the task brief]

### 3.6 Areas

- **Dunn's treatment [read: encounter-multiplier-p1].** If the party damages every enemy at once, no enemy "waits": the cross terms vanish and the multiplier becomes 1 ÷ (area damage a target ÷ single-target damage). For area first and focus after, with δ the share of each enemy's Health the area removes: multiplier = (n+1)(1−δ)/2 + δ ÷ efficiency.
- **Worked check [computed by hand].** Four identical enemies, an area that removes 30% of each at 70% efficiency: (5 × 0.7)/2 + 0.3/0.7 = 2.18, against 2.5 for focus alone: the fight costs 13% less. Against eight Minions an area that kills each one it reaches removes whole cross terms.
- **The enemy's area.** The book prices it "as hitting two" (14-bestiary.md:258). Logged targets: 1.6 a use in playtests 14, 16, 20 and 2.5 in playtest 22 (bestiary-design.md:890, 955). The expected count is a property of positions, so it is a SIM output, by shape and size. [read]
- **One shared roll makes an area far more variable (fact 3) [computed].** A 0 / 11 / 17 Action on k targets at the same DC: the sd of the total is 9.1 with separate rolls and 12.8 with one roll for k = 2; 11.1 against 19.2 for k = 3; 12.8 against 25.7 for k = 4. The mean is the same. Two PCs dropping on one roll is an event the mean cannot price.

### 3.7 Healing and protection

- **The salvo model [read: https://en.wikipedia.org/wiki/Salvo_combat_model].** ΔB = −(αA − zB) ÷ w, never below 0: offense minus the defender's interceptions, divided by staying power; discrete pulses. It is the closest published form to Guard and to a Reaction that halves a hit: protection is subtracted before Health, and protection larger than the attack is wasted.
- **In the kill-order sum [computed by hand]:** healing or Guard of X removes X from the damage taken, at most (wasted Guard, a Rally Point that over-heals). Its cost is the AP not spent on damage: Δ party damage × (the damage a round of the enemies alive) ÷ P.
- **Worked check.** Steel Yourself: 2 AP, removes ⌈45.5 ÷ 3⌉ = 16. The 2 AP displaced are the Doomed Strikes: 9.6 damage. Against three Standards (51 a round, P = 75) that is 9.6 × 0.68 = 6.5 more damage taken at the start, 4.3 averaged over the fight. Net +9.5 to +11.7 Health, and it costs a Rally Point of the day. Against six Standards the cost is 13.1: it nets 3. [computed]
- **Enemy healing** adds to H at the moment it happens; if it is on a creature that dies later it also multiplies through every enemy still alive.

### 3.8 The damage race and effective Health

- **Dunn's identity [read: https://tomedunn.github.io/the-finished-book/theory/xp-and-encounter-balancing/].** d × (party effective Health) × (party effective damage) = (enemy effective Health) × (enemy effective damage); a creature's XP is effective Health × effective damage. In 5e each point of AC or attack bonus is ×14/13 = 1.077 (from a 65% hit chance).
- **2d12's equivalent [computed].** A point of Defense is ×1.074 / ×0.931 on a 2.5 / 7 / 12 Strike; a point of Modifier ×1.111 / ×0.895 on a 0 / 7 / 14 attack. Not symmetric, and it depends on what Tier 1 deals: a card with a Tier 1 of 0 is 1.5 times as sensitive to the roll as one with a Tier 1 of 2.5.
- **Effective Health = Health × (damage at the reference DC ÷ damage at its DC), plus Guard and Resistance per hit, plus overkill.** Effective damage must be computed against a stated Defense: an NPC's is 11 to 14 on a PC (fact 12), a 22% swing in Tier 3 alone.

---

## 4. Published budgets, and what the math says of each

| Game | The budget | Group size | Verdict from the math |
|---|---|---|---|
| D&D 5e 2014 | XP ≈ ¼ × effective Health × effective damage; adjusted XP = Σ XP × a multiplier by count | 1, 1.5, 2, 2.5, 3, 4 | Equals (n+1)/2 for 1 to 3; under it above 3, which matches a party with areas at 50 to 75% efficiency (Dunn). [read] |
| D&D 2024 | XP added up, no multiplier | none | Multi-monster fights read easier than they are; forum analysts say so. [lead: EN World search summary] |
| Pathfinder 2e | XP by level difference, doubling every 2 levels, added up | none; "match the enemies to the PCs" | Works because a level moves hit and crit on both sides; Dunn expects misses for one monster and for 11 or more. [read: https://tomedunn.github.io/the-finished-book/theory/xp-dnd-vs-pathfinder] |
| D&D 4e | XP added up; standard 1, elite 2, solo 5, minion ¼ | none | See the solo check below. [read in monster-building.md:50-63] |
| 13th Age 2e | monster-equivalents; 5 / 7 / 9 for 4 / 5 / 6 heroes | superlinear in party size | The only one read that bends for party size. [read in our file] |
| Draw Steel | hero strength 4 + 2 × level; Standard = the party + 0 to 1 hero; Hard up to + 3; + 1 hero per 2 Victories | caps: 8 creatures a hero, level + 2 | Linear, with caps doing the multiplier's work; the day's state feeds the budget. [read] |
| Lancer, ICON | bodies and turns, no scalar | turns a PC | Counts action economy directly. [read in our file] |

**The solo check [computed].** In the sequential model n identical enemies cost n(n+1)/2 units, one creature costs its own d×H. So one creature equals **two** Standards when its d×H is 3×, **three** at 6×, **four** at 10×, **five** at 15× (each of d and H ×1.73, 2.45, 3.16, 3.87). 4e's first solo was 5 standards' budget on ×5 Health and one turn: about a third of 15×. The record shows it retuned repeatedly (monster-building.md:84-100). **A rank that multiplies Health by k and leaves damage alone is worth √k in c, not k.**

**Pathfinder 2e's doubling [computed].** "Two creatures = one creature two levels up" needs d×H ×3 in two levels, ×1.73 on each. Paizo's own forums argue the +2 creature is under-priced at low levels (search summary). [lead]

**What all share [opinion].** Each budget is a linear sum plus a patch (a multiplier, a cap, a table by party size). None prices the order of kills, areas, or control. All state in the rules what the number does not see. 2d12's score already does more than any of them on group size; its weakness is the same as theirs elsewhere.

---

## 5. Pricing what is not damage

**The principle [computed by hand from 3.2].** Every effect is priced as its change to one quantity: the damage the party takes (or, for a PC's card, also the damage the enemies take). Two exchange rates come out of the kill-order sum:

- **Delaying the party's kills by x damage costs x × D(t) ÷ P,** where D(t) is the damage a round of the enemies alive when it happens.
- **Removing x of enemy damage is worth x.** Removing an enemy's turn is worth its d.

| | 2 Standards, 4 PCs | 3 Standards, 4 PCs | 4 Standards, 4 PCs | 6 Standards, 4 PCs | 3 Standards, 6 PCs |
|---|---:|---:|---:|---:|---:|
| 1 point of party damage, at the start | 0.45 | 0.68 | 0.91 | 1.36 | 0.45 |
| The same, averaged over the fight | 0.34 | 0.45 | 0.57 | 0.80 | 0.30 |
| An AP a PC loses (4.7 damage), start / average | 2.1 / 1.6 | 3.2 / 2.1 | 4.3 / 2.7 | 6.4 / 3.7 | 2.1 / 1.4 |

[computed: `misc.py`]

1. **A rider's price is not a constant.** Chapter 14's "an AP a PC loses is worth about 3 damage" (14-bestiary.md:277) is the start-of-fight value in the normal fight, exactly (3.2). It is 1.4 to 6.4 across other fights. A table of constants is right at one encounter size. [computed]
2. **Damage and protection trade at D ÷ P.** In the normal fight a point of damage prevented is worth about 1.5 to 2.2 points of damage dealt; in an easy fight 3; in a Deadly one about 1. So a heal or Guard card is strongest, relative to a Strike, in the easy fights where it matters least. Price PC protection at a stated reference fight, and print its value at the others. [computed]
3. **Action denial** (Dazed, Slowed, Prone's stand-up AP): the AP removed × the value of the *marginal* AP, which is the creature's cheapest use (a Doomed Basic attack: 4.8 for a PC, 3.5 for a Standard), not its average AP (4.2 to 4.7). On an enemy it is worth the enemy damage removed directly. [computed]
4. **Why denial breaks on one big enemy.** Removing a turn removes that creature's share of the enemy side's damage: 1/n of it for one of n Standards, all of it for a solo. Shea's "roughly five times more effective" on a 4e solo (monster-building.md:88) is this ratio for a creature worth five. A future Boss must be priced with denial in the model. [read + computed]
5. **Buffs to a roll:** a Boon is ×1.074 on a 2.5 / 7 / 12 Strike and ×1.11 on a 0 / 7 / 14 attack; Favored ×1.31; Doomed ×0.67 and ×0.50. Each is priced on the actual Tier lines of the Actions it will touch, times uses. Boons cap at 4 and named ones at 2 (01-roll.md:51-59), so stacked buffs are sub-additive: a sum of single prices over-counts. [computed + read]
6. **Forced movement and positioning:** no closed form. Their worth is AP the target must spend to return (action denial), Collision damage, Reactions triggered, and targets pushed into or out of an area. These are SIM outputs; the Ruler can only carry the measured value back as a table. [opinion]
7. **Reactions:** paid from next turn's AP (fact 4), so the cost is the marginal AP of the next turn, about 4.8, and the gain is the effect × the chance its trigger occurs in a round. The trigger rate depends on the enemy's choices; an enemy that plays around it pays in position instead. SIM. [opinion]
8. **Areas by expected targets:** value = Σ over targets of the single-target value × efficiency, less overkill on Minions, plus the cross terms removed (3.6). Expected targets by shape and by turn is a SIM table. [opinion]
9. **Vulnerable, Weakness, Resistance:** change effective Health per hit, so they scale with the number of hits, not their damage: many small hits gain most. The book's optional count (Health ÷ 7 hits; 14-bestiary.md:273) uses 7.09, the exact mean of a normal Strike; a turn's real mean is 5.56 a Strike because of Doomed repeats, so it undercounts hits by about a fifth. [computed]

**What published games do [lead, except where marked].** 5e's DMG converts some monster traits to "effective" hit points or damage and has no rule for control; forum readers reconstruct condition values from spell levels. No source found prices control from a fight model. Card-game practice is in section 7.

---

## 6. Errors and contradictions found

| # | Where | What | Evidence |
|---|---|---|---|
| E1 | 14-bestiary.md:42, 50; bestiary-design.md:857, 881 | "One big enemy counts more than its CV split in two"; Elite + Standard 44 against three Standards 38. With the Elite's printed numbers the derivation gives the reverse. | An Elite alone = 17×99÷P + 17 = 2.98 to 3.48 units (P = 50 to 75), so c = 1.73 to 1.87, not 2; two Standards alone = 3.00 units. Elite + Standard, best order plus its Encounter Action: about 5.2 units = 32%, against 37.5% for three Standards. `sim.py`: 40 against 46. The weight 2 rests on three fights of one creature (the Ogre Chieftain). |
| E2 | book/ruler/encounter-score/mc.py:14-19 | The comment says the enemy swing's mean is "about mean". It is 0.78 × mean. | 0.43 × 0.80 + 0.22 × 1.98 = 0.7796; 400,000 draws: 6.63 for a nominal 8.5. The dice model's Standards dealt 13.3 a turn, not 17. This is very likely the unexplained "×0.82" scale noted at bestiary-design.md:898. The model "confirmed the square" on the wrong enemy damage. |
| E3 | mc.py:2, 6 | PC Tier odds .45 / .33 / .22 and "about 17.8 a turn". | The line computes to 18.2. Exact odds: .278 / .455 / .267 normal, .567 / .367 / .066 Doomed; a 3-Strike turn is 16.65. The Tier 3 share of a turn is 13%, not 22%. |
| E4 | 14-bestiary.md:277, 326 | "a rider on a Tier 3 lands about one time in five". | 26.7% against Defense 13, 32.2% against 12, 36.8% against 11; one in five only at Defense 15. Riders are under-priced by a quarter to a half. |
| E5 | bestiary-design.md:919 | Defense −1: "the party deals ×1.085", +1 "×0.915"; Modifier −1 "×0.87", +1 "×1.13". | Exact: ×1.074, ×0.931, ×0.895, ×1.111. The CV steps become ±3.6% and ±5.4% for both Defenses and both Modifiers, against the book's ±4% and ±6%: inside the rounding to 5, but the source numbers are off. |
| E6 | 14-bestiary.md:277 and its table | Rider worths are constants. | They are start-of-fight values for three Standards against four PCs (section 5). |
| E7 | bestiary-design.md:835 | A 3-tick Minion "soaks about one and a half PC attacks, about 7". | 1.81 to 1.89 Actions, about 10.5 in damage. The 0.3 it then keeps agrees with 10.5, not with 7 (7 gives 0.24). |
| E8 | research/action-economy.md:9, 79 | "a second Basic Attack keeps 92%, a third 84%". | Stale, not wrong when written: the rule was a Bane then. The book now Dooms the repeat (02-turns.md:309): 67%. Every figure of that file built on 92% is out of date. |
| E9 | 14-bestiary.md:264-268 | "Its damage in a fight: Minion 7, Grunt 21, Standard 42, Elite 85" used as fixed. | Damage in a fight is d × the time alive, which the kill-order sum sets per encounter; the Elite's 85 already contains its double Health. Using both 85 and CV 2 counts the Elite's Health twice in "√(1 + X ÷ damage)". [opinion on the double count; the numbers computed] |

**The validation's limit (not an error, a ceiling) [computed].** With an sd of about 17 points a fight, the mean of 11 fights is known to ± 5 (one standard error). "53 predicted against 52 taken" cannot separate two formulas that differ by less than about 10 points. To see a 5-point bias at two standard errors takes about (2 × 17 ÷ 5)² = 46 fights of comparable line-ups. Playtests can check the SIM's pieces; only the SIM can check the score.

---

## 7. Power curves, point budgets, synergy, nova

- **Cost curves [read: https://gamebalanceconcepts.wordpress.com/2010/07/21/level-3-transitive-mechanics-and-cost-curves/, Ian Schreiber].** Put every cost and benefit on one scale; solve unknown effects from cards where all else is known; a restricted benefit is never a cost and is worth more than zero; combined effects can be worth more or less than their sum; the method covers transitive balance and not the metagame.
- **Applied to 2d12 [opinion].** The scale is "damage to Health in the reference fight". The curve is the AP: 1 AP = a Doomed Basic Strike (4.8) at the margin and 7.1 for the first; a 2 AP card must beat 7.1 + 4.8 = 11.9 to be chosen over two Basic Strikes, or 9.6 over the two Doomed ones. Frequency is a second axis of the curve (At-will, Round, Encounter, Daily), each with its own expected uses a fight.
- **The curve is not linear in AP [computed].** Because repeats are Doomed, a 3 AP card competes with 7.1 + 4.8 + 4.8 = 16.7, and a turn's AP are worth 7.1, 4.8, 4.8, 4.8 in falling order. A price of "damage ÷ AP" misprices every card that is not At-will.
- **Nova and timing [computed by hand].** Damage dealt at time t shortens every living enemy's life: its value is × D(t) ÷ P. For n identical enemies, damage in the first round is worth 2n ÷ (n+1) times the fight's average: 1.5× against three, 1.67× against five. A ruler that averages an Encounter Action over the fight under-prices one used in round 1 by a third to a half.
- **Escalation runs the other way:** cards gated to Escalation 4 or more fire when D(t) is lowest. That is a design brake; the Ruler must price the gate (the round it opens × D at that round), and Momentum moves the gate. `research/nova-burst.md` and `escalation-direction.md` hold the feel side. [read: headings]
- **Synergy [opinion, after Schreiber].** A pair is priced by the fight model with both in play, minus each alone. Three kinds matter here: multipliers on multipliers (Vulnerable + many hits; Favored + a big Tier 3), set-up and pay-off across PCs (Prone then a melee Strike), and caps that cut stacking (Boons at 4, Guard not stacking). The first two are super-additive, the third sub-additive. Pairwise search is a SIM job; the Ruler lists which effects multiply.
- **The damage-per-round errors [computed where numbered].** (1) Health ÷ damage a round understates kill time: +9% for a Standard, +18% for a Grunt (3.4). (2) Three Strikes are 16.65, not 21.3 (section 2). (3) Averages hide timing (above). (4) White-room uptime: a turn that must move loses its last AP, the cheapest one. (5) The mean hides the tail: Favored raises Tier 3 from 27% to 53%, which doubles riders while the mean rises 31%. (6) Damage on a target that another PC will kill anyway is worth nothing.

---

## 8. What a ruler must compute, and where

**The exact Ruler (closed form or enumeration; deterministic).**

1. **The Tier distribution of any roll:** Modifier, DC, Boons and Banes with their caps, Favored and Doomed, Doubles, explosions, Critical. Enumerated, never approximated (E3, E4, E5 came from approximations).
2. **The full damage distribution of an Action against a stated Defense,** not only its mean: mean, variance, the chance of each rider. For Several Targets, the joint distribution under one shared roll.
3. **A turn's value by AP in order** (the first Strike, the Doomed repeats, the Strike cap), so that every card's AP cost is priced against the AP it displaces.
4. **Two numbers a creature, not one:** effective damage a round d (against a reference PC Defense, stated) and effective Health H (against a reference PC turn, with overkill or ticks). c = √(d×H) is derived from them and kept only as a label.
5. **The encounter's expected cost by the kill-order sum** Σ dᵢ × (time enemy i is alive), with Smith's order, and the worst order beside it. For identical ranks it reproduces the score; for mixed ones it replaces the geometric-mean shortcut.
6. **The exchange rates of that encounter:** D(t) ÷ P at the start and averaged, the value of a PC's AP and of an enemy's AP. Riders, heals, Guard and denial are priced from these at a named reference fight, and reprinted at an easy and a Deadly one.
7. **Timing weights:** the value of damage by round, for Encounter Actions and Escalation gates.
8. **Every number with its reference stated:** which Defense, which party damage, which fight. A price with no reference is the error class of E4 and E6.

**The SIM (Monte Carlo; positions and choices).**

1. **The chance that a PC goes Down,** and the worst-hit PC's share, by enemy targeting policy. The mean cannot give it (3.3).
2. **The distribution of Health taken** (sd, the 10th and 90th percentile), and the tail above a score of 55.
3. **Expected targets of an area** by shape, size, turn and map; how often Minions are swept.
4. **Trigger rates of Reactions,** and what enemies give up to avoid them.
5. **Forced movement, cover, reach, Engaged:** the share of a turn's AP spent moving; how far the fight sits between the linear and the square law.
6. **Party sizes 3, 5, 6 and uneven parties,** to test N².
7. **Healing and Rally Points in the fight, Guard, Escalation and Momentum:** the day, not only the fight.
8. **Synergy pairs and kill-order policy:** the gap between a party that follows Smith's order and one that does not.

**The contract between them [opinion].** On any fight with no positions, no Reactions and no PC Down, the SIM's mean must equal the Ruler's kill-order sum within sampling error. That is a test both tools can run on every change, and it would have caught E2.

---

## 9. What I could not settle

1. **Whether the Elite is worth 2.** The rank's printed numbers give about 1.8; three playtests of the Ogre Chieftain give 2. Either the Elite's real damage is well above 17 a turn, or the weight is high. Needs the creature's cards run through an exact turn calculation.
2. **The absolute level of the score.** My model sits 8 to 12 points above it at the normal fight; that offset is my two calibration constants (p×h = 850; enemies at 17), not a finding. The true p and h of a level 1 PC with its cards were not computed here.
3. **Where 2d12 sits between the linear and the square law.** It depends on maps and on the share of ranged attackers. No data read.
4. **N² for 3, 5 and 6 PCs.** No playtest; 13th Age's table suggests more than N² is needed for large parties.
5. **How much real enemies focus.** `difficulty-levers.md` reports the worst-hit PC at 1.5 to 2.4 times the party's share over three fights, all played by one person.
6. **The first-hand rules of D&D 2024, 4e and Lancer** were not opened; they are cited through our earlier files or search summaries.
7. **Smith's rule** is cited from memory; the brute-force check over all orders stands on its own.
8. **Published pricing of control from a fight model:** none found. The search was two queries; absence is weak.
9. **Dunn's figures** (the DMG multiplier against (n+1)/2; area efficiency 0.7) were read through a summarizing tool and his plots were not seen.

---

## 10. Sources

- Lanchester's laws: https://en.wikipedia.org/wiki/Lanchester%27s_laws [read]
- Salvo combat model: https://en.wikipedia.org/wiki/Salvo_combat_model [read]
- Tom Dunn, The Finished Book: XP and Encounter Balancing, https://tomedunn.github.io/the-finished-book/theory/xp-and-encounter-balancing/ ; Calculating the Encounter Multiplier, part 1, https://tomedunn.github.io/the-finished-book/theory/encounter-multiplier-p1/ ; Encounter Building in Pathfinder vs D&D, https://tomedunn.github.io/the-finished-book/theory/xp-dnd-vs-pathfinder [read]
- Draw Steel, Monster Basics: https://steelcompendium.io/v2/Read/bestiary/monster-basics/ [read: the first 100,000 characters]
- Ian Schreiber, Game Balance Concepts, level 3: https://gamebalanceconcepts.wordpress.com/2010/07/21/level-3-transitive-mechanics-and-cost-curves/ [read]
- EN World, "New DMG Encounter Building Math vs 2014": https://www.enworld.org/threads/new-dmg-encounter-building-math-vs-2014.707688/ ; "The Overkill Damage Fallacy": https://www.enworld.org/threads/the-overkill-damage-fallacy.659925/ [lead]
- In the repository: `book/rules-src/01-roll.md`, `02-turns.md`, `04-health.md`, `14-bestiary.md`; `book/bestiary-design.md` lines 800-960; `book/ruler/encounter-score/mc.py`; `book/research/encounter-difficulty.md`, `monster-building.md`, `difficulty-levers.md`. [read]
