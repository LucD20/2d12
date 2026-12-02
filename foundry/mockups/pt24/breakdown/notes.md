# Playtest 24, I4: the damage breakdown (mockup)

`index.html` (one file, inline CSS and JS, Source Sans 3 / Source Serif 4 from Google Fonts, a Dark / Light button). A static mockup: nothing in the system is changed. The colors are the `--ui-*` tokens of `styles/tokens.css` and the subtypes' pair of `config.mjs`; the dice are `polyDieHtml`'s shapes.

Each of the three rolls is drawn four times in the same chat card: today (v0.0.606), then A, B and C.

## What every option does

- **Each group of dice carries its source**, named as the card names it, with the term the card writes: "Hunting Bow 1[W]", "Basic Attack 1[D]" (the Tier's own extra die), "Reload Shot 1[D]", "Critical 1d10!", "Heartfire 1d8!" (the Tier's own die), "Heat dice 1d8!", "Smite dice 3d6!". An Action's own dice take the Action's name; [W] takes the weapon's.
- **The weapon's flat number stays with the weapon** ("Hunting Bow 1[W]: 2 + die"). "Base +2" is gone.
- **One name for [Mod]: "Modifier"**, never the Attribute ("Arms", "Signature").
- **An exploded die is one die:** its rolls sit on one gold line (4! then 2) and what it counts is written beside it ("3 + 2"), so the 5 is in view. The gold is the one today's exploded die already has.
- **The Critical's die is a line of the breakdown** (its name in the Critical's gold); the box under the breakdown goes.
- **The pool's total closes its sum.** With two pools, two sums; no grand total across pools (each goes to its own pool).

## The options

**A. The ledger (recommended).** One line a source: name and term at the left, its dice, what it adds in a column at the right; the pool's total under a rule ("Vigor Piercing 15"). About 150 px for Sylwen's five sources (today: about 215 with the Critical box).

**B. The written sum.** The dice in one line, a + between the groups, the source under each group, "= 15 Pi" at the end. Short with two or three sources (Heartfire: one row). With five it wraps, the Modifier lands alone on a second row, and the 10.5 px source words crowd at the sidebar's width.

**C. Lines of text.** The total first, then one sentence: "Hunting Bow 1[W] **3** (2 + 1) · Reload Shot 1[D] **5** (4! then 2: 3 + 2) …". No dice drawn. The shortest (about 75 px) and the closest to a stat block; the die's shape no longer tells a d4 from a d10, and a long sentence is slower to check than a column.

## Recommendation: A

- It is the only one where each source's contribution is a number in a column, so "is it in the total?" is answered by adding the column: the question the Critical's box raised.
- It is the shape the breakdown already has after Apply (`ledgerHtml`: Resist, Guard, "Takes"), so before and after Apply read as one list, and the after-Apply lines can continue under the same rule.
- It holds at five sources and with two pools without wrapping; B does not.
- C is a fair second if height matters more than the dice.

## What the build would need (not done)

- `instancesOf` (chatcards.mjs) folds [W], [D] and the Reload Shot's die into one instance ("Hunting Bow ×2, Reload Shot"): each term has to stay its own source, with its own name.
- The Critical's die enters the comps as a source (today it is a box outside them).
- `blood.mjs heatDice` / the "heat" dice rule: the Tier's base die and the heat dice labeled apart (today both sit under "Heat dice").
- The labels "Base", "Flat" and the Attribute's name are replaced: the weapon's number stays in the weapon's line, [Mod] is "Modifier".

## Assumptions I made

- Screenshot 1 does not say which d4 exploded: drawn as the Reload Shot's. Screenshot 2 does not say which d8 is the heat die: drawn as the 5.
- Heartfire is drawn "vs AD 13" (the book's Defense), not the screenshot's "vs WD 13" (the bug of section 6).
- The third example is invented (Longsword, a 3 on the d4, Modifier +3; Smite dice 4, 6! then 3, 2: 12 Sl and 14 Ho); its "today" column is what the code would draw, not a screenshot.
- The card around the breakdown (header, Tier line, ladder, footer) is a simplified drawing, the same in all four columns; only the breakdown is the proposal.
- The "Damage" label is drawn without capitals and spacing in A, B and C (today: spaced capitals, which STYLE-3 names as a dislike). Outside I4 strictly; easy to leave as it is.
- The Resolve icon is a rough drawing of a brain; the system's own icon stays.

## Questions for Lucas

1. A, B or C?
2. The Tier's own extra die: is "Basic Attack 1[D]" the right name (the Action's name), or should it read "Tier 3 1[D]"?
3. "Modifier" alone, or with its Attribute in grey after it ("Modifier Arms")? Drawn alone, as one name everywhere.
4. The term after the name ("1[W]", "1d10!"): keep it, or the name alone?
5. What an exploded die counts ("3 + 2") beside the dice: keep it written, or are the tied dice and the line's 5 enough?
6. A Critical is optional: before its row is applied, should the line show "Critical 1d10!" with no dice and a button, or appear only once rolled? (Drawn: rolled and counted.)
7. The pool's total is both in the Damage row and at the end of the sum in A. Keep both, or drop the closing line when there is one pool?
