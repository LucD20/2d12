# Dragging: which square the creature moves into (2026-12-25, waiting for Lucas)

Replaces the **Dragging** block of Chapter 8, Grabbed. New: the creature's square at every step, larger creatures, two held creatures. Gone: placing it anywhere within Reach at the end.

**Dragging.** When a creature Advances, it can drag a creature it holds. It says so before it moves.

- **Where it goes.** Each time the holder enters a square, the dragged creature moves into the square the holder just left. When the Advance ends, it stays there.
- **Cost.** Each square of the Advance costs the holder 1 extra square of movement for each creature it drags.
- **Larger creatures.** When either of them occupies more than one square, the creature's new space includes a square the holder just left. If several spaces do, the holder chooses. If the creature fits in none, the holder can't enter that square while dragging.
- **Two held creatures.** Each time the holder enters a square, it chooses which one moves into the square it just left. The other stays, or moves 1 square into a free square; the holder chooses. It must end within the holder's Reach: if it can't, that Grab ends.
- **Moving without dragging.** The holder can also Advance without dragging: the creature stays where it is, and the Grab ends if it is no longer within the holder's Reach.
- It is a [[Reposition]] without a value: it needs no roll, Steadiness doesn't reduce it, and it triggers no Reactions. The holder's own Advance still does.
- While dragging, neither of them can enter [[Hazardous Terrain]] or a [[Deadly Hazards|Deadly Hazard]], unless the dragged creature was already inside that same area.

> [!example]
> Wes has Speed 5 and holds a goblin on his left. He Advances to the right and drags it: each square costs him 2, so he moves 2 squares, and the goblin ends in the first square he entered. The straight way crosses a burning square, so he has to go around it.

The figures go here: `@@DIAGRAM:dragging@@` and `@@DIAGRAM:dragging-two@@` (drawn by `drag_diagrams` and `drag_two_diagrams` in `book/diagrams/diagrams.py`).
