# Review 6: the level 2 Combat Talents

CT = `book/cards/stage0/combat-talents.json`. Damage is exact: +2 against Defense 13, Tiers 27.8 / 45.5 / 26.7%, Critical 4.5% (the same odds as the Ruler). Riders use `ruler/exact/prices.json`.

## 1. Verdict

| Card | Verdict |
|---|---|
| Cleave Through, Defy | Keep |
| Footwork Lure | Keep (small wording) |
| Storm Domain, Tempest Strike | Fix (a dead Tier 1) |
| Pinning Fire | Fix (duration, where the movement ends) |
| Arcane Initiate | Fix (spell count); Ask Lucas |
| Interpose | Rework the text; Ask Lucas (Frequency) |
| Hearth Domain, Hearthward | Fix (small); a weak pick |
| Sundering Blow | Fix; a narrow pick |
| Goading Mark | Rework: a trap |
| Veiled Cast | Rework: a trap |
| Surge for Talents | Works for every class; Ask Lucas (T18) |
| The six groups | Keep |

## 2. Findings, worst first

**1. Wrong: Tempest Strike's Weapon mode Tier 1 deals nothing.** CT:253 "[V] 1[D] El." Chapter 15 (15-gear.md:17, 24): [D] is the weapon's die "on that Tier", a Tier with no die "adds nothing", and "Tier 1 is 0 for every weapon". Fix: "[V] 1d4! El." (as the Power mode). Longsword 10.1 becomes 10.9.

**2. Breaks play: Pinning Fire's two clocks and its square.** CT:106.
- "For 1 round (until you take this shot or the round ends...)": 1 round lasts to the end of your next turn; "the round ends" is an earlier moment.
- The shot is an Interrupt on "would enter", yet "their movement ends in that square": the one they stand in, or the one they were entering?

Fix: "For 1 round, or until you take this shot or go Down: when an enemy you can target would enter a square of the Area, or leave one, with a [Move] Action or an Evade, or would use a [Ranged] or [Spell] Action in the Area, you can make a Ranged Basic Attack against them first (a Linked Action; it isn't a Reaction). On a Tier 2 or 3, a moving target stops in the square they are in; any other Action takes 1 Bane (Pressure)."

**3. Breaks play: Interpose's steps are out of order.** CT:78. You enter the ally's square, then Reposition them, but "No movement ends in another creature's square" (03-movement.md:50). Chapter 3 already has swapping squares. Fix: "You can Advance 1 (it ignores Difficult Terrain and triggers no Reactions). Then, if the target is adjacent, you swap squares with them; if you can't swap, you stay where you are. The Action targets you instead of them, whatever its Distance and Line of Effect, and its damage to you is reduced by 3."

**4. Wrong: Arcane Initiate can give a caster two spells.** CT:169 opens a rank. Chapter 10 (10-magic.md:47): "You know one spell for each rank you have... Each time you gain a rank, choose a spell whose ranks you meet". A Witch who opens a second Path that meets one of their Schools gets a normal spell and the Encounter one. Fix, at the end: "This is the spell that rank gives you."

**5. Wrong (value): Veiled Cast costs more than it gives.** For 1 AP and 1 Surge, 2 Boons add 0.6 damage to a Fire Bolt (5.5 to 6.2), 0.6 to 1.9 to Heartfire, and about 0.5 a target to Blood Bloom. A second, Doomed Fire Bolt for that AP deals 4.1. Phantom damage is only a drawback. [Subtle] sits on Veiled Cast, not on the spell, so the casting is still noticed, though the Flavor says "harder to read". The Prerequisite, Veil 1, leaves one build of the seven classes (a Veil Witch), and T5 allows only a Stage and "the trait it works on". Fix: drop the damage change and the Prerequisite, and write "The next [Spell] Action you cast this turn gains [Subtle], and you gain 1 Boon on its roll (or its targets take 1 Bane (Pressure) on their Saves)."

**6. Wrong (value): Goading Mark is worse than a free Basic Action.** Same AP and Frequency as Demoralize. With Attribute +1 against DC 12, Provoked 1 / 2 is worth 1.0 and Demoralize's Vulnerable 1 / 2 is worth 3.0. The Advance 2 comes only if the enemy ignores you. Fix: Tier 2 "Provoked 2 by you (1 round)", Tier 3 "Provoked 3 by you (1 round)", and "Advance 3". Its label "Roll" should be "Attack".

**7. Unclear: Surge costs a martial nothing in Stage 0.** You start with at least 1 and gain 1 each round; a Round Talent spends 1 a round. With one such Talent you never run short, so "1 Surge" prices nothing: judge these cards as free. The rule is only in the Magic chapter, which a martial's player won't read. Fix, in Chapter 5, Talents: "Some Talents cost [[Surge]]: every PC has it, casters or not."

**8. Unclear: Sundering Blow is Vicious Swing with conditions.** Longsword-size weapon: Vicious Swing 14.1 for 2 AP, any Melee weapon; Sundering Blow 13.6 plus about 0.9 of riders, Blunt only. Breaking a Wall needs an enemy who makes them. Fix, the Special: "You can target a square of a solid [Wall] created this encounter instead: it breaks (no roll), then you make this Strike against a creature adjacent to that square and farther from you, whatever your weapon's Range; that Wall gives no Cover."

**9. Polish.**
- Hearthward: "reduce that damage by 3" is forced on the first hit, even 1 damage. Write "you can reduce".
- Tempest Strike's Flavor "throws everyone nearby off their feet" promises Prone; it Pushes enemies.
- "you may" (CT:31, 148): the other cards write "you can".
- Footwork Lure's Tier 3 equals its Tier 2 (Rime Strike's and Ricochet's too); the charter's rule 7 asks it to add something.

**10. Not recorded.** I found no line in `talents-design.md` or `rules-backlog.md` for the Surge rule, the six groups, these cards, or the changes to old Talents (Vicious Swing's Guard line, Bear the Blow 0R to 1R, Opportunity Attack). `decided.md`:19 still says "Only spells spend it for now".

## Value next to the others

Longsword, +2. Three Basic Attacks: 11.2 + 7.0 + 7.0 (two Doomed). A Round Strike replaces a Doomed one. The anchor (T17, +6 points of 25) is about +2.7 damage here, +1.6 with a Hunting Bow.

| Talent | Gain a turn |
|---|---|
| Vicious Swing | +7.1, for 1 more AP |
| Tempest Strike | +3.1 (3.9 once fixed), Push 2 (about 1.8), more in a crowd |
| Rime Strike | +2.0 and an Ice Pillar, no Surge |
| Footwork Lure | +2.0, Evade 1 and Slid 1 (about 2.5) |
| Cleave Through | +11.2 and Advance 2, on a turn with a kill |
| Opportunity Attack | 9.7 for 1R, if they move |
| Pinning Fire (Hunting Bow) | 6.5 for 1 AP and a stop, if they come |
| Take Aim (Hunting Bow, three Basic Attacks) | +1.1 |
| Interpose | 3 less damage, once a fight |
| Hearthward | up to 3 for each creature inside, once a fight |
| Defy | Tier 1 on a +1 Save: 35% to 10% |

**By class.**
- **Paladin, Weaponmaster, Scoundrel:** Tempest Strike, Vicious Swing and Cleave Through lead. No single must-take.
- **Archer:** Pinning Fire is close to one. Take Aim is now under the anchor. Melee Talents need a second weapon.
- **Sorcerer, Witch, Kineticist:** a Domain's Power mode is the clear pick (7.2 against a Doomed Fire Bolt's 4.1), or Arcane Initiate through finding 4.
- **Arcane Initiate for a martial:** one spell a fight, and it needs a free hand: a two-handed weapon must Release and Regrip, a sword and shield must drop or stow one. Medium and Heavy armor add 1 Surge.

**Encounter Talents are the weak ones.** T14 lets a rarer Frequency be worth more; Interpose and Hearthward usually give less in a fight than a Round Talent gives in one or two turns.

**Combos.**
- Weapon Infusion (Thrown) with Tempest or Rime Strike's Power mode reaches 12 squares: two picks, fine.
- Goading Mark with Interpose: once you are the target, the Provoked Bane is gone.
- No loop found: Cleave Through is Round.

**Good, should stay:** the shape of Cleave Through and Footwork Lure; Arcane Initiate's Encounter limit; [Spellweave]; the Domains' two modes, which serve every class.

## 3. Questions for Lucas

1. **Surge in Stage 0.** T18 (2026-12-03, "P2 A"): martial Surge uses come "from level 4... Stage 0 has none". These Talents give them at level 2. Did you change this? Recommendation: yes, keep it, and write it as a decision that amends T18.
2. **One door or two?** Decision 27: a Magic Talent opens a Path **and** a School. Arcane Initiate opens one; your "Arcane Initiate II" note suggests you want that. Recommendation: keep, and amend 27.
3. **Interpose: Round instead of Encounter?** Bear the Blow (1R, every turn) halves the hit and gives 1 Guard. Recommendation: Round.
4. **Opportunity Attack on Stand:** you approved it on 2026-12-19 (E14, "Yes"); commit ae2595ca removed it with no reason written. Recommendation: leave it out, and log it.

## 4. Unsure

- Foundry's Opportunity Attack still offers a plain Basic Attack button, and I found no code that drops [Mod], though its note says so. Read in the source, not run.
- Whether an Interrupt outside your turn that "isn't a Reaction" (Pinning Fire, Goading Mark) should be stopped by Staggered (Reactions). As written, it isn't.
- The Glossary's Surge: "You have none outside an encounter"; Chapter 10 gives a pool equal to Momentum.

## 5. Not checked

The SIM, the built book, the web sources in `research/combat-talents.md`. The new Talents seem absent from Foundry (I searched for three).
