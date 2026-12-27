# F1: rules compared and found in agreement (book, then code in `foundry/twod12/module/`)

Compared by reading, unless a line says it was run. Nothing was tried in Foundry.

## Chapter 1
- Tiers (the DC, 7 over it), Critical (Doubles on Tier 3, 20 over, Favored triple), Doubles up one Tier: `calc.mjs`
- Favored and Doomed, both cancel, no Doubles when Doomed: `calc.mjs`
- Boons and Banes: 2 of a name, they cancel, 4 at most: `calc.mjs`; the same effect counts once: `rulequery.mjs`; bonuses: `fxrules.mjs`
- Exploding dice, a 12 as 11, [D] on the weapon die only: `calc.mjs`, `explode.mjs`, `roundrules.mjs`
- A Save's "rolls against" modifiers turned around: `effects.mjs`, `calc.mjs`
- One damage roll for each Tier with several targets: `actions.mjs`
- Critical row with one target, its open die's type: `actions.mjs`, `critical.mjs`

## Chapter 2
- 4 AP (Minion and Grunt 3), regained at the end of the turn, Quickened, a turn with 0 AP, unspent AP: `combat.mjs`, `condrules.mjs`
- Initiative order, ties, the zipper, going last, the swap's cost and limits: `combat.mjs`
- Three Strikes a turn, a repeated At-will Strike: `roundrules.mjs`, `usage.mjs`; Round and Encounter uses: `usage.mjs`
- EoT, rounds of a creature with a place of their own, Fading, empty places, a paused turn: `effects.mjs`
- Stacking, a condition from a new source, Toggle: `effects.mjs`
- Willing target (Favored) and an Unconscious one: `rollinput.mjs`

## Chapter 3
- Speed's order of changes: `speedmods.mjs`; Difficult Terrain, creatures' squares, Evade, dragging's cost: `roundrules.mjs`, `moverules.mjs`
- Dragging, who goes behind, who stays within Reach: `held.mjs`
- Corners, the straight line and its ties: `corners.mjs`
- Distances and range bands: `distance.mjs`; Weapon Range, Reach, Thrown: `weaponrange.mjs`
- Engaged, Ranged while Engaged: `engaged.mjs`; Flanking's angle and its one Boon: `flanking.mjs`, `roundrules.mjs`
- Cover, a creature in the way, Leaning: `cover.mjs`, `lean.mjs`
- Light and Dim or Dark Sight: `light.mjs`; Senses: `senses.mjs`; Hide, Sneak, Seek, Point Out: `hide.mjs`
- Obscuring Terrain: `areafx.mjs`; [HT] default patterns, once a turn-cycle, one roll for several: `areafx.mjs`, `fxrules.mjs`
- Emanation, Burst, Line, Cone, with heights: `areageom.mjs`, `linearea.mjs`
- Climbing, over heads, under feet, empty air: `actions.mjs`
- The cones of Pushed and Pulled, Slid: `forcedgeo.mjs`, `forcedmove.mjs`; Reposition's Reach, Line of Effect, creatures in the way: `forcedmove.mjs`
- Collision aimed at the full value (run), a Prone creature passed through, a solid corner: `forcedgeo.mjs`
- Steadiness, Immobilized against Forced Movement: `forcedmove.mjs`

## Chapter 4
- Order of half, reductions and Guard; the highest Guard; Ignore Guard: `damage.mjs`, `guard.mjs`
- Half for each type, rounded up: `share.mjs`; Resistance, Weakness, Immunity: `chatcards.mjs`, `ccdamage.mjs`
- Bloodied, Strained, thresholds: `data.mjs`; Rally: `rally.mjs`; healing: `healwin.mjs`
- Going Down, the Table once an encounter, an NPC at 0: `down.mjs`, `data.mjs`
- Sleep, Rough Rest, Rest: `sleep.mjs`, `rest.mjs`

## Chapter 7
- Trait texts, Ranged's apart: `config.mjs`; Vicious, Puncture: `config.mjs`, `passives.mjs`; Melee only on a Charge: `weaponrange.mjs`

## Chapter 8
- Texts of Blinded, Half-Blinded, Dazed, Daunted, Deafened, Empowered, Exhausted, Grabbed, Hindered, Immobilized, Lingering, Pressed, Prone, Provoked, Quickened, Slowed, Staggered, Vulnerable: `foundry/twod12/tools/content.mjs`
- Conditions that end when their source is Down, Unconscious or dead: `conditions.mjs`
- Dazed's split AP, Slowed from going Down: `combat.mjs`, `down.mjs`; Exhausted's Save: `sleep.mjs`

## Chapter 10 and Escalation
- Escalation, its die, Momentum: `roundrules.mjs`, `escalation.mjs`
- Surge at the start and each round, Draining, an NPC's Surge, Overcast's ranks: `roundrules.mjs`, `magic.mjs`
- [Sustained] and [Woven], what ends them: `sustain.mjs`, `conditions.mjs`

## Chapter 14
- Encounter Score and its bands: `roundrules.mjs`
- Ticks by Tier, a Save turned over, once an Action, 0 damage, healing 1: `roundrules.mjs`; the sheet's Bloodied or Strained at 1 tick: `data.mjs`
- Squads of the same Minions, their order and own turns: `roundrules.mjs`, `initmodel.mjs`, `combat.mjs`

## Chapter 15
- [Mod] on Tiers 2 and 3, an NPC's damage as written: `actions.mjs`
- Long, Thrown, Reach: `actions.mjs`, `flanking.mjs`, `weaponrange.mjs`; hands: `loadout.mjs`
- Armor and shields in AD and WD, Guard: `data.mjs`, `defense.mjs`, `guard.mjs`
