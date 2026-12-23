# Audit: the Foundry code a new ruler or SIM would import as its rules (raw research, 2026-12-23)

Asked for the rebuild of the ruler and the SIM. One of four audits of the four research notes of 2026-12-23. This one covers `foundry/twod12/module/calc.mjs`, `roundrules.mjs`, `gridrules.mjs` and the code that applies damage, Cover, Minion ticks, Momentum, Escalation and the end of a turn.

**The marks.** [ran] = a number from my own script, written from the book's text (section 8 lists the scripts). [read] = read in the file named. [not run] = seen, not tried. Foundry itself can't be run here: every [ran] is a pure function called under Node.

**Authority.** `book/rules-src/*.md`. Where its words can be read two ways I give both and leave the choice to Lucas (section 6).

## 1. Verdicts on the notes' claims

"math" = `2026-12-23-2d12-math.md`; "sim" = `2026-12-23-simulation-method.md`; "past" = `2026-12-23-ruler-past-work.md`. N = the natural 2d12 total a roll needs for Tier 2.

| # | Claim | Verdict | Evidence |
|---|---|---|---|
| 1 | `weaponAvg` and `weaponDieAvg` leave out the explosion (math 8.2 item 8; sim, section on calc) | CONFIRMED | [ran] `rr.mjs`: Longsword Tier 2 returns 8.5 (true 9), Tier 3 12.5 (true 13), 2[W] 17 and 25 (true 18 and 26). The same with the die written "d4!": `dieSides` (calc.mjs:155) strips the "!". |
| 2 | "If the system's weapon data stores a bare d4, the averages are 0.5 a die low" (sim) | CONFIRMED, and settled | [read] weapons store `die: "d4"` (fists.mjs:84, basic.mjs:64); explode.mjs:15-19 always rolls it as "d4!". So the die explodes in play and the average is low either way. |
| 3 | "`versionStats` (item-sheet.mjs:467) and `book/ruler/spec.mjs:506` use it" (math item 8) | Half REFUTED | [read] the Action sheet does (item-sheet.mjs:467, actionsheet.mjs:186 "Exp"). spec.mjs:503 has its own `avg` that adds the 0.5. [ran] `uses.mjs`: no file under `book/ruler` names `weaponAvg` or `weaponDieAvg`. |
| 4 | `versionStats` has no Critical row and no Boons or Banes; 0.27 low on a Basic Attack at N = 11 (math item 9) | CONFIRMED | [read] calc.mjs:191 calls `tierProbs(mod, dc)` only. [ran] Critical 4.4753% × 6 = 0.2685. With item 1: a Longsword attack (1[W] + [Mod] on Tiers 2 and 3, +2 against 13) shows 8.65; the true value with its 1d10! row is 9.28. |
| 5 | The three-dice chain stops at two explosions; worst error 0.10 points, the Favored Critical at N = 25, 2.29% against 2.39%; under 0.01 points for N ≤ 15 (math item 10) | CONFIRMED | [ran] `fav.py`, `fav2.py` (my chain 6 deep): 2.2859% against 2.3853%. N ≤ 15: no difference at 4 decimals. Worst Tier value: 0.044 points at N = 34. Doomed: 3.8e-7. Two dice: 6e-14. |
| 6 | "At depth 2 a die that would explode a third time is counted as 12 ... a total at most a few points low" (sim) | REFUTED in detail | [read] calc.mjs:20-21: the third 12 counts 11 and stops, so the die reads 33. The true die is 34 to 44 or more, 7 more on average. Its weight (3 dice × 1 in 1,728) is right. |
| 7 | `damageOdds` "appeared to build 'this total or more' from non-exploding faces. Not run" (math item 15) | CONFIRMED, and worse than the lead | [ran] `dodds.mjs`, section 3 item 4. An exploded die is read as two plain dice and the flat part drops by 1 for each explosion. |
| 8 | `encounterScore`: past one Minion a PC a Minion counts half its CV; the book says 0.15; they agree at CV 30 only (math item 11; sim item 4) | CONFIRMED; the rule is UNSETTLED | [ran] `enc.mjs`: 12 Minions of CV 40 against 4 PCs: code 35.0, flat 0.15 gives 27.1. Of CV 20: 8.75 against 13.56. Lucas decides (section 6). |
| 9 | A bare CV of exactly 30 is taken as a Minion (sim item 5) | CONFIRMED | [ran] eight bare 30s: 11.53; the same as `{cv: 30, minion: false}`: 20.25. The reverse too: a Minion written as a bare 40 is not discounted (36.0 against 20.5). |
| 10 | `encounterScore` reproduces every score in Chapter 14 (math 8.3; past, table) | CONFIRMED | [ran] the 12 line-ups, the Orcs and Wisps example (64), 8 Minions (12), 12 Minions (20), 4 Standards against 5 PCs (40): all equal. |
| 11 | `atWillBanes` grows by one a use; the book can be read as a flat 1 (math item 12) | CONFIRMED as code; UNSETTLED as a rule | [read] roundrules.mjs:30. It is live: actions.mjs:953 calls `atWillRepeat(n, false)`, which returns `banes: n`. See section 3 item 3. |
| 12 | Cover exists twice; whether `cover.mjs` and `gridrules.coverLevel` agree is "a differential test to write" (sim) | Settled by the test | [ran] `covtest.mjs`: at the same inset they agree in 20,000 of 20,000 scenes. At their defaults (0.15 in play, 0.04 in gridrules) they differ in 1,281 (6.4%). Section 3 items 1 and 2. |
| 13 | Stale comments (math item 13; sim items 3, 4) | CONFIRMED, each one | [read] calc.mjs:66, :126-127; roundrules.mjs:11, :52, :60. More of the same: roundrules.mjs:207 ("n / 3 ... 5: 3 + 2" for squads of 2), roll.mjs:70-71 and :79 ("5 or more left make the roll Favored / Doomed"). |
| 14 | Retired rules are still exported; "whether anything live calls them was not checked" (math item 14; past E13; sim) | CONFIRMED, and settled | [ran] `uses.mjs` and the import lines: no system module calls any of them. Section 4.4 names each caller. |
| 15 | `tierProbs` and `critProb` match the exact table for normal and Doomed rolls; the cap of 4 holds; `tierOf` and `keepThree` follow the book (math 8.3; sim) | CONFIRMED | [ran] `dice.py`: 288 normal cells (N 0 to 32, Boons and Banes to 8 and 6): worst 6e-14. The book's two dice examples (01-roll.md:89, :92) return what the book says. |
| 16 | `ticksRemoved`, `coverMods`, `proneMods`, `rangeBanes` follow the book (math 8.3) | CONFIRMED as functions | [ran] `misc.mjs`. But the system calls none of the last three (section 4.3), so they say nothing about play. |
| 17 | `surgeAfterRound` follows reading A: 1 Surge a round (math 10 item 1) | CONFIRMED | [read] escalation.mjs:155: +1 Surge; :160 the round's own rise of Escalation gives no Surge; :190 a Critical, hook or valve raise gives 1. |
| 18 | `explodingDie` takes its roller as an argument (sim) | CONFIRMED | [ran] every sequence of faces to 7 deep: mean 3.000 for a d4, 4.000 for a d6, 6.000 for a d10; a 6 then a 4 on a d6 returns 9 (01-roll.md:31). |
| 19 | Three copies of the d12 (sim) | CONFIRMED, and there are more | [read] in the system alone: calc.mjs:14 (odds), roll.mjs:22-32 (the live roll, 15 deep), actions.mjs:2812 (a third die rolled later), chatcards.mjs:35 `dieValue`. |
| 20 | The playtests' "the builder's Normal held" for the Ogre, two Wisps and three Goblins; the book says 65, Deadly (past E7) | Today's builder: REFUTED. Then: UNSETTLED | [ran] `encounterScore` with CV 200, 55, 55 and three Minions against 4 PCs returns 65, Deadly. What the builder showed at playtests 27 to 29 needs the version played. |
| 21 | "One rules engine, imported from Foundry's pure modules" is settled (past, point 9; ruler.md) | The principle stands; the fact is REFUTED in part | [ran] No system module imports `gridrules.mjs` at all (0 of its 7 exports). 31 of `roundrules.mjs`'s 67 exports are imported by no system module; 11 of those are current rules that play does its own way. Section 3 item 1. |
| 22 | V1 gate: `calc.mjs tierProbs` as the oracle, 1,000,000 rolls a cell, no cell beyond \|z\| 4 (sim, protocol) | REFUTED for Favored cells at high N | [ran] `fav2.py`: at 1,000,000 rolls the Favored Critical of a correct roller sits 3.3 standard errors from calc at N = 22 and 6.5 at N = 25. Fine at N ≤ 20 (1.7 or less). |

## 2. Function by function

"Sys" = a system module calls it; "Ruler" = only `book/ruler` does; "None" = nobody outside its own file. Callers from `uses.mjs`, false matches removed by hand.

### 2.1 calc.mjs

| Function | Against the book | Verdict | Called by |
|---|---|---|---|
| `avgFormula` | [ran] "6+1d4!" 9, "2d6!" 8, "1d10!" 6. A die gains 0.5 exactly (E = n/2 + 1). "2dE" returns null, and `tierAvg` then counts it 0. | Right for "!" dice. A dE die counts 0 on the Action sheet. | calc only |
| `bbCount`, `BB_LIMIT`, `bbKey` | 01-roll.md:55-69: 2 a name and a side, then cancel. [ran] 3 Banes (Field) and 1 Boon (Field) give 1 Bane. | Right. A name not in the four (a typo) has no limit and nothing says so. | Sys |
| `bbResolve`, `BB_MAX` | 01-roll.md:53, :81: at most 4; never Favored or Doomed; both states: a normal roll. [ran] 8 and 3 add 4; Lana's example gives Doomed + 1. | Right | Sys, Ruler |
| `saveTurned` | 01-roll.md:155. [ran] 2 Banes give 2 Boons, 6 give 4, Doomed gives Favored, Favored and Boons give nothing, Doomed with Favored and 1 Bane gives 1 Boon. | Right | Sys |
| `keepThree`, `tierOf` | 01-roll.md:35-41, :75-86. [ran] both book examples; total 33 against 13 is a Critical; a triple under the DC is a Tier 3 Critical. | Right | Sys (roll.mjs), Ruler |
| `tierProbs`, `critProb` | Section 1 rows 5 and 15. | Exact for 2 dice; Favored Critical low by up to 0.10 points from N = 17 up | Sys (odds shown), Ruler |
| `weaponAvg`, `weaponDieAvg`, `tierAvg`, `versionStats` | Section 1 rows 1 to 4. | Wrong by 0.5 a weapon die; no Critical row | Sys: the Action sheet only |
| `damageOdds` | Section 3 item 4. | Wrong for any die that can explode | Sys: Designer mode only |
| `bbFive`, `rollState`, `mergeState` | The rule before 2026-11-27 (5 Boons make a roll Favored). | Retired | Ruler (`sim/core.mjs`, `sim/turn.mjs`, `spec.mjs`) |
| `perDieDelta`, `netStep` | Empowered N and Enfeebled N. The book's Empowered has no value (08-conditions.md:21); Enfeebled is not in it. | Retired | `perDieDelta`: None. `netStep`: re-exported by `core/dice.mjs:7`, used nowhere |
| `topStep` | The same retired values. | Retired | Sys: actions.mjs:1310, a dialog only the tests reach |
| `stepLabel` | "Empowered 2". | Retired | None (aftersteps.mjs has its own function of that name) |

### 2.2 roundrules.mjs

| Function | Against the book | Verdict | Called by |
|---|---|---|---|
| `turnAP`, `regainAP` | 02-turns.md:50-52; 08-conditions.md Quickened, Slowed: the maximum counts both; the regain is the base less Slowed. | Right. The comment at :11 is stale. | Sys (combat.mjs:53-61) |
| `encounterStartAP`, `canPayReaction` | Ch. 2. | Right | None |
| `reactionAPAt`, `payReaction` | The Reaction Point, gone since v0.0.535 (`reactionAp` is 0). | Retired in the book; kept for Tireless Vigil | `payReaction`: Sys. `reactionAPAt`: Ruler |
| `unusedApGuard` | 02-turns.md:56: unspent AP are lost. | Retired | Ruler (`sim/engine.mjs:516`) |
| `atWillBanes`, `atWillRepeat` | 02-turns.md:309. Section 3 item 3. | The Strike half is right; the other half is ambiguous | `atWillRepeat`: Sys. `atWillBanes`: Ruler |
| `ESC_MAX_R`, `ESC_MOMENTUM_R`, `escalationStart`, `escalationRaised`, `givesMomentum` | Pack R's 1-to-3 ladder. | Retired | Ruler (`sim/core.mjs`, `sim/engine.mjs:608`, `:620`); two of them None |
| `scoreBand`, `ENCOUNTER_BANDS`, `encounterScore` | 14-bestiary.md:10-52. Section 1 rows 8 to 10. Rounds a half up, as the book's 38 and 63 do. | Right at CV 30; the Minion rule is ambiguous past it | Sys, Ruler |
| `escalationStartAt`, `escalationDie`, `escalationRaisedTo`, `withEscalationDie` | 02-turns.md:406-419. [ran] dice 4, 4, 6, 8, 10, 12; start 1 to 5; 6 stays 6. | Right | Sys; `withEscalationDie`: Ruler |
| `surgeStart`, `surgeAfterRound`, `surgeOnRaise`, `surgeSpend`, `surgeOutside`, `stretchCap`, `NPC_SURGE_START` | 10-magic.md:84-102. Read, not enumerated. | As read; A or B is Lucas's (math 10 item 1) | Sys |
| `momentumAfter`, `momentumValue` | 02-turns.md:421-431. Section 3 item 6. | Right one event at a time; wrong for a fight in one call | Sys (one event a call), Ruler (one call a fight) |
| `creatureWay`, `evadeCanCross`, `tumbleNormal` | Ch. 3, Creatures in your way. | Not checked here | Sys |
| `MINION_TICKS`, `ticksRemoved`, `minionState`, `tickBuckets` | 14-bestiary.md:87-99. [ran] Tiers 1 to 3 remove 1, 2, 3; a Save 3, 2, 1; no damage, none; no Tier, 1; already ticked, 0; never more than its ticks. | Right | Sys (damage.mjs:27-41, ccdamage.mjs:265) |
| `ticksAfterHeal` | Rule 6. | Right | None: play uses healwin.mjs:140 `minionHealPlan` |
| `minionSquads`, `evenGroups`, `minionGroupOf`, `MINION_SQUAD` | 14-bestiary.md:106: squads of up to 2. | As read; the comment at :207 describes squads of 3 | `minionGroupOf`: Sys. `minionSquads`: None |
| `rollerConditionMods` | Ch. 8. It knows Frightened (the book's word is Daunted), Provoked, Blinded. It has no Pressed, no Prone on your own [Melee] Actions, no Riled or Winded. | Out of date | Ruler (`sim/engine.mjs:327`) |
| `explodingDie`, `EMPOWERED_DIE` | Section 1 row 18; 08-conditions.md:21. | Right | `explodingDie`: Ruler. Play rolls through explode.mjs's own dice modifier |
| `vulnerableBoons` | 08-conditions.md:132. | Right | Ruler |
| `oppositeSides`, `flankPartners`, `flankBoon` | 03-movement.md:386. [ran] next to a one-square enemy the partners are the three squares across, from a side and from a corner; a flanker 2 squares away gets the same three. | Right | Sys (flanking.mjs) |
| `flankBoons` | The count before 2026-11-25 (1 Boon a flanker, to 2). | Retired | Ruler (`sim/core.mjs`, `sim/engine.mjs`, `map.mjs`, `spec.mjs`) |
| `coverMods` | 03-movement.md:425-431; 01-roll.md:156. [ran] 1 and 2 Banes (Field), High Doomed with none, 4 no Line of Effect; turned for a Save. | Right | Ruler (`map.mjs:92`, `:98`). Play does this in actions.mjs:987-992 |
| `ENGAGED_RANGED_DOOMED`, `INTO_MELEE_FIELD_BANES` | 03-movement.md:376-378. | Right | Sys; the second: Ruler |
| `ENGAGED_RANGED_BANES` | The 2 Banes before Stage 0. | Retired | Sys: actions.mjs:1113, a branch that never runs while `ENGAGED_RANGED_DOOMED` is true |
| `proneMods` | 08-conditions.md:105-106. It has the two effects on Actions against a Prone creature; the Prone creature's own Bane is in no function. | Right for what it covers | Ruler |
| `rangeBanes` | 03-movement.md:356. [ran] 0, 1, 1, 2, 2 at 6, 7, 12, 13, 18 for 6 / 12 / 18; out of range past 18. | Right | Ruler. Play uses distance.mjs:17 `rangeBand` |
| `THROWN_LESS` | 15-gear.md:167. Section 3 item 11. | Ambiguous | Sys |

### 2.3 gridrules.mjs

| Function | Against the book | Verdict | Called by |
|---|---|---|---|
| `gridDistance` | 03-movement.md:11-14. [ran] 4 across and 4 down is 6; 2 and 2 is 3. No elevation, no creature larger than a square. | Right on a flat map for one-square creatures | Ruler. Play: distance.mjs:7 `squaresBetween`, which has both |
| `stepCost` | 03-movement.md:11, :290. [ran] 1, 1, 2; Difficult Terrain 2 and 3. | Right. Forced Movement's flat diagonals are the caller's job. | Ruler. Play: moverules.mjs |
| `segmentHitsSquare`, `coverLevel` | 03-movement.md:410-427. Section 3 items 1 and 2. | Corners 0.04 inside, walls 0.02 inside: not the book's corners, not play's 0.15 | Ruler |
| `emanationSquares` | 03-movement.md:453-459. [ran] 9, 21, 37 squares for 1, 2, 3 around a square; 25 for 1 around a 3 × 3 creature. | Right | Ruler |
| `burstSquares` | 03-movement.md:469. [ran] 4 and 12 squares for 1 and 2 (32 and 52 for 3 and 4). | Right | Ruler |
| `collisionDamage` | 03-movement.md:231-234. [ran] 4 unused squares against a wall 8; 3 against a creature 3. | Right | Ruler. Play: forcedmove.mjs:699 and forcedgeo.mjs:222 read `TWOD12.collision` themselves |

## 3. New errors found, ranked by the damage they do

1. **`gridrules.mjs` is not the system's rules.** [ran] No module of the system imports it. Its header (line 4) says the system "can call these when those files are next touched". A SIM that imports it tests its own geometry, and a fix made in Foundry's Cover, distance or areas never reaches the SIM.
   - The same holds in `roundrules.mjs` for 11 current rule functions: `coverMods`, `proneMods`, `rangeBanes`, `vulnerableBoons`, `explodingDie`, `ticksAfterHeal`, `encounterStartAP`, `canPayReaction`, `minionSquads`, `withEscalationDie`, `rollerConditionMods`. Each is right or nearly so, and play does not call it.
   - The file's first lines ("one copy for the system and for the automated playtest environment"; "test t246 checks ... that the callers use them") are false for these. Nothing fails when the two copies drift.

2. **Cover is counted from three different places inside the square, and none is the book's.** The book counts "the corners of the target's space" (03-movement.md:423). Play pulls each corner 15% of a square toward its center (cover.mjs:13-14; a world setting, 4 to 20, "set default as 15", Lucas, v0.0.621). `gridrules.coverLevel` uses 4%; heightcover.mjs:11 uses 4% again.
   - [ran] `covtest.mjs`, 20,000 random scenes of 1 to 4 solid squares, one attacker, one target up to 8 squares away: with the same wall test, the play function and the SIM's give a different Cover in 6.4%. gridrules to play: High to no Line of Effect 564 times, Medium to High 457, Low to none 200, others 60.
   - [ran] `covinset.mjs`, 25,276 scenes, against the corners themselves (a line that only touches a wall's corner is clear, 03-movement.md:416): corners 4% in change the level in 9.1% of scenes, 15% in change it in 12.4%, and `gridrules.coverLevel` (which also shrinks walls by 2%) in 1.9%.
   - Why a hair matters: a line from a square's center to a grid corner passes exactly through other grid corners (center to the corner 7.5 across and 2.5 down crosses the corner at 1.5 and 0.5). The book calls that touch clear. Any inset turns the touch into a cut or a miss. On a grid this is a common case, so the inset is a rule choice.
   - Limits of the test: solid squares, not Foundry's thin walls; random scenes, not real maps. It shows the size of the effect, not its rate at the table.

3. **A repeated At-will Action that is not a Strike takes 1, then 2, then 3 Banes in play.** [read] actions.mjs:951-956, roundrules.mjs:30-33. The book: "each use after the first in a turn adds 1 Bane to the roll" (02-turns.md:309); the Glossary: "1 Bane for each use after the first in a turn" (09-glossary.md:23). Both can mean a flat 1 Bane on each repeat or 1 more each time. The older rule was the growing one (`book/research/action-economy.md:77`: "Second (1 Bane) | Third (2 Banes)"). The book has no example that settles it. This reaches a player today.

4. **`damageOdds` is wrong for every die that explodes** (calc.mjs:199-216). It reads the dice from `diceOfRoll` (explode.mjs:32), where an exploded die is two results (the full face, then the reroll) while the total counts the face one less. So each explosion adds a plain die and takes 1 from the flat part.
   - [ran] `dodds.mjs`. 6 + 1d4! that rolled 3: average shown 8.5 (true 9); the two chances are right. The same die rolled 4 then 2 (total 11): average shown 10, "this total or more" 37.5% (true 18.75%), "exactly" 18.75% (true 6.25%).
   - 9 + 1d6! that rolled 6, 6, 1 (total 20): average shown 17.5 (true 13), "or more" 25.9% (true 2.8%). 2d8 + 3 with no "!": right.
   - Shown only in Designer mode (dmgcard.mjs:46, ccdamage.mjs:83). A new ruler must not take it as its damage distribution.

5. **A Weakness adds its damage to a part that was lowered to 0, and the card does not list it.** [ran] `bonus.lowerDamage` takes 3 Fire to 0 and keeps the part; `chatcards.dmgModsFor` (:802) then lists nothing, while `chatcards.afterResist` (:827) adds Weakness Fire 2: 2 damage applied. The same with 3 Fire, Resistance Fire 5 and Weakness Fire 2: 2 applied. The book: a Weakness applies "to each subtype that an Action or effect deals you" (01-roll.md:202). Path in play: actions.mjs:2535. Not traced through Foundry; the two pure functions disagree with each other, which is the defect.

6. **`momentumAfter` gives a wrong result when a whole fight is one call.** It adds and subtracts, then clamps once. The book clamps at each event ("never under 0", and the example at 02-turns.md:431 takes the Down first).
   - [ran] Momentum 0, one PC Down, fight won: one call returns 0; event by event 1. Momentum 1, two Downs, won: 0 against 1.
   - Foundry sends one event a call (escalation.mjs:95-97), so play is right. The frozen SIM sends a fight in one call (`sim/engine.mjs:621`, `sim/stage0.mjs:77`): its day of fights starts the next fight one Escalation low after such a fight. Tools only.

7. **The exact dice table is not exact where the validation plan leans on it hardest.** Row 22 of section 1. Raising `chain(2)` to `chain(6)` at calc.mjs:143 costs 456,533 loop steps once a cell in place of 35,937 and removes the limit. Until then a gate that compares a roller with `critProb` must stop at N = 20 for Favored rolls, or use its own enumeration.

8. **`encounterScore` guesses the rank from the number.** Row 9 of section 1. Foundry's own callers pass the rank (combat.mjs:648, encounterbuilder.mjs:26, npcbuildertab.mjs:33). A caller that passes bare CVs (the ruler's CLI, `core/bestiary.mjs:170`) gets a non-Minion of CV 30 halved and a Minion of another CV at full price.

9. **The Action sheet's "Exp" and averages are low** for any Action with [W] or [D]: rows 1 to 4 of section 1. About 7% on a plain weapon attack. It is the number read while writing a card.

10. **Halving's odd point with unequal pools.** [ran] 4 Slash to Vigor and 3 to Resolve, halved: the code gives 2 and 2 (share.mjs:21-30: the odd point goes to an odd bucket). The book: "the odd point stays in the pool that had more of it" (01-roll.md:242), which read to the letter gives 3 and 1. The book's one example (3 and 3) fits both. One point between the pools; the total is the same. Live.

11. **A Thrown weapon's "1 less damage".** [read] actions.mjs:134 and :2637 take 1 from each [W], so a thrown 2[W] deals 2 less. The book: "deals 1 less damage on Tiers 2 and 3" (15-gear.md:167). One for the Action or one for each [W] is not said. Live.

12. **`rollerConditionMods` speaks an older book** (section 2.2). A new engine that imports it prices Daunted under the wrong name and has no Pressed. Ruler only.

13. **`core/dice.mjs:7` takes `rollDist` from calc.mjs, which exports no such name.** [ran] it is `undefined`, and nothing uses it. A sign that nothing checks the ruler's imports against the file.

14. **A creature in the way: two slivers.** cover.mjs:15 shrinks the creature's square by 3%, `gridrules.segmentHitsSquare` by 2%. [ran] `way.mjs`, every center-to-center line up to 20 squares, 27,875 square tests, against "the line passes through the inside": play's test misses 140 (the first at 9 squares), the SIM's misses 60. Small; one number should serve both.

15. **[not run] An [Arms] Action with no `structure` gets the Arms Modifier on Tiers 2 and 3 without [Mod] on its card** (rollsource.mjs:28 `attrMode: "t2"`, :14 switches it off for a structured card and for NPCs; calc.mjs:182). The book: a Modifier is added "only when the card writes [Mod]" (01-roll.md:168). Whether any card today has no `structure` was not checked.

16. **Stale comments that a builder would trust**: section 1 row 13.

## 4. The map

### 4.1 Pure, loads under Node, checked here

`calc.mjs`: `bbCount`, `bbResolve`, `saveTurned`, `keepThree`, `tierOf`, `tierProbs`, `critProb` (with the limit of item 7), `avgFormula`. `roundrules.mjs`: the AP functions, `atWillRepeat`, `encounterScore`, the Escalation functions, `ticksRemoved`, `minionState`, `oppositeSides`, `flankBoon`, `coverMods`, `proneMods`, `rangeBanes`, `explodingDie`. `gridrules.mjs`: all seven.

Also pure and loading, checked on the book's examples only: chatcards.mjs:785-851 (`subTotals`, `dmgModsFor`, `afterResist`, `guardSplit`); share.mjs (`halveBuckets`, `splitComps`); guard.mjs (`absorbGuard`, `absorbGuardIgnoring`, `gainGuard`); bonus.mjs `lowerDamage`.

[ran] Peter's Resistance (01-roll.md:205), 7 Slash and 3 Fire halved and split, 3 and 3 halved, 1 halved, Zack's and Dave's Guard (04-health.md:120, :129): all as the book says. The order Resistance, halving, reductions, Guard, ticks is the book's (04-health.md:114; ccdamage.mjs:245, damage.mjs:85-90, :115).

### 4.2 Pure, in a file that does not load without Foundry

[ran] `loads.mjs`: 202 of the 251 modules load under plain Node; 49 do not. Among the 49: `data.mjs` (`healthLine`, `deriveDefenses`, `defensePointsOf`: Health, the third floor, Defense points; the Rally heal at :132), `combat.mjs` (`endLogOf`, the AP regain), `encounterbuilder.mjs` (`buildEncounterSummary`), `enclog.mjs`, `effects.mjs`, `damage.mjs`, `actions.mjs`, `forcedmove.mjs`, `move.mjs`.

### 4.3 Rules that exist twice or more

| Rule | In play | The other copy |
|---|---|---|
| The d12's explosion | roll.mjs:22-32; actions.mjs:2812; chatcards.mjs:35 | calc.mjs:14 (odds); `sim/core.mjs` `rollDice` |
| A damage die's explosion | explode.mjs:38-41 (Foundry's dice) | roundrules.mjs:268 `explodingDie` |
| The average of damage | rolldlg.mjs:281-298 (`exprAvg`, right); preview.mjs:57 (`EMPOWERED_AVG`) | calc.mjs `avgFormula` (right), `weaponAvg` (wrong); spec.mjs:503; the SIM's `avgDamage` |
| Tier edges | calc.mjs:118 `tierOf` | chatcards.mjs:63 `baseTier`, :57 `ranges`; rolldlg.mjs:232 |
| Cover's level | cover.mjs:85 and :145 | gridrules.mjs:31; heightcover.mjs:37 |
| Cover's effect on a roll | actions.mjs:987-992, :1043-1070 | roundrules.mjs:307 `coverMods` |
| A creature in the way | cover.mjs:106 (3%) | gridrules.mjs:16 (2%) |
| Distance | distance.mjs:7 (height, large creatures) | gridrules.mjs:10; linearea.mjs:12 `lineCost` under both |
| Range bands | distance.mjs:17 `rangeBand` | roundrules.mjs:318 `rangeBanes` |
| Prone, Vulnerable on a roll | the effects' `rules[]` data (effects.mjs, fxrules.mjs) | roundrules.mjs `proneMods`, `vulnerableBoons` |
| Collision damage | forcedmove.mjs:699, forcedgeo.mjs:222 | gridrules.mjs:51 |
| A Minion's heal | healwin.mjs:140 | roundrules.mjs:181 |
| Paying a Reaction, the AP check | sheetmodel.mjs:198-204 (re-export and `versionCant`) | roundrules.mjs:22-24 |
| At most 3 Strikes a turn | usage.mjs:123 (a 3 written in place) | roundrules.mjs:28 `STRIKES_PER_TURN` |
| Shooting into a melee | actions.mjs:1022-1030 | roundrules.mjs:314 `INTO_MELEE_FIELD_BANES` |

### 4.4 Retired rules still exported, and who calls them

| Export | File | Callers |
|---|---|---|
| `bbFive`, `rollState`, `mergeState` | calc.mjs:67, :98, :103 | `sim/core.mjs`, `sim/turn.mjs`, `spec.mjs` |
| `perDieDelta`, `netStep`, `stepLabel` | calc.mjs:222, :229, :239 | none; `core/dice.mjs:7` re-exports `netStep` |
| `topStep` | calc.mjs:236 | actions.mjs:1310-1311 (the old dialog, tests only) |
| `unusedApGuard` | roundrules.mjs:26 (with guard.mjs `apGuardOf`, `guardPerAP`, `apGuardAfterReaction`) | `sim/engine.mjs:516` |
| `atWillBanes` | roundrules.mjs:30 | `sim/turn.mjs:89-90`; inside `atWillRepeat` (live) |
| `ESC_MAX_R`, `escalationStart`, `givesMomentum` | roundrules.mjs:43-49 | `sim/core.mjs`, `sim/engine.mjs:608`, `:620` |
| `ESC_MOMENTUM_R`, `escalationRaised` | roundrules.mjs:43, :47 | none |
| `reactionAPAt` | roundrules.mjs:20 | `sim/engine.mjs` |
| `flankBoons` | roundrules.mjs:301 | `sim/core.mjs`, `sim/engine.mjs`, `map.mjs`, `spec.mjs` |
| `ENGAGED_RANGED_BANES` | roundrules.mjs:314 | actions.mjs:1113 (dead branch), `map.mjs` |
| `BASIC_OPPORTUNITY_ATTACK` | roundrules.mjs:250 | `sim/core.mjs` |
| `rollerConditionMods` | roundrules.mjs:258 | `sim/engine.mjs:327` |

No system module calls a retired rule in play. A new engine can import any of them by name and nothing fails.

### 4.5 Tangled in Foundry: to be extracted before a SIM can import them

- **What changes a roll** (actions.mjs, about lines 930 to 1120, inside `useAction`): Cover, range, Engaged, the At-will repeat, climbing, Senses, each read from tokens and the canvas, with flanking in flanking.mjs. This is the list a SIM needs most, and no function returns it for "this creature, this Action, this target".
- **Applying damage** (ccdamage.mjs:220-340 `applyRow`, damage.mjs:47-158 `applyToActor`): Resistance, the owner's choices, Reactions that halve or share, the waiting reduction, Guard, ticks, Bloodied, Down. The arithmetic is pure (4.1); the order lives in two async functions with dialogs and sockets.
- **AP and the turn** (combat.mjs:387-500): the regain at the end of the turn, Quickened at its start, Dazed. It carries three safety nets for a regain that came late (v0.0.541, v0.0.582, v0.0.584).
- **Conditions** as `rules[]` data read by effects.mjs (1,318 lines) and fxrules.mjs (1,880): durations, Stacking, Fading.
- **A character's numbers** (data.mjs): Health, thresholds, Defenses, the Rally heal.
- **Forced Movement** (forcedmove.mjs; its geometry, forcedgeo.mjs, loads and looks pure) and **movement costs** (move.mjs; moverules.mjs loads).
- **Going Down** (down.mjs), **Rally** (rally.mjs, healwin.mjs), **Frequencies and the 3 Strikes** (usage.mjs, on actor flags), **Reactions' moments** (moment.mjs, 1,689 lines).

## 5. What reaches a player today

**In play, on the dice or the damage:**
- Item 3: the Banes of a repeated At-will Action that is not a Strike (if the flat reading is the rule).
- Item 2: Cover from points 15% inside the square. It is a setting Lucas chose; against the book's corners it gives more Cover more often than less.
- Item 5: a Weakness on a part lowered to 0.
- Item 10: the odd point of a halving, one point between Vigor and Resolve.
- Item 11: a thrown 2[W], one point.

**Shown only:**
- Item 7: the odds in the roll preview and Designer mode. Under 0.1 points, shown in whole percent, from N = 17 up: no one can see it.
- Item 4: the damage card's "Avg" and chances, Designer mode.
- Item 9: the Action sheet's "Exp".

**Tools only (the ruler and the SIM):** items 1, 6, 8, 12 and 13, item 14 on the SIM's side, the retired exports, and the right-hand column of 4.3 wherever play has its own copy.

The live roll itself (roll.mjs: the dice, the two kept, Doubles, the Critical, the cap of 4) uses `keepThree`, `tierOf` and `bbResolve`, which are right.

## 6. For Lucas to decide before a build

1. **At-will, not a Strike, used again:** 1 Bane on each repeat, or 1 more each time (1, then 2).
2. **Minions past one a PC:** each counts 0.15, or half its own CV. And which Minions count whole when their CVs differ (the code: the highest).
3. **Cover's corners:** the corners themselves, with a touch clear (the book), or points a set distance inside. One number for the table and the SIM, and whether it is a rule or a map tolerance.
4. **Halving two unequal pools of one subtype:** where the odd point goes (4 and 3: 2 and 2, or 3 and 1).
5. **Thrown:** 1 less for the Action, or for each [W].
6. **A Weakness when the subtype's damage was lowered to 0** before it reached the creature: added or not.
7. **The engine rule:** a rule function counts as shared only when the system calls it. A test can fail when an export of `roundrules.mjs` or `gridrules.mjs` is imported by no system module; today 31 and 7 would fail (constants and retired rules among them).
8. **The retired exports:** delete them, or move them into the frozen SIM's own file.
9. Surge's reading A or B (the math note, section 10 item 1); the code is A.

## 7. Not audited

Named so no one takes silence for a pass: flanking.mjs's threat rules; senses.mjs; zones, auras and hazards (zone.mjs, aura.mjs; there is no hazard.mjs); how durations count down at the end of an initiative slot (effects.mjs); the order at the end of a turn (Lingering, EoT effects, then the regain); down.mjs's tables; forcedgeo.mjs; moverules.mjs; usage.mjs's Frequencies; moment.mjs's Reactions; defense.mjs `computeDC`; data.mjs's Health and Defenses; the Surge functions beyond a reading; `creatureWay`. These are most of 4.5.

## 8. Scripts

All in `/tmp/claude-0/s/049516769172/scratchpad/foundry-math/` (scratch, not kept). Each runs in under 10 seconds.

- `dice.py`, `cells.mjs`: my enumeration of the roll from 01-roll.md (chains 10 deep for two dice, 5 to 6 for three) against `tierProbs` and `critProb`.
- `fav.py`, `fav2.py`: Favored and Doomed, N = 2 to 34, and the z of the difference at 1,000,000 rolls.
- `rr.mjs`: exploding means, `weaponAvg`, `avgFormula`, `versionStats`.
- `dodds.mjs`: `damageOdds` against exact convolutions of exploding dice.
- `enc.mjs`: Chapter 14's scores, the two Minion readings, bare numbers, the bands' edges.
- `covtest.mjs`: `cover.mjs coverBetween` (a stub canvas, the wall test passed in) against `gridrules.coverLevel`. `covinset.mjs`: both insets against exact corners. `way.mjs`: a creature in the way, against an integer test.
- `misc.mjs`: flanking, `explodingDie`, Momentum, Escalation, AP, ticks, `coverMods`, `rangeBanes`, the grid, Boons and Banes, `saveTurned`, `tierOf`, `keepThree`.
- `dmg.mjs`: Resistance, Weakness, halving, the split, Guard.
- `uses.mjs`: who names each export of the three files (comments stripped). `loads.mjs`: which modules load under plain Node.
