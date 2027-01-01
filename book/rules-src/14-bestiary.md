<!-- doc: bestiary -->
# Bestiary: Building NPCs

An NPC is built from their **rank**'s defaults: how much the NPC counts for in a fight. **An NPC's items are flavor and loot:** the NPC's Health, Defenses and damage never come from their weapons or armor. **An NPC's Actions are their own:** written for the NPC, never copies of a PC's cards.

## Building an encounter

Each enemy has a **Combat Value (CV)** by their rank: Minion 30, Grunt 50, Standard 100, Elite 200 (see [[The ranks]]). A fight's difficulty is its **Encounter Score**, worked out from the enemies' CV and the number of PCs.

### The Encounter Score

Write each enemy's own CV in hundreds (by default a Standard 1, an Elite 2, a Grunt ½, a Minion 0.3; a Grave Wisp, CV 55, is 0.55). Then:

- **T:** add them up.
- **Q:** square each one, and add the squares up.
- **N:** the number of PCs.

> **Encounter Score = (T² + Q) ÷ (2 × N²) × 100**, rounded to the nearest whole number

| Score | The fight |
|---|---|
| Up to 25 | **Easy:** the party wins and keeps most of its Health. |
| Up to 45 | **Normal:** the party wins and spends about a Rally Point each. **About 38 is the normal fight.** |
| Up to 55 | **Hard:** about half the party's Health; a PC may go Down. |
| Above 55 | **Deadly:** more than half the party's Health; PCs go Down and the party can lose. About 75 is the most a fight should be built for. |

The score is about the share of the party's Health the fight takes, on average dice.

> [!example]
> Three Orc Warriors and two Grave Wisps against four PCs: T = 1 + 1 + 1 + 0.55 + 0.55 = 4.1; Q = 1 + 1 + 1 + 0.3 + 0.3 = 3.6; the score is (16.8 + 3.6) ÷ 32 × 100 = 64, a Deadly fight. Without the two wisps: T = 3, Q = 3, (9 + 3) ÷ 32 × 100 = 37½, rounded to 38: the normal fight.

**Common line-ups against four PCs:**

| Enemies | Score | |
|---|---:|---|
| 2 Standards | 19 | Easy |
| 2 Standards and a Grunt | 27 | Normal |
| A Standard, 2 Grunts and 3 Minions | 32 | Normal |
| 2 Standards and 2 Grunts | 36 | Normal |
| **3 Standards** | **38** | **Normal** |
| An Elite and 2 Grunts | 42 | Normal |
| An Elite and a Standard | 44 | Normal |
| 3 Standards and a Grunt | 48 | Hard |
| 3 Standards and 2 Grunts | 61 | Deadly |
| An Elite, 2 Grunts and 3 Minions | 62 | Deadly |
| 4 Standards | 63 | Deadly |
| 2 Elites | 75 | Deadly, the most |

- **Why it isn't the CV added up:** every enemy more hits the party *and* keeps the others alive longer, so a fight's cost grows with the square of its enemies. One more Standard turns a normal fight into a Deadly one; a Grunt more makes it Hard.
- **One big enemy counts more than their CV split in two** (Q): their Health can't be worn down a piece at a time. An Elite and a Standard score 44, three Standards 38, for the same CV.
- **The party's size is in N:** four Standards are Deadly against four PCs (63) and Normal against five (40).
- **The party's weapons aren't in it:** the same score is harder for a party with light or ranged weapons, which deal less damage a hit and need more turns to end the fight.
- **Minions:** each one counts their whole CV, however many there are: eight Minions alone against four PCs score 20 (an easy fight), twelve score 44 (a normal one). A [[Strike]] against several targets sweeps Minions, so a party built for it finds them easier still.
- **What the score doesn't see:** the dice (the same fight can take a third of the party's Health one night and all of it the next), Reactions, terrain, focus fire, and enemy Actions that hit several PCs at once. Treat it as the average fight, and the bands as wide.

> [!tbd]
> Not written yet: the caps on an encounter (Minions a PC, a Boss); what an NPC of an earlier Stage counts for.

> [!tbd]
> How many fights a day between Rests holds is not settled yet. A starting point: two easy, two normal and one hard fight.

### The normal fight

**A normal fight scores about 38: three Standards against four PCs, a fight the party wins.** It is not an even match.

- **It lasts 3 to 4 rounds.**
- **It is built for a fresh party at Momentum 0:** full Health, Rally Points in hand. **Momentum doesn't change the score a fight is built for:** it is the party's reward.
- **The enemies spread their attacks** as far as their Actions make them. Every enemy striking the same PC is the GM's choice, and it makes the fight harder than its CV says.

## The ranks

An NPC has one of four ranks. Each has a **default**: the numbers to build the NPC with when nothing else is chosen.

| Rank | CV | Staying power | AP | Basic attack (Tier 2 / Tier 3) | Their damage to Health a turn, at the table |
|---|---|---|---|---|---|
| **Minion** | 30 | 3 ticks | 3 | [V] 1d10 / 1 + 1d12 | about 7 |
| **Grunt** | 50 | Health 24 (8 / 8 / 8) | 3 | [V] 1d10 / 1 + 1d12 | about 8½ |
| **Standard** | 100 | Health 50 (17 / 17 / 16) | 4 | [V] 1 + 1d10! / 7 + 1d12! | about 17 |
| **Elite** | 200 | Health 99 (34 / 33 / 32) | 4 | [V] 1 + 1d10! / 7 + 1d12! | about 17, and their Encounter Action |

- **Every rank:** Armor Defense 13, Ward Defense 13, Arms Modifier +2, Power Modifier +2. **A rank never moves its Defenses or its Modifiers.**
- **The damage a turn at the table is a playtest value:** an estimate for the table to check, after the PCs' Guard, Cover and movement.

### Minions

- **Minions are announced:** the players know which enemies are Minions and how many ticks each has left.

### Ticks

A Minion has **ticks** instead of Health: 3 by default (their entry can give them another number, adjusting their CV accordingly). Damage removes ticks; when the Minion has none left, they go Down.

1. **An Action that damages a Minion removes ticks equal to its Tier against that Minion** (Tier 1 removes 1, Tier 2 removes 2, Tier 3 removes 3), **once an Action, whatever the Action does** (a [[Linked Actions|Linked Action]] with its own roll removes its own). A Tier that deals the Minion no damage removes none: a Tier 1 that deals nothing, or damage that their [[Resistance, Weakness and Immunity|Resistance, Immunity]], [[Guard]], or damage reductions take to 0. When something halves or splits that damage, the Minion loses half of those ticks (rounded up; in a split, the creature named second loses the rest).
2. **A [Save] Action** removes ticks by the Minion's own Save, turned over: its Tier 1 removes 3, its Tier 2 removes 2, its Tier 3 removes 1, each only if that Tier deals the Minion damage.
3. **An Area:** each Minion in it is their own target, with their own Tier (see [[Several Targets]]).
4. **Damage with no Tier removes 1 tick each time it lands:** a [[Lingering]] at the end of the Minion's turn, a hazard, a zone, a [[Collision]] from an Action that dealt the Minion no damage (a Shove). **An Action removes ticks only once:** if its Tier removed ticks, its own Forced Movement's Collision removes no more.
5. **A rider with no damage removes none.** The rider still applies: a Minion can be Prone, Hindered or Provoked.
6. **A heal** of any size restores 1 tick, up to the Minion's ticks.
7. **With 1 tick left, a Minion counts as Bloodied or Strained, by the damage that left them there:** Vigor damage makes them Bloodied, Resolve damage Strained, damage to both pools both. The Minion stops counting so when a heal gives them a tick back.

When a Minion goes Down, each tick they lost counts as the damage that removed it, Lethal or Nonlethal, and [[NPCs Going Down]] decides whether they die or fall Unconscious.

> [!example]
> A goblin has 3 ticks. Drak's Basic Attack gets a Tier 2 against them: the goblin loses 2 ticks and counts as Bloodied, with 1 left. A second goblin is caught by a [Save] Action: their Save is a Tier 1, so they lose 3 ticks and go Down. The first goblin is then Shoved into a wall: the Shove dealt them no damage, so the Collision removes their last tick and they go Down.

### Squads

**Minions act in squads of up to 2.** A squad takes one place in its side's turn order: the GM rolls one Initiative for it (see [[Initiative]]) and decides who goes together when Initiative is rolled, and the order inside the squad. Each Minion still has their own turn (their own AP, their own start and end of turn) and takes it whole before the next one starts. A squad swaps places as one creature, before any of them has acted, and one of them pays the 1 AP (see [[Swapping Initiative]]). A Minion's EoT effects end at the end of the Minion's own turn; durations in rounds count down at the end of the slot, after the last of them.

### Grunts

**A Grunt is half a Standard:** weaker than a PC. For reference, a 2 AP Round Action of their own deals about 11½ / 18 to one creature, or 5½ / 9½ to each of two.

Grunts are for mixing in with other enemies: a fight of Grunts alone runs longer than its CV says.

### Minor enemies

**Minor enemies** are the Minion and Grunt ranks. Both have **3 AP** a turn. A Forced Movement into a [[Deadly Hazards|Deadly Hazard]] kills a Minor enemy.

### Standards

**A Standard is the unit: CV 100, one PC's worth.** A normal fight has three for every four PCs (see [[The Encounter Score]]).

- **Their Basic attack:** [V] 1 + 1d10! on a Tier 2, [V] 7 + 1d12! on a Tier 3.
- **For reference:** a 2 AP Round Action of their own deals about 15 / 23½ to one creature, or 11 / 17 to each of up to two.
- **The turn their damage a turn counts:** 1 AP to move, a 2 AP Round Action and a Basic attack; a turn that doesn't need to move adds a second Basic attack, Doomed as a repeat.
- **About 17 damage to Health a turn at the table** (a playtest value): about a third of a PC's Health, about one Rally Point.

### Elites

**An Elite is two units: CV 200, the place of two Standards in a normal fight.** Their default is a Standard with **Health 99** (Vigor 34, Resolve 33, Grit 32) and **an Encounter Action of their own**: the same Defenses, Modifiers, AP and attacks.

**An Elite's Encounter Action is worth about a turn:** about one extra Standard's turn in a fight (about 17 more damage to Health at the table, or the like in effect). The size is the rank's; the form is the creature's, written on their card. For reference, one that hits several creatures deals about twice a Standard's 2 AP Round Action.

### The Boss

> [!tbd]
> The Boss (a rank for a fight against a single creature, or one with one or two others) is not written yet.

## An NPC's numbers

**A creature changes their rank's default inside the totals.** They can move Health between their Vigor and their Resolve, the total held (any split: a PC's floor of a third doesn't apply), and a point between their Armor Defense and their Ward Defense, the total held. Their Attributes are chosen for the creature. Beyond that, their [[Ratings|ratings]] move the creature off the default, and the creature's CV with them.

- **Their Health Pool** is split between Vigor and Resolve; then a third of each, rounded down, moves into **Grit**, as a PC's does (see [[Health Pool]]). A stat block shows the three after that step. A creature whose Vigor is 0 in its stat block can't become Bloodied, and one whose Resolve is 0 can't become Strained: that damage lowers its Grit. A Minion has ticks instead, and no Grit.
- **Their Attributes** (Body, Mind, Appeal, Instinct) are for their Checks, their Saves and their Attribute DCs (11 + the Attribute); they don't change the creature's Health, their Defenses or their Modifiers. They are chosen freely, each from −1 to +3, and don't change the creature's CV. **As a guide, a level 1 creature's four Attributes add up to +3 or +4**, like a PC's: higher everywhere, the creature shrugs off every Shove and Save for free; lower, they have no weak spot worth finding.
- **Their Modifiers** are for their rolls and their DCs only: their damage is written whole on their cards, with nothing added.
- **Their level says which PCs the creature is built for.** A higher level gives a creature options (more Actions, riders, Features), never a number on a roll, a Defense or a DC. The creatures in this chapter are level 1 ([[Stages|Stage]] 0).

### Ratings

A creature can move off their rank's default with **ratings**: each property below is **Low, Moderate or High**. Moderate is the rank's default; leave Moderate whatever the creature's idea doesn't touch.

| Property | Low | Moderate | High | The creature's CV, a step |
|---|---|---|---|---|
| Health | ×0.8 | the rank's | ×1.25 | ±12% |
| Damage | ×0.8 | the rank's | ×1.25 | ±12% |
| Armor Defense | 12 | 13 | 14 | ±2% |
| Ward Defense | 12 | 13 | 14 | ±2% |
| Arms Modifier | +1 | +2 | +3 | ±3% |
| Power Modifier | +1 | +2 | +3 | ±3% |
| Speed | 4 | 5 | 6 | ±5% |

- **Their CV follows their ratings:** add up the percentages of their steps (+ for a step up, − for a step down) and change the rank's CV by the total, rounded to 5. A creature with Health High and damage Low keeps their rank's CV: what they gain in staying power they lose in harm. Moving a point from one Defense to the other is +2% and −2%: nothing.
- **Speed past High or under Low:** each point of Speed past 6 is another step up (Speed 7: +10%), each point under 4 another step down. **A creature's Speed is 3 to 8** (−10% to +15%); faster than that is a different way of moving, a Feature. Flying, climbing, burrowing and teleporting are not Speed: they are Features, priced as what a creature adds (below).
- **Health ×** is rounded to the nearest whole number (19.2 is 19, 62½ is 63).
- **Damage ×** multiplies the average of every damage line on the creature's cards, their riders' damage included. Keep the line's dice and move its flat number by the difference, rounded (an exploding 1d10! averages about 6, a 1d12! about 7, a 1d10 5½, a 1d12 6½). Other dice are fine too, as long as the line's average lands on the number: a die a size smaller or larger, two dice for one, or dice alone with no flat number, which suits a [Power] Action (2d6 for 1 + 1d12).
- **A Minion** has ticks, not Health: they take the other ratings only.

| A Standard's Basic attack | Low (×0.8) | Moderate | High (×1.25) |
|---|---|---|---|
| Tier 2 | 1d10! | 1 + 1d10! | 3 + 1d10! |
| Tier 3 | 4 + 1d12! | 7 + 1d12! | 11 + 1d12! |

### Roles

A **role** names a creature's job in a fight: what its Actions do. It is a label for the GM and the players, not a set of numbers: a creature's numbers come from their rank and their [[Ratings|ratings]], and their CV from those. A creature has one role, or none.

| Role | Its job | Often (a hint, not a rule) |
|---|---|---|
| **Striker** | Hits hardest and drops fast | Damage High, Health Low |
| **Soldier** | Holds their ground and punishes an enemy that moves | Health High, Defenses High, damage Low |
| **Skirmisher** | Moves in, strikes, gets out | Defenses High, Health Low, Speed High |
| **Artillery** | Attacks from range; has an Area | Damage High, Health Low, Defenses Low |
| **Controller** | Sets conditions that land | Modifiers High, damage Low |
| **Leader** | Helps their allies | All Moderate; their Actions carry their worth |

- **Write the job into the creature's Actions:** a Soldier's Reaction punishes a moving enemy; an Artillery's Round Action is ranged or an Area.
- **Mix roles in a fight:** enemies of one role make a flat fight.

> [!tbd]
> Not written yet: the numbers of Stages 1, 2 and 3 (their Attributes' range and usual total included); how a creature of a higher level is priced.

### Speed, Size and Steadiness

An NPC has **Speed 5**, is **Medium** (3) and has **Steadiness 0** unless their entry says otherwise. Their Speed is a [[Ratings|rating]] and moves their CV: a fast creature chooses their fights. [[Size]] and [[Steadiness]] are free: a big or heavy creature can have a larger Size and Steadiness 1 or more.

### An NPC's armor

**Their armor is an item** from the [[Gear]] document, worn as a PC wears one and written on their entry: "They wear a Hauberk". **The armor gives them its [[Armor Materials|material]] and nothing else:** not the armor's passive, not its category's drawbacks, and none of its numbers (the NPC's Defenses, Speed and Resistances are their stat block's). An NPC with no armor wears no material.

**Natural Armor.** A creature that wears no armor can have a hide, a shell or a body that counts as a material, with this Feature:

- **Natural Armor (material)** (Feature). *Its hide turns a blade as well as a smith's work.* The creature counts as wearing that material: "Natural Armor (Scale)".

This Feature is free: it isn't the one Feature a rank's numbers leave room for.

### Assess and Common knowledge

Every stat block has two more lines, for the players' side of the table:

- **Common knowledge:** what everyone knows of the creature without rolling ("Orcs fight harder once they bleed."). The GM can strike or move a fact for their table.
- **Assess:** the skill (or skills) an [[Assess]] of the creature uses, **each with its own DC**: 13, or **16 where the creature is rare** or strange to that skill, never by their level or rank ("Assess: Survival DC 13, Spellcraft DC 16": common to a hunter, strange to a scholar). With no skill, Assess is a plain Mind or Instinct Check against DC 13, or 16 for a creature marked rare.

Without a roll, the players see what the eye sees, the creature's health state, whether they are a Minion, their Common knowledge, and what the creature has done in front of them (an Action they have used, a Resistance shown when damage hits them). The rest is Assess's: the creature's Hurts, Guard, Weak spot, Danger and [[Last Gasp]], and what you answer when a player picks Other.

### NPCs and Health

What differs for an NPC's Health: see [[Rally Points]] and [[NPCs Going Down]].

## An NPC's Actions

**An NPC has no set list of Actions:** as many Actions, Reactions and Features as the GM wants, of any AP cost and any [[Frequency]], written in the same card Structure as a PC's (riders, Setup and Effect lines, Bloodied and Strained lines). **Every Basic Action is an NPC's too** (see [[Chapter 6: Basic Actions|Basic Actions]]: Shove and Trip included), except Steel Yourself and the Basic Attack card, whose place their own Basic attacks take (unless the NPC loses their weapon and uses their Fists). **A Feature that says "When…" happens by itself** each time that happens, at no cost and with no choice, and nothing stops it. It is for a death or a body with no will behind it (a fuel cell that bursts, a corpse full of spores); a creature's own last act is a [[Last Gasp]] Reaction, which Staggered can stop.

- **An NPC's Tier 1 deals nothing unless their card says so:** a creature can be designed to do something on it.
- Give every damage line a die: a flat number alone is rare.
- **Every NPC has an answer to the back line:** a ranged attack, a way through, or a reason for the back line to come closer.

### What an Action attacks, rolls and damages

Every NPC Action that attacks makes **three separate choices**:

1. **The Defense it attacks:** Armor Defense, Ward Defense or an [[Attribute DCs|Attribute DC]].
2. **The Modifier it rolls:** the Arms Modifier (an [Arms] Action: a blow, a bite, a throw, with a weapon or without) or the Power Modifier (a [Power] Action).
3. **The pool it damages:** [V] (Vigor) or [R] (Resolve).

**An [Arms] Action against Armor Defense that deals [V]**, and **a [Power] Action against Ward Defense that deals [R]**, are the usual sets, not a limit.

- **Distance.** An NPC's melee Action has Distance Reach (X), X their Reach: written "Reach (1)". A ranged one has its squares (see [[Weapon Range]]). A melee Action has the Melee trait, a ranged one the Ranged trait.
- **Their weapon is an item** from the [[Gear]] document, held as a PC holds one: it takes their hands and has its properties. The first weapon their entry writes is in their main hand, and a weapon in the other hand takes the off hand's Banes. **An Action linked to a weapon needs that weapon, in hand:** the weapon gives it its nature, not its numbers (its damage and Distance are the card's, and it has no Mastery or Weapon Technique). An Action linked to no weapon, such as a bite or a [Power] Action, needs nothing.
- **Their Paths and Schools.** An NPC has an [[Affinity]] in each Path and School that their spells write, the highest one written. Their entry can name others, or higher ones: a priest who studied Death knows a Death spell when they see one (see [[Casting]]). An NPC with no Affinity knows only that a spell is being cast.
- **Threatening.** An NPC threatens every enemy they have Line of Effect to within the Distance of their melee Basic attack (see [[Flanking]]); one with no melee Basic attack threatens no one.

### An NPC's Basic attacks

**Every NPC has two Basic attacks by default:** normally a melee one and a ranged one, or one against each Defense. Each is 1 AP and At-will, and **they share one At-will count**, as a PC's At-will [Strike] Actions do (see [[Strike]]): the second one of a turn is Doomed, whichever it is.

- **The dice show the blow.** The rank's average is the number; the dice are the GM's choice, in every Action: a big die for one swing that can go wide (1d10), a flat number and a small die for a sure hit (3 + 1d4), many dice for many hits (3d4).
- **When a rule calls for a Basic Attack** (the Basic Attack at the end of a [[Charge]], for example), an NPC uses one of their own Basic attacks: one that can reach the target, the NPC's choice when both can (for a Charge, one of their Melee Basic attacks).

### Losing their weapon

> [!tbd]
> Disarming and breaking weapons are not written yet.

One that loses their weapon (disarmed, the weapon broken) can't use the Actions linked to it and makes Basic Attacks with their [[Fists]] instead. A Basic Attack with their Fists deals the Fists' own damage, [V] 0 / 2 / 1d4!, and their Arms Modifier on Tiers 2 and 3; the NPC can make one while armed too, with a free hand. If they take up another weapon of the same kind, nothing changes; another kind of weapon, and the GM adjusts the linked Actions in the middle of the fight (usually the damage type, or the damage dice a step lower for a weaker weapon).

### Their other Actions

**An NPC's other Actions** are every one that is not a Basic attack. One can have any AP cost and any Frequency: **what limits it is its power**, balanced against the creature's other Actions.

**An NPC's [Area] Action that deals damage is rare:** an Encounter Action, or one that costs 3 AP. A Round Action of 2 AP hits one creature, or up to two.

**An [Area] Action is priced as hitting two creatures** (the NPC's rank's reference for "each of up to two"). One that will usually catch three or more, such as a wide area placed on a crowd, deals about two-thirds of that to each.

### NPC Reactions

**No NPC has a Reaction by default:** a Reaction is designed for each creature, **written like any Action, with its Frequency** (At-will, Turn, Round or Encounter; see [[Reactions]]). An NPC pays for one as a PC does, with the AP they regained at the end of their last turn (see [[Action Points]]): what they spend reacting, they don't have on their next turn.

### Pricing what a creature adds

**A rank's numbers leave room for one Reaction and one Feature:** a creature can be given one of each, at their rank's size, and keep their CV. A Feature that happens by itself on a trigger takes both places, the Reaction's and the Feature's: nothing stops it. What the creature adds beyond that is priced by what it adds to a fight:

- **Something that deals damage** (a second Reaction, a rider's damage, a Round Action bigger than their rank's reference): X more damage in a fight multiplies the creature's CV by √(1 + X ÷ their damage in a fight). A creature's damage in a fight is about: a Minion 7, a Grunt 21, a Standard 26, an Elite 58.
- **Something that keeps the creature standing** (a Resistance, a Feature that heals them): Y more Health it is worth multiplies the creature's CV by √(1 + Y ÷ their Health). One that costs them Health (a Weakness) divides it the same way.
- Round the CV to 5.
- **Resistances, Weaknesses and Immunities don't change the CV:** what they are worth depends on the party (a Weakness to Holy matters against Paladins, not against a party with none). A creature immune to the party's main damage type makes the fight harder than its score: the GM counts it by eye.
- **For a closer count (optional):** a Resistance or Weakness N is worth about N × (the creature's Health ÷ 7) × the share of the party's hits of that type, in Health; an Immunity counts as a Resistance of 7. A Grave Wisp (Health 24, Weakness Holy 3) against a party whose hits are a third Holy loses about 3½ Health: CV 55 × √(20½ ÷ 24), about 50.

> [!example]
> A Minion (about 7 damage in a fight) is given a Round Action the size of a Grunt's: their one act deals about 12 instead of 7. X = 5: their CV is 30 × √(1 + 5 ÷ 7) = 39, rounded to 40.

**A condition rider** is priced as damage: its worth below, times the chance it lands. Two conversions set the table: an AP a PC loses is worth about 3 damage, and a Boon on an enemy's attack about 1.

| Condition | Worth (damage) |
|---|---:|
| Vulnerable 1 (EoT) | 3 |
| Hindered (EoT) | 1½ |
| Hindered X (each point) (EoT) | ½ |
| Grabbed | 6 |
| Prone | 4 |
| Immobilized | 2½ |
| Staggered (Reactions) (EoT) | 1 |
| Half-Blinded (EoT) | 1 |
| Deafened (EoT) | ½ |
| Provoked 1 (1 round) | 1 |
| Lingering 1d10 | 9 |
| Dazed or Slowed (each point) | 3 |

**These numbers are a margin, not a target.** A creature is never built to them exactly: they tell the GM whether something the creature adds is small (a rider that rarely lands) or worth a price (a second Reaction, a Lingering on every hit). Most riders on a Tier 3 move a creature's CV by less than the rounding.

### Tags in a card

A creature's **Tags** are on their stat block's "Tag:" line (see [[Tags]]). **A creature, an ally or an enemy named by a Tag is one with that Tag:** "a Goblin ally" is an ally with the Goblin Tag; "an Undead enemy" is an enemy with the Undead Tag.

## Building a creature, step by step

The steps below take a creature from an idea to their stat block. Each step is followed by a GM doing it, building a wolf.

**1. Choose their rank.** The rank gives the creature's default numbers and their CV (see [[The ranks]]): Minion, Grunt, Standard or Elite. Every rank starts with Armor Defense 13, Ward Defense 13, Arms Modifier +2, Power Modifier +2 and Speed 5.

> [!example]
> I want a wolf for a forest road. A wolf is fast and slippery and goes down easily: not the main creature of a fight, but not fodder that dies to one stray arrow either. So the wolf is a **Grunt**, and I note down their defaults: **CV 50, Health 24, 3 AP**, Armor Defense 13, Ward Defense 13, Modifiers +2, Speed 5, a Basic attack of 1d10 on a Tier 2 and 1 + 1d12 on a Tier 3, and a 2 AP Round Action of about 11½ / 18 to one creature.

**2. Give them a role, if they have one.** A [[Roles|role]] is their job in a fight, not numbers: it tells you what their Actions should do and suggests their ratings.

> [!example]
> A wolf darts in, bites and is gone before the sword comes down: a **Skirmisher** (moves in, strikes, gets out; often Defenses High, Health Low, Speed High). I keep that in mind for their Actions.

**3. Rate what makes them different.** Each of their Health, damage, Defenses, Modifiers and Speed is Low, Moderate or High (see [[Ratings]]). Leave Moderate whatever the idea doesn't touch: most creatures move two or three ratings, not all of them.

> [!example]
> Fast: **Speed 7**, two points past Moderate (two steps up). Slippery: **Defenses High**, 14 and 14. Goes down easily: **Health Low**, 24 × 0.8 = **19**. Their bite is a Grunt's bite and their aim an animal's: **damage and Modifiers Moderate**.

**4. Make the free moves.** Split their Health between Vigor and Resolve, move a point between their Defenses if it fits, and choose their Attributes (each −1 to +3, usually +3 or +4 in all), Size, Reach and Steadiness. None of these changes their CV.

> [!example]
> A wolf is all body and little will: **Vigor 8, Resolve 5, Grit 6** (12 and 7 before Grit). Their Defenses stay 14 and 14. Instinct +2, Body +1, Appeal 0, Mind −1 (+2 in all, a little under the guide); Medium, Reach 1, Steadiness 0.

**5. Write their Actions.** Two Basic attacks at their rank's numbers, with their damage rating applied (see [[An NPC's Basic attacks|Basic attacks]]); a 2 AP Round Action at their rank's reference; and, if you want them, **one Reaction and one Feature, which are free**. Write their role's job into them, and give the creature an answer to the back line. Then write their [[Assess and Common knowledge]] lines.

> [!example]
> Their bite is their melee Basic attack, the Grunt's averages, 5½ and 7½. Teeth that close and hold are a sure hit, so I write 2 + 1d6 and 4 + 1d6 in place of 1d10 and 1 + 1d12. On a Tier 3 it drags the target down (Prone is worth about 4, but a Tier 3 is rare: under a point, so it costs nothing). For their second Basic attack I want something against Ward Defense: a howl, a [Power] Action, so I write it as dice alone, 2d6 on a Tier 3 (an average of 7, the Grunt's 1 + 1d12 is 7½). A howl should frighten, so its Tier 3 leaves the target Daunted of the wolf until the end of the target's next turn: chasing a wolf that bites and backs off gets harder. Daunted costs the target about a Bane on each roll; only on a Tier 3, that is under a point too. The wolf's Round Action is the Skirmisher's job, a pounce that crosses the field: about the Grunt's 11½ / 18, in many dice for claws and teeth (1 + 3d6 and 7 + 3d6). Their Feature, free, gets them out again. They get no Reaction: I leave the free slot empty.

**6. Price what they add beyond that.** A second Reaction, a second Feature, a Round Action bigger than the reference, or a rider that lands often: see [[Pricing what a creature adds]]. Most creatures have nothing to price here.

> [!example]
> The wolf has one Feature and no Reaction, their Round Action is the reference and their riders rarely land: nothing to add.

**7. Work out their CV.** Add up their ratings' percentages and change the rank's CV by the total; then apply what step 6 added; round to 5.

> [!example]
> Health Low −12%, Armor Defense High +2%, Ward Defense High +2%, Speed 7 +10%: a total of +2%. 50 + 2% = 51: **CV 50**. What the wolf gains in Speed and Defenses they give back in Health: they cost a Grunt's place.

**The wolf:**

**Wolf** (Grunt, Skirmisher, CV 50, level 1). Health 19 (Vigor 8, Resolve 5, Grit 6). Armor Defense 14, Ward Defense 14. Arms Modifier +2, Power Modifier +2. Instinct +2, Body +1, Appeal 0, Mind −1. Speed 7, Reach 1, Medium, Steadiness 0. 3 AP. Tag: Beast. Assess: Survival DC 13. Common knowledge: wolves hunt in packs and go for the legs.

- **Hit and Run** (Feature). *It is never quite where you swung.* After the wolf uses Bite, they can Evade 1.
- **Bite** (Basic attack; At-will, 1 AP; [Arms, Melee, Strike]; Reach (1); one creature; Arms vs. Armor Defense). *It goes for the leg, and the leg goes out from under you.* Tier 1: No effect. Tier 2: [V] 2 + 1d6 Pi. Tier 3: [V] 4 + 1d6 Pi; Prone. Critical: [V] 1d10! Pi.
- **Howl** (Basic attack; At-will, 1 AP; [Power, Ranged, Strike, Auditory, Fear]; 6 sq.; one creature; Power vs. Ward Defense). *The sound comes from everywhere at once.* Tier 1: No effect. Tier 2: [R] 1d10 Ps. Tier 3: [R] 2d6 Ps; Daunted of the wolf (EoT). Critical: [R] 1d10! Ps.
- **Pounce** (Round, 2 AP; [Arms, Move, Melee, Strike]; Reach (1); one creature; Arms vs. Armor Defense). *You see it gather itself, and then it is on you.* Setup: the wolf Advances up to their Speed and ends adjacent to the target. Tier 1: No effect. Tier 2: [V] 1 + 3d6 Pi. Tier 3: [V] 7 + 3d6 Pi.

## The playtest creatures (Stage 0, level 1)

Four creatures, one for each rank. **Their numbers are playtest values.** The Flavor line of each card is in italics.

### Goblin Sneak

**Goblin Sneak** (Minion, CV 30, level 1). **3 ticks.** Armor Defense 13, Ward Defense 12. Arms Modifier +2, Power Modifier +2. Instinct +2, Body 0, Mind 0, Appeal −1. Speed 6, Reach 1, Medium. 3 AP. They act in squads of 2. Tag: Goblin. A short blade in their hand (a Dirk). They wear a Buff Coat. Assess: Survival DC 13. Common knowledge: goblins come in packs, and one that goes down only makes the rest angrier.

- **Shiv** (Basic attack; At-will, 1 AP; [Arms, Weapon, Melee, Strike]; Reach (1); one creature; Arms vs. Armor Defense). *A short, ugly blade, and it knows where the armor ends.* Tier 1: No effect. Tier 2: [V] 3 + 1d4 Pi. Tier 3: [V] 5 + 1d4 Pi. Critical: [V] 1d10! Pi.
- **Jeer** (Basic attack; At-will, 1 AP; [Power, Ranged, Strike, Auditory]; 6 sq.; one creature; Power vs. Ward Defense). *It says something about your mother, in Goblin, and somehow you understand.* Tier 1: No effect. Tier 2: [R] 1d10 Ps. Tier 3: [R] 1d10 Ps; Provoked 1 by the goblin (1 round). Critical: [R] 1d10! Ps.
- **Knife in the Back** (Round, 2 AP; [Arms, Weapon, Melee, Strike]; Reach (1); one creature; Arms vs. Armor Defense). *You were looking at the other one.* Requirement: the goblin flanks the target. Tier 1: No effect. Tier 2: [V] 7 + 1d8 Pi. Tier 3: [V] 13 + 1d8 Pi.
- **Goblin Shriek** (Reaction; Encounter, 1R; 6 sq.; the triggering creature). *One of them drops, and the rest remember how much they hate you.* Trigger: a Goblin ally goes Down. Effect: the goblin uses Jeer against the target.

### Grave Wisp

**Grave Wisp** (Grunt, CV 55, level 1). Health 24 (Vigor 6, Resolve 10, Grit 8). Armor Defense 12, Ward Defense 14. Arms Modifier +2, Power Modifier +2. Mind +2, Instinct +1, Appeal 0, Body −1. Speed 6, Reach 1, Medium. 3 AP. Assess: Religion DC 13. Common knowledge: holy things burn the restless dead.

**Resistance** Psychic 3 · **Weakness** Holy 3 · **Immunity** Cold

- **Drifting** (Feature). *Nothing in its way is quite solid to it.* The wisp's own movement can pass through creatures' spaces (the wisp can't end in one), and a creature's space is never Difficult Terrain for the wisp.
- **Slipping Touch** (Basic attack; At-will, 1 AP; [Power, Melee, Strike]; Reach (1); one creature; Power vs. Ward Defense). *It reaches for you and is already somewhere else.* Tier 1: the wisp can Evade 1. Tier 2: [R] 1d10 Co. Tier 3: [R] 1 + 1d12 Co. Critical: [R] 1d10! Co.
- **Guttering Glance** (Basic attack; At-will, 1 AP; [Power, Ranged, Strike]; 6 sq.; one creature; Power vs. Ward Defense). *The light goes out behind your eyes.* Tier 1: No effect. Tier 2: [R] 1d10 Ps. Tier 3: [R] 1d10 Ps; Half-Blinded (EoT). Critical: [R] 1d10! Ps.
- **Pass Through** (Round, 2 AP; [Power, Move, Strike]; two enemies; Power vs. Ward Defense). *It drifts straight through you, and the cold stays.* Setup: the wisp Advances in a straight line; the targets are enemies whose space the wisp passed through. Tier 1: No effect. Tier 2: [R] 2 + 1d6 Co. Tier 3: [R] 6 + 1d6 Co.
- **Dying Flare** (Reaction; Encounter, 0R; [Power, Save, Area, Last Gasp]; Area: 1 Emanation; all creatures in the Area; Instinct Save against the wisp's Power DC, 13). *It goes out the way a lamp does when it is dropped.* Trigger: the wisp goes Down. Tier 1: [R] 1d10 Co; Hindered (EoT). Tier 2: [R] 1d10 Co. Tier 3: no effect.

### Orc Warrior

**Orc Warrior** (Standard, CV 100, level 1). Health 50 (Vigor 21, Resolve 13, Grit 16). Armor Defense 13, Ward Defense 13. Arms Modifier +2, Power Modifier +2. Body +2, Instinct +1, Appeal +1, Mind −1. Speed 5, Reach 1, Medium, Steadiness 0. 4 AP. A war axe in one hand (a Handaxe), the other free, javelins on their back (Spears; the orc doesn't run out in a fight). They wear a Hauberk. Assess: Survival DC 13. Common knowledge: orcs fight harder once they bleed.

- **Hamstringing Axe** (Basic attack; At-will, 1 AP; [Arms, Weapon, Melee, Strike]; Reach (1); one creature; Arms vs. Armor Defense). *The orc cuts low, at the leg that would carry you away.* Tier 1: No effect. Tier 2: [V] 1 + 1d10! Sl. Tier 3: [V] 7 + 1d12! Sl; Hindered (EoT). Critical: [V] 1d10! Sl.
- **Barbed Javelin** (Basic attack; At-will, 1 AP; [Arms, Weapon, Ranged, Strike]; 6 sq.; one creature; Arms vs. Armor Defense). *The orc throws a short spear that stays in the wound.* Setup: the orc draws a javelin. Tier 1: No effect. Tier 2: [V] 3 + 1d6! Pi. Tier 3: [V] 3 + 1d6! Pi; Lingering 1d10 Pi (Bo/In). Critical: [V] 1d10! Pi.
- **Cleaving Arc** (Round, 2 AP; [Arms, Weapon, Melee, Strike]; Reach (1); two creatures; Arms vs. Armor Defense). *The axe goes through the first and doesn't stop.* Requirement: a second target must be adjacent to the first. Tier 1: No effect. Tier 2: [V] 5 + 1d12 Sl. Tier 3: [V] 11 + 1d12 Sl; Hindered (EoT).
- **Blood for Blood** (Reaction; Round, 1R; 2 sq.; the triggering creature). *The wound only makes it angrier.* Requirement: the orc is Bloodied. Trigger: the target deals Vigor damage to the orc (the blow that makes the orc Bloodied counts). Effect: the orc Advances up to 2 toward the target, then makes a [Melee] Basic attack against them with 1 Bane.
- **Cornered** (Feature). *Hurt, it stops fencing and starts throwing its weight around.* While the orc is Bloodied, their [[Shove]] gains 1 Boon.
- **Either Hand** (Feature). *The axe never leaves the right hand, so the left learned to throw.* The orc's [Strike] Actions with a thrown weapon don't take the off hand's Banes.

### Ogre Chieftain

**Ogre Chieftain** (Elite, CV 200, level 1). Health 99 (Vigor 41, Resolve 26, Grit 32). Armor Defense 14, Ward Defense 12. Arms Modifier +2, Power Modifier +2. Body +3, Instinct +1, Appeal +1, Mind −1. Speed 5, Reach 2, Large (4), Steadiness 1. 4 AP. A club in one hand (a Mace), the other free. Tag: Ogre. Assess: Survival DC 13. Common knowledge: an ogre throws anything they can lift, their own goblins included.

- **Crushing Grip** (Basic attack; At-will, 1 AP; [Arms, Melee, Strike]; Reach (2); one creature; Arms vs. Armor Defense). *A hand closes round you like a door shutting.* Tier 1: No effect. Tier 2: [V] 2 + 1d8! Bl. Tier 3: [V] 9 + 1d8! Bl; Grabbed. Critical: [V] 1d10! Bl. The ogre can use this with the hand that holds a creature: if the new target is Grabbed, the first is let go.
- **Roar** (Basic attack; At-will, 1 AP; [Power, Ranged, Strike, Auditory, Fear]; 6 sq.; one creature; Power vs. Ward Defense). *It turns its whole face toward you and bellows.* Tier 1: No effect. Tier 2: [R] 1 + 1d10! Ps. Tier 3: [R] 1 + 1d10! Ps; Staggered (Reactions) (EoT). Critical: [R] 1d10! Ps.
- **Great Sweep** (Round, 2 AP; [Arms, Weapon, Melee, Strike]; Reach (2); two creatures; Arms vs. Armor Defense). *The club goes round at chest height.* Tier 1: No effect. Tier 2: [V] 8 + 1d6 Bl. Tier 3: [V] 14 + 1d6 Bl.
- **Hurled Goblin** (Round, 2 AP; [Arms, Ranged, Strike]; 6 sq.; one creature; Arms vs. Armor Defense). *The goblin has time to look surprised.* Requirement: a willing Minion ally is within the ogre's Reach. Tier 1: No effect. Tier 2: [V] 1 + 1d10! Bl. Tier 3: [V] 4 + 1d12! Bl. Effect: the ogre places the Minion in an empty square adjacent to the target (hit or miss); the Minion takes no damage and triggers no Reactions.
- **Crack the Ground** (their Encounter Action; Encounter, 2 AP; [Arms, Weapon, Save, Area]; Area: Line 3; all creatures in the Area; Instinct Save against the ogre's Arms DC, 13). *It brings the club down two-handed, and the floor gives.* Tier 1: [V] 17 + 2d12 Bl. Tier 2: [V] 9 + 1d12 Bl. Tier 3: no effect. Effect: the squares of the Line are Difficult Terrain for every creature (EoE).
- **Natural Armor (Leather)** (Feature). *Its hide turns a blade as well as a smith's work.* The ogre counts as wearing Leather.
- **Backhand** (Reaction; Turn, 1R; the triggering creature). *You stood in its reach as if it weren't looking.* Trigger: an enemy ends their turn adjacent to the ogre. Effect: the target takes [V] 1d6 Bl and is Pushed 2.

## The second playtest set (Stage 0, level 1)

The Ash Cult, a sect that burns its dead and its enemies on the same pyre, and its hounds. The hounds are the [[Building a creature, step by step|Wolf]] built above. **Their numbers are playtest values.** The Flavor line of each card is in italics.

### Ash Acolyte

**Ash Acolyte** (Minion, CV 30, level 1). **3 ticks.** Armor Defense 13, Ward Defense 13. Arms Modifier +2, Power Modifier +2. Body +1, Instinct +1, Mind 0, Appeal 0. Speed 5, Reach 1, Medium. 3 AP. They act in squads of 2. Tags: Ashbound, Humanoid. A sickle in one hand (a Kukri). They wear a Gambeson. Assess: Religion DC 13. Common knowledge: the Ash Cult's faithful believe the pyre takes the worthy, and they walk into it when told.

**Resistance** Fire 2

- **Sickle Cut** (Basic attack; At-will, 1 AP; [Arms, Weapon, Melee, Strike]; Reach (1); one creature; Arms vs. Armor Defense). *A field tool, kept sharp for other work.* Tier 1: No effect. Tier 2: [V] 1 + 1d8 Sl. Tier 3: [V] 3 + 1d8 Sl. Critical: [V] 1d10! Sl.
- **Ember Toss** (Basic attack; At-will, 1 AP; [Arms, Ranged, Strike]; 6 sq.; one creature; Arms vs. Armor Defense). *It flings a fistful of coals from the pouch at its belt.* Tier 1: No effect. Tier 2: [R] 3 + 1d4 Fi. Tier 3: [R] 3d4 Fi. Critical: [R] 1d10! Fi.
- **Anoint in Ash** (Spell; Round, 1 AP; Fire 1 • Alteration 1; [Power, Save, Ranged, Spell]; 6 sq.; one creature; Instinct Save against the acolyte's Power DC, 13). *It flicks grave ash from its fingers, and where the ash lands your skin dries like kindling.* Tier 1: Weakness Fire 3 (EoT); the first time the target takes Fire damage while they have this Weakness, the ash catches and they also gain Lingering [V] 1d4 Fi (Bo/In). Tier 2: Weakness Fire 2 (EoT). Tier 3: no effect.
- **Ashfall** (Spell; Round, 2 AP; Fire 1 • Conjuration 1; [Power, Area, Spell]; 6 sq.; Area: 1 Burst). *It opens its hands, and the ash of every pyre it has tended falls at once.* Effect: for 2 rounds, the Area is [OT: Obscured] for every creature that has no Fire Resistance or Fire Immunity. Overcast: Carry, Echo.
- **Kindling** (Reaction; Encounter, 0R; [Last Gasp]). *They walk into the fire smiling, and the fire stays where they fell.* Trigger: the acolyte goes Down. Effect: the square they occupied becomes Hazardous Terrain for 2 rounds [HT: Entering]: [V] 2 Fi.

The acolyte's spells need Affinity 1 in each Path and School they name, and the acolyte has no more, so the acolyte can't Overcast them.

### Ash Priest

**Ash Priest** (Standard, Controller, CV 90, level 1). Health 50 (Vigor 14, Resolve 20, Grit 16). Armor Defense 12, Ward Defense 14. Arms Modifier +2, Power Modifier +3. Mind +2, Appeal +1, Instinct +1, Body −1. Speed 5, Reach 1, Medium, Steadiness 0. 4 AP. Tags: Ashbound, Humanoid. A censer on a chain in one hand (a Mace). Assess: Religion DC 13. Common knowledge: the priests speak for the pyre, and their faithful stand firmer near them.

**Resistance** Fire 2

*Their CV:* Power Modifier High +3%, damage Low −12%, a point moved from Armor Defense to Ward Defense 0: −9%, 91, rounded to **90**.

- **Censer Swing** (Basic attack; At-will, 1 AP; [Arms, Weapon, Melee, Strike]; Reach (1); one creature; Arms vs. Armor Defense). *The censer swings on its chain, and the smoke follows it.* Tier 1: No effect. Tier 2: [V] 1d10! Bl. Tier 3: [V] 4 + 1d12! Bl. Critical: [V] 1d10! Bl.
- **Word of Ash** (Basic attack; At-will, 1 AP; [Power, Ranged, Strike, Auditory]; 6 sq.; one creature; Power vs. Ward Defense). *It names the pyre, and you see yourself on it.* Tier 1: No effect. Tier 2: [R] 1 + 1d8! Ps. Tier 3: [R] 6 + 1d8! Ps; Half-Blinded (EoT). Critical: [R] 1d10! Ps.
- **Censer Smoke** (Spell; Round, 2 AP; Fire 1 • Thaumaturgy 1; [Power, Save, Area, Spell]; 6 sq.; Area: 1 Burst; all creatures in the Area that have no Fire Resistance or Fire Immunity; Body Save against the priest's Power DC, 14). *It swings the censer once around its head, and the faithful breathe in while you choke.* Tier 1: Dazed 1; Half-Blinded (EoT). Tier 2: Half-Blinded (EoT). Tier 3: no effect.
- **Sermon of Ash** (Feature). *It never stops preaching, and its faithful never stop listening.* The priest has an Aura 2: they and their allies in the Aura gain 1 Boon on Saves.
- **Feed the Pyre** (Reaction; Round, 1R; 6 sq.; the triggering creature). *One of the faithful falls, and the priest makes sure you know whose fault it is.* Trigger: an Ashbound ally goes Down. Effect: the target is Daunted of the priest (1 round).

The priest's spell needs Affinity 1 in its Path and School, and the priest has no more, so the priest can't Overcast it.

### Pyre Guard

**Pyre Guard** (Standard, Soldier, CV 100, level 1). Health 63 (Vigor 28, Resolve 15, Grit 20). Armor Defense 14, Ward Defense 13. Arms Modifier +2, Power Modifier +2. Body +2, Instinct +1, Mind 0, Appeal 0. Speed 5, Reach 2, Medium, Steadiness 1. 4 AP. Tags: Ashbound, Humanoid. A long spear in one hand (a Spear), pots of pitch at their belt. They wear a Brigandine. Assess: Survival DC 13. Common knowledge: a pyre guard doesn't chase you; they wait for you to walk past.

**Resistance** Fire 2

*Their CV:* Health High +12%, damage Low −12%, Armor Defense High +2%: +2%, 102, rounded to **100**.

- **Spear Thrust** (Basic attack; At-will, 1 AP; [Arms, Weapon, Melee, Strike]; Reach (2); one creature; Arms vs. Armor Defense). *It keeps you at the end of the spear, where it wants you.* Tier 1: No effect. Tier 2: [V] 2 + 1d6! Pi. Tier 3: [V] 7 + 1d6! Pi. Critical: [V] 1d10! Pi.
- **Pitch Pot** (Basic attack; At-will, 1 AP; [Arms, Ranged, Strike]; 6 sq.; one creature; Arms vs. Armor Defense). *A clay pot of burning pitch, thrown underhand.* Tier 1: No effect. Tier 2: [V] 2d4! Fi. Tier 3: [V] 3 + 2d6! Fi; Lingering [V] 1d4 Fi (Bo/In). Critical: [V] 1d10! Fi.
- **Sweep the Legs** (Round, 2 AP; [Arms, Weapon, Melee, Strike]; Reach (2); two creatures; Requirement: each target's SR is at most 1 higher than the guard's; Arms vs. Instinct DC). *The shaft comes round low, and the ground comes up to meet you.* Tier 1: No effect. Tier 2: [V] 1d6! Bl; Prone. Tier 3: [V] 4 + 1d6! Bl; Prone.
- **Not One Step** (Reaction; Turn, 1R; Reach (2); the triggering creature). *You move, and the spear is already there.* Interrupt: an enemy within 2 squares of the guard would move. Effect: the guard uses Spear Thrust against the target. On a Tier 3, the target's movement is disrupted: it ends in the square they are in.

### Ash Templar

**Ash Templar** (Elite, CV 200, level 1). Health 99 (Vigor 37, Resolve 30, Grit 32). Armor Defense 14, Ward Defense 12. Arms Modifier +2, Power Modifier +2. Body +2, Appeal +2, Mind 0, Instinct 0. Speed 5, Reach 1, Medium, Steadiness 1. 4 AP. Tags: Ashbound, Humanoid. A burning longsword in one hand (an Arming Sword), the other free. They wear a Field Harness. Assess: Religion DC 13. Common knowledge: a templar has walked through the pyre once already.

**Resistance** Fire 2

- **Searing Cut** (Basic attack; At-will, 1 AP; [Arms, Weapon, Melee, Strike]; Reach (1); one creature; Arms vs. Armor Defense). *The blade is on fire, and so is the cut.* Tier 1: No effect. Tier 2: [V] 1d6! + 1d4! Fi. Tier 3: [V] 7 + 1d6! + 1d4! Fi. Critical: [V] 1d10! Fi.
- **Brand of Dread** (Basic attack; At-will, 1 AP; [Arms, Weapon, Melee, Strike]; Reach (1); one creature; Arms vs. Armor Defense). *It cuts shallow, close to the eyes, and lets you feel the heat.* Tier 1: No effect. Tier 2: [R] 3 + 1d6! Sl. Tier 3: [R] 10 + 1d6! Sl; Daunted of the templar (EoT). Critical: [R] 1d10! Sl.
- **Call of the Pyre** (Round, 2 AP; [Power, Ranged, Strike]; 6 sq.; one creature; Power vs. Ward Defense). *It raises the sword, and the flames lean toward you.* Tier 1: No effect. Tier 2: [R] 8 + 1d12 Ps; Pulled 2. Tier 3: [R] 17 + 1d12 Ps; Pulled 3.
- **Pyre Burst** (their Encounter Action; Encounter, 2 AP; [Power, Save, Area]; Area: 1 Emanation; all creatures in the Area; Instinct Save against the templar's Power DC, 13). *Fire pours off its armor in a ring.* Tier 1: [V] 12 + 4d6 Fi. Tier 2: [V] 5 + 3d6 Fi. Tier 3: no effect. Effect: the Area becomes Hazardous Terrain for 2 rounds [HT: Turn]: [V] 2 Fi.
- **Shield the Faithful** (Reaction; Round, 1R; 2 sq.; the ally). *Strike one of its faithful, and you have its attention.* Interrupt: an enemy's [Strike] Action would damage an Ashbound ally within 2 squares of the templar. Effect: the templar takes half of that damage (rounded up), and the ally takes the rest.
