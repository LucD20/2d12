# What each Weapon Technique is worth against a Basic Attack (2026-12-18)

**Lucas (2026-12-18):** "now the techniques pricing": the price pass the band left open (`rules-backlog.md`, A TECHNIQUE'S WORTH; the band, "10 to 35 percent more"). Made by `node book/ruler/technique-worth.mjs` (`--mod 1` for Arms +1); rerun it when a card changes. Nothing in the book changes until he says to apply.

## What it finds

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

## The output (Arms +2)

# Weapon Techniques against a Basic Attack, Arms +2 against Defense 13 (Tiers 0.28 / 0.45 / 0.27, Critical 0.04)

| Technique | Weapon | Damage | Riders | Total | Basic Attack | Over it | Band 10% to 35% |
|---|---|---:|---:|---:|---:|---:|---|
| Wounding Shot | Hunting Bow | 5.16 | 1.62 | 6.78 | 6.50 | +4% | under |
| Circling Shot | Recurve Bow | 3.69 | 2.53 | 6.23 | 6.77 | -8% | under |
| Seizing Cut | Arming Sword | 5.40 | 3.10 | 8.51 | 8.48 | +0% | under |
| Thwart Cut | Longsword | 8.10 | 1.90 | 10.01 | 11.19 | -11% | under |
| Hacking Draw | Kukri | 4.68 | 0.95 | 5.63 | 7.76 | -27% | under |
| Gap Thrust | Dirk | 6.04 | 0.34 | 6.38 | 7.49 | -15% | under |
| Boss Punch | Buckler | 2.97 | 0.81 | 3.77 | 5.44 | -31% | under |
| Raven's Beak (Prone target) | Mattock | 16.18 | 0.00 | 16.18 | 11.84 | +37% | over |
| Shield Wall (a Reaction) | Round Shield | prevents 2.82 | | 2.82 | 6.50 | -57% | not an attack: see below |

Shield Wall: a foe's Basic Attack (Arming Sword, Arms +2) deals 8.48 against Defense 13; against 14 and 2 less a hit, 5.66: it prevents 2.82. Opportunity Attack and the other Reactions have no price in this unit yet, so this row is a size, not a verdict.

If a Technique dealt the Basic Attack's damage and kept its rider (the rework of 2026-11-22 gave the Basic Attack [Mod] on Tier 2 and 1[D] on Tier 3; the Techniques kept the older lines). No Critical line, as no Technique has one:

| Technique | Rider | Basic Attack + rider | Over a Basic Attack |
|---|---:|---:|---:|
| Wounding Shot | 1.62 | 7.86 | +21% |
| Circling Shot | 2.53 | 9.04 | +33% |
| Seizing Cut | 3.10 | 11.32 | +33% |
| Thwart Cut | 1.90 | 12.82 | +15% |
| Hacking Draw | 0.95 | 8.44 | +9% |
| Gap Thrust | 0.34 | 7.57 | +1% |
| Boss Punch | 0.81 | 6.32 | +16% |

The riders, line by line:
- **Wounding Shot:** Lingering 1 on Tier 2, 2 on Tier 3 1.62 (Requirement: you haven't left your square this turn (a circumstance))
- **Circling Shot:** Setup: Evade 1 2.00; Tier 3: Evade 1 0.53
- **Seizing Cut:** Reposition 1 on Tiers 1 and 2 1.10; Tier 3: Slid 1, then Grabbed 2.01 (Requirement: a free hand (the Arming Sword's row already pays for one))
- **Thwart Cut:** Pressed 1 on Tiers 1 and 2, 2 on Tier 3 1.90
- **Hacking Draw:** Winded 1 on Tiers 1 and 2, 2 on Tier 3 0.95
- **Gap Thrust:** Ignores Guard 0.34
- **Boss Punch:** the next Strike's Boons (Arming Sword's Basic Attack) 0.81 (set against the Buckler's off-hand Basic Attack (1 Bane, Light); without the Bane it would be the second number)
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
