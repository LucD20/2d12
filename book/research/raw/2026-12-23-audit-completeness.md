# Audit of the four ruler notes: what they missed (raw report, 2026-12-23)

**The question (Lucas, 2026-12-23):** the Ruler and the SIM are to be rebuilt; "this is a math problem and one small wrong thing can likely break more than we realize". Four notes were written the same day by other agents. This audit tries to refute them and looks for what none of them covers.

**The notes audited** (all in `book/research/raw/`): `2026-12-23-2d12-math.md` (M), `2026-12-23-balance-math-other-games.md` (O), `2026-12-23-simulation-method.md` (S), `2026-12-23-ruler-past-work.md` (P).

**How far to trust this file.** [computed]: my own script gave the number; the scripts are listed in section 11 and share no code with the notes' scripts. [read]: the book's line or the outside page was opened. [opinion]: mine. Authority is `book/rules-src/*.md` and the cards in `book/cards/`. Nothing in the repository was changed.

**What I read:** the four notes whole; chapters 1, 2, 4, 5, 6, 7, 8, 10 whole; 3, 14, 15 nearly whole; 11 to 13, 16, 17, 19 to 22 without their cards; 9 and 18 by search; the 32 Basic Action cards; a flattened dump of the 241 cards the book shows, searched by mechanic.

## 1. The short answer

1. Almost every number in the four notes reproduces. Of 55 claims checked, 42 are confirmed (4 of them with a caveat or as still open), 9 refuted, 4 unsettled. The refuted ones are few and sit in places everything else leans on.
2. **No note models a PC's turn as the rules give it.** A PC has 4 AP and at most 3 Strikes (07-traits.md:92), so the fourth AP is never a Strike. Notes M and O price "the marginal AP" as a Doomed Basic Attack. The fourth AP is a Charge, a Demoralize, an Aid, a Raise Shield or a Rally Point, and each is worth more.
3. **No note models healing inside a fight.** Steel Yourself turns 1 AP into 14 to 17 Health, up to 2 Rally Points a round (the card). Note O prices it at 2 AP from an old file. "Share of the party's Health taken" has no ceiling at 100 once this is in, and the score's bands are written in that unit.
4. **The checklist in note M (its section 11) leaves out 26 number-bearing mechanics and puts 4 in the wrong column** (section 4 below). Missing: 26 of the 32 Basic Action cards, the bonus caps, willing targets, Mastery, hands, who goes first, the Dying chain, and the card kinds that multiply each other.
5. **The notes disagree with each other in seven places** (section 3). The worst: three definitions of what a creature's weight is, which give the Elite 1.41, 1.67, 1.73 to 1.87 or 2.0, and the Minion an "effective Health" of 10.9 or 27.
6. The outside sources that carry weight say what the notes say they say (section 6). The run counts and power figures reproduce. The planning numbers are still optimistic in two ways: the correlation a real SIM reaches, and rare events.

## 2. Verdict table

CONFIRMED = I reproduced it. REFUTED = wrong, with what is right. UNSETTLED = with what would settle it. Evidence names my script and its output, or the book's line.

### Note M (2d12-math)

| # | Claim | Verdict | Evidence |
|---|---|---|---|
| M1 | Tier chances, N = 3 to 26, normal, Favored, Doomed | CONFIRMED | `roll.py`: N = 11 gives 27.78 / 45.49 / 22.26 / 4.48; Favored 6.94 / 40.51 / 39.44 / 13.10; Doomed 56.71 / 36.65 / 6.56 / 0.07. N = 13: 41.67 / 39.35 / 15.94 / 3.04. |
| M2 | Exploding die means (N + 2) / 2; sd 2.16, 2.83, 3.46, 4.08, 4.69 | CONFIRMED | `dmg.py`: means 3, 4, 5, 6, 7; sd 2.160, 2.828, 3.464, 4.082, 4.690. |
| M3 | Damage through Guard is not "mean minus Guard": 1d10 against 5 is 1.50; 1 + 1d10! against 5 is 2.60; 1 + 1d10! halved is 3.73 | CONFIRMED | `dmg.py`: 1.5, 2.6, 3.727. |
| M4 | Standard's Basic 7.20 (Doomed 3.50, Favored 10.98); 2 AP reference 13.11; Longsword Basic Attack 11.19 (7.00, 15.44) | CONFIRMED | `dmg.py`: 7.20 / 3.50 / 10.98; 13.11; 11.19 / 7.00 / 15.43. |
| M5 | Mattock 10.73, Arming Sword 8.48, Kukri 7.76, Dirk 7.49, Recurve 6.77, Hunting Bow 6.50 | CONFIRMED | `dmg.py`, same six figures. |
| M6 | A Standard's turn at Armor Defense 13: 20.30 moving, 23.80 standing, 14.19 with Basics only; "17 at the table" is 71 to 84% of raw | CONFIRMED | `dmg.py`: 20.30, 23.80, 14.19; 17 / 23.80 = 0.71, 17 / 20.30 = 0.84. |
| M7 | Longsword against Health 50: 5.12 Actions (naive 4.47), overkill 7.29 | CONFIRMED | `dmg.py` `killtime`: 5.12, 7.29. The rule of thumb gives 5.17 and 7.79: close for kill time, 0.5 high for overkill. |
| M8 | A day's Health: Paladin 169, Archer 125, Scoundrel 159, Kineticist 186, Sorcerer and Witch 125 | CONFIRMED | `mine.py` from the class chapters. The Weaponmaster (159) is left out of the note. |
| M9 | Dying table: 1 Wound, Body 0: soft death 4.2%, death 2.3%; 2 Wounds 9.0 / 12.4; 3 Wounds 12.6 / 30.7 | CONFIRMED | `dmg.py`: same six figures. |
| M10 | "With 0 Wounds death is impossible" | REFUTED | 2d12 tops at 24, and the roll is minus Body. Body −1 exists (11-folk.md:73) and Winded lowers the roll's Body (08-conditions.md:136). `mine.py`: soft death 0.69% at Body −1, 2.08% at −2. |
| M11 | A 3-tick Minion: 1.81 Actions at N = 11 when Tier 1 damages, 2.26 when it doesn't | CONFIRMED | `dmg.py` `minion_actions`: 1.81, 2.26. |
| M12 | A Boon +0.80 (Standard's Basic) or +0.91 (Longsword); Favored +3.78 or +4.25; Lingering 1d10 costs 11.1 at Attribute 0; Break Free 58 / 65 / 72% | CONFIRMED | `dmg.py`: 0.80, 0.91, 3.78, 4.25, 11.10; 58.3 / 65.3 / 72.2. |
| M13 | The score assumes a PC deals about 18 a turn to Health (50 × 17 = δ × 47) | CONFIRMED | Arithmetic. With today's seven classes the mean pool is 45.3 and δ is 18.8; it is a property of the party, so it moves with every class written. |
| M14 | Mirror fight, k Standards against 4: 25.7 / 45.8 / 70.7 / 91.7% of Health taken | UNSETTLED | Not rebuilt. Note O's separate model gives 46 for the same cell, so two scripts agree. The new SIM's rank-only mode would settle it. |
| M15 | The Elite "by the chapter's own rules is about 165" | CONFIRMED | √(99 ÷ 50) × √(1 + 17 ÷ 42) = 1.668 (`mine.py`). See section 3, item 2: it is one of four values. |
| M16 | "CV 30 under √(Health × 7) implies an effective Health of about 27" (line 304) | REFUTED | Line 301 of the same note defines the weight as √(Health × damage rate). On that definition: 0.3² × 850 ÷ 7 = 10.9. The 27 uses damage in a fight (7 against 42). Note O gets 10.5 from the tick rule, which agrees with 10.9. |
| M17 | Steel Yourself is 1 AP for 1 Rally Point, 2 AP for 2 | CONFIRMED | `book/cards/basic-actions.json`, Steel Yourself: Frequency Round, two Versions. |
| M18 | A Tier 3 rider lands 26.7% of the time at N = 11, where Chapter 14 says "about one time in five" | CONFIRMED | `roll.py`: 26.74% at N = 11; 23.3% at 12; 19.0% at 13. One in five is a PC at Defense 15. |
| M19 | Chapter 14's line-up table follows from its formula | CONFIRMED | `enc.py`: all 12 rows, the 8 and 12 Minions (11.5, 19.7), four Standards against five (40.0), the wisp example (63.8). |
| M20 | Surge income is an open wording (1 or 2 a round) | REFUTED as open | `book/magic-design.md` decisions 73, 90 and 100: "1 at the start of every round after the first, and 1 whenever anything else raises your Escalation"; Lucas confirmed the sentence. Reading A. The Glossary row (09-glossary.md:257) lacks "anything else" and is the line to fix. |
| M21 | Guard and Tier 3 Triggers is an open wording | REFUTED as open | 02-turns.md:120 says it: damage the Guard takes whole triggers "nothing that waits for what that damage does, a Tier 3 included". 04-health.md:112 speaks of riders, which are a different thing and still happen. |
| M22 | Open wordings: a Doomed roll's Critical by total; Guard against two pools; Resistance with Weakness; two halvings; a Minion past the first with CV other than 30 | CONFIRMED open | No other chapter settles them (section 5). |
| M23 | `encounterScore` counts a Minion past the first a PC at half its CV; the book says 0.15 | CONFIRMED | `foundry/twod12/module/roundrules.mjs:69-79`; 14-bestiary.md:12. The same file's comment at :60 says "a half down" and the code rounds a half up, as the book does (37½ to 38). |
| M24 | `atWillBanes` grows by one a use, listed as an error | REFUTED as an error | The Glossary (09-glossary.md:23, "1 Bane for each use after the first") and the code's own comment (`roundrules.mjs:31-32`, "the 1 and 2 Banes") both say the Banes add up. The loose sentence is 02-turns.md:309. |

The rest of note M's section 8 (the ruler's code) I did not re-examine: it is another auditor's area.

### Note O (balance-math-other-games)

| # | Claim | Verdict | Evidence |
|---|---|---|---|
| O1 | A Strike of 2.5 / 7 / 12 averages 7.09; Doomed 4.78 (×0.674); three Strikes 16.65; an NPC's 0 / 7 / 14 averages 6.93, Doomed ×0.504 | CONFIRMED | `og.py`: 7.087, 4.780, 0.674, 16.65, 6.927, 0.504. |
| O2 | A point of Defense is ×1.074 / ×0.931; a point of Modifier ×1.111 / ×0.895 | CONFIRMED | `og.py`. |
| O3 | Lanchester: the party loses 1 − √(1 − ρ); the score without Q is ρ ÷ 2 | CONFIRMED | `enc.py`: the first two terms of the series are ρ/2 + ρ²/8. The page was opened (section 6). The law gives 33.9% for three Standards and 100% for four, against the score's 37.5 and 62.5. |
| O4 | n identical enemies cost n(n + 1)/2 units; Dunn's multiplier (n + 1)/2 equals the 2014 multiplier for 1 to 3 | CONFIRMED | Dunn's page opened (section 6). One addition is the note's own: "the party never loses damage" is not on Dunn's page. |
| O5 | Kill-order table (Elite + 2 Grunts + 3 Minions: best 4.85, score form 6.14, random 6.75, worst 8.66); Smith's rule is the best order | CONFIRMED | `enc.py`, every order enumerated for five line-ups; the order by falling damage ÷ Health equals the minimum in all five. |
| O6 | Model table: three Standards against four take 46 (spread) or 51 (focus); a PC Down in 41% or 92% | UNSETTLED | Not rebuilt: it rests on policies the note states only in part. The new SIM's rank-only mode would settle it. |
| O7 | Overkill 4.4 a kill; 9.64 Strikes to kill a Standard against 9.00 | CONFIRMED | `og2.py`: 9.64, 9.01, 4.35. It needs the dice 2.5 / 1 + 1d10! / 5 + 1d12!, which are in the note's script and not in its text; with flat 2.5 / 7 / 12 it is 9.40 and 3.0. |
| O8 | "Health ÷ damage a round understates kill time: +9% for a Standard, +18% for a Grunt" (line 264) | REFUTED | `og2.py`: +7% and +14%. The 9% and 18% are the overkill as a share of Health. |
| O9 | Ticks: 1.81, 1.89 in the turn pattern, 2.25 all Doomed; 17% wasted; a Minion soaks 10.5, so 0.29 | CONFIRMED | `og.py`: 1.810, 1.890, 2.255; waste 16.7%; √(7 × 10.5 ÷ 850) = 0.294. |
| O10 | "Steel Yourself costs 2 AP" and the worked check built on it (nets 9.5 to 11.7; against six Standards nets 3) | REFUTED | The card: 1 AP for 1 Rally Point. Redone (`mine.py`): 1 AP heals 16 and displaces at most one Doomed Strike: net 12.7 against three Standards, 9.5 against six. A PC that already made three Strikes displaces nothing. |
| O11 | "The marginal AP is worth 4.8" (a Doomed Strike) | REFUTED as general | A PC's fourth AP cannot be a Strike (07-traits.md:92). Section 4, items 1 to 3, gives what it is worth. It holds for an NPC with 4 AP whose turn is a Round Action and Basics. |
| O12 | "A turn that must move loses its last AP, the cheapest one" | REFUTED for a PC | Advance and three Strikes is 4 AP. With Charge, moving gains: 30.28 against 25.18 standing for a Longsword (`mine.py`). It holds for the Standard's reference turn (20.30 against 23.80). |
| O13 | E1: an Elite alone is 2.98 to 3.48 units, so 1.73 to 1.87 | CONFIRMED | `mine.py`, with P = 50 and 75. |
| O14 | The mean of 11 fights is known to ±5; 46 fights show a 5 point bias "at two standard errors" | CONFIRMED, with a caveat | 17 ÷ √11 = 5.1; (2 × 17 ÷ 5)² = 46 (`stats.py`). Two standard errors is 51% power. At 80% power it is 91 fights. |
| O15 | Damage in the first round is worth 2n ÷ (n + 1) times the average | CONFIRMED | 1.5 for three, 1.67 for five. |
| O16 | Favored raises Tier 3 from 27% to 53% while the mean rises 31% | CONFIRMED | `og.py`: 26.7 to 52.5; ×1.314. |

### Note S (simulation-method)

| # | Claim | Verdict | Evidence |
|---|---|---|---|
| S1 | Run-count table (SD 14, 1 point: 3,077 unpaired; 770, 308, 62 paired at ρ 0.75, 0.90, 0.98; SD 21: 6,923; SD 36: 20,345) | CONFIRMED | `stats.py`: every cell. With 60 comparisons corrected I get 6,860 where the note has 6,850 (its z rounded to 4.18). |
| S2 | One mean to ±0.5: 3,012 / 6,777 / 19,915 | CONFIRMED | `stats.py`. |
| S3 | Rate half-widths: n 300, ±4.5 and ±5.7; n 10,000, ±0.8 and ±1.0 | CONFIRMED | `stats.py`. |
| S4 | Residual SD 19 (15 ÷ 0.798); the bias of 11 fights is known to ±12.8 | CONFIRMED | Arithmetic. A second route agrees: the 14 usable fights in note P's table have a residual SD of 19.6 (`pw.py`). |
| S5 | Power with 11 fights at SD 19: 13%, 35%, 66% for a bias of 5, 10, 15 | CONFIRMED | `stats.py`, 40,000 simulated t-tests a cell: 13, 35, 66. At 30 fights: 29, 79, 99. |
| S6 | Fights for 80% power at SD 19: 114, 29, 13 | CONFIRMED | `stats.py`. |
| S7 | Count rule: 6 of 11 outside the central 80% is a 1.2% false alarm; 11 of 30 is 2.6% | CONFIRMED | Binomial tails 1.17% and 2.56%. |
| S8 | Toy pairing: ρ 0.975 to 0.984 for a card change; the frozen SIM 0.51 to 0.78 | UNSETTLED | Not re-run. The toy rows are consistent with each other: each s_d and ρ pair implies a fight SD of 13.7 to 14.3. Running the new SIM both ways on one card change would settle the real ρ. |
| S9 | Sargent's two definitions; Law on tests; the common-random-numbers rule | CONFIRMED | The three PDFs were opened and searched (section 6). |

Note S's engineering findings on the frozen SIM I did not re-examine.

### Note P (ruler-past-work)

| # | Claim | Verdict | Evidence |
|---|---|---|---|
| P1 | The score's hidden constant d × H ÷ (p × h) is 1.05 to 1.10 | CONFIRMED | `enc.py`: 1.049 and 1.099. |
| P2 | All 19 fights: score 56.5, taken 56.1, mean miss 20.8. Playtests 19 to 29 without 23: 58.4, 48.1, 14.9. The 14 fights: 57.8, 53.2, 15.7 | CONFIRMED | `pw.py`, from the note's own table as I transcribed it: 56.5 / 56.2 / 20.6; 58.4 / 48.2 / 14.8; 57.8 / 53.3 / 15.5. |
| P3 | With the Elite at 1.7 the 14 fights read 53.2 against 53.2, miss 12.5 | CONFIRMED | `pw.py`: 53.5 to 54.5 against 53.3, miss 11.4 to 12.2, by the wisp's CV (0.5 or 0.55). |
| P4 | Elite with fodder: score 62 to 65, taken 46 on average | CONFIRMED, with a caveat | `pw.py`: 63.8 against 45.6 over five fights. All five are one creature, one party, one player. As five independent fights t is −5.3; as one cluster it is one observation. |
| P5 | Three Standards and two Grunts: 61 to 64 against 73 | CONFIRMED, with a caveat | `pw.py`: 62.5 against 73.2 over four fights, SD 26.9, so the gap is 10.7 with a standard error of 13.4. Not a finding yet. |
| P6 | Paper to table: ×0.74 for a PC, ×0.85 for an NPC | UNSETTLED | Needs the fight logs; not recomputed. |

## 3. Where the four notes contradict each other

1. **Steel Yourself's cost.** M: 1 AP (line 197). O: 2 AP (line 36, from `cards/paladin-analyses.md:32`), and a worked check on it (line 178). The card says 1 AP. O is wrong, and its conclusion "against six Standards it nets 3" becomes 9.5.
2. **What a creature's weight is.** M line 301: √(Health × damage rate). M line 304 and Chapter 14's pricing rule: √(Health × damage in a fight). O's E1: the kill-order cost of the creature alone, plus its Encounter Action. P: a fit to 14 fights. For the Elite these give 1.41, 1.67 (or 2.00 if the longer life counts twice), 1.73 to 1.87, and 1.7. For the Minion: Health 10.9 or 27. No note says which definition the rebuilt ruler uses. [computed: `mine.py`]
3. **The PC's reference damage.** O: a Strike of 2.5 / 7 / 12, 16.65 a turn. M: the Longsword's Basic Attack, 25.2 a turn standing, and a Hunting Bow's 15.6. P: 10.1 to 20.6 measured a PC turn. The score's hidden figure is 18 to 19. Each note derives "what an AP is worth" from its own figure.
4. **How many fights there are.** M, O and S argue from "11 fights". P's table has 19 rows, of which 14 are on today's Minion rule and not bugged. S's interval and power figures were computed for 11. With 14 and the SD of 19.6 I measure, the bias is −4.5 ± 11.3. [computed: `pw.py`, `stats.py`]
5. **What it takes to see a 5 point bias.** S: 114 fights (80% power). O: 46 ("two standard errors"). M: "about 50". The arithmetic agrees; the criteria differ. O's and M's criterion finds the bias half the time.
6. **The normal fight's length.** P reports a conflict between the book's "3 to 4 rounds" (14-bestiary.md:65) and a later "about 3". M and O use 3 to 4 without comment. "Damage in a fight 42" is 2.5 Standard turns, which fits a fight of 3.5 to 4 rounds in which the Standards die one by one.
7. **One line-up, two scores.** P's table scores the same line-up 61 in some rows and 64 in others (three Standards and two wisps), and 62 or 65 (the Elite's line-up). The wisp's CV changed from 0.5 to 0.55 between fights. The means in P2 mix the two. [computed: `enc.py`]

## 4. Mechanics missing from note M's checklist, or put in the wrong column

The checklist names 6 of the 32 Basic Action cards. A search of the four notes for these words finds none: Aid, Charge, Demoralize, Feint, Raise Shield, Mastery, willing, Reload, off hand, Swapping Initiative, Aura, Last Gasp, Squeezing, Climbing, Smite, Vicious.

### 4.1 Missing, and large

1. **The PC's turn: 4 AP, 3 Strikes.** 07-traits.md:92 caps Strikes at 3 a turn. A PC that stands and makes three Basic Attacks has 1 AP left that no Strike can use. Exact for a fixed turn. Every "an AP is worth N damage" figure in M, O and Chapter 14's rider table ("an AP a PC loses is worth about 3") assumes the lost AP was a Strike.
2. **Charge** (card: Round, 2 AP, Advance at least 3 squares in a straight line, then a Basic Attack with 1 Boon). The Basic Attack is a Linked Action and counts toward neither the 3 Strikes nor the At-will count (02-turns.md:232; 07-traits.md:92). Lucas removed the old exception on 2026-11-28 (Foundry v0.0.541, test t176). So Charge, Basic Attack, Doomed Basic Attack is 4 AP: 30.28 with a Longsword against 25.18 standing, +20% (`mine.py`). The frozen SIM still codes the old rule (`book/ruler/sim/engine.mjs:431`). Exact given 3 squares of line; the SIM gives how often there are.
3. **Demoralize** (card: Round, 1 AP, Appeal against the Appeal DC, 5 squares; Tier 2 Vulnerable 1 for 1 round, Tier 3 Vulnerable 2, Fading; once a creature an encounter). Vulnerable gives Boons to every Action against the target (08-conditions.md:132), so its worth grows with the number of attackers. Four Longsword PCs on the target: 13.5 at N = 11. Two: 6.8. One: 3.4. A Doomed Basic Attack is 7.0 (`mine.py`). Exact given who attacks the target.
4. **Rally Points inside a fight.** Steel Yourself (Round; 1 AP or 2 AP) and Tend (At-will, 2 AP, DC 13, 1 or 2 Rally Points for an ally, a Down one too). A party of four can remove up to 8 × 14 to 17 Health a round, more than three Standards deal (51). The limit is the day's Rally Points. M has the row and marks its use "SIM"; no note gives the policy, and none of the fight models has it.
5. **Who goes first.** Initiative is a Check; the side with the highest single result starts (02-turns.md:15). More creatures means more rolls. At equal modifiers four PCs go first 78% of the time against one enemy, 47.5% against four, 31% against eight (ties apart, 3 to 5%) (`init.py`). M marks Initiative "SIM"; this part is exact, and it pushes a solo down and a horde up, the opposite of the Q term.
6. **Aid** (card: Round, 1 AP, no roll; an ally is Quickened 1 on its next turn). It moves an AP from one creature to another. NPCs have it too (14-bestiary.md:219). A Minion's third AP is a Doomed Basic worth 2.5; the same AP given to a Standard is worth 3.5 to 7.2 (`mine.py`). A score that adds CVs cannot see it.
7. **Cards whose worth multiplies another's.** Dirty Fighting ([R] 1d4! for each counting Boon), Smite (dice by Escalation), Fireblood stacks, Hexes, marks (Judged), stances (Gates). Under these a Boon is worth several times note M's 0.8 to 0.9. M's section 6 says synergy needs a fight; the checklist has no row for "per Boon", "per Escalation" or "per stack" cards, which are exact for a fixed state.
8. **The Dying chain.** M prices one roll on the table. A PC that keeps fighting makes a Body Check at each turn end (Tier 1 sends it to the table) and at every damage (Tier 1 or 2 does) (04-health.md:198-230). At Body 0 that is 41.7% a turn end and 81.0% a hit (`mine.py`), and each Wound adds 1d6 to the next roll. The chance of death in an encounter is exact given the hits. M marks the tables "exact" and leaves the chain out.
9. **The day loop.** Momentum (+1 a win, −1 a PC Down, lost on a retreat, 02-turns.md:423-434) feeds the next fight's starting Escalation and Surge. Rough Rest gives back half the Rally Points. Wounds leave by a Check at a Rest. The book's starting point of two easy, two normal and one hard fight is 164% of the party's Health by the score, against 305 to 372% a PC has in a day (`mine.py`). None of this is in the checklist beyond "Momentum: SIM".
10. **Mastery** (15-gear.md:218-243). 1 a won encounter "that was normal or harder"; unlocks at 10, 20, 30, 45, 60; Advanced weapons Doomed below 10, Exotic below 20; spell ranks on the same ladder (10-magic.md). It is a second progression axis, and the Encounter Score's 25 / 26 boundary is its gate. The ruler has to be told which Mastery a PC is priced at.

### 4.2 Missing, smaller

11. Bonus caps: a named bonus caps at 2; "at most 4 on one value"; Item bonuses +2 outside the 4 (02-turns.md:288-299). M has the Boon caps only.
12. A willing target makes the roll Favored; a Save the target wants to fail is Doomed (02-turns.md:215). Every heal or buff with a roll is priced on a Favored roll.
13. A Turn Frequency is once on each creature's turn (02-turns.md:303-329): a Turn Reaction fires up to once an enemy turn, so its worth grows with the enemy count.
14. Reaction Strikes: 3 more a turn of another creature, counting toward no repeat (02-turns.md:44; 07-traits.md:92). None is Doomed.
15. Hands: off hand 2 Banes, Light 1, a Two-handed weapon in one hand 3, Strung 3; Thrown −1 damage; Reload Shot; Vicious; Fists (15-gear.md).
16. Armor: no armor −2 Armor Defense; Heavy armor's Resistance Slash 2; the armor passives. A PC's Resistance needs the share of NPC subtypes, as an NPC's needs the party's.
17. Feint (0.9 damage on a Longsword: `mine.py`), Raise Shield, Trip, Shove, Grab, Haul, Relocate on the NPC side, Hide, Seek, Sneak, Tumble, Reload.
18. Conditions the notes shorten: Daunted and Exhausted put their Banes on Saves too; Winded and Riled lower Initiative and worsen the table rolls; Empowered works on your own turns only; Pressed is a Pressure Bane, cap 2.
19. Movement rules with numbers: Squeezing (Doomed, Vulnerable by half its level), Climbing (Doomed), a ranged Action while Engaged (Doomed), a ranged Action into a melee (1 Field Bane) on top of a creature's cover (1 Field Bane), an Area over heads (1 Bane), Cover turned into Boons on a Save, High cover a Favored Save.
20. Minion rules 4 to 7 (14-bestiary.md:93-99): damage with no Tier removes 1 tick, a heal restores 1, 1 tick left counts as Bloodied or Strained; squads share an Initiative roll; Deadly Hazards kill Minor enemies.
21. A Save Action has no Critical for its user (01-roll.md:153-160), so a caster who uses Saves gets no Escalation or Surge from Criticals.
22. Escalation is the PCs' only. NPC Criticals raise nothing, and NPC casters have their own Surge rule (10-magic.md).
23. Held magic ends when its caster is Bloodied, Strained or Down; Sustained costs 1 AP a turn; Overcast spends at most Escalation − 1; Draining armor.
24. Swapping Initiative (1 AP); the start-of-encounter stack; Fading durations; Nonlethal by taking a Bane; Desperate.
25. Stage scaling: Modifiers to +4, Health by Defense point 4 / 5 / 6 / 8, Rally + Stage, and Stage increases that count on Saves, Attribute Actions and Attribute DCs only (05-characters.md:79-88). Shove and Trip scale; Checks and the Dying table don't.
26. Folk features with numbers (Stone Blood: Guard 6; Unbound Mind: a Favored Save; Quick Study: roll against the lowest Defense).

### 4.3 In the wrong column

27. "Critical raises Escalation once: SIM". For a fixed turn pattern it is exact: one normal and two Doomed Strikes a round give a Critical within 4 rounds 17.2% of the time (`dmg.py`).
28. "Dying and Shattered tables, Wounds: exact". The roll is; the number of rolls is the chain in item 8.
29. "Rally Points, Steel Yourself, Tend: budget exact; use SIM". The use is a policy the rules leave to the player. It is an input to state, and no amount of simulation finds it.
30. "Initiative: SIM". Who goes first is exact (item 5).

## 5. Wordings that would make two programmers code different numbers

### 5.1 Note M's eight, checked against the whole text

| Note M's item | Does another text settle it? |
|---|---|
| 1. Surge income | Yes: reading A, by `magic-design.md` decisions 73, 90, 100. Fix the Glossary row. |
| 2. At-will Banes, flat or adding up | Two of three texts say adding up (09-glossary.md:23; `roundrules.mjs:31-32`). 02-turns.md:309 can be read flat. Lucas confirms and the sentence is fixed. |
| 3. A Doomed roll's Critical by total | No. 01-roll.md:77 names two things a Doomed roll can't do and the Glossary (:68) names one; the total isn't among them, which leans to "still possible". Size 0.07% at N = 11 (`mine.py`). |
| 4. Guard against damage to both pools | No. Open. |
| 5. Guard and Tier 3 Triggers | Yes: 02-turns.md:120. Not open. |
| 6. A Minion past the first with another CV | The book's words are plain (0.15). The gap is the rule itself: a 4-tick Minion of CV 40 would count 0.4, then 0.15. |
| 7. Resistance and Weakness on one subtype | No. Open. |
| 8. Two effects that halve | No. Open. Speed has its own rule (03-movement.md:54); damage has none. |

### 5.2 Others I found

1. **The score's rounding and the bands.** The book rounds 37½ to 38 and writes "Up to 25", "Up to 45", "Up to 55". It doesn't say whether the band is read on the rounded score or the raw one. Raw 25.4 is Easy if rounded first, Normal if not, and Mastery is gained only from "normal or harder" (15-gear.md:222).
2. **Empowered on a Tier that deals nothing.** Empowered adds 1d6! "the first time you deal damage" (08-conditions.md:21). "More damage" adds on every Tier, "a Tier whose own line deals no damage included" (02-turns.md:255). Reading A: a Tier 1 of 0 deals no damage, so the die waits. Reading B: Empowered is more damage, so the die lands on the Tier 1. Size: 4 × 27.8% = 1.1 a turn for a creature whose Tier 1 is 0.
3. **More than 4 AP.** "Unless otherwise stated, you can't have more than 4 AP" (02-turns.md:69). A Grunt or Minion has 3. Reading A: the cap is 4 for all, so "gains 1 AP" takes it to 4. Reading B: the cap is its own 3. Size: one Basic attack.
4. **An At-will Reaction used twice in one enemy turn.** "Each use after the first in a turn adds 1 Bane" (02-turns.md:309); Strikes are excepted on another creature's turn (07-traits.md:92). Nothing excepts an At-will Reaction that is not a Strike. Reading A: the second use in that turn has 1 Bane. Reading B: the count is for your own turn only.
5. **Guard and the Dying Check.** Damage the Guard takes "isn't damage you take" (04-health.md:112). A Dying PC that keeps fighting makes a Check on "any damage". By the first sentence Guard stops the Check; nothing says so at the Check itself.
6. **Vulnerable and the Boon caps.** Vulnerable's Boons carry no name (08-conditions.md:132), so only the net cap of 4 holds them. A programmer who files them under a named kind caps them at 2.
7. **A Linked Strike inside a Strike Action.** Charge is one of the 3 Strikes and its Basic Attack is not (07-traits.md:92). A Charge after three Strikes is illegal; three Strikes after a Charge are not (Charge, Basic, Basic, and a third Basic would be the fourth Strike). The order rule is implied and unwritten.

## 6. Outside sources opened, and the figures recomputed

- **Lanchester's laws** (https://en.wikipedia.org/wiki/Lanchester%27s_laws) [read]. The page gives dA/dt = −βB and dB/dt = −αA, says power is "proportional not to the number of units it has, but to the square of the number of units", and has the 1.5 exponent sentence. Note O's use is fair. The page also says the law "requires an assumption that casualties accumulate over time" and "does not work in situations in which opposing troops kill each other instantly". A fight of 3 rounds with 4 to 8 creatures is far from continuous.
- **Dunn, encounter multiplier, part 1** (https://tomedunn.github.io/the-finished-book/theory/encounter-multiplier-p1/) [read through a summarizing tool, as note O did]. EM = (N + 1)/2; "For groups of three NPCs or fewer, this single target encounter multiplier matches what's given by the DMG exactly"; area damage gives EM = 1/efficiency, about 0.70 for spells. Dunn averages over kill orders. The page says nothing about the party losing damage as PCs fall: that assumption is note O's.
- **L'Ecuyer et al., G-2015-35** (https://www.gerad.ca/papers/G-2015-35.pdf) [read: the PDF's text extracted]. "it is important to use well-synchonized common random numbers (CRNs) ... the same random numbers are used for the same purpose across configurations. To achieve this, one would use a separate stream for each required source of random numbers in the system, and use one substream for each of the n independent runs". Note S's design rule follows it.
- **Sargent, WSC 2005** (https://www.informs-sim.org/wsc05papers/014.pdf) [read: extracted]. Both definitions are verbatim, and so are predictive validation and data validity.
- **Law, WSC 2019** (https://www.informs-sim.org/wsc19papers/146.pdf) [read: extracted]. "nonstationary", "autocorrelated", "not directly applicable", and the preference for "constructing confidence intervals for differences" are verbatim.
- Not opened: Zook et al., Kumar et al., Talts et al., Raunak and Olsen, Gneiting et al. Note S marks the last four as abstracts or leads itself.

**Recomputed [computed: `stats.py`].** z = 2.802 (5% two-sided, 80% power); 4.183 with 60 comparisons. Every cell of the run-count table matches (section 2, S1 to S3). The 11-fight power row is 13 / 35 / 66; 30 fights give 29 / 79 / 99.

**What the recomputation adds.**
- The paired counts at ρ 0.98 (62 fights for 1 point) come from a toy where a card change never changes who is attacked. The frozen SIM's own ρ is 0.51 to 0.78 (note S). At ρ 0.5 to 0.75 and SD 14 to 21, one point takes 770 to 3,460 paired fights. Plan on those.
- Rare events have their own counts, and note S gives none. Telling a death rate of 2% from 3% takes 3,823 fights an arm; a PC Down rate of 40% from 41% takes 37,825; 40% from 45% takes 1,531. "Deadly" is defined by these events.
- The outcome is bounded and skewed (Health taken can't go under 0; in-fight healing lets it pass 100). The normal formulas are fine for means at these n, and wrong for intervals on one fight.

## 7. What a perfect ruler still could not tell Lucas

1. **Whether it is fun.** A ruler prices damage, Health and AP. A card that is priced right and never chosen, or always chosen, reads the same.
2. **What players do with a free AP and with Rally Points.** The rules leave both to the player, and section 4 shows they are the two largest levers a PC has. Any figure carries the policy that produced it.
3. **How the GM plays the enemies.** Focus on one PC, the kill order, whether Minions Aid the big one. Note O reports the worst-hit PC at 1.5 to 2.4 times the party's share, from one person's play.
4. **Worth outside a fight.** Lucas keeps out-of-combat rules loose on purpose (a memory note, see section 11). A ruler that prices a skill Feature at zero is wrong, and one that prices it at all is guessing.
5. **Protection.** What a heal or a Guard is worth depends on the fight it is used in (note O: 1 to 3 points of damage a point prevented). One price for a protection card hides a factor of 3.
6. **Levels to come.** Stage 1 to 3 numbers exist for PCs (05-characters.md:70-88). "What an NPC of an earlier Stage counts for" and the caps on an encounter are marked unwritten in Chapter 14, and no Stage 1 card exists.
7. **Party sizes.** N is in the score, and every fight on record has four PCs. Three and six PCs change who goes first (section 4, item 5), how much Vulnerable is worth (item 3) and how many Turn Reactions fire.
8. **A day.** The book marks the number of fights a day as unsettled (14-bestiary.md). Momentum, Rally Points and Wounds make the fifth fight a different game from the first.
9. **Table time.** A card that adds three rolls can be balanced and slow.

**Outputs that would mislead him.**
- A score or CV to a whole number, when one fight's SD is 14 to 21 points and the band is 10 wide.
- "Share of Health taken" printed without saying whether Rally Points used in the fight are counted.
- A mean where the event matters: the mean Health taken when what ends a PC is the most damage one PC takes in one round.
- A win rate. A normal fight is won nearly always; the figure moves only when the fight is already broken.
- One price for a card at +2 against DC 13, when its worth changes sign across N 9 to 13, the party's size or the Stage.
- Card prices added up as if they were independent, for the cards in section 4, item 7.
- Damage an AP, when the fourth AP can't Strike.
- "Validated" after 11 to 14 fights from one player.
- Any ranking of today's seven classes read as a ranking of the design.

## 8. New errors, ranked by the damage they do

1. **The PC's turn and the worth of an AP** (section 4, items 1 to 3; O11, O12). It is the unit behind every condition price: Slowed, Dazed, Prone, Grabbed, the rider table. Wrong by 20% for a melee turn, and by a factor of 2 to 4 for the fourth AP.
2. **No in-fight healing in any model** (section 4, item 4; O10). It decides what the score's bands mean.
3. **No single definition of a creature's weight** (section 3, item 2; M16). A rebuilt ruler that picks one silently will disagree with Chapter 14's own Elite and Minion.
4. **Who goes first left to the SIM** (section 4, item 5). Exact, cheap, and it biases solos and hordes in opposite directions.
5. **The Elite evidence is one cluster** (P4), and the fights number 11, 14 or 19 depending on the note (section 3, item 4). A CV change made on it would be fitted to one creature.
6. **Planning the SIM on ρ 0.98 and on means only** (section 6). The budget for runs is short by a factor of 10 to 50 for card comparisons and has nothing for deaths.
7. **Cards that multiply each other have no row** (section 4, item 7).
8. **The Dying chain and the day loop are absent** (section 4, items 8 and 9; M10).
9. **Mastery hangs on a band edge whose rounding is unwritten** (section 5.2, item 1).
10. **Small slips:** O8 (+7% and +14%, not +9% and +18%); O7's dice missing from the text; O14's and M's "two standard errors"; P's table mixing two wisp CVs; note M's list of a day's Health without the Weaponmaster.

## 9. What Lucas must decide before a build

1. What the Encounter Score measures: Health taken before or after the Rally Points used in the fight, and what each band promises about a PC going Down.
2. The reference PC turn the ruler prices against: which Actions fill 4 AP, for a melee PC and a ranged one. Charge is in the rules as written; the question is whether the reference turn uses it.
3. The policy for Rally Points in a fight (when a PC uses Steel Yourself, when someone Tends), as a stated input with two or three settings.
4. One definition of CV: Health × damage rate, Health × damage in a fight, or the kill-order cost. Then the Elite's and the Minion's numbers follow from it or are declared playtest values.
5. The open wordings: At-will Banes (confirm "they add up"); a Doomed roll's Critical by total; Guard against two pools; Resistance with Weakness; two halvings; Empowered on a Tier that deals nothing; the AP cap for a 3 AP creature; an At-will Reaction used twice in an enemy's turn; Guard and the Dying Check.
6. The score's rounding and band edges, and the rule for a Minion past the first whose CV isn't 30.
7. The day the ruler assumes: fights between Rests, and the Momentum, Mastery and Stage a card is priced at.
8. Which fights are validation data, and whether the Ogre Chieftain's fights count as one.
9. Not a decision, a fix to approve: the Glossary's Surge row gets "anything else"; `roundrules.mjs:60` gets its comment corrected.

## 10. Requirements the plan must satisfy, each testable

1. **Roll engine.** Reproduces the Tier table for N = 3 to 26 in the three states to 4 decimals. Test values: section 2, M1.
2. **Rule registry.** Every number-bearing rule has a row: book file and line, exact or SIM, the test that covers it. A test fails when a row has no test. The registry holds every item of section 4.
3. **Turn builder.** Enforces 4 AP, 3 Strikes, the Doomed repeat, Linked Actions, each Frequency. Tests: Longsword PC standing 25.18, Charge turn 30.28; a fourth Strike is rejected; a Standard at Armor Defense 13 gives 20.30 and 23.80.
4. **Every Basic Action is playable by both sides** as Chapter 14 says. Test: a line-up where a Minion Aids a Standard changes the result.
5. **Rally Points.** The policy is a named input. Every fight output prints Health taken with and without the Rally Points used.
6. **Initiative.** Computed from the rule. Tests: 0.783, 0.475, 0.312 for four PCs against 1, 4 and 8 rolls at equal modifiers.
7. **One weight definition,** written at the top of the ruler's output, with a test that the ranks' printed CVs are reproduced or are flagged as playtest values.
8. **Kill-order cost** printed beside the book's score for every line-up, in the best order and the worst. Test values: section 2, O5.
9. **A switch for every open wording,** with both readings, until Lucas decides. A report prints the size of each switch on the reference turn.
10. **Grid, never one cell.** Every price is given across N 9 to 13, 3 to 6 PCs, Stage 0 to 3, Momentum 0 to 4. A comparison whose sign changes inside the grid is flagged.
11. **Statistics.** Every SIM figure has an interval. Comparisons are paired, with n taken from the measured s_d. Many comparisons are corrected. A rate has its own n (section 6).
12. **Validation.** The prediction (median and 80% interval) is written before the fight is played. Fights are grouped by creature and party. Every statement says what it could have missed. A fight used to tune is never used to validate.
13. **Dying and the day.** The chance of death for a Down is computed for the Wounds, Body and the choice to keep fighting. A day is a chain over fights with Rally Points, Momentum and Wounds. Test values: section 2, M9, M10.
14. **The card reader** reads the cards the book shows. Test: 241 cards parsed, 0 skipped silently.
15. **Regression gate.** Golden values for sections 2 and 4. A change to one rule constant changes only the outputs listed for it.
16. **Metamorphic checks.** One more point of Defense never raises a damaging Action's mean. One more enemy never lowers a score. Swapping two identical creatures changes nothing. A Boon never lowers a mean.

## 11. Scripts, limits, memory

**Scripts** (scratch, not in the repository), in `/tmp/claude-0/s/049516769172/scratchpad/completeness/`: `roll.py` (the roll, by enumeration), `dmg.py` (dice, damage, Guard, kill time, Dying table, ticks, Lingering), `og.py` and `og2.py` (note O's figures), `enc.py` (score, kill orders, Lanchester, note P's table), `pw.py` (note P's subsets), `stats.py` (run counts, power), `init.py` (who goes first), `mine.py` (Charge, Demoralize, Aid, Steel Yourself, the day, the weights). Each runs in under a minute.

**Not checked.** The ruler's code errors in note M's section 8 beyond two helpers. Note S's findings on the frozen SIM's code. Notes M's and O's fight models (M14, O6). Note P's paper-to-table factors and its list of errors E1 to E14. Note P's table was taken as the note gives it; I did not go back to the playtest logs. Foundry was not run.

**From memory notes** (read-only; by their index lines, not reopened): "Price PC options against the Standard and an overall class" (`feedback_balance_to_standard`), behind requirement 10 and the last line of section 7; "Least ambiguity is for combat; out-of-combat rules stay loose" (`feedback_loose_outside_combat`), behind section 7, item 4. Nothing in memory asked for an action.
