# The Bestiary: the design record

> **Status (2026-11-25, later): CHAPTER 14 IS IN THE BOOK AND THE FOUR PLAYTEST CREATURES ARE BUILT.** Chapter 14 was rewritten from zero as playtest rules (`rules-src/14-bestiary.md`; the old chapter: `archive/book-drafts/14-bestiary-to-2026-11-25.md`): the measure, the bands, the normal fight, the four ranks' defaults, the tick rules, squads of 2, the sheet rules and the four creatures as stat blocks; the Boss, the roles, the ratings, the pricing and the later Stages are open boxes. Foundry v0.0.519 follows (Minion ticks, the ranks' rules, the Goblin Sneak, the Grave Wisp, the Orc Warrior and the Ogre Chieftain; `foundry/foundry-backlog.md`). Not tested by Lucas. Next: his checklist, the Encounter Log, playtest 8 (decision 16). This file is the Bestiary's record, the way `magic-design.md` is magic's and `talents-design.md` the Talents': his words, what stays, what the core gives a monster to be measured against, the research, the problems, the order of the decisions, then each decision as it is taken. It is batches 6 and 7 of `core-rework.md` (section P).

---

## 1. Lucas's words

- **2026-11-25, opening this piece:** "We will need to work on the bestiary. Dont consider any number from the bestiary. Keep only the rules (like items are mainly only flavor, actions are their own action, not copying PCs, standard = 1 PC = 100 CV, minions have ticks, not hp, etc). Number will be from the ground up."
- **The research he asked for:** "Search how in ttrpgs people like about enemies, minions, enemies above and below level. Compare to the core 2d12, see monster building from PF2e, 4e, Draw Steel on their own rules. See other tactical systems that have good monster building, balance reputation."
- **How we build:** "Then we will build slowly, one by one, numbers. We need to decide what comes first in the design as well: Numbers, roles/ranks, what do we compare them to, what defines a difficulty of an encounter (here i am guessing is Rally points uses/hp lost)."
- **2026-11-25, after the research:** "Lets take what the research found is the best way forward and begin the redesign now." Read as: where the research gives an answer, that answer is the decision (his to revert, like any default); where it doesn't, the decision is still asked.
- **2026-11-25, on what a monster is compared to:** "I see you are mostly comparing to the two current classes, we should compare to the core. If a party has no paladin for example, there is no judge and shield of faith, less guard etc. We dont want people to be forced to play certain roles, maybe no one wants to play a front-line HP support like the Paladin." **A standing test from now on (P11): a monster's number never assumes a class.**
- **2026-11-25, on levels:** "NPcs will also have levels. These are Stage 0 Level 1 enemies. Level is mainly guidance, since PCs get stronger in the sense of more options (talents, magic, equipment, mastery...) NPCs need to get also horizontaly stronger." **A creature's level adds options (Actions, riders, Features), never a number on a roll or a Defense; the Orc Warrior, the Grave Wisp and the Goblin Sneak are level 1.**
- **2026-11-25, on a monster's Tier 1:** nothing by default, "but some creature can do something on a tier 1, we can get to that when designing the enemies."
- **2026-11-21, the core rework** (`core-rework.md`, G1): keep ranks, roles, sheets; rebuild the numbers; mechanics first, the tables later. I4: he distrusts the SIM's white-room numbers; measure at the table.
- **2026-11-21** (H9): classes have a better chance of "shutting down" than Talents, but never shut a boss down.
- **The system's standing tests (CLAUDE.md):** fun, engaging, tactical, **the least ambiguity possible**; growth is horizontal (a level gives options, never a number on a roll or a DC).

---

## 2. What stays (rules, no numbers)

From Chapter 14 as it stands and from `core-rework.md` section G. Everything here is a rule or a decided direction; every table, CV step, price and example number of Chapter 14 is set aside (they stay in the book until their replacements are written, as placeholders nobody argues from).

### The frame

- **An NPC's items are flavor and loot.** Its Health, Defenses and damage never come from its weapons or armor. A [Weapon] Action needs the weapon its entry describes; the weapon gives the Action its nature, not its numbers.
- **An NPC's Actions are its own**, written for it, never copies of PC cards. No set list: as many Actions and Reactions as the GM wants, of any AP cost and Frequency.
- **A Standard is one PC: CV 100.** An encounter is counted in CV against the number of PCs.
- **Ranks (G2, decided): Minion, Grunt, Standard, Elite, Boss.** Minion: fodder. Grunt: weaker than a PC. Standard: on level. Elite: above. Boss: for a single-boss or boss + 1 to 2 fight, with its own turn mechanic (open: Nimble's one turn per PC, or Draw Steel's two turns).
- **Roles** are ready sets of ratings to start from and a way to play the creature, with no rules of their own (Striker, Soldier, Skirmisher, Artillery, Controller, Leader today).
- **Ratings** (Terrible, Low, Medium, High, Extreme) are guidance, not a rule.
- **An NPC has a level**, and its level's Stage sets its tables; inside a Stage nothing changes but complexity.

### Minions (G3, decided)

- **Ticks, not Health.** A Tier removes that many ticks (1 / 2 / 3); most Minions have 2. One tick reduction per Action (its Forced Movement damage doesn't tick again; Lingering apart). **No overflow.**
- A Minion with 1 tick left counts as Bloodied or Strained, by the damage that caused it (K1).
- Minions share turns (squads of up to 3 in one slot). Minions flank (D2).
- **Open inside it (K2):** what a Save Action removes, a 0 after reductions, an area on a squad, a rider with no damage.

### An NPC's turn and Actions

- **Three choices on every attack:** the Defense it attacks (Armor or Ward), the Modifier it rolls (Weapon or Power), the pool it damages ([V] or [R]). Some creatures deal only [R].
- **The Basic attack:** every NPC has one (1 AP, At-will); it takes the place of the PCs' Basic Attack card wherever a rule calls for one. Every other Basic Action is theirs too, except Steel Yourself (no Rally Points).
- **No NPC has a Reaction by default; a Reaction is designed for each enemy** (G5). No generic Reaction-AP rule.
- **NPCs play by the PCs' rules; each NPC-only rule is kept or dropped case by case, with a reason** (G4, K7): Minions' and Grunts' 3 AP, no Guard from unspent AP, Minions' no Reactions.
- **Specials can hit up to two creatures, but not all of them do** (G6).
- **Every NPC has an answer to the back line** (D8).
- **NPCs going Down:** they die or fall Unconscious; none is Dying. Bloodied and Strained work as for anyone (Bloodied: Speed −1; Strained: Surge costs 1 more).
- **Speed, Size and Steadiness** are free, balanced inside the creature (a fast creature pays with a downside).
- Riders, Setup and Effect lines, Bloodied: and Strained: lines, Frequencies: the card Structure is the same as a PC card's.

### Kept aside for the rebuild (G10, G11)

Elite Escalation (Lucas, 2026-11-25: deprecated), the rider price list, Frequency pricing, the best-turn check, the turn budget in points. **Ranks must differ by more than Health.** A simpler pricing (ready lines per rank and AP) is preferred to the points engine (G11).

### Already decided as targets (to confirm or replace in section 6)

- **G9 (decided with C8):** an easy fight costs about 25% of the party's Health, a normal one 35 to 45%, a hard one 55 to 65%.
- **C8 (a rough guide):** between Rests about 2 easy, 2 moderate, 1 hard fight.
- **G8 (changed 2026-11-21):** for the playtest, one number for each stat: a "Default Standard" and a "Default Elite"; the roles' variations after.
- **Playtest 8** (section P): level 1 (Stage 0), playtest 7's line-up rebuilt plus two Grunts, measured by the Encounter Log.

---

## 3. What the core gives a monster to be measured against

These are the PC side's facts, from the rules as they stand on this branch (2026-11-25, v0.0.507: after batches 1 to 4 and batch 5's first step, no Arts and no Escalation Passives). They are exact dice math or a card's arithmetic, not the SIM.

### The roll

2d12 + Modifier against a DC; a 12 counts 11 and rolls again; Doubles raise the Tier; Tier 3 is DC + 7. Exact odds (a Critical counted apart: Doubles on a Tier 3, or 20 above the DC):

| Modifier vs DC | Tier 1 | Tier 2 | Tier 3 | Critical |
|---|---:|---:|---:|---:|
| +2 vs 11 | 16.7% | 46.5% | 30.5% | 6.3% |
| +2 vs 12 | 22.2% | 45.6% | 27.2% | 5.0% |
| **+2 vs 13** | **27.8%** | **45.5%** | **22.3%** | **4.5%** |
| +2 vs 14 | 34.7% | 42.0% | 19.9% | 3.4% |
| +2 vs 15 | 41.7% | 39.4% | 15.9% | 3.0% |
| +2 vs 16 | 48.7% | 34.6% | 14.5% | 2.1% |
| +1 vs 13 | 34.7% | 42.0% | 19.9% | 3.4% |
| +3 vs 13 | 22.2% | 45.6% | 27.2% | 5.0% |

- **One point is about 6 to 7 points of Tier 1** around the middle (a +1, a Boon, a point of Defense, all the same step). From DC 11 to DC 16 a level 1 PC's Tier 1 goes from 17% to 49%: the whole range of a d20 game's "four levels above or below" fits in five points of Defense.
- **The Modifier is nearly flat** (+1 to +4 over the whole game; +2 and +1 at level 1). A monster "above the party" can't be made by its numbers running away from the PCs' roll, the way Pathfinder 2e and D&D 4e do it. What is left to make it stronger: Health, damage, AP and turns, its Actions, and a point or two of Defense.
- A die written dN! averages N ÷ 2 + 1 (1d4! 3, 1d6! 4, 1d8! 5, 1d10! 6).

### A level 1 PC

| | Paladin | Archer |
|---|---|---|
| Health Pool | about 35 (Vigor 23, Resolve 12, or the reverse) | about 29 |
| Rally Points a Rest | 7, each removing 9 | 6, each removing 8 |
| The day's total (Health + Rally Points) | about 98: 2.8 × Health | about 77: 2.7 × Health |
| Best Modifier | +2 (the other +1) | +2 (the other +1) |
| AP | 4 + the Reaction Point | 4 + the Reaction Point |

- **A PC's turn on paper and at the table:** decision 4 (section 7) has the numbers. On paper the four pregens average 24 a turn against Defense 13; playtest 7 measured about three quarters of its day's paper number.
- **Stays to re-read:** Steady Draw's dE line (once an encounter, to decide), the Escalation 3 abilities of level 2 (batch 5's next decisions).

### The fight's clocks

- **Escalation** rises 1 a round (1 to 6), from 1 + Momentum; it unlocks class Actions (batch 5): the PCs get stronger each round. Momentum (0 to 4) grows with each encounter won before a Rest, and drops by 1 each time a PC goes Down.
- **Rally Points** come back only at a Rest (a day in a safe place). Steel Yourself spends them in a fight for AP (1 AP for 1, 2 AP for 2). A Down PC rolls a Wound.
- **Zipper Initiative:** sides alternate, one creature at a time; a side with more creatures has its extra turns at the end of the round.
- **Focus is cheap:** nothing but position stops every enemy striking one PC; Guard, Judge and Shield of Faith are the PCs' answers.

---

## 4. The research (done, 2026-11-25)

Six independent researchers, one pass each, about 40,000 words in `research/raw/2026-11-25-*.md`; three notes sum them up. Other games' rules and other people's opinions, never 2d12's.

| Note | What it holds |
|---|---|
| `research/monster-building.md` | Pathfinder 2e, D&D 4e, 13th Age, Draw Steel, Lancer, ICON, Nimble, Daggerheart and the 5e fixes: how a stronger enemy is made (level or rank), the standard monster against a PC, ranks as multiples, fodder, the enemy that fights alone, the monsters' side rising, how the encounter is counted, what was retuned after play |
| `research/enemies-at-the-table.md` | What players and GMs like and dislike: enemies in general, minions (with the one real poll), solo bosses and each fix's verdict, enemies above and below level, elites, the rank under a Standard |
| `research/encounter-difficulty.md` | What defines difficulty (every rulebook: resources at the easy end, a PC dying at the hard end), the eight yardsticks, the day, length; the order monster math is built in, and the common skeleton |

**How far to trust it.** Rules text was read on its page for Pathfinder 2e, Draw Steel, 13th Age, ICON 1.5, Nimble and Daggerheart; 4e's numbers come from its analysts and its designers' blogs. **Designers almost never state their order of design or their targets:** part of the "order" is analysts' reconstruction. Opinions are EN World's regulars and a few well-known blogs; Reddit, RPG.net, paizo.com and MCDM's own posts did not open.

### The twelve findings that bear most on 2d12

1. **A stronger enemy is made in one of two ways: by level (it is harder to hit and hits more) or by rank on a flat roll (Health, damage, turns, targets).** 2d12's roll is flat, so it is in the second family with Draw Steel, Lancer, ICON and Daggerheart. The first family's most repeated complaint, the PCs' abilities stopping working against a boss, can't happen here unless rank raises Defense.
2. **"One monster a PC" is the unit almost everywhere, and it is the fight the party is meant to win** (4e, 13th Age, Draw Steel), never an even match and never equal numbers: the gap between the two sides is the difficulty.
3. **Every rulebook defines difficulty with two yardsticks: resources spent at the easy end, a character dropping at the hard end.** None uses a percentage of hit points; analysts do, and it is the only one that can be calibrated from play. A pooled total hides a drop.
4. **Where a healing pool exists, the day is three to five fights.**
5. **A standard monster is built from the fight:** its hit points are the rounds wanted times the damage the party lands; its damage is the share of the party's hit points the fight should cost, spread over those rounds. The commonest target is three rounds, and a standard dies to about three or four hits.
6. **Ranks multiply staying power by their budget share and raise threat through actions or targets, not damage a hit.** Roles are small offsets on the standard's row; 4e's first role numbers, set by symmetry, were undone.
7. **Every retune on record went the same way: fewer hit points, more damage, fewer or cheaper turns for the big monster** (4e in 2009 and 2010, 13th Age's speed-up, Draw Steel's solos).
8. **Minions: the idea is loved more than any rule for it.** The top complaint is damage that needs no roll killing them for free (37% in the one poll), then the wasted big hit. The house rule tables converged on is Lucas's ticks: a weak hit wounds, a strong hit kills, a second hit always kills. ICON's mobs take "two hits". The exchange rate is what every game changed (4e's four to a standard was overstated by its own designer's account; 13th Age three to five; Draw Steel eight to a hero; Nimble leaves them out of the budget).
9. **Draw Steel capped a squad's focus on one hero** after a draft where one squad's turn nearly dropped a hero.
10. **The enemy that fights alone: more turns, and a protection the boss visibly pays for, are accepted; a free negation is the most disliked rule in the sample.** The bosses tied to the number of PCs (ICON, Nimble, the Angry GM, Giffyglyph) get better verdicts than a fixed two or three turns.
11. **Elites are noticed only when they have a job.** Otherwise: "longer, not different".
12. **The heroes' side rising in a fight is either the design (13th Age: monsters built ahead of round 1 and behind round 4, so fights tip and end) or a gap to fill (Draw Steel added Malice late because monsters were "too weak at the tail end").**

---

## 5. 2d12 beside them

### Piece by piece

| 2d12 has | Closest relatives | What the record says | What it leaves open |
|---|---|---|---|
| **A nearly flat roll; ranks, not levels** | Draw Steel, Lancer, ICON | No "whiff" boss by construction. The price: "more hit points alone is boring" | Whether a rank touches Defense or Modifier at all (4e took the defense bonuses off elites and solos in 2009) |
| **Three Tiers, a real Tier 1** (a level 1 PC: 28 to 35% against DC 13) | Between Draw Steel (nothing misses) and the d20 games | A wasted turn hurts in proportion to the wait for the next one | What a monster's Tier 1 does (Bilsland: a role's effect should work even on a miss); how long the GM's side takes between two PC turns |
| **Rally Points** (a quarter of Health each, 6 or 7 a Rest) | 4e's healing surges, Draw Steel's Recoveries | The day is the budget; 3 to 5 fights a rest elsewhere | C8's five fights are at the top of that range |
| **A Standard = one PC = CV 100; CV 100 a PC is a normal fight** | 4e, 13th Age, Draw Steel | Holds: it is the unit and the fight the party wins | |
| **CV as one number, with zipper Initiative** | Scalar budgets (XP, Encounter Value) | A scalar needs a second rule for one big enemy and for a swarm; games that count bodies (Lancer, ICON) balance turns | With the zipper, a side with fewer bodies watches the other side take its spare turns in a row. Does CV count Health and damage only, or turns too? |
| **Minions with ticks, no overflow** | The two-hit house rule; ICON's mobs | Holds up well: it answers "a low roll kills" and "the big hit is wasted" at once. Nobody complained of a missing overflow as such; on a grid overflow is refused or bounded | K2 (damage with no roll, areas, Saves: the top complaint lives there); a squad's focus on one PC; a Minion's damage for its price; the exchange rate; saying openly which enemies are Minions |
| **The Grunt** | Draw Steel's horde, 13th Age's weakling | The rank tables asked for before games printed it | What tells a Grunt from a 3-tick Minion at the table |
| **The Elite** | 4e's elite, Draw Steel's elite, ICON's Elite | Everywhere: twice the staying power, and two attacks, two targets or two turns | K6: its "something beyond Health" (the two turns went to the Boss) |
| **The Boss, its turn rule open** | Draw Steel's solo, Nimble's Legendary, ICON's Legend | Turns tied to the number of PCs are the best received; the zipper already alternates sides, so "a turn after each PC" is what a Boss worth four PCs would get anyway | Turns a round and AP a turn; Health a PC; the rule against shutdown (H9); what it does at Bloodied and at Strained |
| **Bloodied and Strained on every creature** | 4e's bloodied; Nimble's Bloodied and Last Stand; the Angry GM's stacked pools | A visible change in the fight is among the most praised features; a boss shedding conditions when a pool empties is an accepted protection | Whether a creature changes at either line (the Elite, the Boss) |
| **Escalation for PCs only** (Elite Escalation deprecated) | 13th Age's escalation die | A fight that tips toward the PCs ends itself | Whether the monsters' side rises too, and from what (the round, damage taken, Momentum) |
| **Momentum** | Draw Steel's Victories | Draw Steel raises the budget by one hero for every 2 Victories; 13th Age only counts fights | Whether the budget follows Momentum or ignores it |
| **Roles as ready ratings** | Pathfinder 2e's road maps | Criticised as "colorless" when ratings are all a role is; 13th Age uses one stat line and makes roles a job | G8 already puts roles after the Default Standard |
| **G9's targets** (25% / 35 to 45% / 55 to 65%) | Tom Dunn's reading of 5e (15 / 30 / 45 / 70%); 3e's 20% | Higher than both, as fits a game with a healing pool; the spread around an average is wide | The same targets in Rally Points, and the Down line beside them |
| **The points engine** | Nothing like it elsewhere | 13th Age says in its rules that special abilities are outside the math | G11 (ready lines) agrees with the record |

### The traps, as tests for every number

| # | The trap | From | The test |
|---|---|---|---|
| P1 | **The grind** | 4e 2008; every retune | Would this fight still be going after it is decided? When in doubt: less Health, more damage |
| P2 | **A rank that is only Health** | elites everywhere; G10 | What does this rank do that the one below can't? |
| P3 | **The whiff boss** | Pathfinder 2e, 4e | Does a higher rank make the PCs' own cards work less often? |
| P4 | **The shutdown and the free negation** | 4e solos; 5e's legendary resistance | When a PC's control lands on the Boss: does it still do something, does the Boss visibly pay, did the players know before? |
| P5 | **Fodder that is free, wasted, or deadly in a pack** | 4e, Lancer, Draw Steel's draft | What does damage with no roll do to ticks? What can one squad do to one PC in one slot? |
| P6 | **The average that hides a drop** | Abadia | Is the Down counted beside the average? |
| P7 | **A benchmark that drifts** | Mearls on 4e and 5e | Which PC, which Actions, paper or table, and re-read when the classes change |
| P8 | **A budget that lies** | 5e 2014, Weird Wizard | Does CV see turns? Is what it can't see said in the rule? |
| P9 | **The GM's load** | "about three stat blocks" a fight | How many different blocks and Actions does one fight put before the GM (here Lucas alone, on every side)? |
| P10 | **A party state the budget assumes** | the fifteen-minute day; fresh parties | Is the fight built for a fresh party or a fifth fight, and does Momentum enter? |
| P11 | **A number that assumes a class** | Lucas, 2026-11-25 | Is this number still right for a party with no Paladin (no Judge, no Shield of Faith, no Lay On Hands)? What a class adds must show as a fight cheaper or shorter than its band, never be priced into the monster |

### Two arithmetic notes on what is already decided

- **G9 and C8 in Rally Points.** A Rally Point removes a quarter of a PC's Health, so a fight's cost reads directly as Rally Points a PC: easy about 1, normal about 1½ (1.4 to 1.8), hard about 2½ (2.2 to 2.6). C8's five fights (2 easy, 2 normal, 1 hard) cost 7.0 to 8.2 Rally Points a PC, against 6 or 7 a Rest: **the guide spends the whole pool, and the fifth fight ends with none left and the party below full Health.** That may be what is wanted (Momentum makes the late fights easier); it is the first thing to confirm.
- **Ticks against the roll.** A level 1 PC's Basic Attack (+2, against DC 13, Tier 1 dealing damage) kills a 2-tick Minion in about 1.3 attacks and a 3-tick one in about 1.8. Against a 2-tick Minion Tier 2 and Tier 3 are the same result: the Tier only matters at 3 ticks.

---

## 6. The order (Claude's proposal; one decision at a time)

Lucas's question: what comes first, numbers, roles and ranks, what we compare them to, or what defines difficulty. **The record's answer, and mine: the measure first, then the fight, then the PC it is measured against, then one monster's numbers, then the ranks as multiples of it, then the roles around it, then the budget's bands, then the pricing of Actions.** Roles come late (G8 already says so); ranks' mechanics need no number and can be settled before the Standard's numbers (G1: mechanics first), but their numbers hang on the Standard.

### A. The frame (words, no monster number)

| # | Decision | Why first | Claude's default |
|---|---|---|---|
| **1** | **What a fight's difficulty is measured by** | Every later number is checked against it, and playtest 8's log must record it | **Two things together: the cost in Rally Points a PC** (all damage that reached Health in the fight, healed or not, divided by what a Rally Point removes), **and whether a PC went Down.** Lucas's guess is the first half; the Down is the half a total hides (P6), and in 2d12 it already costs a Wound roll and a Momentum |
| 2 | **Each band in a sentence** (easy, normal, hard, deadly), and the day | A band must promise something a table can see | G9 restated in Rally Points, a Down line for each band, and C8 confirmed against 6 or 7 Rally Points |
| 3 | **The normal fight's shape:** one Standard a PC that the party wins; how many rounds; fresh party or mid-day; does Momentum change the budget | Health and damage are both read off the rounds | Three to four rounds (Escalation's ladder needs the fight to reach round 3); built for a fresh party at Momentum 0; Momentum is the party's reward and the budget ignores it, with one line of advice |
| 4 | **The benchmark PC:** which PCs, which turn, paper or table | It is what "a Standard takes N PC turns" means (P7) | The four playtest pregens at level 1; their turn as measured at the table (the Encounter Log), with the paper number beside it; frozen under a name, re-read when the classes change. **Waits for the class change to land** |

### B. The ranks' mechanics (batch 6 of `core-rework.md`; no numbers)

5. **Parity, case by case (K7):** the 3 AP of Minions and Grunts, no Guard from unspent AP, Minions' Reactions.
6. **Minions (G3, K2):** what removes a tick (Saves, areas, damage with no roll, a 0 after reductions, a rider alone); what one squad may do to one PC in a slot; whether Minions are announced.
7. **The Grunt:** what it is for, beside a 3-tick Minion.
8. **The Elite (K6):** its something beyond Health (two targets, a Reaction made for it, a change at Bloodied or Strained, a job).
9. **The Boss (G2, H9):** turns tied to the number of PCs or a fixed two; AP a turn; the rule against shutdown; what happens at Bloodied and at Strained.
10. **Does the monsters' side rise** during a fight, and does a fight end before the last enemy (morale, a rout).
11. **What a monster's Tier 1 does**, and whether a monster's damage is rolled or fixed.

### C. The numbers (batch 7), one at a time

12. **The two hit rates:** the Default Standard's Defenses (how often the benchmark PC gets a Tier 1 against it) and its Modifiers (how often it gets one against a PC). Whether rank moves either (P3).
13. **The Default Standard's Health:** the rounds of decision 3 times the benchmark turn. **The identity:** with one Standard a PC, a Standard takes as many benchmark PC turns as the fight has rounds.
14. **The Default Standard's damage a turn:** the cost of decision 2, divided by the enemy turns the fight really has (counted turn by turn: `node book/ruler/fight-identity.mjs`).
15. **Its shape:** the Basic attack and a Special across 4 AP, the Tiers' ratio, how much of it is [R].
16. **To the table:** four Default Standards against the four pregens, measured by decision 1's two yardsticks. Expect to cut Health and raise damage (finding 7).
17. **The ranks as multiples,** in this order: Grunt, Elite, Minion (ticks, damage, the exchange rate derived from the PC turns a squad absorbs and the damage it deals before it dies), Boss (Health a PC, output a round).
18. **The roles as offsets** on the Standard's row.
19. **The budget:** bands in CV, the caps (Minions a PC, a Boss), party size, one sentence on what CV can't see (P8).
20. **Pricing Actions (G11):** ready lines for each rank and AP; riders.
21. **The examples rebuilt (G12)**, then playtest 8.

---

## 7. Decisions

**How they were taken.** Lucas, 2026-11-25: "Lets take what the research found is the best way forward and begin the redesign now." Decisions 1 to 4 are the research's answers, taken on that word; each is his to revert. Decisions 12 to 14 are numbers, so they are proposed and wait for him. **They are taken ahead of block B** (the ranks' mechanics): the Default Standard depends on none of it, and it is the thing to get to the table first.

### Decision 1 (taken): what a fight's difficulty is measured by

**Two things, always together:**

1. **Its cost, in Rally Points a PC.** Add all the damage that reached the PCs' Health during the fight, healed in it or not (what Guard or a reduction took never reached Health, so it doesn't count). Divide by what one Rally Point of each PC removes, added together (for the four pregens: 9 + 9 + 8 + 8 = 34). A cost of 1 means: every PC spends one Rally Point and the party is whole again.
2. **Its Downs:** how many PCs went Down.

- **Why both:** every rulebook read defines its easy bands by resources and its hard bands by a character dropping; a pooled total hides a drop (P6); in 2d12 a Down already costs a Wound roll and a Momentum. Lucas's guess ("Rally points uses/hp lost") is the first half.
- **Why Rally Points and not a percentage:** it is the unit the players count their day in, and a Rally Point is a quarter of a PC's Health, so the two convert at sight (a cost of 1.6 is 40% of the party's Health).
- **The Encounter Log records, for each fight** (added to `core-rework.md`, section R): the damage to Health of each PC, the Rally Points spent in the fight, the Downs, the rounds, and the party's damage a round.

### Decision 2 (taken): each band in a sentence, and the day

> **The current measure (2026-11-26):** the cost and the difficulty table with their final edges are in "The designers' measure of a fight, out of the book (Lucas, 2026-11-26)" below; the table here is kept as it was.

G9's targets (decided 2026-11-21) restated in decision 1's unit, each with its Down line. The Down lines are words until play gives their rates.

| Band | Cost (Rally Points a PC) | G9 | Its sentence |
|---|---|---|---|
| **Easy** | about 1 (¾ to 1¼) | about 25% | The party spends a little and nobody should go Down. |
| **Normal** | about 1½ (1¼ to 1¾) | 35 to 45% | A real fight: the party spends, a PC goes Down now and then, the party doesn't lose. |
| **Hard** | about 2½ (2 to 3) | 55 to 65% | Expect a PC Down; the party wins if it plays well. |
| **Deadly** | more | not set | Several PCs Down; the party can lose. |

- **The day (C8, a rough guide, stands):** 2 easy, 2 normal and 1 hard fight between Rests cost 7 to 8 Rally Points a PC, against 6 or 7: the guide spends the whole pool and the party ends below full Health. **Flagged for Lucas, not changed.**
- **The bands are wide on purpose:** with ordinary dice only an easy fight lands in its band more than half the time (Tom Dunn's measure of 5e).
- **The CV of each band** (75, 100, 125, 150 a PC today) is a placeholder until decision 19.

### Decision 3 (taken): the normal fight's shape

- **CV 100 a PC, one Standard a PC, is the normal fight, and the party wins it.** It is not an even match: the two sides' numbers are never equal (finding 2).
- **Length (revised by Lucas the same day, with decision 13): decided in round 2, over in round 3.** *(Replaced 2026-11-26: "aiming for 3-4"; see "After playtests 8, 9 and 10" at the end.)* A Standard's Health is sized on **2 rounds** of the benchmark turn; dice and overkill carry the fight into round 3 (the count: it ends in round 2.8 on average). **Why two and not three:** a 2d12 turn has 4 AP and up to 3 Strikes, about two turns of the games whose target is "three rounds"; in landed hits it is the same fight. First taken as "decided in round 3, over in round 4": that gave the Standard 54 Health, which Lucas refused. **What it touches (flagged, batch 5):** Escalation reaches 2, or 3 when the fight runs on; the level 2 Escalation 3 ability and Smite's third die show mostly from Momentum 1 or in hard fights (F2 assumed 3 to 3½ rounds).
- **Built for a fresh party at Momentum 0:** full Health, Rally Points in hand. **Momentum doesn't change the budget:** it is the party's reward (one line of advice: late in a good expedition a party can take a band more). Draw Steel does the opposite and had to recalculate it in testing.
- **The enemies spread their attacks as far as their Actions make them** (G6: Specials that hit two creatures). All of them on one PC is the GM's dial, not the baseline (G7).

### Decision 4 (revised by Lucas, 2026-11-25): the benchmark is the plain PC

> **Corrected by Lucas, 2026-11-26 (OPEN):** the benchmark is not "no class at all"; a **margin** for the power a class adds is to be left. See "Lucas's review of the chapter's wording (2026-11-26)" below. The text of this decision is kept as it was.
>
> **The margin's size (Lucas, 2026-11-26): "Margin: I will roll two more playtests and then we adjust from there."** No value is set: two more playtests first, then the numbers are adjusted from there (with the retune, decision 16).

**Lucas:** "we should compare to the core [...] We dont want people to be forced to play certain roles." The first version of this decision used the four pregens (two Paladins, two Archers) and let their cards into the monster's numbers (Judge, Shield of Faith, Lay On Hands' Guard). **A monster is built against the core alone.**

**The plain PC** (the PC budget's own word since 2026-11-13, `cards/README.md`: "its class's Health, armor, weapon and Modifiers and nothing else; its turn is three Weapon Attacks", 100 points, a class about 130 at level 1):

- **What every PC has, whatever its class:** Modifiers +2 and +1; 4 AP and the Reaction Point; the Basic Attack with a weapon; the Basic Actions; Guard 2 for each AP it keeps; Rally Points, each a quarter of its Health; Cover, range and position.
- **What a class sets today** (so a range, not a core number): Health 29 to 35 (32 used), 6 or 7 Rally Points, Armor Defense 12 to 14 and Ward Defense 12 to 13 (13 used).
- **Its turn on paper: three Basic Attacks at +2 against Defense 13** (`node book/ruler/benchmark.mjs`, exact dice math):

| Weapon | Its turn | Its first Basic Attack |
|---|---:|---:|
| Longsword | 30.8 | 11.2 |
| Arming Sword | 23.6 | 8.5 |
| Hunting Bow | 18.3 | 6.5 |
| Recurve Bow | 19.0 | 6.8 |
| **The four designed weapons** | **22.9** | **92 a round of four** |

- **The benchmark turn: 23 on paper, about 17 at the table (69 a round).** The table number is an estimate: playtest 7's party dealt about three quarters of its day's paper number (57 a round, 64 at expected dice, against about 85). One point of Defense is about 6.6% of it.
- **What a class adds is not in the monster.** A class's 30 points are damage (the fight is shorter), protection or healing (the fight is cheaper), control (enemy turns lost). **A real party should find a normal fight cheaper or shorter than a plain one would, by about the same margin whatever its classes:** keeping that margin equal is the class charter's work, not the Bestiary's. Whether a band's cost is the plain party's or a real party's is asked once the table gives the margin (decision 16).

**The test party** is the four level 1 pregens on the cards of v0.0.507 (the same script; a 3½-round fight was assumed for the Encounter Action):

| PC | Paper turn | With its Encounter Action | The turn |
|---|---:|---:|---|
| Aveline (Longsword, Weapon +1 / Power +2) | 31.2 | 33.2 | Binding Light, a Basic Attack, a second Basic attack; Smite once, in round 3, on the Judged creature |
| Durgan (Arming Sword, Weapon +1 / Power +2) | 12.4 | 17.4 | A Basic Attack and Drawing Light, 2 AP on Lay On Hands; Smite once |
| Sylwen (Hunting Bow, Weapon +2) | 22.7 | 22.7 | Quick Shots and 2 Basic Attacks, the first with Shifting Aim's Boon |
| Kaela (Recurve Bow, Weapon +2) | 24.0 | 24.0 | Strafe on 2 creatures and 2 Basic Attacks |
| **The four** | **22.6** | **24.3** | **97 a round** |

- **At level 1 the pregens deal what four plain PCs do** (22.6 against 22.9 before Smite): their classes' worth is in protection, control and movement, which is why it must be read apart.
- Health 128 (35, 35, 29, 29), 26 Rally Points, 34 removed by one Rally Point each. Armor Defense 14, 14, 12, 12; Ward Defense 13, 13, 12, 12.
- **When they test a monster, the Encounter Log keeps apart what their class cards took** (Judge, Shield of Faith, Lay On Hands' Guard, turns an enemy lost to Binding Light or Snap Shot): the monster is checked on what would have reached a plain PC.

### Decisions 12 to 14: the Default Standard's first numbers

G8 (2026-11-21): one number for each stat, a "Default Standard"; the roles' variations after. First proposed with Health 54 and a three-round fight; Lucas refused the Health (the next section has his words and what the research said) and chose: **"Take the 2-round Standard: 36 Health, about 10 a turn."**

**12. Armor Defense 13, Ward Defense 13; Weapon Modifier +2, Power Modifier +2. A rank moves none of them.** *Stands: proposed with 13 and 14, not objected to.*

- "One Standard is one PC": a level 1 PC rolls +2 and +1 and has Defenses of 12 to 14.
- Against 13 the benchmark PC gets a Tier 1 28% of the time on its +2 and 35% on its +1: close to Draw Steel's 36% at +2 and to the 60 to 65% chance to hit the d20 games build on.
- A Standard with +2 gets a Tier 1 against these PCs' Armor Defense 28.5% of the time: the same roll on both sides.
- It leaves a role two points each way (11 to 15) inside a Tier 1 of 17 to 42%.
- **No Defense or Modifier from rank** (P3): what makes an Elite or a Boss stronger is never the PCs' cards working less often. 4e took those bonuses off its elites and solos a year after release.

**13. Health 36: Vigor 18, Resolve 18.** *Decided (Lucas, 2026-11-25). Replaced 2026-11-26: Health 45, a quarter more ("After playtests 8, 9 and 10" at the end).*

- 2 rounds (decision 3) × the benchmark turn at the table (decision 4): 34 against the plain PC's 17, 36 against the pregens' 18; Lucas took 36. 1.1 times a PC's Health, as in 4e, 13th Age and Draw Steel; 3 to 4 landed Strikes (the pregens' landed Strike averages 10).
- Even thresholds: a Default Standard is Bloodied at about half its Health under weapon damage, as 4e's bloodied is. Strained stays rare until Resolve damage is common (K3, accepted).
- If the Encounter Log shows a plain turn worth more or less than 17 at the table, Health moves with it: 2 × the measured turn.

**14. Damage: about 8 to a PC's Health in each Standard turn at the table (a quarter of a PC, one Rally Point); on paper about 9 in a turn that has to move, 12 in one that doesn't.** *(Replaced 2026-11-26: about ×2.36, about 19 a turn; "After playtests 8, 9 and 10" at the end.) Decided as "the damage that gives the normal fight its cost"; the number corrected by Claude from 10 to 8; the paper numbers lowered when Lucas put the benchmark on the core (decision 4).*

- **The identity:** the normal fight costs 1½ Rally Points a PC, about 51 damage to four PCs' Health. Counted turn by turn in zipper order (`node book/ruler/fight-identity.mjs`: the PCs each dealing the benchmark turn to one enemy at a time, no map and no cards), four Standards of 36 Health get **about 6½ turns** before the last one falls (6.4 at 18 a PC turn, 6.7 at 17). 51 ÷ 6½ = 8.
- **A correction (Claude, 2026-11-25).** The "about 10 a turn" Lucas was shown, and the 7 for the 54-Health draft, came from counting 5 and 7½ enemy turns: an enemy that falls after t rounds was given t turns, when in zipper order it has usually acted once more before it falls. **At 10 a turn the normal fight would cost about 1.9 Rally Points a PC,** between normal and hard. The decided thing is the cost (decision 2, his G9), so the number is 8; 10 is his to take back, with the cost it brings.
- **The paper number assumes no class** (P11): only what the table takes from anyone, a turn or an AP spent reaching a target, Cover, a condition. The first version added a fifth for Judge, Shield of Faith and Guard: removed. With a Paladin in the party a Standard's 8 becomes less, and that is the Paladin's worth showing.
- **Both are estimates; the table number is the target the log checks.**
- **Focus:** three Standards on one PC in a round take about 24 of its 29 to 35 Health at the table. An Archer stands, barely; a fourth takes it Down. The lever already decided is G6: a Special that hits two creatures.

**The Default Standard so far:** Defenses 13 / 13, Modifiers +2 / +2, Health 36 (18 / 18), 4 AP; a Basic attack of nothing / 3 / 6 and a 2 AP Round Special of nothing / 7 / 11 on one creature or 5 / 8 on each of two (decision 15); about 8 damage to Health a turn at the table. Not yet: Attributes, Speed, a Reaction, riders.

### Lucas on decision 13 (2026-11-25): "A standard has 54 HP is too much"

His words: "I think this is the same problem we were having, but lessened: NPCs having too much HP. [...] This might be an underlying core problem that has being tackled some other way. Likely making Standard below PCs level and Elite becomes the PCs on level enemy. Or reduce HP in favor of damage, but I know players squint at seeing enemies with much higher damage modifiers like in PF2e. What does the reesarch say?" **Decisions 13 and 14 were reopened, decision 3's length with them; his choice is recorded above: the 2-round Standard.**

**What the research says (Claude's reading, from the three notes):**

- **He is right by every comparison.** The one-a-PC monster elsewhere has about a PC's hit points and dies to 3 or 4 landed hits; the monsters of a standard fight together have 1.0 to 1.4 times the party's hit points.

| | One-a-PC monster's hit points ÷ a PC's, at level 1 | Landed hits to kill it |
|---|---|---|
| 4e | 32 against 22 to 33: about 1.2 [PC side memory] | 4 by intent |
| 13th Age | 27 against 18 to 30: about 1.1 [PC side memory] | 3 to 4 |
| Draw Steel | 30 against 27: 1.1 (roles 0.75 to 1.5) [computed from read text] | about 3 |
| Pathfinder 2e | 20 against 15 to 25: about 1.0 [PC side memory] | about 2 |
| **The draft (54)** | **54 against 32: 1.7** | **5 to 6** (a landed Strike of the four pregens averages 10) |

- **Where the 54 came from: rounds were the wrong unit.** "Three rounds" elsewhere means about three attacks a PC. A 2d12 turn has 4 AP and up to 3 Strikes: the pregens deal 18 a turn at the table against 32 Health, **56% of their own Health a turn** (75% on paper); a Draw Steel hero's signature is about 35% of its Stamina, a 4e PC's turn about a quarter. Sized on three 2d12 rounds, a Standard absorbs twice the hits those games give theirs. **This is the underlying core fact:** a 2d12 round is about two of their rounds.
- **The total is fixed by the party's damage and the rounds, whoever carries it.** A fight of R rounds needs about R × 73 enemy Health in all. Making the Standard "below level" (his first idea: Pathfinder 2e's Moderate fight is built that way, and Draw Steel's hordes are two a hero) splits the same total over more bodies; it doesn't lower it, and the on-level Elite would be the 54 again.
- **Every retune on record is his second idea:** fewer hit points, more damage (4e in 2010; 4e's R&D house rule halving hit points; Heinsoo's own speed-up for 13th Age: hit points down a third, damage up a third to a half). A third off 54 is 36.
- **On the squint:** what Pathfinder 2e's players object to is the creature's higher attack modifier and its criticals, the PCs' own cards working less. Nothing found objects to a monster's damage as such, except at level 1, where Pathfinder is called lethal.

**The variants** (the normal fight's cost held at 1½ Rally Points a PC; the party at 73 a round at the table; a PC: Health 32, 18 a turn). **The damage columns were corrected after Lucas chose** (decision 14: the enemy turns were undercounted; he was shown 7, 8, 10, 5 and 4 a turn, and 20, 24, 31, 15 and 11 for three on one PC):

| The fight | Bodies | Health each | Against a PC's | It ends in round | Enemy turns | Damage a turn at the table | Against a PC's | Three on one PC |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| 3 rounds (the draft) | 4 | 54 | 1.7 | 3.8 | 8.9 | 6 | 0.3 | 17 |
| 2½ rounds | 4 | 46 | 1.4 | 3.3 | 7.8 | 7 | 0.4 | 20 |
| **2 rounds (chosen)** | **4** | **36** | **1.1** | **2.8** | **6.4** | **8** | **0.45** | **24** |
| 3 rounds, more bodies | 6 | 36 | 1.1 | 3.9 | 12.5 | 4 | 0.2 | 12 |
| 3 rounds, two a PC | 8 | 27 | 0.85 | 4.1 | 16.1 | 3 | 0.2 | 10 |

- **The 2-round row is the one with the other games' proportions:** about a PC's Health, 3 to 4 landed hits, the same roll and Defenses, damage a little under half a PC's. Nothing on its sheet is above a PC's.
- **What it costs:** the fight is decided in round 2 and over in round 3. Escalation reaches 2, or 3 if the fight runs on: the level 2 Escalation 3 ability and Smite's third die show mostly from Momentum 1 or in hard fights (F2 assumed 3 to 3½ rounds). The same cost lands in fewer, bigger turns: three Standards on one Archer nearly take it Down in a round at the table (24 of 29). Shorter fights swing more (Dunn).
- **What more bodies cost:** 6 to 8 enemy turns a round with one GM; under the zipper the spare enemy turns come in a row; hits of 3 to 4 against Judge's 2, Shield of Faith's 3 and Guard (the small hits that vanish: C6's worry).

### Decision 15 (taken as the default, 2026-11-25): the shape of its turn

**Lucas: "As a default, yes, but some creature can do something on a tier 1, we can get to that when designing the enemies."** The numbers below are the ones he was shown, rebased on the core the same day (decision 4): the Basic attack went from nothing / 4 / 8 to nothing / 3 / 6; the Special didn't move.

**Few, bigger hits.** 8 to Health a turn spread over three attacks would be three hits of 2 or 3, which Guard from one kept AP nearly erases, and three rolls for the GM where two will do.

1. **A Standard's usual turn: 1 AP to move, a 2 AP Special and 1 Basic attack.** A turn that doesn't need to move gets a second Basic attack, with its At-will Bane.
2. **An NPC's Tier 1 deals nothing unless its card says so.** The default; a creature can have a Tier 1 that does something, decided when that creature is designed. (The PCs' Basic Attack deals a little on a Tier 1 because a wasted turn hurts whoever waits for the next one, and it is the players who wait.)
3. **The Basic attack: [V] nothing / 3 / 6, and the Critical's 1d10!.** 3.2 a use against Defense 13. On a card, with the kept rule's exploding die: 1d4! / 2 + 1d6!. Below every plain PC's Basic Attack (the bows' 6 / 10, the swords' 8 to 11 / 14 to 19 at +2).
4. **The default Special (2 AP, Round): [V] nothing / 7 / 11 to one creature, or nothing / 5 / 8 to each of up to two** (G6). 6.1 a use on one; 8.8 when it catches two.
5. **Its turn on paper:** moving, 9.4 (the Special on one and a Basic attack); standing, 12.2; three Basic attacks and a move, 8.6. Decision 14 asked for about 9 and 12. **The Special is the turn's main hit:** it is worth a little more than the two Basic attacks it replaces (6.1 against 5.4). (With the first Basic attack, nothing / 4 / 8, three Basic attacks beat the Special and a Basic attack: Claude's slip, gone with the rebase.)
6. **How the numbers are written:** as averages here. On a card, a flat number and at most one small die; the Basic attack's die explodes (his 2026-11-13 decision); a Special's numbers are fixed unless the creature's design says otherwise (less swing in a two-round fight).

**Not in it yet:** how much of a Standard's damage is [R] (the Default Standard deals [V] against Armor Defense; its twin deals [R] against Ward Defense with the same numbers), riders, a Reaction, Attributes, Speed.

### The first creature: the Orc Warrior (Lucas, 2026-11-25)

"Lets do one default standard first. It will be the Orc Warrior as the Standard. dont copy anything from the old sheet. The NPC has to have: One melee basic, one ranged basic (both share at-will, like PCs), one special, one reaction. They can also have features." **A Standard's sheet, from now on: a melee Basic attack, a ranged Basic attack (one At-will count), one Special, one Reaction, Features if wanted.** Its record, with the ideas shown (three for each slot): `cards/orc-warrior-redesign.md`. **He chose a set the same day** (Hamstringing Axe, Barbed Javelin, War Howl with Vulnerable 1 in place of Daunted, Blood for Blood, a Boon to Shove while Bloodied), **under review, not built. Two rules of his from it:** don't lean on Daunted; no damage line that is only a flat number (so decision 15's fixed Specials are gone: every damage line has a die). **Built the same day** (the card source and Foundry's compendium build, no Foundry version: "only push it all when we have all NPCs done"), with Vigor 22, Resolve 14 and Mind -1 (his: "the orcs should actually have -1 mind, 14 resolve and 22 vigor"; a creature moves Health between its two thresholds, the total held). **Waiting for his review of the build before the next creature.**

### The second creature: the Grave Wisp, as a Grunt (2026-11-25)

Lucas: "Push it to the work branch, then lets do the next NPC. Also, I think its best we do the foundry pass when all NPCs are done." **From here each creature is designed and recorded; the card source and Foundry come in one pass at the end.** Claude chose the Grave Wisp (the creature that deals only [R] against Ward Defense) as a second Standard; **Lucas: "Wait, lets do the grave wisp as a grunt."**

**So decision 17's first rank is opened: the Default Grunt (proposed, Claude's derivation):** half a Standard. Health 18 (9 / 9); Defenses 13 / 13 and Modifiers +2 / +2 (a rank moves none); about 4 damage to Health a turn at the table (eight Grunts get about 12.4 turns in a normal fight: 51 ÷ 12.4), about 4½ on paper moving and 6 standing; 3 AP and dice that never explode (Chapter 14's two rules for Minor enemies, kept: K7); a Basic attack of 1d4 / 1d6; a 2 AP Special of about 5½ / 8½ on one creature or 2½ / 4½ on each of two. **Open with it: how many cards a Grunt's sheet has** (the Standard's four, or its Basic attacks and one more: Claude's pick). The wisp's record, with the ideas at Grunt size: `cards/grave-wisp-redesign.md`. Waiting for his review.

**Lucas's answers (2026-11-25):** the Default Grunt stands. **Every enemy has two Basic attacks by default, whatever its rank** ("normally one melee and one range, is possible one vs AD another vs WD [...] no hard limits here: A npc can have 2 basic melee attacks, each targeting a different defense for example"); so a sheet has no fixed number of cards. The Grave Wisp's set is chosen (Slipping Touch, Guttering Glance, Pass Through, Dying Flare, Drifting; Resistance Psychic 3, Weakness Holy 3, Immunity Cold; Mind +2; Armor Defense 12, Ward Defense 14: a point moved between its Defenses, the total held). **Resistance, Weakness and Immunity are written the word first** (his 2026-11-19 decision, `decided.md`; Chapter 1 and Foundry still print "Resist 2 Fire").

### The third creature: the Goblin Sneak, as a Minion (2026-11-25)

Lucas: "Wisp is good, next is the Goblin Sneak as a Minion." **The Grave Wisp is decided.** The Minion rank is opened with the goblin (`cards/goblin-sneak-redesign.md`): **the Default Minion, proposed:** 2 ticks; Defenses 13 / 13 and Modifiers +2 / +2; 3 AP and no Reaction Point (Chapter 14's rules, kept); a Basic attack of 1d4 / 1d6, a Grunt's (a Minion hits like a Grunt and dies like a Minion); about 3½ damage to Health a turn at the table; **CV 30** (the count: about 13 such Minions are a normal fight for four PCs; 8 cost 0.7 Rally Points a PC, 12 cost 1.2, 16 cost 2.0: not a straight line, so the rule keeps a cap). **K2 proposed with it, seven sentences:** an Action removes its Tier's ticks once, only if that Tier damages the Minion; a Save Action by the Minion's Save turned over; an Area by each Minion's own Tier; damage with no Tier (Collision, Lingering, a hazard, a zone) removes 1; a rider with no damage removes none; a heal restores 1; Minions and their ticks are announced. Waiting for his review.

**Lucas's answers on the goblin (2026-11-25):** the Default Minion and the tick rules stand, with **one tick reduction an Action, whatever it does** (a Tier 2 with a Forced Movement that collides removes 2, not 3); **squads of 2** (Chapter 14: up to 3); **a Minion can have a Reaction, paid with an AP it kept** (no Reaction Point: "This requires goblin to save a whole action for a potential trigger"). The Goblin Sneak's set: Shiv, Jeer (against Ward Defense), Knife in the Back (it must flank), and an Encounter Reaction when another goblin goes Down (an Evade 1, then a Jeer).

### Lucas on the size of NPC damage (2026-11-25; on watch, nothing changed)

"I am noting the damage from NPCs are just flat dice, barely any variation. Is this caused by PCs health being low? Because there is a clear disparity here that could be hurtful for the game. But at the same time, HP is the daily resource, so even 1 damage is still something, unlike most games. Could be my mind with PF2e and similar systems where healing is trivial."

**Claude's reading:**

- **It is not the PCs' Health.** A Standard's turn takes about a quarter of a PC (8 of 32), the same share as a Draw Steel monster's signature takes of a hero (about 26%). What differs is how it arrives: there in one number, here in two or three rolls of 3 to 6.
- **Three things make the dice look small and alike:** a turn of several attacks splits the quarter; the two Specials chosen so far hit areas or two creatures, so they are small dice too; and the last two creatures are half-size ranks whose dice never explode (Chapter 14's rule for Minor enemies).
- **What sets the quarter is the day, not Health:** 6 or 7 Rally Points of a quarter each make a day of about 2.75 times a PC's Health for five fights, so a normal fight can cost about 37% of it. Draw Steel's heroes have 8 to 12 Recoveries of a third each, about twice the healing, and its monsters can take more of a hero in a fight.
- **The real disparity is on the PCs' side:** a PC's turn takes about half of a Standard (17 of 36), against a third in Draw Steel. That is the two-round fight (decision 3), chosen so that a Standard has a PC's Health.
- **His own answer holds:** where healing is a daily budget, a point of damage is a point of the day (one eighth of a Rally Point); where healing is free between fights, only big hits register. The research says the same of attrition games.
- **What to watch at the table:** whether hits of 3 or 4 disappear under Guard and reductions; whether Grunts and Minions feel like nothing. **Levers, smallest first:** fewer and bigger rolls on a creature (decision 15's shape); letting Minor enemies' dice explode (dropping that Chapter 14 rule); fewer fights between Rests or more Rally Points (the bands' cost, G9 and C8); doubling the PC side's grain (Health, a Rally Point's heal, Guard and reductions all twice as large, NPC damage with them), which changes no proportion and is a core change.

### Lucas: a Rally Point of a third of Health? (2026-11-25; a review he asked for, NOT decided: "I will playtest as is")

"What you mean by 'A PC's turn takes about half of a Standard (17 of 36), against a third in Draw Steel.'? And if we did Rally = 1/3 HP instead? I will playtest as is, but I want to see your review on this first. The dice could go up right? I feel its too flat but I will still give it a shot."

**The sentence, as a table** (each side's turn as a share of the other side's Health; Draw Steel's from its level 1 numbers in `research/raw/2026-11-25-monsters-draw-steel.md`):

| | 2d12 | Draw Steel |
|---|---|---|
| A PC's turn against the one-a-PC monster | 17 of 36: **47%** | 9.5 of 30: **32%** |
| That monster's turn against a PC | 8 of 32: **25%** | 7 of 27: **26%** |

The monsters' side is the same; the PCs' side is half again as strong here. So an NPC's dice are not small for what they do to a PC; they look small beside a PC's own damage (a landed Strike of 10, up to 19).

**A Rally Point of a third** (Paladin 12 where it is 9, Archer 10 where it is 8; Draw Steel's Recovery is a third too):

- **About 30% more healing a day** (the four pregens: 288 where it is 222; the day goes from 2.7 to 3.25 times the party's Health).
- **It can be spent one way or the other, not both:** on harder hits (the bands stay 1, 1½ and 2½ Rally Points a PC, so a normal fight costs half the party's Health, where it costs three eighths), or on a longer day (the bands stay a share of Health, and a Rest holds one or two fights more).
- **Spent on hits, the dice go up about a third, one die size:** a Standard's turn about 10 to Health at the table (the number he first took), its Basic attack about 4 / 8 where it is 3 / 6, its Special 9 / 15; a Grunt's or a Minion's Basic attack 1d6 / 1d8.
- **What comes with it:** the in-fight buffer gets thinner (a Standard's turn is a third of a PC, so three Standards on an Archer take it Down in a round: 30 against 29); Steel Yourself and Lay On Hands heal a third at a time, so the swing up is as big as the swing down; flat protections (Judge 2, Shield of Faith 3, Guard 2 an AP) weigh less against bigger hits, which answers the worry about hits that vanish; anything measured in a Rally Point grows with it (Guard equal to a Rally Point's heal, an NPC's Rally Point of 9, the hourly healing while Unconscious).
- **What the playtest should tell before choosing:** how often a PC goes Down at today's cost (if often, a third makes it worse; if fights feel toothless, a third is the move), and whether hits of 3 or 4 vanish under Guard and reductions.
- **Cheaper texture, if only the look is the problem:** let Minor enemies' dice explode; fewer and bigger rolls on a creature.

### The fourth creature: the Ogre Chieftain, as an Elite (2026-11-25)

Lucas, on the Elite's open rule (K6): "Ok, lets settle it and start." **Proposed three ways** (`cards/ogre-chieftain-redesign.md`), with the count that sizes it: two Elites of 72 Health get about 3.9 turns where four Standards get 6.7, so an Elite must deal 13.1 a turn at the table (1.7 times a Standard), or get one extra turn in the fight and deal a Standard's 8.6. **Way 1, Claude's pick: Roused** (the first time an Elite becomes Bloodied or Strained in an encounter, it takes a turn when the current turn ends; once): a Standard's attacks and Defenses, twice its Health, one more turn, a visible change at half Health, and the second place in the turn order one body lacks. Way 2: every attack hits up to two creatures. Way 3: two Reaction Points and two Reactions with bigger hits. Rejected: twice the damage a hit, two turns every round (the Boss's), more AP, ending a condition each turn (for the Boss), a commander's orders as the rank's rule. **The Default Elite under way 1:** Health 72 (36 / 36), Defenses 13 / 13, Modifiers +2 / +2, 4 AP, a Standard's Basic attack and Special, Roused, CV 200. The ogre's ideas, three a slot, are in its record. Waiting for his review.

**Lucas on Roused (2026-11-25):** "the Risk is quite big. People will have to synergize dealing both kinds of damage to not trigger it earlier, and causing Roused while it is in melee with another PC, hurts that other PC. Should we do per elite? As features? Or its best to do one default elite feature?" **Claude's answer (proposed, not decided): the size is the rank's, the form is the creature's. One default slot: "an Elite has an Encounter Action of its own, worth about a turn"** (used on its own turn, at the GM's moment, on a card the players can read; about 9 or 10 more damage to Health in a fight, or the like in effect). Roused becomes a possible signature for a creature meant to enrage, not the rank's rule. His own set for the ogre (Crushing Grip, Roar, Great Sweep, Hurled Goblin as a second Special, a Ground Slam once an encounter that hits a Line 3 and leaves it Difficult Terrain, a no-roll Backhand as a Turn Reaction, its size) already carries an Elite's worth by the count, with no Roused. The review, one by one: `cards/ogre-chieftain-redesign.md`.

**DECIDED (Lucas, 2026-11-25: "1. Yes"): K6 is closed. An Elite has an Encounter Action of its own, worth about a turn** (the size is the rank's: one extra turn's worth in a fight, about 9 or 10 more damage to Health at the table or the like in effect; the form is the creature's). **The Default Elite:** a Standard with twice the Health (72), the same Defenses, Modifiers, AP and attacks, and that Encounter Action (by default one that hits several creatures for about twice a Round Special); CV 200. The Ogre Chieftain is decided but for the name of its Encounter Action (`cards/ogre-chieftain-redesign.md`, the last section); its Backhand does not disrupt the mover (his ruling: a Trigger, 2 squares of movement and 1 damage, not an Action).

**The Ogre Chieftain is decided** (Lucas: "Crack the Ground is good"; a Charge against the Backhand: "Its fine", with a Body or Instinct Save kept ready if the table finds it too strong).

### The Boss: its rule, proposed three ways (2026-11-25; decision 9 of section 6; nothing decided)

**What is fixed:** a Boss is "for a single-boss or boss + 1 to 2 fight, with its own turn mechanic" (G2: Nimble's one turn a PC, or Draw Steel's two turns); classes never shut it down (H9). **From the research:** one creature against a party loses on turns, is shut down by one condition, then dies in a round or grinds; the fixes tables accept are more turns and a protection the boss visibly pays for; a free negation is the most disliked rule found; the bosses tied to the number of PCs (Nimble, ICON) get the best verdicts.

**Its Health (all three ways): 36 for each PC it stands for** (four Standards' worth against four PCs: 144). A Boss alone is the whole budget, CV 100 a PC; with one or two others it stands for fewer PCs.

**The count** (a lone Boss, the PCs each dealing 17 a turn at the table; the fight ends in round 2.6 whatever the way; "needs" is damage to Health a Boss turn for a normal fight's 1½ Rally Points a PC):

| The Boss's turns | 3 PCs | 4 PCs | 5 PCs | 6 PCs |
|---|---|---|---|---|
| **1. A turn after each PC's turn** | 6.4 turns, needs 6.0 | 8.5, needs 6.0 | 10.6, needs 6.0 | 12.6, needs 6.1 |
| **2. Two turns a round** | 4.4, needs 8.6 | 4.2, needs 12.0 | 4.3, needs 14.8 | 4.2, needs 18.2 |
| **3. A turn for each Standard's worth of Health it has left** | 4.3, needs 8.9 | 5.4, needs 9.5 | 6.4, needs 9.9 | 7.5, needs 10.2 |

- **Way 1 (Claude's pick): a turn after each PC's turn, 3 AP each.** One stat block serves any party: the damage a turn it needs is 6.0 for 3, 4, 5 or 6 PCs, about three quarters of a Standard's turn, which is what 3 AP of a Standard's cards deal. It is the zipper as it is (sides alternate), with the Boss taking every enemy place. A condition costs it a quarter of its round, not its round: the dilution the research names as the fair protection. No number on its sheet is above a PC's but its Health.
- **Way 2: two full turns a round.** Lumpy (a third of a PC a turn or more), and what it must deal changes with the party's size (8.6 to 18.2): a table by party size, or a Boss that is wrong for three PCs and for six.
- **Way 3: the shrinking Boss** (the Angry GM's paragon): as many turns as it has Standards' worth of Health left; each time it loses 36 Health it loses a turn and its conditions end. It is exactly the Standards it replaces; it grows weaker as the fight goes, which some tables find an anticlimax; one more thing to track.

**What way 1 needs written (Claude's proposals):**

1. **Its turns:** a Boss built for N PCs takes N turns a round, one after each PC's turn (after each of its enemies' turns, up to N). Each turn it regains 3 AP.
2. **A Round is the round:** its Round Actions are once a round, not once a turn; it regains its one Reaction Point at the start of the round.
3. **AP taken from it** (Dazed, Slowed) come off one of its turns a round only.
4. **Its EoT conditions end at the end of its next turn,** as for anyone: on a Boss that is soon.
5. **Never shut down (H9): at the end of each of its turns, a Boss can take 1d6 damage that nothing reduces to end one condition on itself.** The players' card still did something, the Boss visibly pays, and the rule is printed: the three things the accepted protections share.
6. **Its Encounter Actions** are the creature's own (as an Elite's): its arc, and where the big dice are.

**Open with it:** which creature the first Boss is (there was none in the old Bestiary).

**The Boss is parked (Lucas, 2026-11-25): "Should we work on the boss now? I feel we need the playtest with normal enemies first."** Claude agrees: every number of the Boss is the Standard's estimates multiplied by the party's size (the benchmark turn of 17, 36 Health a PC, 6.0 damage a turn), so an error found at the table would be built into it four times over; its rule also leans on how conditions and the Rally Point's size play, which the playtest is there to show. The three ways above stay as proposed. **What playtest 8 should settle before the Boss:** the plain PC's real damage a turn; what four Standards really cost and how many Downs; whether hits of 3 or 4 vanish under Guard and reductions; whether a Rally Point stays a quarter.

### Lucas's answers to the cleanup audit's Bestiary questions (2026-11-26; applied to Chapter 14, Foundry v0.0.521)

- **The bands (B3-035): the table's holes closed.** Easy about 1 (up to 1¼); Normal about 1½ (above 1¼, up to 2); Hard about 2½ (above 2, up to 3); Deadly above 3.
- **Momentum (B3-037):** "Late in a good expedition, a party can take a band more." removed; "Momentum doesn't change the budget: it is the party's reward." stays.
- **No number assumes a class (B3-038):** one sentence: "with their class cards, the PCs find a fight cheaper or shorter than its band." (How the numbers were measured stays in this record, decision 4.)
- **A Minion's CV (B3-039):** "A Minion's CV of 30 is for Minions mixed with other enemies; about three of them count for one PC."
- **A rank never moves its Defenses or its Modifiers (B3-040):** the reason after it removed.
- **The unit (B3-053):** "A Standard is the unit: CV 100, one for each PC in a normal fight." The Elite: "two units: CV 200, the place of two Standards in a normal fight"; the Glossary's Standard row the same. (A Standard is not one PC's worth: one a PC is a fight the party wins.)
- **"Special Action" dropped (B3-070; "Yes"):** an NPC's **other Actions** (every one that is not a Basic attack) are 2 AP and Round by default; by default one hits one creature, or two for less damage each; its own card can do otherwise. The stat blocks write "(Round, 2 AP; ...)"; the cards' category is "Other Action".
- **Hurled Goblin (B3-074; "Good"):** "the ogre places the Minion in an empty square adjacent to the target (hit or miss); it takes no damage and triggers no Reactions." (no more "not a Reposition or a Forced Movement").
- **The Critical (B3-052, with B1-003; "Yes"):** each Basic attack card writes its own Critical row, by default 1d10! of its own pool and subtype (a Minor enemy's too: the only die of a Minor enemy that explodes). Nothing plays differently; each row can now be tuned on its own.
- **Still held:** an NPC's items and losing its weapon (B3-033, B3-065; B3-069's section stays under its open box): its own section below, "An NPC losing its weapon".

### An NPC losing its weapon (B3-033, B3-065, B3-069; 2026-11-26; OPEN, for MUCH LATER: Lucas, 2026-11-28: "Losing weapon is something so specific, log it for much later")

**Decided (Lucas, 2026-12-18; in Chapter 14):** the weapon is a Gear item linked to the Actions that use it, their damage from the card; another weapon, the GM improvises. Disarming and breaking stay unwritten (the box in Chapter 14).

Lucas: "We need to work more on it. Save it for when we are done running the audit." Nothing is decided and nothing is in the book or in Foundry.

**Claude's proposal (proposed, not decided):** a stat block names a weapon only when the creature can lose it; only the cards that use it write "Requirement: its axe in hand", and the rest still work; it always has the Fists Basic Action; it takes the weapon back with Interact (1 AP) when it is within its Reach; another weapon of the same kind meets the Requirement, another kind doesn't; the GM adjusts nothing mid-fight.

**Lucas, later the same day (2026-11-26; a direction, not decided), after the research (`research/npc-items.md`):** on "the card names the weapon; without it that card is off": "My fear with it is that we will then either have a 'Unarmed Attack' for every NPC, which could cause disarm to be a meta way forward 'Lets disable the boss best abilities'. And if we make disarm too hard, then it is unusuable. Should we make for NPC as a condition like: 'While Disarmed, you take X penalty to damage until you pickup a weapon' or reduce die size or something like that? Or do per weapon group like mastery, so any Sword counts, but a Dagger would take this penalty." So his direction: a disarmed NPC keeps its Actions and deals less with them until it has a weapon of its group again. Open: the size and form of the penalty (a flat number, a die step, Banes), the cost to pick the weapon up, whether rank changes anything.

### Lucas's review of the chapter's wording (2026-11-26; applied to Chapter 14 and the Glossary, Foundry v0.0.523)

His words:

- On "An NPC's other Actions are 2 AP and Round by default": "Remove the 2ap and round by default. Again, we shouldn't be hard capping this too much."
- On the Critical and Minor enemies: "Remove the minor enemies part. People can see minions don't have !. And effects that allow crit, should allow minions to crit. Remove the goblin and wisp exception. Remove the default critical again."
- In general: "I feel you are doing too much 'by default', it really shouldn't have so many constraints. The limits is the overall power of the action, a 1ap can exist as an npc another action as long as it is balanced against its other counterparts"
- On "No number in this chapter assumes a class": "Wait, this means the game doesn't take classes into considerations at all? Because when I meant classes will be different and we were comparing to only paladin and archer, i meant to not specifically compare to those but use better judgement and create kind of a 'margin', since classes increase power, so we need a margin."
- On "The bands": "What does bands mean? And bands edge? I am not getting this part. Is this the encounter difficulty?"
- Good as they are: the Momentum sentence removed, the Minion's CV sentence, the Elite clause removed, the Standard and Elite "unit" sentences, Hurled Goblin.

**What changed (the book; `rules-backlog.md`, the top entry, has each sentence):**

- **An NPC's other Actions have no default shape:** any AP cost, any Frequency, any number of targets; **what limits one is its power**, balanced against the creature's other Actions. The numbers stay as **reference numbers**: a Grunt's 2 AP Round Action about 5½ / 8½ to one creature or 2½ / 4½ to each of two; a Standard's about 7 / 11 or 5 / 8 to each of up to two; an Elite's Encounter Action that hits several creatures about twice a Standard's 2 AP Round Action (the record, decision K6, says "about twice a Round Special" and no more: neither "each" nor "in total" is settled, so the book keeps the words as written). A Standard's "usual turn" is now "the turn its damage a turn counts" (decision 15's shape is how the damage a turn was counted, not a rule). Decision 15's "default Special" is read the same way from here.
- **A Minor enemy's dice follow the general rule:** a die explodes where its card writes ! (Chapter 1, Exploding Dice), an Empowered die included. Chapter 14's "their damage dice never explode" (K7's second Minor rule) and the goblin's and the wisp's "Its damage dice explode only in its Critical rows" are gone; the rank table still writes the Minion's and the Grunt's Basic attack dice with no !, which is what the players see.
- **No default Critical row:** the rule "Each Basic attack has a Critical row by default" is gone (and with it the Foundry hook of v0.0.521 that filled one); the eight creature cards keep their rows (Lucas approved a row on each Basic attack card: B3-052).
- **"No number in this chapter assumes a class" removed.** Nothing in its place until the margin is decided.
- **"Band" is "difficulty"** in the book (the section "Difficulty", the table's column, the open box). This record's older entries keep "band"; new entries say "difficulty".

**Decision 4, corrected (OPEN):** the benchmark is not "no class at all". Lucas meant: don't size a monster against the Paladin's and the Archer's cards specifically, but use judgment and leave a **margin** for the power a class adds, whichever class it is. **The size of the margin is not decided; it belongs with the retune (decision 16).** What the record and playtest 8 already hold (facts, not a proposal):

- The PC budget puts a class at about 130 points at level 1 against the plain PC's 100 (`cards/README.md`; 150 at level 3).
- At level 1 the pregens deal about what four plain PCs do on paper (22.6 against 22.9 a turn before Smite; decision 4's table).
- In playtest 8 (`playtest-8.md`) the party dealt 18.4 a turn against the table estimate of 17; class cards took 5 of the 50 raw damage the enemies dealt (all of it from the ogre's hits).
- The fight ended in round 2, against decision 3's "decided in round 2, over in round 3".

**Still open with it:** which cost separates Hard from Deadly (2¾ or 3 Rally Points a PC: the book says 3, the Encounter Log's line about 2.7, its 68%); the other "by default" sentences of Chapter 14, listed for Lucas (every NPC has two Basic attacks; no NPC has a Reaction; 2 ticks; the ranks' table of defaults; a creature changes its rank's default inside the totals; and the rest in the report of 2026-11-26). *Answered the same day: see the next entry.*

### The designers' measure of a fight, out of the book (Lucas, 2026-11-26; Chapter 14, Foundry v0.0.524)

His words:

- "Band: this shouldn't be in the book, the people reading the book don't need to know this part of the mechanics. It is a designers thing only. But for our notes, it should be 3 for deadly."
- "Margin: I will roll two more playtests and then we adjust from there."
- "All rest are good." (the seven other "by default" sentences of Chapter 14 listed for him.)

**What it decides:**

- **The measure of a fight is not in the rulebook, by Lucas's decision.** Chapter 14's section "Measuring a fight" ("The cost of a fight" and "Difficulty", with the table and the sentence "The difficulties are wide on purpose: dice swing, and a fight often costs more or less than its difficulty says.") left the book. It is a designers' tool: this record and the Encounter Log (Foundry v0.0.524 names a fight by it) keep it. "The normal fight" (CV 100 a PC) stays in the book, now under "Building an encounter", with the open box on the fights a day (its Rally Point clause dropped). The words easy, normal, hard and deadly stay in the book as plain words for a fight's CV. No rule of play changed.
- **Hard ends at 3; Deadly is above 3** (the question "2¾ or 3" is answered: 3).
- **The margin (decision 4's correction): no value.** Two more playtests, then the numbers are adjusted from there.
- **The seven "by default" sentences of Chapter 14 stay as they are**; the changes of v0.0.523 stand.

**The designers' measure, as it now stands** (decision 1's text as the chapter had it; the table with its final edges):

A fight is measured by two things, always together:

1. **Its cost, in Rally Points a PC.** Add all the damage that reached the PCs' Health during the fight, healed in it or not (what Guard or a reduction took never reached Health, so it doesn't count). Divide it by what one Rally Point of each PC removes, added together. A cost of 1 means: every PC spends one Rally Point and the party is whole again.
2. **Its Downs:** how many PCs went Down.

| Difficulty | Cost (Rally Points a PC) | What it promises |
|---|---|---|
| **Easy** | about 1 (up to 1¼) | The party spends a little and nobody should go Down. |
| **Normal** | about 1½ (above 1¼, up to 2) | A real fight: the party spends, a PC goes Down now and then, the party doesn't lose. |
| **Hard** | about 2½ (above 2, up to 3) | Expect a PC Down; the party wins if it plays well. |
| **Deadly** | above 3 | Several PCs Down; the party can lose. |

The difficulties are wide on purpose: dice swing, and a fight often costs more or less than its difficulty says.


### What comes next

- **Done (2026-11-25):** the four creatures of the playtest are designed and built (the Goblin Sneak, Minion; the Grave Wisp, Grunt; the Orc Warrior, Standard; the Ogre Chieftain, Elite); **Chapter 14's playtest text is in the book** (`rules-backlog.md`, the top entry); **the Foundry pass is done, v0.0.519** (`foundry/foundry-backlog.md`, "THE BESTIARY'S REBUILD IN FOUNDRY: BUILT IN v0.0.519"; by hand: Pass Through's line and targets, Hurled Goblin's landing, Crushing Grip's one at a time).
- **Hurled Goblin, closed (Lucas, 2026-11-25):** the goblin is thrown: placed in an empty square adjacent to the target; not a Reposition or a Forced Movement, no Reactions (Chapter 3 keeps a Reposition within the mover's Reach).
- **Lucas, 2026-11-25, after the pass: "Remove 'No NPC has Escalation'. They might have. Just leave it without mentions of escalation since it isnt in yet."** Applied: Chapter 14 and Chapter 2 say nothing about an NPC's Escalation (the old Elite Escalation rule stays out; whether NPCs get one is open, not refused). Foundry keeps its switch on the NPC (off by default).
- **Lucas, the same day: the Encounter Log is already done** (v0.0.488: section R's measures). Nothing is left to build before playtest 8.
- **The check of the other chapters against the new Chapter 14 (Claude, 2026-11-25).** Fixed: Chapter 2's Unspent AP now points to the NPC rule (no Guard from unspent AP), which only Chapter 14 said; **Lucas's answers (the same day):** Pass Through keeps no distance ("this is already in the rules": Chapter 3 caps a move at the mover's Speed); an NPC's Rally Point removes a quarter of its Health Pool, rounded up, as a PC's (Chapter 4's old "9 at Stage 0" is gone; a Minion restores 1 tick); Hurled Goblin's goblin is thrown (below). **Tags (Lucas):** his ideas (the wisp Profane and an Aberration, the goblin Goblin, the ogre Ogre) wait; Claude's note: Profane is the one Tag a card reads today (the Paladin's Smite, through Judge), so it is the first to settle. **Decided (Lucas, 2026-11-25: "Yes, lets leave it off"):** the Grave Wisp has no Profane Tag for playtest 8, so the fights measure the ranks' numbers without a class shortcut; it comes back with the Tag list. Nothing else outside Chapter 14 names a rank's number.
- **Next: Lucas's checklist on v0.0.519** (it reaches his Foundry with the other chat's update).
- **Playtest 8** (decision 16; the fights suggested in the same brief).
- **After it:** the retune, then the Boss, the roles as offsets, the budget's bands, the pricing.
- **What is left of the Bestiary, besides the Boss and the numbers (2026-11-25):** more creatures (four exist, one a rank); the budget (the CV of the easy, hard and deadly bands, the caps, the party's size, the fights a day); the roles; whether the ratings (Terrible to Extreme) come back at all; a simple pricing for an NPC's Actions (ready lines by rank and AP cost); how a level 2 or 3 creature is written (options, never numbers); the later Stages; the list of Tags (Chapter 7's open box; Goblin and Ogre are in use); in Foundry, the NPC Builder tab (still on the old tables) and the SIM (frozen on the old Bestiary).

## Playtest 8 against the decisions (2026-11-26; `book/playtests/playtest-8.md`; one fight: nothing here changes a number)

The first fight on the rebuilt numbers: the four pregens against the Ogre Chieftain, the Orc Warrior, the Grave Wisp and two Goblin Sneaks (CV 410, 102 a PC), measured by the Encounter Log.

- **Decisions 1 and 2 (the cost, the bands): on target.** 45 damage reached Health; one Rally Point of each PC removes 34 together: **1.3 Rally Points a PC, no Down** (normal: above 1¼, up to 2, the bands since the audit's B3-035; 1¼ to 1¾ before).
- **Decision 4 (the benchmark turn): close.** The party dealt 147 in two rounds, 18.4 a turn against the table estimate of 17. Its dice were a little above average (6 Tier 3s in 20 rolls, about 3½ expected).
- **Decision 14 (about 8 to Health a Standard's turn): close.** 45 over 6 enemy turns worth 6.1 Standard turns: about 7. But 25 of the 50 raw was one Action, Crack the Ground.
- **Decision 13 (decided in round 2, over in round 3): a round short.** Over at the end of round 2. The enemies had 130 Health in all and the party deals about 69 a round: the numbers themselves give 1.9 rounds when nothing is wasted, and almost nothing was. Three of the five enemies never had a second turn. Lucas: "It played much much much faster"; "easy until the ogre did his turn"; "almost brainless, doing attack after attack".
- **To watch in the next playtests (no decision):** whether fights keep ending in round 2. If they do, "over in round 3" needs either more Health than 36 a PC or fewer enemies dying before a second turn; and a two-round fight leaves no room for control (Trip, Demoralize), which is what his notes on the maneuvers describe.

## After playtests 8, 9 and 10: Lucas's decisions (2026-11-26; applied to the book and Foundry v0.0.527)

Read after playtest 10's section 1 (`playtest-10.md`: the three fights cost 1.0 Rally Point a PC on average, no Down, about 2.3 rounds, class cards took a fifth of the raw damage). Each decision in his words; the rule changes, sentence by sentence, are in `rules-backlog.md` (the top entry).

1. **The normal fight's length: "I think aiming for 3-4 might be best, so 3.5 aim."** The new aim replaces decision 3's "decided in round 2, over in round 3" (its text kept above). Chapter 14: "It lasts 3 to 4 rounds."
2. **Judge loses its flat damage reduction:** "I felt it was not only strong but disruptive. I think I will remove the flat judged reduction"; then "Yes". Judged keeps every other thing (Profane for you, its ends, several Paladins).
3. **Feint: "Likely make 2 Boons on Tier 3, not favored"; then "Yes".** Tier 2 gives 1 Boon, Tier 3 2 Boons. **The Tier 2's 1 Boon is Claude's assumption** (a Tier 3 must add something over a Tier 2).
4. **PC Health: "Health +½".** The classes' high and low values ×1.5 (Paladin 30 / 15, Archer 24 / 12); no Stage steps are written. **The species bonuses don't change** (Claude's assumption: he said nothing on them). **The Rally Point: "Lets keep as is for now"** (a quarter of the Health Pool; the Rally values). **"None yet, lets not scale guard or protective. I will rebalance the classes actions":** Guard, Shield of Faith, Resistance, Lay On Hands, Tend and every class card keep their numbers.
5. **Enemy damage: the Health factor and "a generous headroom": "Tier 2 avg at 5.8-6 is an interesting way forward".** Every damage number a creature deals about ×2.36 (5.9 ÷ 2.5), on each line's expected value (an exploding dN! averages (N + 1) ÷ 2 × N ÷ (N − 1)); "!" kept exactly where it was; the Critical rows stay 1d10!; each card's relations kept (its Tier 3 above its Tier 2 in about the same proportion). **Claude's choices:** a plain die, or a die and a flat number; the nearest average, the closer proportion on a tie. **A Minor enemy's Tier 2 is 1d10 (5.5), not 5.8 to 6:** no single die with a flat number averages 5.8 to 6 without "!" (every such line averages a whole number and a half); 1 + 1d10 (6.5) or 2d4 + 1 (6.0, two dice) are the other ways, his to choose. Crack the Ground keeps its two dice (20 + 2d12).
6. **Enemy staying power: "Ok, lets try":** a quarter more Health; a Minion keeps 2 ticks; CV unchanged.
7. **The NPC Rally Point: "Lets remove this rule, this is very specific and for now, not necessary".** Chapter 4 keeps one sentence: "NPCs have no Rally Points."

**The ranks (Chapter 14's table and sections):**

| | Old | New |
|---|---|---|
| Minion | 2 ticks; Basic attack 1d4 / 1d6; about 3½ to Health a turn | 2 ticks; 1d10 / 2 + 1d12; about 8 |
| Grunt | Health 18 (9 / 9); 1d4 / 1d6; about 4; a 2 AP Round Action about 5½ / 8½, or 2½ / 4½ to each of two | Health 22 (11 / 11); 1d10 / 2 + 1d12; about 9½; about 13 / 20, or 6 / 10½ |
| Standard | Health 36 (18 / 18); 1d4! / 2 + 1d6!; about 8 (a quarter of a PC, about one Rally Point); a 2 AP Round Action about 7 / 11, or 5 / 8 | Health 45 (23 / 22: Vigor takes the odd point, Claude's choice); 2 + 1d10! / 8 + 1d12!; about 19 (about two fifths of a PC's Health, about one and a half Rally Points); about 16½ / 26, or 12 / 19 |
| Elite | Health 72 (36 / 36); as a Standard; its Encounter Action about 8 more | Health 90 (45 / 45); as a Standard; about 19 more |

**The creatures' Health** (each one's own split kept as close as whole numbers allow, the floor of a third rounded up):

| Creature | Old | New |
|---|---|---|
| Goblin Sneak (Minion) | 2 ticks | 2 ticks |
| Grave Wisp (Grunt) | 18 (Vigor 6, Resolve 12) | 22 (Vigor 8, Resolve 14: 7.33 is under the floor of 8) |
| Orc Warrior (Standard) | 36 (22 / 14) | 45 (28 / 17: 27.5 / 17.5, Vigor takes the half) |
| Ogre Chieftain (Elite) | 72 (44 / 28) | 90 (55 / 35) |

**The PCs** (the pregens, level 1): Aveline 35 (23 / 12) becomes 50 (33 / 17), a Rally Point 9 becomes 13; Durgan 35 becomes 50 (33 / 17), 9 becomes 13; Sylwen 29 (17 / 12) becomes 41 (25 / 16), 8 becomes 11; Kaela 29 (19 / 10) becomes 41 (27 / 14), 8 becomes 11. The party: Health 128 becomes 182 (×1.42, not ×1.5: the species bonuses stay), one Rally Point each 34 becomes 48.

**Every creature damage line** (averages without the Critical row):

| Creature | Card | Line | Old | Old average | ×2.36 | New | New average | New ÷ old |
|---|---|---|---|---:|---:|---|---:|---:|
| Goblin Sneak | Shiv | Tier 2 | 1d4 | 2.50 | 5.90 | 1d10 | 5.50 | 2.20 |
| Goblin Sneak | Shiv | Tier 3 | 1d6 | 3.50 | 8.26 | 2 + 1d12 | 8.50 | 2.43 |
| Goblin Sneak | Jeer | Tier 2 | 1d4 | 2.50 | 5.90 | 1d10 | 5.50 | 2.20 |
| Goblin Sneak | Jeer | Tier 3 | 1d4 | 2.50 | 5.90 | 1d10 | 5.50 | 2.20 |
| Goblin Sneak | Knife in the Back | Tier 2 | 2 + 1d6 | 5.50 | 12.98 | 6 + 1d12 | 12.50 | 2.27 |
| Goblin Sneak | Knife in the Back | Tier 3 | 4 + 1d8 | 8.50 | 20.06 | 13 + 1d12 | 19.50 | 2.29 |
| Grave Wisp | Slipping Touch | Tier 2 | 1d4 | 2.50 | 5.90 | 1d10 | 5.50 | 2.20 |
| Grave Wisp | Slipping Touch | Tier 3 | 1d6 | 3.50 | 8.26 | 2 + 1d12 | 8.50 | 2.43 |
| Grave Wisp | Guttering Glance | Tier 2 | 1d4 | 2.50 | 5.90 | 1d10 | 5.50 | 2.20 |
| Grave Wisp | Guttering Glance | Tier 3 | 1d4 | 2.50 | 5.90 | 1d10 | 5.50 | 2.20 |
| Grave Wisp | Pass Through | Tier 2 | 1d4 | 2.50 | 5.90 | 1d10 | 5.50 | 2.20 |
| Grave Wisp | Pass Through | Tier 3 | 1 + 1d6 | 4.50 | 10.62 | 4 + 1d12 | 10.50 | 2.33 |
| Grave Wisp | Dying Flare | Tier 1 | 1d4 | 2.50 | 5.90 | 1d10 | 5.50 | 2.20 |
| Grave Wisp | Dying Flare | Tier 2 | 1d4 | 2.50 | 5.90 | 1d10 | 5.50 | 2.20 |
| Orc Warrior | Hamstringing Axe | Tier 2 | 1d4! | 3.33 | 7.87 | 2 + 1d10! | 8.11 | 2.43 |
| Orc Warrior | Hamstringing Axe | Tier 3 | 2 + 1d6! | 6.20 | 14.63 | 8 + 1d12! | 15.09 | 2.43 |
| Orc Warrior | Barbed Javelin | Tier 2 | 1d4! | 3.33 | 7.87 | 2 + 1d10! | 8.11 | 2.43 |
| Orc Warrior | Barbed Javelin | Tier 3 | 1d4! | 3.33 | 7.87 | 2 + 1d10! | 8.11 | 2.43 |
| Orc Warrior | Barbed Javelin | its Lingering | 1d4 | 2.50 | 5.90 | 1d10 | 5.50 | 2.20 |
| Orc Warrior | War Howl | Tier 1 | 1 + 1d6! | 5.20 | 12.27 | 5 + 1d12! | 12.09 | 2.33 |
| Orc Warrior | War Howl | Tier 2 | 1 + 1d4! | 4.33 | 10.23 | 4 + 1d10! | 10.11 | 2.33 |
| Ogre Chieftain | Crushing Grip | Tier 2 | 1d4! | 3.33 | 7.87 | 2 + 1d10! | 8.11 | 2.43 |
| Ogre Chieftain | Crushing Grip | Tier 3 | 2 + 1d6! | 6.20 | 14.63 | 8 + 1d12! | 15.09 | 2.43 |
| Ogre Chieftain | Roar | Tier 2 | 1d4! | 3.33 | 7.87 | 2 + 1d10! | 8.11 | 2.43 |
| Ogre Chieftain | Roar | Tier 3 | 1d4! | 3.33 | 7.87 | 2 + 1d10! | 8.11 | 2.43 |
| Ogre Chieftain | Great Sweep | Tier 2 | 2 + 1d6 | 5.50 | 12.98 | 6 + 1d12 | 12.50 | 2.27 |
| Ogre Chieftain | Great Sweep | Tier 3 | 4 + 1d8 | 8.50 | 20.06 | 13 + 1d12 | 19.50 | 2.29 |
| Ogre Chieftain | Hurled Goblin | Tier 2 | 1d4! | 3.33 | 7.87 | 2 + 1d10! | 8.11 | 2.43 |
| Ogre Chieftain | Hurled Goblin | Tier 3 | 1 + 1d6! | 5.20 | 12.27 | 5 + 1d12! | 12.09 | 2.33 |
| Ogre Chieftain | Crack the Ground | Tier 1 | 5 + 2d8 | 14.00 | 33.04 | 20 + 2d12 | 33.00 | 2.36 |
| Ogre Chieftain | Crack the Ground | Tier 2 | 3 + 1d8 | 7.50 | 17.70 | 11 + 1d12 | 17.50 | 2.33 |
| Ogre Chieftain | Backhand | Effect | 1 | 1.00 | 2.36 | 2 | 2.00 | 2.00 |

**An estimate (Claude's arithmetic, not a decision; the next playtest checks it):** the three fights cost **1.0 Rally Point a PC** on average. Enemy damage ×2.36 against the pregens' Health ×1.42 (×1.5 for the class values, the species bonuses unchanged) is **×1.66 in share of Health** (×1.57 if Health had grown by the whole half); the lines as written land between ×2.2 (the Minor enemies' 1d10) and ×2.43 (the Standard's and the Elite's Basic attacks). **A quarter more enemy Health** gives the enemies about a quarter more turns (×1.25). **Judge's reduction took about a tenth to a fifth** of the raw damage; without it about ×1.1 to ×1.25 more lands. Multiplied: 1.0 × 1.66 × 1.25 ≈ 2.1 before Judge, **about 2.3 to 2.6 Rally Points a PC with it gone: the notes' Hard** (above 2, up to 3), not the Normal 1½ the plan was built on. A Down becomes likely where Crack the Ground lands (its Tier 1 averages 33 against an Archer's 41). If the playtest confirms it, the levers are the ones on the table: the class Actions' pass (his next), the dice back toward the 5.8 to 6 line, or fewer enemies.

**Noted for later, not now (his words):** the class Actions' rebalance is his next pass with Claude (Quick Shots, Strafe, then Demoralize; Hit and Run's automation with it; Smite after seeing Feint's change); the small creatures' attacks (seven of ten Shivs missed) "to do after the new numbers are in"; the disarmed NPC and the loot sentence together, "after I am happy with the current playtest".

**Next:** a playtest of the same fight on these numbers (the four pregens against the Ogre Chieftain, the Orc Warrior, the Grave Wisp and two Goblin Sneaks), then the class Actions' pass.

---

## The creatures' Reactions rebuilt (2026-11-27; the record: `reactions-design.md`, batch 3)

Decided with the action economy (a Reaction costs 1 AP of the creature's next turn; AP regained at the end of the turn; no Reaction Point); **built in the book (Chapter 14) and Foundry v0.0.535**:
- **Blood for Blood** (Orc Warrior): unchanged.
- **Backhand** (Ogre Chieftain): *Trigger:* an enemy ends its turn adjacent to the ogre. *Effect:* [V] 1d6 Bl and Pushed 2. It no longer throws a PC in the middle of its move.
- **Dying Flare** (Grave Wisp): 0R; *Trigger:* the wisp's damage reaches its Health Pool; the Special "then the wisp goes Down" goes.
- **Goblin Shriek** (Goblin Sneak; was Shriek and Scatter): *Trigger:* a Goblin ally goes Down; the goblin uses Jeer (1A) against the triggering creature; no Evade.
- **A rule for Chapter 14:** a creature, ally or enemy named by a Tag is one with that Tag ("a Goblin ally").

---

## The fight's length after playtest 12 (2026-11-28; Lucas: "4 can start now"; one decision at a time, nothing applied)

**Where it stands (playtests 11 and 12, `playtest-11.md`, `playtest-12.md`):** the aim is 3 to 4 rounds (3.5, decision 1 of the last section); the fight ends at **2.5 rounds** both times. The party deals **about 16 a PC turn** for the fifth fight in a row; the enemies' staying power is about **161** (the wisp 22, the orc 45, the ogre 90, two goblins of 2 ticks). The cost is **1.8 Rally Points a PC** (Normal; Hard is above 2). The damage lands on one PC (Aveline 122% raw in playtest 11, Durgan 94% in playtest 12).

**The arithmetic [Claude's, not a decision]:** a fight's length is about the enemies' staying power over the party's damage, so 3.5 rounds asks for **×1.4** (about 225). Its cost is about the enemies' damage a turn times their turns, and their turns grow with the length: ×1.4 rounds is ×1.4 cost (about 2.5: Hard) unless their damage a turn comes down. To stay at 1.8 with ×1.4 rounds, the enemies' damage a turn comes down to about **×0.7**; to stay under 2 (Normal), about ×0.8.

**Decision L1: which lever (PROPOSED, for Lucas):**

| | The lever | Rounds | Cost | What it does to the table |
|---|---|---|---|---|
| A | Enemy staying power ×1.4 alone | 3.5 | about 2.5 (Hard) | every fight one step harder; the swing on the front-liner grows (more enemy turns at the same hit size) |
| **B** | **Enemy staying power ×1.4 and enemy damage ×0.7 to ×0.8** | 3.5 | 1.8 to 2.0 (Normal) | **Claude's proposal:** the fight lasts, the cost stays; smaller hits make one bad round less decisive (the swing playtests 11 and 12 showed), and Shield of Faith's half and Rally Points still matter |
| C | PC damage ×0.7 | 3.5 | about 2.5 unless the enemies' damage also comes down | touches every class card, which is Lucas's own class pass; the PCs feel weaker |
| D | More enemies (a bigger CV for the normal fight) | longer | higher | changes the encounter budget, not the creatures; more GM turns to run |
| E | Keep the numbers, change the aim to 2.5 to 3 rounds | 2.5 | 1.8 | no work; the aim moves to what the fights show |

**Claude's proposal: B,** and if Lucas takes it, the next decisions one at a time: L2 the staying power's factor and how it lands on each rank (a Minion's ticks: 2 or 3), L3 the damage's factor (×0.7 keeps the cost; ×0.8 puts it near the edge of Normal), L4 the creatures' lines one by one, as in the last section's tables.

**Lucas (2026-11-28): "B at 0.8 preferably". DECIDED L1, not built:** enemy staying power about ×1.4 and enemy damage ×0.8. Claude's arithmetic: the cost lands about 1.8 × 1.4 × 0.8 ≈ **2.0**, the edge of Normal (Hard is above 2): the next playtest says on which side.

**Decision L2: the staying power on each rank (PROPOSED, for Lucas).** ×1.4 on the four creatures of the playtest fight is about 161 → 225.

| | How | Grunt | Standard | Elite | Minion | The fight's total |
|---|---|---|---|---|---|---|
| **A** | **×1.4 on Health; a Minion keeps 2 ticks** | 22 → **31** | 45 → **63** | 90 → **126** | 2 ticks | about 224 |
| B | ×1.5, rounder | 33 | 68 | 135 | 2 ticks | about 240 (about 3.7 rounds) |
| C | ×1.4, and a Minion 3 ticks | 31 | 63 | 126 | 3 ticks (a Tier 2 no longer kills it) | about 226 |
| D | the Elite takes most of it (it is 56% of the fight's Health already) | 25 | 54 | 140 | 2 ticks | about 225 |

**Claude's proposal: A.** It keeps the ranks' ratios (a Grunt half a Standard, an Elite two), and leaves the Minion as the creature that falls to one good hit (two goblins are 4 of the fight's 161; 3 ticks would change how they play, not the length). The splits, as decided before (Vigor takes the odd point; each creature's own split kept; the floor of a third rounded up): the ranks Grunt 31 (16 / 15), Standard 63 (32 / 31), Elite 126 (63 / 63); the creatures **Grave Wisp 31 (Vigor 11, Resolve 20)**, **Orc Warrior 63 (39 / 24)**, **Ogre Chieftain 126 (77 / 49)**. The CV doesn't change (the normal fight's budget is the same creatures). Next: L3, the damage's ×0.8 line by line.

**Lucas (2026-11-28), on A: "But then we are at the problem of enemies with high hp again no? Is it better to reduce the pcs damage? Though I feel like reducing it can be boring to players." Claude then offered more bodies (Minions) for the rest; Lucas: "Filling the map with bodies is not a great idea either, as we get the draw steel problem. Lets increase hp just by a tiny margin, for testing." DECIDED L2, not built: Health ×1.1 on every rank, a Minion keeps 2 ticks, the encounter's makeup unchanged.** Claude chose the factor (a "tiny margin"): the ranks **Grunt 24 (12 / 12), Standard 50 (25 / 25), Elite 99 (50 / 49)**; the creatures, each keeping its own split (Vigor takes the odd point): **Grave Wisp 24 (Vigor 9, Resolve 15)**, **Orc Warrior 50 (31 / 19)**, **Ogre Chieftain 99 (61 / 38)**. The fight's total about 161 → 177: **about 2.75 rounds**, not 3.5. A Standard stays under the 54 to 72 Lucas called "too much HP" (`research/combat-length.md`, lever 1). PC damage is not touched (C rejected), no more bodies (D rejected).

**What it does to L1 [Claude's arithmetic]:** L1's ×0.8 on damage was paired with ×1.4 rounds. With ×1.1 rounds the cost is about 1.8 × 1.1 × 0.8 ≈ **1.6** (easier than today's 1.8); ×0.9 gives about 1.8 (today's), ×1.0 about 2.0. That is L3.

**Lucas (2026-11-28): "Let's do 0.9". DECIDED L3, not built:** enemy damage ×0.9 (L1's ×0.8 was paired with ×1.4 rounds; with L2's ×1.1 the cost stays about today's 1.8 Rally Points a PC). The playtest then changes one thing: the length.

**Decision L4: the lines (PROPOSED, for Lucas).** Claude's method: each line's average ×0.9, the cut taken from its flat number, rounded to the nearest point (a tie: the smaller cut); **a line with no flat number keeps its die** (1d10, 1d10!, 1d6: a cut would mean a smaller die, ×0.8, more than asked). The Conditions, Boons and Banes and areas don't change. Averages: 1d10! about 6.1, 1d12! about 7.1.

| Line | Now (average) | ×0.9 | Proposed (average) |
|---|---|---|---|
| Rank Grunt / Minion Tier 3; Shiv, Slipping Touch Tier 3 | 2 + 1d12 (8.5) | 7.7 | **1 + 1d12** (7.5) |
| Rank Standard / Elite Tier 2; Hamstringing Axe, Barbed Javelin, Crushing Grip, Roar, Hurled Goblin Tier 2 | 2 + 1d10! (8.1) | 7.3 | **1 + 1d10!** (7.1) |
| Rank Standard / Elite Tier 3; Hamstringing Axe, Crushing Grip Tier 3 | 8 + 1d12! (15.1) | 13.6 | **7 + 1d12!** (14.1) |
| Pass Through Tier 3 | 4 + 1d12 (10.5) | 9.5 | **3 + 1d12** (9.5) |
| War Howl Tier 1 | 5 + 1d12! (12.1) | 10.9 | **4 + 1d12!** (11.1) |
| War Howl Tier 2 | 4 + 1d10! (10.1) | 9.1 | **3 + 1d10!** (9.1) |
| Knife in the Back, Great Sweep Tier 2 | 6 + 1d12 (12.5) | 11.3 | **5 + 1d12** (11.5) |
| Knife in the Back, Great Sweep Tier 3 | 13 + 1d12 (19.5) | 17.6 | **11 + 1d12** (17.5) |
| Hurled Goblin Tier 3 | 5 + 1d12! (12.1) | 10.9 | **4 + 1d12!** (11.1) |
| Crack the Ground Tier 1 | 20 + 2d12 (33) | 29.7 | **17 + 2d12** (30) |
| Crack the Ground Tier 2 | 11 + 1d12 (17.5) | 15.8 | **9 + 1d12** (15.5) |
| Kept: every Tier 2 of 1d10, every Critical of 1d10!, Dying Flare's 1d10, Lingering 1d10, Backhand's 1d6 | | | unchanged |

The rank table's "damage a turn at the table" column follows (about 7 / 8½ / 17 / 17). The fight's whole damage comes out about ×0.9 (the kept lines are the smallest ones).

**Lucas (2026-11-28): "Go for it". DECIDED L4 and BUILT (the book, Chapter 14, and `cards/stage0/bestiary.json`; Foundry v0.0.542):** the lines as proposed above, L2's Health in the ranks' table, the four creatures and Foundry's NPCs. Next: playtest 13, the same fight; it says whether 2.75 rounds is enough or the margin grows. **Playtest 13 (`playtest-13.md`): 3.0 rounds, 1.7 Rally Points a PC, 0 Downs; Lucas: "I think we nailed it".**

**The small creatures' attacks (2026-11-28, after playtest 13):** Claude's reading: a goblin's first Shiv lands about 62% against Armor Defense 14, its second (Doomed as a repeat since v0.0.535) about 35%, and a Shiv's Tier 1 does nothing. Lucas first proposed no null turns for anyone ("remove Null turns for good, including T1"); on learning the PCs' cards already have a Tier 1 and that an enemy floor would add about 8% enemy damage: "as a GM, Tier 1 isnt so bad [...] Should we really mess with the numbers? As they seem to be working well." **Kept as a suggestion** (`class-charter.md` rule 23): a PC's Tier 1 does something, an enemy's may be empty; **the numbers stay.** His Shiv answer from the Actions review ("Tier 1: Advance 1 instead of Evade") stays on file, for when a playtest shows the goblins as dead weight.

---

## A different encounter (2026-11-30; Lucas: "Yes" to building it; the setup: `playtest-14.md`)

**Why:** the same line-up was played six times (playtests 8 to 13); playtest 13 hit the aim, but one fight can't say whether CV 100 a PC prices every mix of ranks the same. **Built for playtest 14 (Claude's choices, for Lucas to change):** CV 400 as **three Orc Warriors and two Grave Wisps** (no Elite), five bodies as before; a 20 × 14 map with a stream (Difficult Terrain) crossed by a 3-square ford, two walls and a thicket; the enemies start 8 to 10 squares away, the wisps on the north flank. **Claude's estimate:** about 3.5 rounds and about 2 to 2.3 Rally Points a PC (the edge of Hard) against playtest 13's 1.7: three Standards and two Grunts deal about 68 a round at their defaults where the old line-up dealt about 56. **The question it asks:** at the same CV, does a fight without the Elite cost the same? If it costs clearly more, the Elite is cheap for its 200 (or the Standard dear for its 100), and that feeds the budget's decisions (section 6, C; MASTER-PLAN 2.3). **Next, suggested:** the Elite with fodder (the Ogre Chieftain, two Grave Wisps, three Goblin Sneaks, CV 390).

**Played (playtest 14, 2026-11-30; `playtest-14.md`, sections 6 to 10):** about 3.25 rounds and **4.1 Rally Points a PC (Deadly)**, 1 Down, against Claude's estimate of 2 to 2.3. The dice were ordinary. The estimate was wrong: see the next section.

## Playtest 14 against the decisions (2026-11-30; one fight; nothing decided, nothing changed)

**Lucas: "3 Standards plus 2 Grunts is Deadly by itself no?"** **Claude's answer: close to it.** On average dice and sound play it lands around 3 Rally Points a PC (the Hard / Deadly line), not Normal.

**The count [Claude's arithmetic; the party removes 68 a round and kills in the best order; average dice; the ranks' "damage a turn at the table": Minion about 7, Grunt 8½, Standard and Elite 17]:** a fight's enemy damage is about the sum of each enemy's damage a round × the rounds it lives, so it grows with **(the enemies' damage a round) × (their Health)**.

| Line-up (CV 400) | Damage a round | Health | Raw enemy damage | Rally Points a PC |
|---|---:|---:|---:|---:|
| Playtests 8 to 13 (Elite, Standard, Grunt, 2 Minions; Crack the Ground once) | about 56 | about 189 | about 94 | about 2.0 |
| Playtest 14 (3 Standards, 2 Grunts) | 68 | 198 | about 120 | about 2.5 |
| 4 Standards (decision 3: "one Standard a PC") | 68 | 200 | about 125 | about 2.6 |

**Each Reaction that fires adds about 5 to 10** (playtest 14's line-up has five: 3 Blood for Blood, 2 Dying Flares), which brings it to about 3. In play, the 4 flanking Boons, the orcs' stacked effects (Hindered, Prone, Vulnerable 1) on one PC, 0 damage prevented and a round 1 spent closing in took it to 4.1.

**What it shows:**
- **CV prices a creature's Health share, not its damage × the time it lives.** The Elite deals one Standard's damage a turn for 200 CV, and Minions die before they act. So the line-up of playtests 8 to 13 cost about a fifth less than the book's own normal fight.
- **The retune (×2.36 after playtests 8 to 10, then Health ×1.1 and damage ×0.9 after playtest 12) was tuned on that cheaper line-up.** Its six fights also rolled low for the enemies (playtest 13: 10½ a turn against 17).
- **So the book's normal fight, one Standard a PC, is Hard near Deadly on average dice today.** One fight; the count above reproduces playtest 13's "about 2 on average dice", which is why Claude trusts it as an anchor.

**The question for Lucas (OPEN, one decision; not proposed in detail yet):** which line-up is the normal fight's measure, and what moves.
- **(a) The Standard's damage** comes down to about ×0.75 to ×0.8. That brings 4 Standards to about 2.0 before Reactions, and makes the old line-up Easy to Normal.
- **(b) CV:** price the damage × staying power. The Elite becomes cheaper (or does more), a Standard dearer; the normal fight becomes about 3 Standards a party of four.
- **(c) The Reactions** (Blood for Blood, Dying Flare) are counted in the price of their creature.
- **(d) Keep it,** and call 3 Standards and 2 Grunts a hard fight's CV once the budget's bands are set (MASTER-PLAN 2.3).

The suggested next playtest (the Elite with fodder, `playtest-14.md` section 5) would show the other end: the count gives it about 2.

**Lucas's Incorporeal Tag (2026-11-30; an idea for the Bestiary pass, not decided; his words: `playtest-14.md` section 9).** Claude's notes for when it comes up:
- **Inside a wall:** does Line of Effect pass between it and the creatures outside? Walls block it both ways today, so the Tag must say whether it can attack from a wall and be attacked there. Sensing alone doesn't answer that.
- **Forced Movement reduced to 0, plus immune to Grabbed and non-[Magic] Immobilized,** removes most of a party's control: Drawing Light's Pull, Shove and Grab do nothing against it. His fallback (Favored on Break Free and Shake Off) is the lighter start.
- **Prone:** Trip isn't Forced Movement. The Tag should say whether it can be knocked Prone.
- **Ending its turn in a wall** uses the Escalation Die (dE), so it is small in round 1. Say whether that is the point.
- **"Moves through walls"** needs its own sentence beside Chapter 3's solid corners and Size.

**Playtest 15 (2026-11-30; `playtest-15.md`, sections 6 to 8): the Elite with fodder, 3.8 Rally Points a PC (Deadly), 1 Down, about 3.75 rounds.** This time it was luck on both sides: the party dealt 11.3 a PC turn (usually 16 to 17), and the ogre 31 a turn (its default is about 17). **The count matches once the party's real damage is used:** 45 a round gives 3.8 rounds and about 2.6 Rally Points a PC with Reactions; the ogre's dice did the rest. So the count's reading stands, but this fight doesn't confirm the line-up's "about 2" on ordinary dice; the four Orc Warriors (or a rerun) are the next check. **Strafe was played at one target in every playtest** (Lucas: "it can shoot three creatures and I haven't shot more than one ever"): about 1 more damage a PC turn where targets allow, so the party's measured 16 to 17 is a little low (Claude's estimate: fights about a quarter round shorter, about 5% cheaper). It doesn't explain playtests 14 and 15.

**Playtest 16 (2026-11-30; `playtest-16.md`): four Orc Warriors on an open field, the book's own normal fight, Strafe at three targets. 3.0 rounds, 2.6 Rally Points a PC (Hard), 0 Downs, on about ordinary dice: the count's number exactly.** The count has now held in three fights once the real party damage is put in. **The book's normal fight is Hard on ordinary dice.** The length is at the aim's floor (3.0), so cutting enemies or their Health would shorten it below the aim; **the lever that keeps the length is the enemies' damage a turn: ×0.75 gives about 1.95 (the top of Normal), ×0.6 about 1.55 (the aim).** OPEN for Lucas, with the other levers listed above.

### The bands after playtest 16 (Lucas, 2026-11-30)

**His words:** "Yeah, this should be considered a Deadly fight. This difficulty should be almost a ceiling difficulty." (about playtest 16: 2.6 Rally Points a PC, the book's normal fight, measured Hard by the bands of 2026-11-26).

**DECIDED:** a fight that costs about 2.6 Rally Points a PC is **Deadly**, close to the most a fight should cost. A PC's whole pool at Stage 0 is 6 or 7 Rally Points, so such a fight costs about 40% of it.

**The edges (PROPOSED by Claude, for Lucas; not built):** Easy up to 1; Normal above 1, up to 1¾ (its aim stays about 1½); Hard above 1¾, up to 2¼; **Deadly above 2¼, with about 3 as the ceiling** a fight is built for. Foundry's Encounter Log reads the old edges (`enclog.mjs`, `DIFFICULTY_LEGEND`, test t322): it changes once the edges are decided.

**What follows from it [Claude's reading]:** the book's normal fight (one Standard a PC) is now **Deadly on ordinary dice, two bands above Normal.** That settles the direction of the open lever: bringing the normal fight to its aim of 1½ needs the enemies' damage a turn at about **×0.6**, if the length stays at 3 rounds.

**Playtest 17 (2026-11-30; `playtest-17.md`): three Goblin Sneaks, two Grave Wisps and one Orc Warrior (CV 290, about 72 a PC), on the second map. 0.9 Rally Points a PC (Easy), about 1.75 rounds, 0 Downs; the count said about 1.05 before Reactions.** Four fights out of four on the count. **Found: Strafe at three targets takes Minions far below their CV** (two Strafes, 4 AP, killed all three goblins): a Minion's 30 assumes about one PC hit each. For the Minion rule and Strafe's class pass.

**The length stays (Lucas, 2026-11-30: "Let's keep like this then, no need to increase to 3.5").** DECIDED: the normal fight lasts about 3 rounds (the aim's floor), and no Health is added. So the cost comes down through the enemies' damage a turn alone (about ×0.6 for the normal fight at 1½; the open decision above).

### A Rally Point of a third (Lucas, 2026-11-30; the book and Foundry v0.0.583)

**The talk that led to it:** Claude's ×0.6 on the enemies' damage ("Wont reducing to x0.6 be too little damage for NPCs?") and fewer enemy AP ("No, this isnt great") were turned down, then PC Health ×1.73. Claude showed that any change that gets the cost to 1½ cuts the enemies' share of the party's Health per fight by the same amount. The only lever that doesn't is the Rally Point, which changes what a fight costs the day and leaves the fight as it plays (playtest 16 had 0 Downs). **Lucas: "Lets do 1/3, no HP increase and let future playtests dictate it."**

**DECIDED and BUILT:** a Rally Point removes ⌈Health Pool ÷ 3⌉. No enemy number and no PC Health changes. Measured in the new unit, playtest 16's 126 damage is about **2.0 Rally Points a PC** (62 for the four together), and each Rally Point is about 30% of the pool for that fight instead of 40%. The enemies' damage cut (above) is dropped. **The bands' edges wait on future playtests** (the proposal above was in the old unit).

**What it touches [Claude's reading]:** every heal "in Rally Points" (Steel Yourself, Lay On Hands, Tend) grows by a third, so the party recovers more in a fight with the same AP. A Down is no less likely, but getting back up heals more. The day: 6 or 7 Rally Points now heal about 2 to 2⅓ Health Pools, not 1½ to 1¾.

**Playtest 18 (2026-11-30; `playtest-18.md`): playtest 15's line-up again, the first fight with a Rally Point of a third. About 3.25 rounds, 1.1 Rally Points a PC in the new unit (1.4 in the old), 0 Downs**; the ogre rolled low (6 Tier 1s in 10) where in playtest 15 it rolled high. The two fights average about 2.0 in the new unit, close to the count. **Minions again died in round 1 having done almost nothing** (1 damage from three goblins): with playtest 17, the Minion's CV of 30 looks too dear against a party with Strafe. For the budget.

**Playtest 20 (2026-12-01; `playtest-20.md`): playtest 14's line-up (3 Standards, 2 Grunts) at the ford. About 2.9 rounds, 1.8 Rally Points a PC in the new unit (about 2.3 in the old), 0 Downs** (Aveline down to 1 Health before Lay On Hands). **The count held on the orcs** (99 dealt against about 102 for their six turns); **the Grave Wisps dealt 12 of about 42**, which is the whole gap. **War Howl was 43 of the orcs' 99** (an area against Mind Saves the PCs fail: five Tier 1s in six); the Standard's "about 17 a turn" counts one target, so an area on two or three PCs needs its own price when the Orc Warrior's Actions are reviewed. **The Encounter Log's band label still uses the old edges in the new unit** (it called this "Normal"); Claude's proposed edges converted to the third: Easy up to ¾, Normal up to 1⅓, Hard up to 1⅔, Deadly above, about 2¼ the ceiling (for Lucas, with the playtests).

### The bands, as a share of Health (Lucas, 2026-12-01: "A"; Foundry v0.0.598)

**The question:** after the Rally Point became a third, the bands' edges (set in the old unit, a quarter) read every fight about a quarter easier; playtest 20 was labelled "Normal" though it is the fight Lucas called Deadly in playtest 16. Claude asked what a band measures: **A, how dangerous the fight is** (the share of the party's Health it takes), or **B, what it costs the day** (Rally Points a PC, the edges kept as numbers, so every fight one band easier).

**DECIDED (A):** a band names the fight's danger and is written **as a share of the party's Health Pool taken** (all the damage that reached the PCs' Health, healed or not, over the Health Pools added together), so a change to the Rally Point never moves it again. **Easy up to 25%; Normal up to 45% (aim about 37%); Hard up to 55%; Deadly above 55%, with about 75% the most a fight is built for.** (Claude's proposal of 2026-11-30 in the quarter, converted: 1 RP = 25%.) **The cost in Rally Points a PC stays a separate number: the day's cost, for the budget** (how many fights a day).

| Fight | Health taken | Band |
|---|---:|---|
| Playtest 17 (goblins, wisps, one orc) | 22% | Easy |
| Playtest 18 (the Elite with fodder) | 37% | Normal |
| Playtest 19 (the same, 3-tick Minions) | 53% | Hard |
| Playtest 20 (3 Standards, 2 Grunts) | 61% | Deadly |
| Playtest 16 (4 Standards) | 65% | Deadly, near the ceiling |
| Playtest 15 (the Elite with fodder, high ogre dice) | 95% | above the ceiling (1 Down) |

**What follows [Claude's reading]:** the book's normal fight (one Standard a PC) is Deadly; a Normal fight is about 37% of the party's Health, a little over half of playtest 16's. That is the budget's job (MASTER-PLAN 2.3): the CV of each band, with the two prices playtests 17 and 20 showed (a Minion against Strafe; an area like War Howl on two or three PCs).

### The budget, decision 1: the CV of each band (2026-12-01; DECIDED, Lucas: "Lets go with the proposal"; the book: Chapter 14 "Building an encounter")

**The finding it starts from:** with the bands as a share of Health, the book's normal fight (CV 100 a PC, one Standard a PC) takes about 63% (playtests 16 and 20): **Deadly.** So the budget's first number is what CV a Normal fight (aim about 37%) is.

**The curve [Claude's arithmetic, the count]:** a fight's enemy damage grows with (the enemies' damage a round) × (the rounds they live), and both grow with CV, so **the share of Health taken grows with the square of the CV**: about 63% × (CV a PC ÷ 100)². Checked against the fights on today's numbers:

| Fight | CV | Taken | The curve |
|---|---:|---:|---:|
| Playtest 16 (4 Standards) | 400 | 65% | 63% |
| Playtest 20 (3 Standards, 2 Grunts) | 400 | 61% | 63% |
| Playtests 15, 18, 19 (Elite, 2 Grunts, 3 Minions; the mean) | 390 | 62% | 60% |
| Playtest 17 (Standard, 2 Grunts, 3 Minions) | 290 | 22% | 33% (the Minions, swept by Strafe: decision 2) |
| Playtest 13 (Elite, Standard, Grunt, 2 Minions) | 410 | 43% | 66% (the enemies rolled 10½ a turn against 17) |

**Proposed (decision 1):** the unit stays (a Standard is CV 100); the bands move. **Easy up to CV 60 a PC (about 23%); Normal up to 80 (about 40%; its aim CV 75, three Standards against four PCs, about 35%); Hard up to 90 (about 51%); Deadly above 90, up to about 105 (about 69%), the most a fight is built for.** The bands are narrow at the top because the curve is steep: 10 CV a PC near 100 is about 12% of the party's Health. Chapter 14's "CV 100 a PC is a normal fight" would become CV 75.

**The other way (not recommended):** keep "CV 100 a PC is normal" and raise every rank's CV by a third (a Standard 133). The same fights in other numbers; it breaks "a Standard is one PC".

**Decision 2, the Minion's CV (Lucas: "Minion, even with 3 ticks, are not worth 30?"). Claude's answer: with 3 ticks, about 30, yes; the 10 to 15 was the 2-tick Minion.** A creature's CV goes with the square root of (its damage a round × the party's damage it soaks), the same square law: a Standard (17 × 50) is 100, so a Grunt (8½ × 24) comes out at 49, its 50. A 3-tick Minion soaks about one and a half PC attacks (Tier 1 one tick, Tier 2 two, Tier 3 three; a three-target Strafe at Tier 1 no longer kills it), about 7 of the party's damage, and deals about 7 a turn when it acts: about 25 by the formula, and in playtest 19 (the only fight with 3 ticks) the three goblins dealt 25 and ate about 9 of the party's AP, about 15 raw damage each by the count, which is CV 30's worth. **Proposed: keep 30, and check it in the next fights with Minions.** (The formula gives the Elite about 160, but the three fights with the Ogre Chieftain landed on the curve at 200: kept.)

### The budget as a calculation (2026-12-01; DECIDED, Lucas: "Yes" after the test below; the book: Chapter 14 "The Encounter Score")

**Lucas:** "Many games do miss the 'adding more enemies isnt the same price as their CV, because of AP', Nimble as well has this and even a table in the discord to help out with that. Do you think we can add some kind of calculation, even if its complex [...] to calculate rank, number of enemies of that rank, and then come up with the budget?"

**The derivation [Claude's arithmetic, the count]:** the party kills the enemies one after another; each enemy deals its damage a round for as long as it and the ones killed before it take to remove. For n identical enemies that is n(n+1)/2 × (damage × Health) ÷ the party's damage, so the cost has a square part (each enemy keeps the others alive) and a linear part (each enemy acts before it dies). A creature's CV goes with √(damage × Health) (a Grunt comes out at 49), so with every CV written in Standards (Standard 1, Elite 2, Grunt ½, Minion 0.3), **the share of the party's Health a fight takes on average dice is about**

> **Score = (T² + Q) ÷ (2 × N²)**, where T is the enemies' CV added up, Q is each enemy's CV squared and added up, N the number of PCs; × 100 gives the percent.

Read the band straight off the score: **Easy up to 25, Normal up to 45 (aim 37), Hard up to 55, Deadly above, about 75 the most.**

**Checked against the fights on today's numbers (four PCs):**

| Fight | Score | Taken |
|---|---:|---:|
| Playtest 16 (4 Standards) | 62 | 65% |
| Playtest 20 (3 Standards, 2 Grunts) | 61 | 61% |
| Playtests 15, 18, 19 (Elite, 2 Grunts, 3 Minions; the mean) | 62 | 62% |
| Playtest 17 (Standard, 2 Grunts, 3 two-tick Minions) | 32 | 22% (Strafe swept the 2-tick Minions) |
| Playtest 13 (Elite, Standard, Grunt, 2 Minions) | 70 | 43% (the enemies rolled 10½ a turn against 17) |

**What it sees that a CV total doesn't:** the number of enemies (T²), one big creature (Q: an Elite counts more than two Standards, since its Health can't be killed piece by piece: Elite and Standard 44, three Standards 38, the same CV 300), and the party's size (N²: four Standards against five PCs is 40, Normal). Eight Minions alone score 20 (Easy), as Chapter 14 says; sixteen score 76 (the book says Hard: the formula doesn't see that a multi-target Strike hits several Minions).

**What it doesn't see (said in the rule, P8):** dice, Reactions, terrain, focus fire, a Minion swept by a Strike against several targets, an area like War Howl on two or three PCs (that is the creature's own price, the next decision).

**Proposed:** Chapter 14 gives the formula, a worked example, and a short table of common line-ups for four PCs (for the table without a calculator); Foundry shows the score and the band when enemies are in the combat (a later version). Decision 1's CV-a-PC table stays as the quick read for four PCs.

### The score's test (2026-12-01; Lucas: "run a few tests, calculate vs the playtests [...] check the possibility of upgrades to the math. Then compare the final version with the first draft")

**The scripts:** `ruler/encounter-score/` (the SIM can't run today's creatures: it keeps the old frozen Bestiary). Two benches: **the eight playtests on today's numbers** (13 to 20), and **a rank-level dice model** (today's ranks, the best kill order, Down PCs stop acting, zipper turns) run on 23 line-ups × 3 to 6 PCs, 1,500 fights each.

**1. Against the playtests:** the first draft is centred (eight fights: 64% taken on average, the score says 59%) but each fight misses by about 19 points. **That is the dice, not the formula:** the same line-up took 45%, 57% and 100% (playtests 18, 19, 15), and 61% and 109% (20 and 14). No formula can predict one fight better than the dice allow; eight fights can't tell the versions apart (every version below misses by 19 a fight and 12 to 13 a line-up's mean).

**2. Against the dice model (the shape):** the square holds. CV added up (the linear way) misses by 7.8 points on average and up to 38; **the first draft by 4.5, up to 19.** In the model a fight lands in its own band about half the time and within one band about two-thirds of the time (4 Standards: 47% and 68%): a band is the average, never a promise.

**3. The upgrades tried:**

| Version | Dice model: mean miss (max) | Playtests: a fight / a line-up's mean |
|---|---:|---:|
| **A. The first draft** (Standard 1, Elite 2, Grunt ½, Minion 0.3) | 4.5 (19) | 19.4 / 12.2 |
| B. A + a first-strike term (+ ¼ × T ÷ N: every enemy acts once before it can be killed) | 3.7 (18) | 19.7 / 12.5 |
| C. B + the weights the model fits (Elite 1.7, Grunt 0.45, Minion 0.2) | **1.8 (9)** | 18.9 / 13.1 |
| D. B + Grunt 0.45, Minion 0.2, the Elite kept at 2 | 2.9 (14) | 19.1 / 12.4 |

- **The first-strike term** fixes small fights against big parties (the model's 4 Grunts against 6 PCs: 9 taken, the draft says 6). About 1 point of the 4.5; it adds a third piece to the formula. **Not worth it.**
- **The Elite at 1.7** is most of C's gain, but **the playtests say 2:** the three Elite fights (playtests 15, 18, 19: 67% on average) cost as much as the Standards' line-ups, as the draft says. The model's Elite is the bare rank (a Standard with 99 Health and one extra turn); the Ogre Chieftain's Backhand and real kit are what make it 2. **Keep 2.**
- **The Minion at 0.2:** the model says so even without Strafe; playtest 19, the only fight with 3-tick Minions, sat on the draft's 0.3. **Keep 0.3 and watch** (the next fights with Minions).
- **Death spiral** (Down PCs stop acting, so a deadly fight runs longer than its square): tried as a multiplier; the model found no gain.
- **The absolute level:** the playtests run about 8% above the draft on average (within their noise). Not changed.

**Verdict [Claude's]: the first draft stays as it is.** The one upgrade the evidence supports everywhere is none: what improves the fit in the model is either contradicted by the real fights (the Elite) or too small against the dice (the first-strike term) or not yet measured (the Minion). Next data that would change it: more fights with Minions and with an Elite.

### The budget, decision 2: an area's price (2026-12-01; DECIDED, Lucas: "Good, continue"; the book: Chapter 14 "Its other Actions")

**The question (from playtest 20):** War Howl dealt 43 of the orcs' 99; does an Area Action that hits several PCs need its own price, beyond a Standard's "about 17 a turn"?

**What the logs say:** War Howl was used 8 times in playtests 14, 16 and 20 and caught **1.6 PCs on average** (1, 1, 2, 2, 1, 2, 1, 3). Its card (`cards/orc-warrior-redesign.md`) was priced for **two PCs in the Area**, and its numbers sit on Chapter 14's reference for a Standard's Round Action against "each of up to two". **The orcs' damage a turn stayed at the rank's:** 14 a turn in playtest 16, about 16½ in playtest 20 (with its three War Howls). An area is used in place of attacks, not on top of them. Claude's reading in `playtest-20.md` (point 3) was wrong and is corrected there.

**Proposed: no new price, one sentence in Chapter 14** under "Its other Actions": *An Area Action is priced as hitting two creatures (the reference's "each of up to two"); one that will usually catch three or more (a wide area placed on a crowd) deals about two-thirds of that to each.* The Ogre Chieftain's Crack the Ground (a Line 3, its Encounter Action) is the Elite's own budget and stays.

### The budget, decision 3: the Minion cap (2026-12-01; DECIDED, Lucas: "B"; REPLACED 2026-12-24)

**Replaced (Lucas, 2026-12-24: "Apply all three"):** every Minion counts its whole CV. The dice model below had no squads; the Ruler's exact count gives 24 for eight Minions and 45 for twelve, against 12 and 20 (`ruler/stop-1.md`).

**The test (the dice model, `ruler/encounter-score/`):** up to about one Minion a PC the score holds (3 Standards and 4 Minions: the score 54, the model 52); past it, it overprices each further Minion (3 Standards and 6: 68 against 62, 54 with Strikes that sweep; 12 Minions alone: 36 against 24, 11 with sweeps): more of them die before they act. **Options:** A, a cap of one Minion a PC; **B, no cap, each Minion past one a PC counts 0.15**; C, a note only. **Lucas: B.** With it, 3 Standards and 6 Minions score 74 (the model 75 on the score's scale), 8 Minions alone 12 (the model 12), 12 Minions 20 (the model 29, 13 with sweeps). *(Corrected the same day: Claude first quoted these on the model's scale, ×0.82, and the book's bullet said "about 10" and "about 16"; caught by the v0.0.600 build. The table above is on the model's scale too, which is why its score column reads lower than Chapter 14.)* **The Boss's cap waits with the Boss** (parked, MASTER-PLAN 2.2).

### Decision 18, the roles (2026-12-01; DECIDED: D, below)

**What stands:** roles are "ready sets of ratings to start from and a way to play the creature, with no rules of their own" (Striker, Soldier, Skirmisher, Artillery, Controller, Leader); G8 put them after the Default Standard; Chapter 14 says they are not rebuilt. **The research (`research/monster-building.md`):** 4e's first role numbers (set by symmetry) were undone in 2010; Bilsland: roles are enforced by effects that work even on a miss, kept mild; Draw Steel: roles are a flat Stamina offset and +0 or +1 damage, "descriptive", and one role alone makes "dull, grindy combat"; 13th Age: one stat line for every role, roles are labels for building a team; Pathfinder 2e's road maps (roles as ready ratings) are called colorless.

**What the budget adds:** the Encounter Score prices a creature by √(damage × Health). **So any role number that changes damage × Health changes the creature's CV;** one that keeps the product keeps it.

**The options:**
- **A. Roles are jobs, not numbers:** every creature of a rank has the rank's numbers; its role says what its Actions do (a Soldier holds and punishes moving, Artillery attacks from range and has an area, a Controller sets conditions, a Skirmisher moves and hits, a Leader helps its allies, a Brute hits hardest). The score needs nothing.
- **B. A + one trade, the same for every role (Claude's pick):** a creature may move its numbers along the score's line: **damage ×1.25 and Health ×0.8** (a glass cannon: Brute, Artillery) **or damage ×0.8 and Health ×1.25** (a wall: Soldier). Its CV stays. Defenses and Modifiers never move (decision 12). One rule, no table.
- **C. Ready offsets for each role** (Draw Steel, 4e after 2010): a table of Health, damage, Defense and Speed shifts by role. More to read, and every row must be priced to keep its CV.

**Claude's reading:** B gives the variety players notice (a creature that drops fast and hits hard) without a table, and the score stays true. The ratings (Terrible to Extreme) are the next question; with A or B they aren't needed for roles.

**Lucas: "But isnt it easier to create a table of average per attribute/hp/modifiers/dmg, and assign them to the roles? Like how pf2e does it?"** Claude: yes, if the CV is computed from the columns picked, not fixed by rank (Pathfinder 2e doesn't price its road maps: an Extreme-damage, Low-AC monster costs the same XP). **Option D: a ratings table of three columns, roles as presets of it plus their job, the CV computed. DECIDED (Lucas, 2026-12-01: "D").** The ratings come back, as three columns.

**The table and its prices [Claude's arithmetic: 2d12 + Modifier against DC 13, Tier 2 from the DC, Tier 3 from DC + 7; a PC's Strike 2.5 / 7 / 12 by Tier; the CV goes with √(damage × Health)]:**

| Rating | Health | Damage | Both Defenses | Both Modifiers |
|---|---|---|---|---|
| Low | ×0.8 | ×0.8 | −1 (the party deals ×1.085: Health worth ×0.92) | −1 (its damage ×0.87) |
| Moderate (the rank's default) | ×1 | ×1 | +0 | +0 |
| High | ×1.25 | ×1.25 | +1 (×0.915: Health worth ×1.09) | +1 (×1.13) |
| **A step's price on the CV** | **×1.12** | **×1.12** | **×1.045** | **×1.065** |

One Defense or one Modifier alone is about half a step. **The CV = the rank's CV × each step's price, rounded to 5.** Speed is a role's job, not priced (to measure).

**The presets (Lucas, 2026-12-01: "they work"; DECIDED; the book: Chapter 14 "Ratings" and "Roles", the Glossary):** Striker (damage High, Health Low), Soldier (Health High, Defenses High, damage Low), Skirmisher (Defenses High, Health Low; Speed +2, unpriced), Artillery (damage High, Health Low, Defenses Low), Controller (Modifiers High, damage Low), Leader (all Moderate; its Actions carry its worth); a Standard's CV 100, 105, 95, 95, 95, 100. Every role stays within about 5% of its rank. The four playtest creatures map as Orc Warrior Soldier, Grave Wisp Skirmisher, Goblin Sneak Skirmisher (a Minion), Ogre Chieftain Striker; their numbers stay their own until they are restated against the table. **Left:** Speed's price (to measure); Foundry's NPC Builder on the table (MASTER-PLAN 2.6).

**The four playtest creatures measured against the table (Lucas, 2026-12-01: "measure the current npcs, dont change anything"; nothing changed):**

| Creature | Health | Defenses | Modifiers | Damage lines | Ratings it reads as | CV by the table | Its CV now |
|---|---|---|---|---|---|---:|---:|
| Orc Warrior (Standard) | 50 (31 / 19): Moderate | 13 / 13: Moderate | +2 / +2 | Basic attacks the rank's; War Howl a little under the "each of two" reference | all Moderate | 100 | 100 |
| Grave Wisp (Grunt) | 24 (9 / 15): Moderate | 12 / 14: a point moved, Moderate | +2 / +2 | Basic attacks the rank's; Pass Through exactly the Grunt's "each of two" reference | all Moderate | 50 | 50 |
| Goblin Sneak (Minion) | 3 ticks | 13 / 12: Ward Defense one Low (half a step) | +2 / +2 | Basic attacks the rank's; Knife in the Back at the *Grunt's* Round Action reference | Defenses half a step Low | 30 (29) | 30 |
| Ogre Chieftain (Elite) | 99 (61 / 38): Moderate | 14 / 12: a point moved, Moderate | +2 / +2 | Basic attacks the rank's; Great Sweep exactly the Standard's "each of two"; Crack the Ground its Encounter Action | all Moderate | 200 | 200 |

- **None of the four follows a role's preset:** all are the rank's default numbers, and their roles live only in their jobs (Claude's mapping: the orc a Soldier by job, the wisp and the goblin Skirmishers, the ogre a Striker). Restating one as its role would change its numbers: not done.
- **What the table doesn't price (for the Actions' pricing, next):** the orc's Blood for Blood and Cornered; the wisp's Dying Flare, Drifting, and its Resistance, Weakness and Immunity (Holy 3 against two Paladins); the goblin's Goblin Shriek and Knife in the Back (a Grunt-sized Round Action on a Minion); the ogre's Backhand, Hurled Goblin, and the riders on its Basic attacks (Grabbed, Staggered).
- **At the table:** the orc about 15 a turn (14 in playtest 16, 16½ in 20) against its 17: Moderate. **The wisp under its 8½** (about 7 in playtest 14, 2½ in 20): Slipping Touch does nothing on a Tier 1 and the Paladins' Holy hits its Weakness. The goblin about 8 an act with 3 ticks (playtest 19) against its 7. The ogre swings with its dice (31 a turn in playtest 15, low in 18 and 19).

**The presets dropped (Lucas, 2026-12-01: "should we remove presets? having a role name is good to help people know what is what, but does it help gm build npcs?", then "Yes" to Claude's proposal).** None of the four playtest creatures used a preset; each got its role through its Actions. Presets invite the colorless trap (numbers with no job), fight a creature whose idea needs Moderate numbers, and duplicate the ratings. **DECIDED:** a role is a name and a job (a label, not numbers); each role keeps a one-line hint ("Often: damage High, Health Low"); a creature's CV always comes from its own ratings. Chapter 14 "Roles" and the Glossary rewritten.

### Pricing what a creature adds (2026-12-01; DECIDED, Lucas: "A is fine"; the book: Chapter 14 "Pricing what a creature adds")

**The method:** an extra is priced by what it adds to a fight. Damage X: CV × √(1 + X ÷ its damage in a fight) (Minion 7, Grunt 21, Standard 42, Elite 85; since 2026-12-24 Standard 26, Elite 58, `ruler/stop-1.md`); Health Y: CV × √(1 + Y ÷ its Health), a Weakness dividing the same way. **A: one Reaction and one Feature at the rank's size come free** (the ranks' "damage a turn at the table" was measured with them firing; all four playtest creatures have exactly one Reaction). **Open, not decided:** (the riders' values: decided below) the Grave Wisp's Resistance / Weakness / Immunity; whether the Goblin Sneak is restated at CV 40 for Knife in the Back (the method gives 39), left at 30 until Lucas says (he asked for no change to the creatures).

**The condition riders' values (Lucas, 2026-12-01: "Yes, note that it is mostly a margin, its unlikely that a NPC follows the numbers to the T"; DECIDED; the book: Chapter 14 "Pricing what a creature adds").** [Claude's arithmetic] An AP a PC loses ≈ 3.3 damage (a PC's AP deals about 4.5; the fight runs 4.5 ÷ 68 of a round longer, the enemies dealing about 50 a round); a Boon on an enemy's attack ≈ +1.1 (+1 on the roll ≈ ×1.13 on a swing of about 8½). Vulnerable 1 (EoT) 3; Hindered 1½; Hindered X ½ a point (added 2026-12-23, Lucas: "add the worth"; arithmetic from Hindered and Immobilized, not measured); Grabbed 6; Prone 4; Immobilized 2½; Staggered 1; Half-Blinded 1; Taunted 1; Lingering 1d10 9 (playtest 20: Aveline's cost her 10); Dazed or Slowed 3.3 a point (the book rounds to 3). A rider is its worth × the chance it lands. **Written in the book as a margin, not a target** (Lucas's words).

**Resistances, Weaknesses and Immunities (Lucas, 2026-12-01: "Add B but mention C for GMs who want to include them and be more specific"; DECIDED; the book: Chapter 14 "Pricing what a creature adds").** They stay out of the CV (their worth is the party's matchup: the Grave Wisp is about 46 against two Paladins, 50 against a party with no Holy); the GM counts an Immunity to the party's main type by eye. **Optional closer count** for GMs who want it: N × (Health ÷ 7) × the share of the party's hits of that type, in Health; an Immunity as a Resistance of 7.

**The Goblin Sneak's CV (Lucas, 2026-12-01: "Third, but keep watch on future playtests, see if this margin changes or not"; DECIDED).** It stays at 30 with Knife in the Back as written (the method says 39; playtest 19, the one fight with 3-tick goblins, sat on 30). **WATCH:** in each playtest with goblins, note their damage in the fight (playtest 19: 25 for three) and whether Knife in the Back fired; if the goblins keep dealing about a third more than a Minion's 7 an act, restate them at 40.

**Playtest 21 (2026-12-01; `playtest-21.md`): three Orc Warriors, the first Normal fight by the score (38). 19% taken (Easy), about 2.1 rounds, 0 Downs.** The orcs rolled 9 a turn against 17, never used War Howl, passed their Blood for Blood, and lost one in round 1 to a lone Charge: 4 enemy turns instead of about 7. About 1½ spreads below the average: one fight, not evidence against the score. **Next:** the same line-up again with the orcs played to their cards. **Found:** a creature's play moves its fight as much as its dice; a "how it fights" line on each stat block (for later).

**Playtest 22 (2026-12-01; `playtest-22.md`): the three Orc Warriors again, played to their cards. 51% (Hard), 2 rounds, 0 Downs.** With playtest 21 (19%), the two runs average 35% against the score's 38: **the score holds on this line-up.** War Howl was 69 of the orcs' 92 and caught 2.5 PCs on average (the area rule prices two). **WATCH: the PCs' Mind Saves** were Tier 1 8 times in 10 (13 in 16 with playtest 20) against about 4 in 10 expected: if it stays there, War Howl is worth more than its card.

### The Orc Warrior's War Howl, replaced (2026-12-01; DECIDED, Lucas: "Yes, it is good"; the book and Foundry v0.0.603)

**Lucas:** "area of effect cards should be more for encounter frequency or 3ap cards, something rarer or harder to use. OW war howl should likely be a 2 creature attack, more axe themed ability." (The rule is in Chapter 14; War Howl breaks it until replaced.)

**Draft: Cleaving Arc** (Round, 2 AP; [Arms, Weapon, Melee, Strike]; Reach (1); up to two creatures; Arms vs. Armor Defense). *The axe goes through the first and doesn't stop.* Requirement: the second target is adjacent to the first. Tier 2: [V] 5 + 1d12 Sl. Tier 3: [V] 11 + 1d12 Sl; Hindered (EoT).

- **Price:** Tier 2 / 3 are the Standard's reference for "each of up to two" (11½ / 17½ a target) [the book's reference]; Hindered on a Tier 3: 1½ × about 1 in 5, about 0.3 a target [Chapter 14's margin]. Inside the rank.
- **Its job:** the Soldier's (holds the line, punishes clumped PCs); the Requirement makes the PCs' spacing a decision; Hindered echoes Hamstringing Axe.
- **What it changes:** the orc loses its only Resolve damage (War Howl was 75% of its damage in playtest 22 and Resolve all of it) and its Power roll and [Fear]. Orcs become all-Vigor: PCs get Bloodied, rarely Strained. Its Power Modifier stays for its DCs.
- **Siblings:** the Ogre's Great Sweep is the same numbers at Reach 2 with no Requirement and no rider; Cleaving Arc is the orc's smaller, conditional version.

### What a Minion is for (Lucas, 2026-11-30; a question, nothing decided)

**His words:** "So their cost is mainly redirecting Actions towards them? I do tend to attack them first as they are easy to die and cause flanking and such, so they eat the early APs. Eating AP is a very good thing in most systems, specially Pathfinder 2e [...] I think this has been the minions job so far, by redirecting damage to them, they 'prevent' others from taking. Am I correct? Is this taken into account?"

**Claude's answer:**
- **Yes, that is most of a Minion's worth, and Claude's count does take it in:** a Minion's "Health" in the count is the party's damage spent on it, which pushes back the death of every other enemy. For playtests 15 and 18's line-up, the three goblins add about 17 raw damage to the fight: about 5 of their own, **about 12 through the delay they cause** (the AP they eat).
- **The CV doesn't: it is a placeholder** ("about three of them count for one PC", Chapter 14). By the count, 90 CV of Minions adds about 17 raw damage, where 100 CV of a Standard adds about 50 (four Standards against three). **A Minion is worth about a third of its price per CV in the count.**
- **In play it was less still.** Playtests 17 and 18: the goblins ate about 3 AP of the party's 52 or so in a fight, a quarter of what a Standard eats (about 12, three PC turns); their overkill soaked about 23 damage in playtest 18; and **a three-target Strafe took a goblin at no AP cost at all**, while still hitting two other enemies. Their flanking only counts while they live, and they died before most enemies acted.
- **The levers, for the budget (not proposed yet):** a lower Minion CV (about 10 to 15 by the count); Minions that are harder to sweep (a Strike against several targets, such as Strafe, removes at most one tick from each); or Minions that do their job before dying (they arrive later, act early, or keep Goblin Shriek's kind of revenge Reaction).

**Lucas's question (2026-11-30): ticks by damage thresholds?** "So damage roll still matters, but no longer T2 = 2 ticks etc. So like, 1 tick = 1 damage, 2 tick = 4 damage, 3 ticks = 6 damage. Reading the logs/playtest, would something like this help?" **Claude's reading of the logs (not decided):** every hit that took a goblin in playtests 15, 17 and 18 dealt 2, 2, 2, 5, 13, 6, 6, 8, 14, 4 and 5. Under those lines **not one goblin would have lived longer**: a Tier 2 deals 1[W] + [Mod], almost never under 4, and a Tier 1's [Mod] of 2 removes 1 tick, as now. To change the outcomes, the 2-tick line would sit near 8 (then 4, 5, 6 and 6 fail, and 8, 13 and 14 kill), which makes a Minion a creature of about 8 Health with a table on top. **What thresholds would do:** one rule for all damage (a Save Action, a Lingering, a Collision would need no special case: Chapter 14's rules 2 and 4 fold in), at the cost of the link to the Tier. **What the logs show as the problem:** a three-target Strafe takes a goblin at no extra AP, and the goblins die before they act. Thresholds don't touch either at those numbers.

**DECIDED and BUILT (Lucas, 2026-11-30: "Doing a default 3 Ticks for a minion like the goblin", then "Yes, go for it"; the book and Foundry v0.0.585):** a Minion has **3 ticks** by default, the Goblin Sneak 3; the tick rules unchanged; the CV stays 30. **Claude's reading before it:** every goblin in playtests 15, 17 and 18 would have lived through the hit that took it, on 1 tick (Bloodied). Each Minion costs about one more hit (3 to 4 more party AP for three of them), a three-target Strafe no longer clears them, and they live to act. By the count, the goblins' worth in playtest 15's line-up goes from about 17 raw damage to about 27 to 34 (55 to 70% of a Standard's per CV, against a third); the fight costs about 0.15 to 0.3 Rally Points a PC more in the new unit and lasts about a quarter round longer. **The next playtests check it.**

**Playtest 19 (2026-11-30; `playtest-19.md`): the same line-up with 3-tick Minions. 1.6 Rally Points a PC (Normal), about 3.3 rounds, 0 Downs.** Every goblin acted once before dying (25 damage, against 1 in playtest 18) and they ate about 9 to 10 of the party's AP (about 3 before). The three fights of this line-up average about 1.9 in the new unit. **Claude's verdict, for Lucas: keep 3 ticks;** CV 30 looks about right after one fight.

### Speed's rating, decision S1 (2026-12-03; DECIDED, Lucas: "B"; the book: Chapter 14 "Ratings" and "Speed, Size and Steadiness", the Glossary)

**The question:** Chapter 14 said Speed is free, "balanced inside the creature" (a fast creature pays "a downside"), with no measure of how much: the kind of ambiguity the system is meant not to have. **The evidence then:** the old SIM's maps (SIM-2, 2026-11-12, old rules, `archive/ruler-old/legacy-2026-11/maps.md`): ±1 Speed on a Standard 0 on an open field, about 1 to 4 DE a fight on a map (2 to 8% of its damage in a fight), and it undercounts (its PCs never kite, its Archers never move). Why it matters in 2d12: an Advance costs 1 AP whatever its length, so a point of Speed is worth a whole AP each time it saves an Advance or reaches the back line, and it decides whether kiting works (playtest 25: Orc Warriors "simply leave" Burning Ground).

**The options:** A, keep it free and balanced inside; **B, Speed as a fourth column of the ratings (Low 4, Moderate 5, High 6), priced on the CV**; C, Speed a role's job only, no number.

**DECIDED (B):** Speed is a rating: Low 4, Moderate 5, High 6, **×1.05 on the CV a step (a placeholder [judgment, inside the old SIM's 2 to 8%], to measure)**; each point past 6 or under 4 another step; flying, climbing, burrowing and teleporting are Features, priced as what a creature adds; a Minion takes the Speed rating too; the Skirmisher's hint reads "Speed High". Size and Steadiness stay free.

**Assumptions Claude made (Lucas can revert):** the ×1.05 a step (a little under half a Health step); flying and the rest as Features, not Speed; **the Goblin Sneak and the Grave Wisp (Speed 6) keep their CVs (30, 50) until the measurement** (by the new column they read 31.5, still 30, and 52.5, which rounds to 55): changed only once the price is measured.

**Next: the measurement** (step 1, the playtest logs: the AP the enemies spent moving and the turns one square short; step 2, a distance model in `ruler/encounter-score/` to price ±1 Speed on today's rules). Then the placeholder is replaced.

### Speed's price, step 1: the playtest logs (2026-12-03; a measurement, nothing changed)

**The method [Claude's count, `playtest-14.md` to `playtest-18.md`, the five with turn-by-turn logs: 45 enemy turns]:** in each enemy turn, each run of moves with no other Action between (Advances, and a Charge's move) is D squares; the Advances it needs at Speed s are ⌈D ÷ s⌉ (less one when a Charge carried part). The same runs counted again at Speed − 1 and + 1. A Charge's reach and Difficult Terrain are read as logged; an Advance split to go round a wall (Foundry has no path search) counts as one run.

| Creature (Speed) | Turns | Squares moved | Advances logged | Needed now | at −1 | at +1 |
|---|---:|---:|---:|---:|---:|---:|
| Orc Warrior (5) | 18 | 81 | 21 | 18 | 25 | 17 |
| Grave Wisp (6) | 13 | 108 | 24 | 23 | 30 | 21 |
| Ogre Chieftain (5) | 8 | 29 | 11 | 9 | 11 | 9 |
| Goblin Sneak (6) | 6 | 48 | 16 | 9 | 11 | 8 |
| **All** | **45** | | | **59** | **77 (+0.40 AP a turn)** | **55 (−0.09 AP a turn)** |

**What it says [Claude's reading]:**
- **A point less costs about 0.4 AP a turn, a point more saves about 0.1.** The fights are drawn at about the distance a Speed 5 or 6 creature covers in one or two Advances, so one square less often costs a whole Advance, one more seldom saves one.
- **On the CV:** 0.4 AP of a Standard's 4 is about a tenth of its damage, so ×0.9 on damage, **÷1.05 on the CV: the placeholder's Low, measured.** A point more is about ×1.01 by the approach alone.
- **What the logs can't count is where a fast creature's worth lives:** choosing its target (the back line), getting out (the goblins logged 16 Advances where 9 reach: hit and run), keeping out of a kiting PC's reach, leaving a Zone (playtest 25). All of it is on the High side.
- **Caveats:** 45 turns on the War Howl-era Orc Warriors and the GM's own maps; how far apart the sides start (the map) sets the whole curve: a long map makes a point more worth more.

**Proposed (S2, for Lucas):** keep ×1.05 both ways; Low stands measured, High on judgment until step 2 (a distance model with target choice and escape) prices what the approach count misses.

### "Damage ×" and the step-by-step guide (2026-12-03; DECIDED, Lucas; the book: Chapter 14 "Ratings" and "Building a creature, step by step")

**The gap (found building examples):** "Damage × multiplies every damage line" can't multiply a die. **Claude proposed** keeping the dice and moving the flat number by the difference of the averages; **Lucas:** "a note about using more dice and stuff isnt off the table, depends on the creature and its abilities: Power abilities can normally be just die, as long as the average is the same as the calculation." **Written:** Damage × multiplies each line's average; keep the dice and move the flat number, or use other dice (a size up or down, two for one, dice alone for a [Power] Action) as long as the average lands; a table of the Standard's Basic attack at Low / Moderate / High (1d10! / 4 + 1d12!; 1 + 1d10! / 7 + 1d12!; 3 + 1d10! / 11 + 1d12!).

**The guide (Lucas: "put the step by step, but I want you to write as if you were a GM after explaining each step"):** seven steps (rank, role, ratings, the free moves, Actions, extras, CV), each followed by a GM building a **Wolf** (Grunt, Skirmisher: Health Low 19, Defenses High 14 / 14, Speed 7; Bite with Prone on a Tier 3, Howl as dice alone, Pounce, Hit and Run; CV 50 × ÷1.12 × 1.045 × 1.05² = 51.4, 50). **The Wolf is the book's worked example, not a playtest creature:** it isn't in Foundry's compendium. Two other examples shown to Lucas in chat only (a Skeleton Archer, Standard Artillery, CV 95; a Shieldbearer, Standard Soldier with Speed 4, CV 100).

**Lucas's question on the way (2026-12-03): "Are modifiers really worth that little?"** Claude: +1 Modifier is about 13% more damage (misses 31% → 25%, Tier 3 19% → 25%), half a damage step; the CV shows ×1.065 because it is the square root of damage × staying power, the same halving for every rating. Tactics move a fight more than a +1: playtests 21 and 22, the same line-up, 19% and 51% from how the orcs were played.

### Speed's price kept, and the simpler table (2026-12-03; DECIDED, Lucas: "Keep ×1.05 and use the simpler table"; the book: Chapter 14 "Ratings", the guide's step 7, the Glossary)

- **Speed ×1.05 a step stands** (no step 2 of the measurement): Low measured at about ÷1.05 by the logs, High on judgment.
- **The ratings table is one row a property** (Health, Damage, Armor Defense, Ward Defense, Arms Modifier, Power Modifier, Speed) with Low / Moderate / High and the CV a step as a percentage: ±12%, ±12%, ±2%, ±2%, ±3%, ±3%, ±5%. **The CV adds the percentages** and changes the rank's CV by the total [Claude's choice: adding is what a GM does at the table; against the multiplied prices it moves no creature shown by more than the rounding: Wolf +2% → 50, Skeleton Archer −4% → 95, Shieldbearer −1% → 100, Goblin Sneak +3% → 30, Grave Wisp +5% → 55]. A point moved between the Defenses is +2% and −2%: free, as before. The "half a step" bullet is gone (each Defense and Modifier has its own row); Chapter 14's "An NPC's numbers" no longer speaks of a fast creature giving up a Defense.
- **Open, for Lucas:** the Grave Wisp, priced 55 by the ratings, stays CV 50 in the book and in Foundry until he says.

### The Grave Wisp at 55, and enemies worth different numbers (2026-12-03; DECIDED, Lucas)

**Lucas:** "Make it 55. I think I been looking at this wrong myself: I never considered that enemies can have different ratings, I was trying to keep all enemies within the same limit [...] Lets allow margins and enemies to be worth different numbers, of course with maximums and minimums." **Built in the book:** the Grave Wisp CV 55; the Encounter Score writes each enemy's own CV in hundreds (the wisp 0.55); its example (three Orc Warriors and two Grave Wisps) 64, was 61; the closer count's example 50, was 45. **Foundry** (`content.mjs`, the wisp's CV) follows in a coding pack (foundry-backlog).

**The limits the rules already give [Claude's arithmetic]:** each rating is one step each way, so a creature's ratings move its CV at most ±39% (±27% for a Minion, which has no Health row): **a Minion 20 to 40, a Grunt 30 to 70, a Standard 60 to 140, an Elite 120 to 280.** The ranges overlap (a heavy Grunt costs what a light Standard does), which is fine: the score reads the CV, not the rank. **Open on the edges:** Speed past 6 or under 4 and the extras of "Pricing what a creature adds" have no cap.

### The edges: Speed capped, extras not (2026-12-03; DECIDED, Lucas; the book: Chapter 14 "Ratings", the open item under "Roles")

- **Speed 3 to 8** (−10% to +15%; Lucas: "Yes"): faster is a different way of moving, a Feature.
- **No cap on a creature's extras** (Lucas: "level will increase the amount of actions and features, just like PCs, so while we shouldnt have a set amount, the more abilities, more versatility, the higher the level. I dont know if we can price yet as we dont have level >1 done"). Claude's proposal (extras past +25% make it the next rank) is dropped. **The level is the creature's other axis:** a higher level gives more Actions and Features, as for a PC; how that is priced (what counts as "extra" at level 2 or 3) waits on level 2. Chapter 14's open item says so.


## Stage increases (2026-12-03; `rules-backlog.md`, "STAGE INCREASES")

From Stage 1 a PC adds +1 to two Attributes' Saves, Attribute Actions and Attribute DCs, again at Stage 3 (at most +4, DC 15). The later Stages' NPCs must match: their Attribute DCs (what a PC's Shove rolls against) and their Attribute Actions' rolls against PCs. Not decided; with the later tables.

### An NPC's Attributes (2026-12-04; DECIDED, Lucas: "3, but with guidance: usually the sum is 3-4 at stage 0 (later stages tbd)"; the book: Chapter 14 "An NPC's numbers" and the guide's step 4)

**The gap (found on the NPC Builder mockup):** Attributes were a free move with no limit, while Attribute DCs are now Defenses (Shove, Trip, every Save Action, Quick Study's lowest Defense, Assess's Weak spot). Claude offered three ways: a total held (free inside it), a rating for all four, or free with a range. **DECIDED: free, with a range, plus a guide:** each Attribute −1 to +3, no CV; a level 1 creature's four usually add up to +3 or +4, like a PC's. [Claude's assumption: the range −1 to +3, the example given with the option.] Later Stages: to be decided (they must match the PCs' Stage increases).

## The Ash Cult (2026-12-18; Lucas: "Lets prepare the next playtests [...] lets create new NPCs and playtest maps", "Build straight away")

Four creatures at level 1 for the second playtest set, with the Wolf of Chapter 14's guide. Their stat blocks: Chapter 14, "The second playtest set"; their cards: `book/cards/stage0/bestiary.json`; the fights: `book/playtests/playtest-kit-ash-cult.md`.

- Ash Acolyte (Minion, 3 ticks): a sickle and a thrown ember. Comes in squads. Its Ember Toss deals Resolve damage (Lucas, 2026-12-19, his notes on v0.0.880).
- Ash Priest (Standard controller, CV 90): Low damage; Sermon of Ash (an Aura 2, 1 Boon on Saves), Censer Smoke (was Choking Smoke, 2026-12-20), and Feed the Pyre when an Ashbound ally goes Down.
- Pyre Guard (Standard soldier, CV 100): Reach 2, Sweep the Legs, Not One Step (a Turn Reaction when an enemy moves within 2 squares).
- Ash Templar (Elite, CV 200): Call of the Pyre pulls, Pyre Burst once an encounter, Shield the Faithful.

The Wolf's Pounce Advances on any path, no longer a straight line (Lucas, 2026-12-19: "Pounce shouldnt be a straight line").

What to watch: whether the Priest's Aura is felt, whether Not One Step stops the Scoundrel's and the Archer's movement too often, whether the Templar's pull into the pyre reads as fair.

### The Wolf's Actions (2026-12-21; Lucas: "1 and 3 is fine, hit and run isnt necessary")

- **Howl unnerves:** Tier 3 adds Daunted of the wolf (EoT); the guide's step 5 says why. Hit and Run stays on Bite alone.
- **A plain wolf:** no Ashbound Tag or Fire Resistance in the Ash Cult's fights, so Censer Smoke catches it (the kit tells the GM). An Ash Hound waits until a playtest asks for one.

### The Pyre Guard's Actions (2026-12-21; Lucas: "Both as written, build the movement stop")

- **Not One Step holds the ground on a Tier 3:** the Spear Thrust's Tier 3 disrupts the mover's movement, which ends where it was. A Soldier "holds its ground and punishes an enemy that moves"; before, it only punished. Tier 3 only, because Not One Step can come on every creature's turn (Turn, paid with the guard's AP) and the Scoundrel's and the Archer's movement is on the watch list.
- **Pitch Pot's pitch sticks:** Lingering [V] 1d4 Fi (Bo/In) on a Tier 3; it doesn't stack with Anoint in Ash's Fire Lingering.
- **Kept:** Spear Thrust, Sweep the Legs; no Feature for now (an Aura of Difficult Terrain would set off Not One Step far more often). CV 100.

### The Templar's Actions (2026-12-20; Lucas took the four and set Pyre Burst's pattern: "end [...] not entering")

- **Searing Cut deals Fire;** **Brand of Dread** gives Daunted of the templar (EoT) on a Tier 3, a Basic attack's rider like the Ogre's Roar.
- **Shield the Faithful shields:** an Interrupt that splits an enemy's [Strike] on an Ashbound ally within 2 squares, the templar taking half. The Elite's Health protects the Acolytes and the Priest; the players choose to bait it, Stagger it or kill it first.
- **Pyre Burst leaves its ring burning:** [HT: Turn], [V] 2 Fi, 2 rounds. Turn, not Entering: the creatures it just burned aren't hit again on the spot, but staying costs them; the Ashbound stand in it (Resistance Fire 2). Tier 1 [V] 13 + 2d12 to keep the Encounter Action about a turn.
- **Kept:** Call of the Pyre (its answer to the back line; the pull into the pyre stays on the watch list). CV 200.

### The Priest's Actions (2026-12-20; Lucas: "It's good as written")

- **A Controller's conditions land on a Save** (Chapter 14's roles: a Controller "sets conditions that land"). The Priest's conditions only came on a Tier 3 of an attack roll, so most turns it dealt Low damage. **Censer Smoke** (Fire 1 • Thaumaturgy 1, the School of the senses) is a Save spell on a 1 Burst: Dazed 1 and Half-Blinded on a Tier 1, Half-Blinded on a Tier 2, no damage. It hits only creatures with no Fire Resistance or Immunity, Ashfall's rule, so the Priest can drop it on a melee where its Acolytes fight.
- **Feed the Pyre shields the Priest:** the creature that downs an Ashbound ally is Daunted of the priest (1 round), no roll (was EoT; Lucas, 2026-12-21: "should be 1 round, otherwise it doesnt nothing at the end of the turn"). Staggered (Reactions) stops it.
- **Kept:** Censer Swing, Word of Ash, Sermon of Ash (still on the watch list: whether its Aura is felt). The CV stays 90: a spell turn with no damage of its own keeps the CV, as for the Acolyte.

### The Acolyte's spells (2026-12-20; after the first Ash Cult playtest, Lucas: "NPCs need either more varied actions that arent just damage")

- **Kindling** (Lucas: "I like the new feature"): when an Acolyte goes Down, its square is Hazardous Terrain [HT: Entering]: [V] 2 Fi for 2 rounds. Its one free Feature; the CV stays 30.
- **Ash-based spells** (Lucas: "usually these types of enemies have some spells [...] ash-based spells, meaning non-evocation fire spells. An acolyte should have at most two spells"). Two Fire spells with no damage of their own: **Anoint in Ash** (Fire 1 • Alteration 1; Lucas: "go against instinct instead of ward") and **Ashfall** (Fire 1 • Conjuration 1). Ember Toss stays: it is Anoint's partner in the squad.
- **Ashfall works by Fire Resistance, not by Tag** (Lucas: "spells are supposed to be picked to all, that looks more like an ability. We could give each ash bound resistance to fire and say obscure to creatures who don't have fire resistance or immunity"). So every Ashbound creature has **Resistance Fire 2**; a Resistance doesn't change the CV (Chapter 14).
- **Price:** the CV stays 30. A spell turn deals no damage of its own, and Anoint's Weakness gives about what a Basic attack would have dealt. The Acolyte casts at rank 1, so it never Overcasts.
- **Anoint's "primed, then set off" is left for the elemental pass** (Lucas: "Yes" to leaving it for a full pass): `research/elemental-surfaces-draft.md` is to rewrite it with Ashfall when that pass is run.
- **A Last Gasp is a Reaction that goes off by itself** (Lucas: "Do as a feature [...] an auto trigger thing", then, once the Feature form meant Staggered couldn't stop it, "Option 2, do on all last stand cards"). It happens with no choice, but Staggered (Reactions) stops it, so Assess and Staggered make a plan. A Feature that goes off by itself is kept for a death with no will behind it (a fuel cell, spores) and takes the Reaction's and the Feature's places. Foundry v0.0.889.

## An NPC's hands, Paths and Schools (2026-12-24; Lucas; Foundry v0.0.979)

- **Hands** (Lucas: "NPCs should still have hands options, so I know which thing is on which hand and we can apply the 1 hand banes"): an NPC's weapons say which hand holds them, on the Loot tab and the HUD. The off hand's Banes are a PC's (Chapter 7).
- **Paths and Schools** (Lucas: "mostly for flavor, but also to identify spells being cast"): the ranks its spells write, plus any its entry names. They have a Spells tab of their own, because a line "would get huge if an NPC knows many paths/schools".
- **Raising a rank has a price in play:** a rank above the spell's lets the NPC Overcast it (Chapter 10), so a rank given for flavor goes in a Path or School its spells don't use.
