# Numbers: what a card is worth

For us only: none of this goes in the book. The Ruler does the counting; this says what to ask it and how to read the answer. The dice's shape is in `book/dice-guide.md`.

## How to price a draft

1. **Write the draft as a card file** (`{"cards": [ ... ]}`, copied from a live card of the same kind).
2. `node book/ruler/cli.mjs cards --draft draft.json --weapon Longsword`: its average damage, and what it could not price. "No one has read its words" isn't a mistake in your card: the Ruler has no price for something it says. Its damage still counts; `verdict` refuses the card, so compare it by hand.
3. `node book/ruler/cli.mjs verdict --draft draft.json --weapon Longsword`: what it adds to a whole turn, standing, charging, or having to move first.
   **A new weapon:** `--weapon` takes only finished ones. Price with the nearest and say so.
   **A creature:** `cards --draft` only, beside `node book/ruler/cli.mjs creature grunt` (or their rank). `verdict` compares with a player's weapon.
4. **Put its siblings beside it:** the same commands with their names.
5. **Tell Lucas three things apart:** the damage (exact), the effects (mostly guesses), and what has no price. Never show a missing price as 0.

## What it is measured against

6. **A Standard,** with a margin: Defense 13, Health 50, +1 in the Attribute for a Save, or for an Attack against its DC. Never a creature of today.
7. **One measure for every kind of card** (Lucas: "the ruler should be universal"). Frequency and AP set how strong it is. A spell with Path 1 and School 1, a Talent and a class card of these levels are all at the same rate; they grow with their level, by how much isn't set (Lucas, 2027-01-01).
8. **Look at the turn too.** `verdict` shows what a card adds to a whole turn, where later Basic Attacks are Doomed. It tells how the card plays; its strength is set by the table below.
   **So 1 AP, or 1R, is worth** between 0 (a turn of three Strikes with an AP to spare) and a Doomed Basic Attack (4.6 to 7). A Reaction worth about 5 to 7 when it comes is a fair place to start (Claude's reading); Lucas wants it "worth much closer to a normal AP".
9. **An Area or several targets** counts as two creatures.
10. **A Version:** each AP past the first adds at most half the cheapest Version's worth in numbers; the rest buys something different.
11. **Health kept on a PC** is shown beside damage dealt, and is worth more than it: 2 for 1 (Lucas, 2027-01-02), counting only the points really used (`balance/prevention.md`). Damage moved to another PC is 0; an enemy's healing or prevention is 1.
12. **A condition's price** is Chapter 14's table, times how often it lands. **Six count double when a PC puts them on an enemy,** because they save PC Health: Pressed, Daunted, Dazed, Slowed, Provoked, Staggered (Lucas, 2027-01-02). The table is "a margin, not a target". For what it lacks (a Boon, Doomed) run `node book/ruler/cli.mjs conditions` and give its range, never doubled: it is already converted.

## How strong, by Frequency

**Decided (Lucas, 2027-01-02);** how it was found: `balance/README.md`, how to price with it: `balance/PRICING.md`. In full Basic Attacks with the same weapon, damage and effects together. A card with no weapon uses the Recurve Bow's (6.8) if it reaches far, the Arming Sword's (8.5) if it is up close.

| | 1 AP | 2 AP | 3 AP |
|---|---|---|---|
| **At-will** | 1; about 0.85 with no weapon (a hand stays free) | no card yet | no card yet |
| **Round** | 1.1 to 1.35 | 1.6 to 2 | 2.4 to 3 |
| **Encounter** | 1.75 | 2.5 | 3.5 |
| **Daily** | 2.25 | 3.25 | 4.5 |

Good to about a quarter of an attack (half at 3 AP): a card that close is right.

Turn cards and Reactions have no number yet. A 3 AP Daily with a heavy weapon puts at most about 3.5 of its worth in damage on one creature: the rest is effects or other creatures.

**Never judge a card on its damage alone.** Add, each on its own line and as a range (least to most): the other creatures it usually hits; its conditions, times how often they land (`cli.mjs conditions`); its range, and whether it works while Engaged; what it makes an enemy spend (1 AP is 3.5 to 7 for a Standard) or saves an ally. A card that mostly bends a rule isn't measured against damage at all: say what it does, what else would get the same result and for how many AP, and who can answer it.

**Raising or lowering damage starts at the Flavor,** never at the number: read it, pick the shape with `book/dice-guide.md`, then fit the average, and say why it fits (Lucas, 2027-01-02).

## The odds

The chance of each Tier, +2 against the number:

| Against | Tier 1 | Tier 2 | Tier 3 |
|---|---|---|---|
| 11 | 17% | 47% | 37% |
| 12 | 22% | 46% | 32% |
| **13** | **28%** | **45%** | **27%** |
| 14 | 35% | 42% | 23% |
| 13, Doomed | 57% | 37% | 7% |
| 13, Favored | 7% | 41% | 52% |

13. **A Critical** is about 1 in 22, inside the Tier 3.
14. **A Boon** moves the roll as 1 less on the DC does.
15. **A Save with +1 against DC 13:** 35% Tier 1 (the worst for them), 42%, 23%.

## What today's cards deal

One use, misses counted. A picture, not a rule: most were written before there was one measure.

| Card | Average damage |
|---|---|
| Basic Attack: Longsword, Arming Sword, Dirk, Hunting Bow | 11.2, 8.5, 7.5, 6.5 |
| The second and third Basic Attack (Doomed), the same weapons | 7.0, 5.6, 5.1, 4.6 |
| At-will, no weapon | 5 to 7 |
| 2 AP Round, a weapon, one creature | 6 to 16, the middle 11 |
| 2 AP Round, no weapon, one creature | 6 to 17, the middle 7.5 |
| 2 AP Round, an Area or several, each creature | 4 to 6 |

16. **A second AP** adds about a third of a Basic Attack in damage; the effect is the rest.
17. **No number** for how often a Reaction's moment comes, for moving creatures about, or for an effect on the ground. Say your estimate, and that it is one.

## A placeholder for a Talent

A pick is worth about a quarter of a Basic Attack more, each turn, than the best other use of the same AP, in the situation it is for. Lucas's placeholder of 2026-11-20 was on a scale no longer used; the quarter is Claude's conversion. A place to start, not a limit.
