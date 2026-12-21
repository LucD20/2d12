# The Build tab's outline and the one Choices window (2026-12-21)

A mockup; nothing is applied to `foundry/twod12/` or `book/`. No Spell tab, Paths or Schools here.
`node build.mjs` writes `index.html` and `standalone/index.html` (CSS and three font faces inlined, 584 KB). `node shoot.mjs` writes `shots/` (dark and light, 2x) and runs the checks; `node shoot.mjs --standalone` checks the copy asks for nothing outside itself.
The page is drawn by `app.js` from the data `build.mjs` reads: the cards of `book/cards/stage0/`, the Kineticist of `book/rules-src/20-kineticist.md`, the pregens Ragde and Aveline. The windows use the creation window's own CSS (`items-dialogs.css`, `.crwin`); `bc.css` adds the outline and the sheet.
`?theme=light`; part 3 also takes `?w=640`, `?lock=new|built|rest`, `?step=0..2`.

## The four parts

1. **The Build tab, today beside proposed** (Ragde, 540 px). The Stage band and Change level stay. Proposed: a block a level, "Level 1" with one Choices button. Under it: Folk (Human) → Push Through; Class (Kineticist) with Channel Elements and Elemental Blast; Gates → Earth → Living Stone, Fault Line, Stonebind Grit, then Fire → Heat Haze, Heat Shimmer; Skill Talent → Weapon Infusion. What the folk and the class give is one quiet line under each. The level and every heading fold. A row opens its card under it (Fault Line is open). Today's "Other" block is gone: Push Through sits under Folk. "Today" is drawn from the template and the `.bt-*` rules, not by the system itself, and without Swap on a Rest (v0.0.900 removes it).
2. **A class with no Gates, and level 2** (Aveline, Paladin). Level 1: Features under Class, then Hallmark Action, Hallmark Reaction and Skill Talent, each with its chosen card. Level 2 is its own block under it: Kindled Wrath, Encounter Pick → Bulwark of Faith, Talent → "Not chosen". A level with an open choice says so beside its Choices button.
3. **The one Choices window** (Ragde): the creation window's layout, steps Folk / Class / Level 1. The "Opened" switch above it shows its two states. Before level 1: every choice is buttons, and the footer is Cancel and Save choices. After level 1: every choice is its value as text, the lists only open their cards, and the footer says once "Level 1 is confirmed: these choices can't change." with Close. The Width switch sets 640 or 860 px.
4. **Creation, Level 1 of the Kineticist**: Features, then Gates: Dual Gate or Single Gate with the book's sentence for each, then Earth / Fire, then each chosen Gate's Feature and spells. The Gates heading counts the spells. The step line's cell reads "Earth, Fire". Single Gate with Earth asks for 2 spells, with Fire for 1, and says why. The footer names what is missing ("Gates 1 / 2", "Spells 2 / 3"). The other four steps are a one-line stub.

## Lucas's answers (2026-12-21)

1. **No swapping on a Rest**: "Lets remove all changes from Stage 0 Rest. Remove it completely. No changing after picking. This I will do later." The Swap on a Rest button, the "rest" state and every "changes on a Rest" line are out of the mockup.
2. **Ragde's class Attributes stay Body and Instinct.**
3. **Level-ups stay in the class window**, as today.

## Choices I made (veto any)

1. **The arrow marks the first row of an indented group**, not every row, as in the request's list. A class's Features sit flush under "Class" with no arrow; a choice's heading (Gates, Hallmark Action, Skill Talent) has its chosen cards indented.
2. **A row is cost, name, Frequency square and word.** Today's slot column ("Feature", "Elemental Spells") is dropped: the heading says it.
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
