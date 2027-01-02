import re
S='/tmp/claude-0/s/131680273927/scratchpad/simB/'
def inc(f,drop=None,bump=True):
    t=open(S+f).read().strip('\n')
    if drop: t='\n'.join(l for l in t.split('\n') if not re.search(drop,l))
    if bump: t=t.replace('\n## ','\n### ');t=('#'+t) if t.startswith('## ') else t
    return t
odd=r'\| (1\.25|1\.75|2\.25|2\.75|3\.25) \|'
doc=f'''# The strength run: simulation B (2027-01-02)

An independent fight simulator, written from `book/rules-src/` and `book/making/numbers.md` alone. It did not read the Ruler's code or the other simulation. The code is in the session's scratchpad (`simB/sim.mjs`, `q1.mjs`, `q2.mjs`, `q3.mjs`); each run takes under 25 seconds. Nothing in the book, the cards or the Ruler was edited.

**Every "±" is one standard error of the mean.** Differences smaller than about three of them are noise.

## The short answer

- **The fight is short when counted in Basic Attacks.** A normal fight is 150 Health for four PCs. At the table a PC lands 12.5 to 13 a turn, so a PC's whole fight is about 6 Basic Attacks of damage. Every answer below follows from that.
- **A Round card beats plain Basic Attacks far below m 1.** Fight break-even: m 0.66 at 1 AP, 0.60 at 2 AP, 0.69 at 3 AP. The Basic Attacks it replaces are Doomed ones (worth 0.63 to 0.68 of a full one), or nothing at all when the 3-Strike limit leaves an AP idle.
- **At "10 to 35% over two full Basic Attacks", a 2 AP Round card that is all damage adds 38 to 55% to a PC's damage every turn.** Alone it takes the normal fight from 38% of the party's Health to 25 to 28%, and from 3.4 rounds to 2.3 to 2.5. That is more than any single Encounter card does. It only fits the book's bands if a large part of the 10 to 35% is effects, as it is on today's cards.
- **Encounter, the range that passes my criteria:** 1 AP m 1.4 to 2.0; 2 AP m 1.0 to 1.25 (1.5 is the edge); 3 AP m 1.0 to 1.25 on every test but the share of damage, which no 3 AP card passes.
- **Daily:** 1 AP m 2.0 to 3.0; 2 AP m 2.0 to 2.25 (2.5 fails two tests); 3 AP m 1.5 to 1.75.
- **So the sweet spot in m falls as AP rise,** if the unit is "that many full Basic Attacks". One number for every AP cost (1.5 for an Encounter, 2 for a Daily) is right at 2 AP for the Daily, at the top edge at 2 AP for the Encounter, weak at 1 AP and too strong at 3 AP.

## The model

**Exact, from the rules (checked below):**

- **The roll:** 2d12 with exploding 12s; Tiers; Doubles; Criticals (Doubles on a Tier 3, or 20 over the DC); Doomed as 3d12 keep the two lowest with no Doubles; exploding damage dice; Modifier +2 against Defense 13.
- **The Basic Attack card:** Tier 1 1d4!, Tier 2 1[W] + [Mod], Tier 3 1[W] + 1[D] + [Mod], Critical + 1d10!.
- **The turn:** 4 AP; at most 3 Strikes; the second and third At-will Strike Doomed. A Round card is a Strike but not At-will, so it takes no Doomed and gives none.
- **The ranks of Chapter 14:** Health 24 / 50 / 99, a Minion's 3 ticks and the Tier that removes them, 3 or 4 AP, their Basic attacks and Round Actions, the Elite's Encounter Action as 15 / 23.5 to each of two PCs.
- **The order:** the zipper Initiative with empty places and squads of two Minions.
- **Rally Points:** 6 a PC, a third of Health each, Steel Yourself 1 AP once a round.

**Checks against the book:**

```
{open(S+'verify.out').read().split(chr(10)+'easy')[0]}
```

`numbers.md` says 28 / 45 / 27, Doomed 57 / 37 / 7, a Critical 1 in 22, Basic Attacks 11.2 and 8.5, Doomed 7.0 and 5.6, and the Ruler prints 25.18 for three Longsword attacks. All match.

**Modelled (my choices):**

- **The party:** Longsword, Arming Sword, Recurve Bow, Arming Sword; 45 Health each, one pool (Vigor, Resolve and Grit are not split; a PC at 0 is out of the fight).
- **A card of strength m and n AP** averages m x n x one full Basic Attack with the PC's own weapon. Tier 1 deals 0, Tier 3 deals 1.6 times Tier 2, each use varies 25% up or down, no Critical row. All of m is damage to one creature: a condition, range or a second target is not modelled, so every m here is "damage and effects together, as if all of it were damage".
- **Moving:** each PC turn loses 0, 1 or 2 AP to moving with chances 37 / 46 / 17% (the logs: 0.8 AP, 63% of turns). Enemies 25 / 55 / 20%. A melee PC whose target drops pays 1 AP half the time to reach the next.
- **Choosing:** a PC plays the turn with the highest expected damage (so a strong card is used at the first chance); "held" means not before round 3. An Encounter or Daily card goes to the fullest enemy when the focus target has less Health left than the card's Tier 2.
- **Focus and spread:** PCs focus the enemy with the least Health left; each enemy picks a random PC and stays on them (the book's normal fight). Both are reversed in variants.
- **Calibration, two numbers.** PC damage is multiplied by 0.75 and enemy damage by 0.60 for all that is not modelled (Guard, Cover, Resistance, turns with no one in reach, Actions that deal no damage). They were set with PCs who only make Basic Attacks, because today's cards deal about a Basic Attack in damage. Result: 13.0 a PC turn (the logs: 12.5), a Standard 11.7 a turn (the logs 9.4; 62% of the Ruler's 20.3 would be 12.6), and the table below.

| Line-up | Book's score | Sim, Health lost % | Rounds |
|---|---|---|---|
| 2 Standards (easy) | 19 | 20.1 | 2.3 |
| 2 Standards, 2 Grunts | 36 | 35.4 | 3.4 |
| 3 Standards (normal) | 38 | 38.6 | 3.4 |
| An Elite and a Standard | 44 | 30.5 | 3.2 |
| 3 Standards and a Grunt (hard) | 48 | 48.2 | 4.0 |
| 4 Standards (deadly) | 63 | 64.0 | 4.7 |
| An Elite, 2 Grunts, 3 Minions | 62 | 35.8 | 3.9 |
| 2 Elites | 75 | 46.9 | 4.2 |

The Standard and Grunt line-ups land on the book's score and on "3 to 4 rounds". **The Elite line-ups come out far below their score** (44 against 30, 75 against 47): in this model an Elite is a Standard's damage with twice the Health and one Encounter Action, and the Q term of the score is not earned. That is outside this run's question; it is flagged, not explored.

**Not modelled:** the map, Reactions, Charge, Guard as such, conditions, Areas, Escalation and Momentum, Wounds, Desperate and Dying, a disrupted Action, NPC Criticals. The factor 0.75 does not touch a Minion's ticks.

**A guess:** the 50% chance of paying 1 AP to change target, and the move chances for enemies.

## The criteria, set before the sweeps were read

**Encounter, "clearly the best moment":** (E1) the turn it is used in lands at least 1.4 times the PC's other turns.
**Encounter, "doesn't decide the fight alone":** (E2) it is at most 35% of the PC's damage in a normal or hard fight (50% for two cards together); (E3) one use drops a fresh Standard at most 1 time in 10, at the table; (E4) at most 20% of it is overkill; (E5) it moves the fight less than one band: at most 10 points of party Health.

**Daily, "the best moment of the day":** (D1) its turn lands at least 2 times a plain turn and 1.25 times the Encounter card's turn.
**Daily, "doesn't decide it alone":** (D2) one use drops a fresh Standard at most 1 time in 3, at the table; (D3) the hard fight it is used in stays harder than a normal fight without it; (D4) what a Rest before every fight gains through the Daily stays at or under 5 points of party Health a fight (25 a day).

They are mine. Moving E2 from 35% to 50% moves the 2 AP Encounter ceiling from 1.25 to 1.5; it is the criterion the answer is most sensitive to.

## 1. The Round card

{inc('q1.out')}

**Reading it.**

- **Beats plain Basic Attacks in the turn it is used:** a 1 AP card from m 0.63 to 0.68 (it replaces one Doomed attack). A 2 AP card from 0.33 with 4 AP left (one of the AP was idle), 0.66 with 3 AP left, 0.83 with 2. A 3 AP card from 0.44 with 4 AP left and 0.77 with 3.
- **Beats them over a whole fight, used whenever it can be paid:** m 0.66 at 1 AP, 0.60 at 2 AP, 0.69 at 3 AP (damage, rounds, Health lost and fights won all cross at the same m, within the errors). Won fights only move in the deadly fight: 98.6% plain; a 2 AP card at 0.6 gives 98.1%, at 1.0 gives 99.7%.
- **Used every round without a thought:** 1 AP from about m 0.85 (positive in every state of table B). 2 AP from about 0.85 to 0.9, except into a creature with 10 Health or less, where one big blow always loses to Basic Attacks (-2% at 10, -28% at 5, whatever m). 3 AP never: with 3 AP left it needs m 1.0 against a creature at 20 Health and loses 36% at 10 Health at any m.
- **At the decided band (m 1.1 to 1.35):** a 1 AP card adds 18 to 28% to a PC's fight damage; a 2 AP card 38 to 55%; a 3 AP card 37 to 55%. The normal fight drops from 38.5% of Health to 30 to 33% (1 AP) and 25 to 29% (2 and 3 AP).
- **A card that is not a Strike** (a spell) is outside the 3-Strike limit: with 4 AP left, a 1 AP one replaces nothing, so it adds at any m. Not simulated; it follows from table A.
- **"One activity, paid at once" is a real cost only against a wounded target** (table B) and in how often the whole turn is a miss: 28% of turns for a 3 AP card alone, against 9% for three Basic Attacks all at Tier 1 (and those still deal 1d4! each). On the averages of a fight it is small: the break-even m is no higher at 2 AP than at 1 AP.

## 2. The Encounter card

{inc('q2_drop.out')}

{inc('q2_main.out')}

**Columns.** Share: the card's part of the party's damage to Health (every PC has the card, so it is also a PC's share). Card turn / other turn: damage landed in the turn the card is used, over the PC's turns without it. Kills a use: how often the use drops its target. Saved: Health lost without the card minus with it. Held to round 3: the same fight when nobody uses the card before round 3, and how many of the cards get used at all.

{inc('q2_two.out',odd)}

{inc('q2_elite.out',odd)}

{inc('q2_kitb.out',odd)}

In kit B a "-" or 0 means the card is never the best use of the AP: the Round card at 2.4 Basic Attacks is stronger than an Encounter card at m 1.0.

{inc('q2_var.out')}

**Reading it.**

- **Share of a PC's fight damage (normal fight, one card):** 1 AP: 17% at m 1.0, 26% at 1.5, 35% at 2.0, 43% at 2.5. 2 AP: 34% at 1.0, 43% at 1.25, 51% at 1.5, 64% at 2.0, 72% at 2.5. 3 AP: 49% at 1.0, 66% at 1.5, 74% at 2.0. In the hard fight about 3 to 8 points less.
- **One use against a fresh creature, at the table:** a fresh Standard drops to a 2 AP Longsword card 8% of the time at m 1.5, 23% at 2.0, 45% at 2.5; to an Arming Sword 0%, 9%, 20%. On the dice as written (no Guard, Cover or the like) the Longsword is at 23%, 51%, 69%. A fresh Grunt drops to a 2 AP Longsword card 64% of the time at 1.5 and to any Tier 2 or 3 (72%) from 1.75. Half an Elite is the same 50 Health as a fresh Standard.
- **Overkill (normal fight):** under 5% for 1 AP at any m. 2 AP: 3% at 1.5, 8% at 2.0, 15% at 2.5. 3 AP: 12% at 1.5, 23% at 2.0, 34% at 2.5. If the card is thrown at the focus target whatever its Health (table J), a 2 AP card wastes 18 to 28%.
- **Rounds (normal fight, 3.4 without a card):** 1 AP: 3.0 at 1.5, 2.7 at 2.0. 2 AP: 3.0 at 1.0, 2.5 at 1.5, 2.2 at 2.0, 1.9 at 2.5. The book's "3 to 4 rounds" holds up to about 1 AP m 1.5 or 2 AP m 1.0.
- **Health lost against the bands:** the normal fight (38.4 with no card) goes to 32.1 / 29.0 (1 AP at 1.5 / 2.0), 28.0 / 23.2 (2 AP), 26.5 / 21.7 (3 AP). The Easy band starts at 25, so a 2 AP card at 2.0 turns the normal fight into an easy one. The hard fight (48.5) goes to 35.4 at 2 AP 1.5 and 29.6 at 2.0: a normal fight. The deadly fight (63.5) goes to 46.7 and 39.2.
- **Opening against holding:** opening is always better. Held to round 3, a 2 AP card at 1.5 saves 1.8 points in the normal fight against 10.4 when opened, and 42% of the cards are never used because the fight is over. In the hard fight: 3.4 against 13.1. The longer the fight, the smaller the loss from holding, but it never turns.
- **Two cards:** two 1 AP cards at m 1.5 are 52% of the damage of a normal fight; two 2 AP cards at 1.0 already 66%.
- **Variants:** a spread party gains more from the card (15.0 points saved at 2 AP 1.5 against 10.4), because its Basic Attacks are worse placed. Four Longswords: share 63% at 2 AP 1.5. Four Recurve Bows: 40%. The answer is not a property of one weapon; the heavier the weapon, the lower the m the fight can take.

**Against the criteria:**

| Card | E1 best moment (from m) | E2 share at most 35% (up to m) | E3 Standard 1 in 10 (up to m, Longsword) | E4 overkill 20% (up to m) | E5 fight moves 10 points (up to m, normal / hard) | Passes all |
|---|---|---|---|---|---|---|
| 1 AP | 1.4 (1.39 and 1.34 at 1.25; 1.53 and 1.46 at 1.5) | 2.0 (normal), 2.25 (hard) | 3.0 | 2.75 and more | 2.0 / 1.75 | **1.4 to 2.0** |
| 2 AP | 1.0 | 1.0 (normal), 1.25 (hard) | 1.5 | 2.75 | 1.5 / 1.25 | **1.0 to 1.25; 1.5 fails on share only (51% / 43%)** |
| 3 AP | 1.0 | none (49% at 1.0) | 1.0 | 1.75 | 1.25 / 1.0 to 1.25 | **none; 1.0 to 1.25 without E2** |
| Two 1 AP cards | 1.0 | 1.5 (50% for two) | 3.0 | 2.75 | 1.5 | **1.0 to 1.5** |
| Two 2 AP cards | 1.0 | none (66% at 1.0) | 1.5 | 1.75 | 1.25 | **none** |

## 3. The Daily card

The day: easy, normal, easy, normal, hard (two Standards; three; two; three; three and a Grunt). Between fights each PC spends Rally Points while a full one would fit. Kit: Basic Attacks and one 2 AP Encounter card at m 1.5. "Saved" is Health lost without the Daily minus with it, over the whole day, in percent of the party's Health.

{inc('q3_a.out')}

{inc('q3_b.out')}

{inc('q3_c.out',odd)}

**Reading it.**

- **In a day of five fights** a 2 AP Daily is 11% of the day's damage at m 1.5, 14% at 2.0, 16% at 2.5, 18% at 3.0. In the hard fight it is kept for, it is 43%, 54%, 63%, 68% of that fight, and the fight's Health lost goes from 36.6 to 34.5, 29.3, 24.9, 21.4.
- **Kept for the hard fight beats the first normal fight:** 7.8 against 5.1 points saved at 2 AP m 2.0.
- **A Rest before every fight** makes the Daily a second Encounter card. At 2 AP it saves 21.8 points a day at m 2.0 against 7.8 for one use: the Rest is worth 14 points of party Health a day through the Daily alone. At m 2.5: 23 points. At 3.0: 32. At 3.5: 37. For scale, the whole day costs 123 points, and a Rest also gives back all Health and Rally Points (12.7 of 24 Rally Points are spent in the day).
- **The curve flattens at 3 AP** from m 2.5: the blow is already past a Standard's Health (overkill 34 to 51%).
- **With no Encounter card beside it** (table B) one Daily saves 15 to 32 points: the day is harder (170 points, 2.4% of days lost), so every point of damage is worth more. The Daily's worth depends on what else the PC has.
- **One fight in the day** (table C): a 2 AP Daily is 55% of a hard fight's damage at m 2.0 and 68% at 3.0; with the Encounter card the two are 83 to 89%. A party that can always rest plays every fight this way.

**Against the criteria:**

| Card | D1 best moment (from m) | D2 Standard 1 in 3 (up to m, Longsword / Arming Sword) | D3 hard fight stays hard (up to m) | D4 Rest gains 25 a day (up to m) | Passes all |
|---|---|---|---|---|---|
| 1 AP | 2.0 (its turn is 2.55 times a plain one; the Encounter card's 2.0) | 3.5 and more | 3.0 | 3.5 and more | **2.0 to 3.0** |
| 2 AP | 1.9 (1.25 times the Encounter card's 1.5) | 2.0 to 2.25 / 2.75 | 2.0 to 2.25 | 2.5 | **2.0 to 2.25; 2.5 fails D2 (Longsword 45%) and D3 (24.9)** |
| 3 AP | 1.5 | 1.25 to 1.5 / 1.75 | 1.75 | 2.0 | **1.5 to 1.75 (a Longsword is at 34% on D2 at 1.5)** |

D3 reads the hard fight against 28.1, the normal fight with the Encounter card and no Daily. D1 for 2 AP is read from the cards' own damage, because in table C the Daily's turn often holds the Encounter card too (both are 2 AP).

## 4. A dead use

{inc('q3_d.out')}

**Reading it.**

- **How it feels:** a card that is the PC's one big moment does nothing in more than 1 fight in 4. With one Encounter card, 4 days in 5 have at least one dead use. A Daily is dead on 28% of days: for a player who plays once a week, about one session in four.
- **Half damage on a Tier 1, added:** +15.7% to the average. A card written at m 1.5 plays at 1.74; at 2.0, 2.31. In a normal fight that is 2 to 3 more points of Health saved.
- **Half damage at the same average:** the fight's averages do not move (27.6 against 27.9; 23.4 against 23.5). What moves is the spread: the SD of a use falls by about 40% (17.9 to 10.9), no use deals 0, and the big one-blow kills fall (an Arming Sword at the table: a fresh Standard to a 2 AP m 2.5 card 21% to 13%; a fresh Grunt at m 1.5 39% to 24%).
- **So half on a Tier 1 at the same average is free in balance terms** and removes the dead use. It also lowers E3 and D2, so it buys about 0.25 of m of room before the card starts dropping fresh Standards.

## 5. Where the curve bends

**There is no sharp knee in m.** Every curve is smooth: each 0.25 of m on a 2 AP Encounter card saves about 2.4 more points of party Health in a normal fight, up to m 2.0. Two things do bend:

- **Overkill and one-blow kills bend at a creature's Health.** For a 2 AP card with a Longsword the chance to drop a fresh Standard at the table goes 0%, 8%, 17%, 23%, 34%, 45% from m 1.25 to 2.5: it starts at 1.5. For the mixed party, overkill passes 10% at m 2.25 (2 AP) and 1.5 (3 AP). Past that, more m buys less.
- **The share bends on the fight's length.** A PC's normal fight is about 6 Basic Attacks of damage. A card of 2 Basic Attacks (1 AP m 2.0, 2 AP m 1.0) is a third of it. A card of 3 (1 AP m 3.0, 2 AP m 1.5, 3 AP m 1.0) is half. A card of 4 (2 AP m 2.0) is nearly two thirds.

**The ranges, from the two criteria tables:**

| | 1 AP | 2 AP | 3 AP |
|---|---|---|---|
| Encounter | m 1.4 to 2.0 | m 1.0 to 1.25, 1.5 the edge | m 1.0 to 1.25, and over the share test at any m |
| Daily | m 2.0 to 3.0 | m 2.0 to 2.25 | m 1.5 to 1.75 |
| The same in full Basic Attacks, Encounter | 1.4 to 2.0 | 2.0 to 2.5 (3.0) | 3.0 to 3.75 |
| The same in full Basic Attacks, Daily | 2.0 to 3.0 | 4.0 to 4.5 | 4.5 to 5.25 |

**On "should a Daily reach 2 or 1.8":** at 2 AP, 2.0 is the low end of the range and 1.8 is not clearly above a 1.5 Encounter card (its damage is 1.2 times the Encounter card's, under D1's 1.25). With an Encounter card at 1.25, a Daily at 2.0 is clearly above it. If half damage on a Tier 1 is added on top, write the Daily at about 1.75 to 2.0 to play at 2.0 to 2.3.

## Where the numbers contradict a decision

- **"2 AP is measured against two full Basic Attacks" with "10 to 35% over" (Round):** as a measure of the whole card it can stand. As damage it cannot. Two full Basic Attacks every round is 2.0 to 2.7 Basic Attacks where the turn gave 1.3 (two Doomed ones) or 0.65 (one Doomed, one AP idle).
- **The size of it:** a 2 AP Round card at m 1.2, all damage, is 70% of a PC's damage and is worth more over a fight than an Encounter card at m 1.5 (26.8% of Health lost against 28.0). The risk of "one activity, paid at once" does not pay for that: the fight break-even is m 0.60.
- **If the band is kept,** the damage part of a 2 AP Round card has to stay near today's (about one Basic Attack, m 0.5 to 0.65 of the unit) with the rest in effects.
- **"Encounter about one and a half times":** at 2 AP this is the edge of my range, not its middle: half of each PC's damage in a normal fight, and the hard fight plays as a normal one (35.4% of Health). At 1 AP it is well inside the range; at 3 AP it is over it.
- **The book's bands:** PCs who only make Basic Attacks already land on the book's scores (38.6 for 38, 48.2 for 48, 64.0 for 63). So the bands have no room for cards whose m is damage. Either most of a card's worth above a Basic Attack is effects that do not shorten the fight one for one, or the bands (or creature Health) move when the cards get stronger.

## What would change the answer

- **How much of m is damage.** Everything here treats m as damage on one creature. If half of what is over 1.0 is a condition that lands on a creature the party then kills, the shares and the Health saved fall by roughly that half, and the ceilings rise by about the same.
- **The fight's length.** The ceilings scale with it. If creatures had a third more Health (or PCs landed a third less), each ceiling in m would rise by about a third. The Elite line-ups, with 99 Health in one body, take the cards better: the same 2 AP m 1.5 card saves 6.1 points against 10.4 and wastes 2%.
- **The weapons in the party.** Four Longswords: shares about 12 points higher, so ceilings about 0.25 lower. Four bows: the reverse.
- **The E2 line (35%).** At 50% the 2 AP Encounter ceiling is 1.5 and the 3 AP one 1.0.
- **Reactions and disruption.** Not modelled. A 2 or 3 AP card that can be disrupted loses that share of its worth whole; it would raise the Round break-even above 0.60 and lower nothing else.
- **The calibration.** With enemies at 0.68 instead of 0.60, fights cost about 15% more Health (44 for the normal fight) and every "saved" number grows by the same share; shares, rounds and the ranges do not move.
- **Escalation and Momentum** are not in it: later fights of a day would be a little shorter, which lowers the ceilings late in the day.
'''
open('/home/user/2d12/book/making/balance/sim-b.md','w').write(doc)
long=[ (i+1,len(l)) for i,l in enumerate(doc.split('\n')) if len(l)>600]
print(len(doc.split('\n')),'lines; over 600:',long)
