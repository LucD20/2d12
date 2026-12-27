# Bugs found by group A's tests (v0.1.23)

## 1. Cuir Bouilli's Evade: the drawn area is bigger than what the ruler and the drag allow (red: w949-sylwen-looks, step 1)
- **What:** while the Evade's free square is unused, the movement area prices **every** square of Difficult Terrain as free, not only the first.
- **Where:** `module/moverules.mjs:49` `enterCostOf` (`m.firstFree ? 0 : 1`), asked for each square by `module/move.mjs:1626` `enterCost` (`moveRulesFor`), which `showRange`
  (`move.mjs:1648`) draws. The ruler (`move.mjs hardStep`, `shown.free`, v0.0.950) and the drag (`moveplan.mjs:117`) take the free square once.
- **See it:** Sylwen (Speed 6) in the Cuir Bouilli, rubble 2 squares deep beside her, Evade for 2 AP (3 squares). The square past the rubble is inside the drawn
  area; the ruler says 4, and the drag is refused: "Evade has 3 squares left." `node foundry/twod12/tools/tests/checklist/w949-sylwen-looks.mjs`.
- **Sure:** yes for the code; the drawn squares were read from the drawing calls, not from a screen. It needs 2 or more squares of rubble in a row.

## 2. A refused drag uses up Cuir Bouilli's free square (not in an Expect; no red check)
- **What:** an Evade's drag into the rubble that is refused (too far) still writes `ignoreTerrain` "dt1" -> "dt0": the next, legal drag pays 2 for the first square of rubble.
- **Where:** `module/move.mjs:1540` (`if (!plan.ok) { if (plan.setTerrain) queueMove(...)`), with `moveplan.mjs:31`: "the hook writes the flag, refused or not, as before".
  The book (Chapter 15, Cuir Bouilli): "on each Evade, the first square of it costs no extra movement"; nothing says that a refused move counts.
- **See it:** the same Evade; drag past the rubble (refused); the ruler to the first square now says 2, and the bar takes 2.
- **Sure:** the behavior is certain (run headless). Whether it is wanted: the comment only says it was kept in the reorganization of v0.0.833; it reads as an oversight.

## 3. On the sheet, an Action's "3 AP" chip opens its window at 2 AP (not in an Expect; a NOTE in n954-action-rows)
- **What:** an Action with several costs has a chip each on the Actions tab; every chip opens the window at the first cost. The HUD's chips open at their own.
- **Where:** `templates/actor-sheet-pc.hbs:6`: `data-ap` is written only `{{#if (gt ../aps.length 1)}}`, but the row that `module/pcsheet.mjs:335-352` returns has no `aps`
  (the name is only a local constant, line 332), so `useStamp` (`actor-sheets.mjs:1453`) gets no AP.
- **See it:** Aveline's sheet, Smite, the "3 AP" chip: the window has 2 AP pressed.
- **Sure:** very (the template was drawn by the tests' own small Handlebars; with real Handlebars `../aps` is undefined in the same way).

## 4. Opened from the sheet, Basic Attack's Weapon line has no Fists (not in an Expect; low weight)
- **What:** Sylwen with only her Dirk held: from the HUD the line reads Dirk / Dirk, thrown / Fists; from the sheet's chip, Dirk / Dirk, thrown.
- **Where:** the sheet's chip carries `data-weapon-id` (`pcsheet.mjs barOf`), so `useAction` skips the branch that sets `fistsToo` (`actions.mjs:939`).
- **Sure:** the difference is certain; whether it is wanted I did not find written.
