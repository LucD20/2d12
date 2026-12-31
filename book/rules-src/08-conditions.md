<!-- part: Part III: Reference -->
# Chapter 8: Conditions

Unless a card says otherwise, the same condition doesn't stack: if a creature gains a condition they already have, each keeps its own duration, and only the highest value applies (for a condition with a value, such as Vulnerable 3); when one ends, the other is still there (see [[Stacking]]). **A condition with a source**, such as Daunted of a creature or Provoked by one, comes from one source at a time: if you gain it from a different source, the new one replaces the old one, with its own duration. [[Grabbed]] is the exception: several creatures can hold you at once. **A condition with a source ends when that source goes Down or is Unconscious** (an object that is a source: when it is destroyed). The effect that gives a condition says how long it lasts (EoT or a number of rounds: see [[Rounds and Durations]]); a condition written with no duration lasts until the encounter ends (EoE), unless its entry says how it ends. **Ignoring a condition.** A creature that ignores a condition keeps it, but the condition does nothing to them; its duration still runs, and it works again when the creature stops ignoring it. The conditions that come from damage (Bloodied, Strained, Desperate, Dying, Shattered and Unconscious) are in [[Health States]].

### Blinded

Your Sight perceives nothing, and no Sight Sense helps: you perceive creatures only with your other senses (see [[Senses]]). Every square is [[Difficult Terrain]] for you. **Your Rolls are Doomed**, except your Saves and the Rolls of [[Unsighted]] Actions. The Saves against your [Save] Actions are Favored (see [[Save Actions]]). [[Visual]] Actions can't target or affect you. A skill Check that needs no sight, such as listening at a door, isn't Doomed: the GM says which.

### Daunted

Daunted is always **of** a source: a creature or an object. While you perceive the source with your Sight (it is Clear or Obscured to you: see [[Senses]]), all your [[Rolls]] take **1 Bane**, and every square that brings you closer to the source is [[Difficult Terrain]] for you (Forced Movement ignores it). Put a wall between you and the source, or let the source stand in Darkness, and it is out of your Sight: the Bane and the Difficult Terrain stop until you see it again.

### Dazed

Dazed always has a value, such as **Dazed 1**. When you become Dazed, you lose that many AP right away: on your turn, from that turn's AP; on another creature's turn, from the AP you regained for your next turn. If you have fewer AP than the value, you lose the AP you have, and the rest is taken from the AP you regain at the end of your turn; then Dazed ends. Dazed is the condition that takes AP now; [[Slowed]] takes them the next time you regain AP.

### Deafened

Your Hearing perceives nothing. A creature you can't see is Unsensed to you, unless another of your senses perceives it (see [[Senses]]). You are immune to [[Auditory]] Actions: they can't target or affect you. Your [[Incanted]] Actions take **1 Bane**. Every spell is Incanted unless [[Subtle]] removes it.

### Empowered

The first time you deal damage on each of your turns, add **1d6!** to it (see [[Exploding Dice]]). The die deals one of the damages the Action deals, your choice before you roll it: its pool and its subtype. If the Action damages several creatures, you choose which one takes it. For a [[Save Actions|Save Action]], you choose it before the creatures roll their Saves; if that creature then takes no damage, the die is lost. Empowered has no value: you are Empowered or you aren't, and being Empowered twice changes nothing.

> [!tbd]
> How the die grows at later Stages is not written yet.

### Exhausted

Exhausted always has a value, such as **Exhausted 2**. While you are Exhausted:

- Your Speed is reduced by the value (to a minimum of 1).
- All your [[Rolls]] take as many **Banes** as the value.
- Your Resolve is reduced by 3 times the value.

A lower Resolve lowers your Health Pool, but not your Rally Points: they use your Health Pool as if you weren't Exhausted. Your Grit doesn't change, and the [[Health Pool|floor]] of a third doesn't apply. A Resolve lowered to 0 this way makes you [[Strained]], with no [[Breaking Point]].

Completing a [[Sleep]] lowers the value by 2.

If your Resolve reaches 0, you must make a **Mind Save DC 13**. Resolve cannot go below 0.

| Tier | Result |
|---|---|
| **Tier 1** | You fall Unconscious and start a [[Sleep]]. You can't wake up while your Resolve is 0. |
| **Tier 2** | Your Exhausted value increases by 1, and you must make this Save again in 12 hours. |
| **Tier 3** | You must make this Save again in 12 hours. |

### Grabbed

A creature holds you, within their Reach: you are [[Immobilized]] and [[Vulnerable]] 1. The holder's own [[Forced Movement]] or [[Reposition]] of you ignores your Immobilized (with several holders, see Pulling below); any other creature's needs a roll that beats the [[Action DC]] of the Action that grabbed you, as for any Immobilized creature. Grabbed ends when the holder lets go (no Action), when you are no longer within the holder's Reach (an ally's Shove can free you this way), or when you [[Break Free]] (or an ally frees you with it). The Immobilized and the Vulnerable 1 that Grabbed gives end with it; while held, a higher Vulnerable from another effect applies instead (see [[Stacking]]). The holder can't use the hand or limb that holds you for anything else.

**Several holders.** More than one creature can hold you at the same time, and each hold is separate. When one holder lets go, or you leave that holder's Reach, only that hold ends. One Break Free ends every hold. It is rolled against the highest of their Action DCs, with 2 Banes for each holder beyond the first, whoever makes the roll. Only creatures that hold you count: something else that Immobilizes you adds no Banes. Your Vulnerable is still 1. A creature that grabs you again while holding you renews its hold: it doesn't hold you twice.

**Pulling.** A holder moves or drags you freely only if all your other holders are willing. Otherwise the holder must pull you away from the unwilling ones, against the highest of their [[Action DC|Action DCs]].

- **The roll.** The holder rolls Body or Appeal, as for a [[Grab]]. It costs no AP and is made before you move. On a Tier 2 or 3, the holder can move or drag you until the end of the current turn. On a Tier 1, they can't, and they can't roll again this turn.
- **An Action that already rolls or asks for a Save.** If the movement comes from such an Action (a [[Shove]], for example), there is no separate pull. The movement works as on any Immobilized creature, against that same DC, whether or not the holder has pulled you this turn.
- **Leaving a Reach.** If you are moved out of another holder's Reach, that hold ends.

**Dragging.** When a creature Advances, they can drag a creature they hold. They say so before they move.

- **Where it goes.** Each time the holder enters a square, the dragged creature moves into the square the holder just left. When the Advance ends, the dragged creature stays there.
- **Cost.** Each square of the Advance costs the holder 1 extra square of movement for each creature they drag.
- **No room.** If something stops the creature from moving into that square, such as another creature, the holder can't enter the new square while dragging.
- **Larger creatures.** When either of them occupies more than one square, the creature's new space includes a square the holder just left. If several spaces do, the holder chooses.
- **Several held creatures.** Each time the holder enters a square, the creature closest to the square the holder just left moves into that square; if several are as close, the holder chooses which. Each of the others stays, or moves 1 square into a free square; the holder chooses. That creature must end within the holder's Reach: if they can't, that Grab ends.
- **Moving without dragging.** The holder can also Advance without dragging: the creature stays where they are, and the Grab ends if the creature is no longer within the holder's Reach.
- It is a [[Reposition]] without a value: it needs no roll (unless another holder is unwilling: see Pulling), Steadiness doesn't reduce it, and it triggers no Reactions. The holder's own Advance still does.
- While dragging, neither of them can enter [[Hazardous Terrain]] or a [[Deadly Hazards|Deadly Hazard]], unless the dragged creature was already inside that same area.

@@DIAGRAM:dragging@@

@@DIAGRAM:dragging-two@@

> [!example]
> Wes has Speed 5 and holds a goblin on his left. He Advances to the right and drags them: each square costs him 2, so he moves 2 squares, and the goblin ends in the first square he entered. The straight way crosses a burning square, so he has to go around it.

### Half-Blinded

Your Sight perceives no creature better than Obscured: a creature that would be Clear to you is Obscured (see [[Senses]]). Your other senses aren't affected.

### Hindered

**Hindered** can have a value or none:

- **Hindered**, with no value: your Speed is halved, rounded down. If you become Hindered while you are moving, the movement you have left is halved too, rounded down.
- **Hindered X**, such as **Hindered 2**: your Speed is reduced by X, to a minimum of 1. If you become Hindered X while you are moving, you lose X squares of the movement you have left.

You can have both at once: work out your Speed with each, and the lower applies (see [[Speed|Changes to your Speed]]).

> [!example]
> Drak has Speed 6. Hindered makes his Speed 3, and Hindered 2 makes it 4. With both, his Speed is 3.

### Immobilized

You can't use Move Actions or Evade. If you become Immobilized while you are moving, your movement ends. Unless otherwise specified, you can remove Immobilized with [[Break Free]], the one Move Action you can use while Immobilized. An ally that has you within their Reach can use their Break Free on you.

An Immobilized creature is also hard to move. A Forced Movement or a Reposition that comes with no roll doesn't move you; the rest of the Action or effect happens.

> [!example]
> Lana is Immobilized and her ally, Jared, has a feature that says "At the start of your turn, you can Reposition 3 an ally within Reach." If Jared attempts to use this on Lana, she isn't moved.

If the Action rolls, the movement also needs the roll to beat the [[Action DC]] of the Action that Immobilized you. A [Save] Action doesn't roll, but it always has a Modifier: the origin rolls 2d12 + that Modifier against that Action DC, once for all the Immobilized creatures the origin would move. If the result is below it, you aren't moved. The rest of the Action works as usual. Steadiness applies after this check.


### Imperiled

You barely avoided a [[Deadly Hazards|Deadly Hazard]]: you are hanging from a ledge, balancing on the lip of a lava pit, or pinned at the edge of a crushing trap. While you are Imperiled:

- All your [[Rolls]] are Doomed.
- You are Vulnerable 3.

You are Imperiled until you are no longer in a Deadly Hazard. Leaving one usually takes an Action (such as using [[Climb]] to pull yourself up from a ledge), or being moved out of it to a legal square next to the hazard.

### Lingering

**Lingering X (Attributes)** is damage that keeps coming: at the end of each of your turns, you take X damage, a number or dice rolled each time. It is Vigor damage when the Attributes are **Bo/In** and Resolve damage when they are **Mi/Ap**, unless the Lingering writes its pool before the value: **Lingering [V] 1 (Ap)** is Vigor damage with an Appeal Save. A Lingering can have a subtype, written after the value: **Lingering [R] 1d6 Ho (Mi/Ap)**.

The [[Shake Off]] Action can end it; its Save is against DC 13, or the DC the Lingering writes (**Lingering 1d6 (Bo/In; DC 15)**). Healing doesn't end a Lingering; the end of the encounter does (see [[End of Encounter]]).

**Other effects.** Shake Off can also end an effect that isn't a Lingering, when the effect says so. The effect then writes the Attribute and the DC of the Save, and what Tier 2 does.

**Several Lingerings.** Lingerings of different subtypes run together: each deals its damage at the end of your turn, as its own instance. If you would gain a Lingering of a subtype you already have a Lingering of (or one with no subtype while you have one with no subtype), keep only the one with the higher average: the other ends. A Shake Off ends one Lingering, chosen by the creature that uses it, with that Lingering's Attributes and DC.

### Pressed

Pressed always has a value, such as **Pressed 1**. Your [Strike] Actions take that many **Banes (Pressure)** (see [[Named Boons and Banes]]: at most 2 count).

### Provoked

Provoked always has a value and is always **by** a creature, such as **Provoked 2** by the goblin. Your Actions against any creature other than that creature take that many **Banes**. An Action whose targets include that creature takes no Bane from Provoked, whatever its other targets.

### Prone

- Your [Melee] Actions take 1 Bane (Field).
- [Melee] Actions against you gain 1 Boon (Field), and [Ranged] Actions against you suffer 1 Bane (Field).
- You can't [[Evade]].
- The only [Move] Actions you can use are [[Crawl|Crawl]], [[Stand|Stand]] and [[Break Free]].
- Prone lasts until you [[Stand]], or an ally that has you within their Reach uses Stand on you.
- You give no cover to other creatures (see [[Cover]]).

### Quickened

Quickened always has a value, such as **Quickened 2**. **When your turn starts**, you gain that many AP, and your maximum AP is higher by the value while you are Quickened: if you start your turn with 4 AP and Quickened 2, you have 6. You don't gain AP when you become Quickened, only when your next turn starts. A card that makes you Quickened always says how long it lasts. The extra AP you don't spend are lost with the others when you regain AP ([[Unspent AP]]).

### Riled

Riled always has a value, such as **Riled 1**. Your Mind and Appeal are lower by that value, for everything they set (see [[Arms, Power and Signature Modifiers|Chapter 5]]): your Checks and Saves with them, your Mind DC and Appeal DC, your Attribute Actions with them and your rolls on the Shattered Table.

### Slowed

Slowed always has a value, such as **Slowed 2**. You decrease the AP you regain at the end of your turn by the value: if you are Slowed 2 then, you regain only 2 AP. You also reduce your maximum AP by the value while you are Slowed. You don't lose AP when you become Slowed, only the next time you regain AP. **A card's Slowed with no other duration ends once you have regained AP with it:** Slowed 1 costs exactly 1 AP, once, and a lower Slowed you have at the same time ends with it. A Slowed that lasts while something is true (a Desperate creature's) costs its AP each time you regain AP while it lasts.

**Slowed and Quickened** happen at different moments and don't reduce each other's value: Quickened adds AP when your turn starts, Slowed takes them when you regain AP at its end. Your maximum AP counts both: Quickened 2 and Slowed 1 make it 5.

### Staggered

Staggered always names what you can't use, such as **Staggered (Reactions)**: you can't use [[Reactions]]. It can name Reactions, a trait (**Staggered ([Spell])**: your [Spell] Actions) or a [[Frequency]] (**Staggered (Round)**: your Round Actions, a Reaction whose Frequency is Round included), nothing else. A Staggered that names something else is a separate condition, with its own duration; several are written together, such as **Staggered (Reactions, Round)**.

### Vulnerable

Vulnerable always has a value, such as **Vulnerable 3**. Actions against you gain a number of Boons equal to that value.

An ally can lower it with [[Rouse]] (its 2 AP Version). A rule that makes your Vulnerable 1 lower does it to each Vulnerable you have, for as long as each lasts; at 0, that one ends. A Vulnerable that is part of something else (Grabbed, Imperiled, Squeezing) can't be lowered or removed on its own: end what brings it.

### Winded

Winded always has a value, such as **Winded 1**. Your Body and Instinct are lower by that value, for everything they set (see [[Arms, Power and Signature Modifiers|Chapter 5]]): your Checks and Saves with them, your Body DC and Instinct DC, your Attribute Actions with them and your rolls on the Dying Table.
