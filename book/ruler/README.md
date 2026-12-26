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
- **`check/bookcards.py`**: the second reader, from the book's card files alone. The same rule as the referee: never copy between it and `exact/`.
- **`check/cards.json`**: 43 cards by hand, the cards on one side only, the known errors.
- **After any change to a card or to this code:** `node book/ruler/check/cards.mjs` (2 seconds).

## The turn and the verdicts (`exact/turn.mjs`, `exact/verdict.mjs`; pack 3, 2026-12-24)

- **`node book/ruler/cli.mjs verdict [name]`**: is the card in its band? A use against a Basic Attack with its own weapon, then the best 4 AP turn with the card against the best without it: standing, charging, must move. With a name it also prints each rider and the turn chosen. Options: `--who`, `--def`, `--save`, `--mod`, `--weapon`, `--draft file.json` (the Fighter before Foundry has it).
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
- **A log's map in the SIM:** `node book/ruler/sim/logreader.mjs fight.json --map out.txt` writes the thin walls too (`;wall x0 y0 x1 y1 ms`; `map.mjs`): they block Line of Effect, steps, corners and Forced Movement. Checked by `node book/ruler/check/walls.mjs` (10 seconds) on The Burnt Chapel.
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
- **Kept in place for Foundry tests & frozen SIM:** `spec.mjs` (`t177`, `t178`), `map.mjs` + `maps/` (`t246`, `t247`), `bestiary-today.mjs` + `sim/` (`t246`), `fights.txt`, `rework/`, `classes/`, `catalogue/`, `encounter-score/`.
- **Archived to `archive/ruler-old/legacy-2026-11/`:** 42 superseded pre-Pack-R / Pack-R scripts, `worth.json`, and 18 stale `.md` reports (verified 0 runtime/test callers).
- **Archived to `archive/ruler-old/worth-2026-12/`:** `dice.mjs` (the averages), `weapon-worth.mjs`, `technique-worth.mjs`: pack 3's `verdict` and `weapons` replace them.

### The spec files

**The cards come from `book/cards/*.json` (pack CS, 2026-11-03):** a build gets one `action` line per Version of every card its turns, reactions and Linked Actions name, with the card's other Versions (`cardLines` in spec.mjs: every card of the book since CS-3), so a class file no longer writes them; a Passive is the build's choice, so the class file names it (`passive Hallowed Stance`, `passive Marked Quarry`) and the card's ruler string fills the line. A class file's own full `action` or `passive` line for the same name overrides the card's (the pre-A1 Archer builds archer-1..3, the old cards of catalogue/paladin.txt and archer.txt, paladin-book-1, the simplified Smite of catalogue/talents.txt). `[PMod]` in a card's ruler string is the build's `power-mod`. The format of a card and of its `ruler` string: `book/cards/README.md`.

One thing per line; `#` starts a comment. A class file (`classes/paladin-1.txt` is the full example):

| Line | Example | Meaning |
|---|---|---|
| `class`, `role`, `level` | `class Paladin` · `level 1` | Its name (the party in fights.txt uses it, with the level) |
| `attributes` | `attributes body 2, mind 1, instinct 0, appeal 0` | |
| `health` | `health body x4 +3, mind x3 +4` | Multiplier and species bonus: ⌈((Attribute + 2) × mult + species) × (level + 10) / 10⌉ (the book since E3: (Level + 17) / 16; the class files keep the old factor unless they say `health-factor`) |
| `armor`, `ward` | `armor 3` | AD = 11 + armor; WD = 11 + Power Modifier + ward |
| `weapon-mod`, `power-mod`, `rally` | `rally 6` | Modifiers; the class's Rally value (Rally Points = rally + ⌈(Body + Mind + level) / 2⌉) |
| `targeted` | `targeted 1.5` | How often NPCs choose this PC (1 = as often as anyone; a tank in front more, an archer behind less) |
| `weapon` | `weapon Crossbow (ranged, projectile, reload, range 10/20/40): 0 / 1d4+2 / 1d10+2` | Its properties in brackets, then Tier 1 / 2 / 3. A [Weapon] Action takes Ranged or Melee from it, and Shot when it is Projectile. `range` (the map model): normal / far / maximum; melee 1 and ranged 10/20/40 by default |
| `speed` | `speed 6` | The map model: species + class (Human 5; Archer +1) |
| `vigor`, `resolve` | `vigor 23` · `resolve 12` | Pack R's sheet (the catch-up): the Health thresholds as the sheet shows them (Chapter 4: the class's Stage line + the species). With them Rally Points = the Rally value + the Stage. Without them: the `health` line's old formula |
| `hook` | `hook ally` · `hook quarry` | The class's Escalation hook (the Paladin: an ally within 5 squares becomes Bloodied or goes Down; the Archer: its Marked Quarry goes Down) |
| `no-opportunity` | | It never makes the basic Opportunity Attack (every build has that Reaction without a line, while `RULES.oaAll`) |
| `reaction` | `reaction Opportunity Attack: opportunity` · `reaction Quick Draw: quick-draw` | The map model: Reactions it makes with the AP it keeps after its turn |
| `action` | see below | One Version of an Action (write Versions as `Smite 2`, `Smite 3`: they share Frequency) |
| `passive` | `passive Marked Quarry: boon 1 shot strike quarry` · `passive Killer's Focus: escalation 2: extra 1d6 first shot strike weapon` | Always on (from an Escalation) |
| `turn` | `turn Main: Smite 2, Weapon Attack, Weapon Attack, move 1` | A turn: Actions in order; `move N` spends AP (the map model: only when it moves); `advance`, `evade 1`, `evade 2` (the Basic Actions: Speed, 1 square, half Speed); `(reload shot)` after a Weapon Action makes it a Reload Shot; `(keep 2)` after an Escalation Active spends it only if 2 are left after (holding for a passive) |
| `plan` | `plan Opening, Main` · `plan Nova, Consecrate \| Main, Main` | The turn of round 1, round 2...; the last one repeats. `A \| B`: A while its Encounter and Daily Actions are unused (a Daily only in a hard fight), else B |
| `when` | `when ally below 50%: Heal` · `when self below 35%: Steel` · `when unloaded: Reload turn` · `when engaged: Kite` | A turn that replaces the plan's (`engaged`: the map model, it starts its turn next to an enemy) |
| `health-factor` | `health-factor 1.65` | Progression models (pack LV): the level factor of Health instead of the book's (level + 10) / 10 |
| `damage-scale` | `damage-scale 1.4` | Pack LV: every damage it deals × this (growth that is on no card: model C's +10% a level) |
| `keep-best` | `keep-best 1 power` | Pack LV: its Actions with these traits roll N extra dice of the largest size rolled and drop the lowest N of that size |
| `overcast-floor` | `overcast-floor 1` | Pack LV: once a fight, an Action that costs Escalation costs up to N less (the round-1 floor) |

**Escalation fallback (pack LV):** when a turn names an Action whose Escalation you don't have, a lower Version of it that you can pay for is used
instead (`Bolt 3` → `Bolt 2`...; write Overcast as Versions with `escalation N`); with no such Version it is skipped, as before.

An `action` line is fields separated by `|`: the name, then any of
`ap N` · a Frequency (`at-will`, `turn`, `round`, `encounter`, `daily`) · `traits a b c` · `vs ad` / `vs wd` / `vs save instinct` / `vs dc 13` ·
`tiers T1 / T2 / T3` (damage as the book writes it: `[B] 1[W] + [Mod] + [M] 2d6 Ho`; pools and damage types are read and ignored) ·
`escalation N` · `favored` (its own roll is Favored) · `area N` (how many creatures it hits) · `allies N` and `rounds N` (how many allies a buff, heal or area reaches, and for how long) · `does Weapon Attack x2` (Linked Actions) with `each boon 1` / `each extra 1d6` and
`different` (each against a different creature) · `then Smite Light` (a Linked Action after its roll) · effects.

Effects: `on 2+: ...`, `on 3: ...`, `on 1: ...` or `always: ...`, several separated by `;`:
`boon N next <traits>` · `bane N next ...` · `empowered N next ...` / `empowered N turn` (every Action of the turn) · `favored next ...` ·
`extra 1d8 next @Smite` (`@Name`: only that Action) · `vulnerable N` · `taunt N` (Banes on the target's attacks against others) ·
`heal N` (the most hurt ally uses N of its Rally Points; `heal N self`: you do) · `debuff Prone` (counted in the day report only) · `defense N ally` / `defense N allies` / `defense N self` (until your next turn) · `reload` ·
`reduce N` (a passive: each NPC hit deals N less; `reduce 2 adjacent 1`: also for 1 adjacent ally, the one most often in front) ·
`mend 1d8 any` (new Health, not a Rally Point: `any` the most hurt of you and your allies, `ally`, `self`) · `surge 1d8` (the next ally who damages the target before your next turn deals that extra, credited to you) ·
`banes N strike power` with `area`/`rounds` (the enemies in the area take N Banes on their Strikes while it lasts) · `heal-dice 1d4` with `allies`/`rounds` (they heal it at the start of their turns) ·
`bonus N <traits>` (a passive: +N damage on matching Actions that deal damage) · `rally-bonus N` (a passive: you and your allies heal N more for each Rally Point; the best one in the party counts) ·
`block 1d6+[Mod]` (price list only: a ward Reaction that takes that much off one hit on an ally) ·
`debuff Hindered (EoT)` / `debuff Hindered (until it moves)` / `debuff Immobilized (EoT)` / `debuff Immobilized` (until it escapes) / `debuff Prone` / `debuff Slowed 1` (the map model puts them on the NPC) · `push N` / `pull N` / `slide N` (Forced Movement) · `evade N` (you Evade before the roll: Rolling Shot) ·
`cover` (your next Strike ignores Cover) · passives `steady-nerves` and `long-draw`. The traits after `next` must all be on the Action (the book's [Shot, Strike] rule);
`quarry` limits it to your Marked Quarry.

The fight (`fights.txt`): `level`, `runs`, `defenses`, `party Paladin, Paladin, Archer, Archer`, and `encounter <name>: 4 standard` or
`1 elite, 2 standard high` (a rating after the role, Medium by default; `ranged` for a ranged Basic attack, `speed-6` for another Speed, `power` for a Ward Defense attacker, `wmod-high` / `pmod-low` for a Modifier's rating). The map model's settings: `map on` / `map off`, `map start 8`, `map back 2`, `map cover 5% 2, 15% 1` (`3` is High cover: Doomed), `map npc-reactions elite` (only before pack R: now every creature has the Opportunity Attack) (map.mjs `MAP`). Days: `day-runs 1000`, `day <name>: <fight> | <fight> | ...` and
`day-party <name>: paladin-smite-1, archer-1, ...` (class file names; the NPCs use the party's level). A Daily Action is kept for a hard fight (CV 1.25 or more per PC) or the last fight of the day. `party` takes file names too. NPCs are the Bestiary's at that level with Foundry's default
ratings (Body High, the rest Medium): a Standard has 57 Health, Defense 13, Modifier +2. What the fight leaves out: Rally Points used by the PCs themselves, NPC special Actions, Body and Mind as two pools,
and (with `map on`) walls, Difficult Terrain, elevation and Large creatures; with `map off`, all positions and Reactions.

History (the frozen SIM, Pack R, the PC budget): `archive/ruler-old/ruler-README-history.md`.
