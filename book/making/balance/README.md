# How strong a card should be: the strength run (2027-01-02)

**State: a proposal. Lucas decides.** Asked by Lucas: "see the sweet spot [...] this needs to be exact". Files: `BRIEF.md` (the question), `cards-classes.md` and `cards-spells.md` (every player card priced), `research.md` (other games), `sim-b.md` and `sim-b-code/` (a simulation written apart), `sim-a/` (mine; criteria in `criteria.md`, results in `results.txt` and `scale.txt`).

## The proposed scale

In **Basic Attacks**: 1 is one full Basic Attack with the same weapon. Damage and effects together, on average, misses counted.

| | 1 AP | 2 AP | 3 AP |
|---|---|---|---|
| **At-will** | 1 | 1.65 (no card yet) | 2.25 (no card yet) |
| **Round** | 1.1 to 1.35 | 1.6 to 1.9 | 2.4 to 2.7 |
| **Encounter** | 1.7 | 2.5 | 3.4 |
| **Daily** | 2.2 | 3.3 | 4.5 |

- **The unit stays full Basic Attacks** (Lucas). A 2 AP Round card is worth 80 to 95% of two of them, a 3 AP one 80 to 90% of three; at 2 AP an Encounter card is 1.25 times two, a Daily 1.65 times.
- **Why less than two:** a PC's later Basic Attacks are Doomed (0.63 to 0.68 of a full one) and the fourth AP often buys none, so those AP do less than two full attacks today. This does count the Doomed one, against Lucas's "never", to set the multiple, not the unit.
- **Encounter is about 1.5 times what its AP do today and Daily about 2 times,** the multiples of 13th Age and D&D 4e. At 1 AP both are raised a little, to stay at least 25% over a Round card.
- **The true price of 2 AP depends on the turn:** a PC who stands gains from less, one who always moves or reacts needs up to 2 or more. 1.6 to 1.9 is for the mix of turns seen in play.
- **An Action that isn't a Strike** (a [Save] spell, an Area) can be added to three Strikes, so a 1 AP one aims at the low end.
- **No number yet:** Turn cards and Reactions (17 cards priced, no cell).

## Why not 10 to 35% over two full attacks

- The turn: 2 AP at 1.2 times two full attacks makes a Longsword turn 79% stronger standing (45.0 against 25.2 with 4 AP) and 51% after a move. Real turns mix, and targets die early: 38 to 55% over a fight (simulation B).
- The fight: the normal fight takes 37% of the party's Health with Basic Attacks alone, 30 with a 1 AP Round card, 30 with a 2 AP one on the proposed scale, 26 on the two-full scale. So on the proposed scale the 1 AP and the 2 AP card are worth the same to a party; on the other, every PC should take a 2 AP one.
- A 2 AP Round card there helps more, every round, than one Encounter card at 1.5 (simulation B).

## One use against a fresh Standard (Health 50), all damage, modelled dice

| | Encounter 2 AP | Encounter 3 AP | Daily 2 AP | Daily 3 AP |
|---|---|---|---|---|
| Longsword | 56%, drops it 9% of the time | 76%, 26% | 74%, 27% | 100%, 60% |
| Arming Sword | 42%, 0% | 57%, 11% | 56%, 9% | 76%, 27% |
| Recurve Bow | 34%, 0% | 46%, 0% | 45%, 0% | 61%, 17% |

So **a 3 AP Daily with a heavy weapon never puts all its worth in damage on one creature:** at most about 3.5 Basic Attacks of it. The rest is effects or other creatures.

## What doesn't pass, said plainly

- **An Encounter card's share of a PC's damage** is 34 to 40% at 2 AP in normal and hard fights (the criterion: 35%).
- **Rounds:** with every PC using a Round and an Encounter card, all damage, every time, the normal fight lasts 2.3 rounds in simulation A; the criterion was 2.5. Basic Attacks alone give 3.1 there, against 3.4 in simulation B. Worth that is effects doesn't shorten a fight the same way.
- **Resting after every fight** always pays with a Daily. No number fixes that; the fights a day do.

- **Every fight lands lower with cards** (the book's score is built on Basic Attacks): the normal one from 37 to about 27 with a Round and an Encounter card, and about 23 with a Daily. All four Dailies in a Hard fight can move it two bands.
- **Two Round cards in one turn** pass the 50% criterion for a PC who stands.

## Today's 68 cards against it (Chapter 14's prices, which run low; counted by the reviewer on the first draft of the scale)

| | Under | In | Over |
|---|---|---|---|
| At-will, 1 AP | 9 | 0 | 0 |
| Round, 1 AP | 11 | 9 | 2 |
| Round, 2 AP | 22 | 2 | 1 |
| Round, 3 AP | 5 | 2 | 0 |
| Encounter | 4 | 0 | 1 |

With the Ruler's prices for effects, the typical class card is already in the bands (1.30, 1.78 and 2.52 Basic Attacks for 1, 2 and 3 AP).

## What isn't known

The models have no map, Reactions, healing or conditions, and count effects as damage. What damage kept off is worth (1 or 2.5) decides whether protective cards are the weakest or the strongest. An Elite fight comes out easier than its score in simulation B. The commitment (disruption, flexibility) has no measured price; no game read gives one.
