# Playtest 26 (2026-12-06): the Scoundrel's first fight, three Orc Warriors and two Grave Wisps

The four level 1 PCs, with **Tobin (Scoundrel)** in Aveline's place (Durgan, Tobin, Kaela, Sylwen), against playtest 25's line-up (three Orc
Warriors and two Grave Wisps, 198 Health) on the same map, on **v0.0.686 / v0.0.687** (Heckle at 2R: Tobin began round 3 with 2 AP after
Heckling in round 2). Lucas's notes: section 3; the fixes in Foundry v0.0.688.

## 1. The numbers

| | Playtest 25 | **Playtest 26** |
|---|---:|---:|
| The party | Aveline, Durgan, Sylwen, Kaela | **Durgan, Tobin, Kaela, Sylwen** |
| Health taken | 74% (Deadly), 77% attempted | **53% (Hard), 49% attempted**, 1.6 Rally Points a PC |
| Rounds | 4 | **3** |
| The party's damage | 210 in 13 PC turns: about 16 | **238 in 12 PC turns: about 20** |
| The enemies' damage | 134 landed | **87 landed** (Orc Warrior 3 41, Orc Warrior 2 27, Orc Warrior 1 16, the wisps 3) |
| Downs (PCs) | 0 | **0** (Durgan at 9 of 50) |
| Exploding dice | 5 of 54 (9%), +7 | **14 of 47 (30%), +32 (10% of the raw)** |

By PC: **Durgan 68 (22.7 a round), Kaela 68 (22.7)**, Tobin 51 (17.0), Sylwen 51 (17.0). Taken: Durgan 41 (82%), Tobin 27 (57%),
Sylwen 24 (59%), Kaela 3.

## 2. Claude's reading

**One fight, hot dice:** 30% of the dice exploded (17% and 9% in the last two), so the party's 20 a turn is above its average; a single
fight says how the Scoundrel plays, not what he is worth (his price is `book/cards/scoundrel-redesign.md`, against the Standard).

**Tobin did what his brief asks.** He stood in front and drew the blows (Orc Warrior 2 charged him twice; 57% of his Health taken, second
to Durgan), and his rolls never failed (Tiers 0 / 4 / 1 / 0).
- **Get Under Its Skin** twice on Orc Warrior 2: Provoked 2, then the 3 AP Version's Provoked 3 (Fading). Every attack the Orc made after
  (five, over rounds 2 and 3) went at Durgan or Tobin, four of them Tier 1.
- **Feint then a Basic Attack** (round 1): Feint (Boon) 1, spent on the Basic's roll, the Effect ended as it should.
- **Low Blow's second Dirty Fighting** fired on the killing blow (round 3).
- **Dirty Fighting:** 4 of 8 of his dice exploded (+9).
- **Take the Opening was never offered**, correctly: the creatures made Bloodied by an ally's [Strike] weren't threatened by Tobin
  (Orc Warrior 1 was Durgan's; Orc Warrior 2 was made Bloodied by Kaela's Blood Bloom, not a [Strike]).
- **Heckle (2R):** offered four times, used once (round 2, on Grave Wisp 1's Charge at Kaela): Doomed, the wisp still rolled a Tier 2
  (11 and 5 were the two lowest of its three dice), then a Tier 1. Passed three times in rounds 1 and 2 on the Orcs' Charges. At 2R he
  weighs each one, as meant (S13); one fight is too little to say more.

**The other PCs:** Durgan's Feint (Tier 3, 2 Boons) on Orc Warrior 1 set up a Tier 3 Basic. Sylwen's Quick Shots 3 AP Tier 2 hit Orc
Warrior 3 for 22 (3 dice exploded). Smite's 3 AP Version finished Orc Warrior 3 (23 Resolve) and its Afterglow stayed on the body (section
3, R1).

## 3. Lucas's notes, organized

The list with check-boxes: `foundry/foundry-backlog.md`, "PLAYTEST 26".

### Bugs

| # | Note | Cause | Fixed |
|---|---|---|---|
| B1 | Attacking with NPCs: "No Arms Modifier: add a Class to this character." (Power too) | since v0.0.665 an NPC's Modifiers are typed numbers (`modSource: "typed"`); the warning only exempted "class" and "role" (`actions.mjs`) | v0.0.688 |
| B2 | Get Under Its Skin's 3 AP Version doesn't show the Strained line | the line belongs to the 2 AP block (`ownState`); the 3 AP Version, written "As the 2 AP Version", is drawn in full in the roll dialog and the chat card without it (`cardmodel.mjs`). The line ran on both Versions; only the drawing missed it | v0.0.688 |
| B3 | Heckle / Slip Away: "the damage waits" shown though it worked | not reproduced: two guards stop a second click on a damage card while it applies or waits for a Reactions message (`ccdamage.mjs`, `damage.mjs`); one fired during a Reaction. A `[twod12 busy]` console line now names what clicked | diagnostic in v0.0.688 |
| B4 | Hindered (EoT) on Orc Warrior 3 didn't end (still there at the end of its round 2 turn) | not reproduced: Sylwen's Quick Shots 3 AP gave it in round 1, so it should have ended at the end of the Orc's round 1 turn (Chapter 2: an EoT gained on another's turn lasts until the end of your next turn); its moves in round 2 (Advance 2, Advance 1) fit a Hindered creature. The end-of-turn reader is right on paper (`effects.mjs durationStep`); a `[twod12 EoT]` console line now says why an EoT effect on the creature whose turn ended didn't end | diagnostic in v0.0.688 |

### Improvements

| # | Note | Where |
|---|---|---|
| I1 | **Pathfinding:** a move shows "11 sq (+11)", though going straight left, then diagonal, then down costs 7 | the move's cost is measured along the path dragged (`move.mjs`, `canvas.grid.measurePath` with the terrain's cost); it should find the cheapest path to the square (Chapter 3's 1-2-1 diagonals, Difficult Terrain, walls, creatures). Its own pack: the plan in the backlog |

### Rules (the book; `rules-backlog.md`)

| # | Note | Answer |
|---|---|---|
| R1 | Smite 3 AP's light stays on the dead Orc Warrior, "which is what I want, but the rules need the ruling: a continuous effect on a creature that dies still continues unless the spell says otherwise" | **Written** (Lucas's ruling): Chapter 2, "When a Creature Dies". Foundry already keeps it |

## 4. Questions for Lucas

1. **Pathfinding (I1):** a pack of its own, next? It changes how every move is counted on the map (the strip, the Encounter Log, the AP
   a move costs), so it would come with a short plan first.
