# Group D's live recipes: notes

47 parts for 21 tests: 41 auto, 3 looks, 3 with a player. `node smoke.mjs --only recipes-d.mjs`: 30 PASS, 11 FAIL, 0 BROKE, 3 SKIP, about 5 minutes (the player's parts aren't run there).

## Red on the bench, and why

Only the checks named are red; the part's others hold.

The map's pictures and icons aren't drawn there (a texture, Foundry's own icons on a token, a drag's preview):
- `n974-woven-seal#1`: the seal's picture is loaded.
- `n898-hex#2`: the seal's picture is loaded.
- `n1004-deafened-look#1`: the ear among the token's icons, and its disc.
- `n938-stoke-resolves#1`: the two discs leave the token.
- `n945-lingering#1`: the drop among the token's icons.
- `w949-tirza-looks#2`: the movement area drawn during a drag. The squares that the system gives the drag are checked, and right.

No style sheet:
- `w949-thaugrim-looks#1`: the contrast of the buttons.
- `stack-two-auras#1`: the opacity of the icon that doesn't count.
- `n880-warn-mark#1`: the ⚠'s color, contrast and size.

A certain bug (bugs-D.md, 2), so red in Foundry too until it is fixed:
- `fx10-own-fire#1` and `w949-ragde-looks#2.2`: the user of an Area is left out when another creature is in it.

## Skipped

- `w949-ragde-looks#1` and `#3`: Heat Haze's 0 AP never ends (bugs-D.md, 1). They read the installed actions.mjs and run once it no longer has `!item.noAreaAp`. In a copy with only that changed, both pass; `#1` then notes "Used this turn" (bugs-D.md, A).
- `n977-assess#1`: only where Dice So Nice is on. With a stand-in for it whose dice take 700 ms, it passes.

## Proved apart

- The three player's parts pass on the bench with a stand-in for the player who is connected. When the window opened on the GM's side instead, two of them (`w949-thaugrim-looks#2`, `n939-sustained#3`) went red.
- One of the ledger's mutations for each of the 21 tests, in a copy: each turns a check red that the bench can judge. Two more of them stay green there:
  - `n939-sustained`, step 3 (her AP is written late): the bench writes at once.
  - `w949-thaugrim-looks`, step 2 (the question after its buttons): the bench's boxes are given by hand.

## Assumed about Foundry 14 (not found in the docs)

- PIXI 7: a Graphics keeps its shapes in `geometry.graphicsData` (`shape`, `lineStyle`). The docs give Token#effects as a `Container<DisplayObject>`, a PIXI 7 type. Without it the part is BROKE.
- A texture says where it came from in one of `baseTexture.resource.src`, `.url`, `.svg`, `baseTexture.cacheId`, `textureCacheIds` (the system's tokenhalo.mjs reads the same ones).
- A sprite of `token.effects` for each icon, as tokenhalo.mjs counts on.
- `canvas.hud.token` is the HeadsUpDisplayContainer of the docs (its `token`, TokenHUD#bind and #togglePalette are there); the palette is named "effects".
- `game.tooltip` hears a `pointerenter` made by a script. The docs give its `element`, `tooltip` and the delay of 500 ms.
- Dice So Nice calls the hook `diceSoNiceRollComplete` with the message's id (the system's rollanim.mjs listens to it).
- A gradient's computed `background-image` lists its colors as `rgb()`, `rgba()` or `color()`.

## Runner

Nothing in runner.mjs was changed.
- `t.text` reads `innerText`, so a style's capitals and hidden words change it in a browser and not on the bench. These recipes read `textContent` (`say`, `tight`).
- `t.roll({ tier })` can't answer a Save's window: it has no "force this Tier". `save()` here sets the dice instead.
- `t.readable` doesn't count a gradient behind the words (Classic's buttons). `legible()` here does.
- The bench has a MutationObserver that never tells, so `t.appears` only works in Foundry. These recipes ask again every 10 ms.
- The bench lacks text enrichers, the actor's real sheet, a Token HUD, a tooltip, `Item.create`, a token document's owner, a move's options and flags with a path. `_bench-d.mjs` adds them, for this file's recipes and only on the bench (`game.version` says "the bench"); it isn't in dist. It also puts the map under the page.
- `window.dispatchEvent` is missing on the bench: closing a question still open at a test's end stops the runner there (seen only in a scratch run of the player's mode).
