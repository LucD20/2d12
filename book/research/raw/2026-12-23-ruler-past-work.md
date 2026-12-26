# The ruler and the SIM: what the project already learned (raw report, 2026-12-23)

**Asked for:** the rebuild of the Ruler (`book/ruler/core`, `cli.mjs`) and the SIM (`book/ruler/sim`). This is one of four research reports; its angle is the project's own record. Nothing in the repository was changed.

**Tags.** [read] a file opened, with file:line. [computed] I ran it; scripts in `/tmp/claude-0/s/049516769172/scratchpad/past/` (`score.py`, `val.py`, `mcrun.py`). [lead] seen only in an index or a summary line. [opinion] mine.

**Read in full or by section:** `book/ruler/README.md`, `book/sim-brief.md`, `book/ruler/sim/README.md`, `book/ruler/encounter-score/` (README and the six scripts), `book/bestiary-design.md` (lines 1 to 1049), `book/rules-src/14-bestiary.md` (1 to 300), `book/class-charter.md`, `book/cards/weapon-worth.md`, `technique-worth.md`, `armor-pricing.md` (top), `scoundrel-price-check-2.md` (top), `book/research/combat-length.md`, `difficulty-levers.md` (part A), `encounter-difficulty.md` (part B), `action-economy.md` (section 2), the number tables of playtests 13 to 29 and the two Ash Cult fights.

**Only skimmed or by index line [lead]:** the other research notes (README rows), `decided.md` (headings: it is magic and Talents, no ruler constant found), the magic passes (placeholders, "not priced: the SIM has no caster"), `armor-balance.md`, `archive/ruler-old/` reports (read through the README's account of them, not opened one by one), `archive/backlogs/`.

---

## 0. The findings that most change the build

1. **The Encounter Score has a hidden constant set to 1.** The count behind it gives n(n+1)/2 × d×H ÷ (N×p) ÷ (N×h); the score drops d×H ÷ (p×h). With d 17, H 50, p 17 to 17.8, h 45.5 it is 1.05 to 1.10 [computed]. So the score reads as "% of Health" only while a Standard's damage × Health equals a PC's. PC Health, PC damage and Stage all move it, and nothing in the formula says so.
2. **Its unbiased average hides two opposite line-up errors** [computed, `val.py`]. Elite with fodder, 3-tick Minions (playtests 19, 24, 27, 28, 29): score 62 to 65, taken 53, 51, 39, 42, 43 (mean 46). Three Standards and two Grunts (14, 20, 25, 26): score 61 to 64, taken 109, 61, 74, 49 (mean 73). The record kept the Elite at 2 on three fights, one of them the 100% outlier (`bestiary-design.md:881`).
3. **The project's own dice model already said so.** `encounter-score/mc.py` gives Elite + 2 Grunts + 3 Minions 38 (score 62), Elite + Standard 34 (44), two Elites 54 (75), while Standards-only line-ups sit at 0.9 of the score [computed, `mcrun.py`, 3,000 fights each]. The weights it fitted (Elite 1.7, Minion 0.2) were refused on the evidence of point 2.
4. **One fight's spread is 14 to 22 points in that model** (4 Standards: sd 21.5) [computed]. A miss of about 15 a fight is the dice. No formula can be validated fight by fight; only line-up means over many fights, or a simulator, can.
5. **"Health taken" is three different numbers in the record:** enemy damage attempted (`pt.py:1`), damage that reached Health, and the Log's "taken", which includes a PC's own damage (playtest 26: 53% taken, 49% attempted). The rebuild needs one definition.
6. **Every earlier simulator was right on dice and wrong on decisions.** The old SIM's own report: play policy moves the normal fight from 9 to 20% of Health and a Down from 21 to 50% (`sim-brief.md:101`); playtests 21 and 22, the same line-up, took 19% and 51% by how the orcs were played.
7. **Four retunes were made on one line-up, and it was the cheap one** (`bestiary-design.md:752`). Any calibration set must span line-ups before a number moves.
8. **Constants with no recorded derivation carry prices:** a creature's "damage in a fight" (7 / 21 / 42 / 85), paper-to-table ×0.85, "about 17 a turn", Speed ×1.05 High, most rider worths. Section 1 marks each.
9. **The engine rule is settled and should be kept:** one rules engine, imported from Foundry's pure modules; a rule of the round goes into `roundrules.mjs` first (`.claude/rules/ruler.md`, `sim-brief.md:46`).
10. **Lucas wants a margin, not a points engine:** G11 prefers ready lines to the points engine (`bestiary-design.md:57`); the rider prices are "mostly a margin" (`:947`); he distrusts white-room numbers (`core-rework.md:121`).
11. **All validation data is level 1, one player on both sides, mostly two parties.** Nothing measured tests Stage 1+, five or six PCs, a Boss, or a caster-heavy party.

---

## 1. Inventory: constants, prices, targets, formulas

Origin: **L** decided by Lucas; **D** derived by arithmetic from a decision; **F** fitted to playtests or a model; **G** a guess or judgment. "Stands" is against the book (`book/rules-src/`) today.

### 1.1 The roll and the dice

| Item | Value | Lives in | Origin | Stands |
|---|---|---|---|---|
| +2 against DC 13 | Tier 1 27.8%, Tier 2 45.5%, Tier 3 22.3%, Critical 4.5% | `bestiary-design.md:76`, `current-report.md` | D, exact from `calc.mjs` | Yes [read] |
| One point of Modifier, Defense or a Boon | 6 to 7 points of Tier 1; about 6.6% of a turn's damage | `bestiary-design.md:89`, `:286` | D | Yes |
| A Doomed repeat | Tier 1 56.7%, Tier 3 6.6%; keeps 62 to 70% of a Basic Attack | `action-economy.md:73` | D | Yes for a repeated At-will Strike |
| An exploding die dN! | (N + 2) ÷ 2, exactly +0.5 | `01-roll.md:31`, `core/dice.mjs:12` | L (2026-11-12), D | Yes; I re-derived it [computed] |
| The same, older formula | (N + 1) ÷ 2 × N ÷ (N − 1) | `bestiary-design.md:588`, `:705` | Error | No: see section 5, E1 |
| Escalation | 1 + Momentum, +1 a round, 1 to 6; dE = twice its sides | `02-turns.md:406`, `roundrules.mjs:92` | L | Yes |

### 1.2 The PC side

| Item | Value | Lives in | Origin | Stands |
|---|---|---|---|---|
| The plain PC | class Health, armor, weapon, Modifiers; a turn of three Basic Attacks | `bestiary-design.md:274` | L (2026-11-25) | Yes as the benchmark; a margin for class power is open |
| The benchmark turn | 23 on paper, about 17 at the table (0.74) | `bestiary-design.md:286` | F on playtest 7 | Old cards; measured since: 10.1 to 20.6 a PC turn (section 4) |
| PC Health | class high / low ×1.5 (30 / 15, 24 / 12) plus folk | `04-health.md:17`, `bestiary-design.md:585` | L ("Health +½") | Yes; pregens 50, 50, 41, 41 = 182 |
| A Defense point as Health | +4 Vigor or Resolve at Stage 0; 5 / 6 / 8 later are placeholders | `rules-backlog.md:308` | L (4), G (the rest) | Yes |
| PC Defenses | AD 11, WD 12, plus Defense points (Paladin 3; 2; 1) | `rules-backlog.md:306` | L (2026-12-16) | Yes; newer than every "17 a turn" measurement |
| A Rally Point | ⌈Health Pool ÷ 3⌉; class Rally value + 1 of them | `04-health.md:94-96` | L (2026-11-30) | Yes |
| A class's worth | plain PC 100; classes read 123 to 167 on one script | `scoundrel-price-check-2.md:5-19` | F by script, ±10 | Method not in the ruler |
| The old PC budget | Weapon Attack 25, 1 Health 12, 1 Guard 6, unused AP 12, class 130 / 140 / 150 | `archive/old-notes/class-charter-top-2026-11-14.md:61` | F on the old SIM | Archived 2026-12-04; not for new cards |
| A costlier Version | each AP past the first adds at most half the cheapest Version's worth (150, 200) | `class-charter.md` rule 10 | L (2026-12-02) | Yes; the ruler checks nothing against it |
| A Technique | 10% to 35% over a Basic Attack; a circumstance at the top or over | `rules-backlog.md:254-255` | L (2026-12-18) | Yes |
| One hand, range | 2 and 4 a Tier, so 1.44 and 2.89 a Basic Attack | `weapon-worth.md:5-7`, price list | L (2026-11-12), D | Yes; two-handers read 13 to 16% over (his to judge) |
| Weapon property prices | Light 0.5, Shield 1 1.0, Thrown 0.3, second subtype 0.2, others | `weapon-worth.md` price list | G | "Shield 1 is the widest guess" |
| Rider prices for Techniques | Pressed 1.5, Winded 0.75, a square moved 1.5, Evade 2, a point of Lingering 1.64 | `technique-worth.md` end | G, part D | In use |

### 1.3 The ranks (Chapter 14)

| Item | Value | Lives in | Origin | Stands |
|---|---|---|---|---|
| CV | Minion 30, Grunt 50, Standard 100, Elite 200 | `14-bestiary.md:8` | L (the unit); Elite and Minion kept after tests | Yes; point 2 above questions the Elite |
| Defenses, Modifiers | 13 / 13, +2 / +2; a rank never moves them | `14-bestiary.md:80` | L by default (decision 12) | Yes |
| Health | Grunt 24, Standard 50, Elite 99; Minion 3 ticks | `14-bestiary.md:75-78` | 36 (L) ×1.25 (L) ×1.1 (L, "a tiny margin"; Claude chose 1.1) | Yes |
| Basic attack | Minor 1d10 / 1 + 1d12; Standard, Elite 1 + 1d10! / 7 + 1d12! | `14-bestiary.md:75-78` | ×2.36 (L) then ×0.9 (L); dice chosen by Claude | Yes |
| 2 AP Round reference | Standard 15 / 23½, or 11 / 17 each of two; Grunt 11½ / 18, or 5½ / 9½ | `14-bestiary.md:110`, `:123` | D | Yes |
| Damage a turn at the table | Minion 7, Grunt 8½, Standard and Elite 17 | `14-bestiary.md:75-78` | D from 8 × 2.36 × 0.9; "a playtest value" | Measured 9, 14, 15, 16½, 19 for the orc; no fit was ever run |
| Paper to table | ×0.85 (17 ÷ 20.03) | `armor-pricing.md:17` | D from the two numbers above | G in effect: neither side is measured |
| Damage in a fight | Minion 7, Grunt 21, Standard 42, Elite 85 | `14-bestiary.md:268`, `core/bestiary.mjs:10-13` | No derivation recorded (`bestiary-design.md:945`) | Conflicts with the score: see E6 |
| Elite's Encounter Action | about one more turn (17) | `14-bestiary.md:129` | L (2026-11-25, "1. Yes") | Yes |
| AP | 4; Minor enemies 3 | `14-bestiary.md` | L | Yes |
| Squads | 2 Minions | `14-bestiary.md:104` | L | Yes |

### 1.4 Ratings and pricing a creature

| Item | Value | Lives in | Origin | Stands |
|---|---|---|---|---|
| CV goes with | √(damage × Health) | `bestiary-design.md:833` | D from the count | Assumes one kill order and equal damage-to-Health ratios (F2 below) |
| Health, Damage step | ×0.8 / ×1.25; ±12% CV | `14-bestiary.md:151-152` | D (√1.25 = 1.118) | Yes |
| Defense step | ±1; ±2% each (was ×1.045 for both) | `:153-154`, `bestiary-design.md:920` | D from a PC Strike of 2.5 / 7 / 12 | Yes |
| Modifier step | ±1; ±3% each (was ×1.065 for both) | `:155-156` | D | Yes |
| Speed | 4 / 5 / 6, ±5%; range 3 to 8 | `:157`, `bestiary-design.md:1026` | Low F on 45 logged turns; High G | L kept it without the second measurement |
| The CV adds percentages | not multiplied | `14-bestiary.md:159`, `core/bestiary.mjs:21` | Claude's choice, L accepted | The ruler README line 8 still says "×1.12 / ×1.045 / ×1.065" |
| Extra damage X | CV × √(1 + X ÷ damage in a fight) | `14-bestiary.md:268` | L ("A is fine") | Rests on the 42 |
| Extra Health Y | CV × √(1 + Y ÷ Health) | `:269` | L | Yes |
| Free room | one Reaction and one Feature at the rank's size | `:266` | L | Yes |
| Resist, Weak, Immune | out of the CV; optional N × (Health ÷ 7) × share | `:271-272` | L ("Add B but mention C") | Yes |
| An area | priced as two targets; three or more: two thirds each | `14-bestiary.md:256` | F on 8 War Howls (1.6 PCs); later 2.5 in playtest 22 | L decided; the sample disagrees with itself |
| Rider worths | Vulnerable 1 3, Hindered 1½, Hindered X ½, Grabbed 6, Prone 4, Immobilized 2½, Staggered 1, Half-Blinded 1, Provoked 1, Lingering 1d10 9, Dazed or Slowed 3 | `14-bestiary.md:280-292` | D from two conversions, one F (Lingering, one case) | "a margin, not a target" (L) |
| The two conversions | an AP a PC loses about 3 damage (3.3); a Boon on an enemy attack about 1 (1.1) | `bestiary-design.md:947` | D: 4.5 ÷ 68 of a round × 50 | Uses 50 a round for the enemies and 68 for the party |
| A rider's chance | Tier 3 about 1 in 5 | `14-bestiary.md:276` | D | `core/bestiary.mjs:156` defaults to 0.65 |

### 1.5 The encounter

| Item | Value | Lives in | Origin | Stands |
|---|---|---|---|---|
| Encounter Score | (T² + Q) ÷ (2N²) × 100 | `14-bestiary.md:20`, `roundrules.mjs:69` | D, then L ("Yes") | Yes; I reproduced the book's table of 12 line-ups [computed] |
| Minion overflow | past one a PC, 0.15 each | `14-bestiary.md:12` | F on the dice model, L ("B") | Yes |
| Bands | Easy to 25, Normal to 45, Hard to 55, Deadly above, 75 the most | `14-bestiary.md:22-27` | L ("A"), from his words on playtest 16 | Yes |
| The normal fight | 38 in the book; "aim 37" in the record | `14-bestiary.md:25`, `bestiary-design.md:804` | D | 38 is three Standards rounded; 37 is the older aim |
| Its length | "3 to 4 rounds" in the book; "about 3 rounds" decided later | `14-bestiary.md:65`, `bestiary-design.md:786` | L, twice | Conflict: E4 |
| The cost in Rally Points | a separate number, for the day | `bestiary-design.md:804` | L | No day budget exists yet |
| The day | 2 easy, 2 normal, 1 hard | `14-bestiary.md:59` | G ("a starting point") | Open box |
| A Down | counted beside the cost | `bestiary-design.md:229` | L by default (decision 1) | The score predicts none |
| The worst-hit PC | about twice the party's share | `difficulty-levers.md:65` | F on three fights | Holds later: 78 to 160% against 44 to 109% |
| Momentum | does not change the budget | `14-bestiary.md:66` | L by default (decision 3) | Yes; never measured since the old SIM |

### 1.6 Conflicts between places

- The exploding die: two formulas (E1).
- Health taken: three definitions (finding 5; E3).
- The cost of 1 AP: "about 3 damage" in Chapter 14 (enemy damage a PC's lost AP lets through), "about 4.5" as what a PC's AP deals (`bestiary-design.md:947`), "about 6 H/r" in `armor-pricing.md:22`. Three units under one name [read].
- Ratings: multiplied in the ruler's README line 8, added in the book and in `core/bestiary.mjs:21` [read].
- A Standard's damage in a fight: 42 by the pricing rule, about 23 in the score's own normal fight (E6).

---

## 2. What each earlier ruler or SIM got wrong, as failure modes

**F1. Counting the wrong unit of time.** The first Standard was sized on "three rounds" and came out at 54 Health; a 2d12 round is about two of the other games' rounds (`bestiary-design.md:347`). Then enemy turns were undercounted: an enemy that falls after t rounds was given t turns, so "10 a turn" was shown where 8 was right (`:320`). Prevent: count turns in zipper order, never rounds × bodies.

**F2. A closed form taken past its assumptions.** The score's derivation assumes identical enemies killed one after another and writes CV as √(d×H). d_i×H_j equals c_i×c_j only when every creature has the same damage-to-Health ratio; an Elite (17, 99) and a Minion do not [computed]. The first-strike term, focus, Reactions and areas are outside it by its own text (`14-bestiary.md:54`). Prevent: the formula is a table rule; the ruler should compute the kill-order sum itself.

**F3. Tuning on one line-up.** Playtests 8 to 13 played one line-up six times; ×2.36, Health ×1.25, ×1.1 and ×0.9 were all set on it; it cost about a fifth less than the book's own normal fight (`bestiary-design.md:751-753`). Playtest 14 then came in at 4.1 Rally Points against an estimate of 2 to 2.3.

**F4. Estimates multiplied from factors.** 1.0 × 1.66 × 1.25 gave "2.3 to 2.6" (`:647`); playtest 11 and 12 measured 1.8. The later count was better because it used the party's real damage. Prevent: every prediction states which measured input it used.

**F5. Paper against table.** Paper turns ran 23 against 17 measured (0.74), and the Standard's 20 against 17 assumed (0.85). No rule for the gap exists. Prevent: the ruler prints paper numbers and names the gap as an input, not a constant.

**F6. Decisions inside the engine.** The old SIM's PCs spent every AP, never kept one, never walked away, never kited; so Guard from unused AP, Opportunity Attacks and Speed read about 0 (`ruler/README.md:139-141`). It says itself "a plan-following ruler doesn't have" options. Policies moved results as much as encounter size (`sim/README.md:132`).

**F7. A rule state the engine got wrong, found only against the table.** A Reaction AP before a creature's first turn (a quarter of all Reactions, `ruler/README.md:128`); an enemy at 0 Health still being hit (damage read 46% high, `sim/README.md:149`); a Save Action's damage skipping reductions (`rules-backlog.md:855`). Each passed the gate, because the gate compared the engine to itself.

**F8. A gate that proves stability, not truth.** `spec.mjs --check` and byte-for-byte reports show nothing moved. They did not show the numbers matched play: the old report's normal fight cost 13 to 14% of Health (`ruler/README.md:149`).

**F9. Frozen copies.** The SIM kept its own Bestiary tables and the old economy when the book moved (`sim/README.md:183`); `roundrules.mjs` still exports the old ladder (`ESC_MAX_R = 3`, line 43) and `givesMomentum` at CV 75 a PC (line 49) beside today's [read]. Reports that could not be regenerated were kept as records.

**F10. Flat prices for things that compound.** Rider prices held "for riders spread over the party, not stacked on one PC" (`rules-backlog.md:853`): a 2 AP Encounter Action with half its points in riders on one PC was as bad as double damage. Three Standards on one PC, and War Howl on 2.5 PCs, are the same shape.

**F11. A measure that reports 0 for what it cannot see.** The old SIM priced an Escalation 6 Passive at 0, the Opportunity Attack at 0, Speed at 0 on an open field. Today the analyzer prints "0% (Easy)" for a playtest file it cannot parse [computed: `cli.mjs analyze book/playtests/playtest-20.md book/playtests/playtest-16.md`]. `armor-pricing.md` already has the right rule: "[not priced] a blind spot (never a 0)".

**F12. Arguing from today's roster.** Raised to the top of CLAUDE.md on 2026-12-05 because it "keeps happening". The wisp's Holy Weakness against two Paladins, Strafe sweeping 2-tick goblins and the Mind Saves on War Howl are all in the record as reasons for a number.

**F13. Unit drift.** Rally Points of a quarter, then a third; bands in Rally Points, then in share of Health; tables that convert at 25% a point when the real point was 26.4% (E3). The model's scale (×0.82) was quoted as the score's and reached the book for a few hours (`bestiary-design.md:898`).

**F14. Small samples read as confirmations.** "Four fights out of four on the count" (`:784`), "the score holds on this line-up" from two fights at 19% and 51% (`:955`). `difficulty-levers.md:63` had already said about nine fights of one encounter place a mean within a quarter Rally Point.

---

## 3. Lucas's decisions that bind the design

Quoted from the record; the line is in `book/bestiary-design.md` unless another file is named.

| # | His words | What it binds | Line |
|---|---|---|---|
| 1 | "Dont consider any number from the bestiary. Keep only the rules [...] standard = 1 PC = 100 CV, minions have ticks, not hp" | The unit; ticks | 9 |
| 2 | "we should compare to the core [...] We dont want people to be forced to play certain roles" | No number assumes a class (P11) | 13 |
| 3 | "Level is mainly guidance [...] NPCs need to get also horizontaly stronger" | A level adds options, never a number | 14 |
| 4 | "A standard has 54 HP is too much" | Enemy Health near a PC's | 331 |
| 5 | "Margin: I will roll two more playtests and then we adjust from there." | The class margin has no value yet | 268, 530 |
| 6 | "Band: this shouldn't be in the book [...] It is a designers thing only." | The cost measure is a tool, not a rule | 530 |
| 7 | "Filling the map with bodies is not a great idea either" | No budget fix by more bodies | 699 |
| 8 | "this should be considered a Deadly fight. This difficulty should be almost a ceiling difficulty." (four Standards) | The top band | 776 |
| 9 | "Let's keep like this then, no need to increase to 3.5" | About 3 rounds | 786 |
| 10 | "Lets do 1/3, no HP increase and let future playtests dictate it." | The Rally Point | 790 |
| 11 | "A" (a band is a share of Health taken) | Bands never move with the Rally Point | 800-804 |
| 12 | "Many games do miss the 'adding more enemies isnt the same price as their CV, because of AP' [...] can we add some kind of calculation, even if its complex" | A computed budget is wanted | 839 |
| 13 | "isnt it easier to create a table of average per attribute/hp/modifiers/dmg [...] Like how pf2e does it?" then "D" | Ratings table, CV computed | 913 |
| 14 | "note that it is mostly a margin, its unlikely that a NPC follows the numbers to the T" | Rider prices are a margin | 947 |
| 15 | "area of effect cards should be more for encounter frequency or 3ap cards" | NPC areas are rare | 959 |
| 16 | "Lets allow margins and enemies to be worth different numbers, of course with maximums and minimums." | Per-creature CV | 1032 |
| 17 | "level will increase the amount of actions and features [...] I dont know if we can price yet as we dont have level >1 done" | No cap on extras; level pricing open | 1039 |
| 18 | "NPCs need either more varied actions that arent just damage" | The ruler must price non-damage turns | 1087 |
| 19 | "we arent comparing to the current enemies, we are comparing to the overall possibility" (memory note of 2026-12-02; CLAUDE.md top rule) | Never price from today's roster | CLAUDE.md |
| 20 | "If each class has an overall power of 100, thats our margin." (memory note, 2026-12-01) | Classes balanced to one power | memory |
| 21 | "No math is going to be perfect... it needs to FEEL balanced." | Guidance over exact math for Setup and Effects | `rules-backlog.md:857` |
| 22 | "if something is free, it is usually not good design" | No rider priced at nothing | `rules-backlog.md:853` |
| 23 | "75% is a good percentage for deadly" (the party's win rate, old SIM) | A win-rate target for the top band | `rules-backlog.md:853` |
| 24 | "10 to 35 percent more"; "it needs to sit closer to the limit or even a bit more, since it is circumstancial" | The Technique band | `rules-backlog.md:254-255` |
| 25 | "if 1AP is worth 100, the damage increase should not be above 50 by itself" | Versions | `class-charter.md` rule 10 |
| 26 | The SIM: "distrusts its white-room numbers"; "run the SIM on the current cards only when a whole-fight comparison is needed" (the record's wording of his position) | When a SIM number may be used | `core-rework.md:121` |

Rows 19 and 20 come from the repository's memory notes (`feedback_balance_to_standard.md`), not from a file in the tree.

---

## 4. Fights usable as validation data

All: four PCs, level 1, Momentum 0, fresh party, Lucas alone on both sides. "Score" is today's formula with today's CVs (Grave Wisp 0.55) [computed, `val.py`]. "Taken" is enemy damage that reached Health over the Health Pools; "att." is attempted. Party A: Aveline, Durgan, Sylwen, Kaela (182). Party B: Durgan, Tobin, Kaela, Sylwen (about 179, my inference from the shares in `playtest-27.md`).

| Fight | Version | Party | Line-up | Rounds | Score | Taken | Att. | PC dmg a turn | Downs | What spoils it |
|---|---|---|---|---:|---:|---:|---:|---:|---:|---|
| 13 | 0.0.542 | A | Ogre, Orc, Wisp, 2 Goblins | 3.0 | 70 | 45% | 46% | 17.1 | 0 | 2-tick Minions; War Howl orc; Rally a quarter; Strafe at one target; enemies rolled 10½ a turn |
| 14 | 0.0.58x | A | 3 Orcs, 2 Wisps | 3.25 | 61 | 109% | 109% | 17.7 | 1 | War Howl; Strafe at one target; a map; flanking stacked on one PC |
| 15 | same | A | Ogre, 2 Wisps, 3 Goblins | 3.75 | 62 | 100% | 100% | 11.3 | 1 | 2 ticks; ogre 31 a turn, party cold |
| 16 | 0.0.582 | A | 4 Orcs | 3.0 | 63 | 69% | 69% | 17.8 | 0 | War Howl; open field; the cleanest early fight |
| 17 | 0.0.582 | A | Orc, 2 Wisps, 3 Goblins | 1.75 | 32 | 24% | 24% | 20.6 | 0 | 2 ticks swept by Strafe |
| 18 | 0.0.583/4 | A | Ogre, 2 Wisps, 3 Goblins | 3.25 | 62 | 36% | 45% | 13.0 | 0 | 2 ticks; ogre 6 Tier 1s in 10; an AP-regain bug on one PC |
| 19 | 0.0.585+ | A | same | 3.3 | 62 | 53% | 57% | 11.7 | 0 | First 3-tick fight |
| 20 | 0.0.595 | A | 3 Orcs, 2 Wisps | 2.9 | 61 | 61% | 61% | 18.3 | 0 | War Howl 43 of 99; wisps dealt 12 of about 42 |
| 21 | 0.0.59x | A | 3 Orcs | 2.1 | 38 | 19% | 19% | 19 | 0 | Orcs played badly: 4 turns, no War Howl |
| 22 | 0.0.600 | A | 3 Orcs | 2.0 | 38 | 51% | 51% | 20 | 0 | War Howl 69 of 92, 2.5 PCs caught; Mind Saves failed 8 in 10 |
| 23 | 0.0.604 | A, Kaela a Sorcerer | 3 Orcs (Cleaving Arc) | 4.0 | 38 | 116% | 123% | 10.1 | 0 | Burning Ground dealt 0 on placement (bug); first caster; 7 Rally Points spent |
| 24 | 0.0.606 | A, Sorcerer | Ogre, 2 Wisps, 3 Goblins | 3 | 62 | 51% | 55% | 16 | 0 | Log's "taken" 52% includes self damage |
| 25 | 0.0.630 | A, Sorcerer | 3 Orcs, 2 Wisps | 4 | 64 | 74% | 77% | 16 | 0 | New Versions; a map |
| 26 | 0.0.686/7 | B | 3 Orcs, 2 Wisps | 3 | 64 | 49% | 49% | 20 | 0 | Hot party dice (30% exploded); Log's "taken" 53% |
| 27 | 0.0.690 | B | Ogre, 2 Wisps, 3 Goblins | 4 | 65 | 39% | 39% | 12 | 0 | Backhand's 8 uncounted in the Log (included here); a Doomed that did not apply (bug) |
| 28 | 0.0.702 | B, second Tobin | same | 3 | 65 | 42% | 42% | 14 | 0 | None noted |
| 29 | 0.0.712 | B | same | 4 | 65 | 43% | 46% | about 11 | 0 | Hot party dice; landed damage inferred from the share |
| Ash 1 | 0.0.880 | Party 1 (188) | Templar, Priest, Wolf, 2 Acolytes | 4 | 66 | 64% | ? | ? | 0 | No armor: Armor Defense 2 lower; new classes; Pyre Burst showed 0 in the report (bug) |
| Ash 2 | before 0.0.894 | Party 1, armored | Priest, Pyre Guard, Wolf, 2 Acolytes | 4 | 35 | 22% | 24% | ? | 0 | Two card rules changed in 0.0.894; Acolytes never acted |

Sources: the "numbers" table of each `book/playtests/playtest-NN.md` and the Log lines quoted there (for example `playtest-16.md:37`); `playtest-ash-cult-1.md`, `playtest-ash-cult-2.md` [read].

**What the table says** [computed]:

- All 19: score 56.5, taken 56.1, mean miss 20.8. Playtests 19 to 29 without 23: 58.4 against 48.1, miss 14.9. The 14 fights without 2-tick Minions and without 23: 57.8 against 53.2, miss 15.7.
- By line-up: Elite with fodder (3 ticks, 5 fights) 64 against 46; three Standards and two Grunts (4 fights) 62 against 73; three Standards (21, 22) 38 against 35.
- With the Elite at 1.7 the 14 fights read 53.2 against 53.2 and the miss falls to 12.5; the Elite fights 53.5 against 45.6. This is a fit on 14 fights and one Elite creature: a lead, not a value.
- Fights on rules before 0.0.535 (playtests 2 to 12) are not usable: old economy, a Reaction Point, 2 Banes on a repeat, other Health and damage. Playtests 8 to 12 keep value only as a record of the retunes.
- Missing from every fight: a second level, 3, 5 or 6 PCs, a second player, any fight above Momentum 0, a Boss, a day of several fights.

---

## 5. Errors and contradictions found

- **E1. `book/bestiary-design.md:588` and `:705`.** The ×2.36 retune used "an exploding dN! averages (N + 1) ÷ 2 × N ÷ (N − 1)" (1d4! 3.33, 1d10! 6.1, 1d12! 7.1). The rule since 2026-11-12 counts the top face one less, so the average is (N + 2) ÷ 2 (3, 6, 7) [computed; `01-roll.md:31`; `core/dice.mjs:12`]. The table's "old average" column is up to 10% high for d4! lines. Line 89 of the same file has the right formula.
- **E2. `book/bestiary-design.md:881`.** "The playtests say 2" for the Elite rests on playtests 15, 18, 19 (mean 62 to 67). With the five 3-tick fights the same line-up takes 46% against a score of 62 to 65 [computed].
- **E3. `book/bestiary-design.md:808-813`, `:825`, `:851`.** Playtest 16 is written 65%, 17 22%, 15 95%. The Log says 69%, 24%, 100% (`playtest-16.md:37`, `playtest-17.md:31`, `playtest-15.md:97`). The table multiplied Rally Points by 25%; a quarter Rally Point was 48 of 182, 26.4%.
- **E4. `book/rules-src/14-bestiary.md:65`** says the normal fight "lasts 3 to 4 rounds". Lucas, 2026-11-30: "no need to increase to 3.5", decided as about 3 rounds (`bestiary-design.md:786`). The measured fights at score 38 lasted 2.0, 2.1 and 4.0.
- **E5. `book/ruler/encounter-score/pt.py:1`** scores the formula against attempted damage ("raw"), while Chapter 14 defines the score as the share of Health the fight takes. Playtest 18: 45% attempted, 36% taken.
- **E6. `book/rules-src/14-bestiary.md:268`.** "A creature's damage in a fight is about [...] a Standard 42." The score's own normal fight gives three Standards 37.5% of 182, about 23 each; four Standards 31 each [computed]. 42 is 17 × 2.5 turns with no source. Every √(1 + X ÷ D) price rests on it.
- **E7. `book/playtests/playtest-27.md:22`, `playtest-28.md:23`, `playtest-29.md:21`.** "The builder's 'Normal' held" for the Ogre, two Wisps and three Goblins. By Chapter 14 that line-up scores 65, Deadly [computed]. Either the Foundry builder disagrees with the book or the review misread it; not settled here.
- **E8. `book/ruler/README.md:8`** describes the CV as "×1.12 / ×1.045 / ×1.065"; the book and `core/bestiary.mjs:21` add percentages.
- **E9. `book/ruler/core/bestiary.mjs:44-56`.** The rider list lacks Hindered X (½) and names Provoked "taunted"; `riderValue` defaults the chance to 0.65 where Chapter 14 says a Tier 3 rider lands about 1 in 5 (`:156`).
- **E10. `book/ruler/cli.mjs analyze`** on `playtest-20.md` and `playtest-16.md` prints "1 rounds · 0% party Health taken", "No log anomalies detected" [computed]. A parse failure reads as an easy fight.
- **E11. `book/bestiary-design.md:963`.** Cleaving Arc's 11½ / 17½ a target is called "the Standard's reference"; Chapter 14 line 123 gives 11 / 17.
- **E12. `book/bestiary-design.md:74`** gives the 2d12 rule in half a sentence that drops "and add the result"; harmless, noted because section 3 of that file is quoted as "exact".
- **E13. `foundry/twod12/module/roundrules.mjs:43-49`.** The old ladder (`ESC_MAX_R = 3`) and `givesMomentum` (CV above 75 a PC) are still exported beside the current rules. Whether anything live calls them was not checked.
- **E14. `book/cards/weapon-worth.md:7`** says 1.44 and 2.88; its price list says 2.89. Rounding only.

---

## 6. Left open

1. **What "taken" is.** Attempted, reached Health, or the Log's figure with self damage. The score, the bands and the analyzer need the same one.
2. **The Elite's and the Minion's weight.** 14 fights and the dice model point under 2.0 and under 0.3; the Ogre Chieftain is the only Elite ever played, and it rolled low in four of seven fights by the reviews' own words.
3. **The class margin.** Lucas deferred it twice; no value. Parties measured 10 to 21 damage a PC turn, which moves a fight more than any rating.
4. **Paper to table.** No model of the gap for PCs (0.74) or for NPCs (0.85). I could not find a fit of either.
5. **A Down.** Nothing predicts it. Six Downs' worth of evidence: two, both before 0.0.583.
6. **The day.** Rally Points a day, fights a Rest, Momentum's effect on a later fight: nothing on today's rules.
7. **Stages 1 to 3, level 2 and 3 creatures, the Boss, parties of 3, 5, 6.** No rule text and no data.
8. **Speed's High side, areas on three or more PCs, focus on one PC, Reactions' price** ("each Reaction that fires adds about 5 to 10", `bestiary-design.md:748`, never fitted).
9. **Whether the Foundry Encounter Builder matches Chapter 14** (E7).
10. **Not opened:** the archived SIM reports themselves (`archive/ruler-old/legacy-2026-11/*.md`), `book/core-rework.md` beyond the lines quoted, the turn-by-turn logs under each playtest's numbers. Claims about them here come from the README's account.
