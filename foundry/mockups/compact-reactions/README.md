# Compact Reactions, and Next on the turn order (mockup)

Lucas, 2026-12-25, playtest of v0.0.997: the Reaction choice "takes too much 'vertical space'"; the Situational tab loses its trigger sentence; a Next turn button on the dock and at the top of the Order and Combat tabs. Nothing in `foundry/twod12` changes.

**Built in v0.0.998 (Lucas: "mockups A and proposed are good"): A for both. `build.mjs` patches the code as it was at v0.0.997, so it no longer runs; `index.html` stays.**

- `node build.mjs` writes `index.html` (one file; switches for Modern / Classic and Dark / Light) and `compact-reactions.css` (the proposed CSS alone).
- `node shoot.mjs [folder]` writes one screenshot a section for each look and theme, and prints the heights and the dock's edges.
- The page draws the live code (`stackpanel.mjs`, `hudview.mjs`, `trackerview.mjs`, the system's CSS) and patches it. The classes `st-c`, `rxk`, `gl2` and `it2` only mark the proposal on the page.

## 1. The Stack window (340 px wide)

- **A.** A row is one line: portrait, "Shield of Faith 1R", who reacts, the allies, Pass. The buttons go under the name at three allies or with long names. No footer. The GM's Skip the rest and Cancel stand in the title line, and the event takes the line under it. "Waiting for 1" is dropped.
- **B.** A's rows; the footer stays for the GM, a player has none.

| Case (px) | Today | A | B |
|---|---|---|---|
| Two allies, GM | 127 | 93 | 104 |
| Two allies, player | 124 | 69 | 70 |
| One ally, GM | 110 | 93 | 104 |
| Three allies, GM | 127 | 114 | 144 |
| Three struck, one out of reach, player | 124 | 88 | 89 |
| Long names, GM | 127 | 114 | 144 |
| Two Reactions, player | 154 | 100 | 100 |
| Two Reactions, GM | 187 | 129 | 140 |
| One used, one waiting, GM | 157 | 123 | 134 |
| Begin, GM | 128 | 118 | 147 |
| While it resolves, GM | 128 | 118 | 128 |

**Pick: A.** It is the shortest in every case. B is taller than today when the event is long, because A and B wrap the event that today cuts with "…".

## 2. The Situational tab (the pane has 132 px under its tabs)

- **A.** The trigger sentence goes; today's two-line ally rows stay.
- **B.** The sentence and the question go. An ally is a chip on one line: picture, the map's number, name, "15→8", "Bloodied". A struck ally is a dashed chip with its reason.

| Case (px) | Today | A | B |
|---|---|---|---|
| One ally | 63 | 30 | 30 |
| Two allies | 94 | 61 | 55 |
| Two allies, one Bloodied | 94 | 61 | 55 |
| Three, one with no Line of Effect | 122 | 89 | 80 |
| Two Reactions | 192 | 121 | 109 |

**Pick: B.** One line an ally, and a chip is as wide as its own text, so a long reason never cuts a name.

## 3. The dock, the Order tab, the Combat tab

- The dock: Next at the end of its first line, when the model's `canAct` is true (the GM; a player on their own character's turn). The AP number takes the pip's colors (`--ui-ap`).
- The right edge: the dock fills the pane's grid column. The line at the pane's right is the macro bar's or the HUD's border, 1 px outside that column, so the dock stopped 1 px short (2 px in Classic without the macro bar, where the rim is drawn 1 px further out). Fix: `right: -1px`, plus a `--look-dock-out` token.
- Head lines: Next beside Previous turn; the acting row keeps Swap only. Icons centered in fixed-width buttons. Tooltips: Previous round, Previous turn, Reset this turn, Next turn, Next round, End the encounter.

## What the code needs

- `stackpanel.mjs` `rowHtml`: the cost inside `.st-nm` after the name. `stackPanelHtml`: the buttons and the note in `.st-head`, no `.st-foot`. `stack.css`: section 1 of the CSS.
- `hudview.mjs` `rxGroupHtml`, `rxManyHtml`: no lead line, one block for a message, chips. `hud.css`: section 2. `rxLead` stays for the card.
- `hudview.mjs` `glanceHtml`: the Next button. `orderBtnsHtml`, `orderPaneHtml` and `trackerview.mjs`: Next in the head, none in the row, `data-tooltip` on each button. `hud.css`, `chrome.css`, `look-classic.css`, `look-classic-tokens.css`: section 3.
- Tests that read these strings will need `--update`; the drag of the window (`.st-head`) and of the rows is untouched.
