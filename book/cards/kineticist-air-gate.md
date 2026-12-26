# The Kineticist's Air Gate: the record

> **PAUSED (Lucas, 2026-12-25): "save them for later, i wasnt able to work on them like i wanted".** He wants to work on these cards himself before anything is applied. Nothing here is in the book or Foundry, and the wording below isn't approved. Level 1 only. The Water Gate isn't started.

## Pick up here

1. Go over the cards below with Lucas, one at a time. The ideas he liked: Thunderhead, Gale Road, Pinwheel, the blast. The words are Claude's.
2. He hasn't chosen the second Air spell (Eye of the Storm is Claude's pick; two others are below).
3. Once he approves: the Line's width goes in Chapter 3 (it replaces the "Lines wider than 1 square" note), the cards in `cards/stage0/kineticist.json` and Chapter 20, then Foundry.
4. The same cards as data, for the Ruler: `book/playtests/playtest-drafts/air-gate.json`. Change both together.

**The Gate in a line:** stand in the crowd, turn it, then blow it away.

## The cards as they stand

### Elemental Blast (Air)

At-will · 1 AP · [Kineticist, Power, Strike]

*You snap your fingers at a foe and lightning cracks across the gap.*

Distance: 3 sq. · Target: One creature

- **Requirement:** Your Air Gate is active.
- **Attack:** Power vs. Armor Defense
- **Tier 1:** [V] 1d4! El.
- **Tier 2:** [V] 1d6! El.
- **Tier 3:** [V] 1d10! El; one other enemy of your choice within 2 sq. of the target, that the target has Line of Effect to (you don't need it), takes [V] 1d4! El. The spark has no roll and no Tier.
- **Critical:** [V] 1d8! El.

### Thunderhead

Passive · [Kineticist, Magical]

*Sparks crawl over your skin and wait for a blade to touch them.*

- **Passive:** While your **Air Gate** is active, when an enemy damages you with a [Melee, Strike] Action, it takes [V] 2 El (once per Action).

### Gale Road

Encounter · 1 AP · [Kineticist, Power, Area, Save, Magical]

*You throw both arms forward, and the wind takes everyone with it.*

Area: Line 5x3 · Target: All enemies in the Area

- **Requirement:** Your Air Gate is active.
- **Save:** Body
- **Tier 1:** Pushed 5.
- **Tier 2:** Pushed 3.
- **Tier 3:** Pushed 1.
- **Effect:** Each willing ally in the Area is Pushed 5 (an Immobilized ally isn't moved). Then you Evade 5 along the Line's middle row, even if your Speed is lower.
- **Special:** After all the Saves, move enemies and allies one at a time, the farthest from you first, counted before anyone moves; you choose between equals. You can use this Action with no enemy in the Area.

### Pinwheel

Air 1 • Alteration 1 · Round · 1 AP · [Power, Area, Focus, Spell]

*You turn on your heel, and the wind turns everyone else.*

Area: 1 Emanation · Target: All other creatures in the Area whose SR is at most 3

- **Effect:** Choose clockwise or counterclockwise. Reposition 2 each target that way, all at the same moment, each step to the next square around you. A target that can't take a step stops, and so does each target directly behind one that stopped.
- **Overcast, +1 Surge:** Reposition 4 instead of 2.

### Eye of the Storm

Air 1 • Evocation 1 · Round · 2 AP · [Power, Area, Save, Focus, Spell]

*Around you, nothing moves. Past your reach, everything does.*

Area: 3 Emanation, except the squares adjacent to you · Target: All creatures in the Area

- **Save:** Body
- **Tier 1:** [V] 1d8! Th; Pulled 2.
- **Tier 2:** [V] 1d6! Th; Pulled 1.
- **Tier 3:** [V] 1d4! Th.
- **Special:** Move the nearest to you first. You can't choose your own square as the destination.

In the book, Gale Road goes inside Thunderhead's card, as Living Stone holds its Reaction: a Gate has one Gate Feature.

## The one new rule: a Line's width (Chapter 3)

> A Line can have a width, always an odd number: a **Line 5x3** is a Line 5 that is 3 squares wide. Its middle row is the Line. At each step it also covers the squares beside that step's square, the same number on each side: north and south of it if the Line runs more east to west, east and west of it if it runs more north to south (on an exact diagonal, choose before rolling). Each of the rows along the Line stops on its own at the first square it can't enter. With a Distance, only the middle row counts for the half that must be within it.

A Line 5x3 is 15 squares straight, 12 at a slope of 2 to 1, 9 on an exact diagonal.

## Open, for Lucas

- **The second spell.** Eye of the Storm uses only the book's words. The other two:
  - **Thunder Follows** (2 AP, 6 sq., one creature): when the target ends its next turn, it and every creature adjacent to it make a Body Save, [V] 2d6! / 1d8! / 1d4! Th. It still needs its DC, Line of Effect at that later moment, a duration, and what happens if the target is already dead.
  - **Lightning Rod** (2 AP): a rod in a square within 6 sq. for 2 rounds; when you end your turn, lightning runs in a Line between you and it. It needs the most rules.
- **Gale Road:** Claude chose that you can use it with no enemy in the Area, that an Immobilized ally stays, and that your Evade follows the middle row. It has no SR limit.
- **Pinwheel:** it moves enemies with no Save, and allies with no say. SR 3 is a fixed limit, since a larger creature doesn't fit the ring.
- **The blast** has no Bloodied line; Earth's and Fire's have one.

## Numbers (Defense 13, or +1 in the Attribute)

| Card | Damage, exact | Guesses | Beside it |
|---|---|---|---|
| Elemental Blast (Air) | 4.48; 5.28 with a second enemy near | | Earth 5.91, Fire 5.25 |
| Thunderhead | 2 each time | how often it happens | Living Stone |
| Gale Road | none; 6.5 a creature with a wall right behind it, 10 on a Tier 1 | about 15 with 2 enemies and an ally | Heat Haze 15.53 on two |
| Pinwheel | none | about 5 with 2 creatures | one blast |
| Eye of the Storm | 4.11 a creature, 8.23 on two | the Pull | Fault Line 4.88, 9.76 |

## How it meets the other Gates

- **Fire:** Gale Road can push into Burning Ground, which deals its damage at once, but not to a creature it already affected in that turn-cycle. Pinwheel can't: a Reposition doesn't enter Hazardous Terrain. The Fire blast's square and Heat Haze's ground hurt only a creature that ends its turn there.
- **Earth:** Stonebind Grit's Tiers 1 and 2 lower Steadiness, so Gale Road pushes farther; a Reposition gains nothing from it. An Evade can't enter Fault Line's ground.
- **Single Gate:** two Gale Roads.

## Lucas's decisions, in his words (2026-12-24)

- "It's fine for rules to allow other creatures to move" (outside their turn). No card here needs it now; Chapter 2's sentence isn't written.
- "I think it's all tio evade focused [...] maybe we can get more creative, like a long straight line evade, a 3x5 line that moves everyone with you, stuff like this".
- "I don't like this passive" (Straight as the Wind: an Advance in a straight line is an Evade). "I like the following ideas so far: Thunderhead, gale road pinwheel".
- "All seen good except thunderclap", "It's too plain" (a 2 Emanation of Thunder damage and Pushed).
- "I think we can just write 5x3 right? And remove the 'it is aimed nsew' because it can be diagonal for example. We use SR for size. Pinwheel would just be reposition right?"

## Set aside

- **Tailwind:** a [Ranged] blast, an Evade 1 after it, allies moved around you. Too much Evade.
- **Crosswind:** enemies Slid where you like, and a Reaction that stops one from closing in. Not picked.
- **Slipstream:** you Evade 3 in a straight line and your allies move free along your Trail. **Trade Winds:** swap squares with a willing creature. Neither picked.
- **Thunderclap:** out.

Three audits by Fable (rules and ambiguity) are applied in the text above; the earlier wordings are in this file's git history. Pathfinder's notes: `book/research/kineticist-other-games.md`.
