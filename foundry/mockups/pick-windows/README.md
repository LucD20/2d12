# Pick windows (mockup)

**Request (Lucas, 2026-12-25, with a screenshot of Heckle's "Against which of its targets?"):** "Mockup also for these types of windows". Built in v0.0.987 (Lucas: "Build both mockups"): A for a creature, the compact frame for kinds 2 and 3.

Open `index.html` (one file, no outside request; the switch at the top changes the look and the theme; every choice can be clicked). `node build.mjs` rebuilds it; `pick-windows.css` is the proposed CSS alone.

## What is wrong today (the screenshot)

The name is written twice (the window's bar and the header under it), the window is 640 wide for two words, no picture says who is who, it opens over the map, and the question never says what the choice does. The two callers also pass the token's name as it is, so a player reads a name the GM hid. "Not enough AP" has two rules in a row above its buttons.

## The kinds (callers of `pickOne` / `pickTwo` / `pickConfirm` in `module/`)

1. **Pick a creature (2):** `inline.mjs` handleEffect (Heckle, `vs:held`), `automation.mjs` (an Effect with `against` on an Action with several targets).
2. **Pick one thing from a list (about 25):** `actions.mjs` (which weapon, a Split Action's mode, a once-a-day option, which version), `inline.mjs` (Reload), `hands.mjs` and `actor-sheets.mjs` (hands), `mastery.mjs` (4), `freeuse.mjs`, `extend.mjs`, `grants.mjs`, `moment.mjs`, `rest.mjs` (a Talent), `damage.mjs` (Choice damage), `down.mjs` and `twod12.mjs` (going Down), `escalation.mjs` (the encounter's end), `settingswin.mjs`.
3. **Confirm (about 20):** `combat.mjs` (Not enough AP, Frozen, End the encounter), `actions.mjs` (not your turn, 3 Strikes made), `actor-sheets.mjs`, `item-sheet.mjs`, `actionsheet.mjs`, `checklist.mjs` (remove, clear), `classwindow.mjs`, `down.mjs`, `rest.mjs`, `sleep.mjs`. `inline.mjs` 1191 (a rule's text with Close) is a reading window and is left out.

## Options

- **Kind 1, A:** the question in the HUD's Situational tab, by the live `pickBar`: the Action's name on the title line, whose Action at its right, one sentence that says what the choice does, the R7 rows (picture, number, the name where the user may see it), the same number on the token, a click on the row or the token.
- **Kind 1, B:** a window 320 wide: the name once (the window's bar), the sentence, a row a creature with its picture.
- **Kinds 2 and 3:** one compact frame (`pw-ask`), 320 wide (360 with two columns). The bar is the name. The body opens with the question or the fact. A choice is a flat row with a second line (whose, which hand, a state) and its cost as the cost chip; one click answers. The last row holds the button that goes ahead at the left and Cancel at the right end, the order of the HUD's questions.

## My pick

**A for a creature, the compact frame for kinds 2 and 3:** the creature is on the map, and only the HUD's question leaves the map visible, takes a click on the token and hides a name the player may not see.

## What building touches

- `inline.mjs` and `automation.mjs`: `pickOne` becomes `pickBar` with each target's token (the options need `token`, not only the name). The held Action's name and its user are not carried to Heckle's use today (`heldTargets` has `{ uuid, actorUuid, name }` only): `moment.mjs` would pass them, or the sentence falls back to "That Action is Doomed against which target?".
- `pickwindow.mjs`: a compact model for `pickOne`, `pickTwo` and `pickConfirm` (no `.cw-head`; the bar's title takes the name), rows with `sub` and `tag`; `items-dialogs.css` gains `pick-windows.css`, `look-classic.css` its last three lines. The larger windows built on `PickWindow` (Folk, Initiative, Senses) keep their header.
- Each caller's words: a title that names the thing, a question that says what the choice does, a second line where one exists. About 45 calls, most of them one line.
- Tests that read the pick window's HTML, the looks' shots (`gallery/looks/rest/g3.mjs`), a headless test that no creature question opens a window.

## Open questions

1. Kind 1: A or B?
2. The confirm's order: the main button at the left and Cancel at the right end (the HUD's order), or as today (Cancel, then the main button, both at the right)?
3. "Use it anyway" is red on all three rule overrides (Not enough AP and Frozen are red today; not your turn and 3 Strikes made are plain). Keep red for all, or for none?
4. A's tab shows two rows of named creatures before it scrolls, so with five Cancel is one row down. The same happens to Judge today. Leave it, or let the list take a third row?

## Not true to the real thing

- The map, its tokens, the gold ring and the number pin are drawn by the page; in Foundry they are PIXI (`mapmark.mjs`).
- The window's frame (bar, border, the ×) is a stand-in for Foundry's; the page lets a window shrink on a narrow screen, Foundry doesn't.
- The HUD is the live `tokenBarHtml` with invented data (Kaela's sheet, two Actions); it has no macro bar and no combat strip.
- After a click the page writes what the answer does; in Foundry the window or the question closes and the game goes on. The result sentences are mine.
- Quick Study with five targets is contrived: Assess has one target. It stands for any Effect aimed at one target of an Action with several.
- The second lines (whose weapon, which hand, what kind of thing) are data the callers don't pass yet.
- Font Awesome's icons are stand-in drawings.
