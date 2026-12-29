# Group C's live recipes: what stays red on the bench, and what is guessed

58 parts of 17 tests: 55 auto, 3 looks, none with a player. Run: `node smoke.mjs --only recipes-c.mjs` (about 4 minutes).

The bench has no map, so half of this group is red there. A second, private bench (`/root/work/reset/bench-plus-c.mjs`, not in the repository) adds by hand what is
missing: a Region's drawing and its test of a point, the price of a step, a ruler label, light sources, an Item's window, enriched chat text, the scene
controls, the sound, tokens that have an owner. There 53 parts pass, 4 fail and 1 is skipped. It is a stand-in too: only Lucas's Foundry is the proof.

## Red because of a certain bug (red in Foundry too, until fixed; bugs-C.md)

- n1001-drag#4.2: the Situational row "Dragging" stays after the drag ended by itself (bug 3).
- fx10-trail-light#1.2: a Trail down and to the left burns two squares beside the diagonal (bug 2).
- n869-heat-haze-cover#1: SKIP while the installed actions.mjs holds `!item.noAreaAp` (bug 1, it freezes the tab). With both lines fixed in a copy it runs and passes.

## Red on the bench only

No layout or style sheet:
- n953-ah-line-cone#2: what the mouse finds at a point of the picture. Red on the private bench too.
- w949-paladin-looks#2: the contrast of the Guard line. Red on the private bench too.

No map of Foundry's (the ruler and its label, a step's price, Regions, light, a drawing's place):
- n1001-drag#2: no label, no price of a dragged creature, no area drawn during a drag.
- n1001-drag#3, #4: the bench's tokens have no owner, so the held creature isn't moved.
- fx10-trail-light#1, n931-area-air#1, merge-ot-zone#1: a Region isn't drawn (its squares are right).
- fx10-trail-light#3, #4, fx5-zone-light#2 (BROKE): no light on a token.
- n1015-ogre-line#2: no label, and the bench drops a 2 by 2 token one square off.
- n969-wolf-back#1, n989-pew-drag#1: Difficult Terrain has no price.
- n969-wolf-back#2 (BROKE): Move back is only for the token's owner.
- batch-b-motion-perf#3: a drawing has no place on the screen.

Other pieces the bench lacks:
- n953-ah-line-cone#1: the scene controls' button (the part opens the 2d12 Tools itself and goes on).
- n931-area-air#2: Foundry's list of notices on the screen (the notice itself is read).
- n964-cone#1, #flow (BROKE), fx5-zone-light#1: an Item's window, a Region's double-click.
- n877-battering-charge#3, n864-squares#1, #flow, #flow.2 (BROKE), #flow.3 (SKIP, it needs #1): the cards' text isn't enriched, so it has no buttons.
- batch-b-motion-perf#flow (BROKE): no AudioContext.

## Seen red on purpose

On the private bench, in copies: the drag's area and the drag's price (n1001-drag#2), E on the bar (n1015-ogre-line#1), Move back's refund (n969-wolf-back#2), the
notice (n931-area-air#2), the light put back (fx10-trail-light#3, #4), a Zone that follows its Effect (fx5-zone-light#1), the 1 Bane turned around
(n961-over-heads#3), the [OT] line of the tooltip (merge-ot-zone#1). Four other breaks stayed green: two are about a price that only Foundry gives
(n1015-ogre-line#2), two change nothing once the whole system runs (Move back's diagonal count, one of the hooks that puts a light out).

## Changed

- batch-b-motion-perf#3 was a look, now it is measured: the words' size and place at zoom 0.6, 1 and 2 (the ledger says so). The size may differ by a fourth: the
  system itself stops growing them at 1.5 and 0.6 times (mapmark.mjs `zoomScale`).
- n931-area-air#1 and fx5-zone-light#2 test what the system does today, as the ledger's "stale" says.
- n989-pew-drag uses a Region over the squares of the Burnt Chapel's own pew (8 to 11, rows 7 and 8), in the tests' scene, not the chapel itself.

## Assumed (not proven for Foundry V14)

Read in the API: `Region#bounds`, `#isVisible`, `RegionDocument#testPoint`, `EffectsCanvasGroup#lightSources`, a light source's `object`, `active`, `data.bright`,
`Token#brightRadius`, `#movementAnimationPromise`, `InteractionLayer#activate({ tool })`. Guessed:
- a drawing's shapes are in `geometry.graphicsData` (PIXI 7, and the smooth Graphics Foundry may put in its place): each with `shape`, `fillStyle`, `lineStyle`.
  If not, the parts that read filled squares, rings or dots fail with an empty list, all at once: n1001-drag#2, #4, n1015-ogre-line#1, n964-cone#2, #3, n877-battering-charge#1;
- a Region's `visible` is true on the map when its document's visibility is ALWAYS, with the token layer on;
- the ruler's label shows the cost, as Lucas's own reports of it say;
- "select" is a tool of the Regions layer, and two quick clicks made by a script on a Region are its double-click;
- a click event made by a script opens a `<details>`;
- the notices on the screen are inside `#notifications`, the scene controls' button has `data-tool="twod12-tools"` (the system reads it so);
- the browser lets a script watch `createOscillator` on its prototype.

## Runner

- The bench's `window` has no `dispatchEvent`, which `Runner#closeAll` calls when a question is left on the map: the whole run stops there. In Foundry it is fine. Every
  part here closes its own question at its end (`shut`), unless it says `keep`.
- A setup's `t` is over once the setup ends: a function kept in `t.shared` that uses it answers "the part is over". The end of recipes-c.mjs gives each setup a `t`
  that is always the running part's. Worth a line in the README.
- There is no `t` for a bare pointer event on an element (a press held and moved in a window's picture): n953 makes its own.
- `use({ tier })` and `roll({ tier })` are BROKE for an Action with no Tiers: `answer` here forces the Tier only when the window has it.
- smoke-rects-c.json has general selectors (a chat message, the HUD's rows, a bar's buttons): it is read for every group's run.

## After the first live run (2026-12-28)

- batch-b-motion-perf#2 (look) reads the words over the tokens while the map moves. On the bench "no words over other words" is red: a plate there has no size of its own, so the system cannot keep two apart. The headless test (`twod12/tools/tests/checklist/batch-b-motion-perf.mjs`) has sizes and is green.
- fx10-trail-light#4 gives the light one second: on a busy machine the bench passes it by a few ms.
