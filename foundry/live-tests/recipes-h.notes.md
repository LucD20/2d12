# Notes on recipes-h.mjs

17 parts: 16 auto, 1 look. No player's window is needed.

## Red on the bench

None: `node smoke.mjs --only recipes-h.mjs` gives 17 PASS. grit-bars#5.last was red until the discs' order was fixed (`../test-reset/bugs-H.md`, 1).

## What the bench stands in for

`_bench-h.mjs` (only on the bench, not in dist): the browser that draws the token's SVG (rectangles, polygons and stripes; no gradient, no clip), Foundry's order of the map's layers and pictures, a token's bars, frame and icons, custom elements, `detachWindow`, the coins' places (their size is the style sheet's). The drawing itself, the element's class, `_drawBar` and the discs are the system's own code.
Classic's shine (a gradient) isn't painted there, so Classic's colors are seen whole only in Foundry.

## Broken on purpose

Each of these changes to the system's code turned its part red, and was put back:

- grit-bars#1: red and blue swapped; the bars 8% higher; Classic's picture drawn as Modern's. #1.2: Classic drawn as Modern, or with Modern's symbols; a symbol whose file is gone; the brain at the left; a name in a bar; a pale red under the white number.
- #1.3: a darker red; a dark line in place of the pale one at a bar's end.
- grit-bars#2: the token's bars 4 px higher once hurt; 1 damage too many; a trail that doesn't shrink; no trail; the Turn order's or the HUD's Vigor kept full.
- grit-bars#3: no crack; no broken heart; Grit's bright color taken away on the token, then in the HUD; the ribbon's word. #4: stripes that begin short of the right end; stripes with no gap; a click and a right-click exchanged.
- grit-bars#5: the discs' tier under the tokens; a frame that isn't shown (the bench's own). #5.beside, #5.last, #5.up: the discs in the tokens' layer; #5.up: each disc at its own token's elevation. With the mouse on Durgan the three parts move it away and pass; when that doesn't help they are BROKE and say to move the mouse. #6: a symbol whose file is gone; a sheet that goes back to the main window after a click; a right-click on Grit that hurts; the clicks exchanged.
- breaking-point#1: Dazed offered; other words; a second click that gives it again; no broken heart. #2: the first time not remembered; a heart that heals with Vigor. #3: a heart that stays broken after the encounter; the sheet's own redraw at its end taken out.
- grit-heal#1: no picture on a coin; the spent places first; coins of 22 px; the part of the line no longer cutting what is past it. #2: Vigor before Grit; another word on the button; the coin about to go with the wrong picture or none; Grit's bar grey; the shares left out of the chat.

The headless tests were broken the same way and went red each time.

Never seen red: that the HUD's bars and the Turn order's row don't jump (#2; the token's bars did), "whole inside its bar" and "nothing passes its own place" (#1.2), "one line" (grit-heal#1), "no text cut", the zooms (#1) and the drawing's width in its own window (#6). They are about real sizes, which the bench hasn't got. The headless check that Classic's drawing is another one didn't go red either; the live part did.

## What isn't a full proof

- "Easy to read" on the token is Lucas's (the one look), in Modern alone, at zoom 1. Both looks have the same sizes, dark ground, rim and bronze line; The colors are measured in both (#1.3).
- #1.3 has two limits. 3 to 1 for the pale line where a bar ends: WCAG 1.4.11 asks it of what one needs to read a drawing, and that is where a bar ends. 2 to 1 for the colors on the empty track: no standard, a floor of ours, right under the lowest of today. Measured: Modern red 2.8, blue 3.1, green 3.2, bright green 9.5; Classic, its shine counted, red 2.2, blue 2.1, green 2.7, bright green 7.7. A screen pixel is taken as the mean of the picture's pixels under it: how the graphics card shrinks it isn't read.
- "No symbols" on the token is read from the objects on its bar. A symbol painted inside the picture is the headless test's to find, and it does.
- grit-bars#5: the disc's place is compared with the layer that holds the token's frame and bars, and with the orc's picture in `canvas.primary.children`. The pixels under a disc aren't read. The live parts give the tokens their `sort` and elevation by hand; dropping them from the sidebar wasn't tried. Durgan stands at the orc's right, because his discs begin at the upper left.
- grit-bars#6 can't be seen before the window opens: if Foundry's app holds a window that a script opens, it is BROKE. The click there is an event, not the mouse.
- The green and the bronze of the coins are read from the pictures' files by the headless test; the live part checks which file is shown, that it loads, and its place.
- A double click is two clicks with nothing awaited between them.

## Assumed

- `ApplicationV2#detachWindow` and `#attachWindow` are in the public API of V14 (read there). `Token#border`, `Token#bars`, `Token#mesh.sort`, the token layer being in `canvas.interface`, and `canvas.primary.children` standing in the order they are drawn are not: each one missing ends as BROKE.
- `renderer.extract.canvas` of a Sprite gives its whole texture (recipes-e.mjs already reads one so).
- A pointer event made by the script takes Foundry's hover off a token (`t.mapMove`); else the part is BROKE and says what to do.
- Foundry draws `canvas.primary` by elevation, then `sortLayer` (tiles 500, drawings 600, tokens 700), then `sort`, and a script's token has `sort` 0: from what is known of its code, not read here.
