# Playtest 19 (2026-11-30): the Elite with fodder, Minions of 3 ticks

Lucas ran the line-up of playtests 15 and 18 a third time (the Ogre Chieftain, two Grave Wisps, three Goblin Sneaks, CV 390), **the first fight with 3-tick Minions** (v0.0.585 or later) and a Rally Point of a third. His notes are Foundry notes, logged in `foundry/foundry-backlog.md`, "PLAYTEST 19" (screenshots in `playtest-19/`), and a question: "is the popcorn initiative good or is it bad for 2d12?" (section 4). **His instruction: "Don't apply any changes, add to the log alongside the other bug/improvements, we will run them after the review of Playtest."**

## 1. The numbers

| | Playtest 15 | Playtest 18 | **Playtest 19** |
|---|---:|---:|---:|
| Minion ticks | 2 | 2 | **3** |
| The last enemy fell | about 3.75 | about 3.25 | **round 4, the 2nd PC (about 3.3)** |
| PC turns | 15 | 13 | **14** |
| The party's damage | 11.3 a turn | 13.0 | **11.7** (164; Aveline 4 Tier 1s in 6) |
| Raw enemy damage | 182 | 81 | **103**; 6 prevented (Lay On Hands' Guard); 97 landed |
| Cost, Rally Points a PC (a third) | about 2.9 | 1.1 | **1.6 (Normal)** |
| Downs | 1 | 0 | **0** |
| **The goblins' damage** | 9 | **1** | **25** (three Shivs and a Goblin Shriek) |

## 2. Claude's reading

1. **The 3 ticks did their job.** Every goblin acted once before dying: three Shivs (9, 7, 9) and Goblin Shriek's Jeer. In playtest 18 they dealt 1 in all. They also ate the party's early AP: about 9 to 10 AP went into them (Strafe's rows, Darting Blade, Binding Light, Drawing Light twice, a Tier 3 Basic Attack), against about 3 in playtest 18. GS3 alone took four hits: a Strafe Tier 1, Binding Light's Tier 1, Drawing Light's Tier 2.
2. **Normal, on low dice for both sides.** The party rolled low (11.7 a turn; its usual is 16 to 18), and the ogre rolled low again (5 Tier 1s in 7). The two roughly cancel. 1.6 Rally Points a PC in the new unit is the middle of Normal, 0 Downs.
3. **The line-up across three fights (a third, the new unit):** about 2.9 (high ogre dice), 1.1 (low), 1.6 (low on both sides). Their mean, about 1.9, sits at the top of Normal, near the count.
4. **Aveline's turn is weak when her Tier 1s come up** (2.8 a round: Binding Light and Basic Attacks at Tier 1). One fight; the class Actions' pass, after the Bestiary, is where that belongs.
5. **The Minion verdict [Claude's, for Lucas]:** keep 3 ticks. CV 30 now looks about right for what they did (they acted, flanked once, ate AP), but one fight: the next ones say.

## 3. Foundry notes

All of them are in `foundry/foundry-backlog.md`, "PLAYTEST 19", not built (Lucas). The ones with Claude's first reading:
- **"On Round 3, the first Grave Wisp didn't get its actions back. Same with Kaela."** The log already shows GW1 in round 2 as "[AP 0/3, kept 3]". This is the third report of a missed regain (playtests 18 and 19, after v0.0.584's change); it now needs the console lines and the version to find.
- **"The Triggered: chat card has a transparent background."** That line is `stackpanel.mjs chainSummaryHtml` (`.twod12-rx-chain`), added to the triggering card. Possibly lost in the cleanup's CSS move (v0.0.586 and 587): to check first.
- **"Lay On Hands' Advance doesn't prompt the straight-line movement, like Charge does."** The book's card (Chapter 12) says "You Advance 5 squares in a straight line toward the target": a bug, its Setup should use the Line bar as Charge does.

## 4. Popcorn initiative for 2d12 (Lucas's question; Claude's analysis, nothing decided)

**What 2d12 has now (Chapter 2):** a rolled **zipper** (the sides alternate, each side's creatures from the highest roll), **Swapping Initiative** for 1 AP, and **EoT effects that end at an initiative slot**. The notes behind this answer: `book/research/initiative.md`.

**Popcorn (the Angry GM's name):** no fixed order; the creature that just acted picks who goes next, either side, from those who haven't acted this round. Close kin: **Draw Steel** and **Lancer** alternate the sides, and **the players choose which of their characters goes** each time (side initiative with chosen order).

| | Full popcorn (either side) | **Sides alternate, the side picks who** | Today's zipper |
|---|---|---|---|
| Tactics | most: set-ups and combos by choice | **almost as much: Feint before Smite, Demoralize before the Archers, the right PC into a flank** | by the dice, Swap for 1 AP |
| Round edges | **its known exploit:** the last to act picks the first of the next round, so one side can take two turns in a row (needs an extra rule) | none: the sides still alternate | none |
| Initiative roll | none | only which side goes first | every creature |
| Swap Initiative | gone | **gone** (it becomes free and constant) | 1 AP |
| EoT at a slot (Chapter 2) | needs a rewrite | **stands** (the slots stay, only who fills them changes) | stands |
| Ambiguity | high (who picks, round edges, a dead picker) | low | low |
| Foundry | the tracker rebuilt | the tracker picks the next creature of the side; the regain bugs' code (turn changes) is touched | as now |

**Claude's view:**
- **Full popcorn is a bad fit:** the round-edge double turn needs a patch rule (against "the least ambiguity"), and 2d12's action economy is built on alternation (AP regained at the end of a turn, Reactions paid from the next turn).
- **Side initiative with chosen order is a good fit, and the best version of what Swap Initiative already tries to do.** It gives the tactical choice for free and keeps the alternation and the slots.
- **Its cost is balance and Foundry:** chosen order makes set-ups reliable for both sides (Feint then Smite, flanking, Demoralize's Vulnerable), which raises the party's damage a little and the enemies' too. And it touches the turn-change code that the AP regain bugs live in.
- **The order Claude would suggest:** fix the regain bugs first, then try it in one playtest as a house rule (the GM moves the tokens in the tracker by hand), before any rule or Foundry change.

**Lucas's answer (2026-11-30):** "I have played DS quite a bit and the problem with it is the paralysis, people take so long to decide who goes when." That is the cost of chosen order that the table shows, and it applies to popcorn too (each actor picks). **Claude's updated view:** keep the zipper; Swap Initiative (1 AP) is the right amount of choice: it costs something, so it comes up only when it matters, and nobody has to agree on an order every turn. Nothing changes.
