# The strength run: brief (2027-01-02)

**The question (Lucas):** how strong should a card be by its Frequency (At-will, Turn, Round, Encounter, Daily) and its AP? "see the sweet spot [...] this needs to be exact, balance is the highest priority here now [...] compare to the HP of monsters".

## What he has decided

- One measure for every kind of card. A spell with Path 1 and School 1, a Talent and a class card of levels 1 and 2 are at the same rate. They grow by level; how much isn't set.
- The unit is a Basic Attack with the same weapon. 2 AP is measured against two **full** Basic Attacks, never a Doomed one: one 2 AP Action is a single activity, paid at once, lost whole if it is disrupted or misses. 3 AP against three.
- A Weapon Technique (Round) is worth 10 to 35% over its unit.
- A card is its damage **and** its conditions, range, creatures hit and the rules it bends. Never damage alone.
- Price against the Standard (Defense 13, +1 on Saves, Health 50) and the whole game to come, with a margin. Never today's roster, never one creature's pools, never cards in `book/cards/set-aside.txt` or `archive/`.
- Damage kept off an ally: shown apart; 1 for 1 when one number is needed. A condition has one price on a creature or a PC (Chapter 14's table, times the chance to land); the Ruler's model gives ranges.
- No Tier rule binds a Talent. Save or Attack is flavor only. Exact odds: `book/making/numbers.md`.

## Ground rules

Read what you need in `book/rules-src/` (02-turns, 04-health, 14-bestiary), the cards in `book/cards/stage0/`, the Ruler (`book/ruler/README.md`, `node book/ruler/cli.mjs`). Never read `book/*.html`. Edit no card, rule, guide or Ruler file; don't commit; don't start agents. Say what is exact, what is modelled and what is a guess. Report ranges, not a false point. Plain, short sentences; lines under 600 characters. If your numbers contradict a decision, say so plainly.

## Second round (Lucas, 2027-01-02)

- "Run one more checker just to make sure [...] And then see if its worth it. Also, an agent should compare to the playtest."
- **"1 damage prevented likely shouldnt be 1 to 1, because healing doesnt really exist out of rally points or resting. HP is the 'absolute ruler'."** This replaces the 1 for 1 above. How much more a PC's Health is worth than an enemy's is the question.
- Attach no repository. Write only your own file.
