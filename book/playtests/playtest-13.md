# Playtest 13 (2026-11-28): the same fight, longer

Lucas ran the fight of playtests 8 to 12 again, solo, on v0.0.542: the four level 1 pregens against the Ogre Chieftain, the Orc Warrior, the Grave Wisp and two Goblin Sneaks (CV 410). **The first fight on the fight's length decisions** (`bestiary-design.md`, the last section: every creature's Health ×1.1, every damage line about ×0.9). **Lucas, on sending it: "Yeah, I think we nailed it. Review the playtest."** No notes of his this time; the Encounter Report is the record. Nothing in the book, the cards or Foundry was changed for it.

## 1. The numbers

| | Playtest 12 | **Playtest 13** | Predicted (L2, L3) | The aim |
|---|---:|---:|---:|---|
| The last enemy fell | round 3, the 2nd PC (about 2.5) | **round 3, the 4th PC (about 3.0)** | about 2.75 | 3 to 4 rounds |
| PC turns / enemy turns | 10 / 7 | **12 / 8** | | |
| The party's damage | 15.9 a turn | **17.1 a turn** (205 in 12 turns; 28 of it overkill, the ogre 126 of 99) | about 16 | |
| The enemies' staying power | about 161 | **177** | 177 | |
| Raw enemy damage | 91 | **84** (81 landed; Shield of Faith took 11) | about 82 to 90 | |
| Cost, Rally Points a PC | 1.8 | **1.7** (Normal) | about 1.8 | 1½ |
| The worst-hit PC | Durgan 94% | **Aveline 78% taken, 100% attempted** (Kaela 17%) | | |
| Downs | 0 | 0 | | |
| Reactions used / offered | 5 used | **9 used, 12 offered** (Rebuke 2/4, Shield of Faith 2/2, Snap Shot 2/2, Goblin Shriek, Blood for Blood, Backhand 1/2) | | |

## 2. Claude's reading

1. **The length moved where it was aimed: 3.0 rounds, the aim's floor, for the first time in six fights.** The ×1.1 Health added about half a round, and the dice added the rest (the party's 17.1 a turn is a little above its usual 16, and the ogre died to a 40 damage Smite with 27 to spare). One fight; the next ones say whether 3 is where it sits or a lucky 3.
2. **The cost held: 1.7 Rally Points a PC (Normal), 0 Downs**, as L3's ×0.9 aimed (the same cost over a longer fight).
3. **The enemies' damage came in low for its dice:** 84 raw in 8 enemy turns, about 10½ a turn (a Standard's default is about 17). Many low rolls: the Orc Warrior's 4 Tier 1s in 5 (its three axe swings at Sylwen all Tier 1, two of them Doomed repeats), the goblins' Shivs 1 of 3 landing (the small creatures' attacks again: "to do after the new numbers are in"), the wisp's 2 attacks 1 landing. A fight with more average enemy rolls would cost about 2.
4. **The front-liner still takes it:** Aveline 50 of the 84 raw (60%), Grabbed, Immobilized and Vulnerable from Crushing Grip's Tier 3 in round 1; Shield of Faith turned 11 of it away. Kaela took 7. This is the fourth fight with one PC carrying most of the enemies' damage. Not a bug: the ogre and the goblins went for the nearest PC, and the party let Aveline lead.
5. **The Reactions kept their weight:** 9 used, each traded against the next turn's AP (Rebuke passed twice before it was used on the orc; Sylwen's two Snap Shots ended the orc). Shield of Faith fired both times the ogre's Great Sweep hit Aveline, on the Judged ogre, as designed.
6. **Round-by-round:** round 1 took both goblins and Bloodied the wisp; round 2 the wisp; round 3 the orc and the ogre. Feint came out three times against the ogre (Durgan's Tier 3, then +3 Boons on his Basic Attack), a sign the Boons it gives are worth an AP against a high Defense.

## 3. Foundry: what the log shows, and Lucas's answers

**Lucas, on the review: "Dying Flare did fire but it glitched, targeting the Wisp. So I deleted it from the log. The Wisp wrong attack was my mistake, the backhand was also a bug, which targeted the OC instead of Durgan."**

| # | What | Cause | Done |
|---|---|---|---|
| 1 | **Dying Flare aimed at the wisp** (Lucas deleted it from the log) | A Reaction's Use targets its triggering creature; for Dying Flare that is the wisp itself | v0.0.543: a Reaction about its owner clears the targets; its Area decides |
| 2 | ~~The log credits the wisp's attacks to itself~~ | Lucas's own mistake at the table | Nothing |
| 3 | **Backhand's damage went to the ogre** (Durgan's 1 Vigor in the log was Lucas's correction) | Its damage button, clicked by hand, went to the selected token (the ogre, selected to use the Reaction) | v0.0.543: a Reaction's card deals its damage to its own targets |
| 4 | The ogre's late regain fired (console, 14:50: "the AP of the end of its last turn were regained late") | The round 1 bug of playtest 12 is real; the safety net of v0.0.541 caught it | Open: why the end of its turn misses the regain (it is last in the round) |
| 5 | Console, 14:55: `ActiveEffect "wJL1UxVpSZTHdwa0" does not exist` (twod12 \| conditions) | An effect deleted twice (two clients or two hooks ending the same condition) | Open, harmless so far |

**Lucas's notes for later:** the Charge needs a better selector of where it ends (screenshot: the path to the ogre picks a square by itself, "3 squares · in Reach"); diagrams for flanking creatures of different sizes.

## 4. What it means for the plan (Claude's reading, not decided)

- **The fight's length is a keep** (Lucas: "I think we nailed it"): Health ×1.1 and damage ×0.9 stay as the playtest values.
- **Left on the Bestiary's list, in the order the record has them:** the small creatures' attacks (the Shivs), an NPC losing its weapon, then a different encounter (the same four creatures have been played six times).
- **Before the next playtest:** Dying Flare (1) and the log's targets (2, 3).
