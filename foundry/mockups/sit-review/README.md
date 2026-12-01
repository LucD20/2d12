# The Situational tab: the review mockups

For Lucas. `index.html` is the page (open it in a browser; Dark / Light and 1x / 2x at the top). `mockup-dark.png` and `mockup-light.png`
are the whole page. The map of the tab it is drawn from: `inventory.md`.

- **Today** columns are the system's own functions and stylesheets (the replica, `replica/build.mjs`), unchanged, at the real size: the
  HUD's right column, 298 x 172 px. `node shoot.mjs check` compares every Today column of the group sections with the replica, element by
  element, in both themes (36 columns: equal).
- **A, B, C** are the same markup with one class of `variants.css` and the edits written in `content.mjs`; each changes only what its
  caption says. Colors are tokens of `styles/tokens.css` only.
- Icons are pale squares and pictures are letters (no Font Awesome, no art). Foundry's own core CSS is not loaded (the replica's limit).
- Nothing under `foundry/twod12/` was changed. Nothing here is built.

To rebuild: `node build.mjs` (writes `index.html`, self-contained), `node shoot.mjs` (the two pictures; needs Playwright and Python's PIL),
`node shoot.mjs check`.

The page: the cross-cutting problems first (each drawn on two or three groups), then G1 to G14 in the inventory's order (Today at 1x and
2x, the other members' differences, the group's own problems, links to the cross-cutting ones), then "Claude's picks, applied together",
a check of how the picks fit the pane at once. 30 problems (P1 to P30) and two of Lucas's notes that had no number (L2, L3): 86 variants.

## The decisions, one per problem

Answer as "P1: A, P2: B ...". "Pick" is Claude's recommendation.

| # | The question | A | B | C | Pick |
|---|---|---|---|---|---|
| **P1** | The pictures (the squad, the Push of several, Empowered, the Charge) are 34 x 21 px. Lucas's note. | 36 x 36 px, six a row, the number a corner tag | 32 x 32 px with number and name under each, five a row | A two-column list: picture 20 px, number, name | **A**: the only one where the picture itself gets big, and twelve Minions fit without scrolling. |
| **P2** | Every question's title is hidden. | The title line back (12 px bold, one line; +18 px) | The title folded into the sentence | The title beside the tab's word | **A**: what rule A had; the subject is read first. Pays for itself with P10 A. |
| **P3** | The words are small. Lucas's note. | One scale: 12 px text and buttons, 11 px second lines | 12 px for what is read first, 10.5 px second lines | A's sizes, paid by trimming "Drag your token." and the like | **B**: the pane is 132 px tall; A makes two Reactions scroll. C's trims can be added later. |
| **P4** | An off button looks on. | Outline, faint ink, no fill | 45% opacity | A, and the label says why | **A**: reads as off in both themes; C's labels change width (against P8). |
| **P5** | The chosen enemy and tie side are not drawn. | Gold frame on the picture, the side filled | The enemy's name beside its picture | A corner mark and a check | **A**. |
| **P6** | The map hover doesn't light the matching word button. | The pictures' outline on the hovered option | Numbers on word options and tokens | Both | **A**: CSS only; numbers only if the outline proves not enough. |
| **P7** | An empty way-out button (the stow, Point Out, Ricochet, the socket damage choice). | Empty label = no way out | Each caller names it ("Skip") | Both: never empty; named only where leaving is a real choice | **C**. |
| **P8** | Buttons move again (rule A was lost). Lucas's note. | Reserved lines inside each question | The question takes the pane's height, buttons on its bottom edge (rule A as built in v0.0.529) | Buttons in a fixed right column (rule B) | **B**: the way out in the same corner in every question, which is what was asked and chosen on 2026-11-27. |
| **P9** | A Reaction that arrives during a question falls below the fold. | Reactions fixed at the pane's top | The Reaction as one line fixed at the pane's bottom while a question is up | A fixed "1 Reaction waits below" line | **B**: Use and Pass always in sight, nothing above moves. |
| **P10** | Forced Movement is the tallest question (120 px of 132). | No small print in the HUD; the result in gold | Small print as one cut line | The gist in the Rules button's label | **A**. |
| **P11** | The Charge's text is cut at two lines (the too close / too far list). | No clamp; the list on its own lines | Every enemy a picture, the reason under the ones that can't | The reasons stay on the map; the tab says how many | **C**: with the title (P2 A) the Charge has no room for A or B. |
| **P12** | The Ties control is out of scale; Tab looks like a button. | One two-way control, 11 px, the key in its label | No boxed key, smaller label | One button that flips | **A**: the same control then serves P25 C, P15 B and L3 A. |
| **P13** | Two button systems (21 px, 18.5 px, a 14.5 px stamp). | One button: 22 px, 12 px semibold | 22 px in questions, 20 px in the list | One height (20 px), type unchanged | **A**. |
| **P14** | Small targets (the remove mark, the "0 AP" stamp). | A 22 x 22 px hit area, glyphs unchanged | Words: "Remove", "Use · 0 AP" | The name opens a small menu | **A** (the stamp itself is P17). |
| **P15** | What looks like a button isn't, and the reverse. | Marks' word as plain text; Prone: Stand filled, the rest outlined | Hiding's state as a two-way control | Both | **C**. |
| **P16** | The squad's question lands in the wrong creature's tab. | Always in the HUD's middle panel | Stays in the tab, with its title and large pictures | The squad's first Minion is selected first | **A**: it is not about the selected creature. |
| **P17** | Granted is hard to read as "uses you have". | The use is one full-width button | The stamp 22 px, reads "Use" | One line a source: Use, Skip | **A**. |
| **P18** | The Charge's Basic Attack no longer pulses. Lucas's note. | The bronze pulse back | No animation; urgent (purple) colors | Both | **A**, stopped under reduced motion: purple means a Reaction, and this is not one. |
| **P19** | The tab's label: Serif was meant, Sans small caps is drawn. | Source Serif 4 | Source Sans 3, no small caps | | **B**: STYLE-3 keeps the Serif for a big title. |
| **P20** | The area apply: two Apply buttons that swap order. | One Apply and a check "Also X" | Fixed order: Apply, then "Apply, X too"; the card's choice filled | | **B**: one click, never swaps. |
| **P21** | The keyboard keys are hidden. | One faint line of keys (+16 px) | Nothing drawn (today) | The key inside its button | **B**: no room in 132 px; revisit if P10 A and P8 B leave some. |
| **P22** | Row counts change with the data (Judge with many enemies). | Options capped at two rows, scrolling inside | The way out as the last option | A two-column ruled list | **A**: the way out stays put; the names are on the map too. |
| **P23** | Two Reactions on one moment repeat the sentence; long ones are unbounded. | One sentence, a line per Reaction | Cut after two lines | | **A**. |
| **P24** | Crawl, Tumble, Sneak don't say their special rule. | The rule inside the sentence | A second, muted line from the card's Special | | **B**: no text to write by hand per movement. |
| **P25** | The Evade's three buttons read as equal choices. | End move filled, the others outlined | The swap as a link in the sentence | The swap as a two-way control (Evade / Advance) | **C**: it also says what the movement is now and never changes width. |
| **P26** | Hard-coded colors (unreadable result on light, green "You", dark badge). | Every color from a token | Tokens, and ink where the color means nothing | | **B**. |
| **P27** | Two questions at once stack with nothing between. | A hairline, the newest first | One at a time; "Next: ..." as one line | | **B**. |
| **P28** | Boxes inside boxes. | No fills; ruled sections | Boxes for urgent entries only | | **B**. |
| **P29** | Missing context (no Action name after a card; which Orc Warrior?). | The Action's name as the movement's / Setup's title | A Reaction names the token as the map does | | **Both**: they answer different entries. |
| **P30** | Spaced capital tags (REACTION, MOVE ...). | A normal word after the name | No tag | The tag at the right, normal case | **A**. |
| **L2** | Lucas's note, for later: where the Charge ends. | "Ends at" with step back / forward | End squares clicked on the map | | Later, with the path search; leaning **B**. |
| **L3** | Lucas's note: the Push's path (straight, then diagonal). | A two-way control in its own row | One button that flips | | **A**, needs P10 A for the room. |

## What the picks do together (the page's last section)

- With the title line, 12 px buttons and the question filling the pane, the Push, the Evade with its note, the Line and the Charge fit.
- **The squad's eight Minions with a title do not fit** (about 150 px of 132): from seven Minions the question line would have to go, or
  the pictures drop to 32 px. To decide with P1 and P2.
- The title of a free movement is the creature's name today ("Kaela"), so P2 A alone does not name the Action: that needs P29 A.

## Groups with no problem of their own (for review)

G2 a Setup's movement, G10 another creature's Reaction, G12 Prone / Grabbed / Immobilized / Unloaded, G13 Hiding, G14 Marks: their Today
is drawn; the problems that touch them are the cross-cutting ones, linked in each section.

## Limits of this page

- Not tried in Foundry. The replica has no Foundry core CSS and no Font Awesome.
- P16 A is drawn in the column's frame; the HUD's middle panel (280 px) was not replicated.
- P18's pulse is animated on the page; the pictures show its two halves.
- The Crawl and Tumble notes of P24 are taken from `basic-data.mjs`; the Sneak's was not drawn.
- Three Today columns are put together from two replica states (P27, P28, P30) and say so in their caption; P22's second row and P23's
  long sentence are a replica state with more data.

## Lucas's answers (2026-11-30), batch 1: the P questions (verbatim; nothing built yet)

- P2 - A is best, but I feel the buttons are too off when its written text, like different sizes, etc I think we can do the token image for all.
  - Judge: Change from later to Cancel.
  - Reposition: Remove the "within the area".
- P3 - B
- P4 - A, but also removing the "Drag your token" and "In any direction: click the squares of its path one by one, then the last one again (Enter)."
- P8 - A, but removing the ": click the square where it ends."
- P9 - A, but allow clicking on the name of the creature to ping it on the map. Just add a faint dashed line under the name.
- P13 - A, but allow clicking on the name of the creature to ping it on the map. Just add a faint dashed line under the name. Allow clicking on the Action name to open its card as well.
- P14 - A, but I make the button size for Unsensed and Hidden the same.
- P15 - A, but I think Break Free should be filled as well.
- P19 - A.
- P21 - B.
- P26 - A, but removing "Within the area: click its new square."
- P27 - B.
- P28 - Lets keep today's.
- P29 - A.
- P30 - C

**Not answered in this batch** (Claude's picks stand as proposals until he answers): P1, P5, P6, P7, P10, P11, P12, P16, P17, P18, P20, P22, P23, P24, P25, L2, L3.

## Lucas's answers (2026-11-30), batch 2 (verbatim)

**The trims (one rule, Claude's wording, Lucas: "Yeah, keep the same trims and for now, the cost is alright, later I plan to make a introductory screen and such."):** the tab says what is happening and its values, never how to use the mouse: every how-to sentence goes ("Drag your token.", "Move your token, then Continue.", "Click its token.", "click a creature (here or its token) to move it.", "Click the last square again, or press Enter, to move...", "click the squares of the path one by one", "(on the map, or pick it here)", "Another enemy: click it.", ": click the square where it ends.", "Within the area: click its new square.").

- P24 - B
- P25 - A, but make sure to allow to revert back to Evade, also dont allow clicking to change after you have already moved, but allow clicking again if the movement has been Undone.
- P10 - A, same trim, keepin just the 'away from ogre...' and 'within the area'. Though I dont think you need the "Wall: 1 unused, 3 Vigor damage (1 of 2 squares aimed (maximum 2))", just do like reposition "Push X squares". The damage already shows in the map while moving around.
- L3 - B.
- P12 - C but Trim 'An ally's space is Difficult Terrain.'
- P6 - A, but we might change to just pictures.
- P7 - C, but always do the first as capital letter ('Which ally perceives...' and trim '(click here or the token)'
- P20 - This is one I noticed is annoying to do, you place the area, then ahve to go to the situational tab, confirm... Instead, when using such an ability, make the default not target yourself, while PLACING the area, tab clicking targets you as well, skipping the necessity of this window.
- P22 - C is not bad at all... My fear is GMs who dont like showing the name of NPCs, would just be "Unidentified creature" or something, so while I like it, I think we have to go with token image.
- P1 - Oh, here it is. C is the choice.
- P16 - A.
- P5 - A
- P11 - B.
- L2 - B, but without the note, since its already in the map.
- P18 - C
- P23 - A.
- P17 - B, but we can make the glow like P18, since granted actions are used immediately. I dont think any grants actions that arent used right away.

Then: "Now review all of them together, then build how they would like unless you have questions. Some are overlapping since they were answer later, you should carefully see the ones who actually overlap." The consolidated result: `decisions.md`.

## Lucas's answers (2026-12-01), batch 3: on the combined mockup (`final.html`), verbatim

1. Ok. (G4: an Emanation around the user gets the placement bar: Apply, "You too", Cancel.)
2. Ok. (G1: Tumble and Sneak's muted line from the card's Special.)

- G1.4 - Remove '(triggers reactions)'
- G1.6 - We need to reward Crawl to jsut be 1 sq movement, not an actual Advance.
- G1.7 - Remove ': no reactions; not into or through Difficult Terrain'.
- G3 - I think we can put the "away from.."/'Within the area.'/'Toward Durgan.' in the same line as the pushed if they fit in a single line, otherwise keep as is.
- G5.Move back - The buttons can use some formating, it doesnt look too good.
