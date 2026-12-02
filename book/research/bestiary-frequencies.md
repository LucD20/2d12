# How often things occur across fantasy bestiaries

## 2026-12-02: asked by Lucas, to price cards "against the overall possibility"

**The question (Lucas):** "we arent comparing to the current enemies, we are comparing to the overall possibility [...] Should we run a research on bestiaries to get an idea of that? I dont know if it will be helpful as each system create their own monsters their own way." Claude's answer: games' numbers don't carry over, but **how often things occur** does. So this file counts shares of creatures, never damage numbers.

**How far to trust this file.** One pass by an agent (Fable, high effort). [counted] = counted by script from a full monster list (the scripts are in `raw/bestiary-frequencies/`; they take the source files as arguments); [read] = a count stated by a source. Cells read **all levels / the low band** (5e CR 5 or less, PF2e level 5 or less, 13th Age level 4 or less, Draw Steel levels 1 to 3).

**Samples.** 5e SRD 2014: 334 monsters (245 low); 5e SRD 2024: 341 (251); Pathfinder 2e Monster Core 1 and 2: 840 (403), and NPC Core 270 for equipment; 13th Age Archmage Engine SRD 4.0 monsters: 579 parsed of 637 (241), a PDF text parse (±3 points); Draw Steel: 416 (210), humanoid-heavy; 4e Monster Manual 1: 487, from an EN World count [read]. **Lucas's three private rulebooks hold no bestiary** (13th Age 2e is the Heroes' Handbook; the 4e file is the Player's Handbook; DC20 0.10.5 has no monsters).

### 1. Damage types dealt (share of creatures able to deal it) [counted]

| Type | 5e 2014 | 5e 2024 | PF2e | 13th Age | Draw Steel | Rough consensus |
|---|---|---|---|---|---|---|
| Fire | 11 / 6 | 9 / 5 | 11 / 7 | 12 / 7 | 15 / 6 | **11 / 6** |
| Cold | 5 / 2 | 4 / 2 | 5 / 2 | 5 / 4 | 3 / 2 | 5 / 2 |
| Lightning | 5 / 1 | 5 / 2 | 5 / 3 | 6 / 3 | 5 / 5 | 5 / 3 |
| Acid | 7 / 4 | 6 / 4 | 5 / 5 | 6 / 6 | 5 / 3 | 6 / 4 |
| Poison | 10 / 7 | 12 / 10 | 12 / 11 | 11 / 10 | 8 / 8 | **11 / 9** |
| Necrotic / unholy | 4 / 4 | 8 / 6 | 10 / 6 | 8 / 4 | 15 / 10 | 8 / 5 |
| Radiant / holy | 3 / 1 | 5 / 4 | 3 / 1 (vitality; spirit 9 / 4) | 3 / 2 | 5 / 3 | 4 / 2 |
| Psychic | 1 / 1 | 4 / 3 | 10 / 6 | 17 / 15 | 8 / 5 | disagree, 1 to 17 |
| Thunder / sonic | 1 / 0 | 3 / 0 | 3 / 2 | 4 / 2 | 4 / 3 | 3 / 1 |
| Force | 4 / 3 | 5 / 2 | 3 / 1 | 4 / 1 | none | 4 / 2 |
| Physical or untyped only | 61 / 74 | 48 / 63 | 49 / 64 | 44 / 56 | 50 / 64 | **50 / 65** |

**The share of a creature's listed damage that is non-physical (5e) [counted]:** 22% all levels, 16% at CR 5 or less, 50% at CR 13+ (2014); 34% / 24% (2024). **Fire alone: 5 to 6% across all levels, 3.5% at CR 5 or less, 9 to 13% above CR 5.** Poison 6 to 7%; cold, lightning, acid 2 to 4% each; necrotic 2 to 4%. Averages over each creature's listed abilities, not damage a round.

### 2. Resistance or immunity, and weakness

| Type | 5e 2014 | 5e 2024 | PF2e | 4e MM1 [read] | 13th Age | Draw Steel | Consensus |
|---|---|---|---|---|---|---|---|
| Fire (resist or immune) | 16 / 11 | 16 / 12 | 14 / 9 | 14.6 | 9 / 7 | 8 / 2 | **14 / 9** |
| Cold | 12 / 8 | 14 / 9 | 10 / 6 | 3.1 | 4 / 2 | 1 / 1 | 10 / 6 |
| Lightning | 10 / 6 | 9 / 5 | 6 / 4 | 2.7 | 2 / 1 | 1 / 1 | 6 / 4 |
| Acid | 6 / 5 | 6 / 6 | 6 / 4 | 2.9 | 1 | 1 | 5 / 4 |
| Poison | 20 / 16 | 21 / 18 | 25 / 21 | 22.6 | 1 | 12 / 11 | **20 / 17** |
| Necrotic | 4 / 4 | 7 / 6 | 9 / 6 | 12.9 | 0 | 12 / 12 | 8 / 6 |
| Radiant / holy | 1 / 0 | 3 / 2 | 5 / 2 | 1.9 | 1 | 0 | 2 |
| Psychic | 3 / 2 | 4 / 3 | 12 / 9 | 0.2 | 1 | 9 / 13 | 3 to 12 |
| Thunder; force | 2; 0 | 2; 0 | 3; 0 | 2.3; 0.2 | 1; 0 | 0 | 2; 0 |
| Physical | 21 / 16 | 5 / 6 | 15 / 12 | about 4 | about 5 | 1 | 15 older, 5 newer |
| Weak to fire | 2 / 2 | 2 / 2 | 5 / 5 | 1.2 | 6 / 5 | 2 / 0 | 3 |
| Weak to radiant / holy | 0 | 0 | 9 / 6 | 9.0 | 7 / 7 | 8 / 4 | 8 where the game uses it |
| Any resistance or immunity | 49 / 38 | 46 / 33 | 49 / 38 | 43 | about 25 | 34 / 28 | 45 / 35 |
| Any weakness | 4 / 5 | 4 / 5 | 27 / 21 | 12.9 | 17 / 15 | 11 / 4 | 4 to 25 |

- 5e's poison is almost all immunity; its fire is 5 resist + 11 immune; 4e is almost all resistance. 5e 2014's physical row means "nonmagical weapons", which 2024 dropped.
- **Damage lost by type across published 5e monsters** [read, tomedunn]: poison 28.8%, cold 11.3%, fire 11.1%, lightning 8.1%, necrotic 7.4%, acid 5.5%, psychic 5.2%, thunder 2.0%, radiant 1.0%, force 0.4%, nonmagical physical about 12%; small below CR 5 except poison.
- **Fire dealers resist fire** [counted]: 28 of 37 in 5e 2014, 30 of 31 in 2024, 57 of 92 in PF2e.

### 3. Movement, reach, size [counted]

| | 5e 2014 | 5e 2024 | PF2e | 13th Age | Draw Steel | Consensus |
|---|---|---|---|---|---|---|
| Fly | 31 / 21 | 32 / 22 | 32 / 21 | 12 to 19 / 15 | 15 / 9 | **30 / 20** (15 / 10 in humanoid-heavy books) |
| A ranged attack roll | 18 / 18 | 21 / 20 | 31 / 33 | 34 / 33 | 44 / 42 | 20 to 40 |
| Any way to hurt at range | 42 / 29 | 43 / 32 | 71 / 60 | | | 45 to 70 / 30 to 60 |
| Reach over 1 square | 24 / 7 | 27 / 10 | 39 / 14 | no reach rule | 24 / 20 | **30 / 10** |
| Large or bigger | 45 / 31 | 47 / 34 | 46 / 23 | 31 / 15 | 25 / 17 | 45 / 27 |

High band (5e CR 13+, PF2e 13+): fly 70%, reach 78 to 85%, Large or bigger 85%. About 6 low-level PF2e flyers in 10 also have something ranged.

### 4. Equipment [counted]

| | 5e 2014 | PF2e Monster Core | PF2e NPC Core | 13th Age | Consensus |
|---|---|---|---|---|---|
| A manufactured weapon | 24 / 24 | 27 / 33 | 79 | 27 / 29 | **25 to 30 of a bestiary; 85 to 90 of humanoids** |
| Any worn armor | 10 / 11 | 11 / 16 | 48 | | 10 to 15 |
| Metal armor | 4 / 4 | 5 / 6 | 11 | | **5; about 20 of humanoids** |
| A shield | 3 / 4 | 1 / 2 | 3 | | **3; 5 to 15 of humanoids** |

### 5. Senses and condition immunities [counted; 4e read]
Darkvision about 60 / 55; blindsight or tremorsense about 20 / 15; **sees in the dark either way about 75 / 70**. Immune to: poisoned 18; frightened 10; charmed 10; prone 2 to 8; grappled or restrained 2 to 6; blinded 3 (paralyzed 10 in 5e, 27 in PF2e; bleed 20 in PF2e).

### 6. Groups, casters, healing [counted]
Minions: Draw Steel 28% Minion and 18% Horde; 13th Age 15% mooks (19% low). Swarms about 3%. Spellcasters: 5e 11 / 7 (2014), PF2e 44 / 32 (innate spells counted), 13th Age casters 10 / 7. Any self or ally healing: 5e 5 / 3, PF2e 14 / 8, 13th Age 8 / 5, Draw Steel 12 / 8.

### Where games disagree, and why
Psychic follows whether the game has a mental defense monsters attack. Cold and lightning resistance are a D&D-lineage habit; fire and poison hold everywhere. Weaknesses are a design choice (4% in 5e, 27% in PF2e); only "holy against undead and fiends" recurs. Physical resistance is being designed out. Flying, Large and reach follow the mix of creature types. **Level matters more than the game:** every non-physical share roughly doubles from the low band to all levels, and triples by the high band.

### How it applies to 2d12
- **A PC's Fire Resistance X is worth about 0.05 × X an incoming hit across the game** (about 0.04 at levels 1 to 3, 0.09 to 0.16 in the upper half), never 0. It comes in clumps: nothing in about nine fights of ten, nearly its whole value in the tenth. Poison 6 to 8%; cold, lightning, acid, necrotic 2 to 4% each.
- **A PC's Fire damage card** is blunted by about 14% of creatures (9% low, 25 to 35% high), and about 3% are weak to it: about **0.9×** an untyped card. Poison about 0.8×; cold 0.9×; lightning, acid, necrotic 0.93 to 0.95×; force 1.0×; Holy 1.0 to 1.08× if undead and fiends stay weak to it. Fire dealers mostly resist fire.
- **A disarm or "heat the metal" effect:** a held weapon on 25 to 30% of a bestiary, 85 to 90% of humanoids (about 50 to 60% in a humanoid-heavy campaign); metal armor 5% (20% of humanoids); a shield 3%.
- **Flight** matters against about 20% of low-level creatures, 30% overall, 70% late; most flyers also attack at range. **Reach over 1:** 10% low, 30% overall. **Large or bigger:** 27% low, 45% overall.
- **Darkness or blinding** is shrugged off by about 75% (darkvision) and 20% (no eyes needed); **poisoned** fails against 18%, frightened or charmed 10%, prone or grab under 8%.
- **Area damage against fodder:** 15 to 28% of stat blocks are minions where a game marks them.

### Sources
- Counted: [5e SRD 2014 (5e-bits)](https://raw.githubusercontent.com/5e-bits/5e-database/main/src/2014/en/5e-SRD-Monsters.json) · [5e SRD 2024](https://raw.githubusercontent.com/5e-bits/5e-database/main/src/2024/en/5e-SRD-Monsters.json) · Pathfinder 2e through the Archives of Nethys search index (elasticsearch.aonprd.com, behind [2e.aonprd.com](https://2e.aonprd.com)) · [13th Age Archmage Engine SRD 4.0, Monsters](https://www.pelgranepress.com/srv/htdocs/wp-content/uploads/2013/10/13th-Age-Archmage-Engine-v4.0_Monsters.pdf) · [Draw Steel, data-bestiary-json](https://github.com/SteelCompendium/data-bestiary-json).
- Read: [EN World, 4e monster resistance statistics](https://www.enworld.org/threads/4e-monster-resistance-statistics.248997) · [tomedunn, monster damage modifiers](https://tomedunn.github.io/the-finished-book/monsters/monster-damage-modifiers) · [dungeonmister, optimising for damage type](https://dungeonmister.com/guides/optimising-for-damage-type-in-dnd-5e/).
- Leads, not opened: GiantITP and EN World threads on resistances. Not reachable: 13thagesrd.com (410); no Gamemaster's Guide, 4e Monster Manual or DC20 bestiary in the private repository.
- Caveats: "dealt" for 5e and PF2e includes a short list of named damaging spells, not a caster's whole list; PF2e shields and 13th Age weapons are matched from item lines and attack names (likely low).
