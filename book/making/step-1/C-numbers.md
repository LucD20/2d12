# C. Numbers

> **Checked 2027-01-01: read `R1-check-A-C-D.md` beside this.** It corrects some lines below, and it wins.

Short paths: `dice` = book/dice-guide.md; `tech` = book/cards/technique-worth.md; `feat` = book/cards/creating-features.md; `charter` = book/class-charter.md; `ch1`, `ch2`, `ch4`, `ch5`, `ch10`, `ch14` = book/rules-src; `log` = book/rules-backlog.md; `tal` = book/talents-design.md; `prices` = book/ruler/exact/prices.json; `R` = printed by `node book/ruler/cli.mjs` on 2027-01-01; `L2` = book/level2-review; `README` = book/ruler/README.md.

**The unit.** "Damage" is the average of one use, misses and Criticals counted, at +2 against Defense 13 (or a +1 Save), before Guard and Resistance.

## 1. Current rules

### 1a. Decided by Lucas, or in the book

**The baseline (for: all)**
- C1. Judge a card against the Standard with a margin, and against every creature, class and party the game will have; never today's roster. [decision] (2026-12-02, 12-05; CLAUDE.md "Always"; feat:58)
- C2. The Standard: Armor Defense 13, Ward Defense 13, Health 50 (17 Vigor / 17 Resolve / 16 Grit), 4 AP, Modifiers +2 / +2. No rank moves its Defenses or Modifiers. Minion and Grunt have 3 AP. [book; playtest values] (ch14:74-81)
- C3. A Standard hits for 7 / 14 with a Basic attack (Tier 2 / 3; its Tier 1 is 0), 15 / 23½ with a 2 AP Round Action, 11 / 17 to each of two. [book] (ch14:78, 124, 223)
- C4. A level 1 PC: 4 AP; Modifiers +2 and +1, never above +4; Armor Defense 11 and Ward Defense 12 before Defense points (1 to 3 by class), each worth +1 Defense or +4 Health. Attributes never touch Modifiers or Health. [book] (ch2:70; ch5:72-79, 99, 112-116)
- C5. PC Health at level 1 is the class's high + low (24 + 12 to 30 + 15) + 5 from the folk, so 41 to 50 before Defense points. A third of each pool moves into Grit. A Rally Point heals a third of the whole. [book; Grit on trial] (ch4:8-18, 117; each class chapter's Health line)
- C6. Numbers on PCs change only at a Stage (levels 4, 8, 12). A level gives options. [book] (ch5:48, 66-79)

**The turn (for: Action / spell / Talent)**
- C7. At most 3 [Strike]s a turn. The second and third At-will [Strike] are Doomed. Any other At-will Action takes 1 Bane for each earlier use. [decision, 2026-11-27] (ch2:344; 07-traits.md:112)
- C8. A Reaction costs AP from the next turn, so price it like an AP spent on your own turn. There is no free 1R. [decision, 2026-11-27] (ch2:72, 96; log, "THE ACTION ECONOMY")

**Odds and DCs (for: all)**
- C9. Choose the Defense the fiction hits: Armor, Ward, or Body / Mind / Appeal / Instinct DC (11 + the Attribute). Don't default to Ward. The card's traits decide the Modifier. [decision, 2026-12-04] (feat:22-23; log:758)
- C10. A creature's Attributes run from −1 to +3 and add up to +3 or +4, so its Attribute DCs are 10 to 14, about 12 on average. [book] (ch14:144)
- C11. A Boon is +1, a Bane −1. At most 4 count after cancelling, and at most 2 of one name. Doomed and Favored are dice, not Boons. [book] (ch1:53, 57-70, 78)

**Damage (for: Action / spell / Talent / creature)**
- C12. Set the average first, then take the dice's shape from the Flavor. Changing the shape never changes the price. [decision, 2026-12-31] (dice:3; .claude/rules/cards.md:23). Exploding d4 / d6 / d8 / d10 / d12 average 3 / 4 / 5 / 6 / 7; plain 2.5 to 6.5. Exact swaps: dice:28-33.
- C13. Shapes: many small hits = small dice; one big hit = one big die; a small sure hit = small flat number + small dice; a big sure hit = big flat number + one die; two things at once = two sizes. [decision] (dice:7-13)
- C14. A PC's damage explodes; plain dice are for Lingering and for creature cards that print them. [guide, approved 2026-12-31] (dice:15; one live card breaks it, section 3)
- C15. The dice limits, per Tier and pool: at most two sizes and one flat number; 3 dice on an At-will or Round Action, 5 on an Encounter or Daily one; all exploding or all plain. [W], [D], [Mod], Criticals and dice added from elsewhere don't count. [guide] (dice:37-42)
- C16. No two cards of one class print the same ladder, nor two of the same cost and Frequency. [guide] (dice:47)
- C17. Give a costly Action's Tier 3 a flat number, [Mod] or two dice, unless the hit is meant as a gamble. [guide] (dice:46)
- C18. A Critical row is one die size with no flat number (Foundry reads only that). Only a few cards get one. [guide; charter rule 9] (dice:49; charter:22)
- C19. An effect that improves damage adds a fixed number. One that counts, rerolls, maximizes or enlarges dice needs its own price. [guide] (dice:50)
- C20. A PC's Action should do something on Tier 1 (a suggestion). A creature's Tier 1 does nothing unless its card says so. [decision, 2026-11-28; book] (charter:38; ch14:223)
- C21. Tier 3 adds something beyond the weapon's own Tier 3 damage. [charter rule 7] (charter:20)
- C22. For creatures, lean to a flat number plus dice; a flat number with a d4 only for a small attack by a Minion or Grunt. [guide] (dice:101)

**Cost (for: Action / Reaction / spell)**
- C23. Versions: each AP past the first adds at most half the cheapest Version's worth in numbers (2 AP at most 150, 3 AP at most 200). The rest of the AP buys a different effect. [decision, 2026-12-02] (charter:23; log:822)
- C24. A Weapon Technique is worth 10 to 35% more than a Basic Attack with its weapon; a 2 AP one, than two. Only in a circumstance: at the top of the band or a little over. [decision, 2026-12-18] (log:529-532). **For Techniques only.**
- C25. A Technique that is a Reaction takes the same band, measured by what it keeps off the Standard's 2 AP Round Action. [decision, 2026-12-18] (tech:23-25)
- C26. Count an Area, or several targets, as two creatures: PCs (2026-12-24; README:32) and NPCs (2026-12-01; ch14:262). On an NPC's Area that will usually catch three or more, deal about two thirds to each.
- C27. An NPC's damaging Area is an Encounter Action or costs 3 AP; its 2 AP Round Action hits one or two. [book] (ch14:260)
- C28. An Elite's Encounter Action is worth about one extra Standard's turn. One that hits several creatures deals about twice the 2 AP Round Action. [book] (ch14:132)
- C29. A repeatable bonus writes its limit: how often, and where it fits never twice on one creature. [decision, 2026-12-04] (feat:32-34)
- C30. Check every conditional line on Tier 3: if a cap makes it do nothing there, lower the Tier 3 value and pay it back another way. [decision, 2026-12-04] (feat:36-41)
- C31. A Bloodied or Strained line reads the threshold the card's own main damage does not drive ([V] gets Strained, [R] gets Bloodied). Exception: a class's mark, where Lucas says so. [decision, 2026-12-04] (feat:47-56)
- C32. Two cards offered as a pair differ in damage shape or pool and have the same size. [decision, 2026-12-04; charter rule 19] (feat:43-45; charter:34)

**Escalation, Surge, Grit (for: class / spell / Talent)**
- C33. Escalation starts at 1 + Momentum and rises by 1 a round, to 6. dE is a plain d4, d4, d6, d8, d10, d12 at 1 to 6; [E] is the number. [book] (ch2:460-476)
- C34. Each class uses Escalation once, differently; casters use it as Surge. [decision, 2026-12-31] (.claude/rules/cards.md:22)
- C35. Surge starts equal to Escalation and grows by 1 a round: 3 in a 3-round fight at Momentum 0. Shared spell stretches cost 1 each. Strained adds 1 to each Action that spends it. [book] (ch10:93-110; ch4:199)
- C36. Cost a bent rule by the four questions, not by points. [decision, 2026-12-22] (book/magic-design.md:176-177). The magic agent has the detail.
- C37. Bloodied comes at Vigor 0 (Speed −1), Strained at Resolve 0. The first time each, in an encounter: Prone, or Dazed 1. [book, on trial] (ch4:193-212; log:8-14, 62-67)

**Talents (for: Talent)**
- C38. A Talent pick is worth about +6 points a turn over the best other use of the same AP, a Basic Attack being 25, in the situation it is built for. [decision, placeholder, 2026-11-20; re-read against the Basic Attack 2026-11-22] (tal:314, 318). That is 24% of a Basic Attack: +2.7 damage with a Longsword, +1.6 with a Hunting Bow (L2/6-combat-talents.md:54).
- C39. The rarer the Frequency, the more a Talent may be worth. Every rank is worth a whole pick. Never a bare number. [decision: T14, T13, T1] (tal:252, 240, 186)

**Creatures (for: creature)**
- C40. Price an extra ability by what it adds to a fight: CV × √(1 + X ÷ damage in a fight), which is Minion 7, Grunt 21, Standard 26, Elite 58. One Reaction and one Feature are free. [book] (ch14:268-274)
- C41. Price a condition put on a PC with Chapter 14's table, times the chance it lands. The table is "a margin, not a target". [book] (ch14:281-298)

### 1b. Measured (exact, from the Ruler)

- C42. The odds (Tier 1 / 2 / 3; a Critical is part of Tier 3) [computed today with `exact/roll.mjs`]:

| Roll | 1 / 2 / 3 | | Roll | 1 / 2 / 3 |
|---|---|---|---|---|
| +2 vs. 11 | 17 / 47 / 37 | | 1 Boon at 13 | as 12 |
| +2 vs. 12 | 22 / 46 / 32 | | 2 Boons | as 11 |
| **+2 vs. 13** | **28 / 45 / 27** (Critical 4.5) | | 4 Boons | 8 / 42 / 49 |
| +2 vs. 14 | 35 / 42 / 23 | | Favored | 7 / 41 / 52 |
| +1 vs. 13 | 35 / 42 / 23 | | Doomed | 57 / 37 / 7 |
| Save +1 vs. DC 13 | 35 / 42 / 23 (Tier 1 is the worst for them) | | Save +3 | 22 / 46 / 32 |

- C43. One point of DC moves Tier 1 by 5 to 7 points and Tier 3 by 3 to 6. A Save against +1 is a little better for the attacker than the +2 roll is: 35% for the worst Tier against 27%.
- C44. Basic Attack, first / Doomed: Longsword 11.2 / 7.0, Mattock 10.7 / 6.6, Arming Sword 8.5 / 5.6, Nadziak 8.3 / 5.3, Kukri 7.8 / 5.1, Dirk 7.5 / 5.1, Recurve Bow 6.8 / 4.6, Hunting Bow 6.5 / 4.6. [R turn, weapons]
- C45. **What 1 AP is worth depends on the turn.** Standing with only Basic Attacks: 0, because 3 Strikes end the turn. When the PC must move: a Doomed Basic Attack, 4.6 (Hunting Bow) to 7.0 (Longsword). [R turn]
- C46. So a card that isn't an At-will Strike replaces a Doomed Strike, not a first one. Compare it on three turns: standing, charging, must move (`cli.mjs verdict NAME`). [the Ruler's method]
- C47. A Standard deals 23.8 standing and 20.3 when it moves against AD 13; 22.4 at AD 12, 18.2 at AD 14 (moving). [R turn; scoundrel-price-check.md:86]. One Armor Defense is about 10% of its turn.
- C48. On one roll, 1 Boon adds 0.9 (Longsword) or 0.4 (Hunting Bow); Doomed takes 4.2 from a Longsword Basic. On a Standard's Round Action 1 Bane keeps off 1.3, Doomed 6.05; on its Basic 0.8 and 3.7. [R conditions; scoundrel-price-check-2.md:90-98]
- C49. **A Boon given to a Scoundrel is worth about 3.6,** since each one is also a die. Price a card that hands out Boons with that reader in mind. [computed 2026-12-05 by Claude] (scoundrel-price-check-2.md:117)
- C50. Creatures land 62% of their raw dice at the table (17 fights). A PC's Area catches 1.6 creatures on average. [logs] (book/ruler/stop-1.md:30, 108)

### 1c. Today's PC cards: a description, not a rule

Damage of one use, from `cli.mjs cards`, 2027-01-01. "× Basic" is against a Basic Attack with the same weapon. States and modes count as rows. Riders, movement and cards with no roll (Rebuke 6, Burning Ground 6, Crooked Step 6) are left out, so a control card looks low here.

| Cost, Frequency | Kind | Rows | Middle | Range | × Basic |
|---|---|---|---|---|---|
| 1 AP At-will | no weapon | 10 | 5.5 | 4.8 to 6.8 | |
| 1 AP At-will | the Basic Attack | 8 finished weapons | 8.0 | 6.5 to 11.2 | 1 |
| 1 AP Round | weapon (Techniques, Talents) | 13 | 8.5 | 4.6 to 15.2 | 0.96 (0.71 to 1.41) |
| 1 AP Round | no weapon (two Power modes) | 2 | 7.2 | 7.1 to 7.2 | |
| 2 AP Round | weapon, one creature | 9 | 11.1 | 6.1 to 16.3 | 1.33 (0.82 to 1.70) |
| 2 AP Round | no weapon, one creature | 8 | 7.5 | 5.6 to 16.7 (Heartfire, 3 stacks) | |
| 2 AP Round | Area or several, **each** | 5 | 5.2 | 4.1 to 5.9 | |
| 3 AP Round | weapon, one creature | 5 | 12.5 | 9.4 to 16.6 | 1.36 (1.12 to 2.19) |
| 1 AP Encounter | Area, each (Heat Haze) | 1 | 7.8 | and 3 more later | |
| 2 AP Encounter | Area, each (Volley, Word of Radiance) | 3 | 9.5 | 7.4 to 9.7 | |
| 2 AP Encounter | Smite, one creature | 4 | | 14.1 (Escalation 1) to 30.4 (4+, Profane) | 1.26 to 2.71 |
| 3 AP Encounter | Smite | 4 | | 18.1 to 35.4 | 1.62 to 3.16 |
| 1R Round | weapon | 3 | 5.6 | 4.2 to 9.5 | 0.75 (0.65 to 0.88) |

What the table shows: a second AP adds about a third of a Basic Attack in damage, and the rider is the rest. An Area deals each creature about 70% of a one-target spell. An Encounter Area deals nearly twice a Round one.

### 1d. Estimated: a price exists, but it is a guess

- C51. Riders in the Ruler's verdicts (damage): Vulnerable 3 a point; Grabbed 6; Prone 4; Immobilized 2½; Hindered 1½, Hindered X ½ a point; Dazed, Slowed or Quickened 3 a point; Provoked 1 a point; Staggered (Reactions) 1; Half-Blinded 1; Lingering 1.64 × its average. [Chapter 14's table, written for a PC as the victim] (prices:4-16)
- C52. Same file, Claude's guesses: Pressed 1½ a point; Winded ¾ a point; a Push, Pull, Slide or Reposition 1½, then 1 a square; a free Evade 2; Deafened ½. (prices:11, 17-23). Lucas: "Keep my prices" (2026-12-24, rebuild-plan.md:82), said of the Technique band.
- C53. The model's range for the same condition is wide. In a Normal fight, on a PC (Health lost) / on a creature (PC damage): Vulnerable 1: 1.4 to 5.7 / 2.7 to 10.7. Dazed 1: 0 to 2.8 / 2.2 to 17.9. Prone: 1.4 to 8.6 / 4.4 to 28.5. Grabbed: 1.4 to 11 / 2.7 to 37. Immobilized: 0 to 5.3 / 0 to 26.5. Pressed 1: 1.0 to 1.1 / 1.3 to 7.0. Lingering 1d4: 2 to 5 / 1.2 to 5. [R conditions]
- C54. **Two currencies, never mixed:** on a PC a price is Health lost; on a creature it is PC damage. In a Normal fight 1 PC damage saves about 0.4 Health. [the Ruler] (README:42)
- C55. Range on a weapon is worth 4 on each hit, a free hand 2. [Lucas, 2026-11-12] (prices, "weapons"). The gear agent has the rest.
- C56. A Reaction's yardstick: "about a Strike: 6 to 9 damage at level 1". [Claude's arithmetic, 2026-11-27] (book/reactions-design.md:45)

### 1e. No price at all

- C57. Say "not priced", never 0 (.claude/rules/cards.md:18). Nothing prices: Guard (no live figure); Surge; the [Ranged] trait on a spell (Doomed while Engaged); reach and distance; an Advance or ignored terrain; Cover and walls; Riled; Staggered on a named trait; a Resistance on a PC; [V] against [R]; the Breaking Point; an Encounter or Daily use; a Bloodied or Strained line.

## 2. Replaced: looks current but isn't

- **The PC budget (2026-11-13)**, archive/old-notes/pc-budget-2026-11-13.md. Gone: a turn of three Weapon Attacks = 100 points (repeats are Doomed now); 2 AP = 50 and 3 AP = 75; an Encounter card at double its AP; Guard 6 and Health 12 points each; a 1R Reaction at 10 to 15 (it priced the free Reaction Point); the Mild to Extreme rider table; an Area at half or two thirds. Its text still stands as live prices in paladin-analyses.md:115, folk-analyses.md:26 and paladin-redesign.md.
- **`ruler/pc-budget.md`** is named as the yardstick in tal:267, 314, 318; that file is no longer in book/ruler/.
- **"A Weapon Attack"** is now the Basic Attack, about 35 to 50% stronger (2026-11-22; tal:318). The old bows' band, "a Weapon Attack to a third more", went with it (log:531).
- **Default Standard 25 / 25** in both Scoundrel price checks: now 17 / 17 / 16 with Grit, so a threshold comes at 17 in one pool, not 25. Every figure there for how often a state comes up is out.
- **The finding "Strained lines will seldom fire"** (scoundrel-price-check.md:263): withdrawn (scoundrel-redesign.md:85; feat:60).
- **Numbers in the price checks:** Get Under Its Skin is 9.39 now, not 9.62; Cheap Distraction gives Dazed 1, not Staggered (Round), and its 3 AP Version gives Vulnerable 1. Their scripts sat in /tmp, not in the repository. Keep the method, not the totals.
- **L2/10-ruler.md:** Flash Flood's 3.4 became 4.7 when its Tier 2 gained damage (log:86).
- **Overcast capped at Escalation minus 1** (magic-design.md:103, 140): gone 2026-12-31 (log:18).
- **Boons making a roll Favored at five; Doomed counted as 5 Banes:** gone 2026-11-27 (ch1:53).

## 3. Contradictions

1. **What is damage kept off worth?** One for one: reactions-design.md:131 and Shield Wall's band (tech:23-25). Times 1½: scoundrel-price-check.md:54. About 2½: the Ruler's 0.4 Health for 1 damage (README:42). Claude wrote that one for one "undervalues it" (reactions-design.md:189). Every Reaction, Guard, Bane and Doomed card depends on it; Heckle's builds move by about 20 on the index from ×1 to ×1½. Recommend: print kept-off damage apart, always, and pick one rate. **Lucas.**
2. **One condition table, two victims.** Chapter 14 prices a condition on a PC in Health; prices.json puts the same numbers on a creature as PC damage, though README:42 says never to mix them. Dazed 1 is 3 in the table and 2.2 to 17.9 on a creature. Seizing Cut is +23% or +12 to +121%. "Keep my prices" settles the Technique band only. Recommend: a second column, "on a creature". **Lucas.**
3. **The class target.** 150 at Stage 0, 130 at level 1 (2026-11-13, archived); "an overall power of 100" (2026-12-01, sorcerer-redesign.md:35); the Paladin, Archer and Scoundrel builds read about 128 to 172 on the price check's index (at ×1½). Recommend: a new target on the exact Ruler, in damage dealt and kept off a round. **Lucas.**
4. **May anyone argue from Chapter 14?** .claude/rules/bestiary.md:17 says its tables and prices are placeholders, "never argue from one" (2026-11-25). CLAUDE.md says judge against the Standard, and prices.json uses the table. The chapter was rewritten from zero the same day (log:970). **Clear:** the later C1 wins; the rule file's sentence needs a new end.
5. **"About one time in five"** for a rider on a Tier 3 (ch14:281). Exact: 27% at Defense 13, 23% at 14. It undersells such riders by a quarter. Recommend "about one time in four". **Lucas** (a book line).
6. **Word of Radiance prints plain dice** (3d6 / 2d6 / 1d6, or d8s; stage0/paladin.json:591-610); dice:15 says a player's Actions explode. The guide's pass listed neither a change nor an exception. Exploding, it goes from 7.4 to 8.5 each. **Lucas.**
7. **"A Critical is about 3% of rolls"** (charter:22): 4.5% at +2 against 13, 3.4% at +1 (computed). **Clear:** the exact number.
8. **Two measures for a 2 AP card.** Versions: at most 150% of the 1 AP one (C23). A 2 AP Technique: 110 to 135% of *two* Basic Attacks (C24). Live 2 AP weapon cards sit at 133% of *one*. Both rules can stand, since they cover different things, but a writer will mix them. Recommend: say which applies when. **Lucas,** for 2 AP cards that are neither.
9. **Bloodied and Strained lines: small or strong?** feat:56 keeps a self-feeding line no bigger than the class's other lines (2026-12-04). Lucas on 2026-12-31: "current strained/bloodied need to be stronger" (log:62), with new prices waiting on the trial (log:67). **Lucas,** after the playtest.
10. **Surge's worth.** About 4 Health each (armor-pricing.md:110, judgment); "prices nothing" for a martial in Stage 0 (L2/6-combat-talents.md:40, Claude); one old stretch bought 0.26 damage for 1 Surge (L2/5-new-spells-b.md:45). Recommend: one price, or the rule "never the only cost of a martial's card". **Lucas.**

## 4. Gaps

- **An anchor for an Encounter card.** None, for PCs. Smite adds +28 to +93% to a standing turn with its Escalation and Profane dice, Volley +94 to +136%, Word of Radiance +31 to +69% [R verdict]; L2/6-combat-talents.md:76 finds Encounter Talents weaker than Round ones. This is the largest gap.
- **A band for anything but a Technique:** At-will, 2 AP Round, spell, Hallmark, Reaction. `verdict` prints percentages and no judgment.
- **A Daily or Zenith card:** no number, and none written.
- **Guard, in today's damage.** The only rate is the archived 6 points.
- **The Ruler doesn't know Grit or the Breaking Point** (no mention in `exact/*.mjs`), so nothing says what finishing a pool is worth, nor [V] against [R]. A threshold gives Prone or Dazed 1 once: a real gain, not counted.
- **A Standard's Attribute DCs:** no default. Claude used 12; the Ruler uses +1. Write one.
- **A level 1 budget of decisions and Encounter uses:** proposed 2026-12-14, unanswered (log:632).
- **Stage 1 and up:** no damage, Health step or creature Attribute. Attacks on an Attribute DC get easier each Stage (log:762).
- **How often a situation comes** (flanked, Engaged, Prone, in an Area): only judgment, 50% for a flank. The logs could answer some.
- **A price for a combat Feature** (always on, once a round). The dice guide says "fixed number", not how big.

## 5. Good examples

- **Raven's Beak** (gear.json:417; log:532): a circumstance paid at the top of the band, +38%, with Lucas's reason.
- **Technique pass** (tech:12-25): eight cards moved into one band in different ways, each with its number.
- **Strafe and Volley** (archer.json): the same targets at Round and Encounter, 5.2 and 9.7 each. The clearest pair for what a Frequency buys.
- **Binding Light** (paladin.json:251): 2 AP, 1.12 × a Basic Attack plus Immobilized; its 3 AP Version changes only how long it holds (C23 as meant).
- **Dirty Fighting's check** (scoundrel-price-check-2.md, section 3): measure the slope when a party feeds a card, not only its usual value.

## 6. Not read

- talents-design.md sections 3, 4, 6 and the batches (the Talents agent); magic-design.md beyond the Surge lines; cards/talents-playtest.md, armor-pricing.md and folk-analyses.md beyond search hits; the class redesign records beyond search hits.
- Price checks: both read, the first with lines cut at 500 to 650 characters. Level 2 reports 3 to 7: searched for prices and read in part; 1, 2, 8 and 9 not opened.
- I did not check every live card against C15 to C17, only a pattern search for more than two sizes, more than 3 dice, or mixed plain and exploding (one hit: Pyre Burst, an Encounter card, allowed) and a look at the ladders of cards with no weapon (no two share one).
- Combat numbers of creature cards, and the Ruler's own correctness. Its "Conditions" and "verdict" pages are quoted as printed.
