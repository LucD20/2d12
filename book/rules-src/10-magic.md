<!-- part: Part IV: Magic -->
# Chapter 10: Magic

> [!note]
> **A playtest trial.** Only magic at rank 1 has been played. The spells written so far are placeholders, made to test these rules.

## Spells

A **spell** is an Action with the **Spell** trait. It has a **Path**, what its magic is made of, and a **School**, what its magic does. Its bar writes both with the **ranks** it needs, before its Frequency and cost: **Fire 1 • Evocation 1 · Round · 2 AP**. To **cast** a spell is to use its Action. A [Divine] or [Magical] Action without the Spell trait, such as the Paladin's, is not a spell.

You can cast a spell you know when your rank in its Path and your rank in its School are at least the ones it writes. A rare spell writes more than one Path or more than one School: you need every rank it writes, and it is a spell of each of them.

A spell that rolls uses your Power Modifier, and its Save DC is your Power DC (see [[Save Actions]]). It deals the damage its card writes (see [[Damage on a Card]]).

### Paths

There are eight Paths. Each has a usual damage subtype, but a spell can deal another when it says so.

| Path | It is | Its usual damage |
|---|---|---|
| **Fire** | flame, heat, rage | Fire |
| **Air** | wind, storm, lightning | Electricity, Thunder |
| **Water** | water, ice, cold | Cold |
| **Earth** | stone, metal, weight | Blunt, Slash, Pierce |
| **Astral** | magic itself, the stars, the will, fate | Force, Psychic |
| **Death** | death, decay, darkness, the dead | Unholy |
| **Nature** | life, growth, beasts, poison | Poison (not written yet), Pierce |
| **Glamour** | illusion, dreams, emotion, luck | false damage (not written yet) |

> [!tbd]
> Nature's Poison subtype and Glamour's false damage are decided but not written: they come with their first spells. Glamour may get another name.

### Schools

There are six Schools.

| School | What its magic does |
|---|---|
| **Conjuration** | brings a creature or a thing |
| **Abjuration** | answers or stops something |
| **Enchantment** | stays, held by its caster |
| **Evocation** | deals damage |
| **Alteration** | changes a body or the ground |
| **Thaumaturgy** | works on a mind or the senses |

## Getting Magic

Your class, or a Talent, **opens** Paths and Schools for you, at rank 1 each, and says how many spells you know. You choose spells whose ranks you meet.

> [!tbd]
> How many spells a caster knows is being set with the classes: the plan is 1 + the rank of your Path. There is no way yet to replace a spell you know. The Talents that open a Path or a School are not written yet.

### Ranks

Your **rank** in a Path or a School is a number from 1 to 6. You have none in a Path or a School you haven't opened. A rank decides which spells you can cast and how far you can stretch them (see [[Overcast]]). It never adds to a roll or a DC. A Talent can open a Path or a School, or give you a spell, but it never raises a rank.

A rank rises with **[[Mastery]]**. You have a Mastery with each Path and each School you have opened, starting at 0, and it gains its points as a weapon's does.

| Mastery | 10 | 20 | 30 | 45 | 60 |
|---|---|---|---|---|---|
| **Rank** | 2 | 3 | 4 | 5 | 6 |

### Innate

A spell with the **Innate** trait can be cast without its ranks. It is still a spell of its Path and its School, and stretching it still needs ranks above the ones it writes. The class or the feature that gives it says when you have it.

## Casting

**Hands and voice.** Every spell has the **[[Handle]]** and **[[Incanted]]** traits unless [[Subtle]] removes them: you need a free hand and you must be able to speak.

**A casting is noticed.** Every creature that can perceive you knows that you are casting, and on whom. **Subtle** hides the casting; whatever the spell does can still be seen.

**Knowing the spell.** When you notice a casting, you know the spell's Path if your rank in it is at least the one the spell writes, and its School the same way. If you meet every rank, you know which spell it is. This takes no roll and no Action. Noticing a casting doesn't let you stop it: only an Action or a Talent that says so does.

### Spells and Range

A spell follows the rules for [Ranged] Actions (Doomed while [[Engaged]], the Prone target's Bane) only when its card has the Ranged trait. A spell without Ranged or Melee is cast freely while you are Engaged. Neither needs a weapon.

**Range bands.** A spell meant to reach far prints its Distance in three numbers, as a ranged weapon does: **Distance: 6 / 12 / 18 sq.** is a normal range of 6, a far range of 12 (1 Bane) and a maximum range of 18 (2 Banes) (see [[Weapon Range]]). A spell that prints one number has only a normal range. The bands matter only on a [Ranged] spell; on a [Ranged] Save spell, those Banes become Boons on the target's Save (1 Boon at far range, 2 Boons at maximum range).

## Surge

**Surge** is what your magic feeds on as a fight rises. Every PC has it, but only spells spend it for now.

- **Start:** you start every encounter with Surge equal to your Escalation (see [[Escalation]]). Medium and Heavy armor lower it (see [[Armor Categories and Drawbacks]]).
- **Gaining:** at the start of every round after the first, if you aren't Unconscious, you gain 1 Surge. You also gain 1 whenever a Critical, your class's hook or any other effect raises your Escalation; a raise that does nothing because your Escalation is already 6 gives none.
- **Spending:** spending Surge doesn't lower your Escalation. Most spells cost none. A stronger spell writes its cost beside its AP ("2 AP · 1 Surge"), and each stretch has its own (see [[Overcast]]).
- **The end:** your Surge is gone when the encounter ends (see [[Magic Outside an Encounter]] for what you have then).

**An NPC that casts spells** has no Escalation. Unless its entry says otherwise, it starts an encounter with 1 Surge and gains 1 at the start of every round after the first.

> [!tbd]
> Encounter and Daily spells will share their uses under one name, the Zenith. How many uses each Stage gives, and whether these spells also cost Surge, is not decided.

## Overcast

With ranks above the ones a spell writes, you can cast a stronger version of it. Its **Overcast** line lists what you can buy, and each thing you buy is a **stretch**. You choose your stretches when you cast the spell, before any roll.

- **Carry** (1 Surge): +2 squares to the spell's Distance, in every range band it has.
- **Echo** (1 Surge): +1 round to its duration.
- **Safe** (1 Surge): its damage affects only your enemies. Its other effects (terrain, conditions, movement) still affect every creature. A card can also have Safe without a cost.
- **A spell's own stretches** write their price: "**+2 Surge:** ...".

**Each stretch needs a rank of its own above the spell's:** in its School for Carry, Echo and Safe, in its Path for the spell's own stretches. When the spell writes several Paths or Schools, a rank above in any of them will do. You can buy Carry or Echo more than once, with a rank and 1 Surge each time.

**The most you can spend.** In one casting, you can spend Surge on stretches up to your **Escalation minus 1**. The cost printed beside the spell's AP doesn't count. An NPC uses the number of the round in place of its Escalation.

> [!example]
> Lana has Fire 2 and Evocation 2 and casts [[Fire Bolt]] (Fire 1 • Evocation 1). She has one rank to spare in each: one for Carry, and one for the bolt's own stretch, a second target. Each costs 1 Surge. At Escalation 3 she can spend 2 on stretches, so she buys both. At Escalation 2 she would have to choose.

## Overreach

A few spells have an **Overreach** line: something more, at a price you pay with your own body. You can use it once in a casting, and you choose to before any roll. The line writes the whole price, usually exploding Nonlethal Resolve damage.

You pay after the casting and every Reaction to it are resolved, even if the spell did nothing. This damage ignores [[Guard]], and nothing reduces it.

> [!tbd]
> No spell with an Overreach line is written yet.

## Held Magic

Some spells stay only while you hold them.

- **Woven.** You can hold one [Woven] spell at a time: casting another ends the first. It lasts as long as its card says, or until the encounter ends if it doesn't say.
- **Sustained.** A [Sustained] spell lasts 1 round. On each of your turns after the one you cast it in, you can pay **1 AP**, once, to make it last 1 more round. You can pay at any point of the turn, or with the AP you regain at its end (see [[Action Points]]): the spell ends only if you still haven't paid then. Paying is not an Action. You can hold as many [Sustained] spells as you can pay for.

**Every spell you hold ends** when you become Bloodied or Strained, when you go Down, when you choose to end it, and when the encounter ends.

> [!example]
> Victor casts a [Sustained] spell on his turn. On his next turn he spends his 4 AP on other Actions. At its end he regains 4 AP and pays 1 for the spell, so it holds for another round and he has 3 AP left for his Reactions and his next turn.

## Summons

Each Path has one spell that brings a creature to fight for you, your **summon**. Its spell is [Sustained], and you can have one summon at a time: casting another ends the first.

- **What it is:** a [[Minions|Minion]] of your Stage, with 3 AP and no Reactions. When you complete a [[Rest]], you choose what it is like from its Path's options.
- **Its turn:** it takes its own turn right after yours, and rolls no Initiative.
- **What it can't do:** Flank, summon, be healed or use Rally Points. It can have [[Guard]].
- **It fights beside you like any ally.** It never counts for Escalation, Mastery, Momentum, or any rule that counts creatures going Down or becoming Bloodied or Strained.

> [!tbd]
> No summon is written yet: not the spells, the options or the Minions of the later Stages. Two points are open: whether it acts on the turn you cast it, and what happens to its turn when you swap Initiative.

## Magic Outside an Encounter

**Magic opens a way.** It never does what a skill does, and it gives no bonus to a Check. Whoever is best suited makes the Check that follows (see [[Chapter 11]]).

**Your spells.** A spell that lasts for turns, for rounds or until the encounter ends doesn't work outside an encounter. Any other spell does, at its usual Surge cost.

**Your Surge.** Outside an encounter, your Surge is equal to your party's [[Momentum]]. What you spend comes back when the party gains Momentum, or would gain it but already has 4. When Momentum drops below the Surge you have, your Surge drops to it. Your Escalation doesn't limit what you spend on stretches here.

> [!tbd]
> Spells made for use outside an encounter, and the small free magic of each Path, are not written yet.

## The Limits of Magic

A spell goes past one of these only when its card says so.

- **Magic doesn't restore Health.** It can give [[Guard]].
- **Magic doesn't take a whole turn** from a PC, a Standard or an Elite.

> [!tbd]
> Spells that remove Wounds come with the finished Wounds tables. Bringing back the dead will exist, with extreme limits.

## The First Spells

Any caster who meets their ranks can choose these. A class's own spells are in its document.

@@CARD:Fire Bolt@@

@@CARD:Burning Ground@@

@@CARD:Cinder Stride@@

@@CARD:Fault Line@@

@@CARD:Stonebind Grit@@

@@CARD:Heat Shimmer@@

@@CARD:Mind Needle@@

@@CARD:Crooked Step@@

@@CARD:Borrowed Pace@@

@@CARD:Frays of Sleep@@
