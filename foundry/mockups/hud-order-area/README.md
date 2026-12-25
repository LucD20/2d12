# A glance at the turn order, above the HUD's right pane

**Built (v0.0.990): A**, Lucas, 2026-12-25: "A, but one more thing: There is no way to see how many actions each creature has at a glance, including yourself [...] add numbers on the token image". Each picture has that creature's AP; a squad's members are one picture each, so a number is always AP.

A mockup only: nothing under `foundry/twod12/` is changed and nothing is built. Made by Fable. Open `index.html` (one file, no outside request); the bar at its top switches Modern / Classic and Dark / Light.

## The request

**Lucas (2026-12-25, with a screenshot, a red box drawn above the HUD's right pane):** "one more mockup: the in the hud initiative is cool but the situational tab is very important, so we should add a small area above it. Remember some UI elements use this part so they would have to move up".

**Lucas, the same day, on what the area holds:** "Order should stay there, this is jus a quick glance, with current turn, next turn maybe some more turns, but it is a condesned version on purpose".

## The problem

With "Turn order: In the HUD" (`turnOrder: tab`) the order is the right pane's third tab. While Situational is open (a Reaction to answer, a question, a granted Action), nobody sees whose turn it is or who is next.

## What is drawn

A small area that stands on the HUD's gold top rule, over the right pane's column (298 px wide), only while a combat runs and only with `turnOrder: tab`. The Order tab keeps its list and every button. The glance has no button of the Order tab.

- **A. Name, then pictures (60 px).** Line 1: the acting creature's picture, name, AP, and the round. Line 2: "Next", then the following turns as pictures. Nine turns fit at 298 px.
- **B. Now and Next (58 px).** Two lines with a name each; the later turns as pictures at the right end. Three or four later turns fit.
- **C. One line (36 px).** Pictures only; the round at the left; the acting creature larger with the gold ring. Nine turns fit.

In all three: the ring's color is the side (the Order tab's colors; gold for the acting creature). "R?" on a picture is a waiting Reaction. A number on a picture is a squad (one turn). A gold rule with "Round 3" marks where the round ends. "+2" counts the turns that did not fit.

Left to the Order tab: initiative numbers, Strikes, movement left, the other creatures' AP, hidden and targeted marks, Swap, Next, the GM's Prev, Reset, End, Init and Begin, the AP buttons.

**Clicks:** a picture selects the creature and moves the view to it (`data-hud="orderpick"`, the Order row's click). The acting creature's line (C: the round) opens the Order tab (`data-hud="rtab"`). A click changes no size and no place in the glance.

**States drawn:** the moment of the request (a Reaction waits, Situational open), 4 creatures, 11 creatures with a squad of 4, the round's last turn, a creature whose name the player may not see, the GM beside a player (a hidden Goblin Sneak), the Order tab open, the party strip, a 200 px pane.

**No glance:** out of combat; `turnOrder: strip`; before Begin (Prep); the HUD folded; the party strip (my pick, G3).

## What stands above the HUD today

The glance as drawn is outside `.twod12-hud`'s box (absolute, like `.hud-players`), so that box keeps its 172 px. Readers of the box's top don't move by themselves: `hud.mjs` would export one function, the HUD's top between two x, which answers the glance's top over the pane and the box's top elsewhere.

| Element | File | How it finds the top today | In the glance's way | With the glance |
|---|---|---|---|---|
| Reaction stack | `module/stackpanel.mjs` placeHost (259), `defaultStackAnchor` | `.twod12-hud:not([hidden])` box top, 8 px above; the lower of it and the floating dock's top | Yes (340 px from the sidebar's edge) | Moves up |
| Turn dock, floating | `module/turndock.mjs` floatDock (294), `floatBox` | The lowest `.twod12-hud` box's top, 8 px above | Yes (270 px from the sidebar's edge) | Moves up; the stack follows |
| Callouts | `module/triggerfx.mjs` (116 to 127) | `.h3-wrap`'s top, 8 px above; right edge on `.h3-sit`'s | Yes, exactly there | Moves up |
| Zone tooltip | `module/zonetip.mjs` (89 to 91) | `#twod12-hud` box top; follows the mouse, flips up before it | Only with the mouse above the pane | Flips before the glance there |
| Roll tally | `module/rollanim.mjs` computeAnchorBottom (349) | Highest top of `.twod12-hud` and `#hotbar`, 22 px above | Not measured (its place across the screen) | Asks for the top at its own x |
| Toolbox | `module/toolbox.mjs` positionPanel (102) | `.twod12-hud` box top, 8 px above | No (left, beside the scene controls) | Stays |
| Action card from the HUD | `module/hud.mjs` showCardNow (895) | The clicked line's top, 8 px above | Only a card opened from the pane | Stays (opens over the glance, then closes) |
| HUD popovers | `module/hud.mjs` (823, 883, 930 to 1012) | Their button's top, inside `.twod12-hud` | No (left column and deck) | Stay |
| Order tab's AP buttons (GM) | `module/carousel.mjs` showApButtons, `floatPlace` (380) | Beside the hovered row | No | Stay; the glance's pictures don't open them |
| Pick bar, Lean bar with no HUD | `module/pickbar.mjs`, `module/leanbar.mjs` place (130); `styles/overlays.css` 387 | In the pane with a HUD; else fixed 86 px from the bottom | No HUD, no glance | Stay |
| Effects tray and its tips | `module/effects.mjs` positionPanel (1017), tip (1077) | The sidebar's edge and top, never the HUD | No | Stay |
| Time bar | `styles/overlays.css` 208 | In the flow at the top | No | Stays |
| Players list | `styles/hud.css` 50 | 6 px above the HUD's left end | No | Stays |

The other way (the glance inside the box, the HUD 60 px taller) moves every reader by itself, but across the whole width: the toolbox, the zone tooltip and the roll tally lose 60 px at the left and the middle too, and the HUD's fixed 172 px and its popovers' math need a second look.

## My pick

**A.** It names who acts, shows that creature's AP and the round, and nine turns fit. Bad at: the next creatures are pictures only (four Goblin Sneaks outside a squad look the same); it is the tallest, so the stack and the callouts lose 60 px of map.

B is bad at room: as tall as A, fewer turns, none of the later ones at 200 px. C is bad at names and shows no AP; it is the smallest (36 px). If the height matters more than the name, C.

## Decisions (answer "G1: A, G2: A ...")

- **G1. The design.** A, B or C. Pick: A.
- **G2. While the Order tab is open.** A the glance stays (nothing above the HUD moves on a tab click); B it hides. Pick: A.
- **G3. The party strip.** A no glance (the pane there is the Order list, always open); B the glance on top. Pick: A.
- **G4. A click on a picture.** A select and move the view; B only light the token. Pick: A.
- **G5. The acting creature's AP.** A shown; B left to the Order tab. Pick: A.
- **G6. How the panels above move.** A only those above the pane (one function in `hud.mjs`); B the HUD's box grows. Pick: A.

## What building touches

- `module/hudview.mjs`: `glanceHtml(order, { w })` (pure; this folder's `build.mjs` has it), called from `tokenBarHtml` before `.h3-side`.
- `module/hud.mjs`: draw it when `orderMode() === "tab"` and the combat has started; count the pictures from the pane's width; `bindOrder` for the pictures' hover; export the top between two x.
- `module/stackpanel.mjs`, `module/turndock.mjs`, `module/triggerfx.mjs`, `module/zonetip.mjs`, `module/rollanim.mjs`: call that function; re-place when the glance comes or goes (combat start and end, the setting).
- `styles/hud.css` after section 3b: `hud-order-area.css` (tokens only). `styles/look-classic.css` after section 26: its last block (paint only, t618).
- `foundry/gallery/looks/hud.mjs` and `shoot.mjs`: the glance's states. Tests: `glanceHtml` (squad, round mark, the count), the top function, t630's neighbors; `foundry/to-test.md`.

## Open questions

- **Hidden names.** `carousel.mjs` orderModel passes `c.name` (183) to every user, so the Order tab writes every name today. The mockup's "Foe" in a hidden name's place needs a rule: which setting hides a name, and what word stands there.
- **The roll tally's place across the screen** was not measured: whether it crosses the pane's column.
- **The callout and the Reaction stack** both sit 8 px above the HUD's right end by today's code; whether they overlap in play was not checked.
- **The floating dock** repeats the acting creature's turn right above the glance when the chat is closed.

## Not true to the real thing

- The Reaction stack, the Turn dock, the callout, the Effects tray, the sidebar and the map are stand-ins drawn for the page; their places follow the code's math (8 px above the HUD, the sidebar's edge), with the chat closed the HUD is kept where it is.
- Font Awesome is not in the repository: small drawings stand in.
- The party strip ends 55 px before the HUD's right edge at this width; the mockup sets the glance's right by hand.
- The HUD's data is made up (Aveline, level 1 Paladin). The contrast check composes the glance's see-through surface over the mockup's flat map color, not over a real scene.
- Foundry was not run.

## Rebuild and check

`node foundry/mockups/hud-order-area/build.mjs` writes `index.html` and `hud-order-area.css`. `index.html?look=classic&theme=light&mode=today|a|b|c&move=today|over|up&chat=open|call|closed` opens a state.
