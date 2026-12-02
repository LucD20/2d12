# Playtest 24, the HUD: trait icons (I1) and the Surge change (I2)

Mockup: `index.html` (open it in a browser; the button at the top right switches dark and light). Static, nothing applied to the system. Both items are style changes to the HUD's left column of v0.0.606 (`hudview.mjs` `idHtml`, `hud.css` `.h3-meta` / `.h3-surge`): no element is added, moved or removed, the bar stays 172px.

## I1. Icons for Speed, Reach, Size and Steadiness

In each `.h3-mc` cell the word (`.k`) becomes an 11px icon; the value, the cell's border and its 18px height stay; a changed value keeps the warning ink. Icon and value are centered as a pair (today the word is at the left, the value at the right). The cell keeps its `aria-label` ("Speed 6"); the icon itself is `aria-hidden`. No hover text.

| | Speed | Reach | Size | Steadiness |
|---|---|---|---|---|
| **A. Line** (recommended) | two chevrons | a point, a line, an end stop | four corners of a frame | an anchor |
| **B. Font Awesome** | person-running | ruler-combined | expand | weight-hanging |
| **C. Grid** | an arrow reaching a line | your square and the one you reach | a 2 by 2 grid, one square filled | a square set on the ground |

- **A. Line:** inline SVG on a 16px grid, 1.5 stroke, round ends: the weight of the HUD's own drawn marks (the Hiding marks in `hudview.mjs`). Reads cleanly at 11px in both themes.
- **B. Font Awesome:** Foundry's own solid icons (`fa-solid`, already used in the HUD for chevrons), so no new drawing to keep. Heavier than the row's text; the runner loses its shape at 11px. The weight in the mockup is a stand-in drawn in the shape of `fa-weight-hanging` (its path is not in the repository).
- **C. Grid:** drawn in squares, the unit all four values are counted in. The most "2d12", but Reach and Steadiness need a second look to read.

**Recommendation: A.** It is the lightest, matches the marks the HUD already draws, and every icon is one idea. If Lucas prefers pictures to signs, B's runner and weight with A's Reach and Size also work as a mix.

## I2. The Surge badge

At rest: the word Surge and the value, nothing else. On a change: the frame blinks once (0.7s, the accent) and the amount shows briefly, a gain in the success ink and a spend in the failure ink (the colors the Change Log already uses). The click still opens the editor and the log. The buttons under each badge trigger a gain of 1 and a spend of 2; "Slow" stretches the animation; "Show as with reduced motion" shows what `prefers-reduced-motion` gets.

- **A. Float:** the amount rises off the badge's top corner and fades (1.2s). The classic "floating number"; it crosses the HUD's top edge onto the map.
- **B. In place (recommended):** the amount sits beside the value, where the +X is today, and the value takes its color; both fade back (1.9s). Nothing leaves the badge and nothing moves.
- **C. Roll:** the value rolls to the new one (up on a gain, down on a spend, 0.3s); the amount is a small tag on the frame's corner, as Guard sits on the portrait (1.7s).

**Recommendation: B.** It is the calmest and the nearest to today (the same place, only temporary), and it never draws over the map or the name. A is the more noticeable one if the table misses changes.

**Reduced motion (all three):** no blink and no movement; the amount is shown still for 1.8s, then removed.

**For the build (not done here):** the badge is redrawn with the whole HUD, so the change has to be detected at render (the value against the last one drawn for that actor, or a new first entry in `flags.twod12.surgeLog`) and the class set after the redraw; a second change during the first restarts it. The delta `<span class="d">` leaves the resting markup (tests t372 to t374 may read it). Several changes in the same instant (a round starts and Escalation rises) should show as one sum.

## Questions for Lucas

1. I1: which set (or which icon from which set)? And is the icon and value centered in the cell right, or should the icon stay at the left and the value at the right as the words are today?
2. I2: A, B or C? And the colors: green for a gain and red for a spend (as in the Change Log), or the amount in plain ink?
3. I2: should the round's automatic gain (+1 at the start of every round) blink too, or only changes from an Action or the editor? The mockup assumes every change.
4. The NPC HUD shows the same `.h3-meta` row: the mockup assumes the icons apply to PCs and NPCs alike.
