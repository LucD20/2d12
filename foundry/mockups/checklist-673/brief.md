# The checklist on v0.0.673: three surfaces, two variations each (2026-12-05)

Static mockups; nothing is applied to the system. `node build.mjs` writes the six pages and `index.html` (each page one file, `checklist.css`
inlined; only the fonts are read from `../../twod12/fonts`); `node shoot.mjs` writes `shots/` (dark and light, 2x) and names anything wider than
its box. The colors are the system's tokens (`twod12/styles/tokens.css`), copied into `checklist.css`. Every page: `?theme=light`, or the
Light / dark link at its top right.

Shared by all six: **a number field is 22 px tall and as wide as two or three digits** (2.3 to 3 rem), its arrows hidden (the keyboard's
arrows still work); a choice is a joined set of square cells with the chosen one filled, or a square that is checked; no rounded pill, no box in
a box, no capital micro-label.

## 1. The NPC Builder tab (`npc-A.html`, `npc-B.html`; `?demo` changes a few numbers and adds a Resistance)

Lucas: "boxes are too big, the attributes and frame part is not organized", "very disorganized". The sample is the Orc Warrior (Standard, Health
50: Vigor 31, Resolve 19; everything else Moderate; Body +2, Mind −1, Appeal +1, Instinct +1; no Tag, no Immunity, Resistance or Weakness). The
ratings' cells work (the field, the CV's percent, the CV and the stat block follow). The stat block on the right is the same in both.

| | A: one grid | B: two columns and a band |
|---|---|---|
| Ratings | One line a rating, as today: name, field (3 rem), Low / Moderate / High cells, the CV's percent. Vigor sits under Health in the field's column, Resolve beside it. Damage has no field (its value is the cell). | Two columns of four lines: Health, Vigor and Resolve, Damage, Speed; Armor Defense, Ward Defense, Arms, Power. The cells are small and hold the presets; the heads read Low, Mod., High. |
| Attributes | One line on the names' column: the four in four equal columns, "+3 in all" in the CV's column. | One band with the frame: each field under its name (Body, Mind, Appeal, Instinct, In all; Size, Reach, Steadiness). |
| Frame | One line on the same columns: Size, Reach, Steadiness. | In the band, after a thin line. |
| Tags, Immunity, Resistance, Weakness | Tags under the frame; then three ruled lines and the line that adds one, its fields on the names' column. | One section, two columns (Tags, Immunity; Resistance, Weakness), the line that adds one under them. |
| Where Actions starts | about 700 px down the page | about 545 px (some 155 px higher) |
| Needs | any width | about 560 px for the form (below that the two columns would stack) |

Every line is 27 px (today 34 and more). Nothing was added or removed; in B the heading "Immunity, Resistance, Weakness" becomes "Tags,
Immunity, Resistance, Weakness" and the Tags line moves into it.

**Open questions**
1. A or B? (Or A's ratings with B's band for the Attributes and the frame: they are independent.)
2. B writes "Mod." above its cells for want of room. Fine, or should the heads go (the cells hold the numbers, the filled one is the rating)?
3. The Modifiers' fields read "2", their cells "+2" (a number field can't show a plus). Leave it, or make the Modifiers' and the Attributes' fields text fields that show the sign?
4. The Damage line: no field in A (today it repeats the word beside the cells). Agreed?

## 2. The Folk sheet in Edit mode (`folk-A.html`, `folk-B.html`)

Lucas: "the toggles can look a bit nicer and the number boxes are too big". The sample is the Human (every Attribute 0 with "the player chooses
two for +1"; Vigor +3, Resolve +2 with "the player chooses the side"; Speed 5, Reach 1, Steadiness 0, Medium). Both: the fields 2.6 rem by 22 px,
the steppers 20 px tall, each choice on a line of its own under the fields it changes, with no rule between the two.

- **A, a two-cell switch:** "Fixed" / "The player chooses two for +1" and "Fixed" / "The player chooses the side of the bigger bonus"; the chosen cell is filled (the same control as the Builder's rank). It says what "off" means.
- **B, a checked square:** a 14 px square in the accent, filled with a check when on, then today's words ("The player chooses two different Attributes for +1").

**Open questions**
1. A or B?
2. In A the words are shortened to fit a cell ("The player chooses two for +1"). Good, or keep today's full sentence?
3. Whichever is picked would become the system's one look for a yes / no in an Edit mode (the Class sheet has the same checkboxes). Agreed?

## 3. The folk feature choice (`feature-A.html`, `feature-B.html`; `?none`: nothing chosen yet; B: `?pick=2`)

Lucas: "can't see the actual actions, just the name in a selection box". The sample is the Dwarf in the Folk window (Stone Blood, Rooted Line,
Stone-Sense; their text from `book/cards/stage0/folk.json`). The same piece would serve the creation window's Folk step and Swap on a Rest.
Nothing is applied before Confirm, as today.

- **A, three cards side by side:** each feature's whole card, equal height; a click anywhere on a card chooses it. Above each a square and "Choose" / "Chosen"; the chosen card has the accent's edge and the raised surface. The window is about 880 px wide (today's is narrower).
- **B, three rows:** a square, the cost, the name, the first line of its Effect in grey, the Frequency. A click chooses the row and unfolds its card under it (one open at a time). The window stays about 600 px.

**Open questions**
1. A or B? A shows everything at once but needs the wide window (and a fourth feature would not fit a row); B keeps the window's size and reads one card at a time.
2. In B, reading a card chooses it (nothing is applied before Confirm). Fine, or should reading and choosing be two clicks?
3. The footer's message in the mockup is "Folk feature: Stone Blood." Today's code writes "Nothing to choose: this folk grants everything." for a Dwarf even though a feature is chosen; which words do you want?
4. The sections' "Granted" and "1 / 1" are drawn as plain grey words beside the heading (today a pill). Keep that here only, or for every pick window?
