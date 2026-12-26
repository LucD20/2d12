# Audit of the live ruler (raw, 2026-12-23)

**Asked for:** one of four audits for the rebuild of the Ruler and the SIM. Area: the live ruler (`book/ruler/core/*.mjs`, `cli.mjs`, `test.mjs`, `weapon-worth.mjs`, `technique-worth.mjs`). The job was to refute the four research notes of 2026-12-23 where they speak of that code, then to read every card through the parser. Nothing in the repository was changed but this file.

**How.** The rule is `book/rules-src/*.md`. I wrote my own roll enumerator from Chapter 1 (`roll.py`: two or three exploding d12, Doubles, Critical, Boons capped at 4) and my own card reader (`mine.py`: damage is the text before the first ";" of a Tier cell). Neither imports `calc.mjs` or the ruler. Every number below marked [mine] comes from them; [ruler] is the live code run today on the working tree (commit `1d45d6c4`).

**Tags.** CONFIRMED: I reproduced it. REFUTED: wrong, with what is right. UNSETTLED: what would settle it.

**Scripts:** `/tmp/claude-0/s/049516769172/scratchpad/audit-ruler/` (`roll.py`, `hand.py`, `mine.py`, `corr.py`, `guard.py`, `sw.py`, `tw.py`, `sweep.mjs`, `dump.mjs`, `t1.mjs` to `t4.mjs`, `ftiers.mjs`, `cli-copy.mjs`). Outputs kept there: `live.txt` (every loader card, Tier text beside what the parser took), `skipped.txt` (the files the loader skips).

---

## 0. In short

1. The Save flip is real, and so is the test that hides it. At the defaults it moves a number by 1% or 2%, so the published snapshot is barely touched. Off the defaults it is wrong in direction: `cli.mjs card "Word of Radiance" --mod 1` prints 14.70 and `--mod 4` prints 12.41 [ruler].
2. The parser's fault is one line of design: it adds every dice-like token of a Tier cell, riders included, and reads a flat number only when the word "damage" follows it. Five cards are wrong for it. Two of them are in files the loader skips, and one note said no card had those two shapes.
3. Larger than either: cards the parser reads correctly but prices in the wrong state. Heartfire loses its heat dice (8.06 printed, 10.95 with the one stack a Sorcerer starts with). Darting Blade is priced with a bow. "Up to two creatures" counts one. A class's second Modifier is +1 and the ruler uses +2 for every card.
4. The default "Save +2" has no source. Chapter 14 gives a level 1 creature Attributes that add up to +3 or +4 over four. At Save +1 a Save card deals 4% to 12% more than the ruler prints.
5. `weapon-worth.md` and `technique-worth.md` stand. I reproduced every percentage of the card-by-card decisions. Three lines move by a point or less.
6. `current-report.md` must be regenerated after a fix: it is older than five card changes, and 11 of its rows sit on a faulty path.
7. 69 of the 131 Action cards the loader gives are left out of the report with no mark, because their damage came out 0. At least 14 of them deal or prevent damage.

---

## 1. Verdicts on the notes' claims

"math" is `2026-12-23-2d12-math.md`; "past" is `2026-12-23-ruler-past-work.md`; "sim" is `2026-12-23-simulation-method.md`.

| # | Claim (note) | Verdict | Evidence |
|---|---|---|---|
| 1 | A Save Action's Tiers are flipped (`core/dice.mjs:145-150`) (math 8.1.1) | CONFIRMED | `01-roll.md:153`: "The tiers are the target's result: Tier 1 is the worst for them". Code: `p1 = o.p3; p3 = o.p1`. 3d6 / 2d6 / 1d6, user +2, Save 0: 6.206 [ruler], 7.794 [mine]. Save −1: 5.878 against 8.122. Save +4: 7.705 against 6.295. |
| 2 | The direction is reversed: a higher DC lowers the damage (math 8.1.1) | CONFIRMED, one detail wrong | [ruler] Save 0, user +0 to +4: 6.964, 6.599, 6.206, 5.878, 5.566. The note's "+1: 6.964; +4: 5.878" needs `targetSaveMod` 1, which it doesn't say; with the default 2 they are 7.348 and 6.206. The direction holds either way. |
| 3 | At the default the two readings differ by 1% (6.964 against 7.036) (math 8.1.1) | CONFIRMED | [mine] 7.036; [ruler] 6.964. The gap is (p1 − p3) × (Tier 1 damage − Tier 3 damage) = 0.0104 × the gap between the two lines. |
| 4 | `test.mjs` asserts the flipped value as "worked out by hand" (math 8.1.1) | CONFIRMED | `test.mjs:117`: `near(evOf("Word of Radiance"), 6.964, ...)`. The test passes today. |
| 5 | The user's Boons, Favored and Doomed reach the Save the wrong way (`dice.mjs:145`) (math 8.1.2) | CONFIRMED, with a nuance | [ruler] `boons: 2` 6.206, `state: "doomed"` 5.247, `state: "favored"` 8.596. `01-roll.md:157-158` has two cases under one word. The user's own Boons do nothing. A Boon on rolls against the target (Vulnerable) is a Bane on its Save. The code does the second for both. One `boons` input cannot carry both. |
| 6 | A Doomed user should make the Save Favored (math 8.1.2) | CONFIRMED | `01-roll.md:157`. [mine] 5.404. The code's 5.247 is two errors that nearly cancel (a Doomed Save, then the flip). A Favored user should change nothing (7.036); the code gives 8.596. |
| 7 | A Lingering's dice are added to the hit (`extractTierDamage`) (math 8.1.3) | CONFIRMED | [ruler] `"[V] 1 + 1d10! Pi; [[Lingering]] 1d10 Pi (Bo/In)."` gives `"1 + 1d10! + 1d10"`, 12.5; the hit is 7. Live: Barbed Javelin Tier 3, Pitch Pot Tier 3, Anoint in Ash Tier 1. My sweep found no fourth among the loader's cards. |
| 8 | "deal 1d6 less damage" reads as + 1d6, and "[V] 2 Bl." as 0 (math 8.1.3) | CONFIRMED | [ruler] 3.5 and "". |
| 9 | "No live card has the last two today" (math 8.1.3) | REFUTED | Frays of Sleep (`stage0/witch.json:279`, `:283`): "deal 1d6 less damage" on Tiers 1 and 2. Elemental Blast (Earth) (`stage0/kineticist.json:54`): Tier 1 "[V] 2 Bl." Both are in the book (Chapters 20, 21) and in Foundry by `tools/party1-playtest.mjs`. The ruler's loader skips their files, so the report doesn't show them; `evaluateCard` on them gives 7.77 for 5.30 and 5.36 for 5.91. |
| 10 | An Area is damage × 2, flat, with no link to `areaTargetMultiplier` (math 8.1.4) | CONFIRMED | `cards.mjs:80`, `:84`. `areaTargetMultiplier` is called only by `test.mjs:68-69`. |
| 11 | Every card is judged at +2 against 13, and a Save against Save +2 (math 8.1.5) | CONFIRMED, and worse than stated | `cards.mjs:80`; `evaluateCard` never passes `targetSaveMod`. See N3 and N4 below: +2 is wrong for half a class's cards, and Save +2 is above the book's own guide. |
| 12 | The ruler reads the Foundry card set and none of fighter, kineticist, witch (math 8.1.6) | CONFIRMED, incomplete | [ruler] files read: basic-actions 32, bestiary.json 1, stage0 talents-pt 5, gear 10, bestiary 39, paladin 14, archer 11, sorcerer 3, spells 3, folk 8, scoundrel 5. Also skipped: `stage0/talents-party1.json` (Vicious Swing, Opportunity Attack). The one card of `bestiary.json` is Cudgel, the deprecated Bandit Thug's (N9). |
| 13 | `CLASS_WEAPON` names three classes; the rest get an Arming Sword (math 8.1.6) | CONFIRMED | `cards.mjs:61-62`. Two cards get the wrong weapon for it (section 2.2). |
| 14 | `RIDER_MARGINS` and `RANKS` copy Chapter 14's placeholders; `estHealthShare = score ÷ 100` (math 8.1.7) | CONFIRMED | `bestiary.mjs:10-14`, `:45-57`, `:174`. Four Standards: 0.63; eight Standards: score 225, share capped at 1. |
| 15 | `dice.mjs` re-exports a `rollDist` that doesn't exist (math 8.2.14) | CONFIRMED | [ruler] `typeof rollDist` is "undefined"; `calc.mjs` has no such name. |
| 16 | `versionStats` and `weaponAvg` are used by `book/ruler/spec.mjs:506` (math 8.2.8) | REFUTED | `grep 'versionStats\|weaponAvg' book/ruler -r --include=*.mjs`: no hit. `spec.mjs:503-504` has its own average, with + 0.5 for an exploding die. |
| 17 | "the ruler does not use these two functions" (sim 10) | CONFIRMED | The same grep. `core/weapons.mjs` reads Chapter 15's table. |
| 18 | The ruler's Basic Attack values match an independent count (math 8.3) | CONFIRMED | [mine] Longsword 11.185, Arming Sword 8.484, Hunting Bow 6.505, Recurve Bow 6.772, Dirk 7.494. Also Smite 14.083 and 26.083, Quick Shots 10.760 and 13.917, Volley 9.649, Fire Bolt 5.515. |
| 19 | `tierProbs` and `critProb` are right for normal and Doomed rolls (math 8.3) | CONFIRMED for the six cells I ran | +2 against 13: normal .27778 / .45486 / .26736, Critical .04475; Doomed .56713 / .36652 / .06635, .00075; Favored .06944 / .40509 / .52546, .13103; 1 Boon, 2 Boons, 1 Bane. [mine] and [ruler] agree to 5 places. |
| 20 | `buildNpc({rank:"standard", extraHp:49, extraDmg:17})` returns 165 (math 9.2.2) | CONFIRMED | [ruler] raw 166.8, CV 165. |
| 21 | Eight Minions of CV 40 against four PCs: the code 20.5, the book's sentence 17.4 (math 8.2.11) | CONFIRMED for the code's 20.5 | [ruler] 20.50. A bare 30, or `{cv: 30}` with no `minion` key, is read as a Minion: five of them score 6.89 against 8.44 with `minion: false`. |
| 22 | The analyzer prints "0% (Easy)" for a file it cannot parse (past F11, E10) | CONFIRMED | `cli.mjs analyze book/playtests/playtest-20.md`: "Party Health Taken: 0/0 (0% · Easy)", "No log anomalies detected". A file holding the word "hello" prints the same. Cause: `playtest.mjs:143`, a party of 0 Health gives 0%. |
| 23 | `ruler/README.md:8` says the CV is "×1.12 / ×1.045 / ×1.065"; the code adds percentages (past E8) | CONFIRMED | README line 8; `bestiary.mjs:22`, `:115-119`. |
| 24 | The rider list lacks Hindered X, names Provoked "taunted", and defaults the chance to 0.65 (past E9) | CONFIRMED | `bestiary.mjs:45-57`, `:156`. `riderValue("provoked")` returns 0 with no warning. Chapter 14 line 276: "about one time in five". |
| 25 | `weapon-worth.md:7` says 2.88; its price list 2.89 (past E14) | CONFIRMED | 4 × 0.72222 = 2.889. Rounding. |
| 26 | The ruler's README: the self-test "checks 13 card numbers worked out by hand: a parser error can't pass it unseen" (`ruler/README.md:12`; not a note's claim, but the notes lean on the test) | REFUTED | Three live cards carry a parser error and the test passes. None of the 13 has a rider with dice, a flat Tier, or a Save away from N = 11. |

---

## 2. Every card, the parser against the printed text

Read: all 170 cards `loadFoundryCards()` returns (131 with Versions, 39 Features), and the 27 cards of `stage0/fighter.json`, `kineticist.json`, `witch.json` and `talents-party1.json` through `fromStructure`. I compared each Tier cell with the expression taken, by eye in `live.txt` and `skipped.txt`, then by `mine.py`. Outside the rows below, the ruler's number and mine agree to 0.01 on every Version.

### 2.1 The expression is wrong (the parser)

All at +2 against 13, one target; a Save at Save +2 by the book's Tiers.

| Card (file) | Tier | Printed | Parser took | Ruler | Right |
|---|---|---|---|---:|---:|
| Barbed Javelin (stage0/bestiary) | 3 | [V] 1 + 1d10! Pi; Lingering 1d10 Pi (Bo/In) | 1 + 1d10! + 1d10 | 6.79 | 5.32 |
| Pitch Pot (stage0/bestiary) | 3 | [V] 4 + 1d12! Fi; Lingering [V] 1d4 Fi (Bo/In) | 4 + 1d12! + 1d4 | 6.61 | 5.94 |
| Anoint in Ash (stage0/bestiary) | 1 | Weakness (Fire) 3 (EoT); ... a Lingering of 1d4 Fire | 1d4 | 0.67 | no damage |
| Frays of Sleep (stage0/witch, skipped) | 1, 2 | [R] 2d6! Ps; the target's [Strike] Actions deal 1d6 less damage | 2d6! + 1d6, 1d8! + 1d6 | 7.77 | 5.30 |
| Elemental Blast (Earth) (stage0/kineticist, skipped) | 1 | [V] 2 Bl. | nothing | 5.36 | 5.91 |

The cause is in `cards.mjs:19-34`. It never splits a cell at ";", so a rider's dice join the hit. Its flat fallback wants the word "damage", which the book's notation ("[V] 2 Bl") never writes. `book/cards/load.mjs:45-51` already has `splitTier` and `isDamage`, which read the book's notation correctly; the ruler doesn't use them.

Shapes no card has today that the parser would also misread: "As Tier 1, but ..." with damage on Tier 1 (reads 0); "half" or "twice" a damage; a number after the damage and before the ";" ("[V] 2d6 Fi and 2 Guard").

### 2.2 The expression is right, the state is wrong

| Card | What the card says | What the ruler does | Ruler | Right |
|---|---|---|---:|---:|
| Heartfire (sorcerer) | Tier 2 and 3 "+ your heat dice": 1d6! a Fireblood stack; a Sorcerer starts with 1, holds 3 | reads `foundry.tiers`, which leave the heat dice to `diceRule: "heat"`; only `"smite"` is handled (`cards.mjs:73`, `:91`) | 8.06 | 10.95 at 1 stack, 13.84 at 2, 16.73 at 3 |
| Darting Blade (archer) | "You make this Strike with a Light weapon you hold" | the Archer's Hunting Bow | 5.16 | 6.15 with a Dirk or a Kukri |
| Ricochet (talents-pt) | [Projectile, Ranged]; a second creature takes half | Arming Sword; one target | 6.31 | 4.60 with either bow; 6.90 with the half |
| Take the Opening (scoundrel) | "Special: This Action has 1 Boon" | no Boon | 5.24 | 5.62 |
| Quick Shots (archer) | Critical: "You make a [Projectile, Ranged] Basic Attack" | the row reads as 0 | 10.76, 13.92 | 11.05, 14.21 |
| Cleaving Arc, Great Sweep (bestiary) | Target: up to two creatures | one target | 9.91 | 19.82 on two |
| Pass Through (bestiary) | up to two enemies | one target | 5.04 | 10.08 on two |
| Sweep the Legs (bestiary) | up to two creatures | one target | 3.96 | 7.93 on two |
| Strafe (archer) | up to three creatures | one target | 5.16 | 10.31 on two, 15.47 on three |
| Smite (paladin) | "Against a Profane creature they are 1d8!s"; a Judged creature is Profane | d6! always | 14.08 | 15.35 against the Judged creature, Escalation 1 |
| Word of Radiance (paladin) | "Against a Profane creature, the damage dice are d8s" | d6 always | 6.96 | 9.05 against a Profane creature (7.04 otherwise) |
| Raven's Beak with a Mattock | Vicious: on a Critical, a [Strike, Weapon] Action adds 1[D] | the card path never reads a weapon's properties | 14.98 | + 0.18 (see D8) |

The Smite text Foundry reads matches the book at Escalation 1 (I compared the block's printed lines with its `foundry.tiers`), and `smiteAtEsc` is right at Escalation 4 (26.083 [mine]).

### 2.3 Save cards (the flip), at the ruler's own default

| Card | Ruler | Book, Save +2 | Save +1 | Save 0 |
|---|---:|---:|---:|---:|
| Word of Radiance | 6.96 | 7.04 | 7.40 | 7.79 |
| Blood Bloom | 4.97 | 5.03 | 5.34 | 5.68 |
| Crack the Ground | 15.07 | 15.38 | 16.93 | 18.60 |
| Pyre Burst | 14.00 | 14.27 | 15.54 | 16.93 |
| Dying Flare | 3.97 | 4.03 | 4.22 | 4.46 |
| Heat Haze (skipped file) | 7.42 | 7.49 | 7.76 | 8.07 |
| Fault Line (skipped file) | 4.71 | 4.74 | 4.88 | 5.04 |

Each is one target; the report doubles an [Area].

### 2.4 Cards that drop out with no mark

`evaluateAllCards` keeps a card only if a Version's damage is above 0 (`cards.mjs:139`), and `cardTable` skips a Version at 0 (`cli.mjs:42`). 69 of 131 Action cards vanish. Most have no damage. These do, or prevent it:

- An attack made through another card: Charge, Hammer Then Beak (two Basic Attacks), Blood for Blood, Goblin Shriek, Not One Step, Opportunity Attack.
- Damage written in an Effect line: Rebuke ([R] 2 + 1d6! Ho), Backhand ([V] 1d6 Bl), Stoke (1d8! a stack).
- Hazardous Terrain: Burning Ground (2 + 1d6!), Covering Fire (2 + Arms), Cinder Stride, Kindling, Heat Shimmer, and the second half of Pyre Burst and Heat Haze.
- Damage kept off: Shield Wall, Shield of Faith, Bear the Blow, Shield the Faithful, Lay On Hands, Bulwark of Faith, Consecrated Ground, Stone Blood.

The 39 Features are never read. Several change a priced card: One More Arrow (1[W] more once a turn), Steady Draw, Dirty Fighting, Follow-Through, Feed on Misery, Sworn Blade. The Bloodied and Strained lines of a card (Fire Bolt's Lingering, Harrying Shot's Daunted) are not read either. `armor-pricing.md` has the rule the ruler lacks: "[not priced] a blind spot (never a 0)".

---

## 3. What used a faulty path, and what must be recomputed

| Published | Path it used | Faulty? | To do |
|---|---|---|---|
| `book/ruler/current-report.md` | `cli.mjs report` | Yes, three ways | Regenerate after the fixes. (a) It is stale: a fresh run differs on Anoint in Ash (new), Choking Smoke (gone), Pitch Pot (5.94 then, 6.61 now), Pyre Burst (30.14 then, 28 now), Sweep the Legs (7.93 then, 3.96 now). (b) Parser: Barbed Javelin, Pitch Pot, Anoint in Ash. (c) Flip: the five Save rows of 2.3. Add the rows of 2.2. |
| `book/cards/weapon-worth.md` | `weapon-worth.mjs`: attack rolls, `formulaStats` | No, but for Puncture | The two Puncture lines take min(Guard, the Tier's average) where the rule needs the average of min(Guard, damage). Nadziak 0.172 becomes 0.165, Mattock 0.272 becomes 0.258 [mine, `guard.py`]. No total moves by more than 0.02. Every row worth reproduced [mine]. |
| `book/cards/technique-worth.md` | `technique-worth.mjs`: attack rolls with Boons and Banes | No, but for three lines | All eight decisions' percentages reproduced at Arms +1 to +4 [mine, `tw.py`]. Shield Wall uses the retired exploding average (`ce = 6.11`, `7.11`, `14.09`, line 83 and 86): 7.93 becomes 7.87, +22% becomes +21%; it also gives the Round Action a Critical row no NPC Round Action has. Gap Thrust's rider 0.37 becomes 0.36. Raven's Beak leaves Vicious off its own Critical: +37% becomes +38% (D8). |
| `technique-worth.md` line 24 | text | Stale | "Today's card prevents 2.62, not the 2.82 the script prints" names numbers of an older card; the script prints 7.93 today. |
| `book/cards/armor-pricing.md` | `rollOdds` on attacks; `npc`; `CV_STEP_PCT` | No | Its anchors reproduce: 13.11 + 6.93 = 20.04; 17.97 at Armor Defense 14 [mine]. 6.93 leaves out the Basic attack's Critical row (7.20 with it), which every NPC Basic attack card has. |
| `scoundrel-price-check.md`, `-2.md` | their own scripts, not the ruler ("The ruler's CLI is not usable here", line 65) | Not on a ruler path | Cannot be rerun: `c.py`, `c2.py`, `mc2.py` were in a scratch folder of 2026-12-05 and are not in the repository. The plain turn of 17.6 reproduces (7.494 + 2 × 5.068). The class readings of 123 to 167 rest on scripts nobody can open. |
| Chapter 14's numbers | none computed by the live ruler | No | The ruler copies them (`RANKS`, `RIDER_MARGINS`, `CV_STEP_PCT`); it doesn't make them. `picks-redesign.md:446` still says the Mattock is 12.4; it is 11.78 since its Tier 3 die became a d6!. |
| Any decision quoting a faulty row | searched the faulty values in every `.md` outside `research/raw` | None found | `grep` for 6.79, 13.93, 9.94, 30.14, 8.06, 7.94: no decision document quotes them. |

The damage so far is in the snapshot. The risk is the next price pass: a Save card at any Modifier but +2, an NPC card with a Lingering, a Sorcerer or a Kineticist card.

---

## 4. New errors, ranked by damage

**N1. A class resource that changes a card's dice is priced at none.** `diceRule: "heat"` and `"profane"` are data the ruler ignores; only `"smite"` has a branch, and that branch is the one card-specific rule in `cards.mjs`. Heartfire reads 26% under at one stack and 52% under at three. Every future card with stacks, Gates or the like will read at its floor. A rebuild needs each resource card priced at a stated state, and the state printed.

**N2. "Up to N creatures" is one target; an [Area] is two.** Five live cards are halved or worse beside an Area card of the same size. Chapter 14 line 256 calls "one creature, or up to two" the normal NPC Round Action, so this is the common shape. The area rule itself (line 258) is written for NPC Areas; the ruler applies it to PC Areas too (Volley's 3 Burst, Word of Radiance), where nothing is decided (D2).

**N3. Every card at Modifier +2, when a level 1 PC has +2 and +1** (`05-characters.md:99`). One of Arms and Power is +1, by choice or by the class. A class with both kinds of card (Paladin, Archer, Scoundrel, Sorcerer) has part of its kit over-read by a point: Basic Attack with a Longsword 11.19 at +2, 9.63 at +1 [mine], 14% apart. [Signature] cards do roll +2. `scoundrel-price-check.md:76` priced Needling Word at Power +1; the ruler would not.

**N4. Save +2 and Defense 13 for every target.** Chapter 14: a creature's four Attributes add up to +3 or +4 "like a PC's", so the average Save is near +1, and a caster picks the Save. At Save +1 the Save cards of 2.3 are 4% to 12% over the ruler. For NPC cards the target is a PC: Armor Defense 11 and Ward Defense 12 plus 1 to 3 Defense points (`05-characters.md:112`). A Standard's Basic attack is 7.20 against 13, 8.00 against 12, 8.79 against 11 [mine]. The report prints one point of a range 22% wide as if it were the value.

**N5. The Save path, three faults in one block** (`dice.mjs:144-150`): the flip, the user's Boons, and Favored or Doomed. Verdicts 1 to 6. Add: the `--def` flag does nothing to a Save card, and the header still prints "DC 13".

**N6. The parser** (2.1). Small in count today; certain to grow, since Lingering riders and "less damage" riders are ordinary card text.

**N7. Silent zeros and silent defaults.** Beyond the analyzer: a card at 0 drops out of the report; `riderValue` of an unknown key is 0; `buildNpc` reads an unknown rating ("hi", "fast") as Moderate; `--weapon Longsward` prices an Arming Sword; `--mod` with no value is +1 (`Number(true)`); `weapon-worth.mjs --mod 0` and `technique-worth.mjs --mod 0` print Arms +2 (`|| 2`). [ruler, each run]

**N8. Wrong weapon by class file.** `weaponFor` takes the class's weapon from the file name. Darting Blade (a Light weapon) gets the bow; Ricochet (a bow) gets the Arming Sword because its file is `talents-pt`. A card's own traits and Special line say what it needs; the ruler doesn't read them.

**N9. A deprecated card is "live".** Cudgel, the Bandit Thug's Basic attack, is the one card of `bestiary.json` the overlay's `drop` list misses (`load.mjs:72`). It is in `current-report.md`. CLAUDE.md: the Bandit Thug doesn't exist.

**N10. The retired exploding average is still in live code.** `technique-worth.mjs:83`, `:86` (6.11, 7.11, 14.09) and the comment of `test.mjs:115` ("0.045 × 6.1"). The right values are 6, 7 and 14.

**N11. "Average damage minus a threshold" in three places.** `punctureWorth`, `ignoreGuardWorth`, and Shield Wall's `cut(x)` all apply Guard or a flat cut to a Tier's average. E[min(4, 1d4!)] is 2.5, not 3. Under 0.02 today; it grows when the threshold is near the damage, as with Shield Wall against a Basic attack (Tier 2: 7.1 prevented by the script, 6.4 exact).

**N12. The analyzer's "taken".** In the JSON path every `dmg` event on a PC is summed, whoever dealt it, so a PC's own Burning Ground counts as taken (`playtest.mjs:128-135`). The past-work note's finding 5 (three meanings of "taken") applies to this code. The expected explosions use every die logged, exploding or not; whether the Foundry log counts plain dice there I did not check (UNSETTLED: read `enclog.mjs`).

**N13. Stale statements a reader would trust.** `weapons.mjs:11-12`: "The eight designed weapons"; Chapter 15 line 28 names ten (the two picks), and `test.mjs:89` asserts 8. `ruler/README.md:12`: verdict 26. `technique-worth.md:24`: section 3.

**N14. Unfailing is not priced.** Smite is [Unfailing]: a Tier 1 doesn't spend the Encounter use (`07-traits.md:106`). The ruler prices one use. Not a parser fault; a rule with a number the ruler has no place for.

---

## 5. What Lucas must decide before a build

**D1. The target a priced card meets.** For a Save card: which Save Modifier (the ruler says +2; Chapter 14's guide averages near +1; a caster aims at the low one)? For an NPC card: which PC Defense (11 to 14 Armor, 12 to 15 Ward)? One point, or a printed range?

**D2. Several targets.** (a) Does a PC's [Area] count two creatures, as an NPC's does in Chapter 14? (b) Does "up to two" count two, and "up to three" three, or an expected number (the Scoundrel check used 1.3 to 1.8 for Strafe)? (c) Chapter 14 line 258, "three or more ... about two-thirds of that to each": is the total held at two creatures' worth (four caught: half each), or two-thirds each however many (four caught: 2.67)? The code does the second.

**D3. The state a resource card is priced at.** Heartfire at 1, 2 or 3 stacks; Smite at which Escalation, and against a Judged (Profane) creature or not; a Gate card with its Gate active. Each needs one stated state, or a range.

**D4. The Modifier a class's cards are priced at.** +2 for the class's main kind and +1 for the other, or +2 for all as today.

**D5. A PC's side of an Action with a second part.** Does Quick Shots' Critical (a Basic Attack) count in its worth? Does Ricochet's half to a second creature?

**D6. The scope of "live".** Are the Fighter, the Kineticist, the Witch and Party 1's Talents priced by the ruler now, or only after their class sessions? They are in the book and in Foundry and absent from every report.

**D7. One wording, two readings (Save Actions, `01-roll.md:157-158`).** "Your own Boons ... don't apply" and "Effects on rolls against the target apply turned around: each Boon is 1 Bane on its Save". A Boon from Flanking or from Feint is which? Reading A: it is the user's own, and does nothing. Reading B: it is a Boon on a roll against that target, and is a Bane on its Save. The number moves by a Boon either way (about 0.4 on Word of Radiance).

**D8. Vicious on an Action with no Critical row** (`15-gear.md:212` against `01-roll.md`, Critical: "Any other Action: a Critical is simply a Tier 3"). Reading A: Vicious adds 1[D] on any Critical of a [Strike, Weapon] Action (Raven's Beak + 0.20 with its Boon). Reading B: only where a Critical row exists. `technique-worth.mjs` does A for the Basic Attack and nothing for Raven's Beak.

Not his to decide, but the build's to hold: a card the ruler cannot read is an error or a line marked "not priced", never a 0 and never a missing row.

---

## 6. Not checked

- `calc.mjs` at Modifiers and DCs beyond the six cells of verdict 19; the Favored chain's truncation (another auditor's area).
- `core/playtest.mjs` against a real "Copy for Analysis" report: none is in the repository in that format, so its Markdown path was only read.
- The Foundry side of a Save Action (`saveTurned`): whether the table plays the book's reading was not run.
- `spec.mjs`, `map.mjs` and `book/ruler/sim/`: outside this area.
- The frozen class price checks' scripts: gone, so their totals are UNSETTLED until rebuilt.
