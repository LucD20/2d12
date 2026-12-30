# Review 4: new rank 1 spells, first half

Files: `S` = `book/cards/stage0/spells.json`, `Ch3` = `book/rules-src/03-movement.md`. Numbers: Power +2, Defense 13 or a +1 Save, from the Ruler's own odds (Tier 1/2/3: 27.8 / 45.5 / 26.7%; Saves 34.7 / 42.0 / 23.3%). An exploding die averages half its sides + 1.

## 1. Verdict

- **Rework:** Flash Flood
- **Ask Lucas:** Rime Barrier, Cinder Stride (changed in d24414c9)
- **Fix (small):** Veil Wall, Phantom Double, Hoarfrost, Shatter Spear, Arc Lightning, Twin Sigils, Brittle Frost
- **Keep:** Earth Uppercut, Hollow Siphon

### Prices

| Spell | AP | One use | Stretch (1 Surge) |
|---|---|---|---|
| *Fire Bolt* | 1 | 5.52 (a repeat, Doomed: 4.07) | splash +2.43 |
| *Burning Ground* | 2 | 6 a creature at once; 12 if they stay | Lingering (2 Surge) |
| *Heartfire / Blood Bloom* | 2 | 8.06, no stack / 5.34 a creature | |
| Hoarfrost | 1 | 5.47; 6.78 with its condition | 0.722 × 3 = +2.17 |
| Earth Uppercut | 1 | 5.20 | Pushed 1, 72% |
| Shatter Spear | 2 | 6.91; +2.17 for each other creature, or on a rebound | **+0.72 a creature** |
| Arc Lightning | 2 | 5.88 + 0.722 × 5.88 = 10.13 on two; Overreach 17.65 on three for 4 Resolve | link 3 to 5 sq. |
| Flash Flood | 2 | **0**; 4 when a creature falls Prone in it | 0.347 × 4 = 1.4 a creature, and Prone 35% |
| Brittle Frost | 1 | Cold Weakness averages 2 × 0.347 + 0.42 = 1.11; six Cold hits over its life: +6.7 | Tier 2 becomes Tier 1 |
| Hollow Siphon | 1 | Guard 3 × 0.347 + 2 × 0.42 = 1.88 a trigger, 3 triggers at most: 5.6 (Lay On Hands: 6, sure) | ally gets it |
| Cinder Stride | 2 | An Advance, Guard 4, 2 Fire to each creature entering | |
| Phantom Double | 2 | +0.91 a flanking Longsword Strike; may eat one enemy Action | **about 0** |
| Rime Barrier | 2 + 1 Surge | +1 movement to cross; 2 Banes both ways (about 1.6 off a Standard's Basic Attack) | Difficult Terrain |
| Veil Wall | 2 + 1 Surge, 1 a round | A +1 Mind creature loses (0.347 + 0.42) / 0.653 = 1.17 AP crossing, once | +2 squares |
| Twin Sigils | 2 + 1 Surge | Saves up to 4 squares a movement, enemies too | +2 squares apart |

Shatter Spear's 6.91 looks low beside two Fire Bolts (9.59), but it isn't an At-will repeat: Spear + Bolt + Bolt is 16.5 a turn, three Bolts 13.7.

## 2. Findings

**1. Wrong: Flash Flood does nothing by itself** (S:314). It deals 0 unless something else knocks a creature Prone, then 4. Fault Line, also 2 AP, deals 4.11 a creature and gives Prone on 34.7%. Flash Flood's own Save is a stretch, out of reach at rank 1. Fix: move the Save into the Effect ("After the water forms, each creature in the Area makes an Instinct Save against your Power DC: Tier 1, Prone; Tier 2, Pushed 1 from the Burst's center; Tier 3, No effect."). New stretch: "+1 Surge: the Area is also Difficult Terrain."

**2. Wrong: Veil Wall can be placed on creatures** (S:750). Ch3:361 says a Passable wall "doesn't need unoccupied squares [...] unless the card says otherwise", and the card is silent. Lucas's guardrail (2026-12-28, `.claude/rules/magic.md`): illusory barriers "place only in unoccupied squares, and never grant free `Blinded`/`Half-Blinded` without a Save". Placed on up to four enemies, [OT: Hidden] makes all their Strikes Doomed (3.7 off a Standard's Basic Attack) with no Save until they step out. Fix: "rises in unoccupied squares of the Area".

**3. Unclear: Veil Wall asks for a Save on every square, forever** (S:750). "Before entering **a square of the Area**": walking along it, or crossing back after a Tier 3, asks again. Fix, at the end: "A creature that got a Tier 3, or whose next attempt succeeded, makes no more Saves against this casting."

**4. Wrong: the new Low wall rule emptied Rime Barrier** (S:350, Ch3:365). The first Rime Barrier blocked movement, and 1 AP shattered a square. Commit 61d542ff added "A creature can climb or vault over a Low wall as Difficult Terrain (no check)". Crossing now costs 1 extra movement, so nobody pays 1 AP to clear a square, and the wall stops only Charges, Evades and Forced Movement. The Surge cost predates this. See question 1.

**5. Wrong: Phantom Double gives free Half-Blinded** (S:524). "While a creature shares its square, every other creature is Obscured to them" is Half-Blinded's effect with no Save, which the guardrail forbids. Push an enemy into the double: they take 1 Bane, and everyone gains 1 Boon against them (the Ruler: 4.0 to 17.7). Fix: replace the clause with "its square is [OT: Obscured, In, Out]" (both sides take the Bane).

**6. Wrong: two dead stretches.**
- Phantom Double (S:535), "also Riled 1 (EoT)": the enemy normally pops the double on their own turn, so it ends that same turn. Fix: "Riled 1 (1 round)".
- Shatter Spear (S:291), 1d4! to 1d6!: +0.72 a creature, against +2.17 and +2.43 on its peers. Fix: "the shards deal [V] 1d10! Co instead of 1d4! Co" (+2.17 a creature).

**7. Unclear: Flash Flood's "once per turn-cycle"** (S:314). Whose? If the victim's (Ch2:55), falling on your turn and still lying there at the end of theirs deals 4 twice; by Hazardous Terrain's rule ("counted from the hit"), once. Fix: "The water is Hazardous Terrain only for Prone creatures: it affects a creature that falls Prone in the Area or ends their turn Prone in it: [V] 1d6! Co."

**8. Unclear: Hoarfrost's condition** (S:186, Special). "Use the second damage line" names a line that doesn't exist: the damage is in parentheses. Every square is Difficult Terrain for a Blinded creature, and some for a Daunted one, so "occupies a square of Difficult Terrain" may include them. Fix: "If the target is Prone or Immobilized, or the ground they stand on is Difficult Terrain for them (not from Darkness, a creature's space or a condition), use the damage in parentheses."

**9. Unclear: Arc Lightning's Line of Effect** (S:783). Chapter 2 needs yours to every creature affected; the card names only the previous target's. Can it turn a corner? Ricochet says so outright. Fix, if yes: add "(you need Line of Effect only to the first)".

**10. Unclear: Shatter Spear's "aimed away from you (your choice of straight or corner when angled)"** (S:280). "Away" and "angled" are undefined; a straight Cone 2 has 4 squares, a corner one 3. Fix: "a Cone 2 from the target's square, straight or on a corner, whose first square is farther from you than the target".

**11. Unclear: Twin Sigils in a Charge** (S:431), which must be one straight line. Fix: "using their own movement, Evade included (not a Charge, Forced Movement or Reposition)".

**12. Wrong: Foundry's Cinder Mantle still follows the old card.** `foundry/twod12/tools/content.mjs:760` keeps "while that Guard lasts" and `theyGainHigherGuard: true`. The book dropped both.

**13. Polish.**
- Brittle Frost and Hollow Siphon print the same long sentence twice. Brittle Frost: put "For 2 rounds, while woven:" once, then "Tier 1: Weakness Cold 2, and Blunt 2 if they wear Mail, Scale or Plate or have the Metal Tag."
- "Casting this spell again ends your earlier..." (Twin Sigils, Phantom Double) repeats Ch3 "Replacing an area"; the same line was cut from Burning Ground.
- None of the new spells has the `automation` rating `cards.md` requires.

### Combos checked
- **Hazard ping-pong: closed.** Burning Ground deals about 12 to one creature in 2 rounds, however often they are pushed.
- **Locking in:** no full lock. Low walls are vaulted; Veil Wall stops a +1 Mind creature four times running 1.4% of the time.
- **Sigil loops: closed** ("once per movement").
- **Brittle Frost + Hoarfrost with its condition:** 6.78 + 2 = 8.78 for 1 AP.

### Good, keep
Earth Uppercut: slightly under Fire Bolt, castable while Engaged, short range. Hoarfrost rewards the party's terrain. Arc Lightning's Overreach is a real choice (+7.5 damage for 4 Resolve). [Woven] keeps the two 1 AP debuffs from stacking.

## 3. Questions for Lucas

1. **Rime Barrier:** should a Low wall stop a walker? *Recommend keeping the vault and dropping the spell's Surge cost ("2 AP").*
2. **Veil Wall's stretch "+2 squares":** decision 61 (yours) says "An area spell doesn't grow in size". An exception for walls? *Recommend no: replace it with "+1 Surge: Mind Saves against the barrier take 1 Bane (Pressure)".*
3. **Cinder Stride, the Resistance:** your S32: "when guard reaches 0, the effect is automatically removed, meaning the immunity is also removed." The card now keeps the Resistance all round, and I found no record of the change. *Recommend the new, shorter text (worth about 0.2 a hit); log it.*
4. **Cinder Stride, the School:** it moved from Evocation 1 to Alteration 1. A Fire Sorcerer opens one School, so the quick build (Evocation) can no longer take it. Meant? *Recommend yes: it changes the ground and you.*

## 4. Unsure
- Prone, movement and Guard denial have only rough prices.

## 5. Not checked
The other ten spells, Foundry's behavior in play, higher ranks, and Talents beyond a read for combos. The Ruler can't parse Hoarfrost and lists the rest as unread; I used its odds by hand.
