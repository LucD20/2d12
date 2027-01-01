<!-- part: Part I: Core Rules -->
# Chapter 1: The Roll

Roll **2d12** and add the relevant **Modifier**. Compare the total to the **DC** to find the outcome tier.

[[Boons and Banes]] change the total, and a [[Favored and Doomed Rolls|Favored or Doomed]] roll uses a third die.

There are four **Attributes**: **Body**, **Mind**, **Appeal** and **Instinct**. They start at 0, and your Folk and Class change them when you [[Building a Character|build your character]].

Your **Attribute Modifier** for an Attribute equals its value: with Body 2, your Body Modifier is +2. Arms, Power and Signature rolls use their own Modifiers instead (see Chapter 5).

## Outcome Tiers

| Tier | Result | Total |
|---|---|---|
| **Tier 1** | Failure | Below the DC |
| **Tier 2** | Marginal Success | From the DC to DC + 6 |
| **Tier 3** | Full Success | DC + 7 or more |

A Tier 2 or Tier 3 result is a **success**; rules that care about it say "when you get a Tier 2 or 3 result." The names of the tiers are flavor: the rules use Tier 1, 2 and 3.

For improvised rolls, such as during roleplay, you don't always need three results. When you just want a yes or no, Tier 1 is a failure and Tier 2 or 3 is a success.

## Exploding Dice

When a d12 shows a **12**, it **explodes**: count that die as **11**, then roll it again and add the result. If the new roll is a 12, it explodes again.

> [!example]
> You roll a 12 and a 5. The 12 explodes: you count it as 11 and reroll it, getting an 8. The total is 11 + 8 + 5 = **24**, plus your Modifier.

**Some damage dice explode the same way.** A damage die written with **!** (1d6!) explodes: when it shows its highest face, count that face as **one less**, then roll it again and add the result; it can explode again. A d6! that shows a 6 and then a 4 deals 5 + 4 = 9. A die with no ! never explodes.

## Doubles

If both d12s show the **same number** (before explosions), the result moves **up one tier**: Tier 1 becomes Tier 2, and Tier 2 becomes Tier 3. Tier 3 can't go higher: it becomes a **Critical** instead (see below).

A **Doomed** roll can't produce Doubles. On a **Favored** roll, any two of the three dice that match are Doubles (see [[Favored and Doomed Rolls]]).

## Critical

A result is a **Critical** when you roll **Doubles on a result that is already Tier 3**, when your total is **20 or more above the DC** (33 or more against DC 13), or when a **Favored** roll shows **the same number on all three dice**.

On a Critical you get the Tier 3 result, and:

- **An Action with a Critical row** (written under Tier 3 and above the Effects, such as [[Trip]], [[Shove]] and the [[Basic Attack]]) gets that row. A Critical row that writes damage with no subtype (the Basic Attack's 1d10!) deals it as one of the damage types the Action deals, its pool and subtype, chosen before you roll it: an Action that deals only [V] Pierce adds [V] 1d10! Pi; one that deals [V] Pierce and [R] Holy adds either, your choice.
- **Any other Action:** a Critical is simply a Tier 3.
- **A skill Check outside a fight:** see [[What a Skill Check's Tiers Mean]].

**A Critical is always optional:** the creature that rolled it chooses whether to apply its Critical row; the result is a Tier 3 either way. Once an encounter, a Critical on one of your Actions also raises your Escalation by 1 (see [[Escalation]]), whether or not you apply its row.

## Boons and Banes

Each **Boon** adds **1** to your total, and each **Bane** subtracts **1**. Boons and Banes cancel each other: with 3 Boons and 1 Bane, you add 2. After the limits of named ones (below) and the cancelling, **at most 4 Boons or 4 Banes count**: 8 Boons and 3 Banes leave 5 Boons, so you add 4. Boons and Banes never make a roll Favored or Doomed: only an effect that says so does (see [[Favored and Doomed Rolls]]).

### Named Boons and Banes

Some Boons and Banes have a **name**: **Field**, **Environment**, **Pressure**, **Support** or **Item**. The card or rule that gives them writes the name in parentheses: 1 Bane (Field), 2 Boons (Support).

Boons with the same name add up to 2, and so do Banes with the same name: any more of that name add nothing. Boons and Banes without a name always add up.

| Name | What it is | For example |
|---|---|---|
| **Field** | Where you and the target are, and how well you see it | [[Cover]], [[Flanking]], [[Prone]], [[Senses\|Obscured]], a [[Long]] weapon against an adjacent creature, shooting into a melee |
| **Environment** | Weather, wind and terrain conditions | High winds, heavy rain, a wind ward, unstable ground |
| **Pressure** | An effect that hinders you | A zone that hinders your Strikes, a blow that leaves you reeling |
| **Support** | An effect that helps you | A war cry, a blessing |
| **Item** | What an item gives you | None yet |

Apply the limit to each side first, then cancel: 3 Banes (Field) and 1 Boon (Field) are 2 Banes and 1 Boon, so 1 Bane.

> [!example]
> Lana is Doomed by a condition and has 2 Banes from Cover. 1 Boon (Support) and 2 Boons (Field) from allies cancel the Banes and leave 1 Boon: she rolls 3d12, keeps the two lowest and adds 1. She is still Doomed, so she can't roll Doubles.

## Favored and Doomed Rolls

When a roll is **Favored**, you roll **3d12** and keep the **two highest**. If **any two** of the three dice show the same number (before explosions), you have **Doubles**, even when one of them is not kept. If all three show the same number, the result is a **Critical**, whatever the total.

When a roll is **Doomed**, you roll **3d12** and keep the **two lowest**. A Doomed roll can't produce Doubles, nor a Critical from three matching dice.

**Favored and Doomed are not Boons or Banes.** They decide the dice you roll and which you keep; your Boons and Banes still cancel each other and are added as usual (see [[Boons and Banes]]): Doomed with 1 Boon is 3d12, the two lowest, + 1. Several effects that make a roll Favored still make it Favored once (Doomed too). A roll that is both Favored and Doomed, whatever the number of each, is a normal roll of 2d12, with its Boons and Banes added.

Step by step:

1. Roll 3d12.
2. Each die explodes on its own (a 12 counts as 11 and is rolled again; further 12s explode again). After all explosions, each die has its own total.
3. Keep the two highest totals (Favored) or the two lowest totals (Doomed).
4. Favored only: if any two of the three dice showed the same face before exploding, you have Doubles; if all three did, a Critical.

> [!example]
> You are Doomed and roll three different-colored dice: 10 (blue), 12 (green) and 12 (red). You reroll the two 12s and get 10 (green) and 5 (red): green is 11 + 10 = 21 and red is 11 + 5 = 16. You keep the two lowest, blue and red, so your result is **26** (10 + 16), with no Doubles.

> [!example]
> You are Favored and roll 1 (blue), 1 (green) and 5 (red). You keep the two highest, a 1 and the 5 (**6**), and the two 1s are Doubles: the result moves up one tier.

## Rolls

A **Roll** is anything you roll. There are six kinds, and every roll is exactly one of them:

| Kind | What it is |
|---|---|
| **Check** | One Attribute Modifier against a DC: a "Body Check"; a skill Check adds a skill to it (see [[Skill Checks]]). A Check is called for by the GM or by a rule (climbing, recalling, Initiative, the Wound rolls). |
| **Save** | A roll to resist something: an "Appeal Save" (see [[Saves]]). |
| **Arms roll** | An Action with the Arms trait, and not the Signature or Save trait. It rolls your [[Arms, Power and Signature Modifiers\|Arms Modifier]]. |
| **Power roll** | An Action with the Power trait, and not the Signature or Save trait. It rolls your Power Modifier. |
| **Signature roll** | An Action with the Signature trait, and not the Save trait. It rolls your Signature Modifier. |
| **Attribute Action** | Any other Action that rolls: it rolls the Attribute Modifier named by its Body, Mind, Appeal or Instinct trait. A roll a card makes with an Attribute inside an Action (Break Free, Tumble, Rouse) is one too, unless the card names a skill ("Medicine Check"). |

A [[Split]] Action is an Arms roll in Weapon mode or a Power roll in Power mode, depending on the mode you choose when you use it, unless it has the Save or Signature trait.

**A Check, a Save or a DC.** A **Check** is something you try: you choose to act, and roll to see how it goes. A **Save** is something that happens to you: an effect, a hazard or another creature's Action reaches you, and you roll to resist it. When another creature acts against you with a roll of their own (a Shove), you don't roll: they roll against your [[Attribute DCs|Attribute DC]]. What each Attribute's Saves resist: [[The Four Attributes]].

Damage dice and the [[Dying]] and [[Shattered]] Tables are **not Rolls**: nothing that changes a Roll (a Boon, Doomed, Unconscious) changes them.

An effect on Actions names their **trait**: "1 Boon on [Weapon] Actions" helps every Action with the Weapon trait, whatever it rolls: an Arms Strike with a sword or a [Signature] Action with a bow, but not a [Power] Action cast empty-handed. An effect that names a Check or a Save applies only to that kind. An effect that names an Attribute and "Rolls" applies to every kind that rolls that Attribute: its Checks, its Saves and its Attribute Actions. "Your Rolls" means all of them.

| The effect says | Attribute\* Check | Attribute\* Save | Attribute\* Action |
|---|---|---|---|
| 1 Boon on Attribute\* Checks | ✔ | — | — |
| 1 Boon on Attribute\* Saves | — | ✔ | — |
| 1 Boon on Attribute\* Rolls | ✔ | ✔ | ✔ |
| 1 Boon on [Weapon], [Arms] or [Power] Actions | — | — | — |

| The effect says | Arms roll | Power roll | Signature roll |
|---|---|---|---|
| 1 Boon on Attribute\* Checks, Saves or Rolls | — | — | — |
| 1 Boon on [Weapon] Actions | ✔ with the Weapon trait | ✔ with the Weapon trait | ✔ with the Weapon trait |
| 1 Boon on [Arms] Actions | ✔ | — | ✔ with the Arms trait |
| 1 Boon on [Power] Actions | — | ✔ | ✔ with the Power trait |

\*Body, Mind, Appeal or Instinct (the same one in each row and column).

## Checks

A **Check** is a roll of one Attribute Modifier against a DC, written "Body Check" or "Instinct Check". The default DC is 13 unless something says otherwise, like "Body Check DC 12". A Check can name a **skill** instead, like "Athletics Check": it adds your points in that skill to one of its two Attributes (see [[Skill Checks]]).

### Action DC

When a rule asks you to beat what an Action did to you or to another creature (to [[Break Free]] of it, to free or [[Rouse]] an ally from it, or to move a creature it Immobilized), the DC is that Action's **Action DC**: **11 + the Modifier the Action used** (the Arms Modifier for an [Arms] Action, the Power Modifier for a [Power] Action, the Attribute Modifier for an Attribute Action, and so on). With no Action behind the effect, it is 13; with several, the highest. An effect that asks for a Save against **its origin's DC** uses the Action DC of the Action that gave it. A Save Action's own DC is written under [[Save Actions]].

### Attribute DCs

Every Attribute DC is **11 + the Attribute that sets it**, and is named by it. A creature's **Body DC** is 11 + their Body, and so are their **Mind DC**, **Appeal DC** and **Instinct DC**. When you roll an Attribute against a creature, you roll against their DC of the same Attribute, unless the card names another DC: [[Shove]] rolls Body against the target's Body DC. When a card lets you roll one of two Attributes, use the DC of the one you rolled (see [[Defenses]]).

## Saves

Some effects make a creature roll a **Save**, written like "Appeal Save: [R] 1d6 / 1d4 / 0 Ho". The creature that must save rolls the named Attribute Modifier against the DC of the effect.

A Save Action's DC is 11 + the Modifier or the Attribute its traits name (see [[Save Actions]]). Any other Save rolls against the DC its effect writes; if it writes none, the DC is 13.

The three values are what happens on its Tier 1 / Tier 2 / Tier 3 result: here 1d6 Holy Resolve damage on a Tier 1, 1d4 on a Tier 2 and nothing on a Tier 3. Boons, Banes, Doubles, Favored and Doomed work on Saves like on any roll. **A Save can be a Critical** for the creature that rolls it, as any roll can (see [[Critical]]): its result is a Tier 3, the best for the creature, and a rule that names a Critical Save (a [[Chain]] Action's stop, for one) reads it.

### Save Actions

An Action with the **Save** trait doesn't roll: each target rolls the Save the card names (its roll line says, for example, **Save: Instinct**). The DC comes from the Action's other traits: **11 + your Arms Modifier** for an [Arms, Save] Action, **11 + your Power Modifier** for a [Power, Save] Action, **11 + your Signature Modifier** for a [Save, Signature] Action, and for a [Save] Action that rolls an Attribute (such as [Body, Save]), **11 + that Attribute** (with two Attribute traits, the one you choose). These are your **Power DC**, your **Arms DC**, your **Signature DC** and the DC of an Attribute (your **Body DC**): a rule or a card can name one ("an Appeal Save against your Power DC").

The tiers are the target's result: **Tier 1 is the worst for them**. A line for two Tiers is written **Tier 1 or 2**. When an Action without the Save trait calls for a Save as part of a secondary effect, an Overcast, or an Overreach, that Save still follows the rules for [Save] Actions (such as Cover and Blinded) for that Save only.

A [Save] Action has no Critical for you (a target's own Save can be one: see [[Saves]]). What would change your roll changes the target's Save instead, turned around:

- **Your side.** Your own Boons and your own Favored don't apply, except to cancel Banes and Doomed. After cancelling your Boons and Banes as for a roll, each Bane you have left gives every target **1 Boon** on their Save (no name; at most 4, as always), and if your roll would be Doomed, their Saves are Favored.
- **The target's side.** Effects on the target's Saves apply as usual. Effects on rolls against the target apply turned around: each Boon is 1 Bane on the target's Save and each Bane 1 Boon; Favored against them is Doomed on their Save, and Doomed is Favored. **Cover** gives them Field Boons (1 for Low cover, 2 for Medium), and **High cover makes their Save Favored**. For an Action with an area, count it from the center of the area's Point of Origin to the target; what stands between you and the area doesn't matter. With no area, only a [Ranged] Action counts Cover, from your square: a wall or a creature in the way of any other [Save] Action gives nothing.

How you perceive a target counts on **your side** (see [[Senses]]). If they are Obscured to you, your 1 Bane (Field) becomes 1 Boon on their Save, unless a Boon of yours cancels it. If they are Hidden to you, their Save is Favored. You can't target them if they are Unsensed. An Action with an [[Area]] ignores Senses, so none of this changes the Saves against it.

While you are [[Blinded]], the Saves against your [Save] Actions are Favored, with or without an area, unless the Action is [[Unsighted]]: Blinded is a condition on you, not a matter of how you perceive one target.

## Roll Effects

Each Tier of a roll says what happens: damage, a condition, a movement, healing. This is how the most common effects are written. Conditions are in [[Chapter 8: Conditions|Conditions]], Heal and Rally Points in [[Rally Points]], and Forced Movement in [[Forced Movement]].

### Damage on a Card

The damage of an Action is what its card says: it adds a Modifier or a weapon's damage only when the card writes [Mod] or [W].

### Modifier Damage [Mod]

When an Action deals damage equal to your Modifier, it is written **[Mod]**. The Modifier is always the one you used to roll for that Action; on a [[Save Actions|Save Action]], which you don't roll, it is the one its DC uses (your Power Modifier for a [Power, Save] Action).

When a [Weapon] Action adds your Modifier to its damage, the Modifier joins the **weapon's damage** and keeps its pool and subtype: if the weapon deals Resolve damage, so does the Modifier. A Tier of a [Weapon] Action that writes no [W] deals its damage as the weapon's damage too, with the weapon's pool and subtype.

### Damage Types

All damage a creature takes is either **Vigor damage** or **Resolve damage**, named after the part of the [[Health Pool]] it lowers first: this is the damage's **pool**. Vigor damage breaks the body (wounds, bruises, broken bones). Resolve damage breaks the will to fight (fear, pain, despair).

The pool is what the damage breaks; its [[Damage Subtypes|subtype]] is what it is made of. Any subtype can deal either pool: a cut that opens the arm is [V] Sl, and a shallow cut that shakes the target's nerve is [R] Sl. Damage is written this way:

- **[V]:** Vigor damage.
- **[R]:** Resolve damage.

Some Actions include two types of damage. For example, "[V] 3 + 1d6 Sl + [R] 1d8 Ps" deals 3 + 1d6 Slash Vigor damage and 1d8 Psychic Resolve damage.

### Damage Subtypes

Subtypes don't have rules by themselves, but other rules use them, such as Resistance and Weakness. They are shortened to **two letters**:

| Subtype | Short | Subtype | Short | Subtype | Short |
|---|---|---|---|---|---|
| {{dt:Acid}} | {{dc:Ac}} | {{dt:Fire}} | {{dc:Fi}} | {{dt:Psychic}} | {{dc:Ps}} |
| {{dt:Blunt}} | {{dc:Bl}} | {{dt:Force}} | {{dc:Fo}} | {{dt:Slash}} | {{dc:Sl}} |
| {{dt:Cold}} | {{dc:Co}} | {{dt:Holy}} | {{dc:Ho}} | {{dt:Thunder}} | {{dc:Th}} |
| {{dt:Electricity}} | {{dc:El}} | {{dt:Pierce}} | {{dc:Pi}} | {{dt:Unholy}} | {{dc:Un}} |

### Resistance, Weakness and Immunity

Some creatures take less damage of a subtype (**Resistance**), more (**Weakness**) or none (**Immunity**). Each is written as the word, then each subtype with its number: **Resistance Fire 2**; **Weakness Fire 2, Holy 3**; **Immunity Cold**, with no number. A stat block gives each kind one line: **Resistance** Fire 5, Cold 2 · **Weakness** Holy 5 · **Immunity** Cold.

Each applies **once** to each subtype that an Action or effect deals you. Add up all its damage of that subtype, Vigor and Resolve together. **Resistance N** lowers that total by N (minimum 0), and you choose which pool the reduction comes off. **Weakness N** adds N, and the origin chooses the pool it goes to. **Immunity** means you take none of that subtype's damage.

> [!example]
> Peter has Resistance Fire 5 and is hit by "[V] 1d8 Fi + [R] 5 Fi". The 1d8 rolls 4, so the Action deals 9 Fire: 4 Vigor and 5 Resolve. His Resistance lowers it once, to 4, and he chooses where the 4 lands: 4 Vigor, 4 Resolve, or a split such as 3 Vigor and 1 Resolve.

Damage that comes back each turn, such as [[Lingering]], counts each time it lands: Resistance Fire 5 stops a Lingering 3 Fi entirely. So does damage a rule deals: Resistance Blunt 1 lowers each [[Collision]]'s damage by 1, even when it already lowered the same Action's damage.

Two Resistances or two Weaknesses of the same subtype don't add up: the highest applies (see [[Stacking]]). A line that names several subtypes is one for each: Resistance Fire 2, Cold 2 is Resistance Fire 2 and Resistance Cold 2.

### Riders

On a Tier line, what follows the damage is a **rider**: "[V] 2d8 Pi; Prone" knocks the target Prone on that Tier. **A rider happens whatever damage is dealt:** a Resistance, an Immunity, a damage reduction or [[Guard]] can take the damage to 0 (all of it, or one of several damages), and the rider still happens. A [Save] Action's Tier lines read the same way, each on its own result.

## Several Targets

When one Action affects several creatures (an Area, a Strike on "Three creatures", or one that says "all creatures"), you **roll once**, after the targets are chosen (for an Area, after you place it). The dice are shared, but each target is calculated separately:

- The **DC** is [[Versus|calculated against each creature]].
- Each creature has their own Boons, Banes, Favored and Doomed: cover, Prone, Vulnerable, range and so on can apply to one target and not to another.
- The **Tier**, Doubles and Critical are decided separately for each creature.
- A rule that asks something about the Action's target ("when you Strike a Bloodied creature") **is asked of each creature separately**, and does what it says for each one that fits. A rule that says "if one of the targets is Bloodied" is asked once for the whole Action.
- **Damage is rolled per Tier:** once the Action is rolled and you see which creatures landed on which Tier, roll that Tier's damage once and apply it to every creature on that Tier.

For instance, if the Action deals 1d4 / 1d6 / 1d8, and two creatures get Tier 1 and one gets Tier 2, you roll 1d4 once and apply it to the two creatures on Tier 1.

A [[Chain]] Action is the exception: it makes one roll for each target, in order (see Chapter 7).

If the creature that makes the roll or causes the Save is Empowered, their 1d6! goes to the one creature they choose, for a [Save] Action before the Saves (see [[Empowered]]).

You roll every die that any of the targets needs, and each target uses only the ones that apply to that target. If any target has Favored or Doomed, roll 3d12: a Favored target keeps the two highest and has Doubles if any two of the three dice match, a Doomed target keeps the two lowest, and any other target uses the first two d12 you rolled.

> [!example]
> You attack Peter and Will with one Action. You have 1 Boon against Will but not against Peter. You roll 2d12 once: Will's total gets +1 and Peter's doesn't.

> [!example]
> You attack one Favored target and one non-Favored target with the same Action. You roll 3d12. For the Favored target you keep the two highest, and any pair among the three dice is Doubles. For the other target you use the first two d12 in the order rolled, and only those two can be Doubles.

## Rounding

Round up by default. When a rule divides or multiplies a number and the result isn't a whole number, round it up, unless the rule says otherwise.

**Halving and splitting damage.** Halving damage halves each subtype on its own, and so does splitting it between creatures: 7 Slash and 3 Fire split between two creatures is 4 Slash and 2 Fire for the one the card names first, 3 Slash and 1 Fire for the other. A split never makes more damage than there was: the one named first takes the rounded-up half of each subtype (halved as below when it hits both Vigor and Resolve), the other the rest. **The split comes first:** each creature then applies their own Resistance, Weakness, reductions and Guard to their part. A creature that **takes half** of some damage takes the rounded-up half of each subtype (7 Slash and 3 Fire become 4 Slash and 2 Fire; a subtype that hits both Vigor and Resolve is halved once, as one amount, and the odd point stays in the pool that had more of it, Vigor on a tie: 3 Slash to each becomes 2 Vigor and 1 Resolve), after the creature's Resistance and Weakness and before damage reductions and Guard (see [[Guard]]): halved, 1 damage is still 1.

## Reading an Action

Actions are written as cards. Every card has the same structure, from top to bottom:

1. **The name.**
2. **Escalation, Frequency and cost**, at the right of the name: the [[Escalation]] the card needs (if any), its [[Frequency]] and its cost in Action Points, with anything else it costs written after them ("2 AP · 1 Surge"; see [[A Cost in an Effect]]). A card with no cost says **Passive**.
3. **The Flavor:** one sentence that describes what is done and seen (not a rule).
4. **The traits.**
5. **Distance and Area:** how far the Action reaches, and the area it affects.
6. **Target:** whom it affects. Every Action names its Target: **You** means only you. Two kinds of card have none: a Feature or a Passive (it isn't used on anything), and an Action that only changes the ground (an Area that becomes Difficult Terrain).
7. **The roll**, as the first line of what the Action does: **Attack: Arms vs. Armor Defense** (you roll that Modifier against that [[Defenses|Defense]]) or **Save: Appeal** (each target rolls that [[Saves|Save]]).
8. **The Tiers:** what happens on each result of the roll. A line can stand for two Tiers ("Tier 1 or 2"); a Tier that does nothing says **No effect.**
9. **The other lines.** Every line of a card has a label that says what it is:

| Label | What the line is |
|---|---|
| **Prerequisite** | What you must have to take the Talent or feature; distinct from Requirement, which is checked when you use the Action. |
| **Requirement** | What must be true to use the card (see [[Requirements]]). |
| **Interrupt**, **Trigger** | The moment a [[Reactions\|Reaction]] answers. |
| **Setup** | What happens before the rest of the Action (see [[Setup]]). |
| Another word in bold | A word the card defines for its own text. |
| **Effect** | What happens when the card is used, whatever the roll. Before the roll's line, it happens before the roll; after the Tiers, after them. |
| **Bloodied**, **Strained**, **Bloodied/Strained** | What happens only against a target that is Bloodied, Strained, or either (see [[Effect Timing]]). |
| **Critical** | An extra result on a [[Critical]], under Tier 3. |
| **Special** | A rule about the card itself: a limit, an exception, an extra cost. |
| **Overcast**, **Overreach** | On a spell: what you can add to it when you cast it (see [[Overcast]] and [[Overreach]]). |
| **Passive** | What a card with no cost does. It works on its own. |

The lines are written in the order they happen.

**Versions and Modes.** Some cards have parts under headings of their own:

- **A Version** is the same Action at another cost. Its heading is the cost ("1 AP", "2 AP"), and you pay the cost of the Version you use. The card's cost lists them all: "2 or 3 AP", "1, 2 or 3 AP".
- **A Mode** is one of several things the card can do at the same cost. Its heading is the Mode's name, followed by the traits only that Mode has. Each time you use the card, you choose one Mode.
- **Each part** has its own lines, and its own Distance, Area and Target when they differ. Lines written above the parts belong to all of them, and so does a **Special** line after the last one.
- **A costlier Version** that rolls the same Tiers as a cheaper one writes only what it adds: "**3 AP:** As the 2 AP Version, with 1 more die on every Tier" is the 2 AP Version's Tiers with the die added, plus its own lines.
- **The Frequency** counts every use of the card, whichever Version or Mode.

A distance in squares is written with "sq." (**Distance: 5 sq.**).

The numbers on the two cards below are the numbers of the list. The first card needs no Escalation and has no Area, so neither is printed; the second has two Versions, and **10** marks the heading of one.

@@SAMPLE_CARD@@

### Notation

| Written | Means |
|---|---|
| [[Damage Types\|**[V]**, **[R]**]] | Vigor damage or Resolve damage. On cards in Foundry, a heart {{pool:V}} stands for Vigor and a brain {{pool:R}} for Resolve. |
| [[Weapon Damage\|**[W]**]] | The damage of your weapon. |
| [[Weapon Damage\|**[D]**]] | Your weapon's die on that Tier, rolled once more. |
| [[Rules Language\|**[Trait]**]] | An Action with that trait: "a [Strike] Action", "[Melee] Actions". Several traits in one pair of brackets mean an Action with all of them: "[Ranged, Weapon] Actions". |
| [[Modifier Damage\|**[Mod]**]] | Damage equal to the Modifier used on the roll: your Arms Modifier on an Arms roll, your Power Modifier on a Power roll, your Signature Modifier on a Signature roll, or your Attribute Modifier on an Attribute Action. On a [Save] Action, the Modifier its DC uses. |
| [[Hazardous Terrain\|**[HT: …]**]] | Hazardous Terrain: written in the text of an effect that creates an area, with its patterns (Entering, Turn, Movement). |
| [[Damage Subtypes\|{{dc:Bl}}, {{dc:Co}}, {{dc:Ho}}, {{dc:Pi}}, {{dc:Ps}}, {{dc:Sl}}...]] | Damage subtypes, always two letters: Blunt, Cold, Holy, Pierce, Psychic, Slash... |
| [[Weapon Range\|**Distance: Weapon**]] | The Range of the weapon you use for the Action. **Distance: Reach** is your Reach. |
| [[End of Turn\|**EoT**]] | Until the end of the turn of the affected creature. |
| [[Evade\|**Evade 2**]], [[Advance\|**Advance 2**]], [[Pushed\|**Pushed 2**]], [[Pulled\|**Pulled 2**]], [[Slid\|**Slid 2**]], [[Reposition\|**Reposition 2**]] | Movement of up to that many squares. |
| [[Rounds\|**for 2 rounds**, **(1 round)**]] | How long an effect lasts. After a condition or an effect it can be written in parentheses: "Provoked 1 by you (1 round)". |
| **sq.** | Squares: **Distance: 5 sq.** |
| [[0 AP Actions\|**0 AP**]] | An Action that costs no AP. You can use it only on your turn. |
| [[Linked Actions\|**Seek (1A)**, **(1A/2A)**]] | A Linked Action with more than one Version, and the Version you use (or a choice of two). |
| [[Reactions\|**1R**, **0R**]] | A Reaction that uses 1 AP, or none (which AP can pay: see [[Reactions]]). |
| [[Escalation die\|**2dE**]] | Your Escalation die, rolled that many times: twice your Escalation's sides, at least a d4; it never explodes. |
| [[Escalation\|**[E]**]] | A number equal to your Escalation: "1 + [E]" is 4 at Escalation 3. |

### Rules Language

A creature is always called "they", even a single one: in "the creature is Hindered until they use a Move Action", "they" is that creature. "It" is never a creature: it is the effect, the Action, the weapon or whatever else the sentence is about.

**Allies and enemies.** Your **allies** are the creatures on your side; you are never your own ally. Your **enemies** are the creatures that are neither you nor your allies.

**Origin.** The **origin** of an effect is the creature that uses it (for a trap or a hazard with no creature behind it, the GM). When a rule says "the origin chooses", the origin decides, not the creature affected. The point an Area spreads from is its Point of Origin (see [[Areas]]).

**This turn.** "This turn" is the turn in progress, whoever's it is: on your turn, it counts from the start of your turn; on another creature's turn (a Reaction), from the start of that turn.

**Up to.** A number of things you can use, gain or move is a maximum: you can use fewer, or none, unless the rule says you must. Targets need at least one, and don't write "up to": "Three creatures" is one, two or three (see [[Targets]]). Damage is never "up to": you deal all of it.

**Specific beats general.** When a card or a feature says something different from a general rule, the card or feature wins for that case. The Evade Action, for example, doesn't trigger Reactions although movement normally does.

**Traits in brackets.** A trait in square brackets before the word "Action" means an Action with that trait: a **[Divine] Action** is an Action with the Divine trait.

- Traits inside one pair of brackets, such as [Ranged, Strike, Weapon] Action, mean an Action with all of those traits: [Trait A, Trait B] is Trait A and Trait B. The Action can have other traits too: a [Melee] Basic Attack is a Basic Attack that has the Melee trait, whatever else it has. A rule about it doesn't apply to a [Ranged] Basic Attack, which lacks that trait.
- Separate brackets joined by "and" mean either: "[Strike] and [Weapon] Actions" are Actions with the Strike trait, the Weapon trait, or both. Alternatives can also be written with "or" inside the brackets: [Melee or Ranged].
- An Action can have more than one Attribute trait: Trip is both a [Body] and an [Instinct] Action.

**Weapons by property.** When a rule names a weapon [[Properties|property]] before the word "weapon", it means a weapon with that property: a Two-handed weapon has the Two-handed property, and a Projectile weapon, such as a bow, has the Projectile property.
