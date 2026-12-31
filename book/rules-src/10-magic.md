<!-- part: Part IV: Magic -->
# Chapter 10: Magic

> [!note]
> **A playtest trial.** Only Circle 1 magic has been played. The spells written so far are placeholders, made to test these rules.

## Spells

A **spell** is an Action with the **Spell** trait. It has a **Path**, what its magic is made of, and a **School**, what its magic does. Its bar writes both with the **[[Affinity]]** it needs in each, before its Frequency and cost: **Fire 1 • Evocation 1 · Round · 2 AP**. To **cast** a spell is to use its Action. A [Divine] or [Magical] Action without the Spell trait is not a spell.

You can cast a spell you know when your Affinity in its Path and your Affinity in its School are at least the ones it writes. When a spell writes more than one Path or more than one School, you need every Affinity it writes, and it is a spell of each of them.

A spell that rolls uses your Power Modifier, and its Save DC is your Power DC (see [[Save Actions]]). It deals the damage its card writes (see [[Damage on a Card]]).

### Paths

There are eight Paths.

| Path | It is |
|---|---|
| **Fire** | flame, heat, rage |
| **Air** | wind, storm, lightning |
| **Water** | water, ice, cold |
| **Earth** | stone, metal, weight |
| **Astral** | magic itself, the stars, the will, fate |
| **Death** | death, decay, darkness, the dead |
| **Nature** | life, growth, beasts, poison |
| **Veil** | illusion, dreams, emotion, luck |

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

Your class, or a Talent, **opens** Paths and Schools for you, at Affinity 1 each.

**You know one spell for each point of Affinity you have,** in Paths and Schools together: with Fire 2 and Evocation 1, you know three. Each time an Affinity rises, choose a spell whose Affinities you meet; if there is none, the choice waits until there is one. Spells a class or a feature gives you by name, such as an [[Innate]] spell, don't count toward this number. Neither do [[Out-of-Combat Spells]]: a feature gives you those, and this choice can't be one.

> [!tbd]
> There is no way yet to replace a spell you know.

### Affinity

Your **Affinity** in a Path or a School is a number from 1 to 6. You have none in a Path or a School you haven't opened. Affinity decides which spells you can cast and how far you can stretch them (see [[Overcast]]). It never adds to a roll or a DC.

An Affinity rises with **[[Mastery]]**. You have a Mastery with each Path and each School you have opened, starting at 0, and it gains its points as a weapon's does.

| Mastery | 10 | 20 | 30 | 45 | 60 |
|---|---|---|---|---|---|
| **Affinity** | 2 | 3 | 4 | 5 | 6 |

### Circle

A spell's **Circle** is the higher of the Path and School numbers it writes, and [[Overcast|Heighten]] can raise it for one casting. Rules that compare spells, such as [[Counter]], use the Circle. Magic that isn't a spell counts as Circle 1.

**The Circle doesn't tell you whether you can cast the spell:** you need every Affinity it writes.

> [!example]
> A spell that writes Fire 2 • Evocation 1 is a Circle 2 spell. Lana has Fire 1 and Evocation 2: she can't cast it, because it needs Fire 2. With Fire 2 and Evocation 1, she could.

### Innate

A spell with the **Innate** trait can be cast without its Affinities. It is still a spell of its Path and its School, and stretching it still needs Affinities above the ones it writes. The class or the feature that gives it says when you have it.

## Casting

**Hands and voice.** Every spell has the **[[Handle]]** and **[[Incanted]]** traits unless [[Subtle]] removes them: you need a free hand and you must be able to speak.

**A casting is noticed.** Every creature that can perceive you knows that you are casting, and on whom. The same goes for a spell with an Area or with no target. **Subtle** hides the casting; whatever the spell does can still be seen.

**Knowing the spell.** When you notice a casting, you know the spell's Path if your Affinity in it is at least the casting's, and its School the same way. If you meet every Affinity, you know which spell it is. This takes no roll and no Action. Noticing a casting doesn't let you stop it: only an Action or a Talent that says so does.

### Spells and Range

A spell follows the rules for [Ranged] Actions (Doomed while [[Engaged]], the Prone target's Bane) only when its card has the Ranged trait. A spell without Ranged or Melee is cast freely while you are Engaged. Neither needs a weapon.

**Range bands.** Some spells print their Distance in three numbers, as a ranged weapon does: **Distance: 6 / 12 / 18 sq.** is a normal range of 6, a far range of 12 (1 Bane) and a maximum range of 18 (2 Banes) (see [[Weapon Range]]). A spell that prints one number has only a normal range. On a [Ranged] Save spell, those Banes become Boons on the target's Save (1 Boon at far range, 2 Boons at maximum range).

## Surge

Every PC has **Surge**; spells and some Talents spend it.

- **Start:** you start every encounter with Surge equal to your Escalation (see [[Escalation]]). Medium and Heavy armor raise the Surge cost of spells (see [[Armor Categories and Drawbacks]]).
- **Gaining:** at the start of every round after the first, if you aren't Unconscious, you gain 1 Surge. You also gain 1 whenever a Critical or any other effect raises your Escalation; a raise that does nothing because your Escalation is already 6 gives none.
- **Spending:** spending Surge doesn't lower your Escalation. An Action that costs Surge writes the cost beside its AP or Reaction cost ("2 AP · 1 Surge", "1R · 1 Surge", "0R · 1 Surge"), and each spell stretch has its own (see [[Overcast]]).
- **The end:** your encounter Surge is gone when the encounter ends (outside an encounter, see [[Magic Outside an Encounter]]).

**Zenith spells.** A spell with the **Encounter Zenith** or **Daily Zenith** Frequency spends one of your [[Zenith]] uses of that kind. A Zenith spell may also print a Surge cost beside its AP, and you still pay Surge to [[Overcast]] it.

**An NPC that casts spells** has no Escalation. Unless their entry says otherwise, they start an encounter with 1 Surge and gain 1 at the start of every round after the first.

## Overcast

With Affinities above the ones a spell writes, you can cast a stronger version of it. Its **Overcast** line lists what you can buy, and each thing you buy is a **stretch**. You choose your stretches when you cast the spell, before any roll.

- **Carry** (1 Surge): +2 squares to the spell's Distance, in every range band it has.
- **Echo** (1 Surge): +1 round to every duration the spell writes in rounds.
- **Safe** (1 Surge): its damage, a [[Lingering]] included, affects only your enemies. Its other effects (terrain, other conditions, movement) still affect every creature. A card can also have Safe without a cost.
- **Heighten** (1 Surge): this casting's number in its Path or its School (your choice) counts as up to **2 higher**, never above your Affinity in it. This can raise the casting's [[Circle]]. Any spell can use Heighten even if its Overcast line doesn't list it.
- **A spell's own stretches** write their price: "**+2 Surge:** ...". A stretch that writes **each** ("**+1 Surge each:** ...") can be bought more than once, with a spare Affinity and its Surge each time.

**Each stretch needs 1 Affinity of its own above what the spell writes:** in its School for Carry, Echo and Safe, in its Path for the spell's own stretches, and in the chosen Path or School for Heighten. When the spell writes several Paths or Schools, 1 Affinity above in any of them will do. You can buy Carry, Echo or Heighten more than once, with 1 more Affinity and 1 Surge each time.

**The most you can spend.** In one casting, you can spend Surge on stretches up to your **Escalation minus 1**. The cost printed beside the spell's AP doesn't count. An NPC uses the number of the round in place of their Escalation.

> [!example]
> Lana has Fire 2 and Evocation 2 and casts [[Fire Bolt]] (Fire 1 • Evocation 1). She has 1 Affinity to spare in each: one for Carry, and one for the bolt's own stretch, a splash on a nearby creature. Each costs 1 Surge. At Escalation 3 she can spend 2 on stretches, so she buys both. At Escalation 2 she would have to choose.

### Counter

**Counter** is a comparison, not an effect: the card says what happens. You can Counter a spell or magical effect when your spell's [[Circle]] is at least its Circle, with the Heighten each of them used. If a card names a Path or a School for each side, such as **Counter (Water vs. Fire)**, compare only those: your spell's Water with their spell's Fire.

**Reaching up.** You can try to Counter a spell whose Circle is 1 higher than yours, after Heighten. The roll is [[Favored and Doomed Rolls|Doomed]], and a Tier 3 counts as a Tier 2. When the gap is bigger, or your card makes no roll, you can't try.

When you could react to a casting with a Reaction that Counters, you learn whether you can Counter it or reach up to it, and how much Heighten you need, even if you don't know the spell. If you can do neither, you can't use the Reaction.

> [!example]
> An enemy casts a Circle 2 spell. Lana's Eclipse is Circle 1, and she has no Affinity to spare for Heighten. She can still try: her roll is Doomed. With 1 more Affinity and 1 Surge she could Heighten Eclipse to Circle 2 and roll as usual.

## Overreach

A few spells have an **Overreach** line: something more, for a price. You can use it once in a casting, and you choose to before any roll. The line writes the whole price, usually exploding Nonlethal Resolve damage.

You pay after the casting and every Reaction to it are resolved, even if the spell did nothing. This damage ignores [[Guard]], and nothing reduces it. If it makes you Strained, the spell you just cast isn't ended by it.

## Held Magic

[Woven] and [Sustained] spells stay only while you **hold** them. On a card, **while woven** and **while sustained** mean while you hold that spell.

- **Woven.** You can hold one [Woven] spell at a time: casting another ends the first. It lasts as long as its card says, or until the encounter ends if it doesn't say.
- **Sustained.** A [Sustained] spell lasts 1 round. On each of your turns after the one you cast it in, you can pay **1 AP**, once, to make it last 1 more round. You can pay at any point of the turn, or with the AP you regain at its end (see [[Action Points]]): if you still haven't paid then, the spell ends, whatever rounds it has left. Paying is not an Action. You can hold as many [Sustained] spells as you can pay for.

**Every spell you hold ends** when you become Bloodied or Strained, when you go Down, and when the encounter ends. You can also end one on your turn, for 0 AP.

> [!example]
> Victor casts a [Sustained] spell on his turn. On his next turn he spends his 4 AP on other Actions. At its end he regains 4 AP and pays 1 for the spell, so it holds for another round and he has 3 AP left for his Reactions and his next turn.

## Summons

A **summon** is a creature that one of your spells brings to fight for you. The summon's spell is [Sustained], and you can have one summon at a time: casting another ends the first.

- **What they are:** a [[Minions|Minion]] of your Stage, with 3 AP and no Reactions. When you complete a [[Rest]], you choose what they are like from the spell's Path's options.
- **Their turn:** they take their own turn right after yours, and roll no Initiative.
- **What they can't do:** Flank, summon, be healed or use Rally Points. They can have [[Guard]].
- **They fight beside you like any ally.** They never count for Escalation, Mastery, Momentum, or any rule that counts creatures going Down or becoming Bloodied or Strained.

> [!tbd]
> No summon is written yet: not the spells, the options or the Minions of the later Stages. Two points are open: whether the summon acts on the turn you cast the spell, and what happens to the summon's turn when you swap Initiative.

## Magic Outside an Encounter

A spell that isn't an **Out-of-Combat Spell** can't be cast outside an encounter, and an Out-of-Combat Spell can't be cast during an encounter. Only Out-of-Combat Spells and **Small Magic** work outside an encounter.

### Qualifying and Casting

An Out-of-Combat Spell prints **one Path or one School** with its minimum Affinity (such as **Fire 1** or **Abjuration 1**), or both. You can cast an Out-of-Combat Spell you know whose Affinity you meet; a Kineticist's open Gates let them cast Out-of-Combat Spells of those Paths without meeting School requirements and without an active Gate. A **Lost** Out-of-Combat Spell can't be chosen at level-up: the GM hands it out as a discovery or reward. Casting outside an encounter never grants [[Mastery]].

Casting takes **10 minutes** unless the card says otherwise. A casting is noticed unless it has [[Subtle]]. Any skill Check called for by an Out-of-Combat Spell is always **rolled** (never Routine), and a failed Check follows [[Trying Again]].

### Surge Outside an Encounter

Outside an encounter, you have an out-of-combat Surge pool equal to your party's **[[Momentum]]** (0 to 4). It refills to your Momentum whenever the party overcomes an encounter or scene that would grant Momentum (even if Momentum is already 4), and when Momentum falls below the Surge you hold, you lose the difference.

An Out-of-Combat Spell prints its Surge cost (0 to 3); armor drawbacks don't apply outside an encounter, and Surge is spent whether a Check succeeds or fails. Out-of-Combat Spells have no Overcast ladders: a printed **+N Surge** option costs only that Surge (no spare Affinity needed), while a line that prints a higher Affinity unlocks once you meet it.

### One Lasting Spell

You can maintain at most **one lasting Out-of-Combat Spell** at a time: casting a second lasting one ends the first, unless a spell says its effect stays permanently. A lasting Out-of-Combat Spell is not Held Magic (it doesn't end when an encounter starts or ends, when you cast a [Woven] spell, or when you become Bloodied, Strained, or Down).

When an encounter starts, a lasting Out-of-Combat Spell keeps its light, the breathing it gives and the objects it made or moved. It gives no Boon, Bane, Guard, Cover, Wall or terrain, and it stops no creature's movement. No Out-of-Combat Spell makes a [[Rest]] safe by itself.

### Small Magic

Every Path you have opened gives you its **Small Magic** at no cost for roleplay. Small Magic is flavor only: it never grants a Boon, replaces a Check, distracts a wary creature, or affects an encounter. Any light it makes is cosmetic only (enough to read a page in your hand; it never creates Bright or Dim light on the map or lifts Darkness, Obscured, or Hidden).

| Path | Small Magic |
|---|---|
| **Fire** | Light or snuff a candle or tinder, warm a cup, send up sparks. |
| **Air** | Stir a breeze, dry a cloak, carry a whisper across a quiet room. |
| **Water** | Chill or clean a cup of water, freeze a thimble of ice, shake rain from your gear. |
| **Earth** | Dust off boots, leave a chalk mark on stone, lift a pebble to your hand. |
| **Astral** | Trace a faint glowing sign in the air, make ink dry instantly, set a coin slowly spinning. |
| **Death** | Dim a nearby candle, chill the air in your square, preserve a cut flower or scrap of meat for a day. |
| **Nature** | Open a bud, coax a fallen leaf green again, scent the air with herbs or pine. |
| **Veil** | Shift the color of a ribbon or sleeve, hum a faint phantom note, conjure a palm-sized illusion that vanishes on touch. |

### Out-of-Combat Spells

@@CARD:Camp Alarm@@

@@CARD:Ember Hearth@@

@@CARD:Tide's Breath@@

@@CARD:Thistledown@@

@@CARD:Lodestone Anchor@@

@@CARD:Briar-Weave@@

@@CARD:Waymark@@

@@CARD:Shadow-Curtain@@

@@CARD:Phantom Prop@@

@@CARD:Makeshift Gear@@

@@CARD:Light-Stone@@

@@CARD:Searing-Etch@@

@@CARD:Resin & Slick@@

@@CARD:Mind-Slate@@

## The First Spells

Any caster who meets their Affinities can choose these. A class's own spells are in its document.

@@CARD:Fire Bolt@@

@@CARD:Burning Ground@@

@@CARD:Backdraft@@

@@CARD:Cinder Stride@@

@@CARD:Fault Line@@

@@CARD:Stonebind Grit@@

@@CARD:Heat Shimmer@@

@@CARD:Mind Needle@@

@@CARD:Crooked Step@@

@@CARD:Borrowed Pace@@

@@CARD:Frays of Sleep@@

@@CARD:Hoarfrost@@

@@CARD:Shatter Spear@@

@@CARD:Flash Flood@@

@@CARD:Rime Barrier@@

@@CARD:Brittle Frost@@

@@CARD:Twin Sigils@@

@@CARD:Earth Uppercut@@

@@CARD:Phantom Double@@

@@CARD:Hollow Siphon@@

@@CARD:Wind Ward@@

@@CARD:Root Anchor@@

@@CARD:Briar Snare@@

@@CARD:Slipstream@@

@@CARD:Veil Wall@@

@@CARD:Arc Lightning@@

@@CARD:Grave Toll@@

@@CARD:False Omen@@

@@CARD:Stone Aegis@@

@@CARD:Eclipse@@

@@CARD:Death's Reprieve@@

@@CARD:Mirror Flicker@@
