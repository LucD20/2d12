# Bugs found by group C's tests

Line numbers are of this branch's `foundry/twod12`. Each has a red check in the test named.

## 1. Heat Haze's 0 AP Version freezes Foundry (n869-heat-haze-cover)

- **What:** the use starts itself over without end. The browser tab stops answering; no smoke is put on Ragde. From the roll dialog and from the Token HUD.
- **Where:** `module/split.mjs:34` marks the view with `noAreaAp: Number(ap)`, which is 0 here, and `module/actions.mjs:632` asks `!item.noAreaAp`, which is true for 0: the view is made again and `useAction` called again, for ever. The same test is at `module/actions.mjs:1351`.
- **See it:** Ragde (level 1), Fire Gate active, Heat Haze, 0 AP, Use.
- **How sure:** very sure. In a copy where both lines ask `item.noAreaAp === undefined`, the checks turn green. In Node the loop was still running after 96 seconds.
- **Since:** v0.0.870. The older tests n871, n872 and n869 read the data and never used the Action.

## 2. A Trail burns squares the creature didn't cross, on two of the four diagonals (fx10-trail-light)

- **What:** going up and right or down and left, the Trail also holds the squares beside the diagonal. From column 15, row 15 to column 13, row 17 it holds 13,16 and 14,15 besides 15,15 and 14,16. The other two diagonals are right.
- **Where:** `module/trail.mjs`, `pathSteps` (lines 14 to 24): it samples the token's top left corner plus 2 px, not its center, so a small step off the line falls in the next square.
- **See it:** Kaela (level 1) with Cinder Stride, moved down and to the left.
- **How sure:** very sure. The book (Chapter 3, Trail) says the squares passed through.

## 3. Move back gives back squares, not what they cost (n969-wolf-back)

- **What:** when Move back stops partway (the last square where the Reaction could come), the movement given back is the number of steps. The Wolf goes back 3 steps that cost 5 (Difficult Terrain) and gets 3, so walking the rest of the same way buys a second Advance (1 AP left instead of 2). Moved back to its start, it is right.
- **Where:** `module/moment.mjs:1271` hands `steps` to `backRefund` (line 1769).
- **See it:** the test's second half: Durgan (level 1) beside the Wolf, so that Rebuke could also come one square later.
- **How sure:** very sure.

## 4. The Situational row "Dragging" stays after the drag ended by itself (n1001-drag)

- **What:** with the turn order at the top of the screen (the default) and Durgan not targeted, the HUD's row "Dragging: each square..." with "End the drag" stays after the last square is picked. The drag itself is over.
- **Where:** `module/held.mjs`, `endDrag` (line 135) takes the flag off and doesn't ask for a redraw; `module/hud.mjs:1384` redraws on `updateCombatant` only for `chargeUse`, or with the Order tab.
- **See it:** step 4 of the test, then look at the HUD before touching anything.
- **How sure:** fairly sure. In a live world another redraw (a hover, a selection) may hide it soon.

## 5. Lay On Hands' Setup movement costs an Advance (w949-paladin-looks)

- **What:** the straight line of its Setup is meant to be part of the Action, but the movement buys an Advance: AP 4 to 2, against 4 to 3 when he doesn't move. The Expect says nothing of the AP.
- **Where:** `module/setup.mjs:116` to 124 calls `pickStraightLine` without giving the free squares; the picker's confirm (`module/chargepick.mjs`) then pays by `chargeMovement`.
- **See it:** Lay On Hands with 4 AP, moved 2 squares in the Setup; read the AP.
- **How sure:** quite sure (the AP is read after the whole use, on the test's map).
