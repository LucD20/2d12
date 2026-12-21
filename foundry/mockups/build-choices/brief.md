# The Build tab's outline and the one Choices window (2026-12-21)

A mockup; nothing is applied to `foundry/twod12/` or `book/`. No Spell tab, Paths or Schools here.
`node build.mjs` writes `index.html` and `standalone/index.html` (CSS and three font faces inlined, 609 KB). `node shoot.mjs` writes `shots/` (dark and light, 2x) and runs the checks; `node shoot.mjs --standalone` checks the copy asks for nothing outside itself; `--theme=dark` or `--theme=light` runs one theme, so the two can run side by side.
`icons.mjs` holds the 23 pictures (one `<symbol>` a card, drawn for this mockup).
The page is drawn by `app.js` from the data `build.mjs` reads: the cards of `book/cards/stage0/`, the Kineticist of `book/rules-src/20-kineticist.md`, the pregens Ragde and Aveline. The windows use the creation window's own CSS (`items-dialogs.css`, `.crwin`); `bc.css` adds the outline and the sheet.
`?theme=light`; part 3 also takes `?w=640`, `?lock=new|built`, `?step=0..2`.

## The four parts

1. **The Build tab, today beside proposed** (Ragde, 540 px). The Stage band and Change level stay. Proposed: a block a level, "Level 1" with one Choices button. Under it: Folk (Human) → Push Through; Class (Kineticist) with Channel Elements and Elemental Blast; Gates → Earth → Living Stone, Fault Line, Stonebind Grit, then Fire → Heat Haze, Heat Shimmer; Skill Talent → Weapon Infusion. What the folk and the class give is one quiet line under each. The level and every heading fold. A row opens its card under it (Fault Line is open). Today's "Other" block is gone: Push Through sits under Folk. "Today" is drawn from the template and the `.bt-*` rules, not by the system itself, and without Swap on a Rest (v0.0.900 removes it).
2. **A class with no Gates, and level 2** (Aveline, Paladin). Level 1: Features under Class, then Hallmark Action, Hallmark Reaction and Skill Talent, each with its chosen card. Level 2 is its own block under it: Kindled Wrath, Encounter Pick → Bulwark of Faith, Talent → "Not chosen". A level with an open choice says so beside its Choices button.
3. **The one Choices window** (Ragde): the creation window's layout, steps Folk / Class / Level 1. The "Opened" switch above it shows its two states. Before level 1: every choice is buttons, and the footer is Cancel and Save choices. After level 1: every choice is its value as text, the lists only open their cards, and the footer says once "Level 1 is confirmed: these choices can't change." with Close. The Width switch sets 640 or 860 px.
4. **Creation, Level 1 of the Kineticist**: Features, then Gates: Dual Gate or Single Gate with the book's sentence for each, then Earth / Fire, then each chosen Gate's Feature and spells. The Gates heading counts the spells. The step line's cell reads "Earth, Fire". Single Gate with Earth asks for 2 spells, with Fire for 1, and says why. The footer names what is missing ("Gates 1 / 2", "Spells 2 / 3"). The other four steps are a one-line stub.

## Lucas's answers (2026-12-21)

1. **No swapping on a Rest**: "Lets remove all changes from Stage 0 Rest. Remove it completely. No changing after picking. This I will do later." The Swap on a Rest button, the "rest" state and every "changes on a Rest" line are out of the mockup.
2. **Ragde's class Attributes stay Body and Instinct.**
3. **Level-ups stay in the class window**, as today.
4. **On round 2's look**: "Do you think the color scheme is making it hard to read? Maybe we should include images of each feature like pf2e does it? Also, the attributes etc for Folk and Class isnt well formate since it takes a second line for very little information". On the proposal below: "Yes, update the mockup with all of this. I also dont think it needs to include Passive/AP box".

## Round 3: the look of the outline (all four parts; "Today" unchanged)

1. **A row has no cost box and no cost text.** It is a 32 px picture, the name (the strongest text of the row, 14.5 px bold) and the Frequency at the right. A card with no Frequency shows nothing there; a Skill Talent shows its Skill.
2. **Four steps of ground**: the level's band (`--ui-band`), a section's band (Folk, Class, Gates, Skill Talent: 68% band over the panel), a sub-section's (Earth, Fire: 36%), then the rows on the panel. The indents and arrows stay; the arrow is fainter.
3. **No line between rows.** 3 px of space, a background on hover and on the open or selected row. The outline has no rule left; the window keeps its own (step line, footer).
4. **Gold** is left on buttons, a chosen option (the diamond, a pressed button), the current tab, level and step. A heading's text is ink; "1 choice open" is ink.
5. **The opened card** is the system's markup and CSS. Its two outer gold rules are replaced by a `--ui-panel-2` ground that joins the open row; inside, nothing is changed.
6. **A picture a card**, 23 of them, inline SVG, all drawn here: stand-ins for Foundry's painted icons (not on this machine). The page says so in part 1. The folk and class headings have no picture: a second picture size on a band crowded the 540 px sheet and the name reads well alone.
7. **Folk and class stats are one row of six columns**, the label over its value, the two rows on the same grid: Vigor, Resolve, Speed, Reach, Size, Steady, and Vigor, Resolve, Arms, Power, Rally, Armor. The Attributes sit beside the name in the heading. Size reads "Medium" (the "(3)" is dropped to fit a column).
8. **In the windows**: after level 1 the Folk and Class steps show the same heading and six columns. Before level 1, what is a choice (Attributes, Health, Modifiers, Defense points) stays a line of buttons, and only what is fixed goes in the columns.
9. **No text is smaller than in round 2**; names and headings grew (13.5 to 14.5 px, 14 to 15 px, the level 16 to 17 px, stat values 12.5 to 14 px).
10. **Contrast** (computed by `shoot.mjs` on every text of the proposed sheets and the windows, in every state shot): lowest 4.55 dark, 4.53 light, both the opened card's trait line (system CSS). On the new bands the lowest text is `--ui-mute`.
11. **One system color changed here**: in `items-dialogs.css` a step's number on the band is `--ui-faint` when unreached (4.13 dark, 3.90 light) and gold when done (4.48 light). The mockup draws both in `--ui-mute`; the current step's number stays gold. The creation window has those numbers today.

## Choices I made (veto any)

1. **The arrow marks the first row of an indented group**, not every row, as in the request's list. A class's Features sit flush under "Class" with no arrow; a choice's heading (Gates, Hallmark Action, Skill Talent) has its chosen cards indented.
2. **A row is picture, name, Frequency square and word** (round 3; the cost is on the opened card). Today's slot column ("Feature", "Elemental Spells") is dropped: the heading says it.
3. **"Arms" in the proposed class line**; today's tab says "Weapon".
4. **After level 1 the Main hand is text too**: the creation window has it as a build choice.
5. **The window's footer is Cancel and Save choices** (Close after level 1); the steps are clicked. No Back / Next, no Quick build.
6. **Spells: the row opens the card and chooses it while there is room; the diamond at its left chooses or drops.** The built window drops a chosen card when its row is clicked again, so reading a chosen spell would drop it.
7. **Both Gate sentences are always shown**, the chosen one in full ink.
8. **Air and Water are a note** ("not written yet"), not disabled buttons.
9. **The Skill Talent is in the Choices window's Level 1 step** (it is a section of the class's level 1). Creation keeps it in Skills.
10. **A card's ranks ("Earth 1 · Alteration 1") are a line above its traits.** I did not check how the system draws them.

## Data notes

- **Ragde's class Attributes**: after level 1 the window shows his Body +1, Instinct +1. Before level 1 it shows what the class offers today, Body +1 and Mind or Appeal, unchosen, so Save choices is off until one is picked.
- **Weapon Infusion is a Combat Talent** filling the Kineticist's Skill Talent slot. The window lists it first, then the four Skill Talents written.
- **Aveline at level 2 is an example**: her pregen is level 1. The Kineticist has no level 2, so part 2 uses the Paladin.
- Durnik was not used: his pregen's class Attributes (Body, Appeal) are both from the Paladin's first pair.

## Open questions

1. The arrow: first row only, or every indented row?
2. Level 2's Choices button in part 2: with level-ups in the class window, does it open the class window for that level, or is there one Choices button for the whole tab?
3. Do older levels start folded once there are several?
4. Under 700 px the Level 1 list is 306 px and long names wrap to two lines. Enough, or should the card go under its row there as on the sheet?
