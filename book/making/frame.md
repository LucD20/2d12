# Frame: the roll, the Defense, the traits, the names

Choose these after the idea and before the numbers. Then write the card with `wording.md`. ✓ marks what `python3 book/tools/check_cards.py "Card Name"` checks. "Habit" marks what the live cards do and Lucas hasn't decided.

## In six questions

1. **What happens in the fiction?** Who does what, with what, and what does the target do about it?
2. **Who rolls?** You (an Attack), the target (a Save), or nobody.
3. **Against what?** The Defense, or the Save, that the fiction hits.
4. **What does it break?** The body ([V]), the will ([R]), or both, and with which subtype.
5. **What does it need?** A weapon, a hand, a voice, being seen: each is a trait, and each is a cost or a weakness.
6. **What should other cards find on it?** Its traits are what Talents, Features and enemies look for.

**Worked through:** *You loose a shot meant to rattle, close enough that they flinch.* You shoot, so you roll. It works on the target's reflexes, so Instinct DC. It shakes them more than it cuts, so mostly [R] Ps with a little [V] Pi. It isn't about the weapon's damage, so [Power] and no [Weapon]. It is aimed at one creature from afar: [Strike, Ranged]. That is Harrying Shot.

## The roll

1. **Three ways to roll:** an Attack (you roll against a Defense), a Save (each target rolls against your DC), or none (the Effect happens).
2. ✓ **The roll trait says which Modifier:** [Arms] for a blow, a shot, a throw, a grip; [Power] for magic, faith, voice, will (habit); [Signature] for the higher of the two; [Body], [Mind], [Appeal] or [Instinct] for that Attribute. The Attack line names the same one.
3. ✓ **A Save card has [Save] and the trait that sets its DC:** [Power, Save] is 11 + Power.
4. **What a Save changes:** your own Boons and Favored only cancel. Each Bane you have left is 1 Boon on their Save, and if your roll would be Doomed (a [Ranged] Save card while Engaged), their Saves are Favored. It has no Critical for you.
5. **Attack or Save is flavor only** (Lucas: "there is no guide except flavor"). Ask who acts in the fiction: you aim or strike (an Attack), or the thing reaches them and they resist it (a Save). Neither is the right one for an Area, a hex or a single target.
6. **A card any class can take** (a Combat Talent) can be [Split]: a Weapon mode and a Power mode, chosen at each use.
7. **An ally is rolled against too.** If a card rolls on a willing creature, that roll is Favored; a Save the ally wants to fail is Doomed. Most cards for allies don't roll.

## The Defense

8. **Target the Defense the fiction hits.** Don't take Ward Defense by default (Lucas: "We have been sleeping on this").

| The Defense | It is hit by |
|---|---|
| **Armor Defense** | a blow, a shot, a thing with weight: what armor stops, a spell's stone or flame too |
| **Ward Defense** | magic and the uncanny: what a ward keeps out |
| **Body DC** | a push, a trip, a throw: strength against strength |
| **Instinct DC** | what makes them flinch or what they could dodge |
| **Mind DC** | a trick, a fear, an illusion |
| **Appeal DC** | a taunt, a shame, a lie |

9. **The Save works the same way:** Body for what the body must endure, Instinct for what you can get out of the way of, Mind for what attacks thoughts and nerve, Appeal for what works on who you are.
10. **The price of an Attribute DC:** at Stage 0 most are 10 to 12, where Armor and Ward are 12 to 14, so the card lands more often. Later Stages aren't settled. Say so in its analysis.
**Two Defenses fit?** Take the one the card's Flavor names: a net that catches them as they jump is Instinct, a net thrown over an armored giant is Armor.

11. **The Modifier and the Defense are two choices.** [Power] against Armor Defense is fine (Fire Bolt), and so is [Arms] against Instinct (Sweep the Legs).

## The damage

12. **The pool is what it breaks:** [V] for the body, [R] for the will. **The subtype is what it is made of.** Any subtype can deal either pool. Both pools on one card is fine.
13. **The subtype** is one of the twelve: Acid, Blunt, Cold, Electricity, Fire, Force, Holy, Pierce, Psychic, Slash, Thunder, Unholy. Poison isn't one yet.
14. **[Phantom]** is harm that isn't real and goes away. It can have a subtype, and it isn't only for Veil magic.
**A card that holds or binds** is escaped against its Action DC: 11 + the Modifier it used (Chapter 1). Don't write another DC.

15. **Two cards offered as a pair** differ in pool, die or shape, not only in their rider.

## The traits

16. **Print a trait because its rule is wanted.** Chapter 7 has each one's rule. What the common ones bring:

| Trait | What it costs or needs | What it gives |
|---|---|---|
| **Strike** (an attack aimed at a creature) | 3 a turn; the second and third At-will ones are Doomed | every card that helps [Strike] Actions |
| **Weapon** | a weapon in hand | [W], its Range, its properties, Mastery and Techniques |
| **Ranged** | Doomed while you are Engaged; 1 Bane (Field) into a melee; range bands | distance |
| **Melee** | being close | Flanking's Boon (Field) |
| **Handle** | a free hand | |
| **Incanted** | a voice | |
| **Auditory**, **Visual** | does nothing to a creature that can't hear, or see, you | |
| **Move** | Speed 1 or more | |
| **Area** | hits allies too, unless the card says otherwise | ignores Senses |
| **Subtle** | | doesn't end Hide; on a spell, no hand and no voice |
| **Unfailing** | | a Tier 1 doesn't spend its use |
| **Chain** | one target at a time; the card says what stops it | a roll for each target |

17. **Hooks with no rule of their own:** [Divine], [Fear], [Focus], [Magical] and the class traits. For a class that isn't written yet, print its working name and say so (the script can't know it). Print one when it is true of the Action, so other cards can find it. [Focus] is concentration: most spells have it, not all.
18. ✓ **On a spell, don't print [Magical], [Handle], [Incanted] or a class trait:** [Spell] brings the first three, and a spell from the grid belongs to no class (a class's own spell, such as Heartfire, keeps the class trait). Print [Subtle], [Subtle (I)] or [Subtle (H)] to remove both, the voice or the hand.
19. **A spell, or any card without [Weapon], takes the ranged rules only if it prints [Ranged].** Without [Ranged] or [Melee] it is used freely while Engaged: a real advantage, so choose it on purpose.
20. **A [Weapon] card without [Melee] or [Ranged]** takes the one of the weapon used. Print one only to narrow it.
21. ✓ **[Area] goes with an Area line,** and the other way round.
22. ✓ **A class's own card carries the class's trait.**
23. **[Basic] is decided and not in the book yet:** don't print it until it is.
24. **A card that asks for a trait asks for one that exists in more than one place.** "When you use a Reaction" or "your Actions" is too broad: name a trait.
25. **Don't erase a role's cost for free.** Doomed while Engaged and Cover are what range costs. A card can lift one, and pays for it.

## Boons, Banes and bonuses

26. **A Boon is +1 and a Bane −1.** At most 4 count after they cancel. Favored and Doomed are much bigger (three dice, keep two) and don't add up: use one when the moment is rare or costs a lot.
27. ✓ **Five names:** Field, Environment, Pressure, Support, Item. Two of one name count, at most. With no name, they always add up. A bonus to a value takes the same names: −1 AD (Pressure), at most 2 a name.
28. **Name one only on purpose.** It isn't worked out from the effect: Lucas decides it card by card. A name is a limit, so use it on what many cards could give at once.

| Name | For |
|---|---|
| **Field** | position and sight: Cover, Flanking, Prone |
| **Environment** | weather, wind, terrain |
| **Pressure** | an effect that hinders its target |
| **Support** | an effect that helps |
| **Item** | what an item gives; an Item Boon counts in the 4, an Item bonus to a value (+1 AD (Item)) doesn't. Armor's own Boons and Banes have no name |

29. **Say what the Boon is on:** "on [Weapon] Actions" (a trait), "on Body Saves" (that roll), "on Body Rolls" (its Checks, Saves and Actions), "on all Rolls".
30. **"+1 Defense" raises all of them,** the Attribute DCs too. Write "+1 AD" for one.

## What adds up

31. **The same effect doesn't stack:** the same card from two users, or the same condition twice, counts once, at the higher value. Different effects add up. Don't write "doesn't stack" on the card: Chapter 2 says it.
32. **Guard never adds to Guard:** the higher stays. So a card that gives Guard is worth less beside another that does. Don't hand it out everywhere: reducing the damage, a Bane or a step away can do the same job.
33. **A condition's value goes up only when the card says "increases".**
