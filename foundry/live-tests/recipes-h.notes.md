# Notes on recipes-h.mjs

15 parts: 14 auto, 1 look. No player's window is needed.

## Red on the bench, and why

`node smoke.mjs --only recipes-h.mjs`: 14 PASS, 1 FAIL.

- grit-bars#5.last: a bug of the system (`bugs-h.md`, 1). It should be red in Foundry too until it is fixed: a disc of a token put on the map later covers the picture of the one beside it.

## What the bench stands in for

`_bench-h.mjs` (only on the bench, not in dist): the browser that draws the token's SVG (rectangles, polygons and stripes; no gradient, no clip), Foundry's order of the map's layers and pictures, a token's bars, frame and icons, custom elements, `detachWindow`. The drawing itself, the element's class, `_drawBar` and the discs are the system's own code.
Classic's shine (a gradient) isn't painted there, so Classic's colors are seen whole only in Foundry.

## Broken on purpose

Each of these changes to the system's code turned its part red, and was put back:

- grit-bars#1: red and blue swapped; the bars 8% higher; Classic's picture drawn as Modern's. #1.2: Classic drawn as Modern, or with Modern's symbols; the brain at the left; a name in a bar; a pale red under the white number.
- grit-bars#2: 1 damage too many; a trail that doesn't shrink; no trail; the Turn order's or the HUD's Vigor kept full.
- grit-bars#3: no crack; no broken heart; Grit's bright color taken away on the token, then in the HUD; the ribbon's word. #4: stripes that begin short of the right end; stripes with no gap; a click and a right-click exchanged.
- grit-bars#5: the discs' tier under the tokens. #5.beside: every disc over the map. #6: a right-click on Grit that hurts; the clicks exchanged.
- breaking-point#1: Dazed offered; other words; a second click that gives it again; no broken heart. #2: the first time not remembered; a heart that heals with Vigor. #3: a heart that stays broken after the encounter.
- grit-heal#1: no picture on a coin; the spent places first. #2: Vigor before Grit; another word on the button; the coin about to go with the wrong picture or none; Grit's bar grey; the shares left out of the chat.

The three headless tests were broken the same way and went red each time.

Never seen red: "nothing jumps" (#2), "whole inside its bar" and "nothing passes its own place" (#1.2), the line that doesn't break (grit-heal#1), "no text cut", "it loads", the zooms (#1) and the drawing's width in its own window (#6). They are about real sizes, which the bench hasn't got. The headless check that Classic's drawing is another one didn't go red either; the live part did.
With the sheet's own redraw at the encounter's end taken out, breaking-point#3 stayed green: something else also draws the sheet again then. The headless test has a check for that hook, and it went red.

## What isn't a full proof

- "Easy to read" on the token is Lucas's (the one look), in Modern alone, at zoom 1. Both looks have the same sizes, dark ground, rim and bronze line; Classic's red and blue are measured only as being other colors.
- "No symbols" on the token is read from the objects on its bar. A symbol painted inside the picture is the headless test's to find, and it does.
- grit-bars#5: the disc's place is compared with the layer that holds the token's frame and bars, and with the orc's picture in `canvas.primary.children`. The pixels under a disc aren't read. Durgan stands at the orc's right, because his discs begin at the upper left.
- grit-bars#6 can't be seen before the window opens: if Foundry's app holds a window that a script opens, it is BROKE. The click there is an event, not the mouse.
- The green and the bronze of the coins are read from the pictures' files by the headless test; the live part checks which file is shown, that it loads, and its place.
- A double click is two clicks with nothing awaited between them.

## Assumed

- `ApplicationV2#detachWindow` and `#attachWindow` are in the public API of V14 (read there). `Token#border`, `Token#bars`, `Token#mesh.sort`, the token layer being in `canvas.interface`, and `canvas.primary.children` standing in the order they are drawn are not: each one missing ends as BROKE.
- `renderer.extract.canvas` of a Sprite gives its whole texture (recipes-e.mjs already reads one so).
