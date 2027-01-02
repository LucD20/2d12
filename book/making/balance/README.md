# How strong a card should be: the strength run (2027-01-02)

**State: a proposal. Lucas decides.** Asked by Lucas: "see the sweet spot [...] this needs to be exact". Files: `BRIEF.md` (the question), `cards-classes.md` and `cards-spells.md` (every player card priced), `research.md` (other games), `sim-b.md` and `sim-b-code/` (a simulation written apart), `sim-a/` (mine; criteria in `criteria.md`, results in `results.txt` and `scale.txt`).

## The proposed scale

In **Basic Attacks**: 1 is one full Basic Attack with the same weapon. Damage and effects together, on average, misses counted.

| | 1 AP | 2 AP | 3 AP |
|---|---|---|---|
| **At-will** | 1 | 1.65 | 2.25 |
| **Round** | 1.1 to 1.35 | 1.65 to 2 | 2.25 to 2.75 |
| **Encounter** | 1.5 | 2.5 | 3.4 |
| **Daily** | 2 | 3.3 | 4.5 |

- **Where 1.65 and 2.25 come from:** what the same AP do today: a Basic Attack, then Doomed ones (1 + 0.63 + 0.63 with a Longsword, 0.66 with an Arming Sword, 0.68 with a Recurve Bow).
- **Encounter is that, times 1.5; Daily, times 2.** The same multiples as 13th Age's targets and D&D 4e's count.
- **Two full Basic Attacks is the top of a 2 AP Round card,** not its floor. It already pays about 23% over what the 2 AP would do: the price of a single activity.

## Why not 10 to 35% over two full attacks

- The turn: 2 AP at 1.2 times two full attacks makes a Longsword turn 78% stronger standing (42.7 against 25.2 with 4 AP) and 51% after a move. Real turns mix, and targets die early: 38 to 55% over a fight (simulation B).
- The fight: the normal fight takes 37% of the party's Health with Basic Attacks alone, 30 with a 1 AP Round card, 30 with a 2 AP one on the proposed scale, 26 on the two-full scale. So on the proposed scale the 1 AP and the 2 AP card are worth the same to a party; on the other, every PC should take a 2 AP one.
- A 2 AP Round card there helps more, every round, than one Encounter card at 1.5 (simulation B).

## One use against a fresh Standard (Health 50), all damage, raw dice

| | Encounter 2 AP | Encounter 3 AP | Daily 2 AP | Daily 3 AP |
|---|---|---|---|---|
| Longsword | 56%, drops it 9% of the time | 76%, 26% | 74%, 27% | 100%, 60% |
| Arming Sword | 42%, 0% | 57%, 11% | 56%, 9% | 76%, 27% |
| Recurve Bow | 34%, 0% | 46%, 0% | 45%, 0% | 61%, 17% |

So **a 3 AP Daily never puts all its worth in damage on one creature:** at most about 3.5 Basic Attacks of it. The rest is effects or other creatures.

## What doesn't pass, said plainly

- **An Encounter card's share of a PC's damage** is 34 to 40% at 2 AP in normal and hard fights (the criterion: 35%).
- **Rounds:** with every PC using a Round and an Encounter card, all damage, every time, the normal fight lasts 2.3 rounds in simulation A; the criterion was 2.5. Basic Attacks alone give 3.1 there, against 3.4 in simulation B. Worth that is effects doesn't shorten a fight the same way.
- **Resting after every fight** always pays with a Daily. No number fixes that; the fights a day do.

## What isn't known

The models have no map, Reactions, healing or conditions, and count effects as damage. What damage kept off is worth (1 or 2.5) decides whether protective cards are the weakest or the strongest. An Elite fight comes out easier than its score in simulation B. The commitment (disruption, flexibility) has no measured price; no game read gives one.
