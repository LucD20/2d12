<!-- part: Part I: Core Rules -->
# Chapter 3: Movement and the Environment


## Playing on the Grid

Fights are played on a map divided into **squares**, on a table or in a virtual tabletop. Every creature is a **token** that stands on one or more squares, and every distance in these rules is counted in squares.

You move around the grid using Actions. Some allow you to move up to your Speed (like Advance); others have special rules, like the Evade Action, which lets you move without triggering Reactions.

When calculating distances and movement, each square counts as 1, but every second diagonal counts as 2 squares (1, 2, 1, 2...). Areas and ranges are measured the same way. Exceptions: Forced Movement and Reposition count each diagonal square as 1 (see [[Forced Movement]] and [[Reposition]]), and a [[Burst]] is measured in a straight line from its corner. If you are calculating your movement on your turn, the count continues through your whole turn, across every Action that moves you. If you move when it isn't your turn, you calculate it from the start: you don't keep track of the movement from your previous turn.

- **Counting squares:** count the squares from one creature to the other, not the one they stand on. A creature next to you, even diagonally, is 1 square away.
- **Elevation:** count the squares up or down as you count the squares on the map, then add them together like a diagonal: the larger count, plus half the smaller one (rounded down). A creature 4 squares away and 4 squares up is 6 squares away. How tall a creature is: see [[Size]].

## Size

Every creature has a **Size**: a rank from 1 to 7, its **SR** (Size Rank), written with its name first, such as Medium (3). Size says how many squares a creature occupies, and it is used to compare creatures.

| Size | Rank | Occupies | Squares |
|---|---|---|---|
| Tiny | 1 | 1 × 1 | 1 |
| Small | 2 | 1 × 1 | 1 |
| Medium | 3 | 1 × 1 | 1 |
| Large | 4 | 2 × 2 | 4 |
| Huge | 5 | 3 × 3 | 9 |
| Gargantuan | 6 | 4 × 4 | 16 |
| Titanic | 7 | 5 × 5 | 25 |

The side of the area a creature occupies is their rank minus 2, and at least 1. An Action can compare SR: "The target's SR is at most 1 higher than yours" means the target's rank is no more than one above yours. Any smaller creature qualifies.

A creature is as tall as they are wide: one that occupies more than one square also occupies more squares height-wise, so imagine them as a cube. A Large creature (2 × 2) is 2 squares tall, and a Gargantuan one (4 × 4) is 4 squares tall.

Size doesn't change Reach by itself: a Large creature still has Reach 1. Anything that makes a creature bigger says whether their Reach changes too.

### Squeezing

Creatures can normally squeeze to reach places smaller than themselves, but not to the point that wouldn't make sense. A creature can squeeze through a space one square narrower than their space (a Large creature, 2 × 2, can squeeze through a gap 1 square wide; for 1 × 1 Medium or Small creatures, tight crawlspaces or narrow gaps at the GM's call), and each square they move this way counts as Difficult Terrain. While a creature stands in a space where they don't fit completely and are not in the middle of a movement (they stopped there to act, or ended their turn there), all their Rolls are Doomed and they are Vulnerable equal to half their level (rounded up). Some creatures have features that change this, like a Gargantuan (4 × 4) snake with "The snake can squeeze through 1 square", but this doesn't mean the creature can safely end their turn while squeezing: unless otherwise noted, the Doomed penalty and the Vulnerable condition above still apply.

Forced Movement and Reposition never squeeze a creature: they stop in the last square where the creature fits completely (see [[Collision]]).

@@DIAGRAM:squeeze@@

## Movement

An Action that lets you move gives a distance, written "Advance 5" or "Evade 2". You can always move less than the specified amount: "Advance 5" means up to 5 squares, not exactly 5. But each time you move with an Action, you can't move more than your current Speed, unless an ability says otherwise: with Speed 2, an Action that lets you Evade 3 lets you Evade only 2. Forced Movement and Reposition don't use your Speed.

**A movement you must make** ("You must Advance 2") moves you the whole distance, and each square you enter must be one you haven't entered during that movement. A card that says **freely** ("You must Advance 5 freely") lets you enter a square again. If you can't make the whole movement, the Action is disrupted (see [[Linked Actions]]).

**No movement ends in another creature's square:** an Advance, an Evade, a Forced Movement or a Reposition. A movement that is stopped there goes back to the last square of its path where it could have ended.

**Creatures in your way.** Your own movement (an Advance, an Evade, a Charge, a Crawl) **can't enter or pass through an unwilling creature's space**: an enemy holds their ground. A [[Bloodied]] creature's space is the exception: anyone can pass through it as [[Difficult Terrain]], never ending there. **An ally's space** (any willing creature's) is [[Difficult Terrain]]: you can pass through it, never end in it, and an Evade ignores it: an Evade crosses an ally's space as normal terrain (a Bloodied or an Unconscious enemy's space still stops it). **An Unconscious creature** is Difficult Terrain too, whichever side they are on; a creature that is Down and still fighting holds their space like any other. **A dead creature** doesn't affect movement: you can pass through their space and end in it. Size doesn't change this. The [[Tumble]] Action is the way past an enemy, and an Action can say otherwise. Forced Movement and Reposition keep their own rules: a Prone, an Unconscious or a dead creature is never in the moved creature's way (see [[Collision]]).

**Changes to your Speed.** A Speed that depends on where you are (while you aren't Engaged, while you're in an area) is read when your movement starts, and stays for that whole movement. Add every increase to your Speed first. **Halving and a reduction don't stack:** work out your Speed with its reductions, and your Speed halved, and use **whichever is lower**. Halving rounds down, and several effects that halve your Speed halve it once. With Speed 6, a −2 to your Speed and Hindered: 6 − 2 is 4, 6 halved is 3, so your Speed is 3. With Speed 4, Strained and Hindered: 4 − 1 is 3, 4 halved is 2, so your Speed is 2. [[Hindered]] with a value (Hindered 2) is a reduction, not a halving.

- **"Your Speed becomes 8"** sets it, up or down: 8 takes the place of your Speed and its increases. Reductions, halving and limits still apply to it.
- **"Your Speed can't be higher than 3"** is a limit: it counts last, and never raises your Speed.
- With two effects that set your Speed, or two limits, **the lower one** counts.

### Advance

Advance is the normal movement, and the Action every creature uses to move. **You only move with an Action that moves you**: Advance, Evade, or another Action that says so (someone else moving you, with Forced Movement or Reposition, is not you moving). An Advance can trigger Reactions, also when another Action gives it to you: for a Reaction, it counts as a Move Action.

**An Advance is one piece.** You move once, up to the distance, and stop: the movement you don't use is lost. You can't move part of an Advance, use another Action, then move the rest later. For instance, with Speed 5 you can't Advance 2, make a Basic Attack and then Advance the other 3: that is two Advance Actions.

**Interact during an Advance.** During the Advance Action, at any one point of the movement, you can use the [[Interact|Interact Action]] (draw a weapon, open a door on the way, wake an Unconscious ally), paying its 1 AP then, and go on with the same Advance. Once an Advance, and only in the Advance Action used on its own: not in an Advance that is part of another Action (a Linked Action such as "Advance 5, make a Basic Attack and Advance 5 again", a Setup such as "Setup: Advance 3", or a Charge), unless its card says so, and not during an Evade.

A Reaction that triggers on your movement can fire only once for an Advance, at the square the reacting creature chooses (see [[Reactions]]).

### Evade

Evade is a type of movement that doesn't trigger Reactions. You can't Evade into or pass through Difficult Terrain, except an ally's space, which an Evade ignores (see [[Movement|Creatures in your way]]). What an Evade costs is decided by the Action that lets you Evade, such as the [[Evade|Evade Action]]. The Evade Action doesn't have the Move trait.

An Evade is one piece too, and nothing fits inside it: if an Action lets you Evade 3 and you Evade 1 square, the other 2 squares are lost.

When an Action allows you to Evade, you can use the movement as an Advance instead. By itself this brings no benefit, but it lets a creature move willingly through Reactions, or through Difficult Terrain, where an Evade can't go. A creature that can't use Move Actions (Immobilized) or is Prone can't use the movement as an Advance either.

### Movement Modes

You have one **Speed**. Other ways of moving (climbing, swimming, flying, burrowing and teleporting) use that same Speed, and you can mix them in a single [[Advance]].

When a creature is clumsy in a kind of movement (such as a hawk on land), each square moved that way costs **2 squares of movement**, as [[Difficult Terrain]]. An effect that increases your Speed for one kind of movement applies only when your entire Advance uses it.

As long as your Speed is at least 1, you can always spend your entire Advance to move 1 square, even into Difficult Terrain or while climbing.

#### Climbing

To climb, you usually need at least one free hand. The GM can say you need two hands to climb a rope or a tree, or that a wall has deep footholds so you need no free hand.

Ladders, ropes, rough walls, trees and low ledges need no Check: climb them as part of your [[Advance]], at **2 squares of movement per square** (as [[Difficult Terrain]]).

Sheer, slick or overhanging surfaces use the [[Climb]] Action (1 AP, Move, Handle): an Athletics Check against a DC set by the GM, usually 13.

**While you are climbing, your Actions are Doomed**, except the [[Climb]] Action. You are climbing while you hold on to a surface (a wall, a rope, a ladder, a tree) instead of standing on something.

A creature with the **Climb** Feature climbs at **1 square per square** (not Difficult Terrain), can [[Evade]] while climbing, and climbing doesn't make their Actions Doomed. Their [[Climb]] Checks are Favored.

A creature Pushed, Pulled or Slid off a surface they are climbing falls (see [[Forced Movement]]).

#### Swimming

> [!tbd]
> Swimming, currents and holding your breath aren't written yet. Until they are, calm water follows [[Climbing]]: 2 squares of movement per square in an Advance, or 1 square per square with the Swim Feature.

#### Flying

> [!tbd]
> Flying isn't written yet: going up and down, ending a turn in the air, Hover, and falling when knocked Prone or Immobilized. Until it is, a creature that flies hovers just above the ground: they move as on the ground, and the GM rules where flying matters.

#### Burrowing

> [!tbd]
> Burrowing isn't written yet: surfacing, submerging and underground Forced Movement. Until it is, burrowing costs 2 squares of movement per square unless a Feature says otherwise.

#### Teleporting

> [!tbd]
> Teleporting isn't written yet: Line of Effect, Line of Sight and breaking Grabbed. Until it is, a Teleport moves you up to its distance without crossing the squares between, ignoring terrain and movement Reactions.

### Solid Ground

**Solid ground:** ground or a floor that bears your weight. You are not on solid ground while flying, swimming, climbing, or standing on a creature or on an area that says so.

### Moving and Leaving Your Square

Rules ask three different questions about movement, and the answers are not the same:

| Movement | A Move Action | You moved | You left your square |
|---|---|---|---|
| Advance, Charge, Climb, Crawl | Yes | Yes | Yes |
| Evade | No | Yes | Yes |
| Stand | Yes | No | No |
| Forced Movement (Pushed, Pulled and Slid) | No | No | Yes |
| Reposition | No | No | Yes |

- **Move** with a capital letter always means a **Move Action**: an Action with the [[Chapter 7: Traits|Move]] trait. "Until you use a Move Action" ends only with a Move Action.
- **"You haven't moved"** is about your own movement: moving with an Action, Evade included. Forced Movement and Reposition are not you moving, and standing up is not moving.
- **"You haven't left your square"** is about any change of position, Forced Movement and Reposition included. A creature that occupies several squares leaves their square when any square they occupy changes.
- **Linked Actions.** An Action and its [[Linked Actions]] count as one Action for whether you moved or left your square. A Requirement such as "you haven't moved" is checked once, when you use the Action: the movement of its own Linked Actions doesn't break it.

### Corners

You can't cut solid corners when you move. Moving diagonally takes you through the corner point where four squares meet. If a wall or anything solid occupies that point, the corner is solid and you can't move diagonally past it: you must go around. A wall that ends exactly at the corner counts, and so does a pillar that stands on the corner or an object that fills a square beside your path, because each of them reaches the point. A small object in the middle of a square doesn't reach the corner, so it doesn't block the diagonal. This applies to every movement of yours (Advance, Evade, Charge) and to Forced Movement and Reposition. A creature that occupies several squares follows the rule with each square they occupy.

Creatures aren't solid corners, but **two unwilling creatures corner to corner block the diagonal between them**, unless you could pass through one of their spaces (a [[Bloodied]] creature's). [[Tumble]] passes it. Between an ally and an enemy, or between two allies, the diagonal is free: you don't enter either space. If a Forced Movement would move a creature diagonally between two creatures, it doesn't pass through them: it stops in the last legal square and [[Collision]] applies as normal. A Reposition can't pass between two creatures either: it stops in the last legal square, without Collision damage.

@@DIAGRAM:corners@@

## Straight Line

When an Action, effect or rule moves a creature (yourself included) in a straight line, like the Charge Action, draw a line from the center of the creature's square to the center of the destination square. The creature moves along the same squares as a [[Line]]: one square per step along the line's longer direction, at each step the square whose center is nearest to the line, ending in the destination. Where the line passes exactly between two squares, choose a side once, left or right (looking toward the destination), for the whole movement: every tie takes that side. The creature that moves chooses for their own movement; the origin chooses for a Forced Movement. If a square on the line isn't a legal move (for Charge: Difficult Terrain, a creature in the way, or a solid corner), the movement stops in the last legal square before it.

**A creature larger than one square** draws the line from the center of their space to the center of the space they end in, and their whole space moves together: at each step every one of its squares moves the same way, so its shape never changes. The line's squares are found as for a Medium creature (one step along the longer direction, the left or right tie chosen once), and each step must be legal for every square the creature enters.

@@DIAGRAM:straight-large@@

**Toward a creature.** When a rule moves you in a straight line **toward a creature**, the line goes to the center of that creature's space. It is drawn once, when the movement starts, even if the creature then moves. You can stop in any square on the line, and you can't enter the creature's space: the movement brings you closer to it, never around it.

In the figures, Y is you. Blue squares are the squares the token passes, the green square is where it ends, and red squares are not legal. The line is what counts: the path of the token on the grid does not have to be exactly straight, because a token moves from square to square.

@@DIAGRAM:straight@@

## Forced Movement

Forced Movement is movement you impose on another creature, choosing where it goes. There are three types: Pushed, Pulled and Slid. [[Reposition]] also moves a creature of your choice, but it isn't Forced Movement. Every Forced Movement follows these rules:

- It doesn't trigger Reactions from movement. (A Reaction that triggers on the Forced Movement itself, "a creature would be moved by Forced Movement", still does.)
- It ignores Difficult Terrain.
- It can move a creature into [[Hazardous Terrain]] or a Deadly Hazard.
- It doesn't use the creature's Speed, and each square counts as 1, even when it is diagonal.
- It moves the creature along what they stand on, never up or down (see [[Forced Movement and Height]]).
- Its value is reduced by the creature's [[Steadiness]].
- When one Action gives the same creature the same Forced Movement more than once, only the highest value applies.
- The **origin** of Forced Movement is the creature using the Action, unless the effect names another creature or a point as its origin ("Pushed 1, away from the target", "Pushed 2 from the Burst's center"): the direction is then taken from there, and the creature using the Action still chooses the destinations.
- **A creature as the origin is measured from their square nearest the creature they move.** For Pushed and Pulled, the distances and the cone are taken from that square, not from the center of a larger creature's space: a Large creature pushes straight away from the side they touch. When several of their squares are equally near, use the one whose center is nearest the moved creature's center.
- **A larger creature being moved is measured from their squares nearest the origin.** For Pushed and Pulled, each of their squares nearest the origin gives its own straight line and cone, and the creature can move within any of them; "farther" and "closer" are the distance from the origin to the creature's nearest square. A Large creature pushed from their side can go straight away or diagonally to either side, as a Medium one can.
- **A creature the Action just killed is still moved.** When an Action deals damage and then moves its target, the movement happens even if that damage put the target Down or killed it: the body is moved, and it collides as anyone does (a creature it hits takes the Collision's damage).
- Its value is a maximum: you can always move the creature less, down to 0. **Choosing** to move a creature 0 squares is no movement and no Forced Movement on it: nothing that happens when a creature is moved, enters or leaves a square happens. A creature aimed farther but stopped before their first square (a wall right behind them) is different: see [[Collision]]. It can never make a creature end their movement inside another creature or an object: this is [[Collision]], and it only happens when the destination you chose is blocked.

### Forced Movement and Height

**Forced Movement and [[Reposition]] move a creature along what the creature stands on, measured on the map as seen from above: they never lift the creature into the air or press them into the ground, unless the Action says Vertical.** The directions and distances of a Pushed, a Pulled or a Slid are taken on the map, whatever the height of the origin and the creature. The creature's height changes only as their ground does, where they could walk (a slope, stairs); anything they would have to climb stops them as a wall would (see [[Collision]]). Straight above or below the creature, a Pushed or a Pulled doesn't move it.

**Vertical** before a Forced Movement ("Vertical Pushed 2") lets it move the creature up or down as well: its path is taken in height too, each square up or down counting as 1.

> [!example]
> A goblin stands on a ledge 1 square higher than you, diagonal from you. On the map they are 1 square west of you, so you push them as on flat ground: Pushed 3 moves them along their ledge, never up and away into the air.

@@DIAGRAM:forced-height@@

> [!tbd]
> Falling isn't written yet: what a creature moved over an edge does, and a Pulled that brings a creature down an edge toward you. Until it is, a chasm is a [[Deadly Hazards|Deadly Hazard]], and a creature that flies follows [[Flying]].

### Pushed

Being **Pushed** is a Forced Movement. Pushed has a value: up to that many squares you are moved. The [[Rules Language|origin]] chooses the destination, and you move toward it in a [[Straight Line|straight line]]. Each square you are pushed into must be farther from the origin than the previous one (measured in a straight line between the centers of the squares), and the path must stay within a cone spreading from the origin through you.

That cone is every step going in a direction within 45° of the straight line from the origin to you. Each square counts as 1 toward the value, even when it is diagonal. The 45° edge counts for Pushed. It doesn't for Pulled, whose cone is narrower.

If something blocks the way to the destination the origin chose, Collision applies.

> [!example]
> A goblin stands directly below you and you use Pushed 3 on them. They can end in any square in the cone shown below: 1 square to the side after 1 step, 2 after 2 steps, and 3 after 3 steps. They can't be moved sideways or back toward you. If the goblin were diagonal from you, the cone would point diagonally.

@@PUSH_DIAGRAM@@

### Pulled

Being **Pulled** is a Forced Movement, the opposite of Pushed. Pulled has a value: up to that many squares you are moved. The origin chooses the destination, and you move toward it in a [[Straight Line|straight line]]. Each square you are pulled into must be closer to the origin than the previous one (measured in a straight line between the centers of the squares), and the path must stay inside a cone that has its apex on you and points toward the origin.

That cone is measured from the square the creature starts in: every square of the path must lie less than 45° off the straight line from that square to the origin (the 45° edge is not part of it). Each square counts as 1 toward the value, even when it is diagonal. A creature that is next to the origin can't be pulled any closer, so they stop there.

You can't be pulled into the origin's square. The origin can end the movement next to them, or choose their own square as the destination: then Collision applies, with the origin as the creature in the way, and both take damage for the unused squares.

> [!example]
> A goblin stands directly above you, 3 squares away, and you use Pulled 3 on them. They can end in any square in the cone shown below: straight toward you after 1 step, or any of the 3 squares next to you after 2 steps. Then they stop. You can leave them there, with no damage, or choose your own square as the destination: the 3rd square is then unused, Collision applies and you and the goblin take 1 damage each.

@@DIAGRAM:pull@@

### Slid

Being **Slid** is a Forced Movement. Slid has a value: up to that many squares of path you are moved. The origin chooses the destination and the exact path the creature takes: a Slid can curve, moving the creature closer to the origin, farther from them, or sideways.

Each square of the path must be next to the previous one, and each counts as 1 toward the value, even when it is diagonal. The path can't cross a wall or pass through an object, and it can't pass through another creature's square or the origin's: if the path the origin chose does, Collision applies at that point. The origin must have [[Line of Effect]] to the creature at every square of the path; if they would lose it, the movement ends there (that is not a Collision, so there is no damage).

> [!example]
> A goblin stands 2 squares east of you, with a brazier (Hazardous Terrain) in the square between you. You use Slid 3: the goblin goes 1 square northwest, then 1 west, ending in the square directly north of you. They used 2 of their 3 squares, passed beside the brazier without entering it, and you had Line of Effect to them all along. The path curved: the value counted squares of path, not straight-line distance.

@@DIAGRAM:slid@@

### Collision

Collision happens when something is in the way of the destination the origin chose. For Pushed and Pulled, calculate it from the center of the creature: draw a line from where the creature started to where the Forced Movement was meant to end. For Slid, follow the path the origin chose. If something is in the way, the creature stops in the **last legal square** the line or the path passes through: a square where the whole creature fits and that has no object or creature in it.

**A creature can't collide with a Prone, an Unconscious or a dead creature.** A Forced Movement or a Reposition passes through that creature's space as if it were empty, and the diagonal beside it is free; neither creature takes damage. A Prone, an Unconscious or a dead creature that is moved collides with a wall or a standing creature as anyone does. The moved creature can't end in that space (a dead creature's excepted: see [[Movement|Creatures in your way]]): aimed there, they stop in the last legal square before it, with no damage.

A creature that stops short takes Lethal Blunt Vigor damage for its **unused squares**: the squares between where they stopped and the destination the origin chose.

- **An object** (a wall, a closed door, etc.): **2 damage** for each unused square. Against a breakable created wall, unused squares can break the wall and let the creature keep moving (see [[Walls|Crashing through]]).
- **Another creature, or the origin:** **1 damage** for each unused square, to each of the two creatures.

A creature stopped by several things at once collides with only one of them: the origin chooses.

The origin decides how far to aim. If they choose a destination the creature can reach, there is no Collision and no damage: moving a creature less than the value never hurts them.

**Stopped at once.** A creature aimed at a square they can't enter from where they stand (a wall or a creature right next to them, on the way) moves 0 squares and takes the Collision for every square. They still **count as moved by Forced Movement and as leaving their square**, for every rule that cares (Leaning ends, for example). A Forced Movement reduced to 0 by [[Steadiness]] is not this: it moves the creature nowhere, and nothing happens.

> [!example]
> Pushed 4 aimed at a destination 4 squares away, with a wall right behind you, deals 8 damage. Aimed through a creature after 1 square, it deals 3 damage to each. Pushed 1 square, with nothing in the way, deals no damage.

A Reposition stops at an object or a creature without taking Collision damage.

## Reposition

Reposition moves a creature of your choice along a path, but it isn't Forced Movement. Reposition has a value: up to that many squares of path. **You move the creature yourself, so they stay within your Reach the whole way:** every square of their path, and the square where they end, is within your Reach. The creature's Size doesn't limit it. The path follows the rules of [[Slid]] (each square next to the previous one, each counting as 1 even when it is diagonal, and the origin must have Line of Effect to the creature at every square), with these rules:

- It doesn't trigger Reactions from movement.
- It ignores Difficult Terrain.
- It moves the creature along what they stand on, never up or down (see [[Forced Movement and Height]]).
- Its value is reduced by the creature's [[Steadiness]].
- It can't move a creature into a [[Hazardous Terrain]] they aren't already in, or into a Deadly Hazard (except a willing creature in a swap: see [[Swapping Places]]). **A creature already inside an [HT] area can be moved from square to square within it:** the move triggers none of its patterns. A square that a second [HT] area also covers counts as entering that area, so it isn't allowed; nor is a square where the same area does something worse.
- It can move the creature to a less advantageous position, for example into a flanked square.
- It can't pass through creatures (a Prone, an Unconscious or a dead creature excepted: see [[Collision]]) or objects: it stops in the last legal square before one, without Collision damage. It can never make a creature end their movement inside another creature or an object.

> [!example]
> Your Reach is 2. Dave stands next to you and a goblin next to him, in a line. Reposition 2 can't move the goblin through Dave's square, but the path can go around him, staying within your Reach: 1 square diagonally over Dave, then 1 square to the side, into the square next to you.

@@DIAGRAM:reposition@@

The four movements side by side:

| | Pushed | Pulled | Slid | Reposition |
|---|---|---|---|---|
| Forced Movement | Yes | Yes | Yes | No |
| Direction | Away (cone) | Toward (cone) | Any path | Any path |
| The origin needs Line of Effect at every square of the path | No | No | Yes | Yes |
| Into Hazardous Terrain or a Deadly Hazard | Yes | Yes | Yes | No |
| Creatures in the way | Collision | Collision | Collision | Stops, no damage |
| Objects in the way | Collision damage | Collision damage | Collision damage | Stops, no damage |
| Each diagonal square counts | 1 | 1 | 1 | 1 |

All four need [[Line of Effect]] to the creature when they begin, like anything a card does to a creature (see [[Targets of Effects]]); the table's row is about the rest of the path.

### Swapping Places

When a rule makes two creatures **swap squares**, each enters the square the other left, at the same moment. Each of them is moved by a [[Reposition]]: it is not a Move Action, it triggers no Reactions, and both have left their square (see [[Moving and Leaving Your Square]]). A willing creature can be swapped into [[Hazardous Terrain]], which affects them as if they had entered it; an unwilling one can't.

Only two creatures of the same Size can swap squares. Steadiness doesn't stop a swap with a willing creature: they choose not to apply it.

## Steadiness

Some creatures are harder to move than others. Every creature has a **Steadiness**: normally 0. When you are moved by Forced Movement or Reposition, reduce its value by your Steadiness: a Pushed 3 against Steadiness 1 is a Pushed 2, and a value of 0 or less moves you nowhere. The value is reduced before the origin chooses the destination, so a creature with Steadiness also takes less damage from Collision (the origin can aim less far). You can choose not to apply your Steadiness, for example when an ally helps you.

**Below 0.** Steadiness can go below 0 (being [[Bloodied]] lowers it by 1). A negative Steadiness adds to a **Forced Movement** (a Pushed 2 against Steadiness −1 is a Pushed 3), never to a Reposition, and it always applies: you can't choose to ignore it.

## Difficult Terrain

Each square of Difficult Terrain counts **1 more** than it would normally count: 2 for a square, 3 for a second diagonal. A square is Difficult Terrain once, however many things make it so. The GM decides where it is (rubble, deep snow...). Darkness is Difficult Terrain for creatures that can't see in it. Creatures' spaces: see [[Movement|Creatures in your way]].

A movement that **ignores Difficult Terrain**, such as a [[Crawl]], counts each of those squares as a normal square. Nothing else about them changes: you still can't end your movement in an ally's space, and Hazardous Terrain still affects you.

@@DIAGRAM:difficult@@

## Hazardous Terrain

**Hazardous Terrain** is any terrain that deals damage or inflicts a harmful condition on the creatures in it. The effect that creates it is marked **[HT]** in its text and declares one or more trigger patterns.

The effect declares its pattern(s) after a colon, such as **[HT: Entering]** or **[HT: Entering, Turn]**: "The area lasts 2 rounds [HT: Entering, Turn]." The three patterns are:

- **Entering:** "When a creature enters this area." Here a creature enters the area however they come to be in it: by their own movement, by a Forced Movement, or when the area appears on them or moves onto them (an [[Aura]]). A creature that stays in the area isn't entering it again, at any turn's end: staying is the Turn pattern.
- **Turn:** "When a creature ends their turn in this area."
- **Movement:** "When a creature moves within this area." A movement (an Advance, an Evade or a Forced Movement) that crosses any square of the area.

An [HT] effect with no declared pattern uses Entering and Turn by default.

**Once per turn-cycle, counted from the hit.** Once an [HT] area affects a creature, it can't affect that creature again until the same turn of the next round (one turn-cycle's length, counted from that moment, whoever's turn it was), whatever its patterns. An area that appears on a creature just before their turn therefore doesn't affect them again when they walk back in during that turn; a creature that stays in the area is still affected once each turn-cycle: a creature that Advances into an area with Entering and Movement, or enters it and ends their turn there, is affected once. **However many of its squares a creature enters, crosses or stands in, the area affects the creature once:** an [HT] area is one Hazardous Terrain, not one per square. Two different [HT] areas each affect a creature once.

**Several creatures at once.** When an [HT] area affects several creatures at the same moment (when it appears, or a Forced Movement drags them in together), roll its damage once and apply it to each, as for an Action's [[Several Targets|Tier]].

**Dead creatures.** An [HT] area doesn't affect a dead creature, and a dead creature isn't a target of an area.

**Size.** An [HT] area affects a creature once regardless of their Size.

> [!example]
> A 2 Emanation of fire (Distance 10 sq.) has [HT: Entering, Turn]. A creature that walks into it takes [V] 1d8 Fi damage on entering; a creature already inside takes the same damage when they end their turn there. A creature that enters, leaves and re-enters with a different movement in the same turn-cycle is affected at most once. If the area appears on a creature during another creature's turn, that creature takes the damage then, and again only from that same turn of the next round on: walking out and back in during their own turn in between does nothing.

### Deadly Hazards

Some hazards kill at once: a fall into a chasm, a pit of lava, a crushing trap. These are **Deadly Hazards**. A Forced Movement into one kills [[Minor enemies]], and a Reposition can't move a creature into a Deadly Hazard at all (see [[Reposition]]). Any other creature, Player Characters included, isn't killed: they barely avoid it and are **[[Imperiled]]**, for example hanging from the edge of the chasm.

A creature that enters a Deadly Hazard voluntarily (by their own movement, or by choosing not to escape) also chooses: they are either Imperiled or outright killed.

## Obscuring Terrain

**Obscuring Terrain** is any terrain that blurs or blocks Sight (smoke, mist, foliage, shimmering heat). An effect or terrain that creates it is written **[OT]** with a [[Senses|perception]] level (**Obscured** or **Hidden**) and, optionally, which directions it affects: **[OT: Obscured]** or **[OT: Hidden, In]**.

When no directions are listed, an [OT] area affects **In, Out and Through** by default:

- **In:** A creature inside the area is perceived as that level by Sight (whether the viewer is outside the area or inside it).
- **Out:** A creature outside the area is perceived as that level by Sight to a creature inside the area.
- **Through:** A creature on the other side of the area is perceived as that level by Sight whenever the line from the center of your square to the center of their space passes **through** a square of the area (touching only a corner or an edge doesn't count).

**Senses, Cover and Line of Effect.** Obscuring Terrain affects **Sight** only: other senses (such as Hearing, Tremorsense or Heatsight) still work normally, so a creature made **Hidden** by [OT: Hidden] is Hidden if you can hear them and Unsensed only if you can't perceive them with any other sense (see [[Senses]]). Obscuring Terrain gives no [[Cover]] and doesn't block [[Line of Effect]].

> [!example]
> A cloud of heat shimmer is [OT: Obscured] (In, Out and Through by default). Krysta stands outside it and targets a goblin inside: the goblin is Obscured to her (1 Bane (Field)), and she is Obscured to the goblin (1 Bane (Field)), so neither gains a Boon. If another goblin stands behind the cloud and Krysta's line of sight passes through it, that goblin is Obscured to her too.
>
> A thick bush is [OT: Hidden, In]: Krysta hiding inside it is Hidden to enemies outside, while she still sees them Clearly.

## Objects

An unattended **object** (a door, crate, pillar or created [[Walls|Wall]]) is not a creature.

- **Immunities:** Objects ignore **Resolve** damage, **Psychic** (`Ps`) and **Phantom** damage, and **conditions** (except applicable [[Lingering]] effects, such as burning Fire or Acid Lingering), unless a card says otherwise.
- **Breaking:** Most breakable objects use a **Threshold** (one Action must deal at least that much damage to break them; less does nothing). Outside an encounter, the GM can let repeated blows break it.

## Walls

A **Wall** is a barrier created by an Action or a feature. The effect that creates it is written **[Wall: Kind, Break]** in its text, such as **[Wall: Low, 5 or 1 AP]** or **[Wall: Full 1, 5 or 2 AP]**, or **[Wall: Passable]** when creatures can walk through it. A solid wall that nothing breaks writes **Unbreakable** in place of the Break: **[Wall: Full 2, Unbreakable]**.

**Placement.** A solid wall (**Low** or **Full X**) needs whole unoccupied squares on solid ground (no creature or object), while a **Passable** wall doesn't need unoccupied squares, unless the card says otherwise. For a [[Wall]] area, only the first square needs [[Line of Effect]] from its creator; the rest connect square to square. A created wall is an area of terrain: using the same Action again ends your earlier wall, unless it is **Persistent** (see [[Areas|Replacing an area]]).

**Kinds.**

- **Low** (waist-high, half a square tall): blocks movement and Forced Movement; its corners are [[Corners|solid]]; it gives **Medium cover** to a standing creature one square tall behind it; for a larger, Prone or elevated creature, use [[Cover|side-view Cover]] (a Prone one can have Total cover, and then no [[Line of Effect]]). It doesn't block Line of Effect or Sight otherwise. A creature can climb or vault over a Low wall as [[Difficult Terrain]] (no check; they can't end their movement on it).
- **Full X** (**X** squares tall, opaque unless the card says you can see through it): blocks movement, Forced Movement, [[Line of Effect]] (**Total cover**) and Sight up to height **X**; its corners are solid. A creature taller than **X** squares, or standing above the wall, checks [[Cover|side-view Cover]] as normal. Climbing a Full wall follows [[Climbing]] (1 AP, Athletics DC 13). A partial or created wall doesn't block Hearing or Tremorsense unless it encloses a space completely.
- **Passable:** doesn't block movement, Forced Movement or Line of Effect by default, has no solid corners and causes no [[Collision]]. It applies the terrain or effect its card writes ([HT], [OT], Difficult Terrain or a Save).

**Breaking a wall.** A solid wall (**Low** or **Full X**) breaks one square at a time. An Action that deals damage and targets a creature can target one square of a solid wall instead: only its damage applies.

- **Defenses:** Each square's Defenses equal its creator's Action DC (or Power DC for a spell; **10** for a wall with no creator). Against a [Save] Action, it automatically gets **Tier 1**. An [Area] Action that covers its square targets it, whoever made the Area (even with Safe, since walls aren't creatures).
- **Threshold or AP:** A square breaks when one Action deals it damage equal to or greater than its **Threshold** (less does nothing and doesn't add up; any [[Resistance, Weakness and Immunity|Immunity or Weakness]] printed on the card applies), or when an adjacent creature spends the printed **AP** to clear that square (an At-will Action with no traits, no roll and no free hand needed). Solid physical walls ignore Resolve and Phantom damage unless a card says otherwise.
- **One square at a time:** Breaking a square removes the wall from that square only. An Action that breaks a wall square doesn't spill through onto creatures behind it unless the card says so.

**Crashing through.** When a [[Collision|Forced Movement]] slams a creature into a breakable wall square, each unused square deals **2** Collision damage to both the creature and the wall. If the unused squares reach the wall's Threshold, spend **the fewest that reach it** (3 squares, 6 damage, against Threshold 5): the wall square breaks and the creature takes that damage.

If several wall squares are in the creature's way, solid corners included, the origin chooses the order and spends squares on each. The creature moves on, with the squares left, only when nothing blocks their next step. Otherwise they stop there, and the squares left are an ordinary Collision. If the unused squares don't reach the Threshold, the wall holds: the creature stops in the last legal square and takes the Collision damage for all of them.

@@DIAGRAM:wall-break@@

## Reach

**Reach** is how far your body reaches: how far you can interact with things in the world. By default, every Folk has a Reach of 1: you can reach 1 square from your position.

When an Action shows "Reach" as its distance (touching an ally, grabbing an object, tripping a creature), it means your Reach. Weapons don't change your Reach: they have a [[Weapon Range|Range]] of their own (a Reach above 1 adds to the Range of your melee weapons).

You can't target a creature or an object beyond the distance of an Action (its Reach or its range).

@@DIAGRAM:reach@@

### Weapon Range

Every weapon has a **Range**, melee weapons included. An Action whose distance is **Weapon** uses the Range of the weapon you use for it. [Weapon] Actions have that distance unless they say otherwise.

- **How it is written.** A Range is written like the ranges of ranged weapons: normal / far (1 Bane) / maximum (2 Banes). Range Banes have no name: they add up with Field Banes (see [[Named Boons and Banes]]). A single number is a normal range with no far or maximum range. Most melee weapons have Range 1.
- **Reach above 1.** Your Reach above 1 adds to every number of the Range of your melee weapons: with Reach 2, a Longsword attacks at Range 2. It doesn't change the Range of a ranged or thrown attack.
- **Long.** A weapon with the [[Long]] property takes 1 Bane (Field) against adjacent creatures.

### Weapon Actions and Your Weapon

A [Weapon] Action takes its distance and its Melee or Ranged nature from the weapon you use for it, and from how you use it. With a Ranged weapon, or a weapon with the Thrown property when thrown, it uses the weapon's ranged Range and counts as a [Ranged] Action (Prone's Bane applies to it). With a Melee weapon used in hand, it uses the weapon's melee Range and counts as a [Melee] Action (Prone's Boon applies). A [Weapon] Action that has the Melee or Ranged trait itself needs a weapon used that way; an Action with no Weapon trait needs none (a spell: see [[Spells and Range]]). While you have a free hand, you can use your [[Fists]] as your weapon.

## Engaged

You are **Engaged** if you are adjacent to an enemy (next to you, even diagonally) and both of you can be Engaged. Being Engaged does not depend on what you perceive: an enemy next to you that you cannot see still Engages you.

Being Engaged needs [[Line of Effect]]: when a wall or another obstacle leaves neither of you Line of Effect to the other, you aren't Engaged with that enemy. One of you having it is enough for both.

A condition can say that you can't be Engaged, as [[Unconscious]] does. A creature that can't be Engaged is never Engaged, and the creatures next to that creature are not Engaged with them.

By itself, being Engaged does nothing. Other rules use the word, such as [[Ranged Combat While Engaged]] below.

@@DIAGRAM:engaged@@

### Ranged Combat While Engaged

Using a [Ranged] Action while you are [[Engaged]] is very hard: the roll is **[[Favored and Doomed Rolls|Doomed]]**.

When you use a [Ranged] Action against a creature that is Engaged with a creature other than yourself, you suffer **1 Bane (Field)**. An Action with an Area doesn't take this Bane: it covers a patch of ground, so the crowd around a creature doesn't shield it.

## Flanking

A creature **threatens** every enemy they have [[Line of Effect]] to within the **normal range** of a Melee weapon, for as long as they wield it. What only stops them from using its Basic Attack for now (no AP, the 3-Strike limit, [[Staggered]]) doesn't remove the threat. Some conditions, such as Unconscious, cause a creature to threaten no one, and a weapon with the [[Non-threatening]] property doesn't threaten, unless a feature says otherwise. The far range of a Melee weapon doesn't count, and a Melee weapon with the Long property doesn't threaten adjacent enemies.

Like [[Engaged]], threatening does not depend on what you perceive, but it uses range and not adjacency: a creature with a Range 2 weapon threatens an enemy 2 squares away, which is not Engaged with them.

Two creatures **flank** an enemy when both threaten the enemy and they stand on **opposite sides** of the enemy: the second is within 45° of the straight line from the first through the center of the enemy's space (the angle is at the enemy's center, from the center of each flanker's square; the 45° edge counts, and a larger flanker can use any square of their space). Next to a one-square enemy, these are the three squares across from you. A creature that flanks an enemy gains **1 Boon (Field)** on their [Melee] Actions against that enemy; more flankers add nothing. But if an **ally of that enemy threatens the flanker**, the flanker gains no Boon (they have to watch their own back). The Boon counts toward the limit of 2 Field Boons (see [[Named Boons and Banes]]), so it leaves room for another, such as a [[Prone]] target's.

Blue tokens are allies and red-brown tokens are enemies. A badge is the Boon that creature gets on [Melee] Actions against the creature in the middle (G, John in the fifth picture) or against D in the last one.

**Example 1: Opposite sides.** Philip and John stand on opposite sides of a goblin and both threaten the goblin: each has 1 Boon (Field) on [Melee] Actions against them.

**Example 2: The three squares across.** Philip stands diagonally across from John: still opposite, 1 Boon each. A third ally beside John threatens the goblin too, but no one stands across from the ally: they gain nothing.

**Example 3: More flankers.** Five allies surround the goblin. Each has someone across from them: 1 Boon each, never more.

@@DIAGRAM:flanking1@@

**Example 4: Range 2.** Philip holds a weapon with Range 2 and stands 2 squares from the goblin, across from John. He threatens the goblin, so he flanks with John: 1 Boon each.

**Example 5: Three goblins on John.** Goblins A and C stand across from each other and flank John. Philip threatens C, so C gains no Boon; A still has 1. Goblin B has no goblin across from them: nothing.

@@DIAGRAM:flanking2@@

**Example 6: Two lines of fighters.** Two lines of fighters face each other. D is the second fighter on the left. No one stands on D's far side, so no one flanks them.

@@DIAGRAM:flanking3@@

## Line of Effect

To target a creature with an Action, place an effect on a square, or do anything to a creature with a card or a feature (see [[Targets of Effects]]), you need **Line of Effect** to them: a straight line from the center of your square to **any corner of the target's space** (or the square) that nothing blocks. Walls and similar solid obstacles block a line. If all four corners are blocked, you have no Line of Effect and can't target the creature or place the effect there, even if you perceive it.

An area effect checks Line of Effect from its **[[Areas|Point of Origin]]** to each creature in the area (from the center of the space, when the Point of Origin is a creature's space).

A creature larger than one square (Large, 2 × 2 squares or bigger) that is targeting picks any square they occupy as their starting square. When they are the target, check each square they occupy and use the one with the least cover (if any square has Line of Effect, they can be targeted).

A line that only touches the end of a wall isn't blocked.

> [!tbd]
> Targeting mundane objects (other than created [[Walls]]) is not written yet.

## Cover

**Cover** is how well a target is protected from you. Count the corners of the target's space that are blocked from the center of your square:

| Blocked corners | Cover | Effect on your Actions against them |
|---|---|---|
| 0 | None | None |
| 1 | Low | 1 Bane (Field) |
| 2 | Medium | 2 Banes (Field) |
| 3 | High | **Doomed** (and no Field Banes from the Cover) |
| 4 | Total | No Line of Effect: you can't target them |

- **Creatures in the way.** If another creature is on the line from the center of your square to the center of the target's square, the target has **Low cover** (1 Bane (Field)); for a larger target, check each square they occupy, as for [[Line of Effect]]. The line must pass **through** the creature's space: a line that only touches it, at a corner or along an edge, doesn't count. **A Prone or dead creature gives no cover**: they lie too low to be in the way. Against an area, the creatures inside it never give cover ([[Cover against an area]]). Creatures never count as blocked corners, and cover doesn't add up: you take the highest cover that applies.
- **Low objects and height.** The same rule works from the side: draw the lines from the center of your space to the four corners of the target's space (their feet and their head). A low object (a crate, a low wall, a ledge) blocks only the lines that pass under its top: a crate half a creature's height blocks a standing target's two lower corners (Medium cover), none against a target standing on it, and all four against a Prone creature behind it.
- **Cover levels.** Cover runs in five levels: **None**, **Low**, **Medium**, **High** and **Total**. Lowering Cover by 1 level moves it one step toward None (High becomes Medium, Medium becomes Low), and never lowers **Total** cover unless the effect says so.
- **Cover and the rest.** Cover, High cover's Doomed included, applies to [Strike] and [Area] Actions, melee and ranged alike (Line of Effect still applies to every Action). Against a [Save] Action, Cover helps the target's Save instead, and only if the Action has an area or is [Ranged] (see [[Save Actions]]). Its Field Banes count with your other Field Banes. High cover gives no Field Banes, only Doomed; your other Field Banes still apply (Prone, Obscured). A target that is Hidden and behind High cover is still only Doomed once.

@@DIAGRAM:cover@@

@@DIAGRAM:on-the-line@@

## Areas

Some Actions have an **Area**, written on its own line, for example **Area: 1 Emanation**. These Actions have the [[Area]] trait. An [Area] Action can also have a **Distance**, on the next line: how far from the creature using the Action its area can be placed, for example **Distance: 10 sq.** You need Line of Effect to the Point of Origin to place the area. With no Distance, an Emanation is around the creature that uses the Action.

Every area except a [[Trail]] and a [[Wall]] spreads from a **Point of Origin**: for an Emanation, its target (a creature's space or a square); for a Line, your square, or the square you choose when it has a Distance (see [[Line]]); for a [[Burst]], its corner; for a [[Cone]], your square; for other areas, the point the Action says they start from. Unless an area has its own rule for height (a Line, a Cone), an Emanation, Burst, or Aura extends in all directions in 3D like a circle/sphere around its Point of Origin. The Point of Origin is a place, not the creature that uses the Action, which is still called the origin.

**A dead creature isn't a target of an area,** and an area's effects don't affect them.

**Replacing an area.** When you use an Action again and it creates an area of terrain or a placed effect, the ones an **earlier use** of that Action created end, unless the Action says they are **Persistent**. Everything one use creates stays together. The new area or effect is a fresh one. (An [[Unbound]] Action can't be used again while its effect is active.)

**Secondary areas.** When an Action without the Area trait creates an area as a secondary effect, an Overcast, or an Overreach, that area still follows the rules for [Area] Actions (such as Cover against an area and hitting Walls) for that area only.

### Cover against an area

[[Line of Effect]] and [[Cover]] are checked from the area's Point of Origin to each creature in it. **The creatures inside an area never give Cover against it**, to each other or to themselves: only walls and objects do. For example, an Ogre slams the ground in a 2 Emanation around themselves with three Goblins and Wes in it: Wes, behind a Goblin, gets no Cover from that Goblin, but a pillar between the Ogre and Wes still gives him Cover.

### Emanation

An Emanation, written with a value like **1 Emanation**, extends a number of squares around its **target**: a creature or a square. It affects every creature in its area unless the Action says otherwise. If its target is a creature, the origin decides whether that creature is affected too. For example, a creature that slams the ground in an Emanation around themselves decides whether they are affected.

If the Emanation is around the origin and stays on the map for a while (for example, it becomes Hazardous Terrain for 1 round), the origin's choice holds for as long as it lasts: the area affects the origin only if they chose to be affected.

An Emanation around a creature extends that many squares from every square the creature occupies, so it follows the creature's Size. A 1 Emanation around a Medium (3) creature covers 3 × 3 squares (their square and the 8 around it); around a Huge (5) creature, which occupies 3 × 3, it covers 5 × 5. An Emanation placed on a square stays in that place on the map, even if the ground or object there moves.

@@DIAGRAM:emanation@@

### Aura

An Aura is an area that **follows its origin**. It extends a number of squares from every square the origin occupies (the same footprint as an Emanation around that creature) and moves with them. It is written with a value, like **Aura 2**, and its Point of Origin is always the creature it belongs to. The origin decides whether they are affected themselves. A creature gains an Aura's effect as soon as they enter the Aura, and loses it when they leave. An Emanation, by contrast, is placed at a target and stays there.

### Burst

A **Burst**, written with a value like **2 Burst**, is centered on a **corner**, the point where four squares meet, never on the center of a square or on a creature. It affects every square whose center is within that many squares of the corner, measured in a straight line: a 1 Burst covers the 4 squares around the corner, and a 2 Burst covers 12 (a 4 × 4 block without its corners). Otherwise it works like an Emanation: it affects every creature in its area unless the Action says otherwise, and its Point of Origin is the corner, placed within the Action's Distance. A corner is within the Distance when at least one of the squares that touch it is.

@@DIAGRAM:burst@@

### Line

A **Line**, written with a value like **Line 10**, is a straight row of squares.

- **No Distance:** the Line starts from you. Its Point of Origin is the center of your square, and its value is how far it reaches. The first square of the Line is the one next to you.
- **With a Distance:** choose any square within that Distance that you have [[Line of Effect]] to as the Line's Point of Origin, and aim it in any direction from there. The Point of Origin is the first square of the Line, and **at least half of the Line's squares (rounded up) must be within the Action's Distance**: you can't place a Line at the edge of your Distance and point it away to extend your reach.

**Aim** it at any square. Draw a segment from the center of the Point of Origin through the center of that square, and take one square per step along the segment's longer direction: at each step, the square whose center is nearest to the segment. The Line goes on past the square you aimed at until the next square would be farther from the Point of Origin than its value (counted like any distance: every second diagonal counts 2; for a Line with a Distance, the Point of Origin itself is the first square, so a Line 4 has 4 squares straight). Only those squares are the Line, never every square the segment touches. A Line 10 from you is 10 squares straight, 8 squares at a slope like 2 to 1 or 5 to 2, and 7 squares on a diagonal.

- **Ties.** Where the segment passes exactly between two squares, choose a side before rolling: left or right, seen from above looking from the Point of Origin toward the square you aimed at. Every tie in that Line takes that side. A Line with no ties has nothing to choose. The two sides can differ in shape, and sometimes by one square: a Line 8 at a slope of 2 to 1 has 7 squares on one side and 6 on the other.
- **Larger creatures.** A creature bigger than Medium starting a Line with no Distance starts it from one of the squares of their space on the side they aim toward.
- **Walls.** A Line stops at the first square it can't enter (a wall or a solid obstacle): the squares behind it are not part of the Line. This matters for a Line that stays on the map, or Hazardous Terrain.
- **Height.** A Line is 1 square high unless the Action says otherwise: it doesn't reach a creature flying above its squares.
- **Targets and cover.** A Line affects every creature in its squares unless the Action says otherwise, and the Action is [[Several Targets|rolled once for all of them]]. [[Line of Effect]] and [[Cover]] are checked from the Point of Origin, as for any area, and the creatures in the Line give no cover to each other (walls still do; see [[Cover against an area]]).
- **No range Banes.** The Line's value is its reach, so a weapon's far or maximum range adds no Banes inside it. Other Banes still apply: Engaged for a [Ranged] Action, Cover from walls.

> [!example]
> You use a Line 6 and aim at the square 2 squares east and 1 south of you. The segment passes exactly between two squares at the first, third and fifth steps. You choose left: the Line takes the square directly east of you, then goes 1 south for every 2 squares east, 5 squares in all (the 6th would be 7 squares away). Had you chosen right, it would start with the square diagonally southeast of you: a different shape, the same number of squares.

@@DIAGRAM:line1@@

@@DIAGRAM:line2@@

@@DIAGRAM:line3@@

### Trail

A **Trail** is the squares a creature leaves during one movement: the square they started in and every square they passed through, the square they end in excluded. Its size is the movement's length. It has no Point of Origin: [[Line of Effect]] and [[Cover]] don't apply to it. However many squares it has, a Trail is one area (for Hazardous Terrain, see [[Hazardous Terrain|Once per turn-cycle]]).

> [!example]
> Krysta Advances 4 squares east with Cinder Stride. Her Trail is the square she started in and the three squares she passed through: four squares, one area of Hazardous Terrain. A goblin that walks along all four of them is affected once.

### Cone

A **Cone**, written with a value like **Cone 5**, starts next to you and widens as it goes. Its Point of Origin is the center of your square, and it is placed in one of two ways:

- **Straight.** It starts at a square directly in front of you (north, south, east or west). It covers the squares that are farther forward than to the side.
- **On a corner.** It starts at the square that touches your corner. It covers the squares that are both forward and to the side, on that corner's side.

It covers only squares within its value from you, counted like any distance. Exactly one of its squares is next to you.

- **Height.** The number in each square of the figures is how many squares up and down the Cone reaches there: 0 is your own height only. It is 1 less than the distance from you to the middle of that square's row, and it stops where the distance, with the height counted, would pass the Cone's value. The rows of a Cone on a corner are diagonal.
- **Larger creatures.** Your Cone also starts at one square: straight, choose any square along that side of your space; on a corner, the one that touches that corner. Count from the square of your space next to it. The Cone covers every square of your own height, and reaches up from your highest square and down from your lowest.
- **Targets and cover.** A Cone affects every creature with at least one square of their space in it, unless the Action says otherwise, and the Action is [[Several Targets|rolled once for all of them]]. [[Line of Effect]] and [[Cover]] are checked as for any area (see [[Cover against an area]]).

@@DIAGRAM:cone-straight@@

@@DIAGRAM:cone-corner@@

> [!example]
> Peter uses a Cone 3 straight ahead. Two goblins stand on a ledge 1 square higher than him. The first is next to him, in a square with a 0: the goblin isn't affected. The second is 2 squares away, in a square with a 1: the goblin is affected.

### Wall

A **Wall**, written with a value like **Wall 5**, is a chain of up to that many contiguous squares.

- **Placement:** Choose a first square within the Action's **Distance** and within [[Line of Effect]]. Each square after the first must share a **full side** (not just a corner) with the previous square, and with no other square of the same Wall (a Wall can bend and turn corners, but can't form a 2 × 2 block, branch, close into a loop, or shut a creature in: they keep at least one legal step out). Only the first square needs Line of Effect; a Wall has no Point of Origin (like [[Trail]]).
- **Distance:** At least **half of the Wall's squares (rounded up)** must be within the Action's Distance (matching [[Line]]).
- **Solid and Passable walls:** A solid wall (**Low** or **Full X**) needs unoccupied squares on solid ground unless the Action says otherwise; a **Passable** wall doesn't need unoccupied squares (see [[Walls]]).

@@DIAGRAM:wall-area@@

### Over heads and under feet

When you place an Emanation, a Burst, a Line or a Cone, you can place it **over creatures' heads** or **under their feet**. You have **1 Bane** on the Action. An Action with no roll and no Save can't do this.

- **On the map, the area covers the same squares.** It doesn't affect its own height. Over their heads, it affects only what is higher, as far up as it reaches in each square; under their feet, only what is lower, as far down as it reaches. In a square where it would reach only its own height (a 0 in a Cone's figure, any square of a Line), it reaches 1 square.
- **Its own height** is the height of the creature it starts from or is around: every square of that creature, for one 2 or more squares tall. For an area that starts at a square, it is that square's height; for a Burst, it is the height of the squares that rest on its corner.
- **In empty air.** An area with a Distance needs something to aim by: its Point of Origin must be in or touching the space of a creature you perceive, or touching something solid (the ground, a wall, a tree). You can also put it anywhere else in the air, within the Distance, for the same 1 Bane. You take that Bane only once, even if the area is also over heads or under feet.

> [!example]
> Victor uses a Cone 5 with Dave 2 squares ahead of him and an Ogre, a Large creature, behind Dave. He places it over their heads and takes 1 Bane. Dave is at Victor's height, so he isn't affected. The Ogre is 2 squares tall: their upper squares are in the Cone, so the Ogre is.

@@DIAGRAM:cone-heads@@

### Other areas

Any other area also affects every creature in it unless the Action says otherwise. [[Line of Effect]] and [[Cover]] are checked from the Point of Origin to each creature, and the Action is [[Several Targets|rolled once for all its targets]].

> [!tbd]
> Lines wider than 1 square are not written yet.

## Light

Light affects **Sight** (see [[Senses]]): the light **where a creature is** decides how well you see them.

A light source sheds **Bright light** in an Emanation of its size, and **Dim light** for the same number of squares beyond that. A torch with Bright light 4 gives Bright light in a 4 Emanation and Dim light from 5 to 8 squares away (an 8 Emanation). Beyond that, the light of the scene applies (daylight, night, a dark cave...).

A light has the same shape as an area: around a creature or an object it is an [[Areas|Emanation]], counted from every square it occupies, and a light placed on a corner is a [[Areas|Burst]]. So a Bright light 2 reaches the same squares as a 2 Emanation, and its Dim light works the same way with its own size.

@@DIAGRAM:light@@

Light never makes a square darker: where several lights reach, use the brightest one. A torch carried in daylight changes nothing. A creature is in one light level at a time, so its penalties never stack. A creature bigger than one square is in the brightest light of any square they occupy: you see the part of them that is lit.

### Bright

You see creatures in Bright light Clearly, and you move normally. Bright light is daylight outside, or the Bright light of a light source.

### Dim

When you target something that is in Dim light, the target is Obscured (see [[Senses]]). Dim light is twilight, a full moon, or the Dim light of a light source, such as the edge of a bonfire's light.

### Darkness

When you target something that is in Darkness, you can't see it: your other senses decide how you perceive it (usually Hidden, by Hearing), and it is Unsensed if none of them perceives it (see [[Senses]]). Squares in darkness are Difficult Terrain for you.

## Senses

You perceive creatures through your **senses**. Each sense lets you perceive some creatures as **Clear**, **Obscured** or **Hidden**. Use your best sense for each creature; a sense never makes a creature harder to perceive. A creature you perceive with none of your senses is **Unsensed**.

| Perception | Your Actions against them | Their Actions against you |
|---|---|---|
| **Clear** | Normal. | Normal. |
| **Obscured** | 1 Bane (Field). | 1 Boon (Field), if you are Clear to them. |
| **Hidden** | **Doomed**. | **[[Favored and Doomed Rolls\|Favored]]**, if you are Clear or Obscured to them. |
| **Unsensed** | You can't target them. | **[[Favored and Doomed Rolls\|Favored]]**, if you are Clear or Obscured to them. |

Actions with the [[Area]] trait ignore Senses: they target the creatures in their area however well you perceive them. An [[Auditory]] or a [[Visual]] one still affects only the creatures that can hear you or see you. A [Save] Action with no area doesn't: what the table gives your roll changes the target's Save, turned around (see [[Save Actions]]).

When you use an Action against a creature, ask two questions, in this order:

1. **How do you perceive them?** That is the "Your Actions against them" column: nothing if they are Clear, 1 Bane (Field) if they are Obscured, Doomed if they are Hidden. If they are Unsensed, you can't target them.
2. **Do they perceive you worse than you perceive them?** Only then do you gain the "Their Actions against you" column, read for how they perceive **you**: 1 Boon (Field) if you are Obscured to them, Favored if you are Hidden or Unsensed to them. **You never gain this against a creature that is Hidden to you, nor against a willing ally:** when you use Tend on an Unconscious ally, it doesn't matter that they can't perceive you.

@@DIAGRAM:senses@@

So two creatures that are each Obscured to the other each take 1 Bane (Field) and gain nothing, and two creatures that are each Hidden to the other are both Doomed against each other. A roll that is both Favored and Doomed is a normal roll (see [[Favored and Doomed Rolls]]).

Every creature has **Sight** and **Hearing**:

- **Sight:** You perceive creatures in Bright light as Clear and creatures in Dim light as Obscured. You can't see creatures in Darkness, creatures that [[Obscuring Terrain]] makes Hidden to your Sight, or creatures you have no [[Line of Effect]] to.
- **Hearing:** You perceive creatures that make noise within **10 squares** as Hidden, around corners and through walls, unless a **thick wall** is between you. Creatures in combat make noise, even when they don't move. A creature can [[Hide]] to stop making noise.

A **thick wall** is a wall at least **1 square** thick. A thick wall usually blocks Hearing and Tremorsense (one created by an Action doesn't, unless it closes a space completely: see [[Walls]]); the GM can rule otherwise for a wall that carries sound (a hollow wooden wall, a pipe through stone).

> [!gm]
> The 10 squares are for a fight, where everyone is loud and short of breath. Outside one, start from these:
>
> - **A quiet place** (a crypt, a forest at night): a shout is understood at about 20 squares and noticed much farther away. A normal voice carries about 10.
> - **An open door** lets every sound through. **A closed door** or **a thin wall** lets a shout through; of a normal voice, only a murmur.
> - **A thick wall** stops a shout. A blow on the wall itself, or a bell, can still be heard on the other side: you decide.

So in Darkness you usually still hear a creature, and they are Hidden to you; an invisible creature that you only hear is Hidden too.

### Hiding

The [[Hide]] Action makes you **Hidden** or **Unsensed** to some creatures **from Hide**. This is kept for each creature on its own: you can be Unsensed to one Goblin, Hidden to another and Clear to a third. Against a creature, you use whichever is worse for them: what Hide gave you, or what their senses give them.

- **Moving while hidden:** an Advance, an Evade or any other movement isn't [Subtle]: once it is resolved, Hide ends against every creature. To move and stay hidden, use [[Sneak]].
- **Finding a hidden creature:** [[Seek]] finds creatures that are Hidden or Unsensed to you from Hide; [[Point Out]] shows one you perceive to your allies. What Point Out gives an ally: a target Hidden only by Hide goes back to what the ally's own senses give, as if the target had never hidden, so Hide must be used again. A target Unsensed for any other reason (darkness, a wall, an effect) becomes Hidden to the ally until the target leaves their square, uses Hide, or becomes Unsensed to the ally again through a newer effect.
- **Reactions:** a creature to which you are Hidden can still react to you, and one to which you are Unsensed can't (see [[Reactions]]).
- **Hidden to every creature:** when the GM or an effect makes you Hidden without naming from whom, you are Hidden from Hide to every creature. A creature that finds you ([[Seek]], [[Point Out]]) perceives you with their own senses again; you stay Hidden to the others. It ends against every creature as Hide does when you move without Sneak or use an Action that isn't [Subtle].

**Hide ends** against a creature when any of these happens:

1. **They gain Sight of you:** if you have no High Cover against them, Hide ends against them ([[Lean|Leaning]] doesn't lower your Cover for this). If you were Unsensed to them and you have High Cover against them, you are Hidden to them instead.
2. **They find you:** their [[Seek]], or an ally's [[Point Out]], improves how they perceive you.
3. **You use an Action that isn't [Subtle]:** once that Action is resolved, Hide ends against every creature, and each perceives you with their own senses again. Attacking from Darkness leaves you Hidden by Hearing to the creature you attacked, not Clear: their senses still decide how they perceive you.

> [!example]
> Drak crouches behind a crate (High Cover) in a dark storeroom while two Goblins search for him. He uses Hide: against the first Goblin, which can't see him, he gets a Tier 2 and is Unsensed to that Goblin; against the second, which has Dark Sight and sees him over the crate, he gets a Tier 2 and is Hidden to that Goblin. He uses Sneak to reach the door. The first Goblin never sees him, so he stays Unsensed to that Goblin. The second one does: he stays Hidden to that Goblin during the movement, but at the door he has no High Cover against the second Goblin, so Hide ends against them at the end of his turn. On his next turn he strikes the first Goblin with his Basic Attack: the Action isn't [Subtle], so after it Hide ends, and the Goblin perceives him with their own senses again (Hidden, by Hearing, in the dark).

### Sight Senses

Sight Senses change how light works for your Sight.

- **Dim-light Sight:** For your Sight, Dim light counts as Bright.
- **Dark Sight:** For your Sight, Dim light and Darkness count as Bright.

### Other Senses

Other senses work in any light, but only within their range and conditions, and only to perceive creatures: they don't keep your Rolls from being Doomed while you are [[Blinded]]. Some examples:

- **Lesser Heatsight (6 sq.):** You perceive creatures within 6 squares as Obscured, if they give off heat or are much colder than their surroundings.
- **Heatsight (6 sq.):** As Lesser Heatsight, but you perceive them as Clear.
- **Tremorsense (6 sq.):** You perceive creatures within 6 squares as Clear, if they are on [[Rules Every Sense Follows|your ground]] and no thick wall is between you.

> [!example]
> A Goblin with Dark Sight stands in Darkness, and Krysta, who has only Sight and Hearing, stands in Bright torchlight. Krysta can only hear the Goblin, so they are Hidden to her: her Actions against them are Doomed, and their Actions against her are Favored. The Goblin sees Krysta Clearly.
>
> A Snake with Lesser Heatsight attacks Krysta, and both are in Darkness. Krysta is warm, so the Snake perceives her as Obscured (1 Bane on their Actions), while she only hears the Snake (Hidden: Doomed against them). The Snake is Favored against her, and their 1 Bane (Field) still counts: they roll 3d12, keep the two highest and subtract 1 (see [[Favored and Doomed Rolls]]). In Dim light, the Snake's heatsight would give them nothing more than their Sight.
>
> A Cave Worm with Tremorsense loses Krysta when she climbs a rope: she is no longer on their ground. If she is also quiet (she Hides) and it is dark, she is Unsensed: the Worm can't target her. Had she stayed on the floor and used Hide, she would be Unsensed to them too, since a sense never ends Hide: the Worm would have to Seek her.
>
> Krysta and a Goblin, neither with Dark Sight, fight in Darkness. Each only hears the other, so each is Hidden to the other: both are Doomed against each other, and neither is Favored.

The GM decides how creatures perceive each other when it isn't obvious.

### Rules Every Sense Follows

**A sense is written in full where it is granted:** on a card, a folk's feature or a creature's stat block. The senses above are examples. Every sense, wherever it is written, follows these rules unless its own text says otherwise:

- **A sense never ends [[Hiding|Hide]].** Only Sight does, as Hiding says. Against a creature Hidden or Unsensed to you from Hide, your senses give you nothing more: use [[Seek]].
- **Your ground.** A creature is on your ground when they stand, crawl or lie on the same ground or floor as you. A creature that flies, climbs, swims or is carried by something else isn't on your ground, and a floor above or below you is another ground.
- **Walls.** A sense that stops at a thick wall stops at it whatever the wall is made of, unless the GM rules that this wall carries it (see thick wall, above).
- **Conditions that name a sense.** [[Blinded]], Darkness and anything else that stops Sight stop only Sight and the Sight Senses: every other sense keeps working. In the same way, [[Deafened]] stops only Hearing.
- **Asleep and Unconscious.** An [[Unconscious]] creature, a sleeping one included, perceives nothing: every creature is Unsensed to them.
