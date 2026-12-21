# The Build tab's outline and the one Choices window (2026-12-21)

A mockup; nothing is applied to `foundry/twod12/` or `book/`. No Spell tab, Paths or Schools here.
`node build.mjs` writes `index.html` and `standalone/index.html` (CSS and three font faces inlined, 584 KB). `node shoot.mjs` writes `shots/` (dark and light, 2x) and runs the checks; `node shoot.mjs --standalone` checks the copy asks for nothing outside itself.
The page is drawn by `app.js` from the data `build.mjs` reads: the cards of `book/cards/stage0/`, the Kineticist of `book/rules-src/20-kineticist.md`, the pregens Ragde and Aveline. The windows use the creation window's own CSS (`items-dialogs.css`, `.crwin`); `bc.css` adds the outline and the sheet.
`?theme=light`; part 3 also takes `?w=640`, `?lock=new|built|rest`, `?step=0..2`.

## The four parts

1. **The Build tab, today beside proposed** (Ragde, 540 px). The Stage band and Change level stay. Proposed: a block a level, "Level 1" with Swap on a Rest and one Choices button. Under it: Folk (Human) → Push Through; Class (Kineticist) with Channel Elements and Elemental Blast; Gates → Earth → Living Stone, Fault Line, Stonebind Grit, then Fire → Heat Haze, Heat Shimmer; Skill Talent → Weapon Infusion. What the folk and the class give is one quiet line under each. The level and every heading fold. A row opens its card under it (Fault Line is open). Today's "Other" block is gone: Push Through sits under Folk. "Today" is drawn from the template and the `.bt-*` rules, not by the system itself.
2. **A class with no Gates, and level 2** (Aveline, Paladin). Level 1: Features under Class, then Hallmark Action, Hallmark Reaction and Skill Talent, each with its chosen card. Level 2 is its own block under it: Kindled Wrath, Encounter Pick → Bulwark of Faith, Talent → "Not chosen". A level with an open choice says so beside its Choices button.
3. **The one Choices window** (Ragde): the creation window's layout, steps Folk / Class / Level 1. The "Opened" switch above it shows its three states: before level 1 (every choice is buttons), by Choices after level 1 (read only), by Swap on a Rest (what a Rest changes is buttons). A choice that can't change is its value as text with "can't change after level 1" or "changes on a Rest". The Width switch sets 640 or 860 px.
4. **Creation, Level 1 of the Kineticist**: Features, then Gates: Dual Gate or Single Gate with the book's sentence for each, then Earth / Fire, then each chosen Gate's Feature and spells. The Gates heading counts the spells. The step line's cell reads "Earth, Fire". Single Gate with Earth asks for 2 spells, with Fire for 1, and says why. The footer names what is missing ("Gates 1 / 2", "Spells 2 / 3"). The other four steps are a one-line stub.

## Choices I made (veto any)

1. **The arrow marks the first row of an indented group**, not every row, as in the request's list. A class's Features sit flush under "Class" with no arrow; a choice's heading (Gates, Hallmark Action, Skill Talent) has its chosen cards indented.
2. **Swap on a Rest is on each level's head**, beside Choices. Today it is one button on the Class entry.
3. **A row is cost, name, Frequency square and word.** Today's slot column ("Feature", "Elemental Spells") is dropped: the heading says it.
4. **"Arms" in the proposed class line**; today's tab says "Weapon".
5. **Choices after level 1 is read only; Swap on a Rest opens the same window with the Rest's choices live.** Final: the Human's two Attributes and Health split, the class's Attributes and Health side. On a Rest (Stage 0, "Swapping on a Rest"): folk feature, Modifiers' order, Defense points, and the level list's choices.
6. **The Gates (Dual or Single, and which) count as a level-list choice**, so a Rest can change them. The book doesn't say.
7. **The window's footer is Cancel and Save choices** (Close when read only); the steps are clicked. No Back / Next, no Quick build.
8. **Spells: the row opens the card and chooses it while there is room; the diamond at its left chooses or drops.** The built window drops a chosen card when its row is clicked again, so reading a chosen spell would drop it.
9. **Both Gate sentences are always shown**, the chosen one in full ink.
10. **Air and Water are a note** ("not written yet"), not disabled buttons.
11. **The Skill Talent is in the Choices window's Level 1 step** (it is a section of the class's level 1). Creation keeps it in Skills.
12. **A card's ranks ("Earth 1 · Alteration 1") are a line above its traits.** I did not check how the system draws them.

## Data notes

- **Ragde's class Attributes are Body and Instinct** in the pregen and in `playtest-drafts/party-1.md`; the chapter and the class's level data say Body +1, Mind or Appeal +1. The mockup shows the pregen's values where they are locked, and Mind / Appeal as the choice "before level 1".
- **Weapon Infusion is a Combat Talent** filling the Kineticist's Skill Talent slot. The window lists it first, then the four Skill Talents written.
- **Aveline at level 2 is an example**: her pregen is level 1. The Kineticist has no level 2, so part 2 uses the Paladin.
- Durnik was not used: his pregen's class Attributes (Body, Appeal) are both from the Paladin's first pair.

## Open questions

1. The arrow: first row only, or every indented row?
2. Swap on a Rest: on each level, or once for the tab?
3. Can a Rest change Dual / Single and which Gates?
4. A level-up: does this window open with a "Level 2" step added, or stay the class window (the creation brief's answer 7)?
5. Do older levels start folded once there are several?
6. Under 700 px the Level 1 list is 306 px and long names wrap to two lines. Enough, or should the card go under its row there as on the sheet?
