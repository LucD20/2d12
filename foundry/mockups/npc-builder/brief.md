# NPC Builder on the new Bestiary rules: mockups (2026-12-04)

Static mockups, nothing is loaded by the system. Sample: the **Orc Warrior** (Standard, CV 100), its cards read from `book/cards/stage0/bestiary.json`. The rules are Chapter 14's (`book/rules-src/14-bestiary.md`); the Assess and Common knowledge lines are `book/rules-backlog.md`'s Assess item; the Builder item is `foundry/foundry-backlog.md`, "The NPC Builder on the ratings and roles".

**The current mockup is the remake, `builder.html` (the section just below).** A and B are the earlier variations, kept as they were; everything under "What differs" describes them.

## Remake (Lucas's feedback, 2026-12-04)

His words: "None really seemed good, because the ratings are a guidance, so it needs to allow the GM to click to set a predetermined one OR manually change it. I liked how B was better organized with the tables and all. HP needs to be editable as well and you can remove the +/- buttons, they clutter too much. Resistance immunity and weakness have old names and it should be similar dropdown menu from how it is currently to manually apply those. Rating actions is hard because i expect many to be rules-bending and a guess only. Here just leave it so we can create actions. So remake one that allows freedom, less cluttered, much more intuitive."

- Files: `builder.html` (linked), `standalone/builder.html` (self-contained, 420 KB, no outside request), `remake.js`, `remake.css` (no color literal), `shoot-builder.mjs` (`shots/builder-*.png`; `--standalone` checks the copy). `node build.mjs` builds all three pages.
- URL states: `?theme=light`, `?rank=`, `?role=`, `?health=56`, `?vigor=`, `?resolve=`, `?t2=2d6&t3=2d6 + 5`, `?ad=15&wd=&arms=&power=&speed=`, `?cv=120`, `?rw=1`, `?rwT=Fi`, `?tags=Humanoid`, `?pick=1`.

**What it is.** B's layout: the form on the left, the stat block the players' side reads on the right, live. The form, top to bottom: the name and the CV; the rank (four buttons) and the role (a dropdown, a label only); "Against 4 PCs"; **Ratings**; **Attributes and frame**; **Immunity, Resistance, Weakness**; **Actions**; **Knowledge**.

| Element | How it works | Rule |
|---|---|---|
| Ratings table | One row a property: its **field** (the value the creature has), then the Low / Moderate / High **cells** showing the number each gives. A click on a cell fills the field; any value can be typed. The cell that equals the field is lit; none is lit on a value of the GM's own. | Chapter 14, "Ratings" |
| Health | The total is a field; Vigor and Resolve are fields under it. Typing the total keeps the split; typing Vigor or Resolve changes the total. No floor of a third is enforced. A Minion has one field, Ticks, and no presets. | "An NPC's numbers", "Ticks" |
| Damage | The Basic attack's Tier 2 and Tier 3 lines are two text fields; a cell fills both. The stat block's Basic attacks print what the fields say. | "Ratings", the Standard's Basic attack table |
| Defenses, Modifiers, Speed | A field and three cells each. Nothing is clamped (Speed too). | "Ratings" |
| CV | A field. Computed by default: the rank's CV, moved by the ratings' percentages, rounded to 5. Typing a number overwrites it; a "Computed N" button then appears beside it and gives it back. The fights line and the stat block use the number in the field. | "Ratings", "The Encounter Score" |
| The CV column | What each row moves the computed CV by. Quiet text, no total. | "Ratings" |
| Attributes | Four fields, any number, no CV; their sum is shown quietly ("+3 in all"), with no warning. | "An NPC's numbers" (each from -1 to +3; a level 1 creature's four usually add up to +3 or +4) |
| Frame | Size (a dropdown of the seven names), Reach, Steadiness: fields. | "Speed, Size and Steadiness" |
| Tags | Chips with a cross; a dropdown "Add a Tag" (the system's starting Tags). | |
| Immunity, Resistance, Weakness | **Today's system, restyled:** three lines named Immunity / Resistance / Weakness (`sheetmodel.mjs dmgModLines`), each entry a chip with the damage type's icon and color (`config.mjs subtypeIcons`, `subtypeColors`, `subtypeInk`), its number, a cross (`removeDmgMod`). Under them one add line, as the Builder's row that `actor-sheets.mjs addDmgMod` reads: a dropdown of the twelve types, the value, then Resistance / Weakness / Immunity. A new Resistance or Weakness of a type replaces the old one; no CV. | Chapter 1; Chapter 14, "Resistances, Weaknesses and Immunities don't change the CV" |
| Actions | A plain list: cost, name, kind and Frequency, Open, a cross. "+ Add" opens the pick window (a new Action / Reaction / Feature); a dashed line under the list is the place to drop one. **Nothing is priced:** no count, no damage / Health switch, no margin, no Round Action reference, no Elite's Encounter Action line. | |
| Knowledge | Common knowledge (a text field); Assess: its skill, DC 13 or DC 16 rare. The four groups (Hurts, Guard, Weak spot, Danger) are worked out on the stat block. | `rules-backlog.md`, the Assess item |

**Removed from B:** every stepper, the step numbers on the sections, the role's job and "Often" lines, the rank's summary line, the Combat Value table (rank, ratings, what it adds), the ratings' total row, everything about what an Action adds.

**How I read the feedback (interpretations).**
- **A value off the presets still moves the computed CV**, on the same slope as the presets: Health and damage by 12% for each ×1.25 (Health 56 on a Standard: +6%; damage read as the average of the two typed lines against Moderate's, dice and flat numbers only, 0% when a line is not dice); a Defense 2% a point, a Modifier 3%, Speed 5%. The book only prices whole steps; this is the mockup's guess, and the CV field can be typed over anyway.
- **Vigor or Resolve typed changes the total** (the pool is the two added), instead of taking from the other.
- **Changing the rank** keeps a value that sits on a preset on the same rating (Health High stays High), scales a Health of the GM's own by the two ranks' Health, and leaves a damage line of the GM's own as typed.
- **The damage cells still rewrite the sample's other damage lines** (Critical, Cleaving Arc, the Lingering) at the last rating clicked, as in A and B; a typed Basic attack line changes only the Basic attacks. In the system the cards are the creature's own items: whether a preset should touch them at all is question 2 below.
- **"Old names"** read as the labels (Immune / Resist / Weak, now Immunity / Resistance / Weakness) and the missing icons; the twelve types' names were already the system's.
- **"Similar dropdown menu from how it is currently"** read as the Builder's inline add line (type, value, three buttons), not the pick window that "+ Add" opens on the sheet today (`dmglines.mjs pickDamageLine`: Kind, Damage type, Value).
- **Open** on an Action would open its item sheet; here it outlines the card in the stat block.

**Open questions (the remake).**
1. Should a value of the GM's own move the computed CV as above, or should only the presets move it (a custom value counting as the nearest rating, or as Moderate)?
2. Should a click on a damage preset rewrite the creature's Basic attack cards (and its other damage lines), or only fill the two fields as a note of what to write?
3. Vigor / Resolve: is the floor of a third to be enforced, shown, or left to the GM (left here)?
4. Attributes outside -1 to +3 and a Speed outside 3 to 8 can be typed. Keep free, or stop at the rule's ends?
5. The add line for Immunity / Resistance / Weakness, or today's pick window?
6. With the Actions unpriced, the computed CV is the rank and the ratings only: is a typed CV the only way to count what a creature's Actions add?

## The two earlier variations (A and B)

- `builder-A.html`, `builder-B.html`, `index.html` (linked pages: they read `../../twod12/styles`); `standalone/` (self-contained, 420 KB each: tokens, primitives, only the Action card's rules of `items-dialogs.css`, three font faces cut to Latin; checked with no outside request).
- `node build.mjs` builds them (`builder.js` is the page's script, `builder.css` its styles, no color literal); `node shoot.mjs` shoots `shots/` (dark and light, scale 1); `node shoot.mjs --standalone` checks the standalone copies.
- URL states: `?theme=light`, `?edit=0` (A, read), `?rank=`, `?role=`, `?health=1&damage=-1&ad=1&wd=&arms=&power=` (−1 / 0 / 1), `?speed=4`, `?x=14` (a second Reaction that adds 14 damage), `?rw=1`, `?tags=Humanoid`, `?pick=1`.

## What differs

**A: the stat block edits in place (720 px).** The sheet and the Builder are one window. Read: the printed stat block (the name plate in the rank's color, ruled lines, each Action under a bar in its Frequency's color, the system's card body). Edit (the plate's button): each line gets its control where it is read: Rank and Role as segmented buttons, one line a property with Low / Moderate / High and its CV step at the line's end, Speed 3 to 8, steppers for the free moves; under each card, one line with what it adds. The CV sits in a strip under the plate (CV, the rank's, the ratings' total, what it adds), then the fights against 4 PCs.

**B: the form beside the stat block (1180 px).** Left, the book's seven steps as sections (1 Rank, 2 Role, 3 Ratings, 4 Free moves, 5 and 6 Actions and what they add, 7 Combat Value, then Knowledge); right, the stat block as the players' side will see it, live. The ratings are the book's table itself: one row a property, each cell a whole-step button showing the number it gives (Health 40 / 50 / 63; the Basic attack's dice for damage), the CV step at the row's end, the total under it. The Actions are one line each on the left (cost, name, what it adds); their full cards are only in the stat block.

Both: the pick window for "+ Add" (an Action, a Reaction, a Feature), the Immune / Resist / Weak block (the twelve types, a stepper, three buttons; a word in its type's color, its number, a cross), the Tags line, no hover text.

## The rule behind each element

| Element | Rule (Chapter 14 unless said) |
|---|---|
| Rank: CV 30 / 50 / 100 / 200, Health 24 / 50 / 99, 3 ticks, 3 or 4 AP | "The ranks" |
| Role: six names, the job; B also shows "Often" | "Roles" (a label: it sets no number; no presets) |
| Ratings Low / Moderate / High: Health and Damage ×0.8 / ×1.25 (±12%), each Defense 12 / 13 / 14 (±2%), each Modifier +1 / +2 / +3 (±3%), Speed 4 / 5 / 6 (±5%), any Speed 3 to 8 | "Ratings" |
| A Minion's Health row is off; it has ticks (1 to 4, 3 by default) | "Ratings" ("a Minion takes the other ratings only"), "Ticks" |
| Vigor / Resolve: a point moved, neither under a third | "An NPC's numbers" |
| Attributes, Reach, Size, Steadiness: free | "Speed, Size and Steadiness", the guide's step 4 |
| "Round Action": 15 / 23½ to one, 11 / 17 to each of two (Grunt 11½ / 18, 5½ / 9½), times the damage rating | "Standards", "Grunts" |
| An Elite with no Encounter Action: an empty line, "about 17 damage to Health" | "Elites" |
| What it adds: the two Basic attacks and the Round Action "the rank's"; the first Reaction and the first Feature "free"; a count (damage or Health in a fight) on any line | "Pricing what a creature adds" |
| The riders' margins on the Orc's cards: Hindered 1½ × 1 in 5 = 0.3; Lingering 1d10 9 × 1 in 5 = 1.8 | the conditions' table; shown, never added to the CV ("a margin, not a target") |
| Immune / Resist / Weak: no CV | "Resistances, Weaknesses and Immunities don't change the CV" |
| "Against 4 PCs": N of it, the Encounter Score and its band | "The Encounter Score" |
| Common knowledge; Assess (skill, Mind or Instinct, DC 13, 16 if rare); Hurts, Guard, Weak spot, Danger | `rules-backlog.md`, the Assess item (decisions 1 and 2) |

## Numbers I computed, and how

- **CV** = the rank's CV × (1 + the steps' percentages added) × what it adds, rounded to 5 (half up: 52.5 is 55, as the Grave Wisp). Checked against the book: the Wolf (+2%) 50, the Goblin Sneak (+3%) 30, the Grave Wisp (+5%) 55.
- **Health** = the rank's × the rating, rounded half up: a Standard 40 / 50 / 63 (62.5), an Elite 79 / 99 / 124, a Grunt 19 / 24 / 30. The Orc's Vigor share (31 of 50) is kept when the total changes (an Elite: 61 / 38).
- **Damage ×:** each line's average × the rating, the dice kept, the flat number moved and rounded half up (1d10! 6, 1d12! 7, as the book). It gives the book's table (1d10! / 4 + 1d12!; 3 + 1d10! / 11 + 1d12!). When the flat number would go under 0, the die goes a size down (a Grunt's Low Tier 2: 1d8). **It is applied to the Critical line and to the Lingering too** ("every damage line, its riders' damage included"): Low 1d8! and Lingering 1d8, High 2 + 1d10! and 1 + 1d10.
- **Changing the rank rewrites the Orc's cards at that rank's lines:** the Basic attacks (Minion and Grunt 1d10 / 1 + 1d12), Cleaving Arc at "each of up to two" (a Grunt 1d10 / 3 + 1d12, the Grave Wisp's Pass Through). A sample's convenience, not a rule.
- **What it adds:** the counts are added, then one square root: CV × √(1 + X ÷ its damage in a fight) × √(1 + Y ÷ its Health); a negative Health count divides. Its damage in a fight (7 / 21 / 42 / 85) is multiplied by its damage rating; its Health is the rated Health. A second Reaction adding 14: 100 × √(1 + 14 ÷ 42) = 115. The line shows that item's own factor.
- **The fights:** (T² + Q) ÷ 32 × 100 with N copies at its own CV in hundreds, rounded half up; Easy to 25, Normal to 45, Hard to 55, Deadly above. Past four Minions, each further one counts **half its own CV** (the book says 0.15 for the default 0.3). The counts shown: Minion 4, 6, 8, 12; Grunt 2, 3, 4, 6; Standard 1 to 4; Elite 1 to 3.
- **Weak spot:** 11 + its lowest Attribute (Mind −1: DC 10). **Danger:** an Encounter Action first, then the highest AP cost, then the stat block's order; Features left out.

## Placeholders (not in the rules)

- The Orc's **Common knowledge** ("Orcs fight harder once they bleed.") and its **Assess skill** (Survival): the book gives the Orc neither.
- The second Reaction of `?x=14` is an unwritten "New Reaction"; 14 is only an example count.

## Left out on purpose

- The old Builder's rating tables (Terrible to Extreme), the Attack damage table, the turn budget, the best-turn check, CV steps, Escalation, Armor type: the new chapter has none of them.
- The optional "closer count" for a Resistance or Weakness; squads; Level and Stage controls (level 1 only is written).

## Open questions

1. **A Minion's Round Action** has no reference in the book (the Goblin Sneak uses the Grunt's and stays 30). The mockup shows no reference line for a Minion and rewrites Cleaving Arc at the Grunt's "each of two".
2. **Is the Critical line rated** with Damage ×, and a rider's Lingering? (Assumed yes.)
3. **Health High on a Standard: 63 or 62?** (62.5; half up assumed.)
4. **Several extras:** counts added under one root (assumed), or each its own factor multiplied?
5. **"Its damage in a fight" with a damage rating:** the rank's number, or the rated one (assumed)?
6. **A Minion past one a PC** when its CV is not 30: half its CV (assumed), or a flat 0.15?
7. **Danger's order on a tie** (two 1 AP Basic attacks and a 1R Reaction): the stat block's order assumed; does a Reaction come before a Basic attack?
8. **Does the stat block the players see carry the Assess answers**, or only the GM's? (Both mockups print them for the GM.)
9. **A or B's ratings control:** A names the rating (Low / Moderate / High) and shows the number on the line; B shows the three numbers. They can be swapped between the layouts.

## Lucas's answers on the remake (2026-12-04; no new mockup: "Just two things")

- **Assess:** allows **several skills** and a **custom DC** (not only 13 / 16 rare).
- **Common knowledge:** a **Markdown field**: shown formatted (easy to read, fits long text), click to edit, like a rich text box.
1. A typed (non-preset) value **moves the CV** on the presets' slope: yes.
2. **Damage presets: neither** rewrite the cards nor fill fields: "basic actions are created by hand, these are just guidance and can actually be removed. To create actions, people need to check the book, it is more a creative process than math." The Basic attack's dice rows go. [Claude's reading: the Damage row keeps its Low / Moderate / High choice for the CV only, with no dice.]
3. Vigor / Resolve below a third: **left to the GM, with a small note.** Superseded the same day: an NPC has no floor at all (Chapter 14: any split; the floor of a third is a PC rule), so no note.
4. Attributes outside −1 to +3, Speed outside 3 to 8: **allowed, with a small note.**
5. The drop line: **kept.**
