# The 32 combat spells, priced

For the strength run (`BRIEF.md`). The 25 spells of `book/cards/stage0/spells.json`, and the seven any caster can choose that are kept in `witch.json` and `kineticist.json`, 2027-01-02. All are Path 1 and School 1, and all are At-will or Round: no Turn, Encounter or Daily spell exists to test those rows. The other cards with a School in the class files, Hexing Stare, Heartfire and Blood Bloom, are in `cards-classes.md`. Three creature spells in `bestiary.json` (Anoint in Ash, Ashfall, Censer Smoke) are in neither table.

## The method

1. **The target:** Defense 13, +1 on Saves, Health 50. The caster: +2. Save: 35 / 42 / 23%. Attack: 28 / 45 / 27%, a Critical 4.5%.
2. **Damage is exact,** from the Ruler, misses counted. Everything else is a model or a guess, and says so.
3. **The unit** is full Basic Attacks, one for each AP. 6.8 (Recurve Bow) at 8 squares or more; 8.5 (Arming Sword) adjacent; **7.6, halfway, for 2 to 6 squares.** That choice moves a ratio by about 12% each way.
4. **An Area or several** is two creatures (the logs say 1.7 a use). Hits after the first are a range, and a guess.
5. **Least** takes the lower of the book's price and the Ruler's low. **Middle** takes the book's price (Chapter 14). **Most** takes the Ruler's high, with every good thing at once: a ceiling, never a typical use.
6. **R-middle** is the same sum with the middle of the Ruler's range (geometric, Normal fight) in place of the book's price. It is shown where it differs.
7. **What the book has no price for** is put on its scale, which sits at about half the Ruler's middle: Pressed 1 and Daunted 1.5, Winded 1 0.75, Pushed 1 1.5, an Evade 2 (the last three: the Ruler's own guesses, `prices.json`).
8. **Damage kept off an ally** is 1 for 1. The Ruler's model says 1 Health saved is like 2.5 damage dealt in a Normal fight; the ratio on that scale is given apart.
9. **"Ranged"** means the [Ranged] trait: Doomed while Engaged, 1 Bane if the target is Engaged with an ally. A spell without it has neither problem. The bow has the same two, so this isn't added to the number.
10. **A printed Surge cost isn't taken off.** At about 3 a Surge (below), it would take 0.2 off a 2 AP ratio and 0.4 off a 1 AP one.

### The effect prices used

| Effect on a creature | Book | Ruler, Normal fight | Ruler's middle |
|---|---|---|---|
| Prone | 4 | 4.4 to 28.5 | 11.2 |
| Lingering 1d4 | 4.1 (9 for a 1d10, scaled) | 1.2 to 5.0 | 2.4 |
| Daunted, Pressed 1 | none (1.5) | 1.3 to 7.0 | 3.0 |
| 1 AP of a Standard | 3 | 3.5 to 7.2 | 5.0 |
| 1 Bane, 2 Banes on a Standard's Basic attack (7.2) | 1 a Bane | 0.8, 1.6 | |
| The same on its Round Action (13.1) | 1 a Bane | 1.3, 2.75 | |

## The table

Ratio = total divided by the unit. "Mid" is the middle with the book's prices. Sure: how far I trust the middle.

### Spells that deal damage

| Spell | Path, School | AP, Freq. | Ranged, squares | Unit | Damage | Total least / mid / most | Ratio least / **mid** / most | R-mid | Sure |
|---|---|---|---|---|---|---|---|---|---|
| Fire Bolt | Fire, Evoc. | 1, At-will | yes, 6/12/18 | 6.8 | 5.25 | 5.3 / 5.6 / 6.1 | 0.78 / **0.83** / 0.89 | 0.80 | high |
| Hoarfrost | Water, Evoc. | 1, At-will | yes, 6/12/18 | 6.8 | 5.47 (6.78 on a hampered target) | 5.5 / 5.9 / 6.8 | 0.80 / **0.86** / 1.00 | 0.86 | high |
| Earth Uppercut | Earth, Evoc. | 1, At-will | no, 4 | 7.6 | 5.19 | 5.3 / 5.7 / 10.7 | 0.70 / **0.76** / 1.40 | 0.84 | high |
| Burning Ground | Fire, Evoc. | 2, Round | no, 6 | 15.2 | 12.0 (6.0 each) | 12.0 / 15.0 / 24.0 | 0.79 / **0.99** / 1.58 | same | medium |
| Burning Ground | Fire, Evoc. | 3, Round | no, 6 | 22.8 | 12.0 (6.0 each) | 12.0 / 19.5 / 37.2 | 0.53 / **0.86** / 1.63 | same | low |
| Arc Lightning | Air, Evoc. | 2, Round | yes, 6/12/18 | 13.6 | 10.13 on two (5.88 on one) | 5.9 / 10.1 / 10.1 | 0.43 / **0.74** / 0.74 | same | high |
| Flash Flood | Water, Alt. | 2, Round | no, 6 | 15.2 | 5.30 (2.65 each) | 8.1 / 10.5 / 36.0 | 0.53 / **0.69** / 2.37 | 1.02 | low |
| Shatter Spear | Water, Evoc. | 2, Round | yes, 6/12/18 | 13.6 | 6.91, and 2.17 each behind | 6.9 / 9.1 / 11.2 | 0.51 / **0.67** / 0.83 | same | medium |
| Backdraft | Fire, Evoc. | 2, Round | no, Cone 2 | 17.0 | 8.46 (4.23 each) | 8.5 / 10.5 / 15.5 | 0.50 / **0.62** / 0.91 | same | medium |
| False Omen | Veil, Thaum. | 2, Round | no, 6 | 15.2 | 6.34 | 7.3 / 7.9 / 14.4 | 0.48 / **0.52** / 0.95 | 0.60 | medium |
| Grave Toll | Death, Evoc. | 2, Round | no, 6 | 15.2 | 6.34 | 6.3 / 6.9 / 8.3 | 0.42 / **0.45** / 0.55 | same | high |

What was added to the damage:

- **Fire Bolt:** Lingering 1d4 on a Tier 3 (27%) against a Bloodied target (10 / 33 / 60% of the time): 0 / 0.4 / 0.8.
- **Hoarfrost:** the bigger dice, 1.31 more, 0 / 30 / 100% of the time. Prone doesn't hurt it, as it does the bow.
- **Earth Uppercut:** Prone on a Tier 3 against a Bloodied target: 0.1 / 0.35 / 4.6. Ignoring Low Cover: 0 / 0.2 / 0.9. Solid ground only.
- **Burning Ground, 2 AP:** it hits as it appears. It lasts to the end of your turn two rounds on, and each creature can be hit once more: 0 / 0.5 / 2 more hits of 6. A creature that walks out pays an AP for it, unless it was moving anyway (it does in 61 to 85% of turns). Allies burn too. Casting it again ends the first.
- **Burning Ground, 3 AP:** 12 squares, not 4. Later hits 0 / 1 / 3; Difficult Terrain 0 / 1.5 / 7. On three creatures at once it deals 18.
- **Arc Lightning:** 5.88, then 72% of 5.88: a Tier 1 on the first stops it. Overreach (not Surge): three creatures and no stop, 17.6, for 4 Nonlethal [R] to you.
- **Flash Flood:** Prone 35% on each of two: 2.8 / 2.8 / 19.8. Pushed 1, 42% each: 0 / 1.3 / 2.9. A later fall in the water: 0 / 0.3 / 2 times 4. Putting out magical fire has no price. Allies are caught too.
- **Shatter Spear:** 0 / 1 / 2 creatures behind, or the wall's rebound. The shards hit allies.
- **Backdraft:** the Evade: 0 / 2 / 7 (two enemies each spend an AP to follow). Allies in the Cone burn.
- **False Omen:** Daunted 77%: 1.0 / 1.2 / 5.4. Its Difficult Terrain toward you: 0 / 0.4 / 2.7. Overreach: a second creature, for 4 to you.
- **Grave Toll:** Winded 1, 77%: 0 / 0.6 / 2.0, only if someone then asks for a Body or Instinct Save. Overreach: a 1 Emanation, 12.7 on two, for 4 to you.

### Spells that move, protect or weaken

"At 2.5" is the middle ratio if 1 Health saved were worth 2.5 damage.

| Spell | Path, School | AP, Freq., Surge | Squares | Unit | Total least / mid / most | Ratio least / **mid** / most | At 2.5 | Sure |
|---|---|---|---|---|---|---|---|---|
| Cinder Stride | Fire, Alt. | 2, Round | you | 15.2 | 5.6 / 11.1 / 23.0 | 0.37 / **0.73** / 1.51 | 1.03 | low |
| Stone Aegis | Earth, Abj. | 1R, Round, 1 Surge | 6 | 7.6 | 4.4 / 4.8 / 6.5 | 0.58 / **0.63** / 0.86 | 1.58 | high |
| Death's Reprieve | Death, Abj. | 2R, Round, 1 Surge | 10 | 13.6 | 8 / 8 and a fall / 27.6 | 0.59 / **0.59, a floor** / 2.03 | 1.47 | low |
| Brittle Frost | Water, Ench. | 1, Round | 6 | 7.6 | 1.1 / 2.8 / 9.2 | 0.14 / **0.37** / 1.21 | | low |
| Eclipse | Astral, Abj. | 2R, Round, 1 Surge | 8 | 13.6 | 2.9 / 5.1 / 10.2 | 0.21 / **0.37** / 0.75 | 0.94 | low |
| Wind Ward, each AP paid | Air, Abj. | 1, Round, [Sustained] | 6 | 7.6 | 0 / 2.5 / 8.1 | 0.00 / **0.33** / 1.07 | 0.82 | low |
| Root Anchor, the cast | Nature, Abj. | 2, Round, [Sustained] | 6 | 15.2 | 1.5 / 4.5 / 8.0 | 0.10 / **0.30** / 0.53 | 0.74 | medium |
| Briar Snare, the cast | Nature, Ench. | 2, Round, [Sustained] | 6 | 15.2 | 0 / 4.3 / 13.1 | 0.00 / **0.29** / 0.86 | | low |
| Mirror Flicker | Veil, Abj. | 2R, Round, 1 Surge | 6 | 15.2 | 1.9 / 4.2 / 6.3 | 0.12 / **0.28** / 0.41 | 0.69 | medium |
| Hollow Siphon | Death, Ench. | 1, Round | 6 | 7.6 | 0.9 / 2.0 / 3.8 | 0.12 / **0.26** / 0.49 | 0.65 | medium |

None of these has [Ranged]: all work while Engaged.

- **Cinder Stride:** the Advance 4.6 / 5.1 / 7 (an AP of yours when you must move); the Trail 2 a hit, 0 / 1.5 / 4 hits; Guard 4, 1 / 2.5 / 4 of it used; Resistance Fire 4: 0 / 0.5 / 4. If you didn't need to move, take the Advance away: 0.39.
- **Stone Aegis:** 5 off a Strike you already know lands. Only a small Basic attack (2 to 4) wastes some. Steadiness +2: 0 to 1.5.
- **Death's Reprieve:** 8 off, and you know whether it is enough before you pay. The fall it prevents costs the party 1 Momentum, a turn of that ally (16 to 25) and someone's AP to raise them. That part has no honest middle.
- **Brittle Frost:** 1.1 for each Cold hit in 2 rounds, or 1.5 for each Blunt hit on metal: 1 / 2.5 / 6 hits. It deals nothing alone: it depends on the party.
- **Eclipse:** only when an enemy casts. Tier 3 (27%) stops the whole spell (7.2 on one / 13.1 on one / 13.1 on each of two); Tier 2, 2 Banes; Tier 1, 1 Bane. Against an enemy's Overcast spell it is worth more.
- **Wind Ward:** 0 / 1.5 / 4 [Ranged] Actions a round at the target, 0.8 to 1.3 each, and the Evade on a Tier 1 (35%). Nothing in a fight with no shooters.
- **Root Anchor:** Guard 3 at the cast and 3 at the target's turn: 1.5 / 4 / 6 used. A Boon on Body Saves and Steadiness: 0 / 0.5 / 2. Each later AP: 1.5 / 2.8 / 3 (0.36). Three rounds held: 4 AP for about 10, 0.33.
- **Briar Snare:** 0 / 1 / 2 creatures try to leave in a round: 2.3 each, and 35% lose the movement (3 / 7.2). Difficult Terrain 0 / 1 / 3.5. Each later AP pays the same again for half the price: 0.57 then. Allies are caught too.
- **Mirror Flicker:** Tier 1 (35%): the Strike is lost (50 / 75 / 100% of the time; rarely if it is a shot), else 2 Banes. Tier 2 (42%): 1 Bane. The Strike: 7.2 / 13.1 / 13.1.
- **Hollow Siphon:** 1.9 Guard a round for 2 rounds, if the target takes Vigor damage each round and you are then hit. It doesn't add to Guard you have. Halved healing: nothing against most creatures.

### The seven spells kept in the class files

| Spell | Path, School | AP, Freq., Surge | Ranged, squares | Unit | Damage | Total least / mid / most | Ratio least / **mid** / most | R-mid | Sure |
|---|---|---|---|---|---|---|---|---|---|
| Mind Needle | Astral, Evoc. | 1, At-will | yes, 8 | 6.8 | 4.79 | 4.8 / 4.9 / 6.0 | 0.70 / **0.73** / 0.88 | 0.73 | high |
| Fault Line | Earth, Alt. | 2, Round | no, 4 | 15.2 | 8.23 (4.11 each) | 11.0 / 12.0 / 35.0 | 0.72 / **0.79** / 2.30 | 1.12 | medium |
| Fault Line | Earth, Alt. | 3, Round | no, 4 | 22.8 | 8.23 (4.11 each) | 11.0 / 14.0 / 42.0 | 0.48 / **0.61** / 1.84 | 0.83 | low |
| Frays of Sleep | Astral, Thaum. | 2, Round, 1 Surge | no, 6 | 15.2 | 5.58 | 6.7 / 10.0 / 14.9 | 0.44 / **0.66** / 0.98 | same (1.10 at 2.5) | medium |
| Heat Shimmer | Fire, Alt. | 2, Round | no, 6 | 15.2 | 2 an Action | 0 / 6.0 / 21.0 | 0.00 / **0.39** / 1.38 | same | low |
| Stonebind | Earth, Alt. | 1, Round | no, 4 | 7.6 | none | 0 / 2.4 / 10.8 | 0.00 / **0.32** / 1.42 | same | low |
| Crooked Step | Astral, Thaum. | 2, Round | no, 6 | 15.2 | 6.0, if it moves | 0 / 4.6 / 7.5 | 0.00 / **0.30** / 0.49 | same | medium |
| Borrowed Pace | Astral, Ench. | 1, Round | no, 6 | 7.6 | none | words: the next table | | | can't be priced |

- **Mind Needle:** ignoring Low Cover: 0 / 0.05 / 0.2 (a Bane takes only 0.2 off it). Less Cover on a Strained target, for the party: 0 / 0.1 / 1. One range, so it never takes a range Bane.
- **Fault Line:** Prone 35% on each of two: 2.8 / 2.8 / 19.8. Difficult Terrain, 2 rounds: 0 / 1 / 7 (0 / 1.5 / 7 at 3 AP). The Stone Slab, one square of Full wall: 0 / 1.5 / 7, a guess. Allies in the Line are hit. On three creatures: 12.3 damage.
- **Frays of Sleep:** 3 off each Strike that hits: 1.1 / 3.6 / 5.6 a turn. On a Tier 1 (35%), a Bane too (0.7 / 1.7 / 2.7 a turn) and Hindered 1, for 2 turns; on a Tier 2 (42%), one turn. In all 1.1 / 4.5 / 9.3, kept off allies.
- **Heat Shimmer:** two creatures, each 0 / 1.5 / 4 Actions without leaving their square. Walking out costs a creature nothing if it was leaving anyway. Obscured works both ways: 0 / 0 / 5. It can also hurt your own shooters.
- **Stonebind:** Hindered, 77%, twice as long on a Tier 1: 0 / 1.4 / 8 (an Advance lost each turn). Less Steadiness: 0 / 0.5 / 1.5. The Difficult square: 0 / 0.5 / 1.3, the most being a Hoarfrost after it. It matters only to a creature that has to walk.
- **Crooked Step:** 1.1 turns under it on average, and a creature moves in about two of three. The target chooses, so it is never worth more than the 6 it can take instead. A target that stays where it is pays nothing.

### Spells that bend the map: words, no ratio

2 AP are worth 2 to 4 AP of a Standard (15.2 at 3.5 to 7.2 an AP; 13.6 for Twin Sigils).

| Spell | AP, Surge | What it bends | AP it moves | What else does it | Who can answer it |
|---|---|---|---|---|---|
| Rime Barrier (Water, Conj.) | 2, Round | A Low wall of 3 squares, 2 rounds. Medium Cover (2 Banes) both ways; no Forced Movement through | 0 to 1 for each enemy that crosses. Each shot through loses 1.6 to 2.75: 6 to 9 shots to pay | Nothing for a wall; standing behind something, free | Anyone: step over (1 more square), 5 damage or 1 AP a square, or walk around |
| Twin Sigils (Astral, Conj.) | 2, Round, 1 Surge | Up to 5 squares for 1, once a movement, 2 rounds. Works in an Evade of 2 | Saves about 1 for each long walk: 2 to 3 of your side's Advances to pay the AP alone | An Advance, 1 AP each | Enemies may use it too, or stand on a sigil |
| Phantom Double (Veil, Conj.) | 2, Round | Flanks for an ally, blurs a square, draws an attack | Flanking: 0.9 a melee attack, so 1 to 9 over 2 rounds. If an enemy bites: 1 (3.5 to 7.2) and Pressed 1 | An ally walking to the far side, 1 AP | Any enemy that ignores it, or hits it (78%). An Area clears it at no extra cost |
| Slipstream (Air, Alt.) | 2, Round, then 1 a turn | 2 more squares down the Line, half speed up it, Forced Movement +1 | 0 to 1 a creature a round, when 2 squares decide whether someone arrives | An Advance, 1 AP; Shove for the push | Enemies ride it too, or walk beside it |
| Veil Wall (Veil, Conj.) | 2, Round, 1 Surge, then 1 a turn | Everyone is Hidden across it: shots are Doomed (3.7 off a Basic attack, 6 off a Round Action). 77% of first tries to enter stop | About 1.2 movements lost for each creature that insists (4 to 8.5). Two enemies: 8 to 17 | Nothing for 2 AP | Walk around 4 squares; a Tier 3; other senses. Your own side is stopped and blinded too |
| Borrowed Pace (Astral, Ench.) | 1, Round, [Woven] | 77%: the target's Speed can't pass yours, 2 rounds. 35%: your Prone and Hindered are theirs too. +1 Speed for you if they were faster | 0 if they aren't faster than you (Speed 5 is usual for both), else 0 to 1 a round | Stonebind, 1 AP: halves the Speed of anyone | A slow creature, a shooter or one already adjacent doesn't care |

Veil Wall is the one that can pay for itself by this count. Rime Barrier and Slipstream usually can't, on an open map. In a corridor or a door, the first and the last are worth far more than any number here.

## The spread of the middle ratio

28 rows: 26 spells, Burning Ground and Fault Line twice. The six map spells are left out.

| Frequency, AP | Rows | Lowest | Median | Highest |
|---|---|---|---|---|
| At-will, 1 AP | 4 | 0.73 | 0.80 | 0.86 |
| Round, 1 AP (none deals damage) | 4 | 0.26 | 0.33 | 0.37 |
| Round, 1R | 1 | | 0.63 | |
| Round, 2 AP, damage, movement or hindering | 12 | 0.30 | 0.67 | 0.99 |
| Round, 2 AP, [Sustained] help | 2 | 0.29 | 0.30 | 0.30 |
| Round, 2R | 3 | 0.28 | 0.37 | 0.59 (a floor) |
| Round, 3 AP | 2 | 0.61 | 0.74 | 0.86 |
| All | 28 | 0.26 | 0.62 | 0.99 |

**No spell's middle passes its unit.** With the Ruler's middle prices only Fault Line at 2 AP (1.12) and Flash Flood (1.02) do, both for their Prone. Against the bow's 6.8 for all of them, the 2 AP spells of the big row would run from 0.34 to 1.10 and the order barely changes.

## Overcast and Surge

**At levels 1 and 2 no caster can Overcast these spells.** A stretch needs an Affinity above the 1 they print, and Affinity 2 takes 10 Mastery, at most 1 a won fight. Until then Surge pays only printed costs: four Reactions, Twin Sigils, Veil Wall, Frays of Sleep, and some Combat Talents.

Worth of each stretch **per Surge**, least / middle / most:

| Stretch | Worth | Stretch | Worth |
|---|---|---|---|
| Fire Bolt, splash | 0 / 2.4 / 2.4 | Hoarfrost, 1d4! more | 0 / 2.2 / 2.2 (hampered target only) |
| Shatter Spear, 2d4! shards | 0 / 2.2 / 4.3 | Arc Lightning, 5 squares | 0 / 1 / 4.3 |
| Burning Ground, Lingering (2 Surge) | 1.2 / 4.1 / 5 | Burning Ground, Echo | 0 / 3 / 12 |
| Burning Ground, Safe | 0 / 3 / 6, for each ally in it | Backdraft, Evade 2; Safe | 0 / 1 / 3.5; 0 / 2 / 4.2 |
| Flash Flood, Difficult Terrain | 0 / 3 / 7 | Flash Flood, Echo | 0 / 1 / 4 |
| Earth Uppercut, Pushed 1 | 0 / 1.1 / 5 | Cinder Stride, Echo; Safe | 0 / 2 / 8; 0 / 1 / 2 |
| Grave Toll, Winded 2 | 0 / 0.6 / 2 | False Omen, Bane on a Save | 0 / 0.8 / 1 |
| Briar Snare, [HT: Turn] | 0 / 3 / 12 | Root Anchor, Aura | 0 / 2 / 7 |
| Brittle Frost, Tier 2 as Tier 1 | 0.4 / 1 / 2.5 | Hollow Siphon, an ally's Guard | 0 / 0.5 / 1.5 |
| Wind Ward, Aura, each round | 0 / 1.5 / 5 | Stone Aegis, 8 for 5 | 1 / 2.7 / 3 |
| Death's Reprieve, 12 for 8 | 4 / 4 / the fall | Eclipse, a Boon | 0.7 / 1 / 2 |
| Mirror Flicker, 2 Banes on Tier 2 | 0.3 / 0.6 / 0.6 | Carry, any spell | 0 / 0.5 / 5 (an AP of walking, or a Bane) |
| Mind Needle, ignores Medium Cover | 0 / 0.1 / 0.5 | Fault Line, Stone Slab; Safe | 0 / 1.5 / 7; 0 / 2 / 4.1 |
| Stonebind, a second creature | 0 / 2.4 / 10.8 | Heat Shimmer, Echo; Safe | 0 / 4 / 16; 0 / 1 / 4 |
| Crooked Step, Echo; Slide 1 | 0 / 3.1 / 4.6; 0 / 0.1 / 1 | Frays of Sleep, Echo; no Evade | 0.4 / 3.4 / 5.4; 0 / 0.3 / 2 |
| Borrowed Pace, Evade 1 a round | 0 / 1 / 5 | | |
| Phantom Double, Riled 1 | 0 / 0.3 / 1 | Rime Barrier, Twin Sigils, Slipstream, Veil Wall | no number |

Only the exact parts (splash, shards, 1d4!, 2 more Banes) are sure. The rest are estimates.

**1 Surge, where it is best spent, is worth 2 to 5, about 3 in the middle:** a third to a half of a Basic Attack. A check outside the spells: Tempest Strike (1 AP, 1 Surge) in Power mode deals 7.2, 2.0 more than Fire Bolt, and pushes.

**How much a caster has:** 1 + Momentum at the start, and 1 more each later round. Over 3 to 4 rounds that is **3 to 4 in a first fight, 4 to 6 with Momentum 1 or 2, 8 at the very most** (Momentum 4, 4 rounds). A Critical adds 1 (about one fight in five for an Attack caster, never for a Save one), the level 2 hook adds 1. Draining takes 1. So a first fight's whole Surge is worth about 9 to 12, spent with no waste; and the last round's comes too late for many.

## The outliers

- **Burning Ground, 2 AP, 0.99: the highest.** The only sure damage on two creatures: no roll, no Save. It is the one spell at its unit. Its 3 AP Version adds area and no damage: on two creatures the third AP buys only later hits and Difficult Terrain.
- **Grave Toll, 0.45, and False Omen, 0.52: the lowest that deal damage.** 2 AP for 6.34 on one creature is 1.2 times Fire Bolt's damage for twice the AP. Their effects are small, or need a partner. They hold up only through their Overreach.
- **Crooked Step, 0.30: the lowest 2 AP spell that attacks.** It rolls a Save, then the enemy picks the cheaper result, or stands still. Its most is half its unit.
- **Fault Line, 0.79 at 2 AP, 0.61 at 3 AP:** like Burning Ground, the third AP buys no damage on two creatures, only ground and one square of wall.
- **Mirror Flicker, 0.28.** 2R and 1 Surge keep about 4 off. Stone Aegis keeps 4.8 off for 1R and 1 Surge, and never fails. Even its most (6.3) is under half its unit.
- **Hollow Siphon, 0.26.** Even its most is half a Basic Attack, and its second half (healing, Guard, Rally Points) does nothing against most creatures.
- **Root Anchor, 0.30.** 4 AP over three rounds keep about 10 off. Guard doesn't stack, so it can't be helped.
- **Wind Ward, Brittle Frost, Eclipse, Briar Snare, Stonebind, Heat Shimmer:** low middles that come from how rarely they matter. In the fight they are for, they reach 0.75 to 1.4.
- **Flash Flood (0.53 to 2.37) and Fault Line (0.72 to 2.30) have the widest ranges,** mostly from what Prone is worth: 4 in the book, 4.4 to 28.5 in the Ruler.
- **The protective spells turn on one choice.** At 1 for 1 they are the weakest group (0.26 to 0.63). At the Ruler's 2.5, Stone Aegis (1.58) and Death's Reprieve (1.47) become the strongest spells in the file. Their targets can't be set before that is settled.

## Errors found

- **The Ruler, Arc Lightning:** it prints 11.76 on two creatures, in bold, and `verdict` uses it (+19% standing). Its own note says 5.88 and 72% of 5.88: **10.13**. The turn becomes 28.3 against 25.2, +12%.
- **The Ruler, Cinder Stride:** its "Gives" line says "Guard 2". The card says 2 + your Power Modifier: 4.
- **No error on a card.** Two things to look at: Burning Ground's 3 AP Version (above), and Mirror Flicker beside Stone Aegis.

## The check by hand

Six rows, chosen by a random draw, worked again from the rounded odds of `numbers.md` (1d4! is 3, 1d6! 4, 1d8! 5, 1d10! 6):

| Spell | By hand | Table | Difference |
|---|---|---|---|
| Arc Lightning | 0.28 × 3 + 0.45 × 6 + 0.27 × 8 + 0.045 × 4 = 5.88; × 1.72 = 10.11 | 10.13 | 0.02, rounding. The Ruler's 11.76: 1.63 too high |
| Hoarfrost | 0.84 + 2.25 + 2.16 + 0.23 = 5.48; hampered 1.12 + 2.70 + 2.70 + 0.27 = 6.79; at 30%, 5.87 | 5.86 | 0.01 |
| Burning Ground, 3 AP | 2 + 4 = 6; × 2 = 12; one more hit 6; terrain 1.5: 19.5 ÷ 22.8 = 0.86 | 0.86 | none |
| Burning Ground, 2 AP | 12 + 0.5 × 6 = 15 ÷ 15.2 = 0.99 | 0.99 | none |
| Cinder Stride | 5.1 + 1.5 × 2 + 2.5 + 0.5 = 11.1 ÷ 15.2 = 0.73 | 0.73 | none. The Ruler's Guard 2 is the card's 4 |
| Hollow Siphon | (0.35 × 3 + 0.42 × 2) × 1.5 rounds × 0.7 used = 1.98 ÷ 7.6 = 0.26 | 0.26 | none |

The seven added later, their damage only: Mind Needle 0.84 + 0.45 × 4 + 0.27 × 8 = 4.80 (table 4.79). Fault Line 0.35 × 5 + 0.42 × 4 + 0.23 × 3 = 4.12 (4.11). Frays of Sleep 0.35 × 8 + 0.42 × 5 + 0.23 × 3 = 5.59 (5.58). Rounding only.

The hand check tests the arithmetic. It doesn't test the guesses (how often a creature stays, tries to leave, or shoots).
