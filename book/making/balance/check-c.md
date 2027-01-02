# Check C: the scale derived blind, then compared (2027-01-02)

**State: a check, not a decision. Lucas decides.** Step 1 was done without opening `README.md`, the other files here or the strength table in `book/making/numbers.md`. Code: `/tmp/claude-0/s/131680273927/scratchpad/simC/` (`turn.mjs` exact, `fight.mjs` modelled, `scan.mjs` and `cmp.mjs` the runs). Unit everywhere: one full Basic Attack with the same weapon (Longsword 11.19; a Doomed one 7.0, so 0.63).

## Step 1: what I built

**Exact (the turn).** Every turn a PC can have: 4, 3 or 2 AP in hand, standing, Advancing or Charging, at most 3 Strikes, the second and third At-will Strike Doomed. For each hand the best turn is found, then the worth a 2 or 3 AP card needs to add as much to the average turn as a 1 AP Round card does ("parity").

**Modelled (the fight).** Four PCs (Health 50, 2 Rally Points) against three Standards, three and a Grunt, or four. Steel Yourself costs 1 AP when a third of Health is gone. A Reaction takes 1 AP in 30% of rounds. A PC moves on the first turn, when the target dies, and 30% of the other turns. Overkill is lost. Two Round cards in hand. A quarter of a card's worth is not damage (half of it comes back as Health kept).

**Guesses:** the Reaction rate (30%; I ran 0 and 50%), the share of turns with a move (63% from `cli.mjs facts`), the share of worth that isn't damage, how PCs pick targets.

**One number is fitted:** PCs land 12.5 a turn in the logs. My model needs every PC hit multiplied by **0.43** to match that with a normal kit. Without it the normal fight ends in 2 rounds. So more than half of a card's paper worth is lost at the table to causes no model here has (weaker weapons, Guard, Cover, turns with no target, Actions that deal no damage).

## What the exact turn says

| Mix of turns | 1 AP card at 1.2 adds | Parity at 2 AP | Parity at 3 AP |
|---|---|---|---|
| Always standing, 4 AP | 0.57 | 1.2 | 1.8 to 2.2 |
| Moves 63%, no Reaction, no Steel Yourself | 0.57 | 1.7 to 1.8 | 2.5 to 2.9 |
| Moves 63%, Reaction 30%, Steel Yourself 25% | 0.52 | 1.85 to 2.0 | 2.8 to 3.1 |
| Moves 80%, Reaction 50%, Steel Yourself 30% | 0.47 | 2.0 to 2.2 | 3.2 to 3.4 |

The first number of a range is the card alone, the second beside another 1 AP Round card. With the 1 AP card at 1.1 or 1.35, parity moves by the same 0.1 or 0.15.

- **A 1 AP Round Strike replaces a Doomed attack,** so at 1.2 it adds 0.57, a quarter of a turn. Two of them add about half a turn.
- **The price of the second and third AP is the whole question, and it depends on who holds the card.** A PC who stands with 4 AP has a fourth AP that buys no Strike: for them a 2 AP card at 1.3 already beats the 1 AP one. A PC who moves, reacts and heals has no spare AP: they need 2.0 or more.
- **A 1 AP card that isn't a Strike** adds to three Strikes when the PC stands. Its parity is 0.1 lower on the mixed turn (1.08 for 1.2) and 0.6 lower for a PC who always stands.

## What the fight says (normal fight, rounds, 20,000 fights a line)

- Basic Attacks alone 4.5 rounds; one Round card 3.9; two 3.6; two and an Encounter card at 1.8, 3.4. Round cards at 1.35 and the Encounter card at 2.0: 3.1. At 1.5 and 2.25: 2.9, and 18% of fights end in 2 rounds.
- **Costs that do the same for the party:** Round 1.2 / 2.0 to 2.2 / 3.3 or more. Encounter 1.8 / 2.8 / 4.0. Daily 2.6 / 3.6 / 5.0. **Each AP past the first adds about one attack (0.8 to 1.2). It never multiplies.**
- **The ceiling for a Daily:** with all four PCs using theirs in a normal fight, 2.4 / 3.6 / 5.0 keeps the average at 3.0 rounds. At 3.0 / 4.2 / 6.0 it is 2.8 and a quarter to a third of those fights end in 2 rounds. In a Hard fight every line stays above 3.4.
- **Whether the worth is damage matters more than the cell.** A Daily at 2.4: 2.75 rounds if all of it is damage, 3.0 at three quarters, 3.4 at half.

## My blind table

Range, with the centre in brackets.

| | 1 AP | 2 AP | 3 AP |
|---|---|---|---|
| **Round** | 1.1 to 1.35 (1.2) | 1.75 to 2.2 (2.0) | 2.7 to 3.4 (3.0) |
| **Encounter** | 1.6 to 2.0 (1.8) | 2.6 to 3.1 (2.8) | 3.8 to 4.4 (4.0) |
| **Daily** | 2.4 to 3.0 (2.6) | 3.4 to 4.0 (3.6) | 4.6 to 5.4 (5.0) |

As a rule: **one full attack per AP, plus a bonus by Frequency:** Round +0.2 at 1 AP and nothing at 2 or 3; Encounter +0.8 to 1; Daily +1.6 to 2.

## Step 2: against the README, cell by cell

| Cell | README | Mine | Verdict |
|---|---|---|---|
| Round 1 AP | 1.1 to 1.35 | the same | Agree (it is Lucas's number). |
| Round 2 AP | 1.6 to 1.9 | 1.75 to 2.2 | Overlap 1.75 to 1.9. The README is 0.2 low for a PC who reacts and heals. |
| Round 3 AP | 2.4 to 2.7 | 2.7 to 3.4 | No overlap. The README is 0.3 to 0.6 low for the same PC; right for one who stands. |
| Encounter 1 AP | 1.7 | 1.6 to 2.0 | Agree. |
| Encounter 2 AP | 2.5 | 2.6 to 3.1 | The README is 0.3 low. |
| Encounter 3 AP | 3.4 | 3.8 to 4.4 | The README is 0.6 low. |
| Daily 1 AP | 2.2 | 2.4 to 3.0 | The README is 0.2 to 0.4 low. Neither model can tell 2.2 from 2.6. |
| Daily 2 AP | 3.3 | 3.4 to 4.0 | Close. |
| Daily 3 AP | 4.5 | 4.6 to 5.4 | Close. |
| At-will 2 and 3 AP | 1.65, 2.25 | not derived | Exact turn values (1 + 0.63, + 0.63). Agree. |

**Where we agree, and it is the finding that matters:** 10 to 35% over two full attacks is too much for a 2 AP Round card. Both models, built apart, put it at two full attacks or a little under. At 2.5 to 2.7 my normal fight drops to 3.1 to 3.2 rounds and every PC should take the 2 AP card.

**Where we differ, and why.** The README's models have no Reactions and no healing (it says so). Mine does, and those are what make AP scarce. Take them out of my exact turn and I get the README's cells: 1.7 to 1.8 and 2.5 to 2.9. So the difference is one assumption, not an error on either side.

**Who is right.** On the 2 and 3 AP Round cells, neither cell is right for everyone: the price runs from 1.2 (an archer who stands) to 2.2 (a front-liner who moves, reacts and heals). The README sits near the PC with spare AP, I sit near the one with none. Lucas's first instinct, "measure 2 AP against two full Basic Attacks", is the right centre once the 10 to 35% bonus is dropped. On the README's scale, in my model, a lone 2 AP Round card at 1.6 gives half the gain of a 1 AP card at 1.2, and a 3 AP one at 2.4 a fifth: the 1 AP card becomes the automatic choice for a front-liner.

**The README's Daily row is consistent in my model** (2.2, 3.3 and 4.5 each give 3.1 rounds). Its Encounter row slopes a little flat: 2.5 and 3.4 do slightly less than 1.7 (3.49 and 3.50 rounds against 3.41).

**Does it matter at the table?** In outcomes, hardly. The largest gap between the two tables moves a normal fight by 0.1 round and the Health taken by 2 to 5 points in 100. A Longsword's single attack swings more than that. It matters for choice: a player who does the turn's arithmetic sees which cost is the better pick. And it is small beside two things no table fixes: the 0.43, and how an effect is priced (the README's own count moves 22 of 25 two-AP cards from "under" to "in" when the Ruler's prices replace Chapter 14's).

**On the README's own cap** (a 3 AP Daily puts at most about 3.5 attacks of damage on one creature): I agree, and it should be a rule for every cell. My 3 AP Daily at 5.0 is 56 raw damage with a Longsword, more than a Standard's Health.

## Is adopting the scale worth it?

**Against the simple rule** ("1 AP Round 10 to 35% over, 2 AP up to two full attacks, Encounter 1.5 times, Daily twice"):

| | Simple rule | README | Mine |
|---|---|---|---|
| Round 1 / 2 / 3 AP | 1.1 to 1.35 / up to 2 / up to 3 | 1.1 to 1.35 / 1.6 to 1.9 / 2.4 to 2.7 | 1.2 / 2.0 / 3.0 |
| Encounter | 1.65 to 2 / 3 / 4.5 | 1.7 / 2.5 / 3.4 | 1.8 / 2.8 / 4.0 |
| Daily | 2.2 to 2.7 / 4 / 6 | 2.2 / 3.3 / 4.5 | 2.6 / 3.6 / 5.0 |

- At 1 AP the three are the same. At 2 AP they are within 0.5.
- **The simple rule fails in one place: it multiplies.** A 3 AP Daily at 6 ends a third of normal fights in 2 rounds; a 2 AP one at 4 a fifth. The scale's one real gain over the simple rule is that a rarer card adds a fixed amount and doesn't multiply the AP.
- The other gains are already in the simple rule as worded here ("up to two full attacks" is the corrected reading).

**Is it too precise?** Yes. Cells like 1.65 and 3.3 claim a tenth of an attack. What the models can know is about ±0.25 at 1 and 2 AP and ±0.5 at 3 AP: the turn mix alone moves the 2 AP price from 1.2 to 2.2, and the table eats 57% of raw worth. Twelve cells with decimals invite pricing a card to the cell, when the card's effects are priced with a wider error than the gap between cells.

**Verdict: adopt the shape, not the table.** Making cards by the twelve cells would not give better cards than the simple rule with one correction. Keep this:

1. **Count one full Basic Attack per AP.**
2. **Round:** 1 AP is 10 to 35% over. 2 or 3 AP is the count, from 10% under to the count itself. Never a bonus on top.
3. **Encounter: the count plus ¾** (½ to 1). **Daily: the count plus 1½** (1¼ to 2). So 1.75 / 2.75 / 3.75 and 2.5 / 3.5 / 4.5: between the two tables in every cell, within 0.35 of both.
4. **At most about 3½ attacks of damage on one creature.** The rest is effects or other creatures.
5. **A 1 AP card that isn't a Strike, and any 2 or 3 AP card for a PC who fights from a distance, aims at the low end.** One for a front-liner aims at the high end.

**Lucas's question on the Daily:** in Basic Attacks, 2.2 to 2.6 at 1 AP. That is about twice a 1 AP Round card and 1.3 to 1.45 times an Encounter card. "1.8" or "2" as a multiple of the AP works only at 1 AP; past it, add, don't multiply.

## What my check doesn't settle

- **What a point of a PC's Health is worth.** My model gives back half of a card's non-damage worth as Health kept; that is an assumption, not a result. The Ruler's own line (one point of PC damage saves the party 0.30 to 0.50 Health) makes one Health kept worth 2 to 3 damage inside a fight, before counting that only Rally Points and Rests return it. I did not test it.
- **The Reaction rate** is a guess, and it is what separates my table from the README's. A count of AP spent on Reactions in the playtest logs would settle the 2 and 3 AP Round cells better than any third model.
- **The level of the whole scale** rests on the 0.43 holding for cards as it does for Basic Attacks. If cards lose less at the table than plain attacks do, every cell is too high; if more, too low.
- No map, no conditions played out, no Areas, no disruption. Level 1 only.
