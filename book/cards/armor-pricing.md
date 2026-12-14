# Armor, Pass 2: the passives and drawbacks priced

**What this is (2026-12-14):** a price for every armor passive and drawback of `armor-redesign.md`, Pass 2 ("The lists so far" and the decisions after it), to check decision C: "a heavier category has bigger passives and bigger drawbacks, and the worth after drawbacks is even." Nothing here changes a rule or a card. Options only; Lucas decides.

**The Ruler:** the live deterministic Ruler, `book/ruler/core/` at commit `7a2fc5cf` (`node book/ruler/test.mjs`: ALL PASSED). Roll odds are exact, from `calc.mjs tierProbs` through `core/dice.mjs rollOdds`. The frozen SIM was not used.

**Tags:** [Ruler] a Ruler number; [calc] exact roll math on the Standard's own attacks; [judgment] a stated frequency times a [calc] or [Ruler] size; [not priced] a blind spot (never a 0).

## The measure and the assumptions

**Unit: Health a round (H/r)**, kept or dealt, for one PC in a normal fight of about 3 rounds against Standards. Damage kept and damage dealt count 1 for 1.

| Anchor | Value | Source |
|---|---|---|
| The Standard | Armor Defense 13, Ward Defense 13, Health 50, Mod +2, Speed 5, 17 damage a turn at the table | [Ruler] `npc --rank standard` |
| Its paper turn against Armor Defense 13 | 2 AP Round Action (15 / 23.5) 13.11 + Basic attack (7 / 14) 6.93 = 20.03 | [calc] |
| Paper to table | × 0.85 (17 / 20.03) | [Ruler] |
| Incoming on one PC | 3 Standards for 4 PCs = 0.75 Standard turns = 1.5 attack Actions, 1.08 of them hits, 12.75 H/r | [Ruler] + [calc] |
| A PC the enemy focuses (front line) | × 1.5 | [judgment] |
| +1 Armor Defense, for scale | 1.3 H/r (20.03 → 17.97 a turn) | [calc] |
| Wearing no armor (Armor Defense −2), for scale | −2.9 H/r | [calc] |
| 1 AP | about 6 H/r dealt (a PC's 4 AP turn, about 25 on paper; a Doomed repeat Basic Attack with a Longsword is 7.0) | [Ruler] `card "Basic Attack"` |
| 1 Speed | 5% of a Standard's worth (the CV table's Speed step) = about 0.9 H/r (range 0.6 to 1.25) | [Ruler] `CV_STEP_PCT.speed` |

**Frequencies across the whole game (all [judgment], none counted from today's creatures):**

- Of all damaging hits: Slash 25%, Pierce 25%, Blunt 20% (Collision and falls included), every other subtype 30%.
- 75% of the damage aimed at a PC comes from [Strike] Actions; 65% of attack Actions are Melee.
- A Melee Action against a PC has Flanking's Boon 25% of the time (35% on a front-line PC).
- 1 enemy Action in 5 carries Forced Movement.
- A PC is knocked Prone once in 2 to 3 fights; Immobilized or Grabbed once in 3 to 4 fights; takes a Lingering once in 2 fights.
- Creatures smaller than the PC that Grab, Trip, Haul or Relocate: rare (a Medium PC only stops Small and smaller ones; a Medium grabber is not stopped).
- An enemy Feints against a given PC in about 1 fight of 6.

Every price below is small beside the 12.75 H/r a PC takes: the whole armor layer moves a PC by about ±1 H/r (under 8%), except the Surge costs.

## Light (no drawback)

| Passive | H/r | Tag | Why |
|---|---|---|---|
| The Evade Action can enter Difficult Terrain | 0.15 | [judgment] | Only the Evade Action, only on maps with Difficult Terrain, and an Evade can already become an Advance; it saves a Reaction now and then. |
| When you Stand, you Evade 1 | 0.2 | [judgment] | A free 1 AP Evade (about 2 H) each time you were Prone: 0.1 to 0.15 times a round; a little more with Drop Prone. |
| When you Break Free with a Tier 3, you Evade 1 | 0.03 | [calc] + [judgment] | Tier 3 on a Check at +2 against DC 13 is 27%; Immobilized once in 3 to 4 fights. Almost never happens. |
| While you aren't Engaged, your Speed is 1 higher | 0.6 | [Ruler] + [judgment] | A Speed step is 0.9; unengaged for about two thirds of the moves that matter. |
| Your Shake Off gains 1 Boon | 0.05 | [calc] + [judgment] | 1 Boon moves Tier 1 from 28% to 22% and Tier 3 from 27% to 32%: about 0.3 H a use, 1 use in 2 fights. |

Weakest 0.03 · median 0.15 · strongest 0.6.

## Medium (Surge −1 to start; 1 Bane on Stealth)

| Passive | H/r | Tag | Why |
|---|---|---|---|
| Resistance 1, Blunt or Pierce | 0.3 | [calc] + [judgment] | 1 off each hit of the subtype: 1.08 hits × 25% (Pierce) or 20% plus Collision (Blunt). A weapon with two subtypes strikes around it. 0.4 on a focused PC. |
| Flanking's Field Boon against you is 1 lower | 0.3 | [calc] + [judgment] | 1 Boon is +2.07 on a Standard's paper turn (22.10 against 20.03), about 1.0 an Action; 1.5 Actions × 65% Melee × 25% flanked × 0.85. 0.5 on a front-line PC. Lucas's "a situational +1 Defense": right, about a quarter of one. |
| Your Break Free gains 1 Boon | 0.07 | [calc] + [judgment] | Tier 1 from 28% to 22%: 6% of a lost AP and another turn held, once in 3 to 4 fights. |
| A Feint against you takes 1 Bane | 0.03 | [judgment] | Feint is rare for enemies, and 1 Bane moves its result by about 6 points. |
| The gorget (while Grabbed, others gain no Boon from your Vulnerable) | 0.1 | [calc] + [judgment] | When it applies, about 1 H an enemy Action (1 Boon), 2 Actions a round; Grabbed once in 4 fights. |
| Your armor's Stealth Bane doesn't apply to Hide | 0.2 for a PC that Hides in fights; [not priced] outside | [calc] + [judgment] | It only refunds the drawback: 1 Bane costs 7 points of Hide (28% → 35% Tier 1), each a Favored Strike lost (Longsword 15.4 against 11.2). Nothing in a fight for a PC that never Hides. |

Weakest 0.03 · median 0.1 to 0.2 · strongest 0.3.

## Heavy (built in: Resistance Slash 1; Surge −1 to start and +1 on the first spell each turn; Speed −1; 1 Bane on Stealth; 1 Bane on Athletics to climb and swim)

The record says "Heavy (9)" and lists these 8.

| Passive | H/r | Tag | Why |
|---|---|---|---|
| **Built in:** Resistance Slash 1 | 0.3 | [calc] + [judgment] | As Medium's; 0.4 on the front line, where Heavy stands. |
| Steadiness +1 | 0.45 | [judgment] | 0.2 landed Forced Movements a round, each 1 square shorter: 1 to 2 Collision damage and a held position (about 2 H); it also cancels Bloodied's −1. 0.7 on the front line. |
| While you're Prone, Strikes against you are Doomed, and so are yours | 0.9 on average; **up to 6 to 9 in the right fight** | [calc] + [judgment] | See "The Prone line" below. |
| Enemies can't move through your space, even Bloodied; a Tumble across it is Doomed | 0.2 | [judgment] | Only at a chokepoint, only once you're Bloodied or facing a Tumbler (Doomed takes a Check's Tier 1 from 28% to 57%). The value is positional: the Ruler has no map. |
| For Grab, 1 Size Rank higher | 0.05 | [judgment] | Stops only a grabber smaller than you (the Requirement allows a target 1 Size Rank higher), so a Medium creature still Grabs a Medium or Small PC. |
| For Trip, 1 Size Rank higher | 0.05 | [judgment] | The same. |
| For Haul and Relocate, 1 Size Rank higher | 0.03 | [judgment] | The same, on rarer Actions. |
| Your Bulky doesn't apply when you Charge | 0.2 | [Ruler] + [judgment] | A Speed step (0.9) on the one turn in 4 or 5 a melee PC Charges. |
| Your Fists need no free hand | 0.05 | [Ruler] + [judgment] | Fists deal about 4.0 an AP at Defense 13, under a Doomed repeat with a Longsword (7.0); the gain is a Blunt option against a Resistance. |

Weakest 0.03 · median 0.13 · strongest 0.9 (Steadiness second, 0.45).

### The Prone line, with care

Rules used: Prone gives Melee Actions against you 1 Field Boon and Ranged ones 1 Field Bane; Drop Prone 1 AP, Stand 1 AP; a Doomed roll has no Doubles, so almost no Criticals.

| A Standard's paper turn against you (Armor Defense 13) | Damage | Change |
|---|---|---|
| You stand | 20.03 | |
| Prone, without the pick, Melee (1 Boon) | 22.10 | +10% |
| Prone, without the pick, Ranged (1 Bane) | 17.97 | −10% |
| **Prone with the pick, Melee (Doomed, 1 Boon)** | 12.78 | **−36%** |
| **Prone with the pick, Ranged (Doomed, 1 Bane)** | 8.51 | **−58%** |

At Armor Defense 14: −41% and −63%. All [calc]. Only [Strike] Actions count (75% of the damage, by the assumption), so one Standard turn spent on you loses **5.4 H (Melee) or 8.6 H (Ranged)**.

**What it costs you** ([Ruler], Basic Attack at Defense 13): a Prone melee Strike with a Longsword falls from 11.19 to 6.2 (−45%; Doomed and Prone's Bane; Tier 1 still deals 1d4!); a Prone bow Strike from 6.5 to 4.6 (−30%; no Bane). You can only Crawl.

| Tactic | Cost a round | It pays when |
|---|---|---|
| **Drop at the end of your turn, Stand at the start** (your own Strikes are never Doomed) | 2 AP: about 12 to 14 H dealt, or 4 Guard if those AP were going unused | Against attacking instead: 2.6 Standards striking you in Melee, or 1.6 at range. **Against keeping the AP for Guard: 0.75 Standards in Melee, 0.5 at range, so nearly always.** |
| **Stay down, melee PC** | about 11 H dealt (45% of your Strikes), and you don't move | 2.0 Standards on you in Melee, 1.3 at range. A turtle in melee is a bad trade unless you are the focus, and the enemy can walk away. |
| **Stay down, ranged PC in Heavy** | about 5 H dealt (30%) | 0.9 Standards in Melee, **0.6 at range: almost every fight with archers.** |
| **Stay down, a caster whose spells aren't [Strike] Actions** (Save spells) | nothing | Always (the Surge costs are the only brake). |

**Reading:** against melee it is a fair, narrow tool (a focused front-liner's panic button, and a turned penalty when an enemy knocks you Prone). **Against ranged enemies it is the strongest defensive line in the game so far** (−58% of their Strikes for 2 AP a round, or for a ranged PC, for 30% of its own damage). Its counters: Save Actions and areas, a Favored source (Favored and Doomed make a normal roll), and leaving the Prone creature behind. Average price 0.9 H/r (used about 3 rounds in 10, about 3 H net); the ceiling is what to watch in playtest, not the average.

## The drawbacks

| Drawback | Non-caster | Caster | Tag |
|---|---|---|---|
| Light: none | 0 | 0 | |
| Medium: Surge −1 to start | 0 today ("only spells spend it for now"); [not priced] if other classes come to spend Surge | **−1.3**: one Surge of the 3 a 3-round fight gives (start 1, +1 on rounds 2 and 3), a Surge worth about 4 H (a printed +1 Surge line adds a second target or a Lingering 1d4); at Escalation 1 no Surge spending in round 1 | [judgment] on the spell cards (placeholders) |
| Heavy: Surge −1 to start, +1 on the first spell each turn | 0 today; [not priced] as above | **−4 to −7 (about −5.5)**: at Momentum 0 no spell at all in round 1 (magic-design decision 89), about −10 after falling back on a weapon; then each round's Surge pays the tax, so nothing is ever left for an Overcast step or a Surge line (about −12 a fight). −4 with Momentum | [judgment] |
| Heavy: Speed −1 | **−0.9** (range −0.6 to −1.25); less for a PC that stands and shoots | −0.9 | [Ruler] CV Speed step |
| Medium and Heavy: 1 Bane on Stealth | 0 in a fight for a PC that never Hides; **−0.2** for one that does; outside a fight [not priced] (loose by design, small) | the same | [calc] + [judgment] |
| Heavy: 1 Bane on Athletics to climb and swim | [not priced]; under 0.05 in a fight (7 points on a rare Check) | the same | [judgment] |

## The verdict on C

Net = pick + built in − drawbacks, in H/r, for a PC that doesn't Hide.

| | Weakest pick | Median pick | Strongest pick | Net, non-caster (median / strongest) | Net, caster (median / strongest) |
|---|---|---|---|---|---|
| **Light** | 0.03 | 0.15 | 0.6 | **+0.15 / +0.6** | +0.15 / +0.6 |
| **Medium** | 0.03 | 0.15 | 0.3 | **+0.15 / +0.3** | −1.15 / −1.0 |
| **Heavy** (0.3 built in) | 0.03 | 0.13 | 0.9 (0.45 without the Prone line) | **−0.45 / +0.3** (Steadiness: −0.15) | about −6 / −5.3 |

1. **"Bigger drawbacks": holds.** 0, then 0 to −0.2 (−1.3 for a caster), then −0.9 (about −6.4 for a caster).
2. **"Bigger passives": half holds.** Heavy's top is the biggest and it has the built-in Resistance, but Medium's best pick (0.3) is smaller than Light's (0.6), and all three medians are the same (about 0.15).
3. **"Even after drawbacks", non-casters: close for Light and Medium, Heavy about 0.5 H/r behind** on every pick but the Prone line. All of it is inside the margin (0.5 H/r is 4% of what a PC takes a round), so C holds roughly; if anything Heavy's Speed −1 is not paid back.
4. **"Even after drawbacks", casters: does not hold, by a factor of 5 to 10.** The Surge costs dwarf every passive: for a caster the categories are a gate (Light only), not a trade. This comes from magic's decisions 80 and 89, not from the lists; no pick can repair it, and it may be what is wanted.
5. **Inside each list the spread is wider than between categories** (0.03 to 0.6, 0.03 to 0.3, 0.03 to 0.9): the real balance question is the picks, not the categories.

## Outliers, and one knob each (options only)

| Pick | Problem | One knob |
|---|---|---|
| Heavy: the Prone line | Too strong at its ceiling: −58% of ranged Strikes; near free for a Prone archer or Save caster | "Melee Strikes against you are Doomed" (Ranged keep only Prone's Bane); or "and so are your Actions that roll" (closes the archer and the caster); or Drop Prone 2 AP |
| Heavy: the three Size Rank lines (0.03 to 0.05 each) | Too weak: each stops only smaller creatures | One pick: "For Grab, Trip, Haul and Relocate, you count as 1 Size Rank higher" (about 0.13); the list becomes 6 |
| Heavy: Fists need no free hand (0.05) | Too weak | Add "and your Fists threaten" (drops Non-threatening for Flanking), or fold it into another pick |
| Heavy, as a category | Speed −1 (0.9) outweighs Resistance Slash 1 (0.3) plus a median pick | Built-in Resistance Slash 2 (about 0.55); or leave it and let the Prone line and Steadiness carry Heavy |
| Light: Break Free Tier 3, Evade 1 (0.03) | Too weak (Lucas cut it from Tier 2 or 3) | Fold it into the Stand line: "When you Stand or Break Free, you Evade 1" (about 0.3) |
| Light: Shake Off gains 1 Boon (0.05) | Too weak | "Your Shake Off and Break Free gain 1 Boon" (about 0.12), or 2 Boons on Shake Off |
| Light: Speed +1 while not Engaged (0.6) | Strong for its list (4 times the median), not for the game | Leave it (it is Light's number); if it crowds the others: "on your first Advance each turn" |
| Medium: a Feint against you takes 1 Bane (0.03) | Too weak | "A Feint or a Tumble against you takes 1 Bane", or merge with the gorget |
| Medium: Break Free gains 1 Boon (0.07) | Weak | 2 Boons, or merge with the gorget (one "against holds" pick, about 0.17) |
| Medium: Flanking's Boon 1 lower (0.3; 0.5 on the front line) | Fine: equal to the Resistance; Lucas's worry isn't borne out at these frequencies | Leave it; watch it on a front-line PC |
| Medium, as a category | Its best pick is under Light's best | Nothing needed for a non-caster (nets are even); for "bigger passives" to read true, Resistance 2 on the Medium pick (about 0.55) |
| The Surge costs (casters) | 5 to 10 times any passive | Not an armor knob: magic's decisions 80 and 89 |

## What the Ruler can't price

It has no map and no positions: the Evade, Stand, space, Charge and Size Rank lines, Steadiness, and every frequency above are [judgment]. The Ruler supplied the Standard, the roll odds, the Basic Attack numbers and the Speed step. The spell cards are placeholders, so a Surge's worth (about 4 H) is the softest number here. Out-of-combat costs (Stealth, Athletics) are [not priced].
