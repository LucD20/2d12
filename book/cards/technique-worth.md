# What each Weapon Technique is worth against a Basic Attack (2026-12-18)

**Lucas (2026-12-18):** "now the techniques pricing": the price pass the band left open (`rules-backlog.md`, A TECHNIQUE'S WORTH; the band, "10 to 35 percent more"). Made by `node book/ruler/technique-worth.mjs` (`--mod 1` for Arms +1); rerun it when a card changes. Applied to the book on 2026-12-18 (`cards/stage0/gear.json`); the output at the end is the cards as applied.

## What it found (before his decisions)

- **Seven of the eight sit under the band; Shield Wall is a Reaction and has no Basic Attack to set against.** Five are under a plain Basic Attack: Circling Shot -8%, Thwart Cut -11%, Gap Thrust -15%, Hacking Draw -27%, Boss Punch -31%. Wounding Shot is +4% and Seizing Cut +0%.
- **Why:** the Basic Attack's rework (2026-11-22) gave it [Mod] on Tier 2 and 1[D] on Tier 3. The Techniques written before it kept the older lines (Tier 2 `1[W]`, Tier 3 `1[W] + [Mod]`), so each lost about a Tier of damage, and their riders were priced against the old Basic Attack.
- **With the Basic Attack's damage lines and their own riders,** five land in the band: Seizing Cut and Circling Shot +33%, Wounding Shot +21%, Boss Punch +16%, Thwart Cut +15%. Hacking Draw stays a little under (+9%) and Gap Thrust far under (+1%). The second table below.
- **Wounding Shot has a circumstance** (you haven't left your square), so by his Raven's Beak rule it should sit at the band's top or over; at +21% it doesn't.

## His decisions, card by card (2026-12-18)

He chose card by card, not one rule for all ("Go card by card"). The percentages are over a Basic Attack with the card's own weapon, at Arms +1 / +2 / +3 / +4 where they differ.

1. **Wounding Shot (C):** Tier 1 `1d4!`; Tier 2 `1[W] + [Mod]`, Lingering 2 Pi; Tier 3 `1[W] + 1[D] + [Mod]`, Lingering 3 Pi. The Requirement stays. +43% / +39%: a circumstance, so at the band's top or over.
2. **Circling Shot (H):** the Setup's Evade 1 stays; Tier 1 `1d4!`; Tier 2 `1[W] + [Mod]`; Tier 3 `1[W] + 1[D] + [Mod]`, its Evade dropped. +32% / +26%.
3. **Seizing Cut (F; he asked "what about increase in distance?"):** Tier 1 Reposition 2; Tier 2 `1[W] + [Mod]`, Reposition 2; Tier 3 `1[W] + [Mod]`, Slid 2, then Grabbed. The free-hand Requirement stays. +24% / +23%.
4. **Thwart Cut (E):** Tier 1 `1d4!`, Pressed 1 (EoT); Tier 2 `1[W] + [Mod]`, Pressed 2 (EoT); Tier 3 `1[W] + 1[D] + [Mod]`, Pressed 2 (EoT). The Special stays. +24% / +21%.
5. **Hacking Draw (I; he: "the idea of it is more about dice rolling"):** Tier 1 `1d4!`, Winded 1 (EoT); Tier 2 `1[W] + 1[D]`, Winded 1 (EoT); Tier 3 `1[W] + 2[D] + [Mod]`, Winded 2 (EoT). +38 / +28 / +22 / +16%.
6. **Gap Thrust (D):** Tier 1 `1d4!`; Tier 2 `1[W] + 1[D]`; Tier 3 `1[W] + 2[D] + [Mod]`; ignoring Guard stays. +27 / +18 / +12 / +6%: under the band at Arms +4, on record.
7. **Boss Punch (B):** Tier 1 `1d4!`, 1 Boon; Tier 2 `1[W] + [Mod]`, 2 Boons; Tier 3 `1[W] + 1[D] + [Mod]`, 2 Boons (on your next [Strike] Action against the target this turn). No off-hand Bane stays. +22 / +22 / +21 / +19%, against an off-hand Buckler Basic Attack with its Bane.
8. **Shield Wall (R):** the target gains your shield's Shield bonus to Armor Defense against that Strike and reduces its Vigor damage by 8 + [Mod]. A Reaction is paid with 1 AP like a Basic Attack, so it takes the same band.
   It was measured against the Standard's Strikes (Chapter 14), not a PC's: an NPC's Tier 1 deals nothing, so "one Tier lower" (his objection) would erase a whole Tier 2 and grow with the foe, as would "the Strike misses".
   It is an Interrupt seen before it is spent, so the honest foe is the Standard's 2 AP Round Action (15 / 23½): +23 / +22 / +20 / +18%. Against the Standard's Basic attack no flat cut reaches the band (-6% at Arms +2). Today's card prevents 2.62, not the 2.82 the script prints (it counts a Critical's row as prevented).

## What the prices rest on

Damage is the ruler's (`core/dice.mjs`). The riders use Chapter 14's conversions where it has them (an AP about 3, a Boon on an enemy's attack about 1, Grabbed 6, Lingering 1d10 9). Pressed, Winded, a square of Forced Movement and a free Evade are Claude's judgment, listed at the end of the output. Hammer Then Beak (+32% a turn) and Raven's Beak (+37% against a Prone target) were decided this week and stay.

## The output (Arms +2), the cards as applied

# Weapon Techniques against a Basic Attack, Arms +2 against Defense 13 (Tiers 0.28 / 0.45 / 0.27, Critical 0.04)

| Technique | Weapon | Damage | Riders | Total | Basic Attack | Over it | Band 10% to 35% |
|---|---|---:|---:|---:|---:|---:|---|
| Wounding Shot | Hunting Bow | 6.24 | 2.80 | 9.04 | 6.50 | +39% | over |
| Circling Shot | Recurve Bow | 6.50 | 2.00 | 8.50 | 6.77 | +26% | in |
| Seizing Cut | Arming Sword | 6.31 | 4.10 | 10.42 | 8.48 | +23% | in |
| Thwart Cut | Longsword | 10.92 | 2.58 | 13.50 | 11.19 | +21% | in |
| Hacking Draw | Kukri | 9.02 | 0.95 | 9.97 | 7.76 | +28% | in |
| Gap Thrust | Dirk | 8.48 | 0.37 | 8.85 | 7.49 | +18% | in |
| Boss Punch | Buckler | 5.51 | 1.09 | 6.61 | 5.44 | +22% | in |
| Raven's Beak (Prone target) | Mattock | 16.18 | 0.00 | 16.18 | 11.84 | +37% | over |

| Shield Wall (a Reaction) | Round Shield | prevents | 7.93 | Basic Attack 6.50 | +22% | against the Standard's Round Action; its Basic attack: 6.12, -6% |

The riders, line by line:
- **Wounding Shot:** Lingering 2 on Tier 2, 3 on Tier 3 2.80 (Requirement: you haven't left your square this turn (a circumstance: the band's top or over))
- **Circling Shot:** Setup: Evade 1 2.00
- **Seizing Cut:** Reposition 2 on Tiers 1 and 2 1.83; Tier 3: Slid 2, then Grabbed 2.27 (Requirement: a free hand (the Arming Sword's row already pays for one))
- **Thwart Cut:** Pressed 1 on Tier 1, 2 on Tiers 2 and 3 2.58
- **Hacking Draw:** Winded 1 on Tiers 1 and 2, 2 on Tier 3 0.95
- **Gap Thrust:** Ignores Guard 0.37
- **Boss Punch:** the next Strike's Boons (Arming Sword's Basic Attack) 1.09 (set against the Buckler's off-hand Basic Attack (1 Bane, Light); without the Bane it would be the second number)
- **Raven's Beak (Prone target):** none (decided at the band's top or over (a circumstance))

The prices used:
- pressed: 1.50. Pressed 1 (EoT): 1 Bane (Pressure) on each of its Strikes in its next turn: a Bane about 1 [Ch14], about 1½ Strikes a turn [judgment]
- winded: 0.75. Winded 1 (EoT): its Body and Instinct 1 lower until its turn ends: the party's Shove, Trip, Grab and Body or Instinct Saves against it, when someone uses one [judgment, the widest guess]
- reposition: 1.50. Reposition 1 / Slid 1: one square of Forced Movement, about half a 1 AP Shove [Ch14: an AP is 3; judgment: half]
- grabbed: 6.00. Grabbed [Ch14 table]
- lingering: 1.64. Lingering 1: Lingering 1d10 is 9 [Ch14] for 5.5 a tick, so a point of Lingering about 1.6
- evade: 2.00. Evade 1 given free: an Evade Action is 1 AP (3 [Ch14]) but often unneeded [judgment: 2]
- guardShare: 0.10. ignoring Guard: the Guard a target has, 4, on one Strike in ten [weapon-worth.mjs, Puncture's numbers]
- Boss Punch without the off-hand Bane in its baseline: Basic Attack 5.78.
