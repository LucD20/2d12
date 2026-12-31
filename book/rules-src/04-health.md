<!-- part: Part I: Core Rules -->
# Chapter 4: Health

## Health Pool

Your **Health Pool** is three numbers added together: **Vigor** (your body), **Resolve** (your will to fight) and **Grit** (what keeps you standing when one of the other two runs out). Damage only lowers them.

> [!tbd]
> Grit and the [[Breaking Point]] are on trial.

To work them out:

1. **Your class** gives a **high** and a **low** Health value. When you build your character, you assign one to Vigor and the other to Resolve; the choice can't be changed later.
2. **Your folk** adds its bonus to each (see the [[Folk]] document).
3. **Your Stage:** at Stages 1, 2 and 3, each of the two grows by your class's step for its value (the high step or the low step; see [[Stages]]).
4. **Your Defense points:** each one you put in Health adds 4 to your Vigor or your Resolve, more from Stage 1 (see [[Defense Points]]).
5. **The floor:** neither of the two can be less than a third of their total (rounded up). If one is, move points to it from the other until it reaches a third.
6. **Grit:** move a third of your Vigor and a third of your Resolve, each rounded down, into Grit. This is the last step: from here on, "your Vigor" and "your Resolve" are what is left of them.

Your Attributes don't change your Health.

> [!example]
> A Human whose class has a high Health value of 30 and a low one of 15 puts the high value on Vigor: Vigor 30 + 3 = 33, Resolve 15 + 2 = 17. A third of each, 11 and 5, goes into Grit: Vigor **22**, Resolve **12**, Grit **16**, Health Pool **50**.
>
> Steven is an Elf, and his class has a high Health value of 24 and a low one of 12. He puts the high value on Resolve: Vigor 12 + 1 = 13, Resolve 24 + 4 = 28, 41 in all. A third of 41 is 14, so 1 point moves: Vigor 14, Resolve 27. Then 4 and 9 go into Grit: Vigor **10**, Resolve **18**, Grit **13**, Health Pool **41**.

### Losing Health

1. **Vigor damage lowers your Vigor. Resolve damage lowers your Resolve.**
2. **When that one is at 0, the rest lowers your Grit.** When your Grit is at 0 too, the rest lowers the other one.
3. **Vigor at 0:** you are **[[Bloodied]]**. **Resolve at 0:** you are **[[Strained]]**. **All three at 0:** you are **[[Going Down|Down]]**.

None of them goes below 0. Damage you take with all three at 0 still counts: note it apart, as damage past 0.

> [!example]
> Drak has Vigor 22, Resolve 12 and Grit 16. He takes 26 Vigor damage: his Vigor drops to 0, the other 4 lower his Grit to 12, and he is Bloodied. Then he takes 14 Resolve damage: his Resolve drops to 0, the other 2 lower his Grit to 10, and he is Strained too.

## Damage

Every point of damage is:

- **Vigor** or **Resolve** (see [[Damage Types]])
- **Lethal**, **Nonlethal** or **Phantom** (tracked per dealer; see [[Phantom]])

Damage is **Lethal** unless an Action or effect says it is Nonlethal. Lethal and Nonlethal damage both lower your Health, and they never cancel or convert each other. Keep a note of how much of the Health you have lost was Nonlethal, and how much was Phantom.

**Damage reduced to 0.** Damage that a Resistance, an Immunity or another reduction takes to 0 is not taken: nothing that happens when you take damage happens. Its riders still happen (see [[Riders]]).

**Dealing and taking damage.** "When you **take** damage" happens with any damage you take: another creature's, your own, or damage with no creature behind it, such as a hazard's. "When you **deal** damage" happens only with damage you deal to another creature.

### Instances of Damage

An Action's damage can come in several **instances**: each part with its own pool and subtype is one instance. "[V] 1[W] + [Mod] + [R] 2d8 Ho" deals two: the weapon's damage with your Modifier (Vigor, the weapon's subtype), and 2d8 Holy (Resolve). Each [W] is its own instance (2[W] is two, see the [[Gear]] document), and extra damage from another effect is its own instance. Each target takes their own instances.

### Lethal and Nonlethal

A [Nonlethal] Action can deal Lethal damage by taking a Bane, and any other Action can deal Nonlethal damage by taking a Bane as well. A [[Save Actions|Save Action]] doesn't roll, so it switches the other way: every creature that makes their Save gains **1 Boon** on it. An Action with no roll and no Save switches at no cost, when you use it. A [[Lingering]], [[Hazardous Terrain]] and a [[Collision]] can't switch.

**Phantom damage.** **Phantom** damage (from a [[Phantom]] Action or marked **Phantom** on a damage line) is Nonlethal damage that can't be switched to Lethal or ordinary Nonlethal. It counts as Nonlethal damage for [[Going Down]], and an Action's [Phantom] trait never makes its own [[Overreach]] cost Phantom. When the creature that dealt it goes Down, you heal as much as the Phantom damage you took from them, and when the encounter ends, any that is left. It fills your Grit first, as any healing does, and can end Bloodied, Strained and Down (see [[Getting Back Up]]), but never revives a dead creature and never undoes Wounds or broken Held Magic. **A creature that is Down when the encounter ends stays Unconscious,** and wakes as any other Down creature does. Against a [[Minions|Minion]], ticks removed by Phantom damage are restored when the creature that dealt it goes Down or when the encounter ends, unless the Minion is dead.

## Going Down

When your Vigor, your Resolve and your Grit are all at 0, you are **Down**. Follow these steps in order:

1. **Your Nonlethal damage is equal to or higher than your full Grit** (the most Grit you can have, not what is left): choose to fall **Unconscious** or keep fighting as **Desperate**, with a [[Desperate|Check each turn]].
2. **Some Nonlethal damage, but less than your full Grit, and the damage that took you Down was Nonlethal** (no Lethal component in that blow): choose to fall **Unconscious** or keep fighting as **Desperate**.
3. **Otherwise** (no Nonlethal damage, or any Lethal component took you Down): check your **Dominant Damage** and become **Dying** or **Shattered**.

### Getting Back Up

When healing brings any of the three above 0, you are no longer Down: Desperate, Dying and Shattered end, and if you are Unconscious, you wake up at once.

### NPCs Going Down

When an NPC goes Down, they **die** if they have more Lethal damage, or fall **Unconscious** if they have more Nonlethal damage. If they are equal, the GM chooses.

Whether their Vigor or their Resolve ran out first changes nothing. An NPC who surrenders or flees does so because the GM decides it, never because a number reached 0.

### Dominant Damage

When you go Down, your **Dominant Damage** is the one that ran out first: Vigor if your Vigor reached 0 before your Resolve, Resolve if it was the other way round. One that rose above 0 and ran out again counts from the last time. If the same damage took both to 0, the creature that goes Down chooses.

You know which Dominant Damage a creature has if you perceive them (Hidden is enough).

- **Vigor** is dominant: you become **Dying**.
- **Resolve** is dominant: you become **Shattered**.

You stay Dying or Shattered even if your Dominant Damage changes later.

## Wounds and the Tables

Every result on the Dying or Shattered Table is a **Wound**. A Wound from the Dying Table is a **Body Wound**. A Wound from the Shattered Table is a **Mind Wound**.

**Roll:** 2d12 (no exploding dice) **− your Body** (Dying) or **Mind** (Shattered) **+ 1d6 per Wound of the same kind you already have** (Body Wounds for the Dying Table, Mind Wounds for the Shattered Table).

*Example:* a character with 3 Body and 1 Body Wound rolls 2d12 − 3 + 1d6 on the Dying Table.

| Result | Outcome |
|---|---|
| 4 or less | Something very minor |
| 5 to 8 | Something minor |
| 9 to 12 | Something minor |
| 13 to 16 | Something moderate |
| 17 to 20 | Something moderate |
| 21 to 23 | Something severe |
| 24 | Something severe |
| 25 to 26 | "Soft" death |
| 27 or more | Death |

> [!tbd]
> The entries of the Dying and Shattered Tables are placeholders.

## Rally Points

Each character begins with Rally Points equal to **your class's Rally value + 1**, and 1 more at each [[Stages|Stage]] after Stage 0 (Rally + 2 at Stage 1, + 3 at Stage 2, + 4 at Stage 3).

When a Rally Point is used, normally with Steel Yourself, the target heals **⌈their Health Pool ÷ 3⌉**.

**Heal.** When a creature **heals** a number, they get back that much Health: first any damage past 0, then **Grit**, up to its full value, then Vigor and Resolve, split as the creature chooses. If some of the Health they had lost was Nonlethal damage, they choose how much of the healing removes it. A heal to several creatures is rolled once: each of them heals that much.

While **Down** or **Unconscious**, you can't use Steel Yourself. Other Actions can still let you use Rally Points.

Completing a [[Sleep]] removes all of your Nonlethal damage: heal that much.

Only a [[Rest]] or a [[Rough Rest|rough Rest]] restores Rally Points: a Rest all of them, a rough Rest up to half your maximum. A Sleep alone does not, and a new encounter does not.

**NPCs** have no Rally Points.

## Guard

Some effects give you **Guard**, written with a value: **Guard 6**. When you take damage, your Guard takes it first (Vigor or Resolve damage alike), and only the rest reaches your Health. When a hit deals both, you choose which one your Guard, or a damage reduction, lowers first. Damage your Guard takes isn't damage you take: it lowers none of your Health, and it doesn't trigger anything that happens when you take damage. A [[Riders|rider]] on that damage still happens: a rider happens whatever damage is dealt.

- **The order:** [[Resistance, Weakness and Immunity|Resistance and Weakness]] first; then **halving** ("takes half"; the half taken is rounded up, see [[Rounding]]); then damage reductions; Guard takes what is left. Reductions from different effects add up, and each applies once to an Action's damage to that creature, after [[Resistance, Weakness and Immunity|Resistance]]. **Collision damage** from the same Action's Forced Movement is that Action's damage too, but a separate instance: a reduction applies to only one of the two, chosen when the Action's own damage would be dealt: reduce it now, or wait for the Collision, which may not come (the origin may not move the target). A Reaction that triggers when an Action "would damage" a creature can be used on either, the same way.
- Guard isn't Health: it can't be healed, and Rally Points don't restore it.
- It doesn't stack, even from different effects: if you gain Guard while you have some, keep the higher value.
- It ends at the end of the encounter (see [[End of Encounter]]).

> [!example]
> Zack has Guard 6 and takes 8 Vigor damage: his Guard takes 6 and ends, and he takes 2 Vigor damage.

### Ignoring Guard

Damage that **ignores Guard** isn't taken by your Guard: all of it reaches your Health, and your Guard stays as it is.

Damage that **ignores a number of Guard** ("ignores 3 Guard") counts your Guard as that much lower for that damage, to a minimum of 0. Your Guard takes only what it would at that lower value, and loses only that.

> [!example]
> Dave has Guard 5 and takes 9 Vigor damage that ignores 3 Guard. His Guard counts as 2: it takes 2 and drops to 3, and he takes 7 Vigor damage.


## Recovery

There are three ways to recover: a [[Sleep]], a [[Rest]] in a safe place and, far from one, a [[Rough Rest|rough Rest]].

### Sleep

**Sleep** is 8 hours of non-strenuous activity, such as sleeping or keeping a quiet watch. While you are actually asleep you are [[Unconscious]]: you sense nothing, and whoever keeps watch is the one who notices an ambush. You can complete a Sleep at most once every 16 hours. Completing a Sleep **removes all of your Nonlethal damage** and lets you use your Daily Actions again.

If you go 24 hours without completing a Sleep, you are **[[Exhausted]] 1**. The value increases by 1 for every further 24 hours without one.

Completing a Sleep first reduces your Exhausted value by 2, and then you heal.

### Rest

To complete a **Rest**, a character spends a day (24 hours) resting in a safe place. A Rest includes a [[Sleep]].

A **safe place** is a place where you are sure you can rest safely, such as a town; the wilderness, where a beast could show up at any moment, is not one. The GM decides.

When you complete a Rest, you remove all the damage you took and you regain all your Rally Points. If you have Wounds, roll a Body Check for your Body Wounds and a Mind Check for your Mind Wounds. Each check removes Wounds of its own type only (Body Check → Body Wounds; Mind Check → Mind Wounds).

| Roll | Result |
|---|---|
| **Tier 1** | You remove 1 Wound. |
| **Tier 2** | You remove 2 Wounds. |
| **Tier 3** | You remove 3 Wounds. |

### Rough Rest

Far from anywhere safe, the party can take a **rough Rest** instead: a day (24 hours) anywhere it can stay **undisturbed** the whole time, such as a sealed cavern or an empty wasteland. The GM decides whether a place can stay undisturbed. A rough Rest includes a [[Sleep]]. When you complete one:

- you remove all the damage you took;
- your Rally Points come back **up to half** your maximum (rounded down), if they are lower;
- you remove **no Wounds**;
- the party's [[Momentum]] is cleared, as on a Rest.

**If anything disturbs it, a rough Rest gives nothing** (the Sleep in it still counts if it was completed).

> [!example]
> Nick's party is three days from the nearest town, and he has 1 Rally Point left of his 6. They wall themselves into a dry cave and nothing finds them: after the rough Rest he has 3 Rally Points, no damage, and the Body Wound he took yesterday. A second rough Rest the next day would give him nothing more (he is already at half); only a Rest in a safe place heals that Wound.

## Health States

### Bloodied

You are Bloodied while your Vigor is at 0. While you are Bloodied, your body falters: your **Speed** is lowered by 1 (to a minimum of 1).

### Strained

You are Strained while your Resolve is at 0. While you are Strained, your mind frays: each Action you spend [[Surge]] on costs **1 more Surge**. It is 1 more for the whole Action, however many [[Overcast]] stretches you buy, and an Action you spend no Surge on stays free of it.

Bloodied and Strained end as soon as healing brings that number above 0: your Speed and your Surge costs go back at once. Actions and features use them too: a card's **Bloodied** and **Strained** lines (see [[Effect Timing]]), or "when an ally becomes Bloodied".

Every creature knows whether a creature they perceive is Bloodied or Strained: the GM says so when an NPC becomes either.

### Breaking Point

The first time in an encounter that you become Bloodied, your body gives way: you fall **[[Prone]]**. The first time in an encounter that you become Strained, your mind slips: you are **[[Dazed]] 1**.

- It happens once the whole Action that dealt the damage is resolved.
- It doesn't happen if that damage took you Down, if you dealt it to yourself, or if you are a [[Minions|Minion]]. That time doesn't count as your first.
- **Hurting yourself only delays it.** If your own damage made you Bloodied, it happens the next time you take Vigor damage from anything else while you are still Bloodied. If your own damage made you Strained, the next Resolve damage does the same.

> [!example]
> Lana's own spell takes her Resolve to 0. She is Strained, but not Dazed. A goblin then deals 3 Resolve damage to her, which lowers her Grit: now she is Dazed 1.
- If one Action makes you both, both happen.

### Desperate

You are **Down** and still fighting. You are [[Slowed]] 1, or increase your Slowed value by 1 (to a maximum of 3), while Desperate.

- **If you take any Lethal damage,** check your Dominant Damage and become **Dying** or **Shattered** instead of Desperate.
- **If Nonlethal damage takes your total to your full Grit or higher,** choose again: fall Unconscious, or keep fighting. That damage asks for no Check.
- **While your Nonlethal damage is equal to or higher than your full Grit,** make a Check at the end of each of your turns, and whenever you take more Nonlethal damage: a Body Check if your Dominant Damage is Vigor, a Mind Check if it is Resolve. After the Check, you may choose to fall Unconscious.

| Roll | Result |
|---|---|
| **Tier 1** | You fall **Unconscious**. |
| **Tier 2** | No effect. |
| **Tier 3** | No effect. |

*Example:* Drak has 22 Vigor, 16 Grit and 12 Resolve. Swords have dealt him 28 Lethal Vigor damage, and a spell 12 Lethal Resolve damage: he has 10 Grit left.

1. A club deals him 10 Nonlethal Vigor damage. He goes Down with 10 Nonlethal damage, less than his full Grit of 16, and fights on as **Desperate**.
2. The club deals him 6 more. His Nonlethal damage is now 16, his full Grit. He chooses to keep fighting.
3. At the end of his turn he makes a Body Check, as Vigor is his Dominant Damage. On a Tier 1 he falls **Unconscious**; he rolls a Tier 2 and stands.
4. A sword deals him 5 Lethal damage. He is now **Dying** instead of Desperate, and rolls on the Dying Table.

### Dying

You are [[Slowed]] 1, or increase your Slowed value by 1 (to a maximum of 3), while Dying.

When you become Dying for the first time in an encounter, roll on the Dying Table. Then choose to **collapse** or **keep fighting**. If you become Dying again in the same encounter, don't roll: choose to collapse or keep fighting.

**If you collapse,** you are **Unconscious**. At the end of each of your turns, make a Body Check:

| Roll | Result |
|---|---|
| **Tier 1** | Roll on the Dying Table. |
| **Tier 2** | No effect. |
| **Tier 3** | You stabilize: you are no longer Dying, but you stay Unconscious. |

**If you keep fighting,** at the end of each of your turns, make a Body Check:

| Roll | Result |
|---|---|
| **Tier 1** | Roll on the Dying Table. |
| **Tier 2** | No effect. |
| **Tier 3** | No effect. |

After this check, you may choose to stop fighting and fall Unconscious.

If you take damage while you keep fighting, make a Body Check if it was Vigor damage, or a Mind Check if it was Resolve damage. If one Action or effect deals you both, make one Check, for the higher damage; on a tie, you choose which:

| Roll | Result |
|---|---|
| **Tier 1** | Roll on the Dying Table. |
| **Tier 2** | Roll on the Dying Table. |
| **Tier 3** | No effect. |

After the check, you may choose to collapse and fall Unconscious.

### Shattered

Shattered works as [[Dying]], with three changes: you roll on the Shattered Table, the Check at the end of each of your turns is a Mind Check, and collapsing is called giving up.

### Unconscious

- You can't take Actions, you are **Prone**, and you drop everything you hold. When you wake, you are still Prone.
- You can't be [[Engaged]], and you threaten no one (see [[Flanking]]).
- While Unconscious, every creature is [[Senses|Unsensed]] to you.
- If you are Down in an encounter, your place in the turn order moves (see [[Initiative]]).
- All your [[Rolls]] are **Doomed**, whatever the Attribute. The only exceptions are the Checks you roll each turn while Dying (Body) or Shattered (Mind); those are not Doomed.
- Unless you are Down, a creature can wake you with the Interact Action.
- **A sleeping creature is Unconscious** (keeping a quiet watch isn't sleeping). They also wake when they take damage, or at a noise the GM judges loud enough. A creature that is Down doesn't wake this way.
- **Down and Unconscious, and neither Dying nor Shattered:** after 1 hour you wake up, and you have 1 Health: 1 Grit.
- If you take damage while you are both Unconscious and Down, you roll once on the Dying or Shattered Table, even if you already rolled in this encounter, and you stay Unconscious. If you aren't Dying or Shattered, check your Dominant Damage first and become one of them. An NPC doesn't roll: [[NPCs Going Down]] decides again.

An Unconscious creature isn't a threat, so creatures normally don't attack them, even mindless ones (some very cruel creatures might). A creature that keeps fighting while Dying or Shattered is still a threat, and is attacked like anyone else.
