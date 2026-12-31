# Notes on recipes-g.mjs

20 parts: 19 auto, 1 look. None needs a player. The tests: `first-sign-in`, `conditions-by-hand`, `turns-by-hand`. The claims: `test-reset/ledger-G.json`.

## Red on the bench, and why

`node smoke.mjs --only recipes-g.mjs`: 19 PASS, 1 FAIL.

- conditions-by-hand#5.2: a bug of the system (group G's bugs 1 and 3): an NPC at 0 is Dead on its sheet, "Dying" in the HUD, and on its token too when the switch was turned on after the damage. It should be red in Foundry until fixed. Headless: `checklist/_npc-down-word.mjs`.

`_bench-g.mjs` gives this group's bench what `_bench.mjs` hasn't got: films with a clock, labels that press their box, a sound whose way to the speakers is followed, Actor#reset. It is loaded only there. The boxes of `smoke-rects-g.json` are made up, so a place or a size that is green here says nothing about Foundry.

## The texts that can't be followed as written

- conditions-by-hand: Aveline (level 1) has 0 Longsword Mastery; Thwart Cut is locked and not listed before 10. The recipe gives her 10.
- turns-by-hand: no Tobin has Hearthward. It is Durgan (level 2)'s, who joins the fight and is also the flanking ally.

## Broken on purpose

Each of the 38 code claims and 18 of the 19 script claims was seen red with one change of the system's code in a copy (the changes: `mutation` in the ledger). The exception among the script claims is conditions-by-hand#5.2, which is red by itself.

- first-sign-in, "The Action takes no AP" (v150-by-hand.mjs): broken, that test stops with an error (the system asks about the AP, and its page has no window), not with a FAIL line.

Never seen red, for want of a layout: the checks of a place (whole on the screen, nothing over it, the example at the right of the switch, the count above the first row, the line under the card), of cut text and of contrast.

## What isn't a full proof

- The reload itself. What the window does when the world is ready is taken from its own registration and started again (parts #1, #1.2, #4 of first-sign-in). That Foundry calls it at a real load, and that the browser kept its settings over it, isn't seen.
- The question about the sheets is opened by the script (askRefresh), not by an update.
- first-sign-in#3: six areas of the page are painted anew; whether all of it looks Classic is asked by the tests of Foundry's interface.
- first-sign-in#3.2 measures what goes to the speakers (an AnalyserNode beside them). The one question asks what he hears. A Foundry Interface volume of 0 is raised to half while they run, and said in the report; a low one isn't.
- turns-by-hand#1: Lingering and Pressed are given by the system's own function, not by hand from the palette.
- Reactions are switched off in the two fights with damage or movement ("Offer Reactions"), so that none holds a step.

## Assumed

Read in the code or in other groups' recipes that ran in his Foundry: canvas.hud.token.bind and togglePalette; the ids #scene-controls, #sidebar, #players, #hotbar (one that isn't there is a note, not a red).

Not proven:

- `Hooks.once` can be replaced for a moment. If it is locked, the function is looked for in `Hooks.events.ready`.
- A click event sent to the slide of a switch, or to a picture's label, presses the box inside, as Chrome does.
- Films play in a window that is in view while the panel is over the page.
- A window of the first sign in that is already open when the tests begin (a new world) is closed with nothing saved, and named in the report. It opens again at the next load.
