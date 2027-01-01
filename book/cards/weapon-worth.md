# What each finished weapon is worth (2026-12-18)

**Lucas (2026-12-18):** "Put all weapons we have done so far (fully), and write it like this [...] with the number being how much it is worth". Made by a script, now in `archive/ruler-old/worth-2026-12/`; today: `node book/ruler/cli.mjs weapons` (`--mod 1` for Arms +1).

**The unit:** the damage of one Basic Attack, Arms +2 against Defense 13, on the Ruler's dice. Every property is turned into that unit. Each line says where its number comes from: **[ruler]** the dice; **[Lucas]** his rule of 2026-11-12 (one-handed melee is +2 a Tier over ranged, two-handed +4); **[Ch14]** Chapter 14's conversions (an AP about 3 damage, a Boon about 1); **[judgment]** Claude's estimate. Riders and Techniques are not in it: a weapon's row and properties only.

**How the hands and range are priced:** a bow at b, one-handed melee at b + 2 a Tier with a free hand, two-handed melee at b + 4 with none. If the three are equal, a free hand is worth 2 a Tier and range 4 (Tiers 2 and 3 come up on 72% of Basic Attacks: 1.44 and 2.88).

## The findings

- **The one-handed weapons and the bows agree:** Arming Sword 10.1, Nadziak 10.2, Dirk 10.0, Kukri 9.8, Hunting Bow 9.8, Recurve Bow 9.9. Within 4% of each other.
- **The two-handers sit over them:** Longsword 11.4 (+13%), Mattock 11.8 (+16%). Their rows pay more for the lost hand than the +2 a Tier rule: the Longsword is +3 on Tier 2 and +5 on Tier 3 over the Arming Sword, and the Basic Attack's Tier 3 adds the bigger [D] again. Either a free hand is worth what the Longsword pays (about 2.7 a Basic Attack, not 1.44), or both two-handers are over. Decided 2026-11-16 (swords decision 4). **Lucas, 2027-01-01: "Keep and match":** the pair is the level of a two-handed weapon, about +3 on Tier 2 and +5 on Tier 3 over the one-handed one; the old rule (+2 a Tier over one-handed, +4 over ranged) no longer sets a two-hander.
- **Against the Longsword, the Mattock is +3.4%** (Lucas, 2026-12-18: "Mattock Tier 3 to d6": its row `0 / 4 + 1d6! / 9 + 1d6!`; it was +8.5% with a d8!). Its row is 4% under the Longsword's; Puncture 3, Vicious, Relocate and Tool add about 0.85.
- **The shields are under:** Buckler 8.7, Round Shield 9.3. They are carried with a weapon in the other hand, so their total is half of a pair; and Shield 1 (1.0) is the widest guess here.
- **Arms +1** gives the same order (`--mod 1`).

## The numbers today

`node book/ruler/cli.mjs weapons` prints each weapon, its properties and the price list from the live weapons. The exact Ruler (2026-12-24) gives the same totals to a point in the second decimal (the Mattock 11.77, not 11.78: its Puncture was worked out on averages).
