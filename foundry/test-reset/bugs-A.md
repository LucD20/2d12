# Bugs found by group A's tests (v0.1.23)

**The certain ones are fixed in v0.1.24** (2026-12-28). The rest of this file is as it was found, on v0.1.23; the answers to "For Lucas to decide" are in its section.

Nothing was changed in the system. Each certain bug keeps its red check until it is fixed.

## Certain

### 1. Cuir Bouilli's Evade: the drawn area is bigger than what the ruler and the drag allow (red: w949-sylwen-looks, step 1)
- **What:** while the Evade's free square is unused, the movement area prices **every** square of Difficult Terrain as free, not only the first.
- **Where:** `module/moverules.mjs:49` `enterCostOf` (`m.firstFree ? 0 : 1`), asked for each square by `module/move.mjs:1626` `enterCost` (`moveRulesFor`), which `showRange`
  (`move.mjs:1648`) draws. The ruler (`move.mjs hardStep`, `shown.free`, v0.0.950) and the drag (`moveplan.mjs:117`) take the free square once.
- **See it:** Sylwen (Speed 6) in the Cuir Bouilli, rubble 2 squares deep beside her, Evade for 2 AP (3 squares). The square past the rubble is inside the drawn
  area; the ruler says 4, and the drag is refused: "Evade has 3 squares left." `node foundry/twod12/tools/tests/checklist/w949-sylwen-looks.mjs`.
- **Sure:** yes for the code; the drawn squares were read from the drawing calls, not from a screen. It needs 2 or more squares of rubble in a row.

### 2. On the sheet, an Action's "3 AP" chip opens its window at 2 AP (red: n954-action-rows, step 3)
- **What:** an Action with several costs has a chip each on the Actions tab; every chip opens the window at the first cost. The HUD's chips open at their own.
- **Where:** `templates/actor-sheet-pc.hbs:6`: `data-ap` is written only `{{#if (gt ../aps.length 1)}}`, but the row that `module/pcsheet.mjs:335-352` returns has no `aps`
  (the name is only a local constant, line 332), so `useStamp` (`actor-sheets.mjs:1453`) gets no AP. Since v0.0.441.
- **See it:** Aveline's sheet, Smite, the "3 AP" chip: the window has 2 AP pressed. `node foundry/twod12/tools/tests/checklist/n954-action-rows.mjs`.
- **Sure:** very (the template was drawn by the tests' own small Handlebars; with real Handlebars `../aps` is undefined in the same way).

## For Lucas to decide

**Lucas answered on 2026-12-28 (branch `pack-answers-13`, v0.1.25):** 3, the refused drag keeps the free square; 4, the sheet offers the Fists too; 5, Try it stays as it is (the test's text was rewritten).

No red check: each may be on purpose.

### 3. A refused drag uses up Cuir Bouilli's free square (in no Expect)
- **Today:** an Evade's drag into the rubble that is refused (too far) still writes `ignoreTerrain` "dt1" -> "dt0": the next, legal drag pays 2 for the first square of rubble.
- **Where:** `module/move.mjs:1540` (`if (!plan.ok) { if (plan.setTerrain) queueMove(...)`), with `moveplan.mjs:31`: "the hook writes the flag, refused or not, as before".
  The book (Chapter 15, Cuir Bouilli): "on each Evade, the first square of it costs no extra movement"; nothing says that a refused move counts.
- **The question:** should a refused drag keep the free square? It reads as an oversight, but the comment keeps it knowingly.

### 4. Opened from the sheet, Basic Attack's Weapon line has no Fists (n986-weapon-look, step 1)
- **Today:** Sylwen with only her Dirk held: from the HUD the line reads Dirk / Dirk, thrown / Fists; from the sheet's chip, Dirk / Dirk, thrown. The test opens it from the HUD.
- **Where:** the sheet's chip carries `data-weapon-id` (`pcsheet.mjs barOf`), so `useAction` skips the branch that sets `fistsToo` (`actions.mjs:939`). That branch's comment
  (v0.0.986, Lucas) says that the Fists are a choice beside the held weapon while a hand is free, and names no exception for the sheet.
- **The question:** should the sheet's chip offer the Fists too? Until then the test's Do should say "from the HUD".

### 5. Try it has no Action to pick for a rule about "their Rolls" (fx10-editor, step 2)
- **Today:** Try it asks for an Action only when the rule has a line about the Action or the weapon (`module/fxtry.mjs:17` `tryNeeds`). The test's Do, "pick Kaela (level 1)'s Fire
  Bolt", can't be done with its own rule.
- **The question:** was that a wish (always offer an Action), or only the test's text (rewrite it)?
