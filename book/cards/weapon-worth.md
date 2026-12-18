# What each finished weapon is worth (2026-12-18)

**Lucas (2026-12-18):** "Put all weapons we have done so far (fully), and write it like this [...] with the number being how much it is worth". Made by `node book/ruler/weapon-worth.mjs` (`--mod 1` for Arms +1); rerun it when a row or a property changes.

**The unit:** the damage of one Basic Attack, Arms +2 against Defense 13, on the ruler's dice (`book/ruler/core/dice.mjs`). Every property is turned into that unit. Each line says where its number comes from: **[ruler]** the dice; **[Lucas]** his rule of 2026-11-12 (one-handed melee is +2 a Tier over ranged, two-handed +4); **[Ch14]** Chapter 14's conversions (an AP about 3 damage, a Boon about 1); **[judgment]** Claude's estimate. Riders and Techniques are not in it: a weapon's row and properties only.

**How the hands and range are priced:** a bow at b, one-handed melee at b + 2 a Tier with a free hand, two-handed melee at b + 4 with none. If the three are equal, a free hand is worth 2 a Tier and range 4 (Tiers 2 and 3 come up on 72% of Basic Attacks: 1.44 and 2.88).

## The findings

- **The one-handed weapons and the bows agree:** Arming Sword 10.1, Nadziak 10.2, Dirk 10.0, Kukri 9.8, Hunting Bow 9.8, Recurve Bow 9.9. Within 4% of each other.
- **The two-handers sit over them:** Longsword 11.4 (+13%), Mattock 12.4 (+22%). Their rows pay more for the lost hand than the +2 a Tier rule: the Longsword is +3 on Tier 2 and +5 on Tier 3 over the Arming Sword, and the Basic Attack's Tier 3 adds the bigger [D] again. Either a free hand is worth what the Longsword pays (about 2.7 a Basic Attack, not 1.44), or both two-handers are over. Decided 2026-11-16 (swords decision 4); Lucas's to judge.
- **Against the Longsword, the Mattock is +8.5%:** its row is level (+0.7%); its Puncture 3, Vicious, Relocate and Tool add about 0.9 the Longsword doesn't have. Ways back to it: the Tier 3 die a d6! (`0 / 4 + 1d6! / 9 + 1d6!`, total 11.8, +4%), or Vicious and Relocate off (11.8, +4%).
- **The shields are under:** Buckler 8.7, Round Shield 9.3. They are carried with a weapon in the other hand, so their total is half of a pair; and Shield 1 (1.0) is the widest guess here.
- **Arms +1** gives the same order (`--mod 1`).

## Each weapon (Arms +2)

**Arming Sword** (Swords, Basic)
- Melee: 0.00
- One hand: 1.44 [Lucas]
- Slash / Pierce (2 subtypes): 0.20 [judgment]
- [V] 0 / 3 + 1d4! / 4 + 1d6!: 8.48 [ruler]
- **Total: 10.13**

**Longsword** (Swords, Basic)
- Melee: 0.00
- Two-handed: 0.00 [Lucas]
- Slash / Pierce (2 subtypes): 0.20 [judgment]
- [V] 0 / 6 + 1d4! / 9 + 1d6!: 11.19 [ruler]
- **Total: 11.39**

**Kukri** (Knives, Basic)
- Melee: 0.00
- One hand: 1.44 [Lucas]
- Light: 0.50 [Ch14, judgment]
- Tool: 0.10 [judgment]
- Slash (1 subtype): 0.00
- [V] 0 / 2 + 1d4! / 3 + 1d6!: 7.76 [ruler]
- **Total: 9.81**

**Dirk** (Knives, Basic)
- Melee: 0.00
- One hand: 1.44 [Lucas]
- Light: 0.50 [Ch14, judgment]
- Thrown 4 / 8 / 12: 0.30 [judgment]
- Concealable: 0.10 [judgment]
- Pierce / Slash (2 subtypes): 0.20 [judgment]
- [V] 0 / 2 + 1d4! / 4 + 1d4!: 7.49 [ruler]
- **Total: 10.04**

**Nadziak** (Picks, Basic)
- Melee: 0.00
- One hand: 1.44 [Lucas]
- Puncture 2 (Mail): 0.17 [ruler, judgment]
- Unassuming: 0.10 [judgment]
- Pierce / Blunt (2 subtypes): 0.20 [judgment]
- [V] 0 / 2 + 1d4! / 5 + 1d6!: 8.30 [ruler]
- **Total: 10.21**

**Mattock** (Picks, Basic)
- Melee: 0.00
- Two-handed: 0.00 [Lucas]
- Puncture 3 (Mail): 0.27 [ruler, judgment]
- Vicious: 0.22 [ruler]
- Relocate: 0.30 [Ch14, judgment]
- Tool: 0.10 [judgment]
- Pierce / Slash (2 subtypes): 0.20 [judgment]
- [V] 0 / 4 + 1d6! / 9 + 1d8!: 11.27 [ruler]
- **Total: 12.36**

**Buckler** (Shields, Basic)
- Melee: 0.00
- One hand: 1.44 [Lucas]
- Light: 0.50 [Ch14, judgment]
- Shield 1: 1.00 [judgment]
- Blunt (1 subtype): 0.00
- [V] 0 / 1d4! / 1 + 1d4!: 5.78 [ruler]
- **Total: 8.73**

**Round Shield** (Shields, Basic)
- Melee: 0.00
- One hand: 1.44 [Lucas]
- Shield 1: 1.00 [judgment]
- Shove: 0.30 [Ch14, judgment]
- Blunt (1 subtype): 0.00
- [V] 0 / 1 + 1d4! / 2 + 1d4!: 6.50 [ruler]
- **Total: 9.25**

**Hunting Bow** (Bows, Basic)
- Ranged 8 / 16 / 24: 2.89 [Lucas]
- Range 8 against 6: 0.20 [judgment]
- Strung (both hands to shoot): 0.20 [judgment]
- Projectile: 0.00
- Pierce (1 subtype): 0.00
- [V] 0 / 1 + 1d4! / 2 + 1d4!: 6.50 [ruler]
- **Total: 9.79**

**Recurve Bow** (Bows, Basic)
- Ranged 6 / 12 / 18: 2.89 [Lucas]
- Strung (both hands to shoot): 0.20 [judgment]
- Projectile: 0.00
- Pierce (1 subtype): 0.00
- [V] 0 / 1 + 1d4! / 1 + 1d6!: 6.77 [ruler]
- **Total: 9.86**

| Weapon | Group | Total |
|---|---|---|
| Arming Sword | Swords, Basic | 10.13 |
| Longsword | Swords, Basic | 11.39 |
| Kukri | Knives, Basic | 9.81 |
| Dirk | Knives, Basic | 10.04 |
| Nadziak | Picks, Basic | 10.21 |
| Mattock | Picks, Basic | 12.36 |
| Buckler | Shields, Basic | 8.73 |
| Round Shield | Shields, Basic | 9.25 |
| Hunting Bow | Bows, Basic | 9.79 |
| Recurve Bow | Bows, Basic | 9.86 |


## The price list

- melee: 0.00  the baseline kind of weapon
- ranged: 2.89 [Lucas] range: 4 on Tiers 2 and 3 (a bow at b, one-handed melee at b + 2 with a free hand, two-handed at b + 4: equal totals make a free hand 2 and range 4)
- oneHand: 1.44 [Lucas] a free hand (a shield, a second weapon, Handle): 2 on Tiers 2 and 3 (two hands are +2 a Tier over one)
- twoHand: 0.00 [Lucas] no free hand
- strung: 0.20 [judgment] shoots with both hands, but the drawing hand counts as free for Handle between shots
- longRange: 0.20 [judgment] Range 8 / 16 / 24 against 6 / 12 / 18
- light: 0.50 [Ch14, judgment] 1 Bane instead of 2 in the off hand (a Bane about 1 damage on that Strike, not every turn), and the Light cards
- thrown: 0.30 [judgment] a Range 4 Strike when needed, 1 less on Tiers 2 and 3, and the weapon leaves your hand
- outOfFight: 0.10 [judgment] a Favored Check out of a fight
- subtype2: 0.20 [judgment] a second subtype: the whole hit when a target resists the first
- freeHandAction: 0.30 [Ch14, judgment] a Basic Action without a free hand: saves a Regrip (1 AP, about 3 damage) one attack in ten
- shield1: 1.00 [judgment] Raise Shield (Turn, 1 AP): +1 Armor Defense for a round; the option, net of its AP. The widest guess here
- puncture: the extra damage against a target in that material with Guard 4 (ruler), times one Strike in 10 meeting one (judgment)
