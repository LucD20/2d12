# The strength run: class cards, Techniques, Combat Talents, folk

2027-01-02. Measured, not judged: no target scale is used here. Spells and out-of-combat cards are left out. So are the seven spells kept in `witch.json` and `kineticist.json` (Mind Needle, Crooked Step, Borrowed Pace, Frays of Sleep, Fault Line, Stonebind, Heat Shimmer): **the spells' table must have them.**

## The method

1. **Target:** a Standard, Defense 13, +1 on Saves, +2 to hit, no Mastery bonus. Each Attribute DC is 12. Odds as in `numbers.md`.
2. **Damage is exact.** The Ruler's number, and a second count of mine from the cards' words and the weapon tables. They agree on every card the Ruler prices (within 0.02).
3. **Unit:** a full Basic Attack for each AP, with the card's weapon: Longsword 11.2, Arming Sword 8.5, Dirk 7.5, Hunting Bow 6.5. With no weapon: adjacent 8.5; 2 to 5 squares, or 6 with no long range, 7.6 (halfway); 8 or more 6.8.
4. **An Area or several targets** counts two creatures. One creature is half, three is half as much again.
5. **Effects, three numbers,** each times its chance to land. **Least** and **most** are the Ruler's (`cli.mjs conditions`, a Normal fight, in damage on a creature). **Middle** is Chapter 14's price, or `ruler/exact/prices.json` for what the chapter lacks.
6. **The middle leans low.** Chapter 14's prices sit near the Ruler's least. The last table shows what changes with the Ruler's own midpoint.
7. **The most is a ceiling:** the enemy surely acts, or all four PCs strike it. Don't add up several mosts.
8. **My guesses** where neither source has a number (least / middle / most): Staggered (Reactions) 0 / 1 / 5; Hindered 0 / 1.5 / 7.2; Riled or Winded 0 / 0.75 / 3 a point; a Push of 1, 0 / 1.5 / 3.5, of 2 or more 0 / 2.5 / 7.2; Evade 0 / 2 / 7; an Advance or an AP saved 0 / 3 / 4.6 to 7. In the tables "Push" stands for Pulled, Slid and Reposition too.
9. **Prevention** counts 1 for 1, from the Ruler's "What takes a blow". Damage only moved to another PC isn't counted in the middle.
10. **A Reaction** is priced when its moment comes. How often it comes isn't known. Surge isn't turned into damage: it has its own column.

## The tables

### Techniques

| Card | AP, Frequency, Surge | Unit | Damage | Effects, prevention, movement: least / middle / most | Total | Divided by the unit: **middle** (range) | Sure |
|---|---|---|---|---|---|---|---|
| Wounding Shot | 1 AP, Round | Hunting Bow 6.5 | 6.24 | 0.9 / 2.8 / 3.4 (Lingering 2 45%, Lingering 3 27%) | 7.1 / 9.0 / 9.7 | **1.39** (1.09 to 1.49) | medium |
| Circling Shot | 1 AP, Round | Recurve Bow 6.8 | 6.50 | 0.0 / 2.0 / 7.0 (Evade 1 100%) | 6.5 / 8.5 / 13.5 | **1.26** (0.96 to 1.99) | medium |
| Seizing Cut | 1 AP, Round | Arming Sword 8.5 | 6.31 | 0.7 / 4.1 / 17.1 (Push 2 28%, Push 2 45%, Push 2 27%, Grabbed 27%) | 7.0 / 10.4 / 23.5 | **1.23** (0.83 to 2.77) | medium |
| Thwart Cut | 1 AP, Round | Longsword 11.2 | 10.92 | 2.3 / 2.6 / 12.1 (Pressed 1 28%, Pressed 2 72%) | 13.2 / 13.5 / 23.0 | **1.21** (1.18 to 2.05) | medium |
| Hacking Draw | 1 AP, Round | Kukri 7.8 | 9.02 | 0.0 / 1.0 / 3.8 (Winded 1 73%, Winded 2 27%) | 9.0 / 10.0 / 12.8 | **1.28** (1.16 to 1.65) | medium |
| Gap Thrust | 1 AP, Round | Dirk 7.5 | 8.48 | 0.0 / 0.4 / 3.0 | 8.5 / 8.8 / 11.5 | **1.18** (1.13 to 1.53) | high |
| Boss Punch | 1 AP, Round | Buckler, off hand, 1 Bane 5.4 | 5.51 | 0.0 / 1.1 / 2.1 | 5.5 / 6.6 / 7.6 | **1.21** (1.01 to 1.40) | high |
| Shield Wall | 1R, Round | Round Shield 6.5 | none | 5.8 / 7.9 / 10.0 | 5.8 / 7.9 / 10.0 | **1.21** (0.89 to 1.54) | medium |
| Hammer Then Beak | 3 AP, Round | Nadziak 24.9 | 16.59 | 0 | 16.6 / 16.6 / 16.6 | **0.67** (0.67 to 0.67) | high |
| Raven's Beak | 1 AP, Round | Mattock with the Prone Boon 11.8 | 16.38 | 0 | 16.4 / 16.4 / 16.4 | **1.38** (1.38 to 1.38) | high |

What it bends, and what to know:

- **Wounding Shot:** Needs you to stay in your square. An enemy that wants the Lingering gone spends 1 AP or more (Shake Off).
- **Circling Shot:** Saves the 1 AP of an Evade when an enemy is next to you, and ends the Doomed of shooting while Engaged.
- **Seizing Cut:** Needs a free hand. Saves the AP of a Grab on a Tier 3. Can put the enemy in a flank.
- **Thwart Cut:** The Pressed ends if you stop threatening the target.
- **Hacking Draw:** Winded helps only if someone then rolls against Body or Instinct.
- **Gap Thrust:** Ignores Guard: nothing on a target without it, up to the whole Guard (3 or 4) on one with it.
- **Boss Punch:** No off-hand Bane. 1 or 2 Boons on your next Strike at the target: 1.1 with an Arming Sword. 3 more a Boon for a Scoundrel (Dirty Fighting).
- **Shield Wall:** Prevention (Ruler: 7.86 off a Round Action, 5.76 off a Basic attack). Needs the shield raised first (1 AP). Vigor damage only.
- **Hammer Then Beak:** Two full Basic Attacks that don't count toward the 3 Strikes and aren't Doomed, in one 3 AP use, on one creature or two.
- **Raven's Beak:** Needs a Prone target: someone paid at least 1 AP for that.

Wounding Shot and Raven's Beak sit just over 35% and both need a circumstance. **Hammer Then Beak is far under.** The Ruler calls it "in the band, +32%" because it weighs a whole turn, where the other Strikes are Doomed. Against three full Basic Attacks it is 0.67.

### Paladin

| Card | AP, Frequency, Surge | Unit | Damage | Effects, prevention, movement: least / middle / most | Total | Divided by the unit: **middle** (range) | Sure |
|---|---|---|---|---|---|---|---|
| Smite (plain, Escalation 1) | 2 AP, Encounter | Longsword 22.4 | 14.08 | 0 | 14.1 / 14.1 / 14.1 | **0.63** (0.63 to 0.63) | high |
| Smite (Profane, Escalation 1) | 2 AP, Encounter | Longsword 22.4 | 15.35 | 0 | 15.4 / 15.4 / 15.4 | **0.69** (0.69 to 0.69) | high |
| Smite (Profane, Escalation 2) | 2 AP, Encounter | Longsword 22.4 | 20.35 | 0 | 20.4 / 20.4 / 20.4 | **0.91** (0.91 to 0.91) | high |
| Smite (Profane, Escalation 3) | 2 AP, Encounter | Longsword 22.4 | 25.35 | 0 | 25.4 / 25.4 / 25.4 | **1.13** (1.13 to 1.13) | high |
| Smite (plain, Escalation 4+) | 2 AP, Encounter | Longsword 22.4 | 26.08 | 0 | 26.1 / 26.1 / 26.1 | **1.17** (1.17 to 1.17) | high |
| Smite (Profane, Escalation 4+) | 2 AP, Encounter | Longsword 22.4 | 30.35 | 0 | 30.4 / 30.4 / 30.4 | **1.36** (1.36 to 1.36) | high |
| Smite (plain, Escalation 1) | 3 AP, Encounter | Longsword 33.6 | 18.08 | 2.7 / 3.0 / 10.7 (Vulnerable 1 100%) | 20.8 / 21.1 / 28.8 | **0.63** (0.62 to 0.86) | medium |
| Smite (Profane, Escalation 1) | 3 AP, Encounter | Longsword 33.6 | 20.35 | 2.7 / 3.0 / 10.7 (Vulnerable 1 100%) | 23.1 / 23.4 / 31.1 | **0.70** (0.69 to 0.93) | medium |
| Smite (Profane, Escalation 2) | 3 AP, Encounter | Longsword 33.6 | 25.35 | 2.7 / 3.0 / 10.7 (Vulnerable 1 100%) | 28.1 / 28.4 / 36.1 | **0.84** (0.84 to 1.07) | medium |
| Smite (Profane, Escalation 3) | 3 AP, Encounter | Longsword 33.6 | 30.35 | 2.7 / 3.0 / 10.7 (Vulnerable 1 100%) | 33.1 / 33.4 / 41.1 | **0.99** (0.98 to 1.22) | medium |
| Smite (plain, Escalation 4+) | 3 AP, Encounter | Longsword 33.6 | 30.08 | 2.7 / 3.0 / 10.7 (Vulnerable 1 100%) | 32.8 / 33.1 / 40.8 | **0.99** (0.98 to 1.22) | medium |
| Smite (Profane, Escalation 4+) | 3 AP, Encounter | Longsword 33.6 | 35.35 | 2.7 / 3.0 / 10.7 (Vulnerable 1 100%) | 38.1 / 38.4 / 46.1 | **1.14** (1.13 to 1.37) | medium |
| Drawing Light | 1 AP, At-will | no weapon, between 7.6 | 5.24 | 0.0 / 1.4 / 3.5 (Push 1 45%, Push 2 27%) | 5.2 / 6.6 / 8.8 | **0.86** (0.69 to 1.15) | medium |
| Binding Light (2 AP) | 2 AP, Round | Longsword 22.4 | 12.55 | 0.0 / 1.8 / 19.1 (Immobilized 72%) | 12.5 / 14.4 / 31.7 | **0.64** (0.56 to 1.42) | medium |
| Binding Light (3 AP) | 3 AP, Round | Longsword 33.6 | 12.55 | 0.0 / 3.3 / 19.1 | 12.5 / 15.9 / 31.7 | **0.47** (0.37 to 0.94) | medium |
| Lay On Hands (1 AP) | 1 AP, Round | no weapon, adjacent 8.5 | none | 3.9 / 8.0 / 13.0 | 3.9 / 8.0 / 13.0 | **0.94** (0.46 to 1.53) | low |
| Lay On Hands (2 AP) | 2 AP, Round | no weapon, adjacent 17.0 | none | 3.9 / 11.0 / 30.0 | 3.9 / 11.0 / 30.0 | **0.65** (0.23 to 1.77) | low |
| Shield of Faith | 1R, Turn | no weapon, between 7.6 | none | 3.4 / 7.4 / 18.7 (Provoked 1 100%) | 3.4 / 7.4 / 18.7 | **0.97** (0.45 to 2.45) | medium |
| Rebuke | 1R, Turn | no weapon, between 7.6 | 6.00 | 1.3 / 1.5 / 7.0 (Pressed 1 100%) | 7.3 / 7.5 / 13.0 | **0.98** (0.96 to 1.70) | medium |

What it bends, and what to know:

- **Smite:** Unfailing: a Tier 1 (28%) still deals the dice and doesn't spend the use.
- **Smite, 3 AP:** Unfailing: a Tier 1 (28%) still deals the dice and doesn't spend the use.
- **Drawing Light:** Not Doomed while Engaged. Pulls an enemy off an ally and into reach, which can save your Advance (1 AP).
- **Binding Light (2 AP):** Stops a creature that must move to hurt anyone; nothing on one already in reach.
- **Binding Light (3 AP):** The hold lasts until they Break Free: 1 AP a try, 65% to work, so about 1.5 AP when they want to move. Priced at 3 an AP.
- **Lay On Hands (1 AP):** Guard 6 with Power +2 (3.9 to 6 kept off: it lasts until used) and a straight Advance 5 (0 to 7). The Advance only goes toward the ally.
- **Lay On Hands (2 AP):** As 1 AP, and the ally uses a Rally Point: about 17 Health, but it is the ally's own Point. What you give is the AP they save (3), or all 17 when they can't act.
- **Shield of Faith:** Prevention (Ruler: 6.38 off a Round Action, 3.43 off a Basic attack; 11.7 off a Tier 3 of 23½). Answered only by the creature you Judged.
- **Rebuke:** No roll, so it never misses. Many enemies near you choose not to move, which is worth something too.

Smite's middle for the summary is Escalation 3 against a Profane target: Judge is free at the start, so the target nearly always is. With an Arming Sword the same use is 1.33 (2 AP) and 1.20 (3 AP): flat dice help a light weapon more. Binding Light with an Arming Sword: 0.69 (2 AP).

### Archer

| Card | AP, Frequency, Surge | Unit | Damage | Effects, prevention, movement: least / middle / most | Total | Divided by the unit: **middle** (range) | Sure |
|---|---|---|---|---|---|---|---|
| Darting Blade | 2 AP, Round | Dirk 15.0 | 6.15 | 0.0 / 5.3 / 14.3 (Staggered (Reactions) 27%, Evade 2 100%) | 6.1 / 11.4 / 20.5 | **0.76** (0.41 to 1.37) | low |
| Harrying Shot | 1 AP, At-will | no weapon, far 6.8 | 5.96 | 0 | 6.0 / 6.0 / 6.0 | **0.88** (0.88 to 0.88) | high |
| Quick Shots (2 AP) | 2 AP, Round | Hunting Bow 13.0 | 11.05 | 0 | 11.1 / 11.1 / 11.1 | **0.85** (0.85 to 0.85) | high |
| Quick Shots (3 AP) | 3 AP, Round | Hunting Bow 19.5 | 14.21 | 0.0 / 1.5 / 7.2 (Hindered 100%) | 14.2 / 15.7 / 21.4 | **0.80** (0.73 to 1.10) | medium |
| Strafe | 2 AP, Round | Hunting Bow 13.0 | 10.31 on two | 0.0 / 3.8 / 6.5 (Push 1 27%) | 10.3 / 14.1 / 16.8 | **1.08** (0.79 to 1.29) | medium |
| Snap Shot | 1R, Round | Hunting Bow 6.5 | 4.25 | 0.0 / 2.0 / 7.0 (Evade 1 100%) | 4.2 / 6.2 / 11.2 | **0.96** (0.65 to 1.73) | low |
| Basic Attack, 2dE line | 1 AP, Encounter | Hunting Bow 6.5 | 6.00 | -1.0 / 1.0 / 7.0 | 5.0 / 7.0 / 13.0 | **1.08** (0.77 to 2.00) | high |

What it bends, and what to know:

- **Darting Blade:** Draws the knife (saves 1 AP, 3) and can stow it again. Lets an Archer strike next to an enemy without Doomed, then leave.
- **Harrying Shot:** Hits Vigor and Resolve at once. Against Instinct, so Armor Defense and a shield do nothing. Daunted on a Tier 3 while Bloodied (+0.5).
- **Quick Shots (2 AP):** Damage only. Its Critical gives a whole Basic Attack.
- **Quick Shots (3 AP):** Hindered has no roll.
- **Strafe:** The Advance saves 1 AP and sets off Shifting Aim (1 Boon: about 0.4 more a target, not counted). With three targets: 5.2 more.
- **Snap Shot:** Interrupt: you step away before they arrive, so a melee enemy can lose the move's AP or the attack.
- **Basic Attack, 2dE line:** Paid only after you see a Tier 2 or 3, so it never misses. 5 at Escalation 1, 7 at 3, 13 at 6. Not a Strike of its own: no Doomed, no count toward 3.
- **Slip Away:** An Evade 1 (1 AP on your turn), and a weapon swap (1 AP more) when you need it. Frees your next shots from Doomed (about 2 a shot). Not measured against damage.

### Scoundrel

| Card | AP, Frequency, Surge | Unit | Damage | Effects, prevention, movement: least / middle / most | Total | Divided by the unit: **middle** (range) | Sure |
|---|---|---|---|---|---|---|---|
| Needling Word | 1 AP, At-will | no weapon, between 7.6 | 6.60 | 0.0 / 0.5 / 5.0 | 6.6 / 7.1 / 11.6 | **0.93** (0.87 to 1.52) | medium |
| Get Under Its Skin (2 AP) | 2 AP, Round | Dirk 15.0 | 9.39 | 0.0 / 2.0 / 12.1 (Provoked 1 28%, Provoked 2 45%, Provoked 2 (Fading) 27%) | 9.4 / 11.4 / 21.4 | **0.76** (0.63 to 1.43) | medium |
| Get Under Its Skin (3 AP) | 3 AP, Round | Dirk 22.5 | 9.39 | 0.0 / 5.2 / 19.1 (Provoked 2 (Fading) 28%, Provoked 3 (Fading) 72%) | 9.4 / 14.6 / 28.4 | **0.65** (0.42 to 1.27) | medium |
| Cheap Distraction (2 AP) | 2 AP, Round | Dirk 15.0 | 10.22 | 0.6 / 1.5 / 8.4 (Staggered (Reactions) 72%, Dazed 1 27%) | 10.8 / 11.7 / 18.6 | **0.78** (0.72 to 1.24) | medium |
| Cheap Distraction (3 AP) | 3 AP, Round | Dirk 22.5 | 10.22 | 3.3 / 4.5 / 19.1 (Staggered (Reactions) 72%, Dazed 1 27%, Vulnerable 1 100%) | 13.5 / 14.7 / 29.3 | **0.66** (0.60 to 1.30) | medium |
| Take the Opening | 1R, Round | Dirk 7.5 | 5.62 | 0.0 / 0.0 / 3.0 | 5.6 / 5.6 / 8.6 | **0.75** (0.75 to 1.15) | high |
| Heckle | 2R, Round | no weapon, between 15.3 | none | 3.7 / 6.8 / 15.0 (Riled 1 100%) | 3.7 / 6.8 / 15.0 | **0.45** (0.24 to 0.98) | medium |

What it bends, and what to know:

- **Needling Word:** A Boon on your next [Weapon] Action (0.6 with a Dirk), 3 more if it is the Boon that turns Dirty Fighting on. No [Ranged]: never Doomed while Engaged.
- **Get Under Its Skin (2 AP):** Turns an enemy toward you. Nothing if they strike you anyway.
- **Get Under Its Skin (3 AP):** Same damage as 2 AP. The third AP buys 1 more Provoked and more rounds.
- **Cheap Distraction (2 AP):** Opens the way past a Reaction. Dazed 1 on a Tier 2 too against a Bloodied target (+1.4).
- **Cheap Distraction (3 AP):** As 2 AP. The third AP buys Vulnerable 1 with no roll, which Demoralize gives on a roll for 1 AP.
- **Take the Opening:** Its Boon turns Dirty Fighting on (+3) if you kept that for the round.
- **Heckle:** Prevention: Doomed takes 6.05 off a Standard's Round Action on one target. It also cuts the Tier 3 riders and Criticals, and about double off an Elite's Encounter Action. Only 1 of its targets is helped.

### Sorcerer

| Card | AP, Frequency, Surge | Unit | Damage | Effects, prevention, movement: least / middle / most | Total | Divided by the unit: **middle** (range) | Sure |
|---|---|---|---|---|---|---|---|
| Heartfire (0 stacks) | 2 AP, Round | no weapon, far 13.5 | 8.06 | 0 | 8.1 / 8.1 / 8.1 | **0.60** (0.60 to 0.60) | high |
| Heartfire (1 stack) | 2 AP, Round | no weapon, far 13.5 | 10.95 | 0 | 10.9 / 10.9 / 10.9 | **0.81** (0.81 to 0.81) | high |
| Heartfire (2 stacks) | 2 AP, Round | no weapon, far 13.5 | 13.84 | 0 | 13.8 / 13.8 / 13.8 | **1.02** (1.02 to 1.02) | high |
| Heartfire (3 stacks) | 2 AP, Round | no weapon, far 13.5 | 16.73 | 0 | 16.7 / 16.7 / 16.7 | **1.23** (1.23 to 1.23) | high |
| Blood Bloom | 2 AP, Round | no weapon, far 13.5 | 10.69 on two | 0 | 10.7 / 10.7 / 10.7 | **0.79** (0.79 to 0.79) | high |
| Stoke | 1 AP, Turn | no weapon, far 6.8 | 10.00 | -5.0 / 0.0 / 5.0 | 5.0 / 10.0 / 15.0 | **1.48** (0.74 to 2.22) | medium |

What it bends, and what to know:

- **Heartfire:** Overcast (1 Surge): about 1.3 more.
- **Blood Bloom:** Hits allies. Innate. With three creatures 16.0. Overcast (1 Surge): about 1.7 more a creature.
- **Stoke:** 5 a stack on a Tier that deals damage: 5, 10 or 15. For a Blood Bloom Sorcerer that is its worth. With Heartfire the stacks also feed 2.9 each to every cast, so spending 3 costs about 17 over the next three casts: worth it only at the end of a fight.

Heartfire's middle for the summary is 1 stack, what you start with. It climbs by itself: a 2 AP Fire spell a turn gives the next stack, so the third cast has 3.

### Witch

| Card | AP, Frequency, Surge | Unit | Damage | Effects, prevention, movement: least / middle / most | Total | Divided by the unit: **middle** (range) | Sure |
|---|---|---|---|---|---|---|---|
| Hexing Stare | 1 AP, Round | no weapon, between 7.6 | none | 0.0 / 3.7 / 7.2 | 0.0 / 3.7 / 7.2 | **0.49** (0.00 to 0.94) | low |

What it bends, and what to know:

- **Hexing Stare:** Riled alone is worth about 0.8 (most 3.4). The rest is Feed on Misery: 5 on your next damaging spell this round, times 77% to land, times 75% (a guess) to follow with one.

### Kineticist

| Card | AP, Frequency, Surge | Unit | Damage | Effects, prevention, movement: least / middle / most | Total | Divided by the unit: **middle** (range) | Sure |
|---|---|---|---|---|---|---|---|
| Elemental Blast (Earth) | 1 AP, At-will | no weapon, between 7.6 | 5.91 | 0.0 / 0.1 / 0.3 (Push 2 4%) | 5.9 / 6.0 / 6.2 | **0.79** (0.78 to 0.82) | high |
| Elemental Blast (Fire) | 1 AP, At-will | no weapon, between 7.6 | 5.41 | 0.0 / 0.1 / 0.5 | 5.4 / 5.5 / 5.9 | **0.72** (0.71 to 0.78) | high |
| Heat Haze (1 AP) | 1 AP, Encounter | no weapon, between 7.6 | 15.53 on two | 0.0 / 3.0 / 6.0 | 15.5 / 18.5 / 21.5 | **2.43** (2.04 to 2.82) | medium |
| Living Stone (Interrupt) | 1R, Encounter | no weapon, adjacent 8.5 | none | 2.8 / 3.5 / 4.0 | 2.8 / 3.5 / 4.0 | **0.41** (0.32 to 0.47) | medium |

What it bends, and what to know:

- **Elemental Blast (Earth):** Adjacent or up to 3. Pushed 1 on a Tier 3 while the target is Bloodied (+0.4). Not [Ranged].
- **Elemental Blast (Fire):** Burning square on a Critical, or on a Tier 3 while the target is Bloodied. Against the Recurve Bow (6.8) its ratio is 0.81.
- **Heat Haze (1 AP):** Burns allies in the Area. The ground adds 3 to each creature that ends its turn there. 7.8 on one creature, 23.3 on three.
- **Living Stone (Interrupt):** Guard 4 before the blow. Your square becomes Difficult Terrain for the fight.

### Combat Talents

| Card | AP, Frequency, Surge | Unit | Damage | Effects, prevention, movement: least / middle / most | Total | Divided by the unit: **middle** (range) | Sure |
|---|---|---|---|---|---|---|---|
| Rime Strike (Weapon) | 1 AP, Round | Longsword 11.2 | 9.01 | 0.0 / 1.1 / 5.2 | 9.0 / 10.1 / 14.2 | **0.90** (0.81 to 1.27) | low |
| Rime Strike (Power) | 1 AP, Round | no weapon, adjacent 8.5 | 7.11 | 0.0 / 1.1 / 5.2 | 7.1 / 8.2 / 12.3 | **0.97** (0.84 to 1.45) | low |
| Bear the Blow (with Oath of Burden) | 1R, Turn | no weapon, adjacent 8.5 | none | 2.2 / 3.0 / 11.0 | 2.2 / 3.0 / 11.0 | **0.35** (0.26 to 1.30) | low |
| Ricochet | 1 AP, Round | Hunting Bow 6.5 | 7.07 | 0.0 / 1.0 / 3.0 | 7.1 / 8.1 / 10.1 | **1.24** (1.09 to 1.55) | medium |
| Opportunity Attack | 1R, Round | Longsword 11.2 | 9.74 | 0 | 9.7 / 9.7 / 9.7 | **0.87** (0.87 to 0.87) | medium |
| Vicious Swing | 2 AP, Round | Longsword 22.4 | 14.14 | 0 | 14.1 / 14.1 / 14.1 | **0.63** (0.63 to 0.63) | high |
| Sundering Blow | 2 AP, Round, 1 Surge | Round Shield 13.0 | 8.67 | 0.2 / 0.8 / 3.2 (Push 2 27%, Prone 4%) | 8.9 / 9.5 / 11.9 | **0.73** (0.68 to 0.91) | medium |
| Interpose | 1R, Round, 1 Surge | no weapon, between 7.6 | none | 2.1 / 2.2 / 15.0 | 2.1 / 2.2 / 15.0 | **0.28** (0.28 to 1.97) | low |
| Pinning Fire | 1 AP, Round, 1 Surge | Hunting Bow 6.5 | 4.34 | -4.3 / 1.4 / 7.4 | 0.0 / 5.8 / 11.7 | **0.89** (0.00 to 1.80) | low |
| Footwork Lure | 1 AP, Round | Longsword 11.2 | 9.01 | 0.0 / 2.5 / 7.6 (Evade 1 72%, Push 1 72%) | 9.0 / 11.5 / 16.6 | **1.03** (0.81 to 1.48) | medium |
| Tempest Strike (Weapon) | 1 AP, Round, 1 Surge | Longsword 11.2 | 10.92 | 0.0 / 2.9 / 10.3 (Push 2 72%) | 10.9 / 13.8 / 21.2 | **1.23** (0.98 to 1.89) | medium |
| Tempest Strike (Power) | 1 AP, Round, 1 Surge | no weapon, adjacent 8.5 | 7.23 | 0.0 / 2.9 / 10.3 (Push 2 72%) | 7.2 / 10.1 / 17.5 | **1.19** (0.85 to 2.06) | medium |
| Goading Mark | 1 AP, Round | no weapon, between 7.6 | none | 0.0 / 2.9 / 17.7 (Provoked 2 46%, Provoked 3 32%) | 0.0 / 2.9 / 17.7 | **0.38** (0.00 to 2.33) | medium |
| Defy | 1R, Round, 1 Surge | no weapon, adjacent 8.5 | none | 3.7 / 7.0 / 12.0 | 3.7 / 7.0 / 12.0 | **0.83** (0.44 to 1.41) | medium |
| Hearthward | 1 AP, Encounter, 1 Surge | no weapon, adjacent 8.5 | none | 2.2 / 5.3 / 12.0 | 2.2 / 5.3 / 12.0 | **0.62** (0.26 to 1.41) | medium |

What it bends, and what to know:

- **Rime Strike (Weapon):** The Ice Pillar blocks a square and Line of Effect for the whole fight. Priced at half an AP (a guess), at most a whole detour.
- **Rime Strike (Power):** The same Pillar.
- **Bear the Blow (with Oath of Burden):** Takes 3 off the blow in all; the other half only moves from the ally to you (up to 9 more off the ally). That is worth a lot when the ally would go Down, little otherwise.
- **Ricochet:** 4.6 on the target, 2.5 on the second creature (half, rounded up). The Advance 2 is forced, and sets off Shifting Aim. Needs a second creature within 2 of the first.
- **Opportunity Attack:** A threat all round: enemies go round you or spend an AP to Evade. 0 when nobody leaves.
- **Vicious Swing:** Damage only. With a Mattock 14.3, 0.66.
- **Sundering Blow:** Breaks a created Wall with no roll (a Wall costs a caster 2 AP or more). Priced with the only finished Blunt weapon that fits.
- **Interpose:** Takes only 3 off the Action; the rest moves from the ally to you, rolled against your Defense. Saves an ally from going Down, and its riders too. Needs no adjacency.
- **Pinning Fire:** A Basic Attack out of turn that is never Doomed and can stop a move. Priced with a 2 in 3 chance that an enemy sets it off (a guess); 0 if none does.
- **Footwork Lure:** Steps out of a flank or puts the enemy in one.
- **Tempest Strike (Weapon):** One other enemy counted next to the target (Pushed 1). Frees an ally from being Engaged.
- **Tempest Strike (Power):** As the Weapon mode.
- **Goading Mark:** Also an Advance 3 on their turn, once, if they act against an ally. Nothing if they strike you.
- **Defy:** Favored on your Save: about what Doomed takes off a Standard's Round Action (6.05), and no Forced Movement or Prone (about 1). More against a Save whose Tier 1 takes you out.
- **Hearthward:** 3 off once for each creature inside, two counted, and 1 Boon on Saves (0.5 each). Everyone must stand within 1 of you.

### Folk

| Card | AP, Frequency, Surge | Unit | Damage | Effects, prevention, movement: least / middle / most | Total | Divided by the unit: **middle** (range) | Sure |
|---|---|---|---|---|---|---|---|
| Stone Blood | 1R, Encounter | no weapon, adjacent 8.5 | none | 3.9 / 5.0 / 6.0 | 3.9 / 5.0 / 6.0 | **0.59** (0.46 to 0.71) | medium |

What it bends, and what to know:

- **Stone Blood:** Comes after the blow, so it takes the next one. Lasts until used.
- **Sharp Eyes:** A Seek whose find every ally shares: saves a Point Out (1 AP). 0 when nothing hides.

## Passives, 0 AP and 0R cards: no ratio

They have no AP to divide by. The number is what they add when they work, in damage. "Words" means a number would be invented.

| Card | What it is worth |
|---|---|
| Judge (Paladin; 0 AP at the start, 1 AP later) | Smite's dice go from d6! to d8!: +1.3 at Escalation 1, +3.3 at 3, +4.3 at 4, once an encounter. It also turns Shield of Faith on. 1 AP to change the target in mid-fight is dear for that. |
| Basic Attack line, Slide 1 while Strained (Paladin) | 1.5 a use at most (0 to 3.5), only on a Strained target. No roll needed. |
| Shifting Aim (Archer) | +0.42 on a Hunting Bow shot after you move, +0.64 on Quick Shots, once or twice a turn. |
| Basic Attack line, 1[D] more on a Tier 3 while Strained (Archer) | +0.8 a shot. |
| Dirty Fighting (Scoundrel, once a round) | 3 for each Boon, on any Tier: 3, 6 or 9. One Boon is 40% of a Dirk's Basic Attack every round, two Boons 80%. The biggest passive here. A second use on another target (the Basic Attack line, Bloodied or Strained) is 3 to 6 more. |
| Gang Up (Scoundrel) | +0.53 a Strike with a Dirk, and it feeds Dirty Fighting its first Boon (3 a round) with no roll and no AP. Saves the AP of a Feint and the walk to the far side. |
| Follow-Through (Weaponmaster, once a turn) | 1.8 a turn at Escalation 1, 2.9 at 3, 4.6 at 6 (Longsword, 72% to set it off): 16%, 26% and 41% of a Basic Attack. Free when a Weapon Technique sets it off; a Feint costs 1 AP. |
| Basic Attack line, Instinct DC while Bloodied (Weaponmaster) | +0.91 a Strike against a Standard (12 for 13). Up to 2 or 3 times that against heavy armor. |
| Press the Advantage | 1.35 a Basic Attack (Push 1 on a Tier 2, 2 on a Tier 3), so 2.5 to 3.5 a turn, and a free step after it. The step can save an Advance (1 AP). |
| Through the Press | 1.1 a Charge (Push 1), a little more with Prone. The rest is words: a Charge from 2 squares away, through allies and rough ground, is one that couldn't happen at all. |
| Second Wind | 2.2 to 4 kept off for each Steel Yourself (Guard 3 or 4). |
| Cutting Feint | 0.6 to 0.9 kept off a Feint that lands (1 Bane on their next Strike at you), and a better roll for a Feint if Signature is higher than Mind. |
| Brutish Grip | Words. Shove and Trip with both hands full, at weapon range, on your best Modifier. Each +1 on a Trip's roll is about 0.4 of damage and 6% more Prone. Saves the AP of a Regrip. |
| Iron Nerve | 0.91 after a Stand, Shake Off or Break Free. Small: you must already be in trouble. |
| Kindled Wrath, Thrill of the Kill, Swing and a Miss, Battle Rhythm, Unchecked Power, Coven's Due, Gates Thrown Wide | 1 Escalation once an encounter: one more Smite die (5) for a Paladin, 1 to Follow-Through a turn for a Weaponmaster, 1 Surge for a caster. Swing and a Miss adds 1dE: 2.5 to 6.5. Battle Rhythm needs the least luck, Kindled Wrath needs an ally hurt. |
| Fireblood (Sorcerer) | Feeds Heartfire (2.9 a stack, every cast) and Stoke (5 a stack, once). |
| Unburnt (Sorcerer) | Words. You can stand in your own Blood Bloom: it keeps 5.3 off you each time, and lets you place it where others can't. |
| Feed on Misery (Witch, once a round) | 5 a round while a hex holds: 66% of a unit. Counted in Hexing Stare above, which is the cheapest way to turn it on. |
| Lay a Hex (Witch, 1 AP) | Words. It does nothing alone: 1 AP so that a spell you cast can be held and can feed Feed on Misery next round. Hexing Stare does the second for the same AP. |
| Hold the Hex (Witch, 1 AP) | Words: whatever the hex was worth, for one more round. Riled 1 held is 0.75; Prone ground or a Daunted held can be 1.5 to 7. No roll, so it never fails. |
| Channel Elements (Kineticist) | Words. Free at the start. In a fight it costs 1 AP to change element: a tax, not an effect. |
| Living Stone, +1 Armor Defense and +1 Steadiness | 0.8 kept off each Basic attack against you, 1.3 off each Round Action (the Ruler's Raise Shield, 1 AP a round, always on). |
| Heat Haze, 0 AP | Medium Cover to those behind you: 1 more Bane on [Ranged] attacks through you, 0.8 to 1.3 an attack. |
| Take Aim (0 AP) | 0.42 a shot, 1.4 or so for three, and 1 or 2 Banes less at far range. Costs you your movement. |
| Oath of Burden (0 AP) | Nothing alone: it turns Bear the Blow on. |
| Reach Spell (1 AP) | Words. Saves the Advance that would bring you in reach (1 AP), so it breaks even; it gains when the way is blocked or the place is deadly. |
| Weapon Infusion (0 AP) | Words. Reach: casts while Engaged, not Doomed (about 2 to 3 a Strike). Thrown: a melee Power Strike at up to 12 squares, which saves an Advance or more, for 0 AP. Strong for its price. |
| Arcane Initiate | The spell it gives, once an encounter. See the spells' table. A Round spell made an Encounter one is used once where the class would cast it three or four times (a guess). |
| Veiled Cast (1 AP, X Surge) | 1 Boon: 0.6 to 1.3. The rest is words: [Subtle] keeps you Hidden, works while Deafened, and hides who cast it. |
| Cleave Through (0R, 1 Surge) | A full Basic Attack (11.2 with a Longsword) and an Advance 2, for 0 AP. Only when your melee Strike drops an enemy on your turn: once or twice a fight, more against Minions. Strong when it comes. |
| Quick Study (Human, 0 AP) | Assess for free (saves 1 AP). 65% to let your next Action roll against the lowest Defense: 0.9 to 2.7 with a Longsword, more with a Smite. |
| Push Through (Human, 0R) | Saves 1 AP (Dazed 1 or Slowed 1: 0 to 7), or 1 Bane for a round. |
| Never the Same Way Twice (Human, 0 AP) | Words. One Action no enemy can answer: 0 if they have no Reaction, 5 to 8 if it stops one that hits. |
| Born to the Weight (Dwarf) | Words. 1 Speed in Heavy armor. |
| Rooted Line (Dwarf, 0R) | Words. 2 squares less for you and each ally beside you; 1.5 to 7 each time it stops a Push, far more at a ledge. |
| Stone-Sense (Dwarf) | Words. Nobody hides within 4 squares on your ground. |
| Light Step (Elf, 0 AP) | Words. Saves the AP of an Evade and ignores rough ground for a turn: 1 AP (3), or a Reaction avoided (5 to 8). |
| Unbound Mind (Elf, 0R) | One Save against magic is Favored: about 6 off a Standard's Round Action, 3.7 to 12. No AP. |

## The distribution

The middle divided by the unit, one value a card (each AP Version is its own). "Ruler's midpoint" puts each effect halfway between its least and its most.

| Frequency, AP | Cards | Lowest | Median | Highest | Median, Ruler's midpoint | The cards, low to high |
|---|---|---|---|---|---|---|
| At-will, 1 AP | 5 | 0.72 | **0.86** | 0.93 | 0.88 | Blast (Fire) 0.72, Blast (Earth) 0.79, Drawing Light 0.86, Harrying Shot 0.88, Needling Word 0.93 |
| Turn, 1 AP | 1 | 1.48 | **1.48** | 1.48 | 1.48 | Stoke 1.48 |
| Turn, 1R | 3 | 0.35 | **0.97** | 0.98 | 1.33 | Bear the Blow 0.35, Shield of Faith 0.97, Rebuke 0.98 |
| Round, 1 AP | 18 | 0.38 | **1.20** | 1.39 | 1.30 | Goading Mark 0.38, Hexing Stare 0.49, Pinning Fire 0.89, Rime Strike (Weapon) 0.90, Lay On Hands (1 AP) 0.94, Rime Strike (Power) 0.97, Footwork Lure 1.03, Gap Thrust 1.18, Tempest Strike (Power) 1.19, Thwart Cut 1.21, Boss Punch 1.21, Seizing Cut 1.23, Tempest Strike (Weapon) 1.23, Ricochet 1.24, Circling Shot 1.26, Hacking Draw 1.28, Raven's Beak 1.38, Wounding Shot 1.39 |
| Round, 2 AP | 11 | 0.63 | **0.76** | 1.08 | 0.89 | Vicious Swing 0.63, Binding Light (2 AP) 0.64, Lay On Hands (2 AP) 0.65, Sundering Blow 0.73, Get Under Its Skin (2 AP) 0.76, Darting Blade 0.76, Cheap Distraction (2 AP) 0.78, Blood Bloom 0.79, Heartfire (1 stack) 0.81, Quick Shots (2 AP) 0.85, Strafe 1.08 |
| Round, 3 AP | 5 | 0.47 | **0.66** | 0.80 | 0.84 | Binding Light (3 AP) 0.47, Get Under Its Skin (3 AP) 0.65, Cheap Distraction (3 AP) 0.66, Hammer Then Beak 0.67, Quick Shots (3 AP) 0.80 |
| Round, 1R | 6 | 0.28 | **0.85** | 1.21 | 1.04 | Interpose 0.28, Take the Opening 0.75, Defy 0.83, Opportunity Attack 0.87, Snap Shot 0.96, Shield Wall 1.21 |
| Round, 2R | 1 | 0.45 | **0.45** | 0.45 | 0.61 | Heckle 0.45 |
| Encounter, 1 AP | 3 | 0.62 | **1.08** | 2.43 | 1.38 | Hearthward 0.62, Basic Attack, 2dE line 1.08, Heat Haze (1 AP) 2.43 |
| Encounter, 2 AP | 1 | 1.13 | **1.13** | 1.13 | 1.13 | Smite 1.13 |
| Encounter, 3 AP | 1 | 0.99 | **0.99** | 0.99 | 1.10 | Smite 0.99 |
| Encounter, 1R | 2 | 0.41 | **0.50** | 0.59 | 0.49 | Living Stone (Interrupt) 0.41, Stone Blood 0.59 |

- **1 AP Round:** Techniques 1.24 (8 cards), everything else 0.95 (10 cards).
- **2 AP Round:** a weapon 0.76 (8 cards), no weapon 0.79 (3 cards).
- **3 AP:** 0.66 (5 cards) at Round.

**In Basic Attacks, not per AP:** at Round, a 1 AP card gives about 1.2, a 2 AP card about 1.5, a 3 AP card about 2. So the second AP adds a third of a Basic Attack, where the unit asks for a whole one. For scale only: two real Basic Attacks in a turn, the second Doomed, reach 0.81 (Longsword) to 0.85 (Hunting Bow) of the unit, and three reach 0.75 to 0.80.

## The outliers, and why

**Encounter, 1 AP**
- **Heat Haze 2.43, the highest card here.** 15.5 damage on two creatures for 1 AP, before its burning ground. On one creature alone it is 1.02, or 1.41 with the ground. It hits allies and sits on you (2 Emanation), which I can't price. A Single Gate Kineticist has it twice.
- **Hearthward 0.62:** it also costs Surge, and everyone must crowd within 1 square, which an enemy's Area punishes.

**Encounter, 1R: Living Stone 0.41 and Stone Blood 0.59.** Guard 4 and 6 are less than one Basic Attack, once a fight. Shield Wall and Shield of Faith keep off more, every round.

**Encounter, 2 and 3 AP: Smite 1.13 and 0.99.** It depends on Escalation more than on anything else: 0.69 at 1, 1.36 at 4. The 3 AP Version is worth less per AP at every Escalation from 2 up, and about the same at 1. Used in round 1 with no Momentum, it is weaker than two Basic Attacks.

**Turn, 1 AP: Stoke 1.48,** at 2 stacks into a spell that isn't Heartfire. It spends what other casts built up, so it isn't 1 AP of worth out of nothing. With Heartfire it can cost more than it gives.

**Round, 1 AP**
- **Goading Mark 0.38 and Hexing Stare 0.49** deal no damage and need a second thing to happen (the enemy turns away from you; you cast a damaging spell). Their most is 2.33 and 0.94. Riled alone is 0.11.
- **Over the rest:** Wounding Shot 1.39 and Raven's Beak 1.38 (circumstances), Ricochet 1.24, Tempest Strike 1.19 to 1.23 (it also costs 1 Surge).
- **Rime Strike 0.90 and 0.97:** its Tier 1 does nothing and its Tier 3 has no extra die. The Ice Pillar must carry it, and its price is a guess.

**Round, 2 AP**
- **Strafe 1.08, the only one over 1:** two targets and a free Advance. On three targets, 1.51.
- **Vicious Swing 0.63:** damage only, and the second AP buys 3 points over a Basic Attack. Nothing it bends explains it.
- **Binding Light 0.64:** damage plus a hold that does nothing to an enemy already in reach. Its most, 1.42, is against a creature that must move.

**Round, 3 AP:** the third AP buys little. Binding Light (0.47) gets no damage for it, only a longer hold; Get Under Its Skin and Cheap Distraction get one condition. Quick Shots gets 3.2 damage and Hindered.

**Reactions**
- **Heckle 0.45:** 2R, a whole half turn, for 6 kept off. Against an Elite's Encounter Action about 0.8.
- **Interpose 0.28 and Bear the Blow 0.35:** they take 3 off a blow and move the rest to you. If moved damage counts as kept off, they reach 1.97 and 1.30. Their real use is an ally about to go Down.
- **Shield Wall 1.21:** the only Reaction over 1, and it needs 1 AP for Raise Shield first. With that AP counted it is 0.60.

**At-will** is the tightest group: 0.72 to 0.93. All are under the unit.

## What couldn't be priced

Slip Away, Sharp Eyes, Lay a Hex, Hold the Hex, Reach Spell, Weapon Infusion, Brutish Grip, Never the Same Way Twice, Light Step, Stone-Sense, Born to the Weight, Channel Elements, Arcane Initiate (it is the spell you pick). Also, for every Reaction, how often its moment comes.

## Eight cards again by hand

Chosen with a random seed. Odds 27.8 / 45.5 / 26.7, Critical 4.5. Average of d4! 3, d6! 4, d8! 5, with +2. Each matches its table.

| Card | The arithmetic | Ratio |
|---|---|---|
| Footwork Lure | 0.455 × 11 + 0.267 × 15 = 9.01; 0.722 × (2 + 1.5) = 2.53; 11.54 ÷ 11.19 | 1.03 |
| Binding Light (3 AP) | 0.278 × 3 + 0.455 × 14 + 0.267 × 20 = 12.54; 0.722 × 4.6 = 3.32; 15.86 ÷ 33.57 | 0.47 |
| Darting Blade | 0.278 × 2 + 0.455 × 7 + 0.267 × 9 = 6.14; 0.27 + 2 + 3 = 5.27; 11.41 ÷ 14.98 | 0.76 |
| Cheap Distraction (2 AP) | 0.278 × 5 + 0.455 × 10 + 0.267 × 16 = 10.21; 0.722 × 1 + 0.267 × 3 = 1.52; 11.73 ÷ 14.98 | 0.78 |
| Rime Strike (Weapon) | 0.455 × 11 + 0.267 × 15 = 9.01; 0.722 × 1.5 = 1.08; 10.09 ÷ 11.19 | 0.90 |
| Heartfire (1 stack) | 0.278 × 6 + 0.455 × 11 + 0.267 × 16 = 10.95 ÷ 13.54 | 0.81 |
| Quick Shots (2 AP) | 0.278 × 6 + 0.455 × 10 + 0.267 × 17 + 0.045 × 6.5 = 11.05 ÷ 13.00 | 0.85 |
| Rime Strike (Power) | 0.455 × 8 + 0.267 × 13 = 7.11; 1.08; 8.19 ÷ 8.48 | 0.97 |

**Differences found.** None in these eight. Checking my whole count against the Ruler first showed three, all mine and all fixed: the Tier 1 of Quick Shots (1d6!, not 1d4!), the Mattock's Vicious die on Raven's Beak, and Ricochet's half, which rounds up.

## Errors and gaps in the tools and the cards

- **The Ruler judges Hammer Then Beak "in the band".** For a Technique of more than 1 AP it weighs the whole turn against Doomed attacks. That goes against the decision to use full Basic Attacks: it is 0.67, not +32%.
- **Eight notes are out of date,** so `verdict` refuses four of these cards: Follow-Through (also an error: its note quotes words the card no longer has), Through the Press, Second Wind, Mind Needle, both Elemental Blasts, Living Stone, Fault Line. For both Elemental Blasts I worked the damage out from today's words: 5.91 and 5.41 are right.
- **The Ruler gives Binding Light the same rider at 2 and 3 AP** (1.81): it doesn't see that the 3 AP hold lasts until they Break Free. It also counts a Fading Provoked as one round.
- **The Ruler shows some Talents under "Weaponmaster"** and prices them with a Mattock (Opportunity Attack, Vicious Swing). Use `--weapon Longsword`.
- **Shield of Faith's automation note** still says "Taunted"; the condition is Provoked. Its rules text is right.
- **Chapter 14 prices Prone at 4, under the Ruler's least on a creature (4.4).** Small, but it shows the chapter's prices are low for what a PC does to a creature.
