# The spec files of the old SIM (from `book/ruler/README.md`, 2026-12-31)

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
