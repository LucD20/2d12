# Automating Party 1's draft classes (2026-12-18)

Lucas, 2026-12-18: "We need to automate the new classes. It is hard to playtest without the automation." The classes: the Fighter, the Witch and the Kineticist of `book/playtests/playtest-drafts/party-1.md` (Thaugrim, Tirza, Ragde; Durnik is a Paladin with Shared Burden, already Gold). The cards: `foundry/twod12/tools/party1-playtest.mjs`.

## 1. Built in v0.0.862 (data, and two small readers)

| Card | Was | Now | What runs |
|---|---|---|---|
| Fundamentals | Bronze | Gold | the class window's pick of 2 upgrades (each upgrade has its own rating) |
| Evil Eye | Silver | Gold | it already applied Riled by Tier; the rating was behind |
| Heat Shimmer | Silver | Gold | the same: its Zone already ran |
| Channel Elements | Bronze | Gold | two Modes, Earth Gate and Fire Gate (Effects; one at a time by their exclusiveGroup); asked at 0 AP at the start of an encounter (Judge's grant) |
| Living Stone | Silver | Gold (v0.0.864) | offered as an Interrupt when a [Strike] would damage Ragde with the Earth Gate on: 4 Guard before it lands. By hand: Difficult Terrain on his square |
| Opportunity Attack | Bronze | Silver | offered as an Interrupt when an adjacent enemy would leave a square: the Basic Attack's button. By hand: Reach 2 or more, and Stand |
| Elemental Blast | Silver | Gold (v0.0.864) | the Gates are Modes with their own Distance (the Earth Gate had none; the Fire block could not be picked: both were "1 AP"). By hand: the Fire Gate's burning square |
| Mind Needle | Silver | Gold (v0.0.863) | ignores Low Cover (its own rule; the Cover check now passes the Action's name); v0.0.863: the Strained line (E3) |
| Frays of Sleep | Silver | Gold (v0.0.864) | pays its 1 Surge (a cost's Surge is now each Version's), Exhausted 1 (2 rounds). By hand: the 1d6 less Strike damage |
| Stonebind Grit | Bronze | Gold (v0.0.864) | Hindered with its duration, Steadiness −2 / −1 (valued Effects). By hand: the Difficult Terrain square |

Two readers changed, no rule shape: `automation.mjs coverIgnored` takes the Action's slug (an Action's own `rolls` rule, t489's allowed form, could never hold there); `actions.mjs` runs a Bloodied / Strained line in an Art's Mode only when that Mode is the first to write it (what the card face already draws), so the Fire Gate no longer runs the Earth Gate's Push.

## 2. Waiting on Lucas: the extensions (EFFECTS-PROTOCOL.md step 3)

Each line: the card, what it needs, why today's rules can't say it, the smallest extension. Nothing here is built.

| # | Card | Needs | Why not today | Proposed extension |
|---|---|---|---|---|
| E1 | **Built (v0.0.863).** Vicious Swing | +2 damage if the target has Guard | no fact reads a creature's Guard | a fact family `X:guard` (number: `{ atLeast: ["target:guard", 1] }`), read at R2; then a `rolls` extraDamage rule on the Action |
| E2 | **Built (v0.0.863).** Feed on Misery | 1d4! more when the target already has a condition, same pool and subtype as the spell, once a round | `X:condition` names one Condition; `extraDamage` has a fixed pool and subtype ("W" is the weapon's) | `target:condition:any` (a value of the existing family), and an extraDamage subtype "the Action's" (its first damage's pool and subtype) |
| E3 | **Built (v0.0.863).** Mind Needle (Strained line) | the target's Cover against your allies is 1 level lower (EoT) | `ignores` is read only on the roller's own rules | read `ignores.oneCoverLevel` on `againstThem` rules too (the target's Effect lowers its own Cover), in `coverIgnored` / the cover shift |
| E4 | **Built (v0.0.864).** Stonebind Grit, Living Stone, Elemental Blast (Fire) | Difficult Terrain or [HT] on one square (the target's, or yours) | `@Template` places an area by hand or around the user, at least 1 square out | `@Template[...|at:target]` and a size 0 (the creature's own squares) |
| E5 | **Built (v0.0.878:** `@Place[...|in:area|defense:action]`, the slab ends with its Line (Lucas), its Defense the Power DC (Lucas); the Line with a Distance, book Chapter 3)** Fault Line (3 AP) | a Stone Slab in an empty square of the Line, 2 rounds, breaks on 5 damage | `@Place` only offers squares next to the target, and objects melt only at the encounter's end | `@Place[...|in:area|rounds:2]` (squares of the placed area); a Stone Slab object actor like the Ice Pillar |
| E6 | **Built (v0.0.864).** Frays of Sleep | the target's [Strike] Actions deal 1d6 less | extraDamage dice can't be negative; Enfeebled is gone | a `rolls` key `lessDamage` (dice, min 0), on the target's Effect |
| E7 | **Built (v0.0.875:** `changesAction` `distance` and `traits`, the Action's view while used, the Effects end after the next matching Action; a range warning, Lucas: "Build with the warning")** Reach Spell, Weapon Infusion | the next [Spell] / [Power, Strike] gets +3 Distance, or another Distance and traits | `changesAction` has no Distance or traits | `changesAction` what `distance` (`plus`, `setTo`) and `traits` (gains / loses), `nextRollOnly` as Stoke's |
| E8 | **Built (v0.0.867:** `extend.mjs`, an Effect's `extension` in its time; only an Effect that lasts a number of rounds**).** Hold the Hex | extend one of your [Witch] conditions on the target by 1 round; the extension ends without Line of Effect | nothing changes an applied Effect's time; no "loses Line of Effect" ending | a button `@Extend[witch|rounds:1]` and an ending `originLosesLineOfEffect` |
| E9 | **Built (v0.0.876:** Lucas reworded the curse: "The first Move action on their turn, they must use 1 extra AP or they fall prone after the first square [and] their Action ends"; `changesAction` `toll`, the bottom bar; Tier 3 a Speed penalty)** Crooked Step | when it leaves a square during a [Move], Prone after its first square unless it pays 1 AP (once a turn) | a moment can't ask the moving creature a price | an `atMoment` movement pair `givesEffect` with an `unlessPays` AP choice (the bottom bar) |
| E10 | **Built (v0.0.879:** the Speed cap reads the caster's Speed live; Tier 1 copies the caster's Prone or Hindered with its duration; the Special is checked live; 2 rounds, ending when the caster goes Down, Bloodied or Strained; Lucas's answers)** Borrowed Pace | its Speed can't exceed yours while you hold the spell; it copies your Prone or Hindered; you +1 Speed | `stats speed` has no cap from the origin; held ([Woven]) spells aren't built | `speed` `countsAs: "atMost"` with `@origin.speed`; held spells wait for magic's rest (MASTER-PLAN 4.2) |
| E11 | **Built (v0.0.877:** `chargeLine` (`minSquares`, `throughDifficult`, Difficult Terrain at its usual cost, squares moved) and the fact `action:via` for the Basic Attack's lines)** Battering Charge | Charge from 2 squares, through Difficult Terrain; Push 1 on Tier 2 or 3, Prone on a Bloodied Tier 3 | the Charge's minimum is the chip's; no fact says "this Basic Attack is a Charge's" | `changesAction` on the Charge (`chargeMin`, `ignoresDifficultTerrain` exists) and a fact `action:from-charge` for the `actionLine` |
| E12 | **Built (v0.0.873:** the Shove and Trip properties by rule, a `changesAction` rollChoice; the user chooses the Defense**).** Brutish Grip | Shove and Trip without a free hand, the weapon's Reach, the Signature Modifier | the hand check and the Attribute are code | `limits` `noFreeHandFor` (the Actions in its `when`) and `rolls` `useModifier: "signature"` |
| E13 | **Built (v0.0.874:** a Talent category, `choosesOnRest` and `action:chosen:host`, `rollChoice` `always`, `useOption`**).** Combat Hallmark | one chosen Combat Talent uses the Signature Modifier; once a day Unfailing or −1 AP | no chosen-item rule, no daily pick before a roll | the Talent chosen on a Rest as a mark on the item, then E12's `useModifier` and a daily `changesAction` offered in the roll window |
| E14 | **Built (v0.0.868):** no new fact (its Distance, Weapon, is the weapon's threat, Reach included); a trigger's `also`. Opportunity Attack | Reach 2 or more; the Stand trigger | a trigger has one moment; `user:distance` is a number, not "within your Reach" | a fact `user:within-reach` (the reactor's Reach), and a trigger that may list two moments |
| E15 | **Built (v0.0.869-870):** `stats` coverGiven, the Heat Haze (Smoke) Effect, and a Version's `noArea` (the 0 AP places no Area). Heat Haze (0 AP) | you give Medium Cover instead of Low | the cover a creature gives is code | a `stats` `coverGiven` (`medium`) on the Fire Gate's toggle Effect |

**The order:** E1, E2, E3 built in v0.0.863 (Lucas, 2026-12-18: "Build E1 to E3"). E4 and E6 built in v0.0.864 (Lucas, 2026-12-19: "Build E4 and E6"). Next, if Lucas agrees: E7, then the rest with their cards' next playtest.
