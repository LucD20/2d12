# What each Weapon Technique is worth against a Basic Attack (2026-12-18)

**Lucas (2026-12-18):** "now the techniques pricing": the price pass the band left open (`rules-backlog.md`, A TECHNIQUE'S WORTH; the band, "10 to 35 percent more"). Made by a script, now in `archive/ruler-old/worth-2026-12/`; today: `node book/ruler/cli.mjs verdict` (`--mod 1` for Arms +1). Applied to the book on 2026-12-18 (`cards/stage0/gear.json`).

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
   It is an Interrupt seen before it is spent, so the honest foe is the Standard's 2 AP Round Action (15 / 23½): +23 / +22 / +20 / +18%. Against the Standard's Basic attack no flat cut reaches the band (-6% at Arms +2).

## What the prices rest on

Damage is the Ruler's; the prices are in `book/ruler/exact/prices.json`. The riders use Chapter 14's conversions where it has them (an AP about 3, a Boon on an enemy's attack about 1, Grabbed 6, Lingering 1d10 9). Pressed, Winded, a square of Forced Movement and a free Evade are Claude's judgment. Hammer Then Beak (+32% a turn) and Raven's Beak (+37% against a Prone target) were decided this week and stay.

## The numbers today

`node book/ruler/cli.mjs verdict` prints them from the live cards; this file keeps no copy, so none goes stale. The exact Ruler (2026-12-24) gives the same verdicts, with two numbers corrected:

- **Raven's Beak: +38%, not +37%.** The old script counted the Mattock's Vicious on the Basic Attack and not on the Technique.
- **Shield Wall: 7.86 off a Round Action (+21%, not 7.93 and +22%), 5.76 off a Basic attack (−11%, not 6.12 and −6%).** The old script counted a Critical row as prevented, and worked on averages: a high roll still gets past the reduction.
