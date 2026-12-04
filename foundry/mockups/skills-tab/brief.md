# The Skills tab of the PC sheet: two mockups

**Mockups only: nothing in `foundry/twod12/` or `book/` changed.** A new tab on the PC sheet for Chapter 11 (`book/rules-src/18-skills.md`), drawn inside the real sheet: the frame (plate, stat lines, tiles, combat line, tab bar) is the sheet's own markup (`templates/actor-sheet-pc.hbs`) on the system's own CSS; the section bands (`ps2-band`), the Skill Talent's card (`.twod12.acard.d2.st`) and B's pick window (`pickwindow.mjs`'s markup) are the system's too. `skills.css` holds only what the tab adds (`--ui-*` tokens, no color literal, no hover text).

- `skills-A.html`, `skills-B.html`, `index.html`: linked pages (they read `../../twod12/styles`). `?theme=light`, `?edit=1`.
- `standalone/`: the same pages with the CSS and the fonts inside the file (open one alone).
- `shots/`: dark and light, read and edit (1x), taken from the standalone copies.
- `node build.mjs [--styles <a twod12 folder>]` builds both; `node shoot.mjs` takes the shots. The standalone copies and the shots here were built on the newest code (v0.0.652's styles).

## The sample PC

**Durgan (level 1)**, the Dwarf Paladin of the compendium: Body +2, Mind +2, Appeal −1, Instinct +1. His skills and Knowledge are the ones decided in `book/skills-design.md` section 12: Medicine 2, Craft 1; Knowledge "stonework and mines" and "dwarven clans" (placeholders there). **Strong Back** as his Skill Talent is my reading (the record says his first Skill Talent was made on him and Strong Back "mentions dwarf"; it does not say in one line that it is his). The frame's numbers (Health 50, 33 / 17, Rally 7, each heals 13, AD 14, WD 13, Speed 4) are worked out by hand from the book and the Bestiary record, not read from Foundry.

## What differs

| | A | B |
|---|---|---|
| The twelve skills | One ruled table, a skill a line: the points, then its two totals side by side, each named ("Mind +4", "Body +4") | Four blocks, one an Attribute (its Modifier in the heading); each skill is listed under both of its Attributes with that total |
| Reading a Check | Find the skill, pick one of its two totals | Find the Attribute the GM named, then the skill |
| The points | A number in a column | Small squares beside the name, as many as the Stage's cap |
| Edit | **Edit** in the heading: the points become steppers in place, the Knowledge subjects become two fields; **Done** | **Move points** opens a pick window (the twelve with steppers, Knowledge and its two subjects, Cancel / Confirm): nothing changes before Confirm |
| Knowledge | The table's last line (points, Mind, Instinct), the subjects under it; general knowledge the line after | Its own section: the subjects, the two totals; general knowledge under it |
| Skill Talent | The card, open, under its heading | A line a level (Level 1 opens its card; Level 3 an empty line) |
| Arts | Four empty slots in one line | Four empty lines |
| Height (this PC) | about 1075 px | about 1250 px |

Both steppers work in the mockup (totals, squares and "spent" follow; + is off at the cap or with no point left, − at 0).

## The rule behind each element

- **Twelve skills, two Attributes each, the total = points + that Attribute's Modifier** ("The Skills", "Skill Checks"). The order of the two Attributes is the book's table's.
- **A total is clickable: it rolls that skill Check with that Attribute.** Drawn as an outlined stamp (the sheet's convention: an Action's cost stamp is its Use button).
- **Skills use the Attribute without Stage increases** (Chapter 5: a Stage increase never counts on a Check). At level 1 there is none to show; from Stage 1 the tiles above would read "Body +2 (+3)" and this tab would still add +2.
- **Skill points 3 / 3, Cap +2**: 3 at level 1, a skill can't go above +2 in Stage 0 ("Skill Points").
- **Knowledge**: two subjects, starts at +2 (one number for both), Mind or Instinct; **general knowledge** is a plain Mind Check ("Knowledge").
- **Skill Talent**: level 1 gives one (Chapter 5's level table); the card's text is the book's, word for word. A Skill Talent has no cost or Frequency, so the card's cost corner says "Skill Talent" (A) or nothing (B), and its skills sit where an Action's traits go.
- **Arts**: slots at levels 3, 7, 11 and 15, "to be decided" (the chapter's tbd box).
- **Edit**: points are spent at the build and, in Stage 0, moved on a Rest; the subjects are rewritten then too.

## Interpretations (mine, to revert)

1. **The tab's place:** after Build (Actions, Effects, Inventory, Build, **Skills**, Mastery, Upkeep, Notes). Eight tabs still fit the 540 px sheet.
2. **Attributes in ink.** STYLE-3 puts the Attributes' text in ink and the tokens have no Attribute color, so no Attribute is colored here (the request mentioned "the Attributes' text colors").
3. **Knowledge and the cap:** it starts at +2, which is Stage 0's cap, so no point can go into it before Stage 1 (its + is off). The mockups show its value (2), not points spent on it (0), and it does not count in "3 / 3".
4. **Zero points:** shown as a quiet 0 (A) or empty squares (B); a skill with points has its name in bold.
5. **No Routine, no DC ladder, no helper lines** on the tab (values, not explanations).
6. **B's Level 3 line under Skill Talents:** Chapter 5 gives a second Skill Talent at level 3. A shows only what the PC has.
7. **The Edit button's word:** "Edit" (A, as on the Folk and Class sheets) and "Move points" (B). Neither checks for a Rest.

## Open questions

1. Is editing free (the build's way), or does it go through the Rest ("Swap on a Rest" on the Build tab) once the character is built? From Stage 1, are spent points locked?
2. Knowledge at the cap (interpretation 3): right, or is the +2 apart from the cap?
3. Does a click on a total roll at once, or open the Check window (DC, Boons and Banes, Favored / Doomed, which the GM can set outside a fight)? Should the tab show Routine (11 + total) anywhere?
4. Where do the Skill Talents live: here (both mockups), on the Build tab with the other level picks, or both? The same for the Arts.
5. Should a Knowledge Check ask which subject it is about (two buttons a subject), or is one pair of totals enough (both mockups)?
6. A Lead Check (the highest total in the party rolls): nothing on the sheet for it; wanted?

## Lucas's answers (2026-12-04)

1. **Variation A** (one ruled table).
2. Points move **only on a Rest during Stage 0** (the sheet's Edit is offered then; locked from Stage 1).
3. Knowledge starting at +2 = Stage 0's cap, so no points into it until Stage 1: **intended**.
4. A click on a total **opens the Check window** (DC, Boons and Banes, Favored / Doomed), not a direct roll.
5. Skill Talents and Arts shown **on both** the Skills tab and Build.
6. A Knowledge Check does **not** ask which subject: one pair of totals.
