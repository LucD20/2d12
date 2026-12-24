# The Ruler and the SIM: the rebuild plan

**Status: under way. Packs 1 to 5 are built (2026-12-24); Stop 1's three changes are applied (`stop-1.md`; Lucas: "Apply all three").** Merged from two plans written blind (Fable, Opus) and two critics, then checked once more (Opus). The evidence: `book/research/ruler-and-sim.md` and the eight raw notes it lists. Where a raw note and this plan disagree, this plan is later.

Lucas, 2026-12-23: "I want to make this right [...] this is a math problem and one small wrong thing can likely break more than we realize".

## 1. What is wrong today

| Where | What | Size |
|---|---|---|
| Ruler, Save Actions | The Tiers are flipped: a better Save takes more damage. The self-test expects the wrong number | 1% at +2 against Save +2 (how it hid), 20% at Save 0. **Fixed 2026-12-24** |
| Ruler, cards | 69 of 131 Action cards drop out unmarked; the Fighter, Kineticist and Witch are never read; the Bandit Thug's Cudgel still is | at least 14 of them deal or prevent damage |
| Ruler, states | Heartfire is priced with no stacks | 8.1 for 11.0 at one stack, 16.7 at three |
| Ruler, targets | "Up to two" counts one target, an Area counts two | "up to two" reads at half, "up to three" at a third |
| Ruler, text | A rider's dice are added to the hit; some flat damage reads as 0 | five cards |
| Analyzer | Any file it can't read becomes "0%, no anomalies" | every saved playtest. **Fixed 2026-12-24** |
| SIM | Old Bestiary, old economy, old Charge rule; it draws Tiers from the function it should check | replaced whole |
| Foundry's shared files | Play has its own copies: no system module imports `gridrules.mjs`, and 31 exports of `roundrules.mjs` aren't imported by any | a SIM on them could follow other rules than the table |

**What holds:** the Tier and Critical odds in `calc.mjs` (a Favored Critical is up to 0.1 points off at very high targets), `weapon-worth.md`, and the Technique decisions (each within about a point). No decision document quotes a wrong row.

## 2. The three tools

- **The Ruler** gives exact numbers for a stated case: a roll, a hit, a card, a legal turn, a creature, and a line-up under stated assumptions.
- **The SIM** gives what needs choices, positions or a whole fight: Downs, the spread, healing, targets caught, Reactions fired.
- **The referee** is a second Ruler core in Python (`book/ruler/check/`), written from the book by an agent that never opens the JavaScript. It covers the dice, one hit, the turn and the fight count.

**How they check each other**
1. One use of each card, one scripted turn and a one-against-one duel: the SIM must match the Ruler's exact answer, in its mean and its deciles.
2. The Ruler must match the referee. If they disagree, the pack stops and the book decides.
3. Each number the Ruler assumes about a fight (targets caught, AP spent moving) is a named input, which the SIM later measures.

**One source for rules and cards.** Rules come from the modules play calls. Cards come from the documents Foundry builds (`foundry/twod12/tools/content.mjs`), compared with the book's card JSON: a card in one and not the other is reported. This leaves out the 18 retired Archer and Paladin cards still in the JSON. A draft card (the new Fighter) can be priced from its file before Foundry has it.

## 3. The model

- **Distributions, never averages.** Guard, halving, overkill and ticks are wrong on an average: 1 + 1d10! through Guard 5 lets 2.60 through, not 2.
- **Several targets share one roll.** A card is priced at 1, 2 and 3 targets.
- **The target.** Defense 13 and Save +1 as the headline (Chapter 14's guide averages near +1), with Defense 11 to 15 and Save −1 to +3 beside it. A PC's card uses the Modifier its class gives it.
- **The plain PC** stays Lucas's: three Basic Attacks are the 100. With a Longsword that is 25.18 raw; a Charge turn is 30.28. An AP is priced on three turns: standing, charging, must move. A lost AP costs 0, 5.10 or 7.00 there (5.10 when an enemy is already in reach; 7.00 when the Charge is the only way to reach one), so "an AP is worth 3" isn't one number.
- **A card has two figures:** a use (where Lucas's 10% to 35% Technique band is defined) and a turn (what it replaces). Thwart Cut is +21% a use and +26% of the turn, counting its Pressed at the price of 2026-12-18; on damage alone it is −2% and +16%.
- **What an Action displaces is subtracted.** An Encounter Action that costs 2 AP is worth its damage minus the Round Action it replaces. The same goes for Reactions and Rally Points.
- **States are printed inputs:** Escalation, stacks, Gates, Momentum. Lowest, starting and highest, side by side.
- **A creature is three numbers:** damage a turn, turns to drop it, and its once-a-fight extra. They stand beside the book's CV and never overwrite it.
- **Every number names its scale and its PC.** Raw dice and "at the table" numbers are never mixed. In raw dice, three Standards that move each turn (20.3) take about 40% from four PCs with Longswords and 60% from four with Hunting Bows (three Basic Attacks a turn, 45.5 Health each, nobody drops). One figure for "the normal fight" would mislead.
- **Conditions:** rebuild the victim's best turn with the Condition on, and take the difference. Hindered, Forced Movement and Provoked read "not priced" until there is a map.
- **Health taken** is what Lucas decided on 2026-12-01 (`book/bestiary-design.md`): all damage that reached the PCs' Health, healed or not, over their Health Pools. Rally Points, Downs and self damage stand beside it.

## 4. The packs

One a session. Packs 1 to 5 touch no rule. Pack 1 changes one line of Foundry (a Favored roll's Critical chance, up to 0.1 points off at very high targets) and ships as a small version; packs 2 to 5 ship none.

| # | Pack | What Lucas gets | Done when |
|---|---|---|---|
| 1 | **BUILT. The dice and one hit.** New core, the referee, hand-worked values, seeded errors; the analyzer reads JSON or stops with an error. The old core left in pack 3 | Correct odds and Saves; an analyzer that never invents a 0% | Tier odds for targets 3 to 34 in three states match the referee to 0.00001; Word of Radiance at Modifier +2 gives 7.79 / 7.40 / 7.04 at Save 0 / +1 / +2; every known error, put back, turns a test red; a made-up log with self damage, an ally's hit and a manual correction gives the right totals, each apart; the roll window opens with no delay he can notice |
| 2 | **BUILT. Every card.** The reader on Foundry's documents, states and several targets, draft cards, the comparison with the book, the report | One line a card, and the list of what isn't priced and why | Every live card is priced, marked "not priced (reason)" or an error; no silent zero; unread text is counted at the top. Hand-worked cards match: Barbed Javelin 5.32, Pitch Pot 5.94, Heartfire 10.95 / 13.84 / 16.73 at 1 / 2 / 3 stacks, Frays of Sleep 5.30 at Save +2. Each kind of card is also checked at Save 0, Modifier +1, Defense 11 and 15 |
| 3 | **BUILT. The turn and the verdicts.** The weapon and Technique scripts moved over. Until pack 4, a rider uses its price of 2026-12-18, printed apart and marked "judgment" | "Is this card in its band?", ready for the Fighter | Longsword 25.18 and 30.28; a Standard 20.30 moving, 23.80 standing; a fourth Strike refused; the published damage columns reproduced |
| 4 | **BUILT. Creatures and Conditions.** | A creature sheet beside its CV; Conditions priced at an easy, a normal and a Deadly fight | With a Longsword's real turn (one normal Strike, two Doomed), Health 50 takes 6.49 Strikes and three ticks 1.89. A lost AP gives 0 / 5.10 / 7.00 on the three turns. An Elite's Encounter Action is shown net of the 2 AP it replaces, at 1, 2 and 3 targets |
| 5 | **BUILT. Line-ups.** The fight count with whole turns, kill order and Initiative; roll facts from his logs | Any line-up, 3 to 6 PCs, beside the book's score | The book's 12 scores. Three Standards at a test value of 17 a turn: 33.7 with Longswords, 41.4 with Arming Swords, 50.5 with Hunting Bows (four PCs of 45.5 Health). PCs first 81.5 / 52.5 / 35.6% against 1, 4 and 8 rolls at equal Modifiers (ties go to them). Eight Minions in squads of 2, with no Strike on several targets: 22.7 |
| | **Stop 1** | One page: what Chapter 14 could change, and whether the SIM is worth building | Lucas decides |
| 6 | **Foundry: one copy of the damage order.** Moved, not rewritten; retired exports removed; the SIM archived once the six tests that read it are rewritten (t177, t178, t246, t247, t523, t580) | Nothing visible; at most 3 checks | Old and new code agree on 100,000 random inputs; the full suite passes |
| 7 | **The SIM without a map** | Downs, spread and healing for any line-up | The Ruler's exact one-against-one duel, built here first. Each card at three states away from the middle, within 4 standard errors (one is 0.25%). Over 40,000 fights the duel's mean, deciles and chance of a Down match. The Rally Point policy and its goal are printed. 100,000 random legal fights break no rule; one extra die for one creature changes no other creature's dice; its speed measured |
| | **Stop 2** | What pack 7 showed, and what a map would add | Lucas decides |
| 8 | **The map.** First a Foundry version that moves Cover, range and flanking into functions the SIM can call; then movement | Targets caught, AP spent moving, replays | Old and new Foundry code agree on 20,000 random scenes; each measured fact is within its stated tolerance of the logs |
| 9 | **Card prices from fights** | A price as a range over play styles | ±0.5 points of party Health a card; ±0.25 only near a band's edge |
| 10 | **The day:** Rests, Momentum, Wounds | How many fights a day | The Dying table matches the exact one |

If time runs short, cut from the bottom. Packs 1 to 5 stand without a SIM. Never cut the referee or the seeded errors.

## 5. How a wrong number is stopped

**Pack 1's result (2026-12-24):** the core and the referee agree on 286 cases to 0.00001, both give the 16 hand-worked values, all 26 mistakes already seen are caught, and so are 284 of 316 single changes to a constant, a comparison or an operator (90%). The 32 that pass were read: defaults the Ruler never uses, or changes that alter no number. The referee's list of unclear wordings is on the sheet in section 7.

**Pack 2's result (2026-12-24):** all 190 live cards are read: 84 have a price and 106 a reason and what a price would need. None is unread. It found one bug in Foundry: Heat Haze asked for a Body Save, not Instinct (fixed in v0.0.968). 43 card values worked out by hand match. A second reader in Python (`check/bookcards.py`), written from the book by an agent that never opened the JavaScript, gives the same 641 prices.

**Broken on purpose, pack 2:** all 46 mistakes already seen are caught, and 580 of 642 single changes (90%); the survivors were read. The new checks found one real mistake before it counted: Rime Strike's Power mode was read against Armor, not Ward.

**Pack 4's result (2026-12-24):** `cli.mjs creature` and `cli.mjs conditions`. The plan's numbers hold: 6.49 Strikes, 1.89 for three ticks, a lost AP 0 / 5.10 / 7.00. The referee gives the same answers on 185 fights, Lingerings and Break Frees, and on 166 turns. Encounter Actions net, standing, at 1 / 2 / 3 targets: Crack the Ground 7.02 / 23.16 / 40.09, Pyre Burst 4.85 / 20.39 / 35.93.

**What pack 4 says of Chapter 14's prices (on a PC, a Normal fight):** Vulnerable 1 (3), Prone (4), Grabbed (6) and Immobilized (2½) sit inside the model's range. Dazed 1 (3) is at its top: 0 to 2.8. Lingering 1d10 (9) is above it: 3.8 to 7.5. Half-Blinded (1) is below it: 2.4 to 6.8. No rule was touched; Lucas decides at Stop 1.

**Decided 2026-12-24 (Lucas, "Keep my prices"):** the Technique band is judged with his prices of 2026-12-18; the model's range stays printed below the table.

**Broken on purpose, pack 4:** the 18 mistakes seeded for this pack are caught, and 353 of 376 single changes (94%). The survivors were read: none changes a number the pages print today.

**Pack 5's result (2026-12-24):** `cli.mjs lineup` and `cli.mjs facts`. The plan's values hold: 33.7 / 41.4 / 50.5, eight Minions 22.7, the PCs first 81.5 / 52.5 / 35.6%, the book's twelve scores. The referee agrees on 56 line-ups and Initiative rolls. Broken on purpose: 11 of 11 known mistakes and 216 of 265 single changes (81.5%) are caught. What it means for Chapter 14 is in `stop-1.md`.

- **Hand-worked values** show the book's line and the arithmetic, so Lucas can read them. They sit away from the middle (Save 0, Modifier +1, Defense 11 and 15), because +2 against Save +2 hid the flip.
- **Seeded errors.** A script breaks a copy of the code in each way already seen, then changes constants and comparisons at random. At least 85% must be caught, and each survivor is read.
- **Common-sense checks.** A better Defense never raises damage; a Boon never lowers it; two identical creatures swapped change nothing.
- **Loud failure.** One bad card gives an error row, a banner and a failed run; the rest still prints.
- **The SIM rolls real dice** and never draws from the odds table.
- **Play styles are printed on every SIM result.** A card is tested with forced use, with a simple player and with a player that looks ahead. A card the simple player never picks reads "never chosen", not 0.
- **Where the checks run:** outside Foundry's test suite, so another session's card edit never blocks a release.

## 6. The playtests

- **14 usable fights** (19 since playtest 13), all level 1 with four PCs and one player. They averaged 5 points under the score; the true gap is probably between 16 under and 6 over, or wider, since one person played them all. They can't give the Elite, Grunt or Minion a weight: two Elites have been played (the Ogre Chieftain in most, the Ash Templar in one), always with smaller creatures beside them.
- **Single rolls are stronger evidence.** 400 rolls place a Tier's share within about 5 points.
- **The wording:** "not contradicted", with the size of error that would not show. Never "validated".
- **Before pack 5:** the JSON of any fight still in his Encounter Log's archive. They are kept in `book/ruler/logs/`. Each world keeps its own last 5, since v0.0.488. Received and checked 2026-12-24: playtests 24 to 28 (totals match the write-ups; no squares, those start at v0.0.712). Then, the same day: 29 and four Ash Cult fights (29 and later have squares). Ten fights count (`exact/logs.json`).
- **From now on:** the JSON of each fight, and the forecast written down before he plays. No special fights are needed; if he wants two, an Elite with one Standard, and a fight with three PCs.

## 7. Decisions for Lucas

Pack 1 and pack 2 need none.

| Question | Options | Recommended | Needed by |
|---|---|---|---|
| How many targets does a PC's Area, or an "up to three", count for in a verdict? | One; two, as Chapter 14 does for NPCs; the number his logs show | **Decided 2026-12-24: two,** with 1 and 3 printed beside it, until the logs answer | Pack 3 |
| A creature dies before its turn. Is its place in the order lost, or does its side send the next one? The book can be read both ways | Lost; the next one goes | **Decided 2026-12-24: lost** ("I'd say lost"), 1 to 14 points a fight; pack 5 prints the other reading beside it | Pack 5 |
| Cover: Lucas set Foundry to measure 15% inside the square; the book still says the corners. Does the book follow? | The book follows his setting; Foundry goes back to the corners | **The book follows** (they differ in about 12% of random scenes) | Pack 8 |

**At stop 1, with numbers in hand:** what the Encounter Score promises, the Elite's and Minion's CV, Minions past one a PC (he chose 0.15 on 2026-12-01, from a model that made them too cheap: eight score 12, the count gives about 23), and "damage in a fight" (42 for a Standard, where the score implies about 23).

**Small wordings, one sheet, whenever he likes.** Until then the tools follow Foundry and print the difference:
- a Weakness on damage already lowered to 0
- a thrown 2[W]: 1 less, or 2
- halving 4 Vigor and 3 Resolve: his rule of 2026-12-16 ("odd point to the pool with more") reads as 3 and 1; Foundry gives 2 and 2
- Empowered on a Tier that deals nothing
- Resistance and Weakness on the same hit; two halvings
- Vicious on an Action with no Critical row
- a Weakness against damage that rolled 0 or a Tier that writes 0: nothing is added (both cores read it so)
- a [Save] Action: your own Boons cancel only your own Banes, not Banes on rolls against the target (both cores; at 2 and 2, the target's Tier 1 is 28% or 42%)
- a [Save] Action: the limit of 4 is applied to your side first, then to the whole Save (matters only past 4 Banes)
- the AP cap of a creature with 3 AP
- Chapter 1 says a [Weapon] Tier with no [W] deals the weapon's pool and subtype. Binding Light and Get Under Its Skin write [R] Ho and [R] Ps on their Tier 1. Both readers take what the card prints; the rule may want "unless the card writes another"
- Cheap Distraction, 3 AP: "and the target is Vulnerable 1" doesn't say if it comes before the roll, or on which Tiers
- Rime Strike's Weapon mode uses [W] and Arms but has no Weapon trait, so by the letter Vicious and Puncture don't work with it; and [Split] has no entry in the rules

**One sentence to fix with his yes:** Chapter 2 says a repeated At-will takes "1 Bane"; the Glossary and Foundry add 1 a use (the third use has 2).

**A second one, from pack 4:** nothing says whether a repeated Shake Off puts its Bane on the target's Save. The Ruler puts it there. A Lingering 1d10 with up to two Shake Offs a turn costs 2.87 that way and 2.68 the other.

## 8. Defaults chosen (any can be reverted)

- A level 1 PC at Momentum 0; Stage and level stay inputs.
- Unfinished classes are priced and marked as unfinished.
- Text the reader can't use is noted in a file on the Ruler's side, tied to the card's wording, so an edited card asks for a new look. Cards get no extra fields.
- The full tables are made on demand. Only the hand-worked values are committed, so no report goes stale.

## 9. Risks, and what isn't built

- **Both cores could misread the same sentence.** That is why the hand-worked values quote the book.
- **Packs 6 and 8 touch live code,** and Foundry can't be run here. Each ships alone, with no fix mixed in.
- **Play style can matter more than the card.** Prices from fights are ranges.
- **Speed is unknown.** Pack 9 is sized only after pack 7 measures it.
- **Not built:** anything that writes or tunes cards; a number that ranks classes; prices outside a fight; level 2 and up until its cards exist; numbers fitted to playtests.
- **What the tools never say:** whether a card is fun, clear or fits its class. They give a margin; Lucas judges.
