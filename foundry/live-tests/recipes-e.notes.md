# Notes on recipes-e.mjs (NPC cards and hit effects)

41 parts: 38 auto, 3 looks, no player part. Nothing here has run in Foundry yet.

## How it was proved

`node smoke.mjs --only recipes-e.mjs` stops after the first part: the bench has no `window.dispatchEvent`, which the runner's closeAll calls when a bar is left on the screen. With that one function added (in a copy), 18 parts pass, 14 fail, 9 break. The reasons are listed below.

So the parts were proved on a larger bench of this group's own, outside the repository: `/root/work/bench-e/` (`ext.mjs`, `paint.mjs`, `run.sh`). It adds what the bench leaves out: the texts' buttons (enrichHTML), a ticker, walls, a measured path, the scenes' compendium, a second token of one creature, a canvas with pixels, and the system's own style sheets read roughly. There, 38 parts pass and 3 fail; those 3 show bugs of the system. Ten changes that break the system (`mutate-live.mjs`, in a copy) each turn their part red.

## Red because of a bug of the system

They will be red in Foundry too, until the bug is fixed.

- `ash-acolyte#4.2`: a Wolf's Bite that misses gives no Evade 1 (bugs-E.md, 2).
- `n899-not-one-step#4`: Ash Catches and Pitch Pot's Lingering both burn (bugs-E.md, 3).
- `last-gasp#1`: two bugs. The Evade starts before the Save is rolled (bugs-E.md, 1). The other is new:
  **Dying Flare doesn't go off by itself.** It opens its "Use · Dying Flare" window, then the bar of its Emanation, and waits for a click on each. Her Evade starts about 0.6 s after the wisp falls, before Dying Flare's card is posted. `moment.mjs` runAuto calls runHere, which calls useAction without skipDialog. The headless test missed it because its kit answers the window. The Acolyte's Kindling opens its window too. The book (02-turns.md, Your own fall) says it "happens by itself".

## Red on the repository's bench only, and why

- No enrichHTML, so a card has no buttons in its text: `n984-orc-charge#1`, `ash-acolyte#4`, `ash-templar#flow`, `n902-howl#3`.
- No ticker and no canvas pixels: `ash-acolyte#2`, `n934-classic-hit#1` to `#5`.
- No style sheets and no theme on the page: `n934-classic-tally#1`, `#2`, `#3`.
- No walls: `n890-priest#5`, `w949-gm-looks#1`, `#flow`.
- No size of the scene, so no map: `w949-gm-looks#2`.
- One token for each creature: `ash-acolyte#1`.
- No compendium of scenes: `ash-acolyte#6`.
- No item sheet: `n890-priest#3`.

## What a part does otherwise than its test says

- `ash-acolyte#6`: the ravine is a Region with the same behaviors and flags as The Sunken Road's, made in the tests' scene. The scene itself isn't opened.
- `ash-acolyte#5`, `n899-not-one-step`: the token is moved with TokenDocument#move and the method "dragging", since a drag with the mouse can't make a corner.
- `ash-acolyte#4`, `last-gasp#2` and `#3`, `n899-not-one-step#1`, `w949-gm-looks#2` check what the system does today: the ledger calls their texts stale.
- `w949-gm-looks#2` replaces `game.clipboard.copyPlainText` while it runs, so Lucas's clipboard isn't touched. The browser's own clipboard isn't tried.
- `n934-classic-hit`, `n934-classic-tally#1`: skipped on a computer that asks for reduced motion.
- `autoApplyDamage` is off in every staging but `n934-classic-hit`, so that Apply is pressed as the tests say.

## Assumed

Read in the API docs (14.371): `Region#bounds`, `RegionDocument#tokens`, `Token#mesh`, `CONST.REGION_VISIBILITY` (0 and 4 show on the Regions layer only). Not proved:

- `Region#bounds` is in the map's pixels (`n892-templar#5`).
- `RegionDocument#tokens` is filled within 1.2 s of a forced movement (`ash-acolyte#6`).
- Foundry's own Combat calls combatTurnChange after a swap, or doesn't: `n984-orc-charge#2` writes down each call and the prior state it had. The bench calls none.
- `renderer.extract.canvas` of a sprite gives its whole texture, whatever the sprite's scale (`n934-classic-hit`). If not, the count of the icon's points is wrong, and only that.
- A PIXI text keeps its color in `style.fill` as a word or a number.
- A computed background-image keeps the gradient's colors in a form that `t.rgba` reads (`n934-classic-tally#3`).

## After the first live run (2026-12-28)

- "rows null", "asks nobody", "Spear Thrust's card": a window just answered stays on the page while Foundry folds it, and the next press fell on its dead button; and a Save Action's card gets its Saves in a second write. The runner's `$` leaves such windows out; `savers()` waits for that write. `CLOSING=400 node smoke.mjs --only ...` has the bench fold its windows too.
- ash-acolyte#1 was a bug of the system: Foundry's tokens named "Ash Acolyte 2", "3" were each a kind of their own, so no squad came (`initwindow.mjs creatureOf`). Its part names each one's squad when it fails again.
- n892-templar#3: every die on 7 made the d4s explode for ever: the runner's dice stop now.

## Runner

- `t.roll({ tier: 4 })` finds no button on an Action whose card has no Critical line (Smite): the window's "Force a Tier" has only 1 to 3. The recipe rolls a Critical with `t.dice({ tier: 4, need })`.
- Deleting a fight makes the system ask "The encounter ends". The window opens after the runner closed the windows, so it stays over the next staging. The recipes close it (`quiet`); the runner could after its sweep.
- `t.combat({ exact: true })` writes places near 1000, and the system then reads hundreds of empty places. Swap opens a window that lists them all.
- `t.contrast` finds no ground when a gradient is the only one. The recipe reads the gradient's colors (`onGradient`).
- `needs` lets a part run when the one it needs ended in FAIL (`n892-templar#6` after `#5`).
- The bench: no `window.dispatchEvent`, as above.
