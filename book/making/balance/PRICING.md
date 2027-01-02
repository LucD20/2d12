# How every card is priced (the rules of the second pricing, 2027-01-02)

Decided by Lucas ("yes to all three, price every card again"): the scale, 2 for 1 on a PC's Health, and the double price of what weakens an enemy.

## The scale

In full Basic Attacks with the same weapon, one use, damage and effects together, misses counted:

| | 1 AP or 1R | 2 AP or 2R | 3 AP |
|---|---|---|---|
| **At-will** | 1 | no card yet | no card yet |
| **Turn** (proposed) | 1 to 1.2 | 1.6 to 1.8 | |
| **Round** | 1.1 to 1.35 | 1.6 to 2 | 2.4 to 3 |
| **Encounter** | 1.75 | 2.5 | 3.5 |
| **Daily** | 2.25 | 3.25 | 4.5 |

- **Near enough:** 0.25 at 1 and 2 AP, 0.5 at 3. But a 1 AP card under 0.9, or over 1.5, is out. Only a card outside the near enough is changed.
- **A Reaction** (proposed) uses the row of its Frequency and is priced when its moment comes: it is paid only then. A moment that comes less than about once in two rounds may be worth more: say so.
- **Surge a card must spend** (proposed) adds about 3 points (2 to 5) to what it should give, each.
- **The unit:** Longsword 11.2, Arming Sword 8.5, Dirk 7.5, Recurve Bow 6.8, Hunting Bow 6.5. No weapon: adjacent 8.5; 2 to 6 squares 7.6; 8 or more 6.8.

## The prices

- **Hands** (Lucas, 2027-01-02: "hand free is quite big when items come around"). What needs two hands deals more, what leaves a hand free less, and the whole should be equal. An At-will with no weapon sits at about 0.85 and isn't under. **The last free hand is worth more than a second one** (his thought; proposed: about 1.5 to 2.5 points for the first, about 1 for the second). A spell with [Handle] uses one hand.
- **Damage:** exact. Each creature of an Area or of several targets: two creatures.
- **Conditions:** Chapter 14's table, times the chance to land. **Put on an enemy, six count double:** Pressed, Daunted, Dazed, Slowed, Provoked, Staggered (Pressed and Daunted 1.5, so 3 a point; Dazed and Slowed 3, so 6; Provoked and Staggered (Reactions) 1, so 2). Dazed or Slowed 2 is more than twice 1; Staggered (Round) is a lost Round Action: use the Ruler's range.
- **A Bane, or anything else that lowers an enemy's damage,** is Health kept: what it stops, times 2. One Bane on a Standard's Basic attack 0.8, on their Round Action 1.3, before doubling.
- **Never double the Ruler's own ranges** (`cli.mjs conditions`, on a creature): they are already converted.
- **Health kept on a PC:** the points really used, times 2. Damage known: all, up to the blow (10 for a Standard's Basic attack that lands, 18 for their Round Action). Before the roll: 72%. Guard: 30% used, 45% on a front-liner. Healing without a Rally Point: 1.5. Moved to another PC: 0. Stops a fall: 10 more, a guess, shown apart.
- **The rest:** the guesses of `cards-classes.md` (method, 8) and `cards-spells.md` (effect prices). Keep them the same in both tables.
- **Least, middle, most** for each; the verdict uses the middle, and says when the range covers the whole cell (then: can't tell, no change).
- **A card that mostly bends a rule** gets words and a comparison, no ratio and no change.

## A change

The smallest one that brings the middle inside. Numbers first; never a new mechanic, never another AP, Frequency or Distance. Keep the order of the Tiers, the dice's shape fitting the Flavor (many small, one big, flat and dice), a Critical that is never weaker than it was, and the class's feel. Check it with the Ruler (`cards --draft`). If the worth should be an effect, say which already on the card could grow.
- **Dice follow the Flavor** (Lucas): more dice, many little attacks; one big die, one big hit; a small flat number and dice, a small sure hit; a big flat number and dice, a big sure hit. Never repeat another card's damage ladder at the same cost.
- **Judge for the whole game:** the Standard, with a margin. Never today's creatures, classes, a pregen, or how their Health splits between Vigor and Resolve. Never argue from `set-aside.txt` or `archive/`.
