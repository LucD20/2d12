# The Folk and Class item sheets: the merged designs and four earlier variations (2026-12-04)

Static mockups, nothing applied to the system. `node build.mjs` writes the merged pages, the four earlier pages and `index.html` (the Paladin's cards are read from
`book/cards/stage0/paladin.json`; the folk features are copied from `book/rules-src/11-folk.md`); `node shoot.mjs` writes `shots/` (dark and
light). The colors are the system's tokens (`twod12/styles/tokens.css`); an Action card's body is the system's own markup and CSS
(`.twod12.acard.d2.st`, `items-dialogs.css`); `sheets.css` is the mockup's layout and has no color of its own.

## Merged (Lucas's picks, 2026-12-04)

Lucas's answer to the four mockups: these are **item sheets** (the window of the Dwarf or the Paladin item, the same for everyone), one design a sheet, with an Edit mode. `folk.html` (the Dwarf), `folk-human.html` (the Human), `class.html` (the Paladin); `?edit=1` opens Edit mode, `?theme=light` the light theme, `?tab=arts` / `description` / `l4` a tab or a level. The A and B files are kept as the earlier variations.

- **Nothing of a character:** no owner's name, no chosen feature, no Health split or Attributes chosen, no "Choose on a Rest" button, no pick window, no Quick build lines. Those belong to the future character creation window. The Human's lines state its rule ("+1 to two different Attributes you choose", "+3 to your Vigor or your Resolve, +2 to the other").
- **The Folk sheet:** A's name plate and A's numbers as ruled lines (Attributes, Health, Speed, Reach, Steadiness, Size, then the "+2 and +5" check line), always shown; under them B's tabs: **Features** (the list of the three beside one open card), **Folk Arts**, **Description**. B's Numbers tab is gone.
- **The Class sheet:** A's name plate, "at a glance" and "by Stage" (with the Stage increases and Modifiers paragraphs) as printed sections, no tabs; under them, "By level" is B's rail of the 15 levels by Stage beside the open level (unwritten levels dimmed).
- **Edit mode (the GM):** the Edit / Done button in the plate turns the same layout into fields in place: the name and the Flavor line, the numbers (inputs, steppers, a choice of few as buttons side by side: the real sheet's `fr-in`, `fr-step`, `fr-seg`), the Description as a text area. A list becomes editable: a grip to drag a row, Remove (&times;), Open, and a dashed drop line (the real `drop-zone`). A level's groups each have a name, "every one / choose one", their rows and a drop line, then "Add a group"; the rows the shared rules give stay as read.

What I interpreted in the merge:
- The Stage 0 column's highlight in the Stage table is gone (it read as a character's current Stage).
- "From the rules every class shares" and the "On a Rest" line stay: they are rules, not a character's choices.
- The Dwarf's Description text ("A Dwarf is slow but hard to move.") is the chapter's intro; the chapter gives a folk only its italic line, shown in the plate as the Flavor. The Human's Description is its own paragraph.
- Dim-light Sight is listed as the Dwarf's one named Art (the chapter's note), its card not written.
- In Edit mode the Escalation hook line stays text: it comes from the card (Kindled Wrath), not a field of the class.
- Open questions 1 to 4 below are answered by this; 5 to 8 stay open.

## The Folk sheet (new; it replaces the Species sheet)

| | A: `folk-A.html` (the Dwarf, 620 px) | B: `folk-B.html` (the Human, 700 px) |
|---|---|---|
| Shape | One printed page, read top to bottom | A fixed header, then tabs: Features, Folk Arts, Numbers, Description |
| The fixed line | Ruled lines of text under the name plate | A row of six numbers in the header |
| The three features | Stacked as full cards, each under a bar in its Frequency's color; the chosen one has a bronze edge and "Drak's feature" | A list of three bars (cost, name, Frequency square and word) beside one open card; the chosen one has the bronze diamond |
| Choosing | "Choose on a Rest…" under a card opens the pick window (drawn under the sheet) | "Take this one on a Rest…" above the open card |
| Editing | An Edit switch in the plate turns the lines into fields in place | Its own tab, Numbers; the header stays as read |
| The Human's choices | (not shown: the Dwarf has none; in Edit, two checkboxes say "the player chooses") | Two lines in the header: two of four Attributes, and the Health split |
| Folk Arts | A section at the end of the page | A tab |

Where each element comes from (Chapter "Folk", `11-folk.md`, unless said):
- **The fixed line:** Attributes, Health (Vigor and Resolve bonus, in the pools' inks), Speed ("+ the class's Speed Modifier": Chapter 5, Building a Character 3), Reach, Steadiness, Size.
- **"Every folk: +2 to the Attributes in all, +5 to Health":** "No folk is stronger than another". Drawn as a check line for whoever edits a folk.
- **One of three, changed on a Rest during Stage 0, permanent from Stage 1:** the chapter's intro and Chapter 5, Swapping on a Rest.
- **The cards:** Frequency · cost, Flavor, then Target, Trigger / Interrupt, Effect, Passive ("Reading a folk feature"). Quick Study carries its "can't be used yet" note (Assess is not in Chapter 6).
- **The Human's choices** "can't be changed later": the Human's own paragraph.
- **Folk Arts:** the chapter's last note: three or four Arts a folk, picked at levels 3, 7, 11 and 15 in the place of a skill's Art; Dim-light Sight on the Dwarf's (and the Elf's) list. Everything else is "to be decided".

## The Class sheet (updated)

| | A: `class-A.html` (640 px) | B: `class-B.html` (720 px) |
|---|---|---|
| Shape | One printed page: at a glance, by Stage, by level | A fixed header of the five numbers, then tabs: Levels, Stages, Numbers |
| The levels | Every level one under the other, a header bar a level; levels 5 to 15 as one "not written" entry | A rail of the 15 levels grouped by Stage beside the one open level; the unwritten levels are dimmed and still show what the shared rules give |
| An Action | A bar (cost, name, the book's one-line summary, Frequency square and word) that opens its card (Smite is open) | The same bar |
| Editing | An Edit switch turns the at-a-glance lines and the Health rows into fields in place | The Numbers tab; a drop line under each written level |
| The Stage table | In the page, with the two rules under it | Its own tab, with the class upgrades |

Where each element comes from:
- **At a glance:** the Paladin's stat block (`12-paladin.md`): Attributes, Health high 30 and low 15, Rally 6, Speed Modifier +0, Modifiers +2 and +1, Armor Training Heavy, the Escalation hook.
- **By Stage:** Chapter 5, Stages (the table's five rows). Rally Points 7 / 8 / 9 / 10 are Rally 6 + 1 to + 4. The Health steps of Stages 1 to 3 are "not written" (the chapter's note).
- **Stage increases** (+1 to two different Attributes at Stage 1 and at Stage 3; only Saves, Attribute Actions and Attribute DCs; "Body +2 (+3)") and **the Modifiers' order** (swapped on a Rest in Stage 0, permanent from Stage 1): Chapter 5, Stage Increases; Arms, Power and Signature Modifiers; Swapping on a Rest.
- **Levels 1 to 3:** "The Paladin by Level" and its level sections, with their Quick build lines; the cards from `stage0/paladin.json`. The shared rows (Skill Talent, skill points, Knowledge, Talent, Art) are Chapter 5's level table and `18-skills.md`. The Talent slots say "empty: the Talents are set aside" (Chapter 5, Talents).
- **Level 4 and above:** "not written yet", with only what the shared rules fix (the Apex, two class upgrades at 4, 8 and 12, a Talent at even levels, a Skill Talent and a skill point at odd levels, an Art at 7, 11 and 15).
- **No class Art:** the Art row says the Art comes from a skill's list or the folk's.

## What I interpreted
- **"A header bar in its Frequency's color"** is used for the folk's cards in Folk A only (the stat block's look). Everywhere else an Action is the PC sheet's bar (a square beside the Frequency's word), because a filled bar for every row of a class would be a wall of color. A Passive's bar is the neutral band.
- **Inside the card** the Frequency mark is the system's small diamond (`.ap-fq`), as `items-dialogs.css` draws it today; in the bars it is a square.
- **The automation rank's diamond** (Gold, Silver, Bronze) uses the nearest tokens (`--ui-gold`, `--ui-mute`, `--ui-warn-border`): `tokens.css` has no rank colors.
- **The pools** are written `[V]` and `[R]` in their inks; the system draws a heart and a brain icon (Font Awesome, not available to a static page).
- **The damage type's color** (Ho) is set inline from `config.mjs`, as the system does.
- The fonts are loaded from `twod12/fonts/` (`mockups/fonts/` holds only a mockup page).
- The sample owners and choices (Drak with Rooted Line, Mark with Push Through, Mark's Body and Instinct, Vigor +3) are examples; the first two are the chapter's own examples.

## Open questions for Lucas
1. **Folk: A or B?** And for the class?
2. **Where is a folk feature chosen?** Here it is on the folk's sheet (a button on a card). It could also live only in the character's build window, the sheet then only showing which one is taken.
3. **One sheet for reading and editing?** A reads as a page with an Edit switch; B always shows the editor in a tab. Players would see A's page and never B's Numbers tab.
4. **The Human's two choices:** in the header of the sheet (B), or only in the build window, the sheet showing the result ("Body +1, Instinct +1")?
5. **A folk feature as an item:** is each of the three a Feature / Action item dropped on the folk (as the class's lists work), or text on the folk itself?
6. **The unwritten levels:** B lists all 15 with what the shared rules give; A folds 5 to 15 into one entry. Which is wanted while only Stage 0 is written?
7. **The old Repertoire and Escalation lists** of the class sheet are not drawn: every card sits in its level's group, and the book says no class has an Escalation ability at levels 1 to 3 now. `stage0/paladin.json` still holds Escalation cards and three "Paladin Art" cards (Lantern of Faith, Hold the Line, Commandment) that the book's Paladin chapter doesn't show: they are left out here.
8. **The class upgrades** (levels 4, 8, 12): a list on the class, or a line on the card each one changes?
