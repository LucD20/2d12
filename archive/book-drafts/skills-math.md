# Skills: the dice math for K3 (how skill numbers grow)

> **2026-12-03, for `skills-design.md` section 8.** Lucas's question: is Claude's growth proposal too generous, or is it just a feeling? Every chance below is exact (all faces enumerated, explosions followed four deep; the error is under 0.01%). The party figures come from a model and are marked as such. Nothing here is decided.

## The short answer

- **On the dice, it is mostly a feeling.** The whole proposal moves a specialist from +4 (level 1) to +6 (level 8). The 2d12 roll has a standard deviation of 6.6, so the dice still decide more than the number does. At +6 a hard task (DC 17) succeeds 72% of the time; no direction ever reaches 90% there on a normal roll.
- **Three things are generous, and none of them is the +4 itself:**
  1. **The cap arrives early.** +4 points at level 8 leaves levels 8 to 15 with no depth to gain, and from level 8 the specialist does every DC 17 task as Routine.
  2. **Breadth.** 11 points at level 15 against about 12 skills. Four PCs who plan together lead 11 of 12 skills at +5 or more by level 15, and the Lead Check means only the best number rolls.
  3. **Level 1.** Half of all the depth a character will ever have (+4 of +6) is there at level 1, in every direction but 4.
- **My pick: direction 6** (the proposal, with the +4 cap moved from level 8 to level 12). Details in the verdict.

## 1. The base tables

Read "Total" as Attribute + skill points + Boons - Banes. Success and Tier 3 depend only on the total minus the DC, so a DC 2 higher reads as a total 2 lower (the Favored and Doomed tables shift the same way).

**Normal (2d12), DC 13**

| Total | Tier 1 | Tier 2 | Tier 3 | Critical | Success (Tier 2+) | Tier 3 or Critical |
|---|---|---|---|---|---|---|
| -1 | 49% | 35% | 15% | 2% | 51% | 17% |
| +0 | 42% | 39% | 16% | 3% | 58% | 19% |
| +1 | 35% | 42% | 20% | 3% | 65% | 23% |
| +2 | 28% | 45% | 22% | 4% | 72% | 27% |
| +3 | 22% | 46% | 27% | 5% | 78% | 32% |
| +4 | 17% | 47% | 30% | 6% | 83% | 37% |
| +5 | 12% | 44% | 36% | 7% | 88% | 43% |
| +6 | 8% | 42% | 41% | 9% | 92% | 49% |
| +7 | 6% | 38% | 47% | 10% | 94% | 57% |
| +8 | 3% | 33% | 53% | 11% | 97% | 64% |
| +9 | 1% | 27% | 59% | 13% | 99% | 72% |
| +10 | 0% | 23% | 63% | 14% | 100% | 77% |

**Favored (3d12, keep the two highest), DC 13**

| Total | Tier 1 | Tier 2 | Tier 3 | Critical | Success (Tier 2+) | Tier 3 or Critical |
|---|---|---|---|---|---|---|
| -1 | 19% | 46% | 28% | 7% | 81% | 35% |
| +0 | 14% | 47% | 30% | 9% | 86% | 39% |
| +1 | 10% | 43% | 36% | 10% | 90% | 47% |
| +2 | 7% | 41% | 39% | 13% | 93% | 53% |
| +3 | 5% | 35% | 46% | 15% | 95% | 60% |
| +4 | 3% | 31% | 49% | 18% | 97% | 67% |
| +5 | 2% | 24% | 54% | 20% | 98% | 74% |
| +6 | 1% | 20% | 56% | 23% | 99% | 79% |
| +7 | 0% | 14% | 60% | 25% | 100% | 85% |
| +8 | 0% | 11% | 60% | 29% | 100% | 89% |
| +9 | 0% | 7% | 62% | 31% | 100% | 93% |
| +10 | 0% | 5% | 61% | 34% | 100% | 95% |

**Doomed (3d12, keep the two lowest, no Doubles), DC 13**

| Total | Tier 1 | Tier 2 | Tier 3 | Critical | Success (Tier 2+) | Tier 3 or Critical |
|---|---|---|---|---|---|---|
| -1 | 78% | 20% | 2% | 0% | 22% | 2% |
| +0 | 72% | 25% | 3% | 0% | 28% | 3% |
| +1 | 65% | 31% | 4% | 0% | 35% | 5% |
| +2 | 57% | 37% | 7% | 0% | 43% | 7% |
| +3 | 48% | 42% | 9% | 0% | 52% | 9% |
| +4 | 40% | 47% | 13% | 0% | 60% | 13% |
| +5 | 32% | 51% | 17% | 0% | 68% | 17% |
| +6 | 24% | 54% | 22% | 0% | 76% | 22% |
| +7 | 17% | 55% | 28% | 0% | 83% | 28% |
| +8 | 11% | 54% | 35% | 1% | 89% | 35% |
| +9 | 6% | 51% | 43% | 1% | 94% | 43% |
| +10 | 2% | 47% | 51% | 1% | 98% | 52% |

**Normal roll, by DC: success / Tier 3 or Critical**

| Total | DC 11 | DC 13 | DC 15 | DC 17 | DC 19 | DC 21 | DC 23 |
|---|---|---|---|---|---|---|---|
| -1 | 65% / 23% | 51% / 17% | 40% / 12% | 30% / 9% | 23% / 7% | 18% / 4% | 16% / 2% |
| +0 | 72% / 27% | 58% / 19% | 45% / 14% | 35% / 10% | 27% / 7% | 21% / 5% | 17% / 3% |
| +1 | 78% / 32% | 65% / 23% | 51% / 17% | 40% / 12% | 30% / 9% | 23% / 7% | 18% / 4% |
| +2 | 83% / 37% | 72% / 27% | 58% / 19% | 45% / 14% | 35% / 10% | 27% / 7% | 21% / 5% |
| +3 | 88% / 43% | 78% / 32% | 65% / 23% | 51% / 17% | 40% / 12% | 30% / 9% | 23% / 7% |
| +4 | 92% / 49% | 83% / 37% | 72% / 27% | 58% / 19% | 45% / 14% | 35% / 10% | 27% / 7% |
| +5 | 94% / 57% | 88% / 43% | 78% / 32% | 65% / 23% | 51% / 17% | 40% / 12% | 30% / 9% |
| +6 | 97% / 64% | 92% / 49% | 83% / 37% | 72% / 27% | 58% / 19% | 45% / 14% | 35% / 10% |
| +7 | 99% / 72% | 94% / 57% | 88% / 43% | 78% / 32% | 65% / 23% | 51% / 17% | 40% / 12% |
| +8 | 100% / 77% | 97% / 64% | 92% / 49% | 83% / 37% | 72% / 27% | 58% / 19% | 45% / 14% |
| +9 | 100% / 83% | 99% / 72% | 94% / 57% | 88% / 43% | 78% / 32% | 65% / 23% | 51% / 17% |
| +10 | 100% / 88% | 100% / 77% | 97% / 64% | 92% / 49% | 83% / 37% | 72% / 27% | 58% / 19% |

**Three facts from these tables**

- **One point is worth about 4 to 7 points of success** (7 near an even chance, 4 near the top), and about 4 to 7 points of Tier 3.
- **Doubles are a floor.** Any roll that is not Doomed succeeds at least 8.5% of the time at any DC (Doubles lift Tier 1 to Tier 2). An untrained +0 still succeeds 21% of the time at DC 21. A higher DC never closes a door; Doomed nearly does.
- **Favored and Doomed are bigger than the whole skill track.** At DC 13, Doomed costs a +0 character as much as a -5 (28% against 30%), and a +6 character as much as a -3 (76%). Favored is worth about +5 to a +0 character at DC 17 and about +2.5 to a +6. So "the scornful creature makes it Doomed" is a far heavier hand than "the DC goes up by 2".

## 2. What a level 1 character looks like (the inputs)

The four playtest PCs (`foundry/twod12/tools/content.mjs`): Aveline Body 1, Mind 0, Appeal 2, Instinct 1; Durgan 2, 2, -1, 1; Sylwen -1, 1, 2, 2; Kaela 2, 0, 1, 1. So: **best Attribute +2** for all four (species +1 and class +1 on the same one), second +1 or +2, worst 0 or -1. The party has a +2 in every Attribute. Attributes never grow, so a total grows only through skill points.

Three characters are followed:

- **The specialist:** best Attribute (+2) + the most points the cap allows. When the GM names the skill's other Attribute, take 1 to 3 off.
- **The second skill:** a skill with a point or two, on a +1 Attribute.
- **Untrained:** no points, a +0 Attribute (+0 total; -1 on the worst Attribute).

**What each total means** (normal roll; the Routine reach is 11 + total):

| Total | Routine reach | DC 13: success / Tier 3 | DC 17: success / Tier 3 | DC 21: success / Tier 3 |
|---|---|---|---|---|
| +0 | DC 11 | 58% / 19% | 35% / 10% | 21% / 5% |
| +1 | DC 12 | 65% / 23% | 40% / 12% | 23% / 7% |
| +2 | DC 13 | 72% / 27% | 45% / 14% | 27% / 7% |
| +3 | DC 14 | 78% / 32% | 51% / 17% | 30% / 9% |
| +4 | DC 15 | 83% / 37% | 58% / 19% | 35% / 10% |
| +5 | DC 16 | 88% / 43% | 65% / 23% | 40% / 12% |
| +6 | DC 17 | 92% / 49% | 72% / 27% | 45% / 14% |

## 3. The directions

| # | Direction | Points at levels 1 / 4 / 8 / 12 / 15 | Cap at levels 1 / 4 / 8 / 12 / 15 |
|---|---|---|---|
| 1 | Claude's proposal | 4 / 5 / 7 / 9 / 11 | +2 / +3 / +4 / +4 / +4 |
| 2 | Cap +3 forever | 4 / 5 / 7 / 9 / 11 | +2 / +3 / +3 / +3 / +3 |
| 3 | Slow raises (levels 3, 7, 11, 15) | 4 / 5 / 6 / 7 / 8 | +2 / +3 / +4 / +4 / +4 |
| 4 | 2 points at level 1 (no skill above +1) | 2 / 3 / 5 / 7 / 9 | +1 / +3 / +4 / +4 / +4 |
| 5 | Never above +2 | 4 / 5 / 7 / 9 / 11 | +2 / +2 / +2 / +2 / +2 |
| 6 | **Mine: the proposal, +4 only from level 12** | 4 / 5 / 7 / 9 / 11 | +2 / +3 / +3 / +4 / +4 |
| 7 | Mine: 6 with 3 points at level 1 | 3 / 4 / 6 / 8 / 10 | +2 / +3 / +3 / +4 / +4 |

**The totals, at levels 1 / 4 / 8 / 12 / 15** (look each one up in the table above):

| # | Specialist | Second skill | Untrained | Skills a typical PC has points in | Party's Lead Check, typical party [model] | Party's Lead Check, planned party [model] | Skills the planned party leads at +5 or more, of 12 [model] |
|---|---|---|---|---|---|---|---|
| 1 | +4 / +5 / +6 / +6 / +6 | +2 / +2 / +2 / +3 / +3 | +0 | 3 / 3 / 4 / 5 / 5 | +2.9 / +3.2 / +3.6 / +3.9 / +4.3 | +3.2 / +3.5 / +4.2 / +4.7 / +5.2 | 0 / 4 / 8 / 8 / 11 |
| 2 | +4 / +5 / +5 / +5 / +5 | +2 / +2 / +2 / +3 / +3 | +0 | 3 / 3 / 5 / 5 / 5 | +2.9 / +3.2 / +3.4 / +3.8 / +4.1 | +3.2 / +3.5 / +4.1 / +4.5 / +4.7 | 0 / 4 / 8 / 11 / 11 |
| 3 | +4 / +5 / +6 / +6 / +6 | +2 / +2 / +2 / +2 / +2 | +0 | 3 / 3 / 3 / 4 / 5 | +2.9 / +3.2 / +3.5 / +3.6 / +3.7 | +3.2 / +3.5 / +3.9 / +4.2 / +4.5 | 0 / 4 / 4 / 8 / 8 |
| 4 | +3 / +5 / +6 / +6 / +6 | +2 / +1 / +2 / +2 / +3 | +0 | 2 / 1 / 2 / 4 / 5 | +2.5 / +2.9 / +3.4 / +3.6 / +4.0 | +2.6 / +2.9 / +3.6 / +4.2 / +4.7 | 0 / 4 / 4 / 8 / 8 |
| 5 | +4 / +4 / +4 / +4 / +4 | +2 / +2 / +3 / +3 / +3 | +0 | 3 / 4 / 5 / 5 / 6 | +2.9 / +3.0 / +3.4 / +3.7 / +3.8 | +3.2 / +3.4 / +3.7 / +3.8 / +3.9 | 0 / 0 / 0 / 0 / 0 |
| 6 | +4 / +5 / +5 / +6 / +6 | +2 / +2 / +2 / +3 / +3 | +0 | 3 / 3 / 5 / 5 / 5 | +2.9 / +3.2 / +3.4 / +3.9 / +4.3 | +3.2 / +3.5 / +4.1 / +4.7 / +5.2 | 0 / 4 / 8 / 8 / 11 |
| 7 | +4 / +5 / +5 / +6 / +6 | +2 / +2 / +2 / +2 / +3 | +0 | 2 / 2 / 4 / 5 / 5 | +2.8 / +3.1 / +3.3 / +3.7 / +4.1 | +2.9 / +3.2 / +3.9 / +4.5 / +4.9 | 0 / 4 / 8 / 8 / 8 |

How the model reads: 12 skills, each of the six Attribute pairs used twice; the four playtest PCs' real Attributes. A **typical PC** takes one skill to the cap, puts 1 point in each of four more, then raises those. A **typical party** is four such PCs who do not plan together (their best skills often overlap). A **planned party** places every point where it raises the party's Lead numbers most. The Lead figure is the average over the 12 skills, with the GM naming the party's better Attribute of the pair two times in three. Direction 4's level 4 row shows the model's PC spending all 3 points on one skill.

## 4. The gap measures

| Measure | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
|---|---|---|---|---|---|---|---|
| Specialist's highest total | +6 | +5 | +6 | +6 | +4 | +6 | +6 |
| Level it is reached | 8 | 4 | 8 | 8 | 1 | 12 | 12 |
| Specialist over untrained, in points | 6 | 5 | 6 | 6 | 4 | 6 | 6 |
| The same gap, in success at DC 17 | 72% to 35% | 65% to 35% | 72% to 35% | 72% to 35% | 58% to 35% | 72% to 35% | 72% to 35% |
| Level a normal task (DC 13) passes 90% for the specialist | 8 | never (88%) | 8 | 8 | never (83%) | 12 | 12 |
| Level a hard task (DC 17) passes 90%, normal roll | never (72%) | never (65%) | never | never | never (58%) | never | never |
| The same, on a Favored roll | 8 (93%) | never (90% rounded, 89.6%) | 8 | 8 | never (86%) | 12 | 12 |
| Level the specialist does DC 17 as Routine | 8 | never (DC 16) | 8 | 8 | never (DC 15) | 12 | 12 |
| Specialist at DC 21, at the top | 45% | 40% | 45% | 45% | 35% | 45% | 45% |
| Points at level 15, against 12 skills | 11 | 11 | 8 | 9 | 11 | 11 | 10 |

**Dice against number.** The roll's standard deviation is 6.6 (mean 14.0). The widest gap any direction allows between two PCs is 7 (a +6 specialist beside a -1). That is about one standard deviation: the untrained PC out-rolls the specialist often, and still succeeds on a hard task one time in three. For scale, a d20 has a standard deviation of 5.8 and its games run gaps of 10 to 20. **2d12 with a +6 ceiling cannot produce the "don't bother rolling" gap.** What it does produce is the Routine reach, which is a flat promise and not a chance: that is where a cap of +4 is felt.

**Tension on hard tasks.** No direction makes DC 17 safe on a normal roll. The GM never has to reach for DC 21 to make a specialist sweat; at +6, DC 21 is already below a coin flip (45%). The pressure on the DC ladder comes from two places only: Routine (DC 17 with no threat stops being a roll at +6) and Favored (93% at DC 17 with +6).

## 5. Verdict

**Is direction 1 too generous? On chances, no. On pacing and breadth, a little.** Its top number (+6) is fine: 92% on normal tasks, 72% on hard ones, 45% on very hard ones is what an expert should feel like, and the dice stay in charge. The trouble is that it gets there at level 8 and then has seven levels in which a skill can only get wider, and that 11 points over 12 skills lets a planned party be near the top in almost everything by level 15.

**I would pick direction 6:** 4 points at level 1 (no skill above +2), 1 point at each odd level, and the cap **+2 in Stage 0, +3 in Stages 1 and 2, +4 from Stage 3 (level 12)**. It keeps both things Lucas liked (odd levels, the +2 / +3 / +4 steps). It costs the specialist 1 point for four levels (levels 8 to 11: 88% and 65% where direction 1 has 92% and 72%), keeps "hard without rolling" as a late-game mark of mastery, and leaves a depth step to look forward to in the last Stage. Direction 2 is the same thing without the last step, and is the safe choice if +6 ever feels too high in play. Direction 5 is too flat (the specialist never changes after level 1). Direction 3 fixes breadth but makes most levels empty, and Arts are meant to come with raises (A2). Direction 4 only delays level 1 by two levels.

**If breadth still feels like too much** after a playtest, direction 7 (3 points at level 1) is the smallest cut: it takes one trained skill from each PC at every level and nothing from the specialist. I would not start there: 4 points at level 1 gives a PC three skills they are good at out of twelve, which is not many.

**A DC ladder that fits direction 6** (every DC is 11 + a number; steps of 3 above normal, so one step is about one cap):

| Situation | DC | Untrained +0 | Second skill +2 | Specialist +4 (level 1) | Specialist +6 (level 12) | Routine for |
|---|---|---|---|---|---|---|
| Easy | 11 | 72% | 83% | 92% | 97% | everyone at +0 |
| Normal | 13 | 58% | 72% | 83% | 92% | a total of +2 |
| Hard | 16 | 40% | 51% | 65% | 78% | a total of +5 (a specialist from level 4) |
| Very hard | 19 | 27% | 35% | 45% | 58% | nobody |
| Extreme | 22 | 18% | 23% | 30% | 40% | nobody |

With the cap at +4 from level 12, a top specialist's Routine reach is DC 17, one above Hard and two below Very hard, so the ladder keeps a rung that is always rolled. A creature that dislikes the approach should mostly raise the DC one rung (about -14 to -20 points of success); Doomed is worth one to two rungs and removes Doubles, so it should be the rare, strong answer.

## 6. Assumptions

- A PC's best Attribute is +2 and the party has a +2 in every Attribute (true of the four playtest PCs; a species or class that allows +3 would move every "specialist" figure up by 1).
- 12 skills with evenly spread Attribute pairs; Knowledge is left out. The real list (K2's work) will change the party figures a little, not the specialist's.
- No Boons, Banes, Skill Talents or gear are counted. Each Boon is +1; if Skill Talents or tools ever hand out standing Boons, add them to the specialist before judging the ladder.
- Routine is read as decided: 11 + total meets the DC, no threat, no time pressure, Tier 2 at most.
- "Success" counts Doubles lifting a Tier 1 to Tier 2. "Tier 3" columns include Criticals. A Critical is Doubles on a Tier 3, a total 20 or more over the DC, or three matching dice on a Favored roll.
- A 12 on a Doomed or Favored die explodes before the two dice are kept (Chapter 1's step list).
- The party model's builds (section 3) are my guess at how players spend points; the planned party is an upper bound, the typical party a lower one.
