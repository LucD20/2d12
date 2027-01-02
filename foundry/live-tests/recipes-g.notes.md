# Notes on recipes-g.mjs

21 parts: 20 auto, 1 look. None needs a player. The tests: `first-sign-in`, `conditions-by-hand`, `turns-by-hand`. The claims: `test-reset/ledger-G.json`.

## Red on the bench, and why

Nothing: `node smoke.mjs --only recipes-g.mjs` gives 21 PASS. conditions-by-hand#5.2 (the HUD's word) and #5.3 (the token's) were red until bugs 1 and 3 of `test-reset/bugs-G.md` were fixed.

`_bench-g.mjs` gives this group's bench what `_bench.mjs` hasn't got: films with a clock, labels that press their box, a sound whose way to the speakers is followed, Actor#reset. It is loaded only there. The boxes of `smoke-rects-g.json` are made up, so a place or a size that is green here says nothing about Foundry.

## The texts that can't be followed as written

- conditions-by-hand: Aveline (level 1) has 0 Longsword Mastery; Thwart Cut is locked before 10, so her HUD and her sheet don't list it. The recipe gives her 10. Card, pack or text: a question for Lucas (`test-reset/bugs-G.md`).
- turns-by-hand: no Tobin has Hearthward. It is Durgan (level 2)'s, who joins the fight and is also the flanking ally.

## Broken on purpose

Each of the 46 code claims and the 20 script claims was seen red with one change of the system's code (the changes: `mutation` in the ledger). In turns-by-hand#3 the bar that places Hearthward was also made to come 6 seconds late, as dice on the screen may do: still green.

- first-sign-in, "The Action takes no AP" (v150-by-hand.mjs): broken, that test stops with an error (the system asks about the AP, and its page has no window), not with a FAIL line.

Never seen red, for want of a layout: the checks of a place (whole on the screen, nothing over it, the example at the right of the switch, the count above the first row, the line under the card), of cut text and of contrast.

## What isn't a full proof

- The reload itself. What the window does when the world is ready is taken from its own registration and started again (parts #1, #1.2, #4 of first-sign-in). That Foundry calls it at a real load, and that the browser kept its settings over it, isn't seen.
- first-sign-in#1.2 opens a question of its own, never the system's "Update from the compendium": one press on Update there would replace the cards on his sheets. It is the same window (pickwindow.mjs), and whatever is pressed on it writes nothing. The real question is `first-sign-in.mjs`'s, headless.
- The first sign in window waits for every `.pickwin` on the page, and his Encounter Builder is one. When it is open, the parts that wait for the window take that class off it for their time, say so in a note and put it back; it stays open.
- first-sign-in#3 compares six areas of the page with how they are painted with Classic saved (at most 5% of the pieces may differ). Whether that paint is a good Classic is asked by the tests of Foundry's interface.
- first-sign-in#3.2 measures what goes to the speakers (an AnalyserNode beside them). The one question asks what he hears. A Foundry Interface volume of 0 is raised to half while they run, and said in the report; a low one isn't.
- How that volume goes back: it is written with `t.setting`, so the runner keeps his value before the first write. After the test, at the end and at **Parar** (also while the question is up) it is put back; after F5 or a crash, at the next press of the macro. Tried on the bench: 0 before, 0.5 while the question was up, 0 after Parar. If he moves the slider himself during the question, it goes back to what it was before the run.
- conditions-by-hand#3 reads that no window opened 2.5 s after the blow. The damage is as much Lethal as Nonlethal: with the switch on, that opens the GM's question at once.
- turns-by-hand#1: Lingering and Pressed are given by the system's own function, not by hand from the palette.
- Reactions are switched off in the two fights with damage or movement ("Offer Reactions"), so that none holds a step.

## Assumed

Read in the code or in other groups' recipes that ran in his Foundry: canvas.hud.token.bind and togglePalette; the ids #scene-controls, #sidebar, #players, #hotbar (one that isn't there is a note, not a red).

Not proven:

- `Hooks.once` can be replaced for a moment. If it is locked, the function is looked for in `Hooks.events.ready`.
- A click event sent to the slide of a switch, or to a picture's label, presses the box inside, as Chrome does.
- Films play in a window that is in view while the panel is over the page.
- A window of the first sign in that is already open when the tests begin (a new world) is closed with nothing saved, and named in the report. It opens again at the next load.
