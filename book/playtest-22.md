# Playtest 22 (2026-12-01): three Orc Warriors again, played to their cards

The second run of the first Normal fight by the Encounter Score (38), on v0.0.600, after playtest 21's Easy result. This time the orcs used
their cards: War Howl four times, Blood for Blood once. Lucas: "Dont make anything yet, organize the questions and bugs, review the
playtest, send me what you find." His Foundry notes: `foundry/foundry-backlog.md`, "PLAYTEST 22".

## 1. The numbers

| | The score's average | Playtest 21 | **Playtest 22** |
|---|---:|---:|---:|
| Health taken | 38% | 19% (Easy) | **51% (Hard)** |
| Rounds | about 3 | about 2.1 | **2** (the last orc fell at the last PC turn of round 2) |
| Enemy turns / Reactions | about 7 or 8 | 4 / 0 | **6 / 1** (Blood for Blood) |
| The orcs' damage | about 17 a turn | 9 | **92 in 6 turns and a Reaction: about 15** |
| The party's damage | about 17 a PC turn | 19 | **158 in 8 PC turns: about 20** (Kaela 25½: two Strafes on all three orcs) |
| Downs | | 0 | **0** |

## 2. Claude's reading

1. **The two runs average 35%, the score said 38.** One Easy and one Hard around a Normal average is what the dice model's spread
   (±14) looks like. **The score holds on this line-up;** the difference between the runs is the orcs' play and dice, not the price.
2. **War Howl was 69 of the orcs' 92 (75%), and it caught 2.5 PCs on average** (2, 2, 3, 3; 1.6 in playtests 14, 16 and 20). The area
   rule prices it at two. **The PCs' Mind Saves:** 8 Tier 1s in 10 (13 in 16 with playtest 20) against about 4 in 10 expected at +0 or +1:
   low dice twice running, or a Mind Save weaker than its number. Worth watching: if it stays near 80%, War Howl's real price is above its
   card's.
3. **The orcs' damage a turn was on their rank's line** (about 15 against 17), even with the bigger War Howls: they used it instead of
   attacks, as in playtest 20. Their damage was 75% Resolve: three PCs Strained in round 2, none Bloodied.
4. **The fight was short on both sides** (2 rounds): the party dealt about 20 a PC turn, and the orcs closed in round 1 and howled.
5. **Feint was used twice,** by Durgan and Aveline (Tier 2 both times, then a Strike with its Boon): kept as is (Lucas).

## 3. Lucas's question: Reactions, Strikes and disruption

**The case:** round 2, Orc Warrior 1 Advances; mid-move Sylwen's Snap Shot (her Reaction) hits it; the hit triggers its own Blood for
Blood (a Reaction on its own turn: Advance up to 2, then a Basic attack with 1 Bane); then it went on and Hamstringing Axe'd twice (the
second a Tier 3, not Doomed).

**What the book already says (Claude's reading):**
- **The Basic attack of Blood for Blood doesn't count** toward the 3 Strikes or the At-will count: it is a Linked Action (Chapter 2,
  Linked Actions: "It doesn't count toward its own uses: not toward its Frequency, the 3 Strikes of the turn, or the At-will count, unless
  the Action says otherwise"). So its next Hamstringing Axe was its first use of the turn: not Doomed. **Foundry was right.**
- **A Reaction doesn't disrupt an Action unless its card says so** (Chapter 2: "A Reaction disrupts an Action only when its card says so"),
  and an Action interrupted mid-way "goes on with what it has left, if it still can" (Chapter 2, "At its moment"). So the orc's Advance
  goes on after its own Blood for Blood, with the squares it has left. **That is Lucas's second thought ("it actually shouldnt disrupt"),
  and it means a Reaction is never a trap move.**
- **What the book does not say (two gaps):**
  1. **Your own Reaction in the middle of your own Action.** The rules above cover it, but nothing names the case; one example would.
  2. **A Reaction to a Reaction.** Nothing says whether a Reaction can trigger one (Snap Shot triggered Blood for Blood), or in which
     order they resolve. **Claude's proposal:** yes, it can; the newer one resolves first, whole, then the one it interrupted goes on
     (last in, first out), then the Action under both. **No loop is possible:** every Reaction has a Frequency and costs AP, so a chain
     ends within two or three links. This is what Foundry's Reaction stack already does ("↳ Triggered: ..."), so the stack needs no new
     work, only the book's sentence.

## 4. The open items, organized

**Rules (the book), for Lucas:**
1. Reactions to Reactions: the sentence and the order (section 3), and one example of your own Reaction mid-Action.

**Bugs (Foundry):**
1. **War Howl's chat card jumps:** three clicks, and after "Roll all" the card shrinks and the Damage button moves down, then up again
   after Damage. Keep it at the top.
2. **"stow after Evade" error** in the console: `The Actor zH3W5YFjKMzGeIki does not exist` (`move.mjs promptStowAfter`, from an
   Evade): the stow prompt looks up an actor that is gone (likely a token's synthetic actor, or a deleted one). Harmless to play; to guard.
3. **"Advance 5.76" in the log** (Orc Warrior 1, round 2): fixed in v0.0.601 (whole squares), which this report predates.

**Improvement (Foundry):**
1. **Fading as a duration on an Effect item** (Lucas: "make the effect item works as a picked duration, unless you think the
   details/effects tab overhaul will be better off if you dont do it"). Claude: do it now; it is one choice added to the duration list
   that already exists, and an overhaul would carry it over.

**Kept as is:** Feint (Lucas).

## 5. Lucas's checklist on v0.0.600 (13 passed, 0 failed, 26 open)

Passed and removed from `foundry/to-test.md`: sit-nohover, foot-rule, ladder-gap, charge-end, sit-path, evade-ally, waypoint-creature,
diag-area, rx-combat, stack-title, sit-area, sit-youtoo, bp-log.
