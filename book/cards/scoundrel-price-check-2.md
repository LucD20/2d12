# The Scoundrel's level 1 kit, repriced with Lucas's decisions of 2026-12-05

Nothing in the repository was changed. Scripts: `/tmp/claude-0/s/504822206812/scratchpad/sc/c.py` (the repricing), `c2.py` (the turn plans, the buys, the ceilings), `mc2.py` (a 400,000-roll check of the new numbers: it matches).

**Tags.** [computed] exact dice odds. [judgment] my estimate. Same ruler as the first report: a build's round over its own plain PC's turn (three Basic Attacks with a Dagger, 17.6) × 100; damage kept off the party at ×1, ×1.5 and ×2. The measure is the Standard's rank defaults (Chapter 14). No finding below rests on one creature's Vigor / Resolve split, on today's creatures or on today's classes.

## 0. In short

**C itself is small: +0.6 damage for each Boon on the round's Dirty Fighting Action, about +3 on the index at the same Boon supply.** Take the Opening's Boon adds about +4 to its two builds. So the kit moved from "on budget, high side" to **a little over**: the Take the Opening builds read 147 and 158 against the Paladin's and the Archer's 131 to 149 on the same ruler; the Heckle builds 155 and 167. Every total ±10 at least.

**What to watch is not the level, it is the slope.** Each Boon on that one Action is worth 3.6 damage to the Scoundrel and 0.4 to 0.9 to anyone else. Each extra Boon a round is about +21 on the index (the old engine: +17). C did not create this; it made it a fifth steeper.

| Build | Yesterday ×1 / **×1.5** / ×2 | Today, like for like | Today, best play and Charge |
|---|---|---|---|
| Get Under Its Skin + Take the Opening | 134 / **140** / 145 | 141 / **147** / 152 | 146 / **151** / 156 |
| Get Under Its Skin + Heckle | 133 / **152** / 172 | 135 / **155** / 175 | 146 / **163** / 181 |
| Cheap Distraction + Take the Opening | 142 / **150** / 158 | 150 / **158** / 167 | 155 / **162** / 170 |
| Cheap Distraction + Heckle | 141 / **163** / 185 | 144 / **167** / 189 | 151 / **172** / 193 |
| Paladin: Binding Light + Shield of Faith | 131 / **142** / 152 | unchanged | +1 with Charge |
| Paladin: Binding Light + Rebuke (kept in hand) | 126 / **128** / 131 | unchanged | +1 |
| Paladin: Lay On Hands + Shield of Faith | 123 / **142** / 160 | unchanged | +1 |
| Archer: Quick Shots + Snap Shot | 140 / **142** / 144 | unchanged | unchanged |
| Archer: Strafe + Snap Shot (1.3 to 1.8 foes) | 129 to 147 / **131 to 149** / 133 to 151 | unchanged | unchanged |

- **Like for like:** the same turns and the same assumptions as yesterday; only Lucas's decisions changed. Dealt + kept off a round, in the table's order: 23.0 + 1.9, 16.9 + 7.0, 23.6 + 2.9, 17.5 + 7.9 (yesterday 21.8 + 1.9, 16.5 + 6.9, 22.3 + 2.7, 17.1 + 7.8) [computed; the kept-off values judgment].
- **Best play and Charge:** the player picks the best turn (Needling Word first when it pays), and uses Charge on 60% of the turns that need a move [judgment]. **Charge is a correction, not a change:** I missed it yesterday. It is a Basic Action every PC has, it gives a Basic Attack 1 Boon, and it adds about +5 under either engine (the old engine on the same play: 146 / 159 / 156 / 166).
- **Where the rise comes from** (Get Under Its Skin + Take the Opening, ×1.5): 140, +4 Take the Opening's Boon, +3 C = 147.

**The answers, short:**
1. **How much C adds:** +0.6 damage a Boon (3.6 against 3.0), plus a little more rider. A round: +0.4 dealt, +3 to +4 on the index. At the cap of 4 Boons: +2.3 on the Action, +16 on the index.
2. **Does buying Boons with AP beat attacking?** No. Needling Word is 8.1 against a Basic Attack's 7.5 (a hair ahead, and behind against a target whose Appeal DC is above its Armor Defense). Feint is 3.6 against 5.1. Cheap Distraction's 3 AP Version gives the Boons to allies, about 1.3.
3. **Does a fed Scoundrel run away?** On the index, yes: 136 with no Boon, 151 with one a round, 172 with two, 213 at the cap. In damage, the fully fed Dagger turn (36 to 41) reaches the Longsword Paladin's turn with the same Boons (42); it does not pass it.
4. **The cap of 4** holds and is the only ceiling: at most 4 dice, +14.3 on one Action a round.
5. **Gang Up:** 136 with no flank ever, 147 at half, 155 at always. Each quarter is about +5.
6. **Hot or cold now:** Take the Opening is fixed (8.1 a use, was 5.2). The 3 AP Versions doubled and are still under an AP. Nothing new is hot; Cheap Distraction's lock lands more often with kept Boons.
7. **Fixes, if he wants one:** plain [R] 1d4 (no explosion) puts C at the old engine's price (−3). "At most 2 dice" changes nothing at the usual supply and cuts the fed ceiling from 213 to 179. "Boons less 1" overshoots (−14). Section 6 prices each.

## 1. What changed in the model

- **Dirty Fighting, C:** the Boons stay on the roll, and the Action deals [R] 1d4! Ps (3.0) for each Boon that counts, on every Tier. Once per round; a Light weapon. The player puts it on the Action with the most Boons [my reading: "you can"; see 5.6].
- **Take the Opening:** "This Action has 1 Boon." If Dirty Fighting is unused that round, the Boon also brings a die.
- **Get Under Its Skin, 3 AP:** all the target's [Strike] Actions against you take 1 Bane (1 round).
- **Cheap Distraction, 3 AP:** each ally's next attack against the target this round has 1 Boon. Its Tier 2 is Staggered (Reactions): I had read it so already; no change in price.
- **Gang Up** does not lift Flanking's Example 5: I had priced it so already (the 50%).
- **A Light weapon:** the Longsword case is gone.
- **Kept the same so the comparison is fair** [all judgment]: Gang Up's Boon half the time; Heckle used 0.85 a round, Take the Opening 0.35; the Hallmark's target already Strained on 20% of uses (Get Under Its Skin) or Bloodied on 30% (Cheap Distraction). Yesterday I set the last three low from a Standard's own split; that reasoning is withdrawn. Their range is in section 7: it moves a total by +3 at most.

## 2. C against the old engine

**One Action, by the Boons on it** [computed; Dagger, Arms +2, Armor Defense 13]:

| Boons | Get Under Its Skin: old / C | Cheap Distraction: old / C | Its lock's worth: old / C | Basic Attack with Dirty Fighting: old / C | Take the Opening: no die / with the die |
|---:|---|---|---|---|---|
| 0 | 9.6 / 9.6 | 10.2 / 10.2 | 2.1 / 2.1 | 7.5 / 7.5 | 5.2 / 5.2 |
| 1 | 12.6 / 13.2 | 13.2 / 13.8 | 2.1 / 2.4 | 10.5 / 11.0 | 5.6 / 8.6 |
| 2 | 15.6 / 16.8 | 16.2 / 17.4 | 2.1 / 2.7 | 13.5 / 14.6 | 6.0 / 12.0 |
| 3 | 18.6 / 20.4 | 19.2 / 21.0 | 2.1 / 3.1 | 16.5 / 18.1 | |
| 4 | 21.6 / 23.9 | 22.2 / 24.5 | 2.1 / 3.4 | 19.5 / 21.6 | |

- **A Boon:** old 3.0 (the die, and the +1 lost). C 3.6 (the die and the +1). The difference, 0.6, is what a Boon's +1 is worth on a Dagger Action. It is about the same at every Armor Defense from 11 to 15 (0.51 to 0.54 on a Basic Attack).
- **The rider:** a kept Boon moves Tier 3 by 5 to 6 points of chance. Provoked gains 0.07 a Boon; Cheap Distraction's lock 0.3 a Boon [judgment on the lock's worth].
- **A round, same supply:** +0.4 dealt, +0.0 to +0.2 kept off. On the index: +3 (Get Under Its Skin), +4 (Cheap Distraction).
- **A Doomed repeat keeps its dice:** Doomed is not a Bane, so a Doomed Basic Attack with 1 Boon deals 8.5 with the die (5.5 without).
- **A Bane costs the same 3.6** when it cancels a Boon on that Action. On a Longsword Basic Attack a Bane costs 0.9. So Pressed, Taunted and cover hurt this class four times as much as another. The old engine had this too (3.0).

## 3. Are Boons too valuable now?

### 3a. Buying them with your own AP: no

| 1 AP (2 for Charge) | Worth to the Scoundrel under C | Against | Old engine |
|---|---:|---|---:|
| Needling Word (Power +1, Appeal DC 12) | 5.5 + 72% × 3.6 = **8.1** | a first Basic Attack, 7.5 | 7.7 |
| ... Appeal DC 11 / 13 / 14 | 8.6 / 7.6 / 7.0 | 7.5 | |
| ... a Strained target (2 Boons) | 10.7 | 7.5 | 9.8 |
| Feint (Mind +1, Mind DC 12) | 0.99 Boons × 3.6 = **3.6** | a Doomed Basic Attack, 5.1 | 3.0 |
| Demoralize, a new foe (Appeal +2) | 5.1 for you, and every ally's attacks | 5.1 | 4.4 |
| Trip (+1 against DC 12) | about 4.1, the foe must Stand, allies' melee | 5.1 | 3.6 |
| Charge, on a turn you must move anyway | the Basic Attack 11.0 in place of 7.5: **+3.5, free** | Advance, then attack | +3.0 |

[computed; the Attribute DCs are my assumption: Chapter 14 gives no default.]

- **Needling Word** is ahead of a Basic Attack by 0.6 when the target's Appeal DC is one under its Armor Defense, level when they are equal, behind when it is higher. That is a choice by target, not a button.
- **Feint** still loses 1.5 to a Doomed Basic Attack. Needling Word and Feint and the Hallmark (21.3) lose to Needling Word, the Hallmark and a Doomed Basic Attack (22.8).
- **Charge** is the free Boon on a moving turn: Charge, then the Hallmark deals 20.7 against 17.1 for Advance, the Hallmark, a Basic Attack. It fits "moving around". It needs 3 squares in a straight line.
- **The turn now** (dealt, no flank / flank): Needling Word, the Hallmark, a Doomed Basic Attack 22.8 / 26.9. The Hallmark, a Basic Attack, a Doomed Basic Attack 22.2 / 26.8. Level; no best opening.
- **With ordinary play and no help, the Dirty Fighting Action has about 1.0 to 1.2 Boons a round** (the flank half the time, Needling Word, Charge, Take the Opening's own) [judgment on the flank and Charge; the rest computed].

### 3b. A party that feeds it: the slope is the thing to watch

**What 1 Boon is worth, by who gets it** [computed]:

| Receiver | +1 Boon on one roll |
|---|---:|
| A Hunting Bow Basic Attack | 0.4 |
| A Dagger Basic Attack, no engine | 0.5 |
| Quick Shots | 0.6 |
| A Longsword Basic Attack; Binding Light | 0.9 |
| **The Scoundrel's Dirty Fighting Action** | **3.6** |

- A Boon on one roll ("your next attack has 1 Boon", a Support Boon) is worth 4 to 8 times more on the Scoundrel than on anyone else.
- A Boon on every attack against a target (Vulnerable 1, Prone) is 4.6 a turn for the Scoundrel and 2.7 for a Longsword Paladin: 1.7 times.
- It is linear: the fourth Boon is worth what the first is (3.5 to 3.6 each). Nothing tapers before the cap.

**The index by Boons on the Dirty Fighting Action every round** (no Gang Up counted; ×1.5; Get Under Its Skin + Take the Opening / Cheap Distraction + Heckle) [computed on the same assumptions]:

| Boons a round on that Action | Old engine | **C** |
|---:|---|---|
| 0 | 134 / 153 | **136 / 154** |
| 1 | 146 / 170 | **151 / 177** |
| 2 | 163 / 187 | **172 / 200** |
| 3 | 180 / 204 | **193 / 223** |
| 4 (the cap) | 197 / 221 | **213 / 246** |

- **About +21 a Boon** (the old engine: +17). At about one Boon a round the kit is where the table in section 0 puts it. At two a round it is 20 to 30 over. At the cap it is 70 to 80 over.
- **In damage:** a standing turn is 22.2 with no Boon, 36.5 with 4 Boons on the Hallmark only, 40.7 with 4 on every Action. The Longsword Paladin's is 31.0, and 41.7 with 4 Boons on every Action. So the cap bounds the fully fed Scoundrel at about a fed heavy-weapon turn. The index looks worse than the damage because the Dagger's seat is small.
- **What it takes to feed it:** three outside Boons every round. The core rules already offer some to any party: an ally's Demoralize (Vulnerable 1 or 2, once a creature), Trip (Prone), Grabbed (Vulnerable 1), a flank. Named Boons count up to 2 a name (Field: the flank and Prone; Support: 2), then 4 in all.
- **The rule this gives for every future card:** a Boon handed to an ally is worth about 3.6 damage (12 card points on the Dagger's seat) whenever a Scoundrel can be the ally. A class that hands out Boons has to be priced with the Scoundrel as the receiver, not at 0.4 to 0.9.

### 3c. The cap of 4

- At most 4 Boons count, so at most 4 dice: +12 of dice and +2.3 from the Boons themselves on one Action a round [computed].
- Low Blow can add a second set on another creature that is Bloodied or Strained, with that roll's own Boons. Never twice on one creature.
- "For each Boon that counts on its roll (after cancelling and the caps)" is exact. No gap found in the wording there.

## 4. Gang Up's sensitivity under C

Like for like, ×1.5, the four builds in the table's order [computed; the share is the unknown]:

| Gang Up's Boon is there | C | Old engine |
|---|---|---|
| never (no other melee PC) | 136 / 143 / 146 / 154 | 129 / 143 / 140 / 153 |
| a quarter of the time | 142 / 149 / 153 / 160 | 135 / 148 / 145 / 158 |
| half (the table) | 147 / 155 / 158 / 167 | 140 / 152 / 150 / 163 |
| three quarters | 151 / 161 / 163 / 173 | 145 / 157 / 155 / 168 |
| always | 155 / 167 / 168 / 179 | 150 / 162 / 160 / 172 |

- **About +5 a quarter,** +11 at half: the same size as before.
- **The lone Scoundrel is better off than yesterday:** Take the Opening's own Boon gives the engine something with no flank (136 against 129). With best play and Charge it is 140 to 160 with no flank at all.
- The party still moves this class by about 20 points from "no melee ally" to "always flanking". No other class swings like that.

## 5. Hot and cold now

### 5.1 Take the Opening: fixed
- A use is 5.6 with its Boon, 8.6 when the round's Dirty Fighting is unused, 12.0 with a flank on top. On average about **8.1** (was 5.2) [computed; the mix judgment]. The AP it costs is worth 5.1 to 7.5.
- It now adds +3 to its builds (was −1). 27 card points a use.

### 5.2 The Reactions: about level now
- At ×1.5 Heckle is still ahead, by 8 to 9 (was 12 to 13). At ×1 Take the Opening is ahead by 6.
- Which is bigger now depends only on how much damage kept off is worth. That is a fair pair.
- Heckle did not change. The Heckle builds' excess (155 and 167) is Heckle's, not C's. Lucas watches it.

### 5.3 The 3 AP Versions: twice what they were, still under an AP
- **Get Under Its Skin:** a Standard's turn against you with 1 Bane on every Strike falls by 2.1 (moving) to 2.8 (standing) [computed on the rank defaults]. If it attacks you 70% of the time: **1.5 to 2.0 kept off** [judgment] (the old line: 0.9).
- **Cheap Distraction:** two plain allies' next attacks, 0.4 to 0.9 each: **about 1.3** [computed a Boon; two allies judgment]. Each ally who reads Boons (a second Scoundrel): 3.6.
- The third AP otherwise deals 5.1 (a Doomed Basic Attack). So neither is taken against one Standard in a plain party.
- They are worth their AP when the foe's turn is about twice a Standard's (Get Under Its Skin), or when one ally turns Boons into damage (Cheap Distraction). That is a real "sometimes", which is what a Version is for. No fix proposed.

### 5.4 Cheap Distraction's lock lands more often under C
- Kept Boons raise its Tier 3: 27% with none, 32% with one, 37% with two, 49% with four [computed].
- So Staggered (Round) comes about a fifth more often with the first Boon, and more with each one, where the old engine left it at 27%.
- It widens the gap to Get Under Its Skin from 10 to 11 at the usual supply, and to about 20 when fed. Already on the watch list; this is one more reason.

### 5.5 Needling Word's Strained line is the kit's best AP when it is on
- 2 Boons are 7.2 under C: the card is 10.7 for 1 AP against a Basic Attack's 7.5 (36 card points of 25).
- A threshold line is meant to pay. One thing to carry forward: under C any line on a Scoundrel card that says "1 Boon" is worth about 12 card points, not 2.

### 5.6 Two wording points on C (least ambiguity)
- **"Once per round, when you use a [Weapon] Action":** say that the player chooses the Action ("you can"), and when: before the roll or after it. If it must be the first [Weapon] Action of the round, a turn that starts with no Boon wastes it.
- **Several targets:** a later [Weapon] Action that rolls against several creatures has different Boons against each. The Feature should say whose Boons are counted and who takes the dice (for example "one target of the Action"). No level 1 card needs it yet.

### 5.7 Nothing else moved
- The two Hallmark Actions with no Boon, Heckle, Low Blow (about +0.6 a round), the chassis: as yesterday.
- The two Features together, with what they add to the other cards: +14 (a Heckle build) to +20 (a Take the Opening build) on the index at the usual supply (was about +11) [computed against the same kit with no dice and no flank].

## 6. Fixes for C, each priced (only if Lucas wants one)

C is +3. The kit is a little over in all, and the slope is steep. Each fix below changes one of the two.

| Dirty Fighting's line | A die is worth | Get Under Its Skin with 1 / 2 / 4 Boons | The four builds, like for like, ×1.5 | Fed 2 a round | Fed 4 (the cap) |
|---|---|---|---|---:|---:|
| The old engine, with today's other fixes | 3.0, the Boon lost | 12.6 / 15.6 / 21.6 | 144 / 152 / 154 / 163 | 163 | 197 |
| **C as decided:** [R] 1d4! a Boon | 3.0 | 13.2 / 16.8 / 23.9 | **147 / 155 / 158 / 167** | 172 | 213 |
| **A. Plain [R] 1d4 a Boon** (no explosion) | 2.5 | 12.7 / 15.8 / 21.9 | 144 / 153 / 156 / 165 | 166 | 201 |
| **B. Dice only on a Tier 2 or 3** | 2.3 to 2.8 | 12.6 / 15.8 / 22.9 | 143 / 152 / 155 / 164 | 165 | 207 |
| **C. At most 3 dice** | 3.0 | 13.2 / 16.8 / 20.9 | 147 / 155 / 158 / 167 | 172 | 196 |
| **D. At most 2 dice** | 3.0 | 13.2 / 16.8 / 17.9 | 147 / 155 / 158 / 167 | 172 | 179 |
| **E. A die for every 2 Boons** (rounded up) | 3.0 | 13.2 / 13.8 / 17.9 | 145 / 155 / 157 / 167 | 155 | 179 |
| **F. A die for each Boon past the first** | 3.0 | 10.2 / 13.8 / 20.9 | 133 / 144 / 144 / 155 | 152 | 193 |

[computed. "Fed" is Get Under Its Skin + Take the Opening with that many Boons on the Action every round and no Gang Up.]

- **A. Plain 1d4** is the smallest: one character. It takes back exactly what C added (144 / 153 / 156 / 165 is the old engine's row). It does little to the ceiling (201). Get Under Its Skin's own [R] dice are already plain, so it reads as the class's die.
- **B. Tier 2 or 3 only** is the same size as A at the usual supply and almost nothing at the cap, because Boons make a Tier 1 rare. It adds a turn where the Boons bought nothing, and it hits the Doomed repeats hardest. Not my pick.
- **C and D. A cap on the dice** change nothing at 0 to 2 Boons, which is nearly every turn of ordinary play. They only bound the fed case: 196 or 179 in place of 213. D also makes the third and fourth Boon worth 0.5 each to the Scoundrel, like anyone's.
- **E** taxes the two-Boon turn that Needling Word and a flank make (−17 there) to reach the same ceiling as D. D is cleaner.
- **F** overshoots: −14, under yesterday's kit. The first Boon, Gang Up's, would bring no die, so the class's steady income goes.

**My read.**
- If the level is the worry: **A**. It puts the Take the Opening builds at 144 and 156.
- If the fed case is the worry: **D** (or C for a lighter hand). It costs nothing in ordinary play.
- **My pick: neither yet.** C is +3 inside a ±10 ruler. The slope only bites once something hands out Boons freely, and no such card exists to measure. Keep C as decided, write down "a Boon to an ally is priced at 3.6 with a Scoundrel in the party" for every later card, and take D the day a Boon-giver makes it matter.

## 7. Assumptions and how far they move the totals

Like for like, C, ×1.5, the four builds in the table's order (147 / 155 / 158 / 167):

| What moves | Becomes |
|---|---|
| Take the Opening used 0.5 a round (not 0.35) | 148 / 155 / 160 / 167 |
| ... 0.7 a round | 150 / 155 / 161 / 167 |
| The Hallmark's target already hurt on 15% of uses | 146 / 155 / 155 / 164 |
| ... on 50% of uses | 149 / 157 / 162 / 170 |
| The Reaction used half as often | 145 / 149 / 157 / 161 |
| The Reaction never used | 144 / 144 / 155 / 155 |
| Charge possible on 30% / 90% of moving turns (best play) | 149 / 160 / 161 / 170 to 154 / 166 / 164 / 174 |

- **Judgment, not measured:** Gang Up's 50%; the Reactions' use; the hurt shares; every kept-off value; half the turns need a move; Charge on 60% of those; two allies attack Cheap Distraction's target in a round; the foe attacks you 70% of the time after Get Under Its Skin.
- **The Attribute DCs** (Appeal 12, Mind 12) are my assumption. Needling Word is shown at 11 to 14.
- **The Standard's damage** is Chapter 14's rank default. The kept-off numbers scale with it.
- **Not run:** the SIM (it has no Boon source but Flanking and none of this class's cards).
- **The Paladin's and the Archer's rows** are yesterday's. Charge would add about 1 to the Paladin and nothing to the Archer.
