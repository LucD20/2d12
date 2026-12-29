# Notes on group A's live recipes

47 parts for 14 tests: 45 by themselves, 1 look, 1 with a player.

## Where they were proven

`smoke.mjs --only recipes-a.mjs` proves little of this group: 2 PASS, 12 FAIL, 27 BROKE, 5 SKIP. Its bench draws no real sheet (a window with two tabs stands in), makes no world Items, doesn't turn
the chat's `@Condition[...]` into buttons, reads no style sheet, and gives two unlinked tokens one actor. This group is about just that.

So the same recipes were also run on a private bench, outside the repository: `node /root/work/reset/live-a/smoke-a.mjs /root/work/wt/A [test id ...]` (`SHOW=1` for a line a part, `MODE=player` for the
player's part). It is `_bench.mjs` with the real sheets and their templates, world Items, drops, enriched chat, unlinked tokens, the ruler's cost, and the system's own style sheets read as a cascade
(colors, sizes in px, hidden or not). It has no layout. There: 41 PASS, 5 FAIL, 0 BROKE, and the player's part PASS.

`node /root/work/reset/live-a/mutate-live.mjs`: 10 things broken in copies of the tree (9 tests), each part went red; with the 3 AP chip's bug mended, its part went green.

## What stays red on the private bench

- n954-action-rows#3.3 (the 3 AP chip): **the certain bug** 2 of bugs-A.md. Red in Foundry too until it is fixed.
- w949-sylwen-looks#1: **the certain bug** 1 of bugs-A.md (3 squares away through the rubble is drawn, the ruler says 4 with 3 left). Everything else in that part held. Red in Foundry too.
- n954-action-rows#3 (the chip is easy to hit): no layout; every row's chips have the same box there.
- n979-npc-hands-magic#2 (the mouse finds the Where menu's first line): no layout; two lines have the same box.
- n928-faint-labels#3 (the title over a white map, in Light): the title's color is Foundry's own style, which no bench has.

## What stays red on the common bench

- No real sheet: n926 #1 and #flow, n954 all, n928#3 and #3.3, n1016 all, fx11#4, n920 all, n979#flow (n979 #2 waits for #1).
- No world Items (`Item.create`): fx10, fx11#flow, fx12, fx13.
- No buttons in the chat: n916 all, n918 all.
- No style sheet or layout: n926's look (no picture loads), n928 #1, #2 and #3.2, n986 #flow and #4, w949#2.
- Map: w949#1 (no Difficult Terrain in the ruler, no shapes to ask in a drawing), n979#1 and #1.2 (two tokens of one actor share it, so the turn never comes to the first).

## Looks

One: n926, the 12 painted tab pictures beside Modern's symbols, in one window. Everything else is measured.

With a player, one: n916, the player's click and the same foot in both windows.

## Decided here

- The window's title over a pure white map is asked 3 to 1, not 4.5: pure white is the worst map there is, and v0.0.928 itself took 3.9 for Light. The number goes in the report each time.
- What lies behind the HUD, whose panel is a little see-through, is taken as middle gray.
- The stale texts follow the system of today: Try it asks for no Action until the rule names one; the rules are on the Details tab; Pressed 1 is pressed with no token selected; Sylwen is given the Cuir Bouilli.
- Basic Attack is opened from the HUD, where the Fists are offered (bugs-A.md, 4).

## Checked against the docs (foundryvtt.com/api)

`ChatLog#processMessage` and its `deleteMessage` action; `EffectsCanvasGroup#testInsideLight(point, { condition })`; `Token#light`, a PointLightSource, undefined with no light; `JournalEntrySheet#pageId`;
`DocumentSheetConfig` is an ApplicationV2.

## Assumed

- `new DocumentSheetConfig({ document })` opens Configure Sheet for that document (the docs type its options as `any`), and its Save is `button[type="submit"]`. The sheet's own `[data-action="configureSheet"]` is
  pressed first; the report says when that did nothing. The window's fields are named in the report.
- Save there writes the setting `core.sheetClasses`: it is set to be put back with the others when it exists.
- A `DragEvent` made with `new DataTransfer()` keeps its data for the listener (the system's own drop listeners read `text/plain`).
- `processMessage` turns the new line of a typed text into `<br>`. If it doesn't, the message is made again with `<br>`, and the report says so.
- Foundry deletes a message at the press of its trash bin, or asks first in a DialogV2 (`button[data-action="yes"]`).
- PIXI 7's `Graphics#geometry.containsPoint` answers for the filled squares of the drawn movement area.
- The Journal's sheet marks a page's element with `data-page-id`.
- A sheet is drawn again within 450 ms of a change (`SERVER` in recipes-a.mjs). On a slow host raise it: a BROKE "not found" in fx10 to fx13 would be the sign.

## Runner

- A helper kept in `t.shared` that closes over `t` is dead in the next part ("the part is over"), as is `t` inside `onCleanup`. README.md says that `t.shared` is kept from part to part, not that. Here
  the shared steps are functions that take `t`.
- On the bench `closeAll` calls `window.dispatchEvent`, which `_bench-page.mjs` doesn't have: a part that ends with a movement bar open stops the whole run there. A browser has it. The Evade's part ends its
  own movement.

## After the first live run (2026-12-28)

- Foundry's page has a solid black ground under the map's canvas: `t.contrast` with `under` stops there, so what was asked over gray or white was measured over black. `overMap()` here takes that ground away while it measures.
- A choice in the roll window opens it anew and the old one stays on the page while Foundry closes it: `t.roll()` takes the first `.application.rolldlg`, the dying one. `choose()` waits until it is gone.
- `t.measure` asks TokenDocument#measureMovementPath, whose cost is the bare distance unless a cost function is given (API v14); Token#measureMovementPath counts the terrain. w949-sylwen-looks#1 stays red until the runner asks the Token; its area is also checked by itself.
