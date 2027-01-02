# The scale against the table: 17 logged fights (2027-01-02)

Second round of the strength run. It tests the model; it sets no price. All 17 fights are level 1, four PCs, two parties, 208 PC turns, played by Lucas alone. Logs: `book/ruler/logs/`, the fights of `exact/logs.json` (v0.0.606 to v0.1.23). Roster and old cards are a margin.

**±** is one standard error. Two apart is a hint, three is a finding. Uses inside a fight aren't independent, so the true errors are a little larger.

## The short answer

| Question | What play says | Verdict |
|---|---|---|
| Doomed Basic Attack = 0.63 to 0.68 of a full one | 0.62 ± 0.08 of the model's full one (30); 0.50 ± 0.07 of the full ones actually rolled | confirms, or a little lower |
| Cards deal what the tables say | every rolled card with 5 uses or more is within 2 errors but Vicious Swing (2.7 over, 5 uses); Burning Ground is under | confirms |
| 2 AP replaces 1.65 Basic Attacks | **about 1.1 to 1.2** in the turns where a 2 AP card was used | contradicts as an average |
| 3 AP replaces 2.25 | **about 1.4 to 1.9** | contradicts, weaker |
| Encounter: 20 to 35% of a PC's damage | Smite: **42%** pooled, 48 ± 4% in the fights where it was used, below the scale's worth | contradicts the criterion |
| Cards make fights easier than the score | taken is 0.82 ± 0.09 of the score; the newest seven fights 1.00 ± 0.16 | leans yes, can't tell how much |
| Fights last about 3 rounds | 3.4 ± 0.15; normal fights 3.2 ± 0.2 | confirms 3, no sign of 2.3 |
| Health doesn't come back in a fight | 19% of what was lost came back, 0.24 Rally Points a PC a fight | confirms Lucas |

## 1. Each card against the PC's own Basic Attack

**How it is counted.** Damage after Guard and Resistance, before overkill. A hit on a Minion counts the damage rolled, not the ticks. A Basic Attack that a Critical or a Charge gives belongs to its parent. "Useful" drops what fell past the creature's last Health.

**In Basic Attacks** divides by the tables' full Basic Attack with that PC's weapon (+2 against Defense 13): a fixed unit, free of that PC's luck. **Against their own** divides by the full Basic Attacks the same PC really rolled. It is noisier, and those rolls ran lucky.

The unit itself: 75 full Basic Attacks dealt 1.20 ± 0.08 units. The rolls' own Modifiers, Boons and Banes explain none of that. Dirty Fighting, Follow-Through and Vicious, and a run of Tier 3s (mostly Durgan's), do. 30 Doomed ones dealt 0.59 ± 0.08.

| Card | AP, Frequency | Uses | Dealt | Useful | Expected (this roll's odds) | In Basic Attacks: seen / tables | Against their own |
|---|---|---|---|---|---|---|---|
| Gap Thrust | 1, Round | 7 | 13.4 ± 3.6 | 12.3 | 9.3 | 1.79 ± 0.49 / 1.17 | 1.23 ± 0.36 |
| Raven's Beak | 1, Round | 6 | 13.0 ± 3.1 | 10.8 | 15.0 | 1.21 ± 0.29 / 1.40 | 0.76 ± 0.25 |
| Circling Shot | 1, Round | 3 | 5.3 ± 2.6 | 5.3 | 6.2 | 0.79 ± 0.38 / 0.96 | 0.95 ± 0.49 |
| Quick Shots | 2, Round | 16 | 10.6 ± 1.0 | 10.1 | 10.9 | 1.62 ± 0.15 / 1.68 | 1.89 ± 0.36 |
| Cheap Distraction | 2, Round | 5 | 14.8 ± 5.2 | 9.8 | 10.2 | 1.97 ± 0.69 / 1.36 | 1.36 ± 0.50 |
| Get Under Its Skin | 2, Round | 3 | 13.0 ± 1.0 | 13.0 | 9.4 | 1.73 ± 0.13 / 1.25 | 1.20 ± 0.17 |
| Darting Blade | 2, Round | 3 | 6.3 ± 2.2 | 6.3 | 6.3 | 0.85 ± 0.29 / 0.82 | 1.12 ± 0.43 |
| Vicious Swing | 2, Round | 5 | 28.4 ± 5.2 | 18.2 | 14.4 | 2.65 ± 0.48 / 1.32 | 1.66 ± 0.48 |
| Quick Shots | 3, Round | 10 | 15.9 ± 2.4 | 13.6 | 13.8 | 2.39 ± 0.35 / 2.13 | 2.82 ± 0.63 |
| Get Under Its Skin | 3, Round | 2 | 10.5 ± 2.5 | 10.5 | 9.4 | 1.40 ± 0.33 / 1.25 | 0.97 ± 0.26 |
| Smite | 2, Encounter | 11 | 15.5 ± 2.1 | 15.5 | 17.0 | 1.90 ± 0.26 / 2.12 | 1.58 ± 0.25 |
| Smite | 3, Encounter | 7 | 24.9 ± 3.3 | 21.9 | 20.9 | 2.89 ± 0.39 / 2.41 | 2.34 ± 0.36 |
| Drawing Light | 1, At-will | 8 | 4.4 ± 0.9 | 4.0 | 4.5 | 0.50 ± 0.10 / 0.60 | 0.41 ± 0.09 |

- Smite's 2.12 and 2.41 are higher than `cards-classes.md` (1.13 and 0.99) for two reasons: that table divides by two and three full Basic Attacks, and by a Longsword's. Here the weapon is mostly an Arming Sword or a Round Shield. Escalation is read as the round, plus 1 after the PC's Critical.
- Cheap Distraction at 3 AP was used once (8 damage).

**Spells,** whose users rarely make a Basic Attack (Kaela 3 times, the others never):

| Spell | AP | Uses | Dealt a use | Creatures a use | Expected at those creatures |
|---|---|---|---|---|---|
| Fire Bolt, without Stoke (7 of 23 Doomed) | 1 | 23 | 4.0 ± 0.6 | 1 | 4.7 |
| Fire Bolt with Stoke | 1 + 1 | 8 | 15.1 ± 4.2 | 1 | about 10 to 20, by stacks |
| Mind Needle | 1 | 7 | 7.0 ± 2.7 | 1 | 4.4 |
| Elemental Blast, all three cards | 1 | 19 | 6.2 | 1 | 5.3 |
| Blood Bloom | 2 | 20 | 8.2 ± 1.6 | 1.9 | 10.1 |
| Frays of Sleep | 2 | 12 | 9.0 ± 1.7 | 1 | 5.6 |
| Fault Line, 2 and 3 AP | 2 or 3 | 8 | 6.6 ± 1.3 | 1.5 | 6.2 |
| Burning Ground, 2 and 3 AP | 2 or 3 | 5 | 4.8 ± 0.6 | 1.2 | 7.2 |
| Heartfire | 2 | 4 | 16.8 | 1 to 2 | 8 to 17, by stacks |

- **An Area catches 1.7 creatures** (`facts`, 34 uses). The tables count two, so they price an Area about 15% high. Burning Ground caught 1.2 in five casts. Too few fights to change the two.
- Blood Bloom hit allies for 15 in 20 uses.

**By cell, damage only** (weapon cards together):

| Cell | Uses | Seen | Useful | Tables | The scale |
|---|---|---|---|---|---|
| Round 1 AP, Techniques | 16 | 1.39 ± 0.26 | 1.24 ± 0.25 | 1.21 | 1.1 to 1.35 |
| Round 2 AP | 32 | 1.77 ± 0.17 | 1.48 ± 0.10 | 1.45 | 1.6 to 1.9 |
| The same without Vicious Swing | 27 | 1.61 ± 0.16 | 1.44 ± 0.12 | 1.48 | |
| Round 3 AP | 13 | 2.13 ± 0.30 | 1.87 ± 0.28 | 1.94 | 2.4 to 2.7 |
| Encounter 2 AP (Smite) | 11 | 1.88 ± 0.23 | 1.88 | 2.12 | 2.5 |
| Encounter 3 AP (Smite) | 7 | 2.87 ± 0.29 | 2.54 ± 0.38 | 2.46 | 3.4 |

- **Overkill:** a Basic Attack loses 10% of its damage past a dead creature, a Round 2 AP card 16%, a 3 AP one 12%. Big hits lose a little more. One more reason against a high multiple.
- The effects of these cards (Dazed, Provoked, Hindered) aren't in any number here.

**Which cards changed since they were played.** I compared the card files at each fight's version with today's. No damage average moved by more than about half a point.

- **New dice only:** Fire Bolt's Tier 3, Mind Needle, Drawing Light, Elemental Blast (Fire), Fault Line, Frays of Sleep, Get Under Its Skin, Heat Haze.
- **Before v0.0.630:** Smite's 3 AP was a 1 AP add-on, not used in that fight. Before v0.0.718, Rebuke dealt 1d6! at 3 squares; it is 2 + 1d6! at 2 now.
- **Before v0.0.690:** Heckle cost 1R. It is 2R now.
- **Effects that changed:** Frays of Sleep (1d6 less became 3 less; Exhausted became Hindered and a Bane), Crooked Step (rewritten: its 5 uses say nothing of today's card), Stone Blood (0R to 1R after these fights).

## 2. Where 4 AP go

208 turns, 834 AP. In the two oldest logs the moving AP is what the log left unexplained.

| On | AP | Share | A turn |
|---|---|---|---|
| Round cards | 237 | 28% | 1.14 ± 0.08 |
| Moving | 191 | 23% | 0.92 ± 0.05 |
| Basic Attacks | 104 | 12% | 0.50 (full 0.36, Doomed 0.14) |
| Setup: Feint, Demoralize, Trip, Shove, Stoke, hexes, Judge | 91 | 11% | 0.44 ± 0.04 |
| At-will cards | 68 | 8% | 0.33 ± 0.04 |
| Encounter cards | 44 | 5% | 0.21 ± 0.05 |
| Reactions, taken from the next turn | 34 | 4% | 0.16 ± 0.03 |
| Healing and guarding | 23 | 3% | 0.11 ± 0.03 |
| Idle | 21 | 3% | 0.10 ± 0.03 |
| Charge | 14 | 2% | 0.07 |
| Stand, Shake Off, Break Free | 7 | 1% | 0.03 |

- **The usual turn has 3 AP left for acting** (104 of 208), then 2 (45) and 4 (47). One move a turn is the rule: 109 turns. Moving falls from 1.1 AP in round 1 to 0.7 in round 3.
- **Almost nobody makes three Basic Attacks.** Only 3 of 93 turns without a card of 2 AP or more had three Basic Attacks, 14 had two. The third and fourth AP go to setup, healing or a 1 AP card. The models' plain turn (1, then Doomed, then Doomed) is not how the game is played.
- 115 of 208 turns had a card of 2 AP or more. Only 4 turns had two.

### What a 2 or 3 AP card really replaces

1.65 is the worth of the **first** 2 AP of a turn. But a PC who plays the card keeps their other AP for a full first Basic Attack. So the card replaces the turn's **last** Strikes, the Doomed ones.

Two ways to count it. **By the rules:** the best Basic Attacks with the AP left after moving, with the card's AP and without, Doomed at 0.66. **By the table:** what weapon PCs dealt in turns without a big card, less what the rest of the turn dealt when they used one.

| AP left for acting | Uses, 2 AP | Replaced, by the rules | By the table |
|---|---|---|---|
| 2 | 16 | 1.66 | 1.48 ± 0.15 |
| 3 | 48 | 1.32 | 0.99 ± 0.21 |
| 4 | 31 | 0.66 | 0.6 ± 0.4 |
| **The mix played** | 96 | **1.15 to 1.17** | **about 1.1** |
| **3 AP cards** (3 left 13 times, 4 left 10) | 23 | **1.89** | **about 1.4** |

- "By the table" is a floor: turns without a big card held more Feints, Demoralizes and heals, whose worth isn't counted.
- **This goes against the README's "one who always moves or reacts needs up to 2 or more".** With one move, 2 AP replace 1.32. With two moves, 1.66. I find no turn where they replace 2.
- **So the scale's Round cells are generous, not tight.** With the turns really played, and the rest of the turn in Basic Attacks:

| A 2 AP Round card worth | Turn with it against the plain turn | | A 3 AP one worth | The same |
|---|---|---|---|---|
| 1.6 | +20% | | 2.4 | +22% |
| 1.75 | +26% | | 2.7 | +35% |
| 1.9 | +33% | | 3.0 | +48% |
| 2.0 (two full) | +38% | | 3.6 (1.2 times three full) | +74% |
| 2.2 (1.1 times two full) | +47% | | 3.3 (1.1 times three full) | +61% |
| 2.4 (1.2 times two full) | +56% | | | |
| 2.7 (1.35 times two full) | +70% | | | |

- **Reading:** 1.6 to 1.9 and 2.4 to 2.7 sit inside simulation A's criterion for a Round card (10 to 50%). Two full Basic Attacks also pass, and 10% over them just does. From about 15% over two full, and at 10% over three, it fails. This is Lucas's "2 AP must be paid for its commitment" in numbers: even at 1.6 the card pays 0.4 to 0.5 of a Basic Attack over what it replaces.
- **Dead and disrupted uses:** by the same logs a 2 AP Round card rolled Tier 1 in 5 of 32 uses, and Smite in 7 of 18. No PC card of 2 AP was lost to a Reaction that I could find, but the log has no line for it. The price of commitment can't be told.
- **Weapon PCs' whole turn:** 1.98 ± 0.09 Basic Attacks dealt, 1.77 ± 0.08 useful. The plain turn with the same AP would be 2.02 ± 0.04. So today's cards, setup included, have not raised damage over plain attacks.

## 3. Encounter cards

Only Smite can be read: 18 uses. Heat Haze was used once in 5 fights.

- **How often:** in 16 of 19 Paladin fights. Two fights had two uses, as a Tier 1 doesn't spend it. So it is not hoarded.
- **When:** round 1 twice, round 2 seven times, round 3 nine times. It grows with Escalation, so players wait. A card that doesn't grow may come earlier: can't tell.
- **Share:** 324 of the Paladins' 772 useful damage, **42%**; 48 ± 4% in the fights where it was used. Of the whole party's damage, all Encounter cards make 12%, Round cards 40%, Basic Attacks 29%, At-will cards 15%.
- **At the scale it would be about 49%.** Smite deals 1.9 and 2.5 useful; the scale asks 2.5 and 3.4. The README already has 34 to 40% at 2 AP over the 35% criterion. The table is worse, since a real Paladin spends much of the turn on moving, judging and protecting.
- **What that means:** either the 35% criterion is too strict, or an Encounter card of 2.5 and 3.4 must put a good part of its worth in effects. One class, one card: a warning, not a proof.

## 4. Length and Health lost

| Fights | Number | Taken | Score | Taken / score | Rounds |
|---|---|---|---|---|---|
| All | 17 | 42 ± 5% | 51 | 0.82 ± 0.09 | 3.4 ± 0.15 |
| Each line-up once | 8 | | | 0.81 ± 0.09 | |
| Score 45 or less (normal) | 9 | 36 ± 7% | 40 | 0.87 ± 0.15 | 3.2 ± 0.2 |
| Score over 45 | 8 | 49 ± 6% | 64 | 0.76 ± 0.08 | 3.6 ± 0.2 |
| First party | 12 | 47 ± 5% | 54 | 0.91 ± 0.10 | 3.2 ± 0.2 |
| Second party | 5 | 30 ± 9% | 46 | 0.62 ± 0.13 | 4.0 |
| The four fights, newest versions | 7 | 42 ± 7% | 42 | 1.00 ± 0.16 | 3.0 ± 0.2 |

- **"Cards make fights easier than the score" (37 to 27, so 0.73):** the logs give 0.82 ± 0.09. That is two errors under 1 and one over 0.73. They lean to "easier", and don't say by how much. The second party carries most of it.
- **It isn't proof about cards.** These parties hit like Arming Swords, not the Longswords the score fits, which should make fights harder. Enemies land 62% of their raw dice, which makes them easier. And section 2 finds that turns with today's cards dealt no more than plain attacks would. So the cards' damage is not what made them easier.
- **Rounds:** one fight of 17 ended in round 2, eight in round 3, eight in round 4. That is the models' Basic Attack party (3.1 to 3.4), as the cards played were below the scale. The warning of 2.3 rounds with full-strength cards isn't tested.
- **One fight swings a lot:** the same line-up took 16, 77 and 46%.

## 5. Health: kept off, healed, and what it is worth

**Kept off:** 103 of 1394 raw damage, **7%**; 6.1 ± 1.3 a fight.

| Source | Uses | AP | Kept off | An AP |
|---|---|---|---|---|
| Shield of Faith | 6 | 6 | 29 | 4.8 (the tables: 3.4 to 6.4) |
| Living Stone | 4 | 4 | 16 | 4, all of it used |
| Stone Blood (0R then) | 11 | 0 | 30 | 45% of its Guard was used |
| Lay On Hands, its Guard | 4 | 8 with the heal | 18 of 24 | |
| Armor's Resistance | | 0 | 10 | |

- Not in the log as damage kept off: Heckle's Doomed (9 uses), Banes, Provoked, Evades, and most of Frays of Sleep's 3 less.
- **Passed up:** Rebuke 40 times of 49, Slip Away 9 of 10, Heckle 10 of 19, Shield of Faith 4 of 10.

**Healed:** 246 Health in 17 fights, 14.5 ± 4.7 a fight, 8% of the party's Health and **19% of what was lost.** In 10 fights none came back.

- Nine Steel Yourself: 12 AP, 186 Health, 15.5 an AP. Four Lay On Hands at 2 AP: 60 Health and the Guard.
- 16 Rally Points for 68 PC fights: 0.24 a PC a fight. Losses were about 1.2 Rally Points a PC a fight, so most healing waits for the fight's end. This is Chapter 14's "about a Rally Point each".
- **1 AP gives 15 of your own Health, twice a Basic Attack's damage, and PCs still chose it in 9 turns of 208.** The AP isn't the cost: the Rally Point is. A heal that spends one is not free Health. A card that gives Health or keeps damage off **without** a Point gives something the day has no other source of.

**How much more a PC's Health is worth:** the party removed 2781 enemy Health and lost 1291. So each Health lost went with **2.2 enemy Health** (1.8 to 2.7 in 95% of resamples).

- **This backs Lucas: not 1 for 1.** It agrees with the 2.5 in the README's last section.
- **It is an average, not the price of the last point.** 1 more damage saves Health only when it ends a creature a turn sooner. Damage kept off always counts while the PC stands, and is worth most near a Down. One PC went Down in 17 fights; two more passed 100% taken and healed.
- **At 2 to 2.5, protective cards change most.** Shield of Faith's 4.8 kept off becomes 10 to 12 for 1R, over a full Basic Attack.

## 6. What Lucas said at the table

All of it is Lucas's own play; no other player is recorded. Few notes speak of strength, and none of a Frequency or an AP as a whole.

| Card or moment | His words | The numbers here |
|---|---|---|
| A big card's Tier 1 | "feels bad if it's an Encounter ability" (playtest 6, his impressions as noted) | Smite rolled it 7 times of 18; now Unfailing |
| Feint before an Encounter card | "almost necessary" (playtest 8) | the turn around the card matters to its worth |
| Rebuke | "triggers too much and feels like a bad Reaction [...] is it actually underperforming?" | 3.9 ± 0.9 a use, 9 uses, passed 40 times. Raised since |
| The Fighter before the redesign | "plays boring so far. Improving basic actions doesnt make an interesting class" | Vicious Swing was then the party's biggest card: **strong isn't fun** |
| Variable AP | the third AP buys "slightly" more, "the main thing is the extra effects" (playtest 24) | fits the scale's small step from 2 to 3 AP |
| Blood Bloom against 8 Goblins | "extremely on Kaela side [...] she has a strong AoE" | 1.9 creatures on average; that fight was the exception |
| Tirza on a wide map | "maybe even a tad bit more than she should" | Frays of Sleep 9.0 ± 1.7 for 5.6 expected: luck, in part |

He never said a 2 AP Round card felt weak for its cost.

## The cells

| Cell | Play |
|---|---|
| At-will 1 AP = 1 | **Supports** it as a target. At-will cards do 0.5 to 0.9 today, as the tables say |
| At-will 2 and 3 AP (1.65, 2.25) | No card. As "what those AP do" **contradicted**: 1.1 to 1.2 and 1.4 to 1.9 in the turns played |
| Round 1 AP, 1.1 to 1.35 | **Supports:** Techniques at 1.39 ± 0.26 were used and didn't bend a fight |
| Round 2 AP, 1.6 to 1.9 | **Supports,** and nearer 1.6 than 1.9. About 15% or more over two full fails the 50% criterion |
| Round 3 AP, 2.4 to 2.7 | **Leans to support;** 13 uses, all under it |
| Encounter 1 AP, 1.7 | **Can't judge:** one use |
| Encounter 2 AP, 2.5 | **Warns:** at 1.9 the card is already 42% of its user's damage |
| Encounter 3 AP, 3.4 | **Warns,** as above, on 7 uses |
| Daily, all | **Can't judge:** never played |
| Reactions and Turn cards | **Can't price.** 19 uses (Rebuke, Shield of Faith, Living Stone) show 4 to 5 Health an AP |

## What is exact, modelled and guessed

- **Exact:** the counts, AP and damage in the logs, and the cards compared across versions.
- **Modelled:** the expected damage a roll (Foundry's own odds, today's dice; my count of the unit matches the Ruler's within 0.05), "replaced, by the rules", the gains at each multiple.
- **Guessed:** the weapons in logs before v0.0.984, which don't name them (Hunting Bow and Arming Sword, from the dice), Escalation by round, and in the six oldest logs, which Action a damage line belongs to (by target and order).
- **To learn more:** a fight where a Paladin has no Smite; a Daily of any kind; a log line for a disrupted Action.
