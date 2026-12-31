<!-- doc: gear -->
# Gear

## Weapons

Each weapon belongs to a [[Weapon Groups|Weapon Group]] and has its own **Weapon Technique**, which you unlock with [[Mastery]]. A Weapon Technique can only be used with the weapon it belongs to, while you wield it: its [Weapon] Actions use that weapon, never another one.

> [!example]
> A character with an Arms Modifier of +1 deals [V] 6 + 1d4! + 1 Sl on a Tier 2 with a Longsword Basic Attack: 8 to 10, and more when the die explodes.

### Weapon Damage [W]

**[W]** is the damage of your weapon: on each Tier, **a flat number plus at most one small die**. **A weapon's die explodes**, so it is written with **!** (see [[Exploding Dice]]): on its highest face, count it as one less and roll it again. An Action that deals 1[W] adds one instance of the weapon's damage. 2[W] is two instances: the flat number twice and two dice; 2[W] + [Mod] adds the Modifier once. A weapon's damage has its own pool and subtype, written in its table. When a weapon lists more than one subtype (such as **Slash / Pierce**), the first is its default, and you may choose any listed subtype when you make a Strike with it.

*Example:* an Action that deals 2[W] deals [V] 0 / 12 + 2d4! / 18 + 2d6! with a Longsword, and [V] 0 / 2 + 2d4! / 4 + 2d4! with a Hunting Bow.

**[D]** is your weapon's **die** on that Tier, without its flat number: written beside [W], it means you roll that die once more. A Longsword's Tier 3 is 9 + 1d6!, so "1[W] + 1[D]" deals 9 + 2d6!; with a Hunting Bow (2 + 1d4!) it deals 2 + 2d4!. A weapon whose Tier has no die adds nothing.

### Reading the Weapon Tables

- **Group:** its [[Weapon Groups|Weapon Group]].
- **Subtype:** the damage subtype of its Strikes (more than one listed: see [[Weapon Damage]]).
- **Range:** in squares. Melee weapons have a [[Weapon Range|Range]] too: 1 for most of them. For a ranged weapon, the first number is the normal range, the second the far range (1 Bane) and the third the maximum range (2 Banes).
- **Damage:** Tier 1 / Tier 2 / Tier 3, all [V]. Tier 1 is 0 for every weapon. A [[Thrown]] weapon's damage is for the weapon in hand.
- **Rung:** Basic, Advanced or Exotic (see [[Mastery]]). Only Basic weapons are written so far.

> [!tbd]
> **Every weapon in these tables except the Arming Sword, the Longsword, the Kukri, the Dirk, the Nadziak, the Mattock, the Buckler, the Round Shield, the Hunting Bow and the Recurve Bow is a placeholder**, made to playtest and to fill the tables: its numbers and its properties are rewritten when its Weapon Group is, and it has no Weapon Technique until then. Those ten are the model.

### Melee

| Name | Group | Properties | Subtype | Range | Damage | Rung |
|---|---|---|---|---|---|---|
| Arming Sword | Swords | Melee | Slash / Pierce | 1 | [V] 0 / 3 + 1d4! / 4 + 1d6! | Basic |
| Longsword | Swords | Melee, Two-handed | Slash / Pierce | 1 | [V] 0 / 6 + 1d4! / 9 + 1d6! | Basic |
| Kukri | Knives | Light, Melee, Tool | Slash | 1 | [V] 0 / 2 + 1d4! / 3 + 1d6! | Basic |
| Dirk | Knives | Light, Melee, Thrown, Concealable | Pierce / Slash | 1, Thrown 4 / 8 / 12 | [V] 0 / 2 + 1d4! / 4 + 1d4! | Basic |
| Buckler | Shields | Light, Melee, Shield 1 | Blunt | 1 | [V] 0 / 1d4! / 1 + 1d4! | Basic |
| Round Shield | Shields | Melee, Shield 1, Shove | Blunt | 1 | [V] 0 / 1 + 1d4! / 2 + 1d4! | Basic |
| Nadziak | Picks | Melee, Puncture 2 (Mail), Unassuming | Pierce / Blunt | 1 | [V] 0 / 2 + 1d4! / 5 + 1d6! | Basic |
| Mattock | Picks | Melee, Puncture 3 (Mail), Relocate, Tool, Two-handed, Vicious | Pierce / Slash | 1 | [V] 0 / 4 + 1d6! / 9 + 1d6! | Basic |
| Handaxe | Axes | Light, Melee, Thrown | Slash | 1, Thrown 4 / 8 / 12 | [V] 0 / 2 + 1d4! / 2 + 1d8! | Basic (placeholder) |
| Greataxe | Axes | Melee, Two-handed | Slash | 1 | [V] 0 / 4 + 1d6! / 10 + 1d8! | Basic (placeholder) |
| Mace | Hammers | Melee | Blunt | 1 | [V] 0 / 3 + 1d4! / 5 + 1d4! | Basic (placeholder) |
| Maul | Hammers | Melee, Two-handed | Blunt | 1 | [V] 0 / 6 + 1d4! / 9 + 1d6! | Basic (placeholder) |
| Spear | Polearms | Melee, Thrown | Pierce | 1, Thrown 4 / 8 / 12 | [V] 0 / 2 + 1d4! / 4 + 1d4! | Basic (placeholder) |
| Pike | Polearms | Long, Melee, Two-handed | Pierce | 3 | [V] 0 / 4 + 1d6! / 6 + 1d8! | Basic (placeholder) |
| Knuckle Dagger | Unarmed | Barehanded, Melee | Pierce | 1 | [V] 0 / 2 + 1d4! / 3 + 1d4! | Basic (placeholder) |

#### Melee Weapon Techniques

The two swords are the two ways to hold one. The **Arming Sword** leaves a hand free, and its Technique uses that hand on the foe. The **Longsword** takes both hands, hits half again as hard, and its Technique holds the foe's blade.

**Arming Sword:**

@@CARD:Seizing Cut@@

**Longsword:**

@@CARD:Thwart Cut@@

The two knives split cut and thrust. The **Kukri** is a heavy, inward-curved chopping blade whose draw-cut saps the foe's footing and breath. The **Dirk** is a sleek, concealable, throwable blade whose point slips straight past a foe's Guard.

**Kukri:**

@@CARD:Hacking Draw@@

**Dirk:**

@@CARD:Gap Thrust@@

The two shields split dueling and line-holding. The **Buckler** is a light fist-shield whose iron boss punches forward to open a line for your main hand. The **Round Shield** is a broad battlefield shield whose rim swings across to shelter an adjacent ally.

**Buckler:**

@@CARD:Boss Punch@@

**Round Shield:**

@@CARD:Shield Wall@@

The two picks are the two ends of a war hammer's head. The **Nadziak** is a one-handed hammer-pick, carried every day as a walking stick: its Technique rings the hammer face off the foe's head, then drives the beak in. The **Mattock** is a two-handed pick with an adze on its back, a soldier's and a miner's tool: its Technique brings the beak down on a foe already on the ground.

**Nadziak:**

@@CARD:Hammer Then Beak@@

**Mattock:**

@@CARD:Raven's Beak@@

### Ranged

| Name | Group | Properties | Subtype | Range | Damage | Rung |
|---|---|---|---|---|---|---|
| Hunting Bow | Bows | Projectile, Ranged, Strung | Pierce | 8 / 16 / 24 | [V] 0 / 1 + 1d4! / 2 + 1d4! | Basic |
| Recurve Bow | Bows | Projectile, Ranged, Strung | Pierce | 6 / 12 / 18 | [V] 0 / 1 + 1d4! / 1 + 1d6! | Basic |
| Hand Crossbow | Crossbows | Projectile, Ranged, Reload | Pierce | 6 / 12 / 24 | [V] 0 / 1d4! / 1 + 1d4! | Basic (placeholder) |
| Crossbow | Crossbows | Projectile, Ranged, Reload, Two-handed | Pierce | 10 / 20 / 40 | [V] 0 / 2 + 1d4! / 4 + 1d4! | Basic (placeholder) |
| Pistol | Firearms | Firearm, Ranged, Reload | Pierce | 5 / 10 / 20 | [V] 0 / 1d4! / 2 + 1d8! | Basic (placeholder) |
| Musket | Firearms | Firearm, Ranged, Reload, Two-handed | Pierce | 10 / 20 / 40 | [V] 0 / 1d4! / 4 + 1d8! | Basic (placeholder) |

The two bows deal the same on average and are played in opposite ways. The **Hunting Bow** reaches farther, and its Technique is for the archer who holds a position: a wound that keeps bleeding. The **Recurve Bow** is the short bow of the archer who never stands still: its Technique begins with a step.

#### Ranged Weapon Techniques

**Hunting Bow:**

@@CARD:Wounding Shot@@

**Recurve Bow:**

@@CARD:Circling Shot@@

### Hands

You have two hands: your **main hand** and your **off hand**. You choose which is which when you make your character. Each weapon you hold uses one or two hands.

**[Strike, Weapon] Actions with a weapon you hold in your off hand take 2 Banes.** A weapon you hold with both hands doesn't take them, and a [[Light (property)|Light]] weapon takes only 1. Your [[Fists]] use a free hand: with only your off hand free, they take 1 Bane.

> [!example]
> Steven holds an Arming Sword in each hand. A Basic Attack with the one in his main hand has no Bane for his hands; one with the Arming Sword in his off hand takes 2 Banes.

A weapon with the **Two-handed** property must be held with both hands: [Strike, Weapon] Actions with it held in one hand **take 3 Banes, and the off-hand Banes too if that hand is your off hand**. A weapon or your Fists in the other hand don't take them.

Actions with the [[Handle]] trait need a free hand; [[Release]] and [[Regrip]] change what your hands hold.

### Properties

Weapons have properties instead of traits: Melee, Ranged, Light, Long, Projectile, Firearm, Strung, Thrown, Reload, Two-handed, Barehanded, Non-threatening, Concealable, Tool, Unassuming, Shield, Shove, Trip, Relocate, Puncture and Vicious. Every weapon has the property of its kind: a melee weapon has Melee, a ranged weapon has Ranged.

An Action with the Weapon trait and the Melee or Ranged trait needs a weapon with that property (for Ranged, a [[Thrown]] weapon used thrown will do).

#### Barehanded

A **Barehanded** weapon can't be disarmed and doesn't occupy a hand (or a similar appendage), but you must still have a free hand to use it. Fists are Barehanded. A hidden blade, a Knuckle Dagger or a spiked buckle could be too.

> [!tbd]
> How a creature is disarmed, or a weapon broken, is not written yet.

#### Concealable

Stealth Checks to hide a **Concealable** weapon on your person are Favored.

#### Firearm

A **Firearm** (placeholder rule) shoots with powder, such as a pistol or a musket. It is not a Projectile weapon: Projectile Actions can't use it. Firearm Actions need a Firearm.

#### Light (property)

A **Light** weapon (placeholder rule) is a small melee weapon you hold in one hand. In your off hand, a Light weapon takes **1 Bane** instead of 2 (see [[Hands]]). Some Actions need a Light weapon.

#### Long

A weapon with the **Long** property (placeholder rule) is made to keep enemies at a distance: you take **1 Bane (Field)** on [Weapon] Actions with it against adjacent creatures, and it doesn't threaten them (see [[Flanking]]).

#### Projectile

A **Projectile** weapon shoots something, such as a bow or a crossbow, instead of being swung or thrown. Projectile Actions need a Projectile weapon.

#### Strung

You hold a **Strung** weapon in one hand and draw it with the other: **[Strike, Weapon] Actions with it take 3 Banes while your other hand holds something.** Between shots, that drawing hand counts as free for [[Handle]] Actions. A Strung weapon never takes the off-hand Banes (see [[Hands]]): either hand can hold it. Every bow is Strung.

#### Thrown

A weapon with the **Thrown** property (placeholder rule) can be used in hand or thrown, and it has a Range for each, written like "Range 1, Thrown 4 / 8 / 12". Used in hand, a [Weapon] Action with it is a [Melee] Action; thrown, it is a [Ranged] Action, uses the thrown Range and **deals 1 less damage on Tiers 2 and 3**. **A thrown weapon leaves your hand** and lands in the target's space, whatever the Tier (in a square of that space the thrower chooses, for a target larger than 1 square). It lies there until a creature picks it up with the [[Interact|Interact Action]] (grab an object within Reach).

#### Tool

Survival and Craft Checks that use a **Tool** weapon for chopping, clearing brush, dressing game, and similar activities are Favored.

#### Unassuming

Checks to carry an **Unassuming** weapon openly where weapons aren't welcome (a gate, a hall, a court) are Favored: it passes for a walking stick or a tool.

#### Non-threatening

A weapon with the **Non-threatening** property doesn't threaten: you can't flank with it (see [[Flanking]]), unless a feature says otherwise. Fists have it.

#### Reload (property)

A weapon with the Reload property (placeholder rule) doesn't need to be reloaded every time you use it: you can reload quickly between shots. But you can make a more powerful shot that does require a reload.

Before you roll a Weapon Strike with the weapon, you can choose to make a **Reload Shot**: the Strike is **[[Favored and Doomed Rolls|Favored]]**, and its damage adds **1[D]** (see [[Weapon Damage]]). After the shot, you must Reload before you can use that weapon again. See the Reload Action in [[Chapter 6: Basic Actions]].

#### Shield (property)

A weapon with the **Shield** property has a value, such as **Shield 1**. While you wield it, you can use the [[Raise Shield]] Basic Action (`Turn, 1 AP`) to increase your Armor Defense by that value for 1 round (the bonus ends early if you stop wielding the shield). Because Raise Shield is not a [Strike], holding a shield in your off hand takes no Bane to raise it. Shields are held like any other one-handed weapon (drawn with Interact, dropped with Release, occupying one hand).

#### Shove (property)

You can use the [[Shove]] Basic Action while wielding a weapon with the **Shove** property without needing a free hand (using the weapon's melee Range if it is greater than your Reach).

#### Trip (property)

You can use the [[Trip]] Basic Action while wielding a weapon with the **Trip** property without needing a free hand (using the weapon's melee Range if it is greater than your Reach).

#### Relocate (property)

You can use the [[Relocate]] Basic Action while wielding a weapon with the **Relocate** property without needing a free hand (the weapon's melee Range counts as your Reach for the whole Action if it is greater).

#### Puncture

A weapon with the **Puncture** property has a value and an [[Armor Materials|armor material]], such as **Puncture 3 (Mail)**. Damage from a [Strike, Weapon] Action with it [[Ignoring Guard|ignores that much Guard]] of a target that wears that material.

> [!example]
> Mark's Mattock has Puncture 3 (Mail). He deals 9 damage to a soldier with Guard 5 who wears a Hauberk (Mail): the Guard counts as 2 and takes 2, and the soldier takes 7. Against a knight with Guard 5 in a Field Harness (Plate), the Guard takes 5 and the knight takes 4.

#### Vicious

On a [[Critical]], a [Strike, Weapon] Action with a **Vicious** weapon adds **1[D]** to its damage (see [[Weapon Damage]]).

### Weapon Groups

Every weapon belongs to one of eleven **Weapon Groups**: **Swords**, **Knives**, **Shields**, **Picks**, **Axes**, **Hammers**, **Polearms**, **Bows**, **Crossbows**, **Firearms** and **Unarmed** (Fists and the Knuckle Dagger). Weapons of a group are used the same way, so what you learn with one helps with the others: see [[Mastery]].

### Mastery

Anyone can use any weapon; you get better with the ones you use. You have a **Mastery** with each weapon, starting at 0.

**When your side wins an encounter that was normal or harder, you gain 1 Mastery with one thing you used in it:** a weapon you made a [Strike] or [[Raise Shield]] Action with, or a [[Paths|Path]] or a [[Schools|School]] of a spell you cast, as a Reaction too (paying to keep a [Sustained] spell doesn't count). Your side wins when the encounter ends with every enemy Down, fled or surrendered. The difficulty is the one the encounter was built with (see [[Building an encounter]]): the GM says it when the fight ends. You gain 1 Mastery an encounter: if you used several weapons, Paths or Schools, you choose one.

What a Path's or a School's Mastery gives is in [[Affinity]]. The rest of this section is about weapons.

Mastery belongs to you, not to the weapon you hold: it is for a kind of weapon (a Hunting Bow, a Longsword), so a better or different Hunting Bow uses the same Mastery, and you keep it when you lose the weapon.

**A character made at level 2** whose class gives a starting Mastery (5 or 10, such as the Archer's [[Weapon Training]]) starts with Mastery 10 in each weapon they choose for it. Every other weapon starts at 0.

**The group follows.** Your Mastery with a weapon is never lower than **half your highest Mastery with a weapon of its [[Weapon Groups|group]]** (rounded down). When you gain Mastery with a weapon, it rises by 1 from what it is.

> [!example]
> Zack has 20 Mastery with the Hunting Bow. His Mastery with every other bow is at least 10, so the Recurve Bow's Weapon Technique is unlocked for him. If he wins his next fight shooting the Recurve Bow, he can raise it to 11.

**Every weapon's unlocks are at the same Mastery**, except an Exotic weapon's Weapon Technique, unlocked at 20 (below).

| Mastery | You unlock |
|---|---|
| **10** | The weapon's **Weapon Technique**. Until then, you can't use it. |
| **20, 30, 45, 60** | The weapon's later unlocks. |

**Basic, Advanced and Exotic weapons.** Every weapon is on one of three rungs. Anyone can use a **Basic** weapon. [Strike] Actions with an **Advanced** weapon are [[Favored and Doomed Rolls|Doomed]] while your Mastery with it is below 10, and with an **Exotic** weapon while it is below 20: you reach them by using the simpler weapons of the group. An Advanced weapon's Technique is unlocked at 10 like any other, an Exotic weapon's at 20.

> [!tbd]
> Only the two Basic swords, the two Basic knives, the two Basic shields, the two Basic picks and the two Basic bows are written this way so far, each with its Weapon Technique. Not written yet: each weapon's unlocks at 20, 30, 45 and 60, the Advanced and Exotic weapons, a rule to help a table that fights less than about five times a level, and how classes or Talents grant Mastery beyond a class's starting Mastery.

### Fists

Every creature counts as having **Fists**. They are a weapon like any other, with the properties Barehanded, Melee and Non-threatening, in the Unarmed group. While you have a free hand, your Fists count as a weapon you are wielding, alongside any other weapon you hold. Fists are used with [[Basic Attack]] and any other [Weapon] Action, and have no Mastery and no Weapon Technique.

| Name | Group | Properties | Subtype | Range | Damage | Rung |
|---|---|---|---|---|---|---|
| Fists | Unarmed | Barehanded, Melee, Non-threatening | Blunt | 1 | [V] 0 / 2 / 1d4! | - |

## Armor

Your **Armor Defense** is 11 + the Defense points you put in it (see [[Defense Points]]). **Any character can wear any armor.** Each armor is **Light**, **Medium** or **Heavy**: its category sets its drawbacks, and the armor gives you **one passive**, written on its entry. A passive works by itself: you never spend AP on it or choose to use it. You can wear only one armor at a time.

**Wearing no armor.** While you wear no armor, your Armor Defense is lowered by 2. You wear no armor when you wear no Light, Medium or Heavy armor: clothes and robes are no armor.

> [!tbd]
> Wards (a holy symbol, a charm, a ring) and their Ward values are not written yet: a character's Ward value is 0 for now. Armor prices, donning and doffing times, and Special Materials come in later passes.

### Armor Categories and Drawbacks

| Category | Drawbacks |
|---|---|
| **Light** | None. |
| **Medium** | **Draining**, **Noisy**. |
| **Heavy** | **Bulky**, **Draining**, **Noisy**, **Stiff**. Every Heavy armor also gives you [[Resistance, Weakness and Immunity\|Resistance]] Slash 2. |

- **Bulky:** your [[Speed]] is reduced by 1.
- **Draining:** the first time you spend [[Surge]] on a [[Spells|spell]] in each encounter, it costs 1 more Surge (in Heavy armor, the first spell you cast on each of your turns costs 1 more Surge as well). Draining works only in encounters.
- **Noisy:** your Stealth Checks and your [[Hide]] take 1 Bane.
- **Stiff:** your Athletics Checks to climb and to swim take 1 Bane.

### Armor Materials

Every armor has a **material**: what stops the blow. It is written in the table of [[The Armors]].

| Material | What stops the blow |
|---|---|
| **Cloth** | Quilted layers of linen or wool. |
| **Leather** | Hide, oil-tanned or hardened. |
| **Mail** | Riveted rings. |
| **Scale** | Small plates held together by cloth, rivets or lacing. |
| **Plate** | Large shaped plates. |

A material does nothing by itself: other rules name it, such as the [[Puncture]] property.

You **wear** a material while you wear an armor of it. With no armor, you wear no material. Only armor has a material: a shield, a weapon or other gear has none. An NPC has the material of the armor they wear, or of their Natural Armor (see [[An NPC's armor]]).

> [!tbd]
> Not written yet: a shield's material.

### The Armors

| Name | Category | Material | Passive |
|---|---|---|---|
| **Buff Coat** | Light | Leather | Speed +1 while you aren't Engaged |
| **Arming Doublet** | Light | Cloth | When you Stand or Break Free, you Evade 1 |
| **Cuir Bouilli** | Light | Leather | Your Evade Action can enter Difficult Terrain |
| **Gambeson** | Light | Cloth | Saves to end Lingering gain 2 Boons |
| **Brigandine** | Medium | Scale | Resistance Pierce 1 |
| **Lamellar** | Medium | Scale | Resistance Blunt 1 |
| **Almain Rivet** | Medium | Plate | Flanking gives no Boon against you |
| **Coat of Plates** | Medium | Scale | A Feint or a Tumble against you takes 2 Banes |
| **Reiver's Jack** | Medium | Scale | Quiet, and harder to find |
| **Hauberk** | Medium | Mail | Harder to hold |
| **Corslet** | Medium | Plate | A Shove or a Trip against you takes 1 Bane |
| **Field Harness** | Heavy | Plate | Steadiness +1 |
| **Gothic Harness** | Heavy | Plate | Melee Strikes are Doomed while you're Prone |
| **Milanese Harness** | Heavy | Plate | Becoming Bloodied doesn't knock you Prone |
| **Foot Combat Harness** | Heavy | Plate | Larger and steadier against holds and moves |
| **Lancer's Harness** | Heavy | Plate | No Bulky when you Charge |
| **Maximilian Harness** | Heavy | Plate | Fists in gauntlets |

#### Light Armor

**Buff Coat.** *Thick oil-tanned hide, worn by scouts and riders who need to be gone before the fight finds them.*
- **Passive:** while you aren't [[Engaged]], your [[Speed]] is 1 higher.

**Arming Doublet.** *A padded doublet cut for movement, made to be fought in, not just worn under steel.*
- **Passive:** when you end your own [[Prone]] with [[Stand]], or your own [[Immobilized]] with [[Break Free]], you [[Evade]] 1.

**Cuir Bouilli.** *Hardened leather greaves and a molded breast, stiff enough to turn a thorn and a stone.*
- **Passive:** your [[Evade]] Action can enter [[Difficult Terrain]] (not a creature's space), and on each Evade, the first square of it costs no extra movement. Other Evades (one a card gives you) can't.

**Gambeson.** *Many layers of quilted linen that bind tight over a wound and cushion what a blow leaves behind.*
- **Passive:** a Save to end a [[Lingering]] on you gains 2 Boons.

#### Medium Armor

**Brigandine.** *Small steel plates riveted inside heavy cloth, each one ready to catch a point.*
- **Passive:** [[Resistance, Weakness and Immunity|Resistance]] Pierce 1.

**Lamellar.** *Hundreds of small plates laced into a rigid shell that spreads a blow across the body.*
- **Passive:** [[Resistance, Weakness and Immunity|Resistance]] Blunt 1.

**Almain Rivet.** *Breastplate, backplate and tassets on sliding rivets: the half-armor of pikemen who fought shoulder to shoulder.*
- **Passive:** creatures [[Flanking|flanking]] you gain no Field Boon from it. You are still flanked for every other rule.

**Coat of Plates.** *Large plates under a cloth cover: a torso that doesn't twist after a feint.*
- **Passive:** a [[Feint]] or a [[Tumble]] against you takes 2 Banes.

**Reiver's Jack.** *Small plates sewn between layers of felt and canvas: a raider's coat that doesn't ring.*
- **Passive:** Noisy doesn't apply to you, and a [[Seek]] or a [[Point Out]] against you takes 1 Bane.

**Hauberk.** *A long mail shirt with its coif laced across the throat, made to keep a hand from closing on your neck.*
- **Passive:** your [[Break Free]] gains 1 Boon, and a [[Grab]] against you takes 1 Bane.

**Corslet.** *Breast, back and tassets to the knee: a foot soldier's steel, worn to plant a heel and take the charge.*
- **Passive:** a [[Shove]] or a [[Trip]] against you takes 1 Bane.

#### Heavy Armor

**Field Harness.** *Full plate for the field, built for a man who means to be standing where he started.*
- **Passive:** [[Steadiness]] +1.

**Gothic Harness.** *Fluted steel shaped for the armored fight, where the last of it happens on the ground.*
- **Passive:** while you're [[Prone]], [Melee, Strike] Actions against you are Doomed, and so are your own [Melee, Strike] Actions.

**Milanese Harness.** *Smooth, rounded Italian plate: a wall of polished steel at the front of the line.*
- **Passive:** you don't fall Prone when you become [[Bloodied]] (see [[Breaking Point]]).

**Foot Combat Harness.** *Tournament plate for the pollaxe at the barrier, closed and braced against being thrown down.*
- **Passive:** a [[Grab]], a [[Trip]], a [[Shove]], a [[Haul]] or a [[Relocate]] against you takes 1 Bane, and for its Requirements you count as 1 Size Rank higher. When you are willing, you can choose not to count either.

**Lancer's Harness.** *Plate with a lance rest and the weight forward, made for the moment of impact.*
- **Passive:** Bulky doesn't apply to your [[Charge]].

**Maximilian Harness.** *Fluted plate down to heavy gauntlets that can close on a blade or a face.*
- **Passive:** your [[Fists]] need no free hand: you can use them with both hands full, and they take no Bane for your hands. Your Fists lose the [[Non-threatening]] property. Your Fists don't free a hand for anything else (a [Handle] Action still needs one).

## Other Gear

### Worn and Held Gear

A piece of gear that gives you something (a bonus, an effect) says if it is **worn** or **held**. It gives it only **while you wear it, or while you hold it**. Gear you only carry, in a pack or at your belt, gives you nothing. A held item takes one of your [[Hands|hands]].
