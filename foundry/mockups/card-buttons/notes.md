# The chat card's buttons: three directions (mockup, 2026-12-12)

Lucas: "I want a few mockups (3) on the chat card, buttons only. The buttons dont really look that good." Nothing is built. Build: `node foundry/mockups/card-buttons/build.mjs && node foundry/mockups/card-buttons/shots.cjs`.

The cards are the system's own (`chatcards.mjs`, the real stylesheets, v0.0.755) at 292px, the chat sidebar's width. Five cards in every row: Sylwen's Basic Attack with Steady Draw (the screenshot), a card with only Damage, a card with two extras, a Save card (Roll), the damage message (Apply all, Apply).

## What is wrong today (`today.png`)

- Foundry's own button rule lifts every card button from the 22px `cards-chat.css` asks for to 32px (`.cc-btn` sets no `min-height`; measured in `df-button/foundry-v0710.png`). This is most of the weight. All three directions set `min-height: 0`.
- The extra and Damage are both bold 700 at 11.5px, so the outlined one competes with the filled one, and its long label is a second heavy box.
- With `min-height: 0` every card gets shorter (Sylwen's: 255px to 237px), and so do Roll, Apply and Apply all.

## A. Slim pair (`a.png`; 898 bytes, 7 rules)

- Every card button 24px tall, 12px, weight 600. Damage stays the one filled bronze button; its dice a little smaller.
- An extra keeps its outline but in the card's quiet border color with muted ink; the bronze line and full ink come on hover.
- STYLE-3: the table look as written (one filled button for the thing clicked, outlined for the rest), no new shape, no new color.
- The smallest change: same places, same wrapping as v0.0.711's option A.

## B. One box (`b.png`; 1007 bytes, 7 rules)

- Same 24px Damage. An extra has no box at all: a line of bronze text ("+ Steady Draw (1 AP: 2dE)") beside Damage, underlined on hover.
- STYLE-3: fewer boxes (the foot holds one), the bronze accent carries the meaning "you can click this", as the card's name already does.
- The long label stops looking cramped because nothing frames it. Two extras read as two words in a row under Damage.

## C. Ledger bar (`c.png`; 1400 bytes, 10 rules)

- The buttons take their own full row under the target. Each extra is a flat bar (the band color, no outline) with its name at the left and its cost in muted regular type at the right; Damage (26px) closes the row at the bottom right.
- STYLE-3: a ruled ledger line rather than a kit button; flat fills, no pill, no outline inside the card's outline.
- Two extras stack as two bars of the same width; Damage sits beside the last.
- Needs two things the others don't: see "Unsure" 1 and 2.

## Light (`light.png`)

Sylwen's card and the two-extras card in A, B and C with the light tokens. No rule is theme-specific.

## Unsure

1. **C changes markup by one span.** The cost "(1 AP: 2dE)" is wrapped in `<span class="cc-xcost">` and drawn without its brackets, so it can sit at the right in muted type. That is one element added (`chatcards.mjs` `extraBtns`, and the offer would carry the cost apart from the label). A and B are CSS only. The same span would also help A and B if wanted.
2. **C moves the buttons' group.** It always takes its own row, where today (v0.0.711, option A of `df-button/round2`) it stays on the target's row when it fits (the popped-out chat, 420px). At 292px an extra never fits beside the name anyway. Lucas chose against a full-width row in that round, for a different reason (where the extra goes), so this may be a no.
3. **The several-targets card** (the shared bar holds the buttons) is not drawn here. A and B need nothing more there; C's grid rule is scoped to the foot and would need its own rule for the bar.
4. **B's affordance.** A text action is less plainly a button. It rests on the bronze ink and the "+"; on a touch screen there is no hover.
5. **A's wrapping with two extras** is today's (`wrap-reverse`): whether the pair lands under Damage or one beside it depends on the labels' widths. Not changed here (a layout question, not a look).
6. The 32px is measured from a screenshot of v0.0.710, not from a running Foundry. If Foundry's rule differs in V14's current build, "today" is off by that much; the directions are not (they set their own height).
7. "Never the Same Way Twice" as a second extra is a stand-in for a long name (from `df-button/round2`), not a card of the game.
8. Thrown, Release, Regrip and the Effects' Apply / Save buttons are not drawn; they are `.cc-btn` too and would take the same height and type.
