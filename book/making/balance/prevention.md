# What a point of Health is worth (2027-01-02)

**State: a proposal. Lucas decides.** The question: how many points of damage dealt is 1 point of damage kept off a PC worth, and 1 point healed?

## The answer

**1 point surely kept off a PC is worth 2 points of damage dealt** (1.5 to 3). Lucas is right that it isn't 1 for 1.

| What | In damage dealt | Range |
|---|---|---|
| 1 point kept off a PC, once it is really used | **2** | 1.5 (Deadly) to 3 (Easy, or a party with strong cards) |
| 1 point healed that costs no Rally Point | **1.5** | 1 to 2; about 2.5 for one that raises a Down ally (the fight's Health and losing only) |
| 1 point healed by a Rally Point | no price a point | see way C |
| Damage moved from one PC to another | **0** | only the part that vanishes counts |
| A Reaction that can stop an ally's fall | add **10** a use | 5 to 25, a guess |
| 1 point an enemy heals or keeps off | **1** | exact: it cancels 1 point of PC damage |

**The rule for pricing:** first count the points really kept off, then double.

1. **Used after the damage is known** (Stone Aegis, Shield of Faith): all of it, but never more than the blow. A Standard's blow that lands is 10 (Basic attack) or 18 (Round Action).
2. **Used before the roll** (Interpose): times 72%, the chance a Standard's attack lands.
3. **Guard given ahead,** each round: 30% of it is used on any one ally in a Normal fight, 45% on a front-liner, 40% in a Deadly one. Guard gained as the blow lands: all of it.
4. **The moment never came:** no AP was spent. Say it beside the price; don't take it off.
5. **The blow is smaller, the ally isn't hit, Guard ends unused:** these are in steps 1 to 3. Never take them off twice.

## Way A: exact

**From the Encounter Score.** A party's Health lost is (T² + Q) ÷ (2 × N²). Kill one enemy at a time, and its slope is:

> 1 damage dealt saves 0.91 × (the CV still standing, in hundreds) ÷ (the number of PCs) Health.

0.91 is a PC's Health over a Standard's, 45.5 ÷ 50. For four PCs:

| Standards standing | 1 damage saves | 1 kept off is worth |
|---|---|---|
| 4 (a Deadly fight's start) | 0.91 | 1.1 |
| 3 (a Normal fight's start) | 0.68 | 1.5 |
| 2 | 0.46 | 2.2 |
| 1 (the end of any fight) | 0.23 | 4.4 |

- **Average over the fight:** Easy 2.9, Normal **2.2**, Deadly 1.8. Two Elites: 1.5 (the formula charges them more).
- **It doesn't depend on today's creatures or on four PCs:** the same score gives about the same answer for any party size. It does need a PC's and a Standard's Health and damage to grow together at later Stages.
- **Dealing is best early, keeping off is best late.** Late is also when PCs are low.

**From turns removed.** The Ruler's own count (`exact/lineup.mjs`), each enemy given 10 less Health. Average over the fight (first enemy to last):

| Line-up | 4 Longswords | 4 Arming Swords | 4 Hunting Bows |
|---|---|---|---|
| 2 Standards | 3.8 (2.8 to 5.6) | 2.7 (2.3 to 3.4) | 3.4 (2.8 to 4.2) |
| 3 Standards | 2.9 (1.9 to 5.6) | 2.3 (1.5 to 5.1) | 1.8 (1.3 to 3.5) |
| An Elite and a Standard | 4.4 | 4.2 | 2.9 |
| 3 Standards and a Grunt | 2.7 | 2.1 | 1.7 |
| 4 Standards | 2.4 (1.5 to 5.9) | 1.8 (1.2 to 4.6) | 1.5 (0.9 to 3.8) |
| 2 Elites | 4.2 | 2.8 | 2.4 |

The stronger the party hits, the less each point dealt saves, so the more a point kept off is worth.

**From Chapter 14's own pricing.** It sets X more damage against a creature's damage in a fight, and Y more Health against its Health. So 1 point a Standard deals equals 50 ÷ 26 = **1.9** of its Health. An Elite 99 ÷ 58 = 1.7. A Grunt 24 ÷ 21 = 1.1. The book already says about 2.

**Where the Ruler's 2.5 comes from** (`conditions.mjs`, `exchange`): (3 + 1) ÷ 2 Standards standing × 20.3 raw damage a turn ÷ 100.8 for four Longswords = 0.40 Health a point, so 2.5. The sum is right. It is high for a party that isn't four Longswords: with mixed weapons it is about 2.2.

## Way B: a simulation of mine

Modelled: four PCs (two Longswords, an Arming Sword, a Hunting Bow), 2 or 3 Strikes a turn, later ones Doomed. Standards use a Round Action and one or two Basic attacks; 78% of their attacks count, which brings them near the book's 17 a turn. They take a random PC. A Down PC stays out. One PC each round deals 5 more, or keeps up to 5 off one blow on an ally. 320,000 fights a row. The fights cost 22, 40, 47 and 64% of the party's Health, against scores of 19, 38, 48 and 63.

What **1 point used** is worth, in points dealt (overkill counted):

| Fight | Equal Health lost | Equal chance of a Down | Equal chance of losing |
|---|---|---|---|
| Easy, 2 Standards | 3.3 | 3.1 | never lost |
| Normal, 3 Standards | **2.2** | 2.6 | 1.5 |
| Normal, PCs deal 35% more (cards) | 2.9 | 2.9 | 1.8 |
| Normal, an Elite and a Standard | 3.5 | about 8, noisy | 1.8 |
| Hard, 3 Standards and a Grunt | 1.9 | 2.2 | 1.3 |
| Deadly, 4 Standards | 1.7 | 2.1 | 1.3 |
| Deadly, half the turns aimed at the lowest PC | 1.4 | 1.4 | 1.2 |

- **In a fight the party could lose, it falls toward 1.** Only damage ends a fight. This is the best argument against going over 2.
- **What is wasted:** of 5 points offered each round on any ally, 63% are used in a Normal fight, 56% in an Easy one, 67% in a Deadly one. **Per point offered,** it is only 1.2 to 1.9.
- **Guard 3 each round on one ally:** 30% used (Normal), 39% (Deadly), 45% on an ally who draws extra attacks. So a point of Guard offered is worth 0.6 to 1.
- **Healing 5 each round:** the same for Health lost (2.2 in a Normal fight), but less against a Down (1.3) and against losing (0.8).
- **Points that go only to a blow that would drop an ally** are worth 5 to 10 each against a Down, 3 to 5 against losing. 8 points are enough for 6 of 10 such blows.

## Way C: Rally Points, Wounds and a five-fight day

- **A Rally Point heals about 16 Health** (a third). At 2 that is 32 damage, three to four Basic Attacks. It is a stock for the whole road, not a 1 AP Action, so Steel Yourself's AP cost says nothing about what Health is worth.
- **A PC has 6 to 8 of them** (Rally 5 to 7, plus 1): about 2 to 2½ more Health Pools between two Rests. **So healing isn't rare in amount.** It is rare in the fight: each one costs AP there. A Rest or a rough Rest brings them back.
- **The model day** (two Easy, two Normal, one Hard; 7 Rally Points; healing between fights): about 4 used a PC, 3 falls in the party a day, each a Wound, 14 to 21% of days lost. Too harsh in one way: nobody Tends a Down ally in the fight.
- **1 point kept off, over that day:** 2.3 to 2.5 for falls and Wounds, 1.5 to 1.7 for losing the day. With only 4 Rally Points: 2.3 and 1.7 to 1.8. **Scarcer healing barely moves it,** because a point dealt saves the same scarce Health.
- **Using a Rally Point in the fight instead of after** buys fewer falls only (about 0.1 to 0.2 each), worth about 12 to 16 damage by that measure.

So Lucas's conclusion holds, but the reason is another: **an enemy's Health is cheap.** About two points of it must go to save one of ours.

## Way D: other games (from `book/research/`)

- **They don't give a number for this.** D&D 4e's Swordmage keeps 5 + Constitution (about 8) off an ally, about one At-will's hit (9.0), so point for point near 1. Pathfinder 2e keeps off 2 + level, or a shield's 3 to 5.
- **They brake it instead** (`reactions.md`): 4e's are Encounter or Daily, Draw Steel's are one a round, nobody gives it free every turn. Players said of the Swordmage that one enemy is "completely useless". That fits prevention being worth more than its points.
- **Guard against healing:** forum posts put temporary hit points at two thirds of a heal (`escalation-and-guard.md`). My 45% for a front-liner's Guard is lower; it is refreshed each round and doesn't stack.

## The ways side by side

| Way | Normal fight | Range |
|---|---|---|
| The Encounter Score's slope | 2.2 | 1.5 at the start, 4.4 at the end |
| Turns removed, by weapon | 1.8 to 2.9 | 0.9 to 6 |
| Chapter 14's creature prices | 1.9 | 1.1 to 1.9 |
| Simulation: Health / a Down / losing | 2.2 / 2.6 / 1.5 | 1.2 to 3.5 |
| The five-fight day: falls / losing | 2.3 / 1.6 | 1.5 to 2.5 |

**Why 2 and not 2.5:** the middle of these is 2.2, and losing the fight, the thing that matters most, says 1.5. **Why not 1:** no way gives 1, except losing a fight that is already Deadly.

## The eight cards

In Basic Attacks for the whole use. The unit is the one of the strength run's tables: 8.5 adjacent, 7.6 at 2 to 6 squares, 6.8 farther. Low is the least kept off at 1.5, high the most at 3: a ceiling. Surge isn't taken off. The bands are the proposed ones.

| Card | Cost | Kept off: least / middle / most | At 1 for 1 | **At 2** | Low to high | Band |
|---|---|---|---|---|---|---|
| Stone Aegis | 1R, Round, 1 Surge | 4.4 / 4.8 / 5 | 0.63 | **1.26** | 0.9 to 2.2 | 1.1 to 1.35: **in** |
| Death's Reprieve | 2R, Round, 1 Surge | 7.8 / 7.8 / 8 | 1.15 | **2.3,** and 3.8 with the fall | 1.7 to 5 | 1.6 to 1.9: **over** |
| Root Anchor, the cast | 2 AP, Round | 1.8 / 3 / 6 | 0.45 | **0.85** | 0.35 to 2.6 | 1.6 to 1.9: **under** |
| Mirror Flicker | 2R, Round, 1 Surge | 1.9 / 4.2 / 6.3 | 0.55 | **1.1** | 0.4 to 2.5 | 1.6 to 1.9: **under** |
| Interpose | 1R, Round, 1 Surge | 2.1 / 2.2 / 3 | 0.3 | **0.6,** or 1.9 to stop a fall | 0.4 to 1.2 | 1.1 to 1.35: **under,** unless it stops a fall |
| Bear the Blow | 1R, Turn | 2.2 / 3 / 3 | 0.35 | **0.7,** or 1.9 to stop a fall | 0.4 to 1.1 | none for Turn |
| Living Stone (Interrupt) | 1R, Encounter | 2.8 / 3.8 / 4 | 0.45 | **0.9** | 0.5 to 1.4 | 1.7: **under, about half** |
| Shield of Faith | 1R, Turn | 4.75 / 7.5 / 11.7 | 1.15 | **2.2** | 0.9 to 5.5 | none for Turn; **well over** a Round card's 1.35 |

- **Shield of Faith** is used once the damage is known, so a landing blow counts: half of a Basic attack is 4.75, of a Round Action 8.8. `cards-classes.md` counted the misses too (3.4 and 6.4), so its 0.97 is low. Here 7.5 is my guess at the mix; its Provoked 1 is 1.5 more, not doubled. It is the card to look at first.
- **Root Anchor:** each later AP keeps about 1.5 to 2 off: 0.4 to 0.5 of a Basic Attack. Its Steadiness and Boon are 0.5 in the middle.
- **Living Stone:** the Difficult Terrain has no price. Its passive (+1 Armor Defense) isn't in this row.
- **Death's Reprieve** has a rare moment: about once in three Normal fights, once in two Hard ones. In 4 of 10 uses the ally falls anyway.
- **Frays of Sleep, Lay On Hands, Shield Wall, Second Wind, Raise Shield** and the like need the same count: their points kept off, doubled.

## Conditions that lower an enemy's damage

**Don't double the Ruler's prices.** `cli.mjs conditions`, "On a creature", is already in PC damage: it divided the Health saved by 0.40. Pressed 1 and Daunted at 1.3 to 7 are finished prices. Doubling them would count it twice.

**The mix today is uneven.** In one card's sum, points kept off count 1 for 1 while the Ruler's range for a rider is already at 2.5. Shield of Faith has both. With points kept off at 2, both sides of the sum are on one scale.

**Chapter 14's table is on the other scale.** Its "an AP a PC loses is worth about 3" and "a Boon on an enemy's attack about 1" are in Health of PCs:

| | On a PC, in Health | On a creature, in PC damage |
|---|---|---|
| Dazed or Slowed 1 | 0 to 2.8 (the book: 3) | 2.2 to 17.9 |
| Pressed 1, Daunted | 1.0 to 1.1 (used today: 1.5) | 1.3 to 7.0, middle 3 |
| Vulnerable 1 | 1.4 to 5.7 (the book: 3) | 2.7 to 10.7 |

**This runs into a decision, so said plainly.** Lucas decided that a condition has one price on a creature or a PC. By these numbers that isn't true for the ones that weaken the victim: Pressed, Daunted, Dazed, Slowed, Provoked and Staggered are worth two to three times more on a creature. One price of 1.5 for Pressed is a fair middle between 1 and 3, no more. Vulnerable on a creature is damage dealt: it is never doubled.

Two ways to go on:

1. **Keep one price** (simple). Then a protective Reaction at 2 looks better than a weakening rider by about double. Know it when comparing them.
2. **Keep the table, and double those six only on a player's card** (Pressed 1 is 3, Dazed 1 is 6), never the Ruler's numbers. This is what the math says.

## An enemy's healing or prevention

Not the same number. 1 point an enemy heals or keeps off cancels exactly 1 point of PC damage: **1**. Seen from the creature's card, it is about half a point of the damage they deal. Chapter 14 already does this (Y over their Health, X over their damage), so **add nothing there**. A PC's Action that stops an enemy's healing is worth the points stopped, 1 for 1.

## What is exact, modelled, or a guess

- **Exact:** the score's slope, the Ruler's count, the odds and points on a Standard's blow, an enemy's healing at 1.
- **Modelled:** the simulation, the day, the shares of Guard used. No map, no conditions, no Tend, and damage isn't split into Vigor, Resolve and Grit. The chance of losing a Normal fight is about 1%, so that column is the least sure.
- **A guess:** the 10 for a stopped fall, the 7.5 for Shield of Faith, Root Anchor's 3.
- **If accepted:** `numbers.md`, line 11, becomes "2 for 1, counted on the points really kept off".
- **The code** is in the session's scratchpad (`simD/`), not in the repository.
