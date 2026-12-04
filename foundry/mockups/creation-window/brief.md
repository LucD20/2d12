# The character creation window: two variations (2026-12-04)

Static mockups of a new window; nothing is applied to the system. `node build.mjs [--styles <a twod12 folder>]` writes `create-A.html`,
`create-B.html`, `index.html` and the self-contained copies in `standalone/` (the CSS inlined, three font faces cut down to Latin:
about 515 KB each); `node shoot.mjs` writes `shots/` (dark and light), `node shoot.mjs --standalone` checks that the copies ask for
nothing outside themselves. The colors are the system's tokens (`twod12/styles/tokens.css`); an Action card is the system's own markup
and CSS (`.twod12.acard.d2.st`, `items-dialogs.css`); `create.css` is the mockup's layout and has no color of its own.

The sample is Durgan, the Dwarf Paladin of the playtest (`book/skills-design.md`, section 12). The choices work (folk, class, the
segments, the lists, the steppers, the two Knowledge subjects, the name) and every number follows them; nothing else does.
`?theme=light`, `?folk=human`, `?cls=archer` / `sorcerer`, A: `?step=0` to `4`, B: `?at=s-class` / `s-l1` / `s-skills`.

## What differs

| | A: step by step | B: one window |
|---|---|---|
| Size | 840 px | 940 x 800 px |
| Order | Five steps on a step line: Folk, Class, Level 1, Skills, Summary. Each step shows what was chosen in it under its name; any step can be clicked. Back / Next; Create on the last step. | Four sections in one column that scrolls (Folk, Class, Level 1, Skills), with a line of jumps above it. Cancel / Create always there. |
| The numbers so far | One line under the steps: the four Attributes, Vigor and Resolve, Speed, Arms and Power. The whole character only on the Summary step. | The whole character as a stat block in a column on the right, always shown, changing with every click. |
| Folk and class | A list on the left (name and two or three of its numbers), the chosen one's page on the right. | A segment in the section's head (Human, Dwarf, Elf; Paladin, Archer, Sorcerer). |
| Skills | The table on the left, the Skill Talent (list above its card) on the right. | The table at full width, the Skill Talent (list beside its card) under it. |
| The name | A field on the Summary's name plate. | The field at the top of the character's column. |

The pieces are the same in both: a folk's or a class's numbers as ruled lines with each choice in its line (the Folk and Class
sheets), a list beside one open card (the Folk sheet's Features tab), the skill table with steppers (Skills tab, variation A),
the footer of the pick window (why Create is off on the left, the buttons on the right).

## The rule behind each element

- **Folk** (`11-folk.md`; Chapter 5, step 2): the folk's fixed line (Attributes, Health bonuses, Speed, Reach, Steadiness, Size) and
  its three features, one chosen. **The Human** has its two choices in the line they change: "+1 to two different Attributes"
  (four buttons, two can be on) and the Health split (+3 / +2 or +2 / +3).
- **Class** (the class's "at a glance" block; Chapter 5, steps 3 to 5): Attributes ("Body or Appeal +1, Mind or Instinct +1": one
  button of each pair), Health (high and low, and which side gets the high one: each button shows the two final values, the folk's
  bonuses added), Modifiers (+2 and +1: which is Arms and which is Power), Rally (and the Rally Points it gives: Rally + 1), Speed
  Modifier (and the Speed it gives), Armor Training, and the class's own lines (the Archer's Starting Mastery, the Sorcerer's Magic).
  Main hand (Chapter 5, step 4; Gear, Hands) is the last line.
- **Level 1** (the class's "Level 1" sections; Chapter 5's level table): the Features every member has (a row opens its card), the
  Hallmark Action and the Hallmark Reaction (a row chooses it and opens its card), each with the chapter's "Quick build".
  The cards are the chapter's: no Escalation card, no "Paladin Art". The Sorcerer has no Hallmark Reaction; its School and its four
  spells are two dashed lines (not drawn).
- **Skills** (`18-skills.md`): the twelve skills, 3 skill points, cap +2 (Stage 0); each row shows its two Checks' totals (points +
  the Attribute, with the Attributes chosen so far). Knowledge is at +2 with no stepper (it starts at the Stage 0 cap) and has its
  two subjects as fields. One Skill Talent of the four written (Hidden Ways, Look at Me, Strong Back, Sworn Before the Gods).
- **The character** (A's Summary, B's column): Attributes and Attribute DCs (11 + the Attribute); Health and its two sides; Rally
  Points; Speed (folk + the class's Speed Modifier), Reach, Steadiness, Size; Arms, Power and Signature (the higher); Ward Defense
  (11 + Power, Ward value 0); Armor Defense as "11 + armor" (no armor is chosen here); Armor Training; main hand; then what was
  picked.
- **The marker** ("Swapping on a Rest"): a small italic word at the end of a choice's line or head. **final** on the class's
  Attribute choices, on which side gets the high Health, and on the Human's two choices; **Rest** on the Modifiers' order, the folk
  feature, the skills and the Skill Talent. The Hallmarks carry no marker of their own (a Rest changes them at any Stage).
  No sentence explains it anywhere.
- **The footer's left side** is only the reason Create is off ("Skill points 2 / 3", "Human: two Attributes", "Knowledge: two
  subjects", "Name"); it is empty when the character is complete.

## Interpretations

1. **The Health floor.** Chapter 5 says neither side can be under a third of the total; the system (`module/data.mjs`) lifts the low
   side to a third and takes the difference from the other. Durgan: 30 + 4 and 15 + 1 is 34 / 16, shown as **33 / 17**, the PC
   sheet's numbers. The buttons show the values after the floor, with no note.
2. **Which side gets the high Health is marked "final".** "Swapping on a Rest" does not list it, and the optional rule names it
   beside the class's Attribute choices as what only the GM can allow. The task's brief named only the Attribute choices and the
   Human's.
3. **One click chooses and opens.** In a list, the row clicked is the one chosen and its card is the one shown. A card can't be read
   without choosing it; nothing is applied before Create, so reading costs nothing.
4. **Knowledge has no stepper**: +2 is the Stage 0 cap, so no point can go there at level 1.
5. **Fewer than 3 skill points spent blocks Create.** The rule doesn't say a point must be spent.
6. **The skill totals are text, not buttons**: nothing is rolled in this window.
7. **The Skill Talent sits with the skills** (step 4), not with the class's level 1, since it is not the class's.
8. **The other two classes are in** (their numbers and level 1 cards from `book/cards/stage0/`), so the lists show more than one
   entry; only the Paladin was looked at closely.
9. **Cards show no automation rating** (Bronze / Silver / Gold): it is Foundry's, not the rule's.
10. **The window's title is "New character"** and the name is a field; whether the window opens on an existing actor is not decided here.

## Open questions

1. **A or B**, or A's step line over B's always-shown character.
2. **The marker**: the two words as drawn, only "final", or none.
3. **Is the Health side final?** (interpretation 2).
4. **A "Quick build" button** that makes the chapter's quick picks in one click: wanted? Today the Quick build is only named.
5. **Main hand**: here (the class's last line), or left to the sheet.
6. **Starting gear** is not written (Chapter 5's note), so the window ends without weapons or armor and Armor Defense is "11 + armor".
   A sixth step later?
7. **The Archer's Starting Mastery weapon and the Sorcerer's School and four spells** are choices of level 1 that this mockup only
   names. They need their own lists.
8. **The same window for a level up** (level 2's Encounter Pick, level 3's Skill Talent and skill point), or the class window as today?
9. **In A, is the line of numbers under the steps wanted**, or only the Summary?

## Lucas's answers (2026-12-04)

1. **Variation A, fully** (the step line, the running numbers line, the Summary step).
2. **No markers** ("final" / "Rest" removed from the mockup).
3. **The Health side is final** (chosen at the build, never changed later).
4. **A "Quick build" button: yes** (fills the chapter's suggested picks in one click).
5. **Main hand: in this window.**
6. **Starting gear: a sixth step, later** (when starting gear is written).
7. **Level-ups stay in the class window**; this window only creates.

Answered the same day: the Health floor is a PC rule (Chapter 4 step 4) and stays; Lucas first dropped it, then "for PCs there is a floor, i thought it was for NPCs. Bring back." Durgan stays 33 / 17. Was: the Health floor (Foundry's `data.mjs` raises the low side to a third of the total: Durgan 34/16 shows 33/17); no rule in the book says so.
