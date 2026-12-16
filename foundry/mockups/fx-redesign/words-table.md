# The words table (stage 0 of the Effect redesign)

Written by `foundry/twod12/tools/words-table.mjs` from `packs/_source` (system v0.0.744's words; its origin is called Nari, its aimed-at creature Goblin A). **For Lucas to read before stage 4** (final-spec.md section 6): stage 4 builds every sentence, hover text and "why not" from the **new words** column (decision 8c), and its test compares each shipped item with this table. The new words are **Claude's proposals** from the dictionary (final-spec.md section 3): change any cell. "As today" = the rule has no test, so only its keys are renamed (4.2) and its words stay.

Columns: **today's sentence** (`sentence`, what the editor and the roll dialog's line say) · **today's hover** (`hoverCardText`, the host's whole card, on its first row) · **today's why not** (the gate's reason with nothing open, else the roll dialog's n/a chip, else none) · **new words** · **new why not**.

## 1. Rules (87 on 58 hosts)

| Host · rule | Today's sentence | Today's hover | Today's why not | New words | New why not |
|---|---|---|---|---|---|
| Blinded r1 | Can't see (all creatures are Unsensed by sight). | Can't see (all creatures are Unsensed by sight). All terrain is Difficult Terrain. Lasts until removed. | none (it works or does nothing, silently) | as today (renames only) | as today |
| Blinded r2 | All terrain is Difficult Terrain. | (same card) | none (it works or does nothing, silently) | as today (renames only) | as today |
| Daunted r1 | Their Rolls, while they see Nari: 1 Bane. | While they see Nari: 1 Bane on their Rolls and moving closer to it is Difficult Terrain for them. Lasts until Nari goes Down. | gate: you don't see Nari now | **proposal:** Their Rolls: 1 Bane, while they see Nari. | **proposal:** n/a: "they don't see Nari" |
| Daunted r2 | Moving closer to Nari is Difficult Terrain, while they see Nari. | (same card) | gate: you don't see Nari now | **proposal:** Moving closer to Nari is Difficult Terrain for them, while they see Nari. | **proposal:** off: "they don't see Nari" |
| Dazed r1 | Loses its value in AP immediately (any remainder reduces its next turn's AP); then it ends. | Loses its value in AP immediately (any remainder reduces its next turn's AP); then it ends. Lasts until removed. | none (it works or does nothing, silently) | as today (renames only) | as today |
| Empowered r1 | Their Rolls: Empowered 1. | Their Rolls: Empowered 1. Lasts until removed. | none (it works or does nothing, silently) | as today (renames only) | as today |
| Grabbed r1 | Is Immobilized. | Is Immobilized. Offers Break Free in the Situational tab while this effect lasts (an Action the creature has). Is Vulnerable 1. Held by the origin (occupies one hand; ends if out of Reach; only the origin can Force Move or Reposition them). Lasts until Nari goes Down. | none (it works or does nothing, silently) | as today (renames only) | as today |
| Grabbed r2 | Offers Break Free in the Situational tab while this effect lasts (an Action the creature has). | (same card) | none (it works or does nothing, silently) | as today (renames only) | as today |
| Grabbed r3 | Is Vulnerable 1. | (same card) | none (it works or does nothing, silently) | as today (renames only) | as today |
| Grabbed r4 | Held by the origin (occupies one hand; ends if out of Reach; only the origin can Force Move or Reposition them). | (same card) | none (it works or does nothing, silently) | as today (renames only) | as today |
| Half-Blinded r1 | All creatures are at least Obscured to its sight. | All creatures are at least Obscured to its sight. Lasts until removed. | none (it works or does nothing, silently) | as today (renames only) | as today |
| Hindered r1 | Every Speed becomes floor(speed÷2). | Every Speed becomes floor(speed÷2). Lasts until removed. | none (it works or does nothing, silently) | as today (renames only) | as today |
| Immobilized r1 | Every Speed becomes 0. | Every Speed becomes 0. Can't use [Move] or Safe Movement Actions (except Break Free); Can't willingly move. Hard to move: unrolled Forced Movement fails; rolled or Save Actions must beat this effect's Action DC; Break Free removes it. Offers Break Free in the Situational tab while this effect lasts (an Action the creature has). Lasts until removed. | none (it works or does nothing, silently) | as today (renames only) | as today |
| Immobilized r2 | Can't use [Move] or Safe Movement Actions (except Break Free); Can't willingly move. | (same card) | none (it works or does nothing, silently) | **proposal:** Two rules. They can't use [Move] Actions or Evade, except Break Free. · They can't willingly move. | **proposal:** blocked: "Immobilized: they can't use [Move] Actions or Evade" |
| Immobilized r3 | Hard to move: unrolled Forced Movement fails; rolled or Save Actions must beat this effect's Action DC; Break Free removes it. | (same card) | none (it works or does nothing, silently) | as today (renames only) | as today |
| Immobilized r4 | Offers Break Free in the Situational tab while this effect lasts (an Action the creature has). | (same card) | none (it works or does nothing, silently) | as today (renames only) | as today |
| Imperiled r1 | Their Rolls: Doomed. | Their Rolls: Doomed. Is Vulnerable 3. Lasts until they leave their square. | none (it works or does nothing, silently) | as today (renames only) | as today |
| Imperiled r2 | Is Vulnerable 3. | (same card) | none (it works or does nothing, silently) | as today (renames only) | as today |
| Leaning r1 | Calculates Cover from a chosen corner and lowers their own Cover by 1 level (Total becomes High). | Calculates Cover from a chosen corner and lowers their own Cover by 1 level (Total becomes High). Lasts until they leave their square. | none (it works or does nothing, silently) | as today (renames only) | as today |
| Lingering r1 | At the end of each of its turns: takes 1 damage. | At the end of each of its turns: takes 1 damage. Lasts until a Save with the better of Body / Instinct (DC 13) with Shake Off (1 AP) ends it. | none (it works or does nothing, silently) | as today (renames only) | as today |
| Pressed r1 | Their Rolls with [Strike] Actions: 1 Bane (Pressure) (times its value). | Their Rolls with [Strike] Actions: 1 Bane (Pressure) (times its value). Lasts until removed. | n/a chip: Strike (Pressure) | **proposal:** Their [Strike] Actions: 1 Bane (Pressure) times its value. | **proposal:** n/a: "only [Strike] Actions" |
| Prone r1 | Their Rolls with Actions that are [Melee]: 1 Bane (Field). | Their Rolls with Actions that are [Melee]: 1 Bane (Field). Rolls against them with Actions that are [Melee]: 1 Boon (Field). Rolls against them with Actions that are [Ranged]: 1 Bane (Field). Can't use [Move] or Safe Movement Actions (except Crawl, Stand or Break Free). Gives no Cover to other creatures, can be passed through without Collision, and ends when they Stand. Offers Stand in the Situational tab while this effect lasts (an Action the creature has). Offers Crawl in the Situational tab while this effect lasts (an Action the creature has). Lasts until removed. | n/a chip: any of Melee (Field) | **proposal:** Their [Melee] Actions: 1 Bane (Field). | **proposal:** n/a: "only [Melee] Actions" |
| Prone r2 | Rolls against them with Actions that are [Melee]: 1 Boon (Field). | (same card) | n/a chip on the target's line: Against <target>: any of Melee (Field) | **proposal:** Rolls against them with [Melee] Actions: 1 Boon (Field) (on their Save against a [Melee, Save] Action: 1 Bane (Field)). | **proposal:** n/a on the target's line: "only [Melee] Actions" |
| Prone r3 | Rolls against them with Actions that are [Ranged]: 1 Bane (Field). | (same card) | n/a chip on the target's line: Against <target>: any of Ranged (Field) | **proposal:** Rolls against them with [Ranged] Actions: 1 Bane (Field) (on their Save against a [Ranged, Save] Action: 1 Boon (Field)). | **proposal:** n/a on the target's line: "only [Ranged] Actions" |
| Prone r4 | Can't use [Move] or Safe Movement Actions (except Crawl, Stand or Break Free). | (same card) | none (it works or does nothing, silently) | **proposal:** They can't use [Move] Actions or Evade, except Crawl, Stand and Break Free. | **proposal:** blocked: "Prone: they can't use [Move] Actions or Evade" |
| Prone r5 | Gives no Cover to other creatures, can be passed through without Collision, and ends when they Stand. | (same card) | none (it works or does nothing, silently) | as today (renames only) | as today |
| Prone r6 | Offers Stand in the Situational tab while this effect lasts (an Action the creature has). | (same card) | none (it works or does nothing, silently) | as today (renames only) | as today |
| Prone r7 | Offers Crawl in the Situational tab while this effect lasts (an Action the creature has). | (same card) | none (it works or does nothing, silently) | as today (renames only) | as today |
| Provoked r1 | Their Rolls against anyone but Nari: 1 Bane (times its value). | Their Rolls against anyone but Nari: 1 Bane (times its value). Lasts until Nari goes Down. | n/a chip: it doesn't count against the creature it came from | **proposal:** Their Rolls: 1 Bane times its value, unless the Action's targets include Nari. | **proposal:** n/a: "its targets include Nari"; with no origin: off, "names its origin and has none" |
| Quickened r1 | Starts each turn with +1 AP (times its value) (changes Max AP). | Starts each turn with +1 AP (times its value) (changes Max AP). Lasts until removed. | none (it works or does nothing, silently) | as today (renames only) | as today |
| Riled r1 | Mind and Appeal are 1 lower (times its value), for everything they set. | Mind and Appeal are 1 lower (times its value), for everything they set. Lasts until removed. | none (it works or does nothing, silently) | as today (renames only) | as today |
| Slowed r1 | Regains -1 AP (times its value) at the end of its turn (changes Max AP); ends after it spends AP. | Regains -1 AP (times its value) at the end of its turn (changes Max AP); ends after it spends AP. Lasts until removed. | none (it works or does nothing, silently) | as today (renames only) | as today |
| Squeezing r1 | Their Rolls: Doomed. | Their Rolls: Doomed. All terrain is Difficult Terrain. Is Vulnerable 1 (half its level, rounded up). Lasts until removed. | none (it works or does nothing, silently) | as today (renames only) | as today |
| Squeezing r2 | All terrain is Difficult Terrain. | (same card) | none (it works or does nothing, silently) | as today (renames only) | as today |
| Squeezing r3 | Is Vulnerable 1 (half its level, rounded up). | (same card) | none (it works or does nothing, silently) | as today (renames only) | as today |
| Staggered r1 | Can't use what it names, chosen when it is applied: Reactions, a Frequency or a trait. | Can't use what it names, chosen when it is applied: Reactions, a Frequency or a trait. Lasts until removed. | none (it works or does nothing, silently) | **proposal:** Chosen when applied: they can't use Reactions · Round Actions · [X] Actions. | **proposal:** blocked: "Staggered: they can't use a Reaction" |
| Vulnerable r1 | Rolls against them: 1 Boon (times its value). | Rolls against them: 1 Boon (times its value). Lasts until removed. | none (it always counts) | as today (renames only) | as today |
| Winded r1 | Body and Instinct are 1 lower (times its value), for everything they set. | Body and Instinct are 1 lower (times its value), for everything they set. Lasts until removed. | none (it works or does nothing, silently) | as today (renames only) | as today |
| Afterglow r1 | Sheds Bright light in a 2 Emanation and Dim light 2 squares further. | Sheds Bright light in a 2 Emanation and Dim light 2 squares further. Is Vulnerable 1. Lasts 1 round. | none (it works or does nothing, silently) | as today (renames only) | as today |
| Afterglow r2 | Is Vulnerable 1. | (same card) | none (it works or does nothing, silently) | as today (renames only) | as today |
| Boss Punch (Boon) r1 | Their next Roll with [Strike] Actions against the target: 1 Boon (times its value). | Their next Roll with [Strike] Actions against the target: 1 Boon (times its value). Lasts until the end of their turn, or until they use a [Strike] Action. | n/a chip: Strike | **proposal:** Their [Strike] Actions against Goblin A: 1 Boon times its value, on their next roll only. | **proposal:** n/a: "only against Goblin A" (on an item: "against the creature it is aimed at") |
| Cinder Mantle r1 | Grants Guard equal to 2 + the origin's Power Modifier. | Grants Guard equal to 2 + the origin's Power Modifier. Has Resist N Fire, N equal to 2 + the origin's Power Modifier. Lasts 1 round, or until they gain a higher Guard. | none (it works or does nothing, silently) | as today (renames only) | as today |
| Cinder Mantle r2 | Has Resist N Fire, N equal to 2 + the origin's Power Modifier. | (same card) | none (it works or does nothing, silently) | as today (renames only) | as today |
| Feint (Boon) r1 | Their Rolls with [Strike] Actions against the target: 1 Boon (times its value). | Their Rolls with [Strike] Actions against the target: 1 Boon (times its value). Lasts until the end of their turn, or until they use a [Strike] Action. | n/a chip: Strike | **proposal:** Their [Strike] Actions against Goblin A: 1 Boon times its value. | **proposal:** n/a on each other target's line: "only against Goblin A" |
| Feinted (Critical) r1 | Can't use Reactions triggered by Nari. | Can't use Reactions triggered by Nari. Lasts until the end of their turn. | none (it works or does nothing, silently) | as today (renames only) | as today |
| Heckle (Doomed) r1 | Their Rolls against the target: Doomed. | Their Rolls against the target: Doomed. Lasts until the end of their turn, or until they use an [Any roll] Action. | none (it works or does nothing, silently) | **proposal:** Their Rolls against Goblin A are Doomed. | **proposal:** n/a: "only against Goblin A" |
| Hide (Tier 3) r1 | Their Rolls with Actions that are [Seek] or [Point out] against Nari: 1 Bane. | Their Rolls with Actions that are [Seek] or [Point out] against Nari: 1 Bane. Lasts 1 round. | n/a chip: it only counts against the creature it came from | **proposal:** Their Seek and Point Out against Nari: 1 Bane (on Nari's line only). | **proposal:** n/a: "only their Seek or Point Out"; on another target's line: "only against Nari" |
| Light Step r1 | Ignores Difficult Terrain; Its movement doesn't trigger enemies' Reactions. | Ignores Difficult Terrain; Its movement doesn't trigger enemies' Reactions. Lasts until the end of their turn. | none (it works or does nothing, silently) | as today (renames only) | as today |
| Needling Word (Boon) r1 | Their Rolls with [Weapon] Actions against the target: 1 Boon (times its value). | Their Rolls with [Weapon] Actions against the target: 1 Boon (times its value). Lasts until the end of their turn, or until they use a [Weapon] Action. | n/a chip: Weapon | **proposal:** Their [Weapon] Actions against Goblin A: 1 Boon times its value. | **proposal:** n/a: "only against Goblin A" |
| Never the Same Way Twice r1 | Its Actions don't trigger enemies' Reactions. | Its Actions don't trigger enemies' Reactions. Lasts until the end of their turn, or until they have used any Action (it lasts through that Action). | none (it works or does nothing, silently) | as today (renames only) | as today |
| Raised Shield r1 | +1 bonus to Armor Defense. | +1 bonus to Armor Defense. Lasts 1 round. | none (it works or does nothing, silently) | as today (renames only) | as today |
| Rooted Line r1 | Increase Steadiness by 2. | Increase Steadiness by 2. Lasts 1 round. | none (it works or does nothing, silently) | as today (renames only) | as today |
| Slip Away (Interact) r1 | Can use Interact once for 0 AP (waits on HUD). | Can use Interact once for 0 AP (waits on HUD). Lasts 1 round. | none (it works or does nothing, silently) | as today (renames only) | as today |
| Take Aim r1 | Their Rolls with [Ranged, Strike] Actions: 1 Boon. | Their Rolls with [Ranged, Strike] Actions: 1 Boon. Their Rolls with [Ranged, Strike] Actions: ignore one range Bane. Lasts until the end of their turn, or until they leave their square. | n/a chip: Ranged and Strike | **proposal:** Their [Ranged, Strike] Actions: 1 Boon. | **proposal:** n/a: "only [Ranged, Strike] Actions" |
| Take Aim r2 | Their Rolls with [Ranged, Strike] Actions: ignore one range Bane. | (same card) | none (it works or does nothing, silently) | **proposal:** Their [Ranged, Strike] Actions ignore one range Bane. | **proposal:** none (an ignore isn't a chip) |
| Unbound Mind r1 | Their Rolls with [Save] Actions against [Magical] Actions: Favored. | Their Rolls with [Save] Actions against [Magical] Actions: Favored. Lasts until the end of their turn, or until they use a [Save] Action. | n/a chip: Save; Saves against Magical Actions | **proposal:** Their Saves against [Magical] Actions are Favored. | **proposal:** n/a: "only their Saves against [Magical] Actions" |
| Dirty Fighting r1 | Their Rolls with [Weapon, Light weapon] Actions, once a round: an extra [Boons]d4! [R] Psychic damage. | Their Rolls with [Weapon, Light weapon] Actions, once a round: an extra [Boons]d4! [R] Psychic damage. Choose one weapon with the property Light: it starts at 5 Mastery. Lasts until removed. | n/a chip: it needs a Light weapon | **proposal:** Their [Weapon] Actions with a Light weapon: +[Boons]d4! [R] Psychic damage, once a round. | **proposal:** n/a: "only with a Light weapon"; "used once this round already" |
| Dirty Fighting r2 | Choose one weapon with the property Light: it starts at 5 Mastery. | (same card) | none (it works or does nothing, silently) | as today (renames only) | as today |
| Fireblood r1 | At the start of each encounter: it gains Fireblood. | At the start of each encounter: it gains Fireblood. After it uses a [Fire, Spell] Action that costs 2 AP or more (once a turn): it gains Fireblood, its value raised by 1 (at most 3), unless a release went into that Action. Lasts until removed. | none (it works or does nothing, silently) | as today (renames only) | as today |
| Fireblood r2 | After it uses a [Fire, Spell] Action that costs 2 AP or more (once a turn): it gains Fireblood, its value raised by 1 (at most 3), unless a release went into that Action. | (same card) | none (it works or does nothing, silently) | **proposal:** After they use a [Fire, Spell] Action that costs 2 AP or more, unless a release went into it: they gain Fireblood (raised by 1, at most 3), once a turn. | **proposal:** none (a moment that misses does nothing) |
| Gang Up r1 | Their Rolls: flank a creature with any ally who threatens it, wherever the ally stands (you must threaten it too). | Their Rolls: flank a creature with any ally who threatens it, wherever the ally stands (you must threaten it too). Lasts until removed. | none (it works or does nothing, silently) | as today (renames only) | as today |
| Kindled Wrath r1 | When an ally becomes Bloodied or goes Down: once an encounter, its Escalation rises by 1. | When an ally becomes Bloodied or goes Down: once an encounter, its Escalation rises by 1. Lasts until removed. | none (it works or does nothing, silently) | as today (renames only) | as today |
| Low Blow r1 | Adds to Basic Attack: You can use Dirty Fighting a second time this round on this Action, if its target isn't the creature you used it on first, against a target already Bloodied or Strained when you roll. | Adds to Basic Attack: You can use Dirty Fighting a second time this round on this Action, if its target isn't the creature you used it on first, against a target already Bloodied or Strained when you roll. Lasts until removed. | gate: the target isn't Bloodied or Strained | **proposal:** Their Basic Attack, on its Bloodied-or-Strained-before line: a second use of Dirty Fighting. | **proposal:** none |
| Shifting Aim r1 | Their Rolls with [Ranged, Strike] Actions, after moving since their last Strike this turn: 1 Boon (Field). | Their Rolls with [Ranged, Strike] Actions, after moving since their last Strike this turn: 1 Boon (Field). Choose one weapon with the property Projectile: it starts at 5 Mastery. Lasts until removed. | gate: you haven't moved since your last Strike this turn | **proposal:** Their [Ranged, Strike] Actions: 1 Boon (Field), after moving since their last Strike this turn. | **proposal:** n/a: "they haven't moved since their last Strike this turn" |
| Shifting Aim r2 | Choose one weapon with the property Projectile: it starts at 5 Mastery. | (same card) | none (it works or does nothing, silently) | as today (renames only) | as today |
| Steady Draw r1 | Adds to Basic Attack: Once an encounter, when this Action gets a Tier 2 or 3, you can spend 1 AP to deal 2dE more to the target, as the weapon's damage (its pool and subtype); +1[D] on T3; spend 1 AP (1/encounter) for +2dE, against a target already Strained when you roll. | Adds to Basic Attack: Once an encounter, when this Action gets a Tier 2 or 3, you can spend 1 AP to deal 2dE more to the target, as the weapon's damage (its pool and subtype); +1[D] on T3; spend 1 AP (1/encounter) for +2dE, against a target already Strained when you roll. Lasts until removed. | gate: the target isn't Strained | **proposal:** Their Basic Attack, on its Strained-before line: +1 die, or spend 1 AP for 2dE. | **proposal:** none |
| Stone-Sense r1 | Has Lesser Tremorsense (4 sq.): perceives creatures as Obscured (same ground). | Has Lesser Tremorsense (4 sq.): perceives creatures as Obscured (same ground). Lasts until removed. | none (it works or does nothing, silently) | as today (renames only) | as today |
| Swing and a Miss r1 | When an enemy misses it with a Strike: once an encounter, its Escalation rises by 1. | When an enemy misses it with a Strike: once an encounter, its Escalation rises by 1. Lasts until removed. | none (it works or does nothing, silently) | as today (renames only) | as today |
| Sworn Blade r1 | Adds to Basic Attack: You can Slide the target 1, against a Strained target. | Adds to Basic Attack: You can Slide the target 1, against a Strained target. Lasts until removed. | gate: the target isn't Strained | **proposal:** Their Basic Attack, on its Strained line: You can Slide the target 1. | **proposal:** none (the line sits in its slot) |
| Thrill of the Kill r1 | When an enemy it has damaged goes Down: once an encounter, its Escalation rises by 1. | When an enemy it has damaged goes Down: once an encounter, its Escalation rises by 1. Lasts until removed. | none (it works or does nothing, silently) | as today (renames only) | as today |
| Unburnt r1 | Has Immune Fire, only against the damage of its own [Fire, Spell] Actions. | Has Immune Fire, only against the damage of its own [Fire, Spell] Actions. Lasts until removed. | none (it works or does nothing, silently) | **proposal:** Immune to Fire damage from their own [Fire, Spell] Actions. | **proposal:** none (the damage row shows no Immunity) |
| Judge r1 | At the start of each encounter, it can use Judge once for 0 AP. | At the start of each encounter, it can use Judge once for 0 AP. Lasts until removed. | none (it works or does nothing, silently) | as today (renames only) | as today |
| Take the Opening r1 | Their Rolls with [Take the opening] Actions: 1 Boon. | Their Rolls with [Take the opening] Actions: 1 Boon. Lasts until removed. | n/a chip: Any roll | **proposal:** This Action's roll: 1 Boon. | **proposal:** none (read only for its own roll) |
| Brigandine r1 | Has Resist 2 Pierce. | Has Resist 2 Pierce. Lasts until removed. | none (it works or does nothing, silently) | as today (renames only) | as today |
| Buff Coat r1 | Has Resist 1 Slash. | Has Resist 1 Slash. Their Rolls with Actions that are [Break free] or [Tumble]: 1 Boon. Lasts until removed. | none (it works or does nothing, silently) | as today (renames only) | as today |
| Buff Coat r2 | Their Rolls with Actions that are [Break free] or [Tumble]: 1 Boon. | (same card) | n/a chip: Any roll | **proposal:** Their Break Free and Tumble: 1 Boon. | **proposal:** n/a: "only their Break Free or Tumble" |
| Gambeson r1 | Has Resist 2 Blunt. | Has Resist 2 Blunt. Lasts until removed. | none (it works or does nothing, silently) | as today (renames only) | as today |
| Gothic Harness r1 | Increase Steadiness by 1. | Increase Steadiness by 1. Has Resist 1 Slash. Decrease every Speed by 1. Their Rolls with Actions that are [Stealth Checks]: 1 Bane. Lasts until removed. | none (it works or does nothing, silently) | as today (renames only) | as today |
| Gothic Harness r2 | Has Resist 1 Slash. | (same card) | none (it works or does nothing, silently) | as today (renames only) | as today |
| Gothic Harness r3 | Decrease every Speed by 1. | (same card) | none (it works or does nothing, silently) | as today (renames only) | as today |
| Gothic Harness r4 | Their Rolls with Actions that are [Stealth Checks]: 1 Bane. | (same card) | n/a chip: any of Stealth Checks | **proposal:** Their Stealth Checks: 1 Bane. | **proposal:** n/a: "only their Stealth Checks" |
| Drifting r1 | Can move through other creatures' spaces without Collision; Moving through creatures' spaces is not Difficult Terrain. | Can move through other creatures' spaces without Collision; Moving through creatures' spaces is not Difficult Terrain. Lasts until removed. | none (it works or does nothing, silently) | as today (renames only) | as today |
| Cornered r1 | Their Rolls with Shove, while Bloodied: 1 Boon. | Their Rolls with Shove, while Bloodied: 1 Boon. Lasts until removed. | gate: it works while you are Bloodied | **proposal:** Their Shove: 1 Boon, while they're Bloodied. | **proposal:** n/a: "only their Shove"; "they aren't Bloodied" |
| Living Stone (Earth Gate) r1 | Increase Armor Defense by 1, while they're on solid ground and while they don't wear Heavy armor. | Increase Armor Defense by 1, while they're on solid ground and while they don't wear Heavy armor. Increase Steadiness by 1, while they're on solid ground and while they don't wear Heavy armor. Lasts until EoE, or until they use Channel Elements. | off: "they aren't on solid ground" (a term it can't read closes it) | as today (v0.0.788: solid ground and Heavy armor, Lucas 2026-12-15 "Approve all") | as today |
| Living Stone (Earth Gate) r2 | Increase Steadiness by 1, while they're on solid ground and while they don't wear Heavy armor. | (same card) | off: "they aren't on solid ground" | as today (v0.0.788: solid ground and Heavy armor, Lucas 2026-12-15 "Approve all") | as today |
| Climb r1 | Climbing costs them 1 square a square. | Climbing costs them 1 square a square. Their Climb is Favored. Lasts until removed. | none (it works or does nothing, silently) | as today (v0.0.791: added after the freeze, Lucas 2026-12-16) | as today |
| Climb r2 | Their Climb is Favored. | (same card) | n/a chip: only their Climb | as today (v0.0.791: added after the freeze, Lucas 2026-12-16) | as today |
| Shimmering Heat r1 | After they use an Action that didn't move them: they take 2 [V] Fire damage. | After they use an Action that didn't move them: they take 2 [V] Fire damage. Lasts until removed. | none (it deals no damage after an Action that moved them) | as today (v0.0.788: Heat Shimmer's Zone gives it, Lucas 2026-12-15 "Approve all") | as today |

## 2. Endings (44 parts on 32 hosts)

Today's sentence is the part alone (`endsSentence`); today's hover is its Ends row (`endsSummaries`). An ending that misses does nothing, silently (no why not).

| Host · part | Today's sentence | Today's hover (Ends row) | New words |
|---|---|---|---|
| Daunted · down / originState | Lasts until Nari goes Down. | Nari | as today (renames only) |
| Grabbed · down / originState | Lasts until Nari goes Down. | Nari | as today (renames only) |
| Imperiled · leave | Lasts until they leave their square. | leaves square | as today (renames only) |
| Leaning · leave | Lasts until they leave their square. | leaves square | as today (renames only) |
| Lingering · save | Lasts until a Save with the better of Body / Instinct (DC 13) with Shake Off (1 AP) ends it. | Body / Instinct, DC 13, Shake Off | as today (renames only) |
| Provoked · down / originState | Lasts until Nari goes Down. | Nari | as today (renames only) |
| Afterglow · time | Lasts 1 round. | 1 round | as today (renames only) |
| Boss Punch (Boon) · time | Lasts until the end of their turn. | EoT | as today (renames only) |
| Boss Punch (Boon) · action | Lasts until they use a [Strike] Action. | a [Strike] Action | **proposal:** until they use a [Strike] Action whose targets include Goblin A |
| Burning Ground · time | Lasts 2 rounds. | 2 rounds | as today (renames only) |
| Burning Ground · recast | Lasts until removed. | — | as today (renames only) |
| Cinder Mantle · time | Lasts 1 round. | 1 round | as today (renames only) |
| Cinder Mantle · higherGuard | Lasts until they gain a higher Guard. | higher Guard | as today (renames only) |
| Cinder Stride (Trail) · time | Lasts 2 rounds. | 2 rounds | as today (renames only) |
| Consecrated Ground · time | Lasts 3 rounds. | 3 rounds | as today (renames only) |
| Covering Fire · time | Lasts 2 rounds. | 2 rounds | as today (renames only) |
| Crack the Ground · time | Lasts until EoE. | EoE | as today (renames only) |
| Feint (Boon) · time | Lasts until the end of their turn. | EoT | as today (renames only) |
| Feint (Boon) · action | Lasts until they use a [Strike] Action. | a [Strike] Action | **proposal:** until they use a [Strike] Action whose targets include Goblin A |
| Feinted (Critical) · time | Lasts until the end of their turn. | EoT | as today (renames only) |
| Fireblood · time | Lasts until EoE. | EoE | as today (renames only) |
| Fireblood · down / originState | Lasts until Nari goes Down. | Nari | as today (renames only) |
| Heckle (Doomed) · time | Lasts until the end of their turn. | EoT | as today (renames only) |
| Heckle (Doomed) · action | Lasts until they use an [Any roll] Action. | an [Any roll] Action | **proposal:** until they roll against Goblin A |
| Hide (Tier 3) · time | Lasts 1 round. | 1 round | as today (renames only) |
| Light Step · time | Lasts until the end of their turn. | EoT | as today (renames only) |
| Needling Word (Boon) · time | Lasts until the end of their turn. | EoT | as today (renames only) |
| Needling Word (Boon) · action | Lasts until they use a [Weapon] Action. | a [Weapon] Action | **proposal:** until they use a [Weapon] Action whose targets include Goblin A |
| Never the Same Way Twice · time | Lasts until the end of their turn. | EoT | as today (renames only) |
| Never the Same Way Twice · action | Lasts until they have used any Action (it lasts through that Action). | after any Action | **proposal:** until they have used an Action (it lasts through that Action) |
| Raised Shield · time | Lasts 1 round. | 1 round | as today (renames only) |
| Rooted Line · time | Lasts 1 round. | 1 round | as today (renames only) |
| Slip Away (Interact) · time | Lasts 1 round. | 1 round | as today (renames only) |
| Stoked · time | Lasts until EoE. | EoE | as today (renames only) |
| Stoked · down / originState | Lasts until Nari goes Down. | Nari | as today (renames only) |
| Take Aim · time | Lasts until the end of their turn. | EoT | as today (renames only) |
| Take Aim · leave | Lasts until they leave their square. | leaves square | as today (renames only) |
| Unbound Mind · time | Lasts until the end of their turn. | EoT | as today (renames only) |
| Unbound Mind · action | Lasts until they use a [Save] Action. | a [Save] Action | **proposal:** until they make a Save |
| Fault Line · time | Lasts 2 rounds. | 2 rounds | as today (v0.0.786: added after the freeze, Lucas 2026-12-15) |
| Heat Haze · time | Lasts 1 round. | 1 round | as today (v0.0.786: added after the freeze, Lucas 2026-12-15) |
| Heat Shimmer · time | Lasts 1 round. | 1 round | as today (v0.0.786: added after the freeze, Lucas 2026-12-15) |
| Living Stone (Earth Gate) · time | Lasts until EoE. | EoE | as today (v0.0.786: added after the freeze, Lucas 2026-12-15) |
| Living Stone (Earth Gate) · action | Lasts until they use Channel Elements. | Channel Elements | as today (v0.0.787: the Gate switched, Lucas 2026-12-15 "Fix the mismatches") |

## 3. Zone rows (11 on 8 Zones)

Today's sentence is the row's (`insideSentences`); today's hover is its row summary (`insideSummary`, the card over a placed area). A row that misses does nothing, silently.

| Zone · row | Today's sentence | Today's hover | New words |
|---|---|---|---|
| Burning Ground · ht | [HT: Entering, Turn] Creatures inside, and Nari, take 2 + 1d6! [V] Fire damage. | Everyone · Entering, Turn · 2 + 1d6! Fire | as today (renames only) |
| Burning Ground · diff | Its squares are Difficult Terrain for every creature when its Action was used for 3 AP. | Everyone · 3 AP | **proposal:** Its squares are Difficult Terrain for every creature, from the 3 AP Version. |
| Cinder Stride (Trail) · ht | [HT: Entering, Turn] Creatures inside, and Nari, take 2 [V] Fire damage. | Everyone · Entering, Turn · 2 Fire | as today (renames only) |
| Consecrated Ground · diff | Its squares are Difficult Terrain for enemies. | Enemies | as today (renames only) |
| Consecrated Ground · guard | Allies inside, and Nari, gain Guard equal to the origin's Power Modifier + 2 at the start of each of their turns. | Allies · @origin.pow + 2 a turn | as today (renames only) |
| Covering Fire · ht | [HT: Entering, Turn, Movement] Enemies inside take 2 + the origin's Arms Modifier [V] (the weapon's subtype) damage. | Enemies · Entering, Turn, Movement · 2 + @origin.wpn (the weapon's subtype) | as today (renames only) |
| Covering Fire · diff | Its squares are Difficult Terrain for enemies. | Enemies | as today (renames only) |
| Crack the Ground · diff | Its squares are Difficult Terrain for every creature. | Everyone | as today (renames only) |
| Fault Line · diff | Its squares are Difficult Terrain for every creature. | Everyone | as today (v0.0.786: added after the freeze, Lucas 2026-12-15) |
| Heat Haze · ht | [HT: Turn] Creatures inside take 1d4! [V] Fire damage. | Everyone · Turn · 1d4! Fire | as today (v0.0.787: its origin left out, book Chapter 3, Emanation: the origin decides; Lucas 2026-12-15 "Fix the mismatches") |
| Heat Shimmer · obscuringTerrain | [OT: Obscured] Sight is Obscured for every creature. | Everyone · OT: Obscured | as today (v0.0.786: added after the freeze, Lucas 2026-12-15) |
| Heat Shimmer · carries[0] | Creatures inside, and Nari, gain Shimmering Heat. | Everyone · Shimmering Heat | as today (v0.0.788: the damage after a non-moving Action, Lucas 2026-12-15 "Approve all") |

## 4. Reaction Triggers (21; stage 7, shown so the facts are proven)

Today the Trigger's words are the card's own line (`system.trigger`); its test is the moment and its fields (no words of their own). A Reaction that isn't offered says nothing, except the blocked reasons (Feinted, "triggers no Reactions", sight, hearing).

| Reaction | Today's Trigger (the card) | Today's test (moment fields) | New words (from the draft `when` of 4.5) | New why not |
|---|---|---|---|---|
| Bear the Blow | An Action would damage your Bound Ally. | boundDamage {"range":1,"split":"half"} | **proposal:** An Action would damage their Bound Ally, adjacent to them. | **proposal:** — |
| Bulwark of Faith | An enemy's [Strike] Action would damage the target. | strikeDamage {"range":5} | **proposal:** An enemy's [Strike] Action would damage an ally within 5 squares. | **proposal:** — |
| Catch the Blade | A Melee [Strike] Action hits you. | meleeStrikeHit {"self":true,"target":"source"} | **proposal:** A [Melee, Strike] Action against them gets a Tier 2 or 3. | **proposal:** — |
| Drop & Absorb | A [Strike] Action would deal Vigor damage to you while you aren't Prone. | strikeDamage {"self":true,"split":"halve","pool":"B"} | **proposal:** A [Strike] Action would deal Vigor damage to them, while they aren't Prone (the card; today: also an ally, Prone not tested). | **proposal:** — |
| Heckle | The target would use a Round or Encounter Action (not a Reaction). | wouldUse {"range":5,"target":"subject","freq":["round","encounter"],"hears":true} | **proposal:** An enemy within 5 squares that can hear them would use a Round or Encounter Action that isn't a Reaction. | **proposal:** "Goblin A can't hear you" |
| Judge | — | markedDown {"target":"pick"} | **proposal:** The creature they Judged goes Down. | **proposal:** — |
| Rebuke | An enemy within 2 squares of you moves. | enemyMoves {"range":2,"target":"subject"} | **proposal:** An enemy within 2 squares moves. | **proposal:** — |
| Rooted Line | A target would be moved by Forced Movement. | wouldForcedMove {"rangeExpr":"reach","self":true,"target":"group"} | **proposal:** Forced Movement would move them or an ally within their Reach. | **proposal:** — |
| Shield of Faith | The creature you Judged would damage the target with a [Strike] Action. | strikeDamage {"range":5,"split":"halve","marked":"judge"} | **proposal:** A [Strike] Action from the creature they Judged would damage an ally within 5 squares. | **proposal:** — |
| Shield Wall | A [Strike] Action targets the target while your shield is raised. | strikeAgainst {"range":1} | **proposal:** A [Strike] Action targets an ally adjacent to them, while their shield is raised (the card; today: not tested). | **proposal:** — |
| Slip Aside | A [Strike] Action against you gets a Tier 1 or Tier 2. | strikeTier12 {"self":true} | **proposal:** A [Strike] Action against them gets a Tier 1 or 2. | **proposal:** — |
| Slip Away | An enemy ends its turn adjacent to you. | enemyEndsTurn {"range":1,"target":"source"} | **proposal:** An enemy adjacent to them ends its turn. | **proposal:** — |
| Snap Shot | The target would enter a square adjacent to you. | enemyAdjacent {"target":"subject"} | **proposal:** An enemy would enter a square adjacent to them. | **proposal:** — |
| Steel Rebound | A Melee [Strike] Action hits you. | meleeStrikeHit {"self":true,"target":"source"} | **proposal:** A [Melee, Strike] Action against them gets a Tier 2 or 3. | **proposal:** — |
| Stone Blood | A [Melee, Strike] Action damages you. | selfDamage {"traits":["melee","strike"]} | **proposal:** A [Melee, Strike] Action damages them. | **proposal:** — |
| Take the Opening | An ally's [Strike] Action makes the target Bloodied or Strained, or is a Tier 3. | allyStrikeState {"target":"subject","threat":true} | **proposal:** An ally's [Strike] Action damages an enemy they threaten and makes it Bloodied or Strained, or gets a Tier 3. | **proposal:** — |
| Unbound Mind | You would make a Save against a [Magical] Action (every spell is one). | wouldSave {"traits":["magical"]} | **proposal:** They would make a Save against a [Magical] Action. | **proposal:** — |
| Goblin Shriek | A Goblin ally goes Down. | allyDown {"range":6,"target":"source","tag":"goblin"} | **proposal:** An ally Goblin within 6 squares goes Down. | **proposal:** — |
| Dying Flare | The wisp's damage would reach its Health Pool. | selfDown {"split":"lands"} | **proposal:** Damage would make them Down. | **proposal:** — |
| Backhand | An enemy ends its turn adjacent to the ogre. | enemyEndsTurn {"range":1,"target":"source"} | **proposal:** An enemy adjacent to them ends its turn. | **proposal:** — |
| Blood for Blood | The target deals Vigor damage to the orc (the blow that makes it Bloodied counts). | selfDamage {"target":"source","pool":"B","state":"bloodied"} | **proposal:** Vigor damage lands on them, while they're Bloodied. | **proposal:** — |

## Assumptions

- Hover text is the host's whole card (`hoverCardText` with the origin named), shown on its first rule's row.
- "Why not" today is read with nothing open (no Escalation, the origin not seen, no traits): the gate's words first, else the n/a chip's clause (`modifierList` / `bonusesNotNow`).
- The new words of a rule with no test are today's (decision 8c changes the clauses; a rule with no `when` has none).
- The Reaction Triggers' new words follow the draft events and `when` of 4.5 (stage 7 approves them).
