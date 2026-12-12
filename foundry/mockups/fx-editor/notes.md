# The Effect editor as a listing: the mockup (stage 6)

For Lucas. A mockup: static HTML, nothing in `foundry/twod12` is changed, nothing was tried in Foundry. Built by `build.mjs` (`NODE_PATH=$(npm root -g) node build.mjs`), styles in `mockup.css` on the system's `--ui-*` tokens. Open `index.html`, or the PNGs.

**What is real in it:** every key, fact, number and uuid is read from `packs/_source` when the page is built (the build stops if a stored `when` changed). The rule sentences are the ones stored today (`autoHover`, the frozen `words-table.md`). Heckle's Trigger is stage 7's draft (`final-spec.md` 4.5): its event name `wouldUse` is today's moment name, not a decided key.

**What is not real:** the words of a line ("the Action has the trait Fire") are the analysis's, not `facts.mjs`'s clause ("with a [Fire] Action"): see open question 1. "Cinder-blast" (screen 2) and the Effect "Rattled" (screen 6) are made up to show a warning and an empty rule. Try it's "what was read" texts are examples.

## The screens

| File | What it shows | The decision it applies |
|---|---|---|
| `screen-1.png` | Fireblood (Kaela's Feature): its two rules closed as sentences; rule 2 opened as the listing; one line clicked; the same lines with the slot's name as first word (for comparison) | 8 (the listing), 3 (the grey names always show), 1 ("or" / "unless" behind a click), 2 (one "+ Add" for the rule) |
| `screen-1-light.png` | The first two windows of screen 1 in the light scheme | STYLE-3: dark by default, light follows Foundry |
| `screen-2.png` | The same rule as code: just opened; then while typing, with completion open, one warning (a name's slug nothing answers to) and one unfinished line | 7 and 10 (code beside the menus, checked as typed, Save, `ruleType` editable, completion), spec 2.10 |
| `screen-3.png` | Heckle's Trigger (event + `when`, an "or" of two, a distance, a relation) with the "or" group clicked; Heckle (Doomed): its rule and an ending with its own test | 8, 1; spec 2.1 (`when` on a Trigger and on the ending `theyRoll`) |
| `screen-4.png` | Burning Ground: the Zone's head, its two rows as listings (row 2 only from the 3 AP Version), its endings | 8; spec 2.1 (`when` on a row) |
| `screen-5.png` | Take Aim: rule 2 opened and its endings; rule 1 with "+ Add" open, the whole list a Rolls rule can have. Steady Draw: seven lines, one part clicked | 5 (the full list for a `rolls` rule), 4 (the "Not offered on this rule" footer), 2 |
| `screen-6.png` | A new rule: the type list; then the listing with its first lines, the Action search typed "sh", Shiv as one result with two sources | 6 (search first, never a full list), 10 (one result listing both sources); the analysis's "no wizard" |
| `screen-7.png` | Try it: Fireblood with Fire Bolt (fails on the AP) and with Cinder Stride (applies); Heckle with a token on the scene (applies) and with no token (three lines unknown) | 9 |

## Choices I made (not in decisions.md; each can be reverted)

1. **The first word of a line is a keyword**: on, if, unless, does, value, limit (a row: for, on, deals; an ending: until). The analysis asked to draw both this and the slot's name ("Which Action"): the slot version is the fourth window of screen 1.
2. **Two traits are two lines**, not "has the traits Fire and Spell" on one. It keeps a line a stored term, which Try it and the code's line numbers need.
3. **An "or" is one line for each alternative**, joined by a bracket, the second starting with "or" (screen 3). The analysis said one line with its alternatives; several lines let Try it mark each one and match the code.
4. **"unless" is the only colored word** (the Bane ink the approved "but not" chip used), and it is a word, so not color alone.
5. **A click on a line opens its fields under it**, with "or…", "make it “unless”" and "remove" there. No "×" on a line. A part's line (Steady Draw's "adds") opens the same way, without "or".
6. **The rule's footer:** "+ Add" at the left; "Try it", "{ }" and "Delete" at the right. In the code view it becomes the message, "Listing", "{ }", "Revert", "Save".
7. **The code is written one listing line to a line, in the listing's order** (`ruleType`, the head, `when`, the parts). The rule's `id` is not shown: the editor keeps it.
8. **Completion leaves out** a family that is set and can't be set twice, and what the rule can't read; it doesn't grey them.
9. **While a line is unfinished, Save and "Listing" are off** and the sentence says "as stored".
10. **A new rule isn't stored until its required lines are set**; the sheet says which one is missing in words. The type list shows all ten types whatever the host.
11. **Try it lives in the opened rule**: a strip on top, a mark and its word at the left of each line, what was read in a middle column, the stored name still at the right, the verdict under the lines. A hand switch is three words (holds, fails, unknown); a number is a stepper.
12. **Try it's verdict has three values:** "Applies", "Doesn't apply" (names the first line that fails), "Unknown: it doesn't apply" (2.6: a rule works only when every line holds).
13. **Endings and a Zone's head are flat listings** with no sentence bar of their own; an ending's own test is indented under it with "if".
14. **The section heading** is plain Source Sans 3, not the earlier mockup's serif capitals (STYLE-3: no capital labels, the serif only for a big title).
15. **In screen 4 both rows are open** for the picture only; the sheet opens one at a time.

## Open questions

1. **The words of a line.** `facts.mjs` has two forms for a family (the clause and its `not`), written for a sentence: "with a [Fire] Action", "that costs 2 AP or more". After "if" they read badly. Either each family gets a third form for a line ("the Action has the trait…", as "+ Add" already says), or the listing uses the clause as it is. Which?
2. **Keyword or slot name** as the first word (screen 1, second window against the fourth)?
3. **"The AP it cost" in Try it:** filled from the printed AP and changeable by hand, as drawn? Or always by hand?
4. **Try it with no token** (an actor from the sidebar): is its side (ally or enemy) unknown, as drawn, or read from the actor's disposition?
5. **Heckle's lines keep the stored order** (enemy, Frequency, not a Reaction, hears, distance), and the sentence says the distance first. Should stage 7 store the Trigger in the sentence's order (2.3 rule 11)?
6. **May the code view reorder keys on Save** to the listing's order, so the two always match line for line?
7. **The type of a rule** can be changed only in the code view, as drawn. Is that enough, or should the listing's head offer it too?
