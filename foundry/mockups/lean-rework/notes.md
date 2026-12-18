# Lean on the map: a rework (mockup)

Lucas, checklist v0.0.835 (n834-take-back): "clicking to lean stopped working. Lets rework it so it looks more intuitive and easy to click."

`index.html` is the page (static, written by `node build.mjs`); `mockup.png` is its screenshot. Nothing is built. The broken click is fixed apart from this.

## What was read

- The card: `book/cards/basic-actions.json` "Lean" (1 AP; Leaning until the end of your turn or until you leave your square; Line of Effect and Cover from one corner; your own cover 1 level lower; "You can stop Leaning at any time on your turn, at no cost"). The glossary line, and Chapter 3's "Leaning ends" on a Forced Movement.
- `module/lean.mjs` (the flag, `pickPeek`, `drawCorners`, the hooks), `module/cover.mjs` (the origin when Leaning), `module/loe.mjs` (the lines' look), `module/pickbar.mjs`, `styles/overlays.css` (`.twod12-linebar`), `styles/tokens.css`.
- `.claude/rules/foundry-style.md`, `styles/STYLE-MAP.md`, `.claude/rules/foundry.md`, `book/research/ai-writing-signs.md`; the `sit-fixed` and `turn-tracker` mockups for the format.

## How it works today

- While a creature has the `cornerPeek` behavior (the Leaning condition) and its owner has the token selected, `drawCorners` draws four dots on the corners of its square, above the tokens: radius 0.11 of a square, hit circle 0.2 (13% of a square each). Purple; the picked one pale pink.
- A click calls `leanTo`: the token's center goes 0.1 of a square past the corner by an L that crosses no wall (`mode: "past"`), or 0.4 toward it inside the square when a wall is in the way (`mode: "inside"`). The flag `lean = { corner, home, mode, via }` keeps the real square.
- The same dot again sends it back to the center; the creature is still Leaning, and cover is then counted from its best corner.
- The only instruction is a Foundry notice when the condition is applied. Nothing changes on hover. Nothing says what a corner gives: the lines need the Line of Effect tool on and a target. There is no button to stop Leaning; the condition is removed from the effects tray.
- Weak points: small targets that sit where neighbouring tokens and walls meet; the picked dot is under the leaning token's picture; the dots vanish when the token is not selected; the way back is not shown.

## The options

| | Clicks | Back / stop | Line of Effect shown | Cost |
|---|---|---|---|---|
| A. Brackets on the square | 1 on a corner | a mark at the square's center / Stop Leaning on the bar, Escape | on hover: ghost, lines, cover before and after | the smallest change: `drawCorners` plus a hover preview and a one-line bar |
| B. The bar picks | 1 on a bar button, or a key | Change, then a corner / Stop Leaning | on each button before any hover; the same preview on the map | a new bar layout (buttons with a second line); the cover for four corners is computed when the bar opens |
| C. Pull the token | press, pull, release | pull back / Stop Leaning | while pulling, from the nearest corner | hooks into Foundry's token drag; the highest risk |

- **A** keeps the click on the map, where the player is looking. The hit box is 0.56 of a square (31% of a square, 2.5 times today's) and leaves the token's middle free to select and drag. A corner the wall closes is drawn dimmer. Weak point: with creatures on the squares around, a box overlaps their tokens' corners, as the dots do today.
- **B** is the house pattern for a choice on the map and the only one usable by keys. It shows all four results at once. Weak points: the mouse leaves the map; "top-left" has to be matched to a corner by reading; the bar takes the HUD's ask slot for the whole turn unless it folds.
- **C** needs no target at all and the snap forgives a bad aim. Weak points: one gesture means lean or move by its length (a short move by mistake ends Leaning for good, a short lean by mistake is free); a touchpad drag is harder than a click; Foundry V14's drag ruler has to be held back inside the circle.

## Recommendation

**A**, with the one-line bar (instruction, the corner picked, Stop Leaning). Add B's keys later if wanted. The hover preview is the part that answers "easy and intuitive": it works in A and C alike and uses `coverBetween` with a corner that is not picked yet, which `cover.mjs` almost has (`peek(corner)`).

## Assumptions

- The handles are in the accent's gold (today: purple). The lines keep `loe.mjs`'s green and red.
- The preview is drawn only for creatures whose cover changes from that corner.
- "Stop Leaning" removes the condition (the card's free stop). "Back to the center" keeps it.

## Open questions

1. Whose cover does the preview show: your targets only (as the Line of Effect tool), or every enemy you can see?
2. Is "Leaning with no corner picked" (cover from the best corner) worth keeping, or does the center always mean "pick one"?
3. Should the brackets show while the token is not selected (during her turn)?
4. A corner closed by a wall: clickable and dim (as drawn), or off?
5. Keys for the corners: numpad 7 9 1 3, or none?
6. Stop Leaning on Escape: fine, or the button only?
