# Batch 5: rank 1 spells, second half (Sustained, Overreach, Reactions)

Cards: `book/cards/stage0/spells.json` at HEAD. Reference numbers: Modifier +2 against Defense 13 (28 / 45 / 27%), a Save at +1 against DC 13 (35 / 42 / 23%), a Standard's Basic (0 / 7 / 14, average 6.9) and 2 AP Round Action (0 / 15 / 23, average 13.0). An AP is worth about 3 damage (Chapter 14).

## 1. Verdict

| Spell | Verdict | Worth against its cost |
|---|---|---|
| Wind Ward | Fix (small) | One shooter's Round Action and Basic lose 1.3 + 0.7, plus an Evade 1 (57% × 2 = 1.1): 3.2 for 1 AP a round. Fair; 0 with no shooter. |
| Root Anchor | Keep | 2 AP gives Guard 3 twice (cast, next turn's start), then 3 per AP. Fair to good. |
| Briar Snare | Fix (small) | Each creature leaving: 35% × (3 damage + 3 for the AP) + 42% × 3 = 3.3. Pays for 2 AP with two creatures. |
| Slipstream | Fix (small) | Fair on an Advance, too much on an Evade (finding 3). |
| Grave Toll | Fix (small) | 5.6 + 0.6 (Winded) = 6.2 for 2 AP: low. |
| False Omen | Ask Lucas | 6.3 + 77% × 2.1 (Daunted) = 7.9 for 2 AP. |
| Stone Aegis | Keep | 1R + 1 Surge stops 4.4 (Tier 2 Basic) to 5. |
| Spell Snag | Ask Lucas | Against a one-target 2 AP spell: 27% × 13 + 45% × 2.7 + 28% × 1.3 = 5.1 for 2R + 1 Surge. |
| Death's Reprieve | Fix (wording) | 8 for 2R + 1 Surge: 4 per R, but it can stop a Down. |
| Mirror Flicker | **Rework** | 0.8 to 1.5 for 2R + 1 Surge (finding 1). |

## 2. Findings, worst first

**1. WRONG: Mirror Flicker's Tier 1 no longer does what it is for** (`spells.json:1076`). "The target must Evade 1 into an unoccupied space they can move into [...] If they can't, or if no target of the Strike remains within its Distance and Line of Effect, the Strike is disrupted; otherwise the Strike takes 2 Banes".

Commit 71d8e1af removed "of your choice", so the enemy now picks the square. A melee enemy steps to another square next to the victim and strikes. They can also step into a flank, so the worst result of the Save can help them.

| On a Standard's Strike | Basic | Round Action |
|---|---:|---:|
| Today (the enemy finds a square) | 0.8 | 1.5 |
| Caster's choice, melee enemy (Strike disrupted) | 2.7 | 5.1 |
| Heckle (2R, **no Surge, no Save**): Doomed | doesn't answer it | 6.0, + Riled 1 |

Fix, Tier 1: "The target must Evade 1 into an unoccupied square of your choice that they can enter (not Hazardous Terrain or a Deadly Hazard). If there is none, if they can't Evade (Prone, Immobilized), or if no target of the Strike is still within its Distance and Line of Effect, the Strike is disrupted; otherwise the Strike takes 2 Banes (Pressure)."

**2. WRONG (record): Spell Snag and the Counter rule overturn a decision, and no record says so.** `book/magic-design.md:135`, decision 99: "**The base rule until then: no counter.** [...] a spell that has begun happens", with counters to come as "a Talent tree". `book/decided.md:15` still says "Nothing counters a casting: a counterspell is a Talent [99]". Commit a65f1561 lets any caster with Astral 1 and Abjuration 1 cancel a casting, and changes neither file. Question 1.

**3. WRONG (price): Slipstream turns a 1 AP Evade into Evade 3.** "Once per movement, [...] they gain 2 extra squares of movement for that movement." An Evade is a movement. The Evade Action costs 1 AP for 1 square and 2 AP for half your Speed (3 at Speed 6), so each creature that evades down the Line saves 1 AP, every turn. (`spells.json:713`)

Fix: "While sustained, moving from one square of the Line into the next upwind square is Difficult Terrain. Once per movement, when a creature moves from one square of the Line into the next downwind square, they gain 2 extra squares for that movement (1 if it is an Evade), even past their Speed."

**4. WRONG (claim): "Tune [...] from Ruler pass" (76f26bf2) is only partly backed by the Ruler.**
- **Grave Toll:** the average did not move: 5.58 before and after at a +1 Save (each Tier keeps 8 / 5 / 3); only the spread is smaller.
- **False Omen:** 5.58 to 6.34, a real 14% rise.
- **Wind Ward and Root Anchor:** the Ruler prints "Unread: no one has read its words" and gives no price. By hand, both changes are right: Wind Ward returned 3.2 for 2 AP, Root Anchor 2 per AP.

**5. POLISH (price): Grave Toll is weak beside False Omen, and its stretch is almost nothing.** 6.2 against 7.9, at the same cost. The stretch, "on a Tier 1, [...] Winded 2 (1 round) instead of Winded 1", is worth 35% × 0.75 = 0.26 for 1 Surge.

Fix: Tier 1 "[V] 5 + 1d6! Un", Tier 2 "[V] 3 + 1d4! Un" (average 6.3); stretch "each affected creature with a Tier 1 or 2 is Winded 2 instead of Winded 1."

**6. UNCLEAR: Counter doesn't say what happens when you don't know the spell** (`10-magic.md:114`: only "if you know the spell"). Spell Snag needs a spell "that you can Counter", so a player who doesn't recognize it can't tell whether the Reaction is legal.

Fix, add: "If you don't know the spell, choose your Heighten first. If your casting's rank is still too low, the Reaction isn't used and costs nothing, and you learn only that."

**7. UNCLEAR: Wind Ward's stretch reads as if your allies take the Bane** (`spells.json:617`)**:** "you and your allies in the Aura also gain the 1 Bane (Environment) against [Ranged] Actions".

Fix: "while sustained, the target has Aura 1: [Ranged] Actions against you and your allies in the Aura also take 1 Bane (Environment)."

**8. UNCLEAR: Briar Snare, "the first time in a turn-cycle a creature tries to leave"** (`spells.json:677`) can mean one creature in all. The stretch's "without trying to leave" has no time limit.

Fix: "the first time each creature tries to leave the Area in a turn-cycle using their own movement, [...]"; stretch: "[...] for creatures that end their turn in it without having tried to leave it that turn: [...]".

**9. POLISH: Death's Reprieve's Interrupt uses the moment the table rules out.** `02-turns.md:133`: for going Down, "none: an Interrupt answers the damage ('would reach their Health Pool')".

Fix: "**Interrupt:** An Action's damage would bring the target's total damage to their Health Pool or more."

## Triggers checked

- **Stone Aegis** (damage known, before it lands): an enemy's Strike only. Its Steadiness counts before a Push.
- **Death's Reprieve** (the same moment): any Action, an ally's included; never a Lingering, a hazard, yourself or an Overreach cost.
- **Mirror Flicker** (AP paid, before the roll): also answers a Strike made as a Reaction.
- **Spell Snag** (the same moment): can answer a Reaction spell, another Spell Snag included. A disrupted spell still pays its Overreach.

**Loops: none found.** Each is Round and costs AP and Surge.

**Chapter 4 and Down:** Death's Reprieve resolves cleanly. The damage is lowered before it lands, so there is no Wound roll and no "goes Down" Trigger. The same Action's Collision can still take the ally Down.

Chance that it stops the Down (Health left equally likely to be any number the hit covers): 92% against a Basic Tier 2, 63% a Basic Tier 3, 53% a Round Tier 2, 35% a Round Tier 3. The stretch: 98, 85, 80, 52%. Stone Aegis at the same moment: 76, 39, 33, 22%.

**Overreach:** 1d6! averages 4 Nonlethal. It buys Grave Toll 6.2 for each extra enemy (allies are hit too), and False Omen 7.9 for a second target plus about 0.7. At the Ruler's 0.4 Health a point (Normal fight), one extra target returns 2.5 to 3.4 Health for 4 paid; two extra on Grave Toll return 5. A real choice.

**Good, keep:** Stone Aegis whole; Root Anchor's "solid ground"; both Overreach lines; Spell Snag doing something on every Tier.

## 3. Questions for Lucas

1. **Is Counter now a base rule, with Spell Snag open to any caster?** Decision 99 made it a Talent tree. Recommendation: keep both, and rewrite decision 99 and `decided.md:15`. A Tier 3 (27%) also wastes an Encounter or Zenith spell's use.
2. **False Omen deals [R] Ps.** Decision 105: "**False damage has no subtype:** nothing Resists it or is Weak to it". Phantom looks like that false damage renamed. Does it now carry a subtype? Recommendation: yes, and log it.
3. **Was giving the enemy the choice of square in Mirror Flicker intended?** Recommendation: no; use finding 1's text.

## 4. Unsure

- Daunted at 2.1 counts its Bane on a Standard's Round Action and Basic, not its Difficult Terrain. Winded's 0.75 is the Ruler's own "widest guess".

## 5. Not checked

Foundry behavior, Veil Wall and Arc Lightning (the other half), play on a map, and Stages above 0.
