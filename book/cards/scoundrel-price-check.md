# The Scoundrel's level 1 kit: the price check (2026-12-04)

Nothing in the repository was changed. Scripts are in `/tmp/claude-0/s/504822206812/scratchpad/sc/` (`odds.py`, `kit.py`, `turns.py`, `totals.py`, `extra.py`, `mc.py`).

**Tags.** [computed] exact dice odds (Doubles, explosions, Criticals, Doomed; checked by 400,000 rolls). [SIM] the old SIM's measure. [Lucas] his rate or word. [judgment] my estimate, with its anchor. [not priced] no agreed number.

## 0. In short

**Verdict: the kit is on budget, on the high side. The damage engine is fine. What runs over is Heckle (and, less, Cheap Distraction's lock). What runs cold is Take the Opening and both 3 AP Versions.**

The number to read is the comparison, not the 130: on the same ruler the Paladin and the Archer read about 130 to 150, so this ruler runs about 10 high.

| Build (level 1, a Standard, paper) | Dealt a round | Kept off the party a round | Index, damage only | Index, kept-off damage ×1 | **×1.5** | ×2 |
|---|---:|---:|---:|---:|---:|---:|
| Scoundrel: Get Under Its Skin + Take the Opening | 21.8 | 1.9 | 123 | 134 | **140** | 145 |
| Scoundrel: Get Under Its Skin + Heckle | 16.5 | 6.9 | 93 | 133 | **152** | 172 |
| Scoundrel: Cheap Distraction + Take the Opening | 22.3 | 2.7 | 127 | 142 | **150** | 158 |
| Scoundrel: Cheap Distraction + Heckle | 17.1 | 7.8 | 97 | 141 | **163** | 185 |
| Paladin: Binding Light + Shield of Faith (Longsword) | 27.8 | 5.3 | 110 | 131 | **142** | 152 |
| Paladin: Binding Light + Rebuke (Rebuke kept in hand) | 30.4 | 1.3 | 121 | 126 | **128** | 131 |
| Paladin: Lay On Hands + Shield of Faith | 21.8 | 9.3 | 86 | 123 | **142** | 160 |
| Archer: Quick Shots + Snap Shot (Hunting Bow) | 21.2 | 0.7 | 136 | 140 | **142** | 144 |
| Archer: Strafe + Snap Shot, 1.3 to 1.8 foes a use | 19.5 to 22.3 | 0.7 | 125 to 142 | 129 to 147 | **131 to 149** | 133 to 151 |

- Index: the build's round over its own plain PC's turn (three Basic Attacks with the same weapon, the second and third Doomed) × 100. Dagger 17.6, Longsword 25.2, Hunting Bow 15.6 [computed].
- Damage is [computed]. Kept-off damage, how often a Reaction is used and how often Gang Up's Boon is there are [judgment]. Read every total as ±10 at least.
- If damage kept off is worth the same as damage dealt (×1), the four builds are level with each other and with the other classes (133 to 142). The gap between builds is only how much you trust prevention.

**Top findings (section 6 has the numbers and the options):**

1. **Dirty Fighting has no choice in it.** A Boon given up is +3.0 damage. A Boon kept is +0.5 to +0.6 damage and +0.1 to +0.3 of rider. Giving up wins about 4 to 1 on every card [computed]. S1's "do I need the debuff or the damage?" does not happen.
2. **The two Reactions are not the same size, and it is the other way round from the record.** Heckle keeps about 6 damage off a PC each use against the Standard's 2 AP Round Action, and it can be used every round. Take the Opening deals 5.2, about what the AP it costs would deal, once or twice a fight.
3. **Both 3 AP Versions are never taken.** Each adds about 0.7 for an AP that otherwise deals 5.1 (a Doomed Basic Attack) or more.
4. **Cheap Distraction's lock is the kit's strongest line and its swingiest.** Staggered (Round) takes about 6 of a Standard's 20 damage a turn; on a Bloodied foe it lands on 72% of rolls. Against a creature with no Round Action it is nothing.
5. **Nothing in the drafts asks for a Light weapon.** With a Longsword the same kit deals 31 to 36 a standing turn (the Dagger: 22 to 26), more than the Paladin.
6. **Gang Up's Boon is less sure than it reads.** Chapter 3's "an ally of that enemy threatens the flanker" still cancels it, and a party with no other melee PC gives it nothing. The card should say which is meant.
7. **Needling Word then a Basic Attack: the Basic Attack is Doomed** (all At-will [Strike] Actions share one count). The record's "turn it makes" missed it. The Boon belongs on the Hallmark Action.
8. **The record's own numbers are stale in four places** (section 1).

## 1. How it is priced

**Read first:** the record (S0 to S8, newest decisions), `creating-features.md`, the charter's 23 rules, Chapters 1 to 8, 14 and 15, the three class chapters and `stage0/*.json`, `paladin-analyses.md`, `archer-redesign.md`, `sorcerer-redesign.md`, `reactions-design.md`, the archived budget (`archive/old-notes/pc-budget-2026-11-13.md`).

**The target.** The Standard: Armor Defense 13, Ward Defense 13, Health 50 (25 / 25) [Chapter 14]. Never today's creatures. Where I need what a Standard deals, I use Chapter 14's default (Basic attack 1 + 1d10! / 7 + 1d12!, a 2 AP Round Action of 15 / 23½, Arms +2) and tag it [judgment: a playtest value]. Kept-off numbers scale with it.

**Its Appeal DC and Mind DC: 12** [judgment]. Chapter 14 gives no default Attribute; "a level 1 creature's four Attributes add up to +3 or +4" is +0.9 each on average. The record used 11. I show 11 and 13 where it matters.

**The build.** Dagger (the placeholder, [V] 0 / 2 + 1d4! / 4 + 1d4!). **Arms +2, Power +1.** The task says Power +2 too, but level 1 gives +2 and +1 (Chapter 5): one of them. The Power-first Scoundrel is in section 4. Mind +1, Appeal +2 (class and a Human's two) [judgment].

**Two rulers, and why.**
- **Card points** (the records' ruler): a card's damage over your own first Basic Attack × 25. Dagger: 7.49 = 25, so 3.34 points a damage [computed]. A 2 AP Round card "should" be 50.
- **The kit index** (for the total): the build's round over the plain PC's turn × 100. Card points can't be added up to 130 any more: since repeats became Doomed, three Basic Attacks are 59 card points on paper, not 75 to 100.
- **A round** is half standing turns (4 AP on offense) and half moving turns (1 AP to move), the way Chapter 14 counts a Standard's turn [judgment]. A Reaction costs 1 AP of the next turn (Chapter 2), and the model takes it out.
- **Damage kept off the party** (a Bane, Doomed, a lock) is shown at ×1, ×1.5 and ×2 of damage dealt. `reactions-design.md` (2026-11-27) priced it 1 for 1 and said that undervalues it; the old anchors (1 Guard 6, 1 Health 12) put it at about ×1 to ×2 on this scale. ×1.5 is my middle [judgment].
- **Paper numbers.** The table gets about three quarters of paper (`bestiary-design.md`, decision 4), for both sides.

**What the records already hold for the other classes.** No record totals today's level 1 cards. The SIM totals of 2026-11-13 (Smite Paladin 115, Lay On Hands 126, the Archers 174 to 194 at level 1) are on old cards and old rules [SIM, superseded]. `bestiary-design.md` has paper turns on the v0.0.507 cards (Aveline 31.2, Sylwen 22.7, a plain PC 22.9). The Sorcerer's record has 21.0 to 22.5 a turn, "about 100 points". So the Paladin and Archer totals above are computed here, the same way as the Scoundrel's [computed + judgment].

**Stale numbers in the Scoundrel's record** (none changes a decision; they change prices):
- The Dagger's Basic Attack is **7.5**, not 6.1 (the Arming Sword 8.5, not 6.9). The record left out the Basic Attack's Tier 1 [V] 1d4! and its Tier 3 1[D] (both in `basic-actions.json` since batch 3) [computed].
- Take the Opening is **5.2** a use, not 4.7 [computed].
- Heckle was priced on "a foe's +4 attack, Tier 2 8, Tier 3 12". Every rank has Arms +2, and a Standard's Round Action is 15 / 23½. Doomed saves **6.0**, not 2.8 to 4.2 [computed on Chapter 14's default].
- "A 1R Reaction 10 to 15 a turn" priced the free Reaction Point. Since v0.0.535 a Reaction costs an AP, and `reactions-design.md` says so: "a Reaction is a trade against about a Strike [...] the charter's point anchors [...] aren't used." The anchor should leave the record's list.

**The ruler's CLI** (`cli.mjs card`) is not usable here: it reads every weapon as 1d8! and misreads [W] counts (Quick Shots 93.8). I used my own exact odds.

## 2. Every piece

Odds at +2 against 13: Tier 1 27.8%, Tier 2 45.5%, Tier 3 26.7% (a Critical 4.5%). Doomed: 56.7 / 36.7 / 6.6% [computed].

| Piece | What it is worth | Tag |
|---|---|---|
| **The Basic Attack** (shared) | 7.49 first; 8.02 with 1 Boon; 5.07 as a Doomed repeat. 25 card points by definition. | [computed] |
| **Dirty Fighting** (Feature) | +3.0 a Boon given up ([R] 1d4! Ps, every Tier). Its cost: the Boon's +0.53 on a Basic Attack, +0.6 on a Hallmark. Net +2.4 to +2.5 a Boon, about 8 card points. Worth nothing without a Boon. | [computed] |
| **Gang Up** (Feature) | The one free Boon. With it there half the time: +1.9 damage a round with Dirty Fighting (3.0 given up, and about +0.5 each on the turn's other [Melee] Actions). **The two Features together: about +11 on the index** at 50%, +22 at 100%, 0 with no melee ally. | [computed]; the 50% is [judgment] |
| **Needling Word** | Power +1 vs. Appeal DC 12: 5.52 damage, the Boon on 72%. 18 card points + 7 for the Boon given up = **26 of 25: on.** Against a Strained foe (2 Boons): 33. With Dirty Fighting already used: 20. At DC 11: 5.82, 78%. At DC 13: 5.20, 65%. Its siblings at Power +1 vs. Ward Defense 13: Drawing Light 5.20 and a Pull, Harrying Shot 4.97. | [computed] |
| **Low Blow** | A second trade, on a Basic Attack, on a hurt second foe. About +0.5 damage a round (+3 on the index). It needs a Boon that is not the flank's (see 6.9). Level with Sworn Blade's Slide and Steady Draw's Strained line. | [judgment] |
| **Get Under Its Skin, 2 AP** | 9.62 damage (5.59 Vigor, 4.03 Resolve) = 32. Provoked: 1.74 kept off a use, 2.56 on a Strained foe; blended 1.9 = 10 at ×1.5. **42 of 50.** | damage [computed]; Provoked [judgment] |
| ... 3 AP | +1 Bane on its next [Strike] against you: about 0.7 kept off. **2 to 4 card points for the third AP.** | [judgment] |
| **Cheap Distraction, 2 AP** | 10.22 damage, all Vigor = 34. The lock: 2.06 a use, 4.33 on a Bloodied foe; blended 2.7 = 14 at ×1.5. **48 of 50.** | damage [computed]; the lock [judgment] |
| ... 3 AP | 1 Boon on one ally's next attack: about +0.7 damage. **2 to 4 card points for the third AP.** | [judgment] |
| **Take the Opening** | 5.24 a use (17 card points); 8.24 with a Boon given up, if Dirty Fighting is still unused. It costs an AP worth 5.07 (a Doomed Basic) to 7.49 (a first Basic). About 0.35 uses a round. **Adds about 0 a round.** | damage [computed]; uses [judgment] |
| **Heckle** | Doomed on a Standard's 2 AP Round Action against one PC: 13.11 becomes 7.06, **6.05 kept off** (AD 12: 5.9; AD 14: 6.1). On a Basic attack: 3.7. Riled 1 (1 round): about 0.4. 20 card points a use at ×1, 30 at ×1.5, 40 at ×2. About 0.85 uses a round if always used. | damage [computed on Chapter 14's default]; Riled, uses [judgment] |
| **Health 28 / 14** (47 with a folk's +5) | Under a Standard's paper turn (20.3 at AD 13): 2.3 turns to Down. The Paladin (50, AD 14): 2.75. The Archer and the Sorcerer (41, AD 12): 1.8. | [computed]; not in the 130: it is the plain PC's |
| **Rally 6** | 7 Rally Points of 16: 112 Health a day. Paladin 7 × 17 = 119. Archer 6 × 14 = 84. | [computed]; not in the 130 |
| **Medium armor, AD 13** | One point of Armor Defense is about 10% of a Standard's turn (22.4 / 20.3 / 18.2 at AD 12 / 13 / 14). | [computed] |
| **Speed +0** | Speed 5 (a Human). No move in any level 1 card, so "moving around, dodging" is not in the kit yet. | [not priced] |
| **Modifiers +2 / +1** | As every class. | |
| **Mastery 5, a Light Melee weapon** | Nothing at level 1: the first unlock is at 10, and the Dagger has no Technique yet. | [not priced] |
| **Skill points 5, 2 a raise** | Outside a fight. Skills A1's wall keeps them out of combat power. | [not priced] |

**Peers on the same card ruler** [computed; riders judgment]: Binding Light 12.78 with a Longsword = 29 + Immobilized 4 = **33 of 50**. Quick Shots 11.05 = **42 of 50**; its 3 AP Version 14.21 = 55 of 75, and Hindered. So no class's 2 AP Hallmark reaches 50 since the Basic Attack grew. The Scoundrel's two (42 and 48) sit at the top of the group.

**What the riders are priced from** [judgment, every line]:
- **Provoked N (1 round):** a Standard's moving turn falls from 20.3 to 18.2 / 16.0 / 14.0 with 1 / 2 / 3 Banes [computed]. I assume the foe would have gone for someone else 60% of the time, and then half the time eats the Banes and half the time turns on you (worth about 1.5: the hits move from AD 12 and 41 Health to AD 13 and 47). That gives 1.1 / 1.75 / 2.3. Fading adds a second, smaller round if the foe lives (60%).
- **Staggered (Reactions):** 1.0. A Standard's own Reaction is about an even trade for it.
- **Staggered (Round):** a Standard's turn without its 2 AP Round Action falls from 20.3 to 14.2 moving (6.1), from 23.8 to 14.2 standing (9.6) [computed]. Priced 5.0 after "it has one" and "it lives to its turn".
- **Immobilized (Binding Light):** 1.75, the same as Provoked 2, so the comparison is fair.

## 3. The Boon supply

**Where Boons come from at level 1.**
- **Gang Up's flank** (1 Field Boon, free). It needs an ally who threatens your target, and no other enemy threatening you (Chapter 3). The old SIM gave a Paladin 0.20 flank Boons a Weapon Action with two melee PCs under the plain rule [SIM, old]. Gang Up drops "opposite sides", so I take **50%** in a party with one other melee PC [judgment; range 25% to 75%]. With no melee ally: 0.
- **Needling Word** (1 AP): 72% for 1 Boon; 2 against a Strained foe.
- **Feint** (1 AP, Round, shared): 0.99 Boons on average at Mind +1 (45% one, 27% two).
- **Demoralize** (1 AP, once a creature, shared): Vulnerable 1 on 46%, 2 on 32% at Appeal +2. Boons for the whole party for a round.
- **Allies:** nothing in the Paladin's, Archer's or Sorcerer's level 1 cards gives you a Boon, but Smite's 3 AP Afterglow (Vulnerable 1, once a fight), an ally's Demoralize, and Prone (a Field Boon, sharing the limit of 2 with the flank). About 0.2 a round [judgment]. "An ally's Support Boon" in the record has no source at level 1.
- **Riled no longer gives Boons** (S6c lowers the DC). It makes Needling Word land more; Dirty Fighting can't trade it.

**How many Boons the traded Action has** [computed from the odds; the flank's 50% is the assumption]:

| What you spent on Boons | Flank | 0 Boons | 1 | 2 | 3+ | Average | Dice a round |
|---|---:|---:|---:|---:|---:|---:|---:|
| Nothing | 0% | 100% | | | | 0.00 | +0.0 |
| Nothing | 50% | 50% | 50% | | | 0.50 | +1.5 |
| Nothing | 100% | | 100% | | | 1.00 | +3.0 |
| Needling Word (1 AP) | 50% | 14% | 50% | 36% | | 1.22 | +3.7 |
| Needling Word, a Strained foe | 50% | 14% | 14% | 36% | 36% | 1.94 | +5.8 |
| Feint (1 AP) | 50% | 14% | 37% | 36% | 13% | 1.49 | +4.5 |
| Demoralize, a new foe (1 AP) | 50% | 11% | 34% | 39% | 16% | 1.60 | +4.8 |
| Needling Word and Feint (2 AP) | 50% | 4% | 20% | 36% | 39% | 2.21 | +6.6 |

**What it means.**
- With nothing spent, the Scoundrel has 0 Boons half the time and 1 the other half. **Two or more Boons only happen when it spends AP for them.**
- A bought Boon is not a gain on damage. Needling Word in place of the first Basic Attack: 22.4 against 22.2 a turn (no flank), 25.8 against 26.2 (flank). Feint: 2 worse. So **the engine's real income is the free flank Boon**: about +1.9 a round.
- That is good for the class: no button is forced. It also means "stack damage through Boons" is modest at level 1: about 3 to 4 of a 22 to 26 turn.
- The cap of 4 Boons and the limit of 2 Field Boons never matter at level 1.

## 4. A typical turn and round

**Arms +2 against AD 13, Power +1 against Appeal DC 12, a Dagger** [computed].

| Turn | No flank | Flank (the Boon given up on the Hallmark) |
|---|---:|---:|
| **Standing, 4 AP:** Hallmark, Basic, Basic (Doomed) | 22.2 (Get Under Its Skin) / 22.8 (Cheap Distraction) | 26.2 / 26.8 |
| Standing: Needling Word, Hallmark, Basic (Doomed) | 22.4 / 23.0 | 25.8 / 26.4 |
| Standing, a Strained foe: Needling Word, Hallmark, Basic (Doomed) | 24.5 | 28.0 |
| Standing: Feint, Hallmark, Basic | 20.1 | 23.6 |
| Standing: Hallmark at 3 AP, Basic | 17.1 | 20.7 |
| **Moving, 3 AP:** Hallmark, Basic | 17.1 / 17.7 | 20.7 / 21.2 |
| Moving: three Basic Attacks | 17.6 | 21.6 |
| After a Reaction and a move, 2 AP: Hallmark alone | 9.6 / 10.2 | 12.6 / 13.2 |
| ... or Basic, Basic (Doomed) | 12.6 | 16.0 |
| The plain PC with a Dagger (three Basic Attacks) | 17.6 | |

- Each Hallmark turn also carries its rider (1.7 to 2.6 kept off for Get Under Its Skin, 2.1 to 4.3 for Cheap Distraction) [judgment].
- **What the player does.** Round 1: move, the Hallmark Action, a Basic Attack. Later: the Hallmark, a Basic Attack, a Doomed Basic Attack; or Needling Word first when the foe is Strained, out of reach, or the flank is missing. Every Boon on the Hallmark is given up (finding 1).
- **The Hallmark's own damage is below Basic + Doomed Basic** (9.6 or 10.2 against 12.6). Its worth is the rider, and that it is not At-will, so it lets a fourth AP attack. The Paladin's Binding Light is the same (12.8 against 18.2); Quick Shots is level (11.1 against 11.1).
- **The round with Take the Opening:** the turn above, and about one extra attack of 5.2 every third round, paid with an AP. 21.8 to 22.3 dealt a round.
- **The round with Heckle:** if it is used every round, the Scoundrel plays on 3 AP: 16.5 to 17.1 dealt, and about 5 more kept off the party each round. On a moving turn it has 2 AP left, and the Hallmark alone is no better than two Basic Attacks: **Heckle used every round pushes the Hallmark Action out of the moving turns.**
- **The Power-first Scoundrel** (Arms +1, Power +2): Needling Word 5.82 and 78%; its best standing turn 20.8 (no flank) / 24.1 (flank), against 22.4 / 26.2. About 1.5 to 2 behind [computed].
- **A bit less raw damage: yes.** 21.8 to 22.3 dealt a round against the Longsword Paladin's 27.8 to 30.4, level with the Archer's 21.2 [computed]. With no Boon it is 17 to 22.

## 5. The four builds against 130, and against the Paladin and the Archer

The table is in section 0. How one total is made up, Get Under Its Skin + Take the Opening, ×1.5:

| | Index |
|---|---:|
| The plain PC (three Basic Attacks, Dagger) | 100 |
| The Hallmark turns, no Boons (22.2 standing, 17.1 moving) | +11 |
| Dirty Fighting with Gang Up's Boon half the time | +11 |
| Provoked (1.9 kept off a use) | +16 |
| Low Blow | +3 |
| Take the Opening (0.35 uses a round, paid with an AP) | −1 |
| **Total** | **140** |

For Heckle in its place: −30 of damage (the AP), +43 kept off: **+12**. For Cheap Distraction in Get Under Its Skin's place: +3 of damage, +7 of rider: **+10**.

**How sure it is** [the index at ×1.5, the four builds in the table's order]:

| What moves | 140 / 152 / 150 / 163 becomes |
|---|---|
| Gang Up's Boon never there | 129 / 143 / 140 / 153 |
| ... there a quarter of the time | 135 / 148 / 145 / 158 |
| ... there three quarters | 145 / 157 / 155 / 168 |
| ... always | 150 / 162 / 160 / 172 |
| The Reaction used half as often | 140 / 147 / 151 / 157 |
| The Reaction never used | 141 / 141 / 152 / 152 |

**Reading.**
- **Against 130:** this ruler reads the two finished classes at about 130 to 150, so its "130" is about 140. The Take the Opening builds are at 140 and 150: on. The Heckle builds are at 152 and 163: over by 10 to 20, if prevention is worth ×1.5.
- **Best to worst build: 163 to 140.** The spread is the Reaction (12) and the Hallmark Action (10). Rule 19 asks for a pair of the same size.
- **In absolute terms** (dealt + kept off × 1.5 a round): Scoundrel 24.7 to 28.8, Archer 22.3 to 23.4, Paladin about 35.8. The index is against each class's own weapon, and the Dagger is a small seat. The Scoundrel is not stronger than the Paladin in any build.
- **Party-dependent.** With no other melee PC it loses 10 points. With two it gains about 5. The Paladin and the Archer don't swing like this.

## 6. Findings and the smallest fixes (options; Lucas decides)

### 6.1 Dirty Fighting: giving up always wins (hot as a rule, not as a number)

| Boon on | Kept | Given up | A Tier 3 rider would need to be worth |
|---|---|---|---|
| A Basic Attack | +0.53 damage | +3.0 | about 45 damage |
| Get Under Its Skin | +0.6 damage, +0.07 of Provoked | +3.0 | about 44 |
| Cheap Distraction | +0.6 damage, +0.3 of the lock | +3.0 | about 44 |

[computed; the riders judgment]. A Boon moves a Tier 3 by 5.5 points of chance. No level 1 rider is worth 44. S1 said the choice would be real once the debuff sat on Tier 3; S1b then put the dice on every Tier, so the only cost left is the Tier, and it is too small. The damage total is fine (the engine adds about 11 on the index).

- **A. Leave it, and say so.** In play it is way A (a die a Boon). The choice is real only at the edges (a foe one hit from Down). No change; one line less in the record's claims.
- **B. Pay a kept Boon in something the Tier can't give.** One line on each Hallmark Action: "If you gave up no Boons on this Action, its condition lasts 1 more round." Worth about +1 to +2 kept off [judgment]: a real choice with one Boon, still "give up" with two.
- **Not fixes:** the dice only on a Tier 2 or 3, or a smaller die. Any die beats +0.5.
- If the choice matters to him, it needs its own decision, not a tweak.

### 6.2 Heckle is the bigger Reaction; Take the Opening is cold

- **Heckle:** 6.05 kept off a use and Riled, for an AP worth 5.1 to 7.5. An even trade at ×1, a clear win at ×1.5. Available every round a foe within 5 squares uses a Round Action, which a Standard's usual turn does.
- **Take the Opening:** 5.24 for the same AP. About even when it comes, and it comes about once a fight: a default Standard (25 / 25) crosses one threshold before it goes Down, not two (finding 6.8). It adds about 0.
- **Heckle is also the Anger build's only defense.** Get Under Its Skin pulls a Standard's 20 a turn onto AD 13 and 47 Health: 2.3 turns to Down. Nothing else in the level 1 kit lowers a hit on the Scoundrel but the 3 AP Version's one Bane. S0c says it survives through its cards. So a Get Under Its Skin player takes Heckle: one best button in that slot.
- **Rule 16:** Heckle is offered every round. It adds no roll on the players' side (one more d12 for the GM), but it is a question every round.

Options for Take the Opening (smallest first):
- **A. The opening is a Boon:** "Effect (before the roll): this Action has 1 Boon." +0.4 kept, or +3 given up when Dirty Fighting is unused.
- **B. A Basic Attack's size:** Tier 1 [V] 1d4! / Tier 2 1[W] + [Mod] / Tier 3 1[W] + 1[D] + [Mod]: 7.2 a use, +2 [computed].
- **C. The old Effect line back, limited:** "You can use Dirty Fighting on this Action even if you have used it this round." With A, it is 8.2 a use: a clear yes when it comes, still rare.

Options for Heckle, if he wants it lower [computed, against the 2 AP Round Action]: 1 Bane keeps off 1.3, 2 Banes 2.8, 3 Banes 4.0, Doomed 6.05. Three Banes is the step under Doomed; but Banes cancel against the foe's Boons and Doomed doesn't. **My pick: lift Take the Opening (A + C), leave Heckle, watch it at the table.**

### 6.3 Both 3 AP Versions are never taken (cold)

The third AP buys about 0.7. A Doomed Basic Attack is 5.1, Needling Word 5.5 and a Boon. The turns: Hallmark at 3 AP and a Basic 17.1, against Hallmark, Basic, Basic 22.2. Binding Light's 3 AP Version was not used in playtest 25 either; Quick Shots' (+1[W], +3.2 and Hindered) was. Rule 10 wants a Version "near its full cost".

- **Get Under Its Skin 3 AP, options:** "the target's [Strike] Actions against you take 1 Bane (1 round)" (every Strike, about 1.3 to 2); or "its next [Strike] Action against you is Doomed" (about 3.6 on a Round Action; near an AP, but it is Heckle's effect).
- **Cheap Distraction 3 AP, options:** "each ally's next attack against the target this round has 1 Boon" (about 2 with three allies); or "the target is Vulnerable 1 (1 round)" (the same, and your own later attacks; it is Demoralize's rider).
- Or leave both cold until the playtest, as Binding Light's is.

### 6.4 Cheap Distraction's lock: strong and swingy (hot spot)

- Staggered (Round) takes 6.1 of 20.3 (a moving turn) or 9.6 of 23.8 (standing) from a default Standard: 30 to 40% of its turn [computed on Chapter 14's default]. The old budget priced Dazed 1 as Severe; this is larger.
- Tier 3 gives it on 26.7%. The Bloodied line gives it on Tier 2 as well: 72%, a use worth 4.3 against 2.1.
- Against a creature whose best Action is At-will: nothing. Against an Elite or a Boss with one big Round Action: more than a turn's worth over a fight. Chapter 14 already has an open box for "the rule that keeps a class from shutting [a Boss] down".
- It makes Cheap Distraction 48 of 50 against Get Under Its Skin's 42, and it has the higher damage too (10.2 against 9.6). Close enough for a pair; the lock is what to watch.
- **Options:** (A) leave, watch at playtest; (B) the Bloodied line gives a softer thing ("on a Tier 2, its Round Actions take 2 Banes (1 round)"), which puts the card at about 44, level with its sibling; (C) the lock only on Tier 3, and the Bloodied line does something else.
- **Wording, either way:** Tier 2 writes "Staggered (1 round)" with no X; S5f says X is always written ("Staggered (Reactions)"). And say whether Staggered (Round) stops a Reaction with the Round Frequency.

### 6.5 No card asks for a Light weapon (hot, a gap)

S9 says "its cards ask for a Light weapon" until the knives are designed. The drafts don't: both Hallmark Actions and Take the Opening are plain [Weapon] Actions, and Dirty Fighting is "[Weapon] Actions only". Mastery 5 is the only pull toward a Light weapon, and it does nothing at level 1.

| Weapon | Basic Attack | Get Under Its Skin | Cheap Distraction | Standing turn, no flank / flank |
|---|---:|---:|---:|---:|
| Dagger | 7.5 | 9.6 | 10.2 | 22.2 / 26.2 |
| Arming Sword | 8.5 | 10.4 | 11.2 | 24.4 / 28.6 |
| Longsword | 11.2 | 13.1 | 15.2 | 31.2 / 36.0 |

[computed]. The Paladin's standing turn is 31.0. "A bit less raw damage" holds only with the Dagger.
- **Smallest fix:** one line on Dirty Fighting, as Darting Blade has: "with a Light weapon you hold". Then any weapon works, and only a Light one gets the dice. Or the line on each card.

### 6.6 Gang Up: say what it does with "watch your back", and what a lone Scoundrel has

- Chapter 3: "if an ally of that enemy threatens the flanker, it gains no Boon." Gang Up's sentence doesn't lift it. A frontliner next to two enemies gets no flank Boon at all.
- With only ranged allies, Gang Up gives nothing, and the engine has only bought Boons (which are about break-even).
- **Options:** (A) leave it: the Boon is a reward for a clean two-on-one; (B) add "even if another enemy threatens you": about +5 on the index [judgment]; (C) nothing for the lone Scoundrel now, and note it for the Talents.
- Either way the card should say which, so the table doesn't have to rule it.

### 6.7 Needling Word and the At-will count (a rule interaction, no fix needed)

- Needling Word and the Basic Attack are both At-will [Strike] Actions: the second one in a turn is Doomed, whichever it is (Chapter 7).
- So "Needling Word, then a flanking Basic Attack with 2 or 3 Boons" (the record) is a Doomed Basic Attack. The dice still land (every Tier), which is why it is still fine: 5.5 + 5.1 + 2.2 = 12.8, level with Basic + Doomed Basic (12.6).
- The Boon is best carried to the Hallmark Action (Round, never Doomed). The card says "your next [Weapon] Action", so that works.
- Needling Word as the second At-will Strike is itself Doomed: 4.1 damage and the Boon on 43%.
- Needling Word against a plain foe is level with a Basic Attack. Against a Strained foe it is +2.2. Good: a choice, not a button.

### 6.8 The Strained lines will seldom fire against a 25 / 25 creature (cold, by arithmetic)

A creature is Strained when its Resolve damage reaches 25, and goes Down at 50 in all. If Resolve is 35% of what it takes, it is Bloodied at 38 and never Strained before it falls; at 50% both come at 50; only above 50% does Strained come first [computed]. The Scoundrel's own turn is about 55% Resolve; the Archer and the Sorcerer deal none; the Paladin a quarter, but for Smite.

- So Needling Word's 2 Boons, Get Under Its Skin's +1 and half of Low Blow and Take the Opening need a foe the Scoundrel has worked alone, a Smite, or a creature built with low Resolve. I used 20% for Get Under Its Skin [judgment].
- Bloodied comes at about three quarters of a creature's life in a mixed party: Cheap Distraction's line is live for the last quarter (I used 30%).
- No fix proposed: it is how the thresholds work, and S1c chose Resolve on purpose. To watch at the playtest; a creature with Resolve 14 (the old Orc Warrior's split) changes it a lot.

### 6.9 Low Blow's second use: where its Boon comes from

- The second trade is on a Basic Attack against a second, hurt creature. If the first creature still stands next to you, it threatens you, so Gang Up's Boon is cancelled against the second (6.6).
- So the second trade needs a Boon from Needling Word on that foe (then the Basic Attack is Doomed, which the dice don't mind), Vulnerable, or Prone. About +2 to +4 on the turns it is set up; about +0.5 a round overall [judgment].
- It is written above the Attack line, as it must be (Boons are given up before the roll). S4e's limit holds: twice a round at most, never twice on one creature.
- A Basic Attack made outside your turn (an ally's card that lets you make one) can use it too, by "this round". Fine; noted.
- **A name:** "Low Blow" is already a card in `book/cards/bestiary.json`. A `stage0/` card replaces an old card of the same name in the book. Check or rename when it is applied.

### 6.10 Dirty Fighting on a Reaction (checked: no problem, but no choice either)

- Once per turn-cycle from the start of your turn: a use on Take the Opening is the one not spent on your turn. No double use.
- "Holding it back for an ally's blow is now a choice" (the record): it isn't. Holding is worth about 0.35 (it fires) × 0.5 (a Boon then) × 3 = 0.5; spending a Boon now is 3 [judgment]. You only arrive with it unused when you had no Boon.

### 6.11 Heckle's wording (least ambiguity)

- **When are the targets chosen?** The Interrupt comes before the foe "would use" the Action; "one of its targets, your choice" needs the targets named. Say it: for example "Interrupt: The target would roll for a Round or Encounter Action, after its targets are chosen", or let the GM re-aim and say so.
- **Doomed against one target** is supported: Chapter 1, Several Targets (3d12, the Doomed target keeps the two lowest).
- **A Save Action:** that one creature's Save is Favored. At Save +1 against DC 13 its Tier 1 falls from 35% to 10% [computed]. Strong, and still one creature.
- **An Action with no roll and no Save:** only Riled lands. A Linked attack inside a Round Action (Charge): say whether "that Action" covers it.
- **Line of Effect:** the record says "can hear you" is its line. Chapter 2 asks Line of Effect for every Reaction unless the card writes "(no Line of Effect needed)". The same for Needling Word.
- **A Round Reaction** is a Round Action: Heckle can answer it as written. Probably fine; say so.

### 6.12 Smaller notes

- **Provoked's Banes, Heckle's Doomed and the 3 AP Bane stack** on one foe: a Provoked 2 foe's Round Action against an ally falls from 13.1 to 10.4, and to 4.5 when Heckled [computed]. That is the class working, and it costs a 2 AP card and a Reaction. No change.
- **Get Under Its Skin's Strained line is after the Tiers,** and Dirty Fighting's dice are Resolve: with two Boons given up its Resolve (9.5 on a Tier 2) passes its Vigor (7), so it can feed its own line in one roll. The record chose to watch this; the numbers say it will be rare (6.8).
- **Feint is a poor buy even here** (2 behind a Basic Attack), and Demoralize a good one for the whole party (1.1 Boons for everyone, once a creature). The social Scoundrel's best opener on a new foe is Demoralize, not Needling Word.
- **The Power-first Scoundrel** pays 1.5 to 2 a turn for a better Needling Word. Level 1's "social" build is the weaker one.
- **Speed and dodging** are in the brief and in no level 1 card. S6a moved the dodge to the Rogue; the brief's table still lists it.

## 7. What I could not price, and my assumptions

- **Not measured, all [judgment]:** how often Gang Up's Boon is there (50%); how often each Reaction is used (Heckle 0.85 a round, Take the Opening 0.35, Shield of Faith 0.4, Snap Shot 0.33 from the Archer's record); the share of Hallmark uses on a Strained (20%) or Bloodied (30%) foe; every rider's kept-off value; half the turns need a move.
- **Not priced:** skill points, Mastery, Speed; the Archer's range and the Paladin's Judge beyond what Smite and Shield of Faith read; Riled on allies' Mind and Appeal effects beyond 0.4; a kill made a turn sooner.
- **The Standard's damage** is Chapter 14's default, a playtest value. If it falls by a quarter, every kept-off number falls by a quarter and the Heckle builds come down about 8.
- **The Paladin's row** uses a Longsword at Arms +2. With an Arming Sword its damage is about a quarter lower and its index about the same.
- **Not run:** the SIM. It has no Boon source but Flanking and no card of this class; adding them is engine work, outside "do not edit".
