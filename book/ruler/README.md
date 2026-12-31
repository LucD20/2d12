# The 2d12 Ruler

## The exact core (`exact/`, `check/`; packs 1 to 5 of `rebuild-plan.md`, 2026-12-24)

The new Ruler, built pack by pack. Whole distributions, never averages.

- **`exact/dist.mjs`**: a damage such as `4 + 1d6!` as the chance of each number. Text it can't read is an error, never a 0.
- **`exact/roll.mjs`**: the chance of each Tier of a roll and of a [Save] Action, on Foundry's own `calc.mjs`.
- **`exact/hit.mjs`**: one Action on one creature: Tiers, Critical row, Resistance, Weakness, Immunity, half, reductions, Guard, a Minion's ticks.
- **`check/goldens.json`**: 16 values worked out by hand, each with the book's line and the arithmetic. A line the book no longer has fails the check.
- **`check/referee.py`**: a second core in Python, written from `rules-src/` alone by an agent that never opened the JavaScript. **Keep it so:** whoever edits one must not copy from the other. If they disagree, stop; the book decides.
- **After any change:** `node book/ruler/check/check.mjs` (a second), `check/cards.mjs`, `check/turn.mjs`, `check/creature.mjs`, `check/lineup.mjs`, `node book/ruler/test.mjs`, and `node book/ruler/check/mutate.mjs` (about six minutes, or `--part core`, `cards`, `turn`, `creature` or `lineup`: it breaks copies of the code and counts what the checks notice; a mistake found later is added to its `KNOWN` list).
- **`logs/`**: Lucas's fights, from his worlds.

## The cards (`exact/cards.mjs`; pack 2, 2026-12-24)

`node book/ruler/cli.mjs cards` prints what every live card deals, a line for each Version and state, then what each card gives that has no price, and the cards with none and why. It is made when asked and never kept in a file, so it can't be older than the cards.

- **Options:** a name (`cards Smite`: its Tiers, odds and dice), `--who Paladin`, `--def 15`, `--save 3` (an Attribute: Saves and Attribute DCs), `--mod 1`, `--weapon Mattock`, `--draft file.json` (cards Foundry doesn't have yet), `--json`.
- **`exact/foundry.mjs`** takes the cards from the documents Foundry builds. **`exact/cards.mjs`** prices one card. **`exact/report.mjs`** writes the report.
- **`exact/notes.json`: a person's reading of the words no code can price,** tied to the wording. **After a card's text changes the report says "unread":** run `cards --unread`, read the words, then write the note again with the new `print`. Never copy the new print without reading. `needs` says what a price would take (`cards.mjs NEEDS`).
- **What a note can price:** `each` (a damage with no roll; with `tiers`, one only some Tiers deal: the card's roll, or with `save` the Save its text asks for), `instead` (a state's other damage: Hoarfrost), `uses`, `blow`, `gives`. Damage an Effect deals "on a Tier 2 or 3" is never counted as sure: with no note for it, the card is an error.
- **`check/bookcards.py`**: the second reader, from the book's card files alone. The same rule as the referee: never copy between it and `exact/`.
- **`check/cards.json`**: 52 values by hand, the cards on one side only, the known errors, and `knownRolls` (a card and Foundry disagree on the roll).
- **After any change to a card or to this code:** `node book/ruler/check/cards.mjs` (2 seconds).

## The turn and the verdicts (`exact/turn.mjs`, `exact/verdict.mjs`; pack 3, 2026-12-24)

- **`node book/ruler/cli.mjs verdict [name]`**: is the card in its band? A use against a Basic Attack with its own weapon, then the best 4 AP turn with the card against the best without it: standing, charging, must move. With a name it also prints each rider and the turn chosen. Options: `--who`, `--def`, `--save`, `--mod`, `--weapon`, `--draft file.json` (the Fighter before Foundry has it).
- **An Out-of-Combat Spell** has no turn to weigh, so no verdict.
- **Only Weapon Techniques have a band** (Lucas, 2026-12-18: 10% to 35% over). Every other card shows its percentages and no judgment. A Technique of more than 1 AP is judged on the turn; a Reaction, on what it keeps off a Standard's Round Action.
- **An Area or an "up to three" counts two creatures** (Lucas, 2026-12-24). Name the card to see 1 and 3.
- **`node book/ruler/cli.mjs turn [--weapon Longsword]`**: the plain PC's best turn at 4 AP and at 3, so what an AP is worth, and a Standard's turn. **`cli.mjs weapons`**: each weapon's worth.
- **`exact/turn.mjs`** knows which Actions are legal together (AP, 3 Strikes, Frequency), what a repeat costs, Linked Actions, and Boons given to a later Action. It tries every order.
- **`exact/prices.json`: what the riders are worth**, each tagged Ch14, Lucas or judgment. Most are guesses, so they are printed apart from the damage. They still judge the band. For the same card with pack 4's prices, `verdict` prints a range below the table.
- **After any change:** `node book/ruler/check/turn.mjs` (2 seconds). `check/turn.json` holds the decided Techniques, so a card whose verdict moves turns it red.

## Creatures and Conditions (`exact/creature.mjs`, `exact/conditions.mjs`; pack 4, 2026-12-24)

- **`node book/ruler/cli.mjs creature [name or rank]`**: a creature in three numbers beside its CV: the damage of its best turn, how many Strikes and turns a PC needs to drop it, and what its Encounter Action adds over the Actions the same AP would pay for. With a name: each turn, its Reactions, and what is left out.
- **`node book/ruler/cli.mjs conditions`**: what a Condition is worth in an Easy, a Normal and a Deadly fight (2, 3 and 4 Standards against 4 PCs). The victim's best turn is worked out again with the Condition on it; the difference is the price.
- **Two currencies, never mixed.** On a PC, a price is Health the party loses. On a creature, it is PC damage you would have to deal instead. In a Normal fight 1 point of PC damage saves about 0.4 Health, so the same Condition is worth more on a creature that gets to act.
- **Every price is a range**, from the turn it matters least to, to the one it matters most to. The least on a creature counts it acting 25% of the time, because the whole party strikes it.
- **Not priced:** Hindered, Forced Movement and Evade (they need a map), Winded, Riled, Staggered (Reactions). The [Auditory] and [Visual] traits count 0. Half-Blinded, Daunted and the rest say which part of them isn't counted.
- **`exact/drop.mjs`**: how long a creature, a Lingering or an Immobilized lasts.
- **After any change:** `node book/ruler/check/creature.mjs` (a second).

## Line-ups and the logs (`exact/lineup.mjs`, `exact/facts.mjs`; pack 5, 2026-12-24)

- **`node book/ruler/cli.mjs lineup "3 standard, 2 grunt"`**: the share of the party's Health a fight takes, beside the book's score. Ranks and live creatures mix; `--pcs 3`, `--health 45.5`. With no line-up: the book's twelve.
- **What it counts:** whole turns, overkill, ticks, squads, who goes first, an Elite's Encounter Action, three party weapons, the kill order. **What it doesn't:** Downs, the map, Reactions, healing, Guard, riders. It is a mean: one fight lands above or below it.
- **A dead creature's place is lost** (Lucas, 2026-12-24). The page prints the other reading on its own row.
- **`node book/ruler/cli.mjs facts`**: what the logs say: Tiers seen and expected, damage and movement a turn, creatures caught by an Area, each fight beside its score and its count. A new log goes into `logs/`, then into `exact/logs.json`.
- **`stop-1.md`**: what follows from it for Chapter 14, for Lucas to decide, and the forecasts of the next fights.
- **After any change:** `node book/ruler/check/lineup.mjs` (5 seconds).
- **A log's map:** `node book/ruler/logs/logreader.mjs fight.json --map out.txt` writes the thin walls too (`;wall x0 y0 x1 y1 ms`; `map.mjs`): they block Line of Effect, steps, corners and Forced Movement. Checked by `node book/ruler/check/walls.mjs` (10 seconds) on The Burnt Chapel.
- **Still open there:** a creature that began in Difficult Terrain gets no start square. A Burst isn't placed on a corner that touches a thin wall. On maps without thin walls, an area's Point of Origin isn't checked for Line of Effect from its user.

## Creatures, encounters and logs (`core/`, 2026-12-01)

Fast, exact math on today's finalized rules (4 AP end-of-turn, Doomed At-will Strike repeats, exploding dice `dN!`, Escalation 1–6 `dE`, 1/3 Rally, 3-tick Minions, Chapter 14 3-rating Bestiary & computed CV, Encounter Score). Imports Foundry's own [`calc.mjs`](../../foundry/twod12/module/calc.mjs) and [`roundrules.mjs`](../../foundry/twod12/module/roundrules.mjs) directly so formulas never drift.

- **`core/bestiary.mjs`** — Chapter 14 3-rating (`Low / Moderate / High`) NPC stats, computed CV (the Ratings' percentages, added), extra-ability `√(1 + X/D)` pricing, condition-rider margins, and Encounter Score.
- **The old card pricer** (`core/cards.mjs`, `core/weapons.mjs`, `current-report.md`) is in `archive/ruler-old/cards-2026-12/`: it dropped cards and read some at 0. Don't use its numbers.
- **`core/playtest.mjs`** — reads Foundry's Encounter Log JSON or stops with an error (since 2026-12-24; no Markdown reports). Health taken with its parts (enemies, their own side, themselves, no one named, corrections by hand), the Tiers rolled, exploding dice, the Encounter Score with `--cvs`.
- **Commands:**
  - `node book/ruler/cli.mjs cards [name]` (above)
  - `node book/ruler/cli.mjs npc --rank standard --hp high --dmg moderate [--speed 6]` (CV: the Ratings table's percentages added, Chapter 14)
  - `node book/ruler/cli.mjs encounter --pcs 4 100 100 100` (a Minion of another CV: `40m`)
  - `node book/ruler/cli.mjs analyze <log1.json> [log2 ...] [--fight 1] [--cvs 100,100,100] [--pcs 4]`
  - `node book/ruler/test.mjs` (fast self-test)

### Folder Layout & Archived Legacy
- **Still used by the checks and Foundry's tests:** `map.mjs` + `maps/` (`check/walls.mjs`, `t246`, `t247`), `logs/logreader.mjs` (`t523`, `t580`), `encounter-score/`.
- **Archived to `archive/ruler-old/sim-2026-12/` (2026-12-31):** the old SIM and all it read (`spec.mjs`, `sim/`, `classes/`, `catalogue/`, `rework/`, `fights.txt`): they ran on the old cards. Its README says how to run it.
- **Archived to `archive/ruler-old/legacy-2026-11/`:** 42 superseded pre-Pack-R / Pack-R scripts, `worth.json`, and 18 stale `.md` reports (verified 0 runtime/test callers).
- **Archived to `archive/ruler-old/worth-2026-12/`:** `dice.mjs` (the averages), `weapon-worth.mjs`, `technique-worth.mjs`: pack 3's `verdict` and `weapons` replace them.
