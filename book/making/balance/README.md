# How strong a card should be: the strength run (2027-01-02)

**State: decided (Lucas, 2027-01-02, "yes to all three"): the scale, 2 for 1 on Health, the double price of what weakens an enemy.** The cards were priced again by `PRICING.md`; the changes proposed are in `final-list.md`. Asked by Lucas: "see the sweet spot [...] this needs to be exact". Files: `BRIEF.md` (the question), `cards-classes.md` and `cards-spells.md` (every player card priced), `research.md` (other games), `sim-b.md` and `sim-b-code/` (a simulation written apart), `sim-a/` (mine; criteria in `criteria.md`, results in `results.txt` and `scale.txt`).

## The proposed scale

In **Basic Attacks**: 1 is one full Basic Attack with the same weapon. Damage and effects together, on average, misses counted.

| | 1 AP | 2 AP | 3 AP |
|---|---|---|---|
| **At-will** | 1 | no card yet | no card yet |
| **Round** | 1.1 to 1.35 | 1.6 to 2 | 2.4 to 3 |
| **Encounter** | 1.75 | 2.5 | 3.5 |
| **Daily** | 2.25 | 3.25 | 4.5 |

**The same in one line:** count one Basic Attack for each AP. A Round card of 2 or 3 AP is worth that count, or up to a fifth less; an Encounter card, half an attack more than the count (three quarters at 1 AP); a Daily, one and a quarter to one and a half more. The numbers are good to about a quarter of an attack at 1 and 2 AP, half at 3: a card that close is right.

**1 point of Health really kept on a PC is worth 2 points of damage** (`prevention.md`; it can be 1.5 to 3). Lucas: "HP is the 'absolute ruler'". Count the points really used, then double. Used once the damage is known: all of it, up to the blow. Chosen before the roll: 72% of it. Guard: 30 to 45% is used. Damage moved to another PC: 0. An enemy's healing or prevention: 1.

- **The unit stays full Basic Attacks** (Lucas). Two full ones are the top of a 2 AP Round card, three the top of a 3 AP one.
- **Why less than two:** a PC's later Basic Attacks are Doomed (0.63 to 0.68 of a full one) and the fourth AP often buys none, so those AP do less than two full attacks today. This does count the Doomed one, against Lucas's "never", to set the multiple, not the unit.
- **Encounter is about 1.5 times what its AP do today and Daily about 2 times,** the multiples of 13th Age and D&D 4e. At 1 AP both are raised a little, to stay at least 25% over a Round card.
- **The price of 2 AP depends on the turn.** In the 17 logged fights a 2 AP card replaced about 1.2 Basic Attacks (1.3 with one move, 1.7 with two). The blind check put its centre at 2 by guessing a Reaction in 30% of rounds; in play Reactions took 4% of the AP. So the top of the cell is 2, not its centre.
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

## Today's 68 cards against it (protection counted 1 for 1, so to be counted again; Chapter 14's prices, which run low; counted by the reviewer on the first draft of the scale)

| | Under | In | Over |
|---|---|---|---|
| At-will, 1 AP | 9 | 0 | 0 |
| Round, 1 AP | 11 | 9 | 2 |
| Round, 2 AP | 22 | 2 | 1 |
| Round, 3 AP | 5 | 2 | 0 |
| Encounter | 4 | 0 | 1 |

With the Ruler's prices for effects, the typical class card is already in the bands (1.30, 1.78 and 2.52 Basic Attacks for 1, 2 and 3 AP).

## The second round of checks

- **Blind check** (`check-c.md`, done before reading this page): the same 1 AP cells, the same finding that 10 to 35% over two full attacks is too much; higher cells at 2 and 3 AP. The gaps move a normal fight by about 0.1 round. It asked for a simpler form: the one line above.
- **Playtests** (`playtest.md`, 17 fights, one player, level 1): Techniques did 1.39 Basic Attacks (give or take 0.26), 2 AP Round cards 1.77 (0.17), 3 AP ones 2.13 (0.30); fights lasted 3.4 rounds. No Daily was ever played and a 1 AP Encounter card once.
- **Smite is already 42% of a Paladin's damage in the logs.** So much of an Encounter card's worth should be effects.
- **"Cards make fights easier"** isn't shown by play: the newest seven fights took what the score says.

## What isn't known

The models have no map, Reactions, healing or conditions, and count effects as damage. An Elite fight comes out easier than its score in simulation B. The commitment (disruption, flexibility) has no measured price; no game read gives one.
