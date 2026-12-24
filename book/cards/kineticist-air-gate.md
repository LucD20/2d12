# The Kineticist's Air Gate: the record

**Started 2026-12-24.** The brief is `book/rules-backlog.md`, "NEW LEVEL 1 OPTIONS WHILE THE PLAYTESTS WAIT". Level 1 only. Nothing here is in the book or Foundry. **State: four cards and the Line's width approved, not in the book yet (an audit first); a second Air spell to choose.** The cards are written after it.

## What the rules already settle

- **A pushed melee enemy usually comes back for one Advance (1 AP),** if the way back is within its Speed; Difficult Terrain, Hindered or Prone make it dearer. More pushes on the same enemy add little unless something is there: a wall, Hazardous Terrain, a Deadly Hazard, a flank.
- **Burning Ground is [HT: Entering, Turn]:** a push into it deals its 2 + 1d6! at once (6.00, exact), once a turn-cycle. A creature it burned when it appeared isn't burned again by a push that same turn.
- **The Fire blast's square and Heat Haze's ground are [HT: Turn]:** a push into them does nothing unless the creature ends its turn there.
- **Fire then Air in one turn is the whole turn:** Burning Ground 2 AP, Channel Elements 1 AP, an Air card 1 AP.
- **Stonebind Grit** lowers Steadiness by 2 on a Tier 1 and 1 on a Tier 2 (nothing on a Tier 3), so a later Pushed on a creature with Steadiness 0 moves it 1 or 2 squares farther. **Fault Line's** ground doesn't slow a push, and costs double to walk back over. An Evade can't enter it.

## The three directions (sketches in the cards' wording; rewritten after the audit)

Every line works only while your Air Gate is active. Each Passive and its Encounter Action are one card, the Gate Feature, as Living Stone is. The pools ([V] or [R]) and the distances are proposals.

**1. Tailwind**
- **Passive:** Once on your turn, after you use Elemental Blast (Air) or an [Air, Spell] Action, you can Evade 1.
- **Encounter · 1 AP** · Area: 3 Emanation · Target: All allies in the Area · **Effect:** You Evade 2. Each target is Slid 2.
- **Blast:** [Ranged], Distance: 6 / 12 / 18 sq. Tiers [V] 1d4! / 1d8! / 1d10! El; Critical [V] 1d8! El.

**2. Thunderhead**
- **Passive:** When an enemy damages you with a [Melee, Strike] Action, it takes [V] 2 El.
- **Encounter · 1 AP** · Area: 2 Emanation · Target: All enemies in the Area · **Save:** Body · Thunder damage, and Pushed 3 / 2 / 1 on Tiers 1 / 2 / 3. The dice aren't chosen.
- **Blast:** Distance: 3 sq. Tiers [V] 1d4! / 1d6! / 1d10! El; Critical [V] 1d8! El.

**3. Crosswind**
- **Passive:** Each Forced Movement of your Elemental Blast (Air) and your [Air, Spell] Actions moves the creature 1 more square.
- **Encounter · 1R** · Distance: 4 sq. · Target: One enemy · **Interrupt:** The target would enter a square adjacent to you or one of your allies. **Effect:** The target is Slid 2, and its movement is disrupted.
- **Blast:** Distance: 4 sq. Tiers [V] 2 Th / 1d6! Th; Slid 1 / 1d8! Th; Slid 2. Critical [V] 1d8! Th.

Blast damage, exact at Defense 13: 4.94, 4.48, 3.94, beside Earth's 5.91, Fire's 5.25, Fire Bolt's 5.52. Heat Haze: 15.53 on two creatures. **Recommended: 1.** In every direction, one Air spell pushes.

## The audit (Fable, 2026-12-24; Lucas: "some words and rules there doesn't seem to be part of 2d12")

- **Allies "Evade 2" on your turn:** no rule lets an ally use a movement of its own outside its turn. Now Slid, which the book has and Bulwark of Faith already does to an ally.
- **"Setup: You Evade 1" on a [Ranged] blast** lifted Doomed while Engaged for free, against the charter's rule 22. The Evade now comes after the Action, as the wolf's Hit and Run does.
- **"Hits you in melee", "come next to you", "Air Forced Movement", "Encounter Reaction", "Body Save":** not card wording. Replaced above.
- **Crosswind's Reaction** didn't stop the enemy, which kept its movement. Now it says "disrupted", as the Pyre Guard's Reaction does.
- **Missing:** the pool of each damage, Target lines, the active Gate. **"A ledge"** is out: falling isn't written.

## The second round (2026-12-24, sketches): the wind as a straight line

Lucas's own examples: "a long straight line evade, a 3x5 line that moves everyone with you".

- **Passive, Straight as the Wind:** While your Air Gate is active, when you use the Advance Action in a straight line, the movement is an Evade.
- **A. Gale Road** (Encounter · 1 AP · Area: Line 5, 3 wide · all creatures in the Area; you can leave out any ally). **Save:** Body, enemies only. Tier 1 / 2 / 3: Pushed 5 / 3 / 1, straight along the Line. Each ally is Pushed up to 5 the same way. Then you Evade 5 straight along the Line, even if your Speed is lower. Enemies move first, then allies, the farthest from you first.
- **B. Pinwheel** (1 AP): each creature adjacent to you is Slid 2 around you, all clockwise or all counterclockwise, all at once: a quarter turn.
- **C. Slipstream** (1 AP): you Evade 3 in a straight line. For 1 round, the squares of your Trail don't count toward your allies' movement.
- **D. Trade Winds** (1 AP): you and a willing creature of your Size within 6 sq. swap squares.

**Rules they'd need:** A, a Line with a width (Chapter 3 says it isn't written) and who moves first. B, creatures moving at once. C, squares that cost no movement. D, none known; the card must lift Reposition's Reach.

**Recommended:** the Passive, A as the Encounter Action, C as the first Air spell.

## The first draft of the Gate (2026-12-24): stand in the crowd, turn it, blow it away

The cards: `book/playtest-drafts/air-gate.json` (price them with `cli.mjs cards --draft`). Drafts: not in the book or Foundry.

| Card | What it is | Worth (damage exact; the rest a guess) | Beside it |
|---|---|---|---|
| Elemental Blast (Air) | At-will, 1 AP, 3 sq.; a Tier 3 sparks to a second enemy | 4.48; 5.28 with a second enemy near | Earth 5.91, Fire 5.25 |
| Thunderhead | Passive: 2 El back for a [Melee, Strike] Action's damage | 2 each time | Living Stone |
| Gale Road | Encounter, 1 AP, Line 5, 3 wide | no damage; about 15 with 2 enemies and an ally | Heat Haze 15.53, exact |
| Pinwheel | Air 1 • Alteration 1, Round, 1 AP | no damage; about 5 with 2 creatures | a blast |
| Thunderclap (out) | Air 1 • Evocation 1, Round, 2 AP | 8.23 on two, and about 3 of pushes | Fault Line 9.76 and 2.78 |

- **One new rule:** a Line's width (Chapter 3 says wider Lines aren't written). Every other movement is Pushed or Slid, so no rule about moving others is needed yet.
- **Single Gate:** two Gale Roads.
- **Left open:** a creature larger than one square isn't turned by Pinwheel; one that can't move (a wall, Steadiness, Immobilized) blocks those behind it, by Collision. No Overcast is written yet.

## Decisions

- **2026-12-24, moving others:** "It's fine for rules to allow other creatures to move". So a card can let an ally move outside its turn; the sentence for Chapter 2 is still to write, and his to approve.
- **2026-12-24, the shape:** "I think it's all tio evade focused, which makes sense but maybe we can get more creative, like a long straight line evade, a 3x5 line that moves everyone with you, stuff like this".
- **2026-12-24, the passive:** "I don't like this passive" (Straight as the Wind). Out.
- **2026-12-24, the pieces:** "I like the following ideas so far: Thunderhead, gale road pinwheel so far". Claude's reading: Thunderhead's Passive stays, Gale Road takes the Encounter Action, and Thunderhead's own Emanation becomes the spell Thunderclap.
- **2026-12-24, the draft:** "All seen good except thunderclap", then "It's too plain". Approved: Elemental Blast (Air), Thunderhead, Gale Road, Pinwheel, and a Line's width. Thunderclap is out; three replacements are offered:
  - **Thunder Follows** (2 AP, 6 sq., one creature): when the target ends its next turn, it and every creature adjacent to it make a Body Save: [V] 2d6! / 1d8! / 1d4! Th. 5.57 on one creature. Recommended.
  - **Eye of the Storm** (2 AP, 3 Emanation without the squares adjacent to you): Body, [V] 1d8! / 1d6! / 1d4! Th; Pulled 2 / 1 / 0. 4.11 on one creature.
  - **Lightning Rod** (2 AP): a rod in a square within 6 sq. for 2 rounds; when you end your turn, lightning runs in a Line between you and it.

## The second audit (Fable, 2026-12-24): what changed in the four cards

- **The Line's width, in full:** "A Line can have a width, always an odd number, such as **Line 5, 3 wide**. It is aimed north, south, east or west. Its middle row is the Line; the width adds rows beside it, the same number on each side, starting level with its first square. Its Point of Origin is the Line's. Each row stops at the first square it can't enter. It affects every creature with at least one square of its space in it."
- **Gale Road:** "in the direction the Line is aimed", willing allies only, one order of movement in one line. Against a wall it deals Collision damage: up to 10 on a Tier 1, 6.5 on average with the wall right behind (Body +1).
- **Pinwheel:** "at the same time" had no rule, so the card says how. The audit's "one at a time" fails when all eight squares are full. It gains an Overcast, as every level 1 spell has one.
- **One card:** Chapter 20 gives a Gate one Gate Feature, so Gale Road goes inside Thunderhead's card.
- **The blast's spark:** Line of Effect from the target; you choose the enemy.

## Lucas's corrections to the audited cards (2026-12-24)

His words: "I think we can just write 5x3 right? And remove the 'it is aimed nsew' because it can be diagonal for example. We use SR for size. Pinwheel would just be reposition right?" These replace the wording above.

- **The Line's width:** "A Line can have a width, always an odd number: a **Line 5x3** is 5 long and 3 wide. At each step it also covers the squares beside that step's square, the same number on each side, across the Line's longer direction (on an exact diagonal, you choose which). Each row stops at the first square it can't enter." Counted: a Line 5x3 is 15 squares straight, 12 at a slope of 2 to 1, 9 on an exact diagonal.
- **Gale Road** says only "Pushed 5 / 3 / 1". "In the direction the Line is aimed" breaks Pushed's 45° cone for one square of some slopes; the cone already lets you send everyone the same way.
- **Pinwheel** is a Reposition 2. So it can't move a creature into Hazardous Terrain it isn't in, it stops at an obstacle with no damage, and Steadiness below 0 adds nothing. Its limit is SR 3: a larger creature doesn't fit the ring.

## The third audit (a new Fable reader, 2026-12-24; Lucas: "Rules wise and ambiguous")

The cards' text now is `book/playtest-drafts/air-gate.json`; it replaces every wording above.

- **The Line's width:** "A Line can have a width, always an odd number: a **Line 5x3** is a Line 5 that is 3 squares wide. Its middle row is the Line. At each step it also covers the squares beside that step's square, the same number on each side: north and south of it if the Line runs more east to west, east and west of it if it runs more north to south (on an exact diagonal, choose before rolling). Each of the rows along the Line stops on its own at the first square it can't enter. With a Distance, only the middle row counts for the half that must be within it."
- **Pinwheel:** its Requirement made the spell unusable beside one larger creature; now the Target line leaves that creature out. The card says who stops when someone is stuck. Checked by script: 20,974 rings, never two creatures on one square, and a full ring turns.
- **Gale Road:** the order, the ties, the Evade's direction, an Immobilized ally, and its use with no enemy are written. The last three are Claude's choices.
- **Thunderhead:** once per Action (a Strike's own Collision is a separate instance of damage).
- **The second spell:** Thunder Follows needs four more sentences (its DC, Line of Effect later, its duration, a target already dead) and Lightning Rod more still. Eye of the Storm needs no new rule. Claude's pick moves to Eye of the Storm.
