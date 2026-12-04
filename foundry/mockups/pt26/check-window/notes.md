# Playtest 26, the Check and Save window in option D's design

Lucas (2026-12-04), after accepting the roll dialog's option D (v0.0.645 to 652): the window a creature rolls its own Check or Save in
(`module/checkwindow.mjs`, `.ckwin`) takes the same design. Mockup only: nothing in `foundry/twod12/` is changed.

Files: `index.html` (the page, self-contained; built by `node build.mjs` from `page.css` and `page.js`), `shoot.mjs` (the screenshots and the
clipping check), the screenshots (`<scenario>-<theme>.png` folded, `-open.png` with "The roll" open, `d-*-notesB.png`, `b-*-stress.png`).

## How the page is made (so it can be trusted)

- **Today** is the system's own `checkRollHtml(st)` run on the state `actions.mjs askRoll` builds for each scenario. It is a still picture.
- **Both windows are styled by the system's own stylesheets** (v0.0.652, `system.json`'s order), inlined and cut down to the rules that can
  match the page. The proposal carries the class `rolldlg`, so it is drawn by `items-dialogs.css`'s `.rd-*` rules as they are built.
- **The proposal's numbers** are `calc.mjs` (inlined as it is: `bbCount`, `bbResolve`, `tierProbs`). Its HTML copies `rolldlg.mjs`.
- **The Effects' sentences** are `fxrules.mjs sentence()` on the rules `tools/content.mjs` gives Sickened and Daunted; Daunted's reason is
  `gateWhyNot`. The Tier texts are `saveTierWords` + `highlightText`.
- **Approximations:** the window frame, a bare button and a bare field stand for Foundry's own CSS; Font Awesome's icons are redrawn. The
  creatures' Modifiers are stand-ins (the sums, the ranges and the chances are computed from them).

## The five scenarios

a. Body Check from the sheet (Sylwen, Body −1). b. Appeal Save from a Save card (Aveline's Word of Radiance on an Orc Warrior: Nonlethal,
her 2 Banes turned around, Vulnerable 1, Low cover; the three Tier texts). c. Shake Off (Aveline, Body Save, Sickened 1, its three Tier
texts). d. Tumble's Instinct Check against the targets' DC (a Goblin Sneak through Aveline and Durgan: DC 13, 1 Bane; a note from Smite's
light). e. An Unconscious Durgan's Body Save from the sheet (Doomed, Sickened 1, Daunted of an Ogre Chieftain he doesn't see).

## The proposal, part by part

| Part | What it is | From `rolldlg.mjs` / its CSS |
|---|---|---|
| The name line | "Appeal Save" in the card's name style; at its right the roller (token image, name), where an Action card writes its cost | `.rd-card`, `.rdc-head`, `.rd-name`, `.rd-cimg` as-is; **new:** `.ckd-who` (4 declarations) |
| "Against" line | Only when the DC comes from creatures (Tumble): who, and whose DC is the highest. Today this is in the window's title only | `.rdc-l` as-is (a labeled card line) |
| The Tiers | Three labeled lines with what each does, only when the Save has Tier texts (b, c). A plain Check has none: the Tier bar says the ranges | `.rdc-tiers`, `.rdc-l.rdc-tier` as-is |
| The ledger, "The roll" | One group that folds (folded at first, its sum on the heading: "3 Boons − 1 Bane = +2, Doomed") | `ledgerHtml`'s group, `.rd-gh`, `.rd-gd`, `bbShort` as-is |
| The fixed row | Boon and Bane (the count on the button, a "−" beside it), Favored, Doomed, +1, −1 and their sum. It replaces today's four buttons and the Modifier stepper | `addRowHtml`, `.rd-addrow`, `.rd-qb`, `.rd-step` as-is |
| A line a source | The box, what it adds, its name, where it sits and how long, its sentence (2 lines, then "more"). States: on, off, counted for less, doesn't apply (an empty box: a click counts it anyway) | `lineOf`, `lineHtml`, `lessOf`, `.rd-line`, `.rd-ltog`, `.rd-box`, `.rd-l2` as-is |
| The result box | The sum row (the dice, the Modifier and its Attribute, "by hand", one Boon term and one Bane term with their names, "4 count", the total) and the Tier bar with the chances | `sumTerms`, `sumRowHtml`, `ladderHtml`, `.rd-res`, `.rd-sum`, `.rd-term`, `.rd-ladder` as-is |
| The DC | A field in the sum row's last term, "vs DC [13]": the roll dialog's own "No target" field. It replaces the DC stepper | `.rd-dcin` as-is; **new:** its size in this window (1 rule) |
| The bottom bar | The roll mode, "One roll against DC 13" (it follows the field), Roll | `.rd-bar`, `.rd-mode`, `.rd-foot-live`, `.rd-go` as-is |

**New CSS in all:** 10 short rules (`page.css`, section 4): the window's padding, `.ckd-who`, a card with no line under its name, the note line,
the DC field's size, the roll mode's size. Everything else is the roll dialog's.

**What leaves the window:** the head band with the square portrait and the Attribute badge (the Attribute is under its term in the sum
row), the formula box and its breakdown (the sum row), the DC and Modifier steppers, the four Boon / Bane / Favored / Doomed buttons, the
"Effects" chip strip and its capital label, the three Tier boxes, the "Active notes" box, the footer's "0 Boons · 1 Bane" and Cancel.

**Where the things of today went:**
- A chip ("Caster's Banes +2") is a line that says what it is: "▲2 Aveline's Banes, turned around · her side of the Action" and its rule.
- "Unconscious (Doomed)", today a pressed Doomed button, is a line: "Doomed · Unconscious · on you", with `doomedWhy` as its sentence
  (the text exists today and is never shown). The fixed row's Doomed stays a by-hand switch.
- Tumble's Bane, today put on the Banes button with no name, is a line: "▼1 A second creature · Tumble".
- An Effect whose "When it works" fails (Daunted) is not drawn today; it is a line with an empty box and its reason.

## Decisions I took

1. **The order is the roll dialog's:** the card part, the ledger, the result box, the bar. The result box is under the ledger, as built.
2. **The DC is in the sum row** (`.rd-dcin`), a typed field with no − / + buttons. Where the DC comes from is the "Against" line, not a
   label under the term: the sum row has no room for it once a roll is Doomed with Boons and Banes.
3. **Width 520 px** (today 460). At 460 the fixed row is 8 px wider than the window; 520 holds it and the sum row of scenario b.
4. **Notes** become lines of "The roll" (the word "Note" in the amount's place, no box), and the folded heading names them
   ("… , note: Smite"). **Option B, for this part only:** their own group "Notes", open at first (the picker on the page).
5. **No Cancel button:** the roll dialog has none (Esc and the window's ✕ close it).
6. **The roll mode is in the bar**, as in the roll dialog (today this window has none).
7. **The chances** stay under the setting that shows them today; the Tier bar keeps its ranges without them.

## What the code needs (for the build, not done)

- `checkwindow.mjs`: its HTML from `rolldlg.mjs`'s pieces. The cleanest way is to export `addRowHtml`, `lineHtml`, the group's heading and
  the sum row from `rolldlg.mjs` and feed them a Check's data; the window's classes become `twod12 rolldlg ckwin`.
- `actions.mjs askRoll`: pass each modifier's `text`, `where`, `lasts` (`modifierList` already returns them) and ask for
  `{ withDropped: true }` so a rule that doesn't apply comes with `naWhy`; pass `doomedWhy` to the window; the roller's name apart from
  the title.
- `inline.mjs`: Tumble's Banes as a named modifier in place of `defaults.banes`, and `targetsCheckDc`'s names for the "Against" line;
  `saveExtraMods` gives its four modifiers a sentence and the user's name.
- The roll mode needs `performCheck` to take it (as `actions.mjs` does for an Action at line 1469).
- Tests: `checkRollHtml`'s tests change with it.

## Found on the way

- **The brief's "5 or more left is Favored / Doomed" is no longer the rule** (v0.0.536: at most 4 count, no conversion). `checkwindow.mjs`
  still has the words "Favored (5+ Boons)" for a case `bbResolve` never returns. The mockup follows `calc.mjs`.
- **Smite's note says "by hand: Hide isn't written yet"**, and Hide is written (`book/cards/basic-actions.json`). Its rule has no
  Attribute, so `notesFor` never shows it today; the mockup shows it as the one real note the content has.
- **Today's head repeats the whole window title** as its heading ("Appeal Save: Orc Warrior (Vulnerable 1, Low cover (1 Field Boon))"),
  on two lines at 460 px.
- **The roll dialog's window keeps Foundry's own padding around `.rd`** (no rule sets it for `.rolldlg .window-content`). I could not
  check how that looks in Foundry; the mockup sets it to 0, as the accepted mockup drew it.

## Questions for Lucas (the default is what the mockup draws)

1. **The width: 520 px?** Default: 520. The other ways: 580, the roll dialog's own, or 460 with the fixed row on two lines.
2. **The DC as a typed field in the sum row, with no − / + buttons?** Default: yes, as the roll dialog's "No target".
3. **Notes: lines of "The roll" (A), or their own group, open at first (B)?** Default: A.
4. **The roll mode in the bar?** Default: yes. It is the one thing here the window doesn't have today.
5. **Cancel dropped?** Default: yes, as in the roll dialog.
6. **"The roll" starts folded here too?** Default: yes, and it follows the fold remembered for the roll dialog. The other way: open at
   first in this window, since it has one group only.
7. **The head: the card's name line with the roller at its right, in place of the band with the portrait and the badge?** Default: yes.
8. **Tumble's Bane and the "Against" line** need the small change in `inline.mjs` above. Default: built with the window.
9. **A Target button for a Check against creatures (Tumble), as the roll dialog's?** Default: no; the window has none today.
