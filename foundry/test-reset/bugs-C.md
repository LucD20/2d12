# Bugs found by group C's tests

**The certain ones are fixed in v0.1.24** (2026-12-28). The rest of this file is as it was found, on v0.1.23; the answers to "For Lucas to decide" are in its section.

Line numbers are of this branch's `foundry/twod12`. The numbered ones have a red check in the test named; those under
"For Lucas to decide" have none (the test prints a NOTE with what it saw).

## 1. Heat Haze's 0 AP Version freezes Foundry (n869-heat-haze-cover)

- **What:** the use starts itself over without end. The browser tab stops answering; no smoke is put on Ragde. From the roll dialog and from the Token HUD.
- **Where:** `module/split.mjs:34` marks the view with `noAreaAp: Number(ap)`, which is 0 here, and `module/actions.mjs:632` asks `!item.noAreaAp`, which is true for 0: the view is made again and `useAction` called again, for ever. The same test is at `module/actions.mjs:1351`.
- **See it:** Ragde (level 1), Fire Gate active, Heat Haze, 0 AP, Use.
- **How sure:** very sure, and seen again by the review with a use of its own. In a copy where both lines ask `item.noAreaAp === undefined`, the checks turn green. In Node
  the loop was still running after 96 seconds. Group D's tests meet the same bug (bugs-D.md).
- **Since:** v0.0.870. The older tests n871, n872 and n869 read the data and never used the Action.

## 2. A Trail burns squares the creature didn't cross, on two of the four diagonals (fx10-trail-light)

- **What:** going up and right or down and left, the Trail also holds the squares beside the diagonal. From column 15, row 15 to column 13, row 17 it holds 13,16 and 14,15 besides 15,15 and 14,16. The other two diagonals are right.
- **Where:** `module/trail.mjs`, `pathSteps` (lines 14 to 24): it samples the token's top left corner plus 2 px, not its center, so a small step off the line falls in the next square.
- **See it:** Kaela (level 1) with Cinder Stride, moved down and to the left.
- **How sure:** very sure. The book (Chapter 3, Trail) says the squares passed through.

## 3. The Situational row "Dragging" stays after the drag ended by itself (n1001-drag)

- **What:** with the turn order at the top of the screen (the default) and Durgan not targeted, the HUD's row "Dragging: each square..." with "End the drag" stays after the last square is picked. The drag itself is over.
- **Where:** `module/held.mjs`, `endDrag` (line 135) takes the flag off and doesn't ask for a redraw; `module/hud.mjs:1384` redraws on `updateCombatant` only for `chargeUse`, or with the Order tab.
- **See it:** step 4 of the test, then look at the HUD before touching anything.
- **How sure:** sure that nothing in this path asks for a redraw (the review read it the same way). Not seen: how long the row stays in a live world, where the next
  selection or turn redraws it.

## For Lucas to decide

**Lucas answered on 2026-12-28 (branch `pack-answers-13`, v0.1.25):** A, Move back gives back what the squares had cost; B, the Setup's squares are free; C, the row names who is in the way.

### A. Move back partway gives back squares, not what they cost (n969-wolf-back prints it)

- **Today:** when Move back stops partway (the last square where the Reaction could come), the movement given back is the number of steps. The Wolf goes back 3 steps that cost
  5 (Difficult Terrain) and gets 3, so walking the rest of the same way buys a second Advance (1 AP left instead of 2). Moved back to its start, it is right.
- **Where:** `module/moment.mjs:1271` hands `steps` to `backRefund` (line 1769). The comment there (v0.0.453) says "the squares gone back return", so it does what was written.
- **The question:** should a Move back that stops partway give back what those squares had cost (5), or one for each square (3, as today)?

### B. Lay On Hands' Setup movement costs an Advance (w949-paladin-looks prints it)

- **Today:** with 4 AP, Lay On Hands with its 4 squares of Setup leaves 2 AP; without moving it leaves 3. The Expect says nothing of the AP.
- **Where:** `module/setup.mjs:115` goes to `pickStraightLine` and skips `handleMove`, which is what gives the free squares to every other Setup; the picker's confirm
  (`module/chargepick.mjs`) then pays by `chargeMovement`.
- **The question:** is the Setup's movement part of the Action's own AP (then this is a bug)?

### C. The roll window doesn't say whose cover it is (n869-heat-haze-cover prints it)

- **Today:** the cover is Ragde's and is Medium by his smoke, but the row reads "Medium cover. A creature is in the way.", with no name, and it doesn't say "Field".
- **Where:** `module/cover.mjs:176` (`coverWhy`); `coverBetween` already returns the names (`blockers`).
- **The question:** the Expect says "Medium cover (2 Field Banes) from Ragde": should the row name him (and Heat Haze), or is the Expect only saying where the cover comes from?
