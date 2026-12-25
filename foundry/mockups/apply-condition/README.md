# Mockup: apply a condition from the Token HUD

**Built (v0.0.992): C** (Lucas, 2026-12-25: "C, with the count down not having second, it disappears if you click anywhere else"), with A's window for Lingering. Dazed asks its value first (it takes AP at once). Not built: the number keys and several tokens at once.

A mockup. Nothing in `foundry/twod12` changes. Open `index.html` (one file, no outside request). Rebuild: `node foundry/mockups/apply-condition/build.mjs`.

## The request

Lucas, 2026-12-25, with a screenshot of the window "Hindered: Sylwen": "Mockup a new 'apply effect' window. While it is good, i belive it can be better, faster and more intuitive."

## What is slow today

- The name is written three times: the window's bar, the header, the footer.
- The value and the end are two closed lists. Each costs two clicks (open, pick) and hides its choices until opened.
- The usual answer (no change) still needs a trip to Apply. The window opens in the middle of the screen, away from the palette, and can cover it.
- The value is a number field. Nothing says what Hindered 1 does to this creature.
- Daunted, Provoked and Grabbed ask their source in a second step, after Apply.

## The three options

- **A. A compact window, every choice a button.** The frame of v0.0.987 (`pw-ask`): the name in the bar, the rule as the bold sentence, Apply at the left, Cancel at the right end. Rows of buttons: Value, Names (Staggered), By or Of (a source), Lasts, Rounds. It opens beside the palette at the clicked row's height. Weak at: one click more than B in every case; it is still a window over the map.
- **B. The palette's row opens in place.** The click opens a strip under the row, the group's whole width. The Value row marks. A click in the Apply or Rounds row puts the condition on. A second click on the row applies the marked end. Lingering opens A's window (five choices, no end to click). Weak at: rows under the strip move while it is open; buttons 24 px high; a long list of sources doesn't fit.
- **C. Apply at once, correct after.** The click puts the condition on with its defaults. A strip stays beside the token for 8 seconds; its buttons change the condition that is on; Undo takes it off. Weak at: a wrong condition is in play for a moment (Dazed takes AP when it goes on); players see two changes; a timer can close the strip too early; four conditions must ask first anyway.

In all three the last line says what the condition does to this creature, in Chapter 8's words ("Sylwen's Speed 6 becomes 4").

## Clicks

Counted from the click on the palette until the condition is on. A closed list is 2, a number field 1. The page counts them live under each picture.

| Case | Today | A | B | C |
|---|---|---|---|---|
| Prone | 2 | 2 | 2 | 1 |
| Hindered, until removed | 2 | 2 | 2 | 1 |
| Hindered 2 (EoT) | 7 | 4 | 3 | 3 |
| Provoked 2 by the Goblin Sneak (1 round) | 6 | 5 | 4 | 4 |
| Lingering 1d6 Fire (Bo/In) | 5, and typing 1d6 | 4 | 4 | 4 |

## Pick: B

One rule for every condition: open, choose, the last click puts it on. Nothing wrong is ever in play, so nothing needs an undo or a repair. The hand stays where it clicked. B ties C wherever a choice is made and loses one click on the two cases with none. If the usual case must be one click, C, with Dazed left out of it.

## Also drawn

- Keys, once the picker is open: a digit sets the value (0: None where the value is optional), Left and Right move the marked end, Enter applies, Escape leaves.
- Several tokens selected: the strip names them and the line stops quoting one creature's numbers.
- Already on: the row shows the value and the end under the name. Click +1, right-click −1, as today. Shift+click opens the strip with what it has marked; each button changes the condition at once; Remove and Close at its end.

## What building B touches

- `module/statuspal.mjs`: the strip's markup and its clicks (a pure function for the rows, as `pick()` in `page.js`); the state line of a row that is on; the keys.
- `module/conditions.mjs`: `condChoices` and `overOf` stay; `condWindow` and `condModel` go or shrink to Lingering's window; `askApply` takes the answer from the strip. `module/effects.mjs wrapConditions`: the first click no longer applies.
- The line that says what it does: a new pure function from the item's rules and value (the hover text has no numbers). Here it is written by hand for 16 conditions.
- CSS: `apply-condition.css`, sections 1 to 4, into `primitives.css`, `chrome.css`, `items-dialogs.css`; the Classic lines into `look-classic.css`. `PickWindow` needs a position option for Lingering's window.
- Tests: the palette's click tests (first click opens), a test for the strip's model, the gallery's Token HUD (`gallery/looks/rest/g5.mjs`).

## Open questions

1. In B, a second click on the open row applies the marked end. Should it close the strip without applying?
2. Should the source default to the creature the GM has targeted? Provoked would lose a click.
3. Staggered's first row is Reactions, Round, Encounter and [Spell]; the other 57 are behind "Other trait". Which belong in the first row?
4. Value and Rounds show 1 to 5, and "6+" opens 6 to 10. Today's fields go to 20. Is 10 enough?

## Not true to the real thing

- Foundry's Token HUD and window frame are stand-ins (their CSS is not in the repository). The palette's rows are copied from `groupPalette` (it needs a DOM); groups, names and stylesheets are live. `#token-hud` is a class here because the HUD is on the page several times.
- The map, the tokens and the rings on them are HTML; in Foundry they are PIXI.
- The lines that say what a condition does are written by hand from Chapter 8. Conditions without one show the item's hover text or first sentence.
- Sources are four fixed creatures. Hidden names, distance order and a cut-off for many tokens are not drawn.
- C's strip is beside the token on the side away from the palette; where it goes when that side is off screen is not drawn.
- The palette keeps its full height here. In Foundry it is capped at 70% of the window and scrolls, so an open strip low in the list may need a scroll.
- Font Awesome icons are redrawn stand-ins.
