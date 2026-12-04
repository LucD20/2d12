# Playtest 26, the roll dialog: three options, and D (Lucas's pick)

Lucas (2026-12-03): "I want to do an improvement on the roll dialogs. I specially am not a big fan of the "+ off" anymore. Also, i'd like to
seemlessly work alongside the new effects, to make it clear what is on, what it changes etc. [...] One based on the current one, one that change
more things to be more intuitive, and one completely from 0."

Mockup: `index.html` (one file, dark / light switch, Google Fonts, the `--ui-*` tokens copied from `styles/tokens.css`). Nothing is built.
Everything clicks: a line switches on and off, "Add by hand" adds, the Version buttons change the card, and the sums, the ladder and the chances
are recomputed (the book's rules: the limit of 2 a name, cancel, at most 4, 3d12, Doubles, a 12 explodes). What you switch stays when you change
option, so the three are compared on the same roll. "Today" draws the current dialog (v0.0.644) on the same data.

## The four cases

1. **Aveline, Smite** (2 or 3 AP) on an Orc Warrior, Prone and Judged. A Boon source (her Feint), a Bane source (Taunted by a Goblin Sneak), one
   whose "When it works" fails (Daunted of an Ogre Chieftain she doesn't see), one that is her choice (Nonlethal), Prone's two rules (the [Melee]
   one counts, the [Ranged] one doesn't), Flanking, and Judged, which changes the damage and not the roll.
2. **Sylwen, Strafe**, two targets. Prone and Medium cover on the orc (both Field Banes: the limit of 2), Vulnerable 1, "hidden to it" (Favored)
   and far range on the goblin, Find the Gap (lowers the cover, ignores the range Bane), Blade and Bow failing on Escalation.
3. **Kaela, Blood Bloom**, a Save Action: she is Empowered, Engaged (her roll would be Doomed: their Saves are Favored) and Exhausted 1 (1 Boon on
   each Save); the orc is Vulnerable 1, the goblin has Low cover.
4. **Aveline, Judge**: no roll. Roving Judgment changes the cost; the target gains Judged.

**The brief said Quick Shots against two targets; Quick Shots targets one creature** (`book/cards/stage0/archer.json`), so the case uses Strafe
(up to three creatures), which Sylwen's pregen doesn't have. Every Effect's text is `fxrules.mjs sentence()`'s wording on the rules in
`tools/content.mjs`; the cards are `book/cards/stage0/*.json`.

## What the dialog can't say today (all three options run into it)

- **A rule whose "When it works" fails never reaches the dialog.** `rulequery.mjs rulesOfKind` drops it (`ruleActive`), and
  `effects.mjs modifierList` skips, without a word, a rule aimed at another creature (`originOk`: Taunted, Feint), one already used this round,
  and the turn-move ones. A reason exists today only for a trait that doesn't match, Flanking (`flankingWhyNot`), "an Area ignores Senses" and
  `bonusesNotNow`. So "Daunted: you don't see Ogre Chieftain now" needs new data (see "What the code needs").
- **A chip carries a name only.** The Effect's sentence, who put it, and how long it lasts exist (`fxrules.sentence`, the Effect's origin, its
  `ends`) and are not passed to the dialog. The reason a chip doesn't apply is a `data-tooltip` (a hover text).
- **What changes the damage is no chip.** Judged making Smite's dice d8s lives inside the dice rule; Find the Gap is a notice.
- **A Save Action shows the caster's side only.** Each target's Save is computed when it rolls.

## Shared by the three options

- **No "+N off", no drawer.** Every source that could touch this roll is drawn, in one of five states with the same words everywhere: **On**,
  **Off** (struck through, in its place), **Your choice** (Nonlethal: starts off), **Doesn't apply** (the reason written beside it, can't be
  switched), **Counted for less** (over the limit of its name, lowered or ignored by another Effect, Favored and Doomed cancelling).
- **A source says what it adds before its name**: "▲1 Field Prone", never "Prone" with "Field" as a tag.
- **No hover text.** The Effect's sentence is on the dialog (A: after a click on "i"; B and C: always).
- **The total is written**: "2d12 + 2 Signature ▲3 ▼1 = 2d12 + 4", in place of "Net +2".
- A Save Action shows each target's Save (its Attribute, what your Banes give it, its own Conditions, Cover).

## Option A. From the current dialog

Decisions: the card, the quick buttons, the chip strip, the creature lines and the bottom bar stay where they are. A chip gains its amount and
where it sits ("▲1 Field Prone on Orc Warrior"). An off chip stays in the strip (dashed, struck). What doesn't apply leaves the strip for a short
list under it, "Not on this roll", one line each with its reason. "i" opens the Effect's sentence in a block under the strip (today it opens
the Effect's sheet). With several targets each creature's lines start open. Judged is a gold chip ("d8 Smite dice").

Moves or changes against today: the "+N off" button and its drawer go; the n/a chips become lines of text; the creature lines open by default;
the footer ends on the total. Nothing else moves.

Cost: the least code (a new chip label, one list, no new window size). Its weak points: the strip grows to three rows on a busy roll, the
sentence still needs a click, and roll, damage and Defense sources sit in one strip, told apart by color only.

## Option B. Grouped by what it changes

Decisions: the card stays. Under it a ledger in three groups, **The roll**, **The damage**, **the target's Defense**, each a ruled list (no boxes
inside boxes). One line a rule: a tick box (ticked: counted; empty: off; a dash: doesn't apply; a filled square: fixed, like Judged), what it
adds, the Effect's name, where it sits and how long it lasts, then its sentence or "Doesn't apply: ...". The quick buttons sit at the foot of
the group they add to (Boon, Bane, Favored, Doomed, +1, -1 under The roll; Empowered under The damage). Each group ends on its sum
("3 Boons - 1 Bane = +2"). With several targets, The roll splits into what counts for all and one block a target. A last box writes the whole
roll, the ladder and what the dice must show ("Tier 2 when the dice show 9 or more"). A Save Action's groups are "Your side" and "Their Saves".

Moves or changes against today: the chip strip becomes lines; the quick buttons split by group; the ladder moves into the result box; the
Defense, today a badge, gets its own group (which says "No Effect changes it" when nothing does).

Cost: the tallest of the three (Strafe with two targets is about 1,400 px: it scrolls). Its strong point: it answers "what does this change" by
where the line sits, and it is the closest to the least-ambiguity purpose: every number on the page has its line.

## Option C. From zero: the Effects' own surface

Decisions: the dialog is laid out by **who carries what**: left, you (your Modifier, what is on you); right, each target (its Defense, what is
on it, then "Between you and it": Cover, range, Flanking, Senses). An Effect is drawn the way the sheet's Effects tab draws it (its letter mark,
name, source, duration, its sentence), and the word at its right is its switch: **On**, **Off**, **Doesn't apply**. Under the two columns, the
sum with every term named ("2d12 the dice, + 2 your Signature, + 3 Feint, Prone, Flanking, - 1 Taunted = 2d12 + 4 vs 13"), then one table that
merges the ladder and the card's Tiers: the total, what the dice must show, the chance, what happens. The window is 700 px wide (today 580).

Moves or changes against today: everything but the title line, the card's own lines and the bottom bar. The Flavor line is dropped, the
"Attack" line becomes the two column heads, the Tier rows move into the outcome table, the Defense badge becomes the right column's head.

Cost: the most code, and the card is no longer the card model's face (a new face in `cardmodel.mjs`, to keep "one card everywhere"). Its
strong point: an Effect looks the same on the sheet, on the HUD and here, and "on me" against "on it" is the question players ask at the table.

## Option D (Lucas's pick, B + C's sum)

Lucas (2026-12-03, after the first look): "Let me see B plus C sum line, and a fixed add by hand area, so adding more doesnt move the buttons
around. Also can likely remove that horizontal line above "The roll". The Roll section should also likely be allowed to click to collapse."

D is B's ledger (the same lines, states, words, Effect sentences and "Doesn't apply" reasons) with four changes. A, B and C are untouched.

1. **C's sum line in the result box**, in the place of B's equation: "2d12 the dice, + 2 your Signature, + 3 Feint, Prone, Flanking, − 1 Taunted,
   = 2d12 + 4 your roll, vs 13 its Armor Defense". One a target with several targets (its token and name above it), and for a Save Action
   ("its Instinct", "your Banes, turned around", "its Save", "your Power DC"). **Kept under it: the ladder** (the Tiers' totals and the chances,
   which the sum line doesn't say) **and the "Tier 2 when the dice show 9 or more" line.** **The total is written once**, in the sum line: it is
   gone from the roll group's foot, from each target's sub-heading and from the bottom bar (which now says "One roll against Orc Warrior").
   Each group's foot keeps its own arithmetic only ("3 Boons − 1 Bane = + 2").
2. **"Add by hand" is a fixed row, directly under its group's heading** (The roll, each target's "Add here", The damage). What is added is no
   longer a line of the ledger: a Boon or a Bane is counted on its button ("▲ Boon 2") with a "−" beside it that takes one away (always drawn,
   greyed at 0); Favored, Doomed and Empowered are pressed or not; +1 and −1 show their sum beside them ("by hand + 2"). Every control has a
   fixed width, and the row sits above everything it changes, so no click moves it. What was added by hand is named in the sum line
   ("+ 5: Feint, Prone, Flanking, By hand 2"). Checked in a headless browser: every button of every row clicked five times in the four cases,
   the row's boxes unchanged.
3. **No rule between the card and "The roll"**: the card's bottom border is gone, and the Tier table's closing hairline too when the Tiers are
   the card's last lines (otherwise a line would still sit there).
4. **Every group folds** on a click of its heading (a button with `aria-expanded`, a chevron; Enter and Space work; the keyboard's place is kept
   after the redraw). Folded, it is one line: "The roll · 3 Boons − 1 Bane = + 2", "The damage · d8 Smite dice (Judged)", "Orc Warrior's Armor
   Defense · no Effect changes it · 13", "Each target · Orc Warrior: ... · Goblin Sneak: ...". The damage, the Defense, "Your side", "Their
   Saves", "The cost" and "What it gains" fold the same way (one behavior for every heading). ~~All start open.~~ The result box never folds.

**Lucas's notes on D (2026-12-04): "This is the way, a few changes".** Applied to D only:

5. **Every group starts folded** ("Start all sections collapsed"), in the four cases: its one line with its sum. The result box (the sum line,
   the ladder, the "dice must show" line) stays in view; a click on a heading still opens it.
6. **The sum line's dice term is the dice only** ("'= 3d12, two highest + 4' and 'first 2 d12' is too big [...] Just leave 3d12 and such"):
   "2d12", "3d12", or **"First 2d12"** (capital F, no space) for a target that isn't Favored or Doomed when another is. The total reads
   "= 3d12 + 4", "= First 2d12 + 1". What it means is the small label under the term: "Favored: two highest", "Doomed: two lowest",
   "of the 3d12", "Favored and Doomed cancel". Who gives the Favored is no longer in the sum line (it is in the group's line). Checked in a
   headless browser: the sum line is one row in every case, dark and light, at 580 px (one small label wraps under its term in Blood Bloom:
   "your Banes, turned around, Low cover").
7. **The Target button** ("Its missing the target button"): today's button (`rolldlg.mjs targetBtn`, `data-act="targetmode"`, the crosshairs,
   the label "Target", `aria-label` "Retarget selected tokens"; it reads the tokens targeted now). Today it sits on the creature's line (an
   icon) or on the "2 targets" row; D has no creature line once the groups are folded, so it sits **in the bottom bar, after the roll mode**,
   the one place always in view and the same in every case (Judge too: it has a target; not for an area being placed or a roll on yourself,
   as today). In the mockup a click writes "Targets read from the map: ..." in the bar for two seconds.

**Lucas's second notes on D (2026-12-04), applied to D only** (they replace what items 1, 2, 5 and 6 say about the labels and the "dice must
show" line):

8. **The sum line is one row, whatever is added** (`eqD`, D's own; C's `eqC` is back to C's form). Its terms: the dice ("2d12", "3d12",
   "First 2d12"), the Modifier ("+ 2"), "by hand" (the +1 / −1 buttons, only when not 0), **one Boon term and one Bane term** (each the sum of
   its sources, their names under it; what was added by hand is one name, "by hand 3"), "4 count" (only when more than 4 are left after
   cancelling), then **the net alone** ("= +4", gold: the dice are already the first term) and **"vs 13 AD"** (the Defense's short name; a Save
   Action: "vs DC 13"). Gone: "the dice", "your Arms" / "your Signature" / "its Instinct", "your roll" / "its Save", "its Armor Defense" /
   "your Power DC". Kept: "Favored: two highest", "Doomed: two lowest", "of the 3d12", "Favored, Doomed cancel", the Boons' and Banes' names.
   How it holds: the row never wraps (`flex-wrap:nowrap`); every term but the Boons', the Banes' and "4 count" keeps its width; those three
   give way, their names cut with "…" on one line (the big number never is); numerals are fixed-width. The full names stay in the ledger.
9. **The line under the Tier bar is gone** ("Tier 2 when the dice show 12 or more, Tier 3 from 19. Doubles raise one Tier."); the bar keeps
   its ranges and chances.
10. **The words "Add by hand" and "Add here" are gone**; the buttons keep their fixed row and place (the row is a `role="group"` with that
    name as its `aria-label`). Still nothing moves on a click.

Checked in a headless browser (Playwright), the four cases, dark and light, at 580 px, folded and open, then stressed: every Effect on, 3 then
9 Boons and 2 then 14 Banes by hand on the roll and on every target, Favored, Doomed, both, +1 and −1 many times, Empowered, Smite's 3 AP
Version. In every state each sum line's terms share one top, nothing is wider than its row or the window, no label takes two lines, no fixed
term or big number is cut, and there are no console errors. Under the worst load the names read "Shifting Ai…", "Nonlethal, Prone, L…".

**Lucas's third notes on D (2026-12-04), applied to D only** (they replace what items 2 and 8 say about "by hand" beside the buttons and the
Modifier's label):

11. **"by hand 0" is gone** from the fixed row: the +1 and −1 buttons stand alone (still fixed, nothing moves on a click). What they add is
    read in the sum line only, its "by hand" term, drawn when it isn't 0.
12. **The damage heading's note is gone** ("written on the Tiers above as it changes"), folded and open.
13. **The Modifier's name is back under its term, alone**: "Arms", "Power", "Signature", or the Save's Attribute ("Instinct"). It is a fixed
    term (never cut, never wrapped); the Boons' and the Banes' names give way first.
14. **A line's description is 2 lines at most** (the Effect's sentence, or "Doesn't apply: ..."). A longer one fades at the end of its second
    line with a gold "more ▾" (the chat card's `.cc-fade`, at 2 lines; the fade runs along the line, so the first stays whole). **A click on a
    cut description opens it whole, a click again folds it** (the chat card's own pattern: a click, never a hover; with the keyboard it is a
    button, `aria-expanded`). A description that fits still switches its line, as the whole line did. For this the line's parts are separate
    (`rowD`): the tick, the amount and the name are the switch (the button), the description its own block; the tick and the amount stay on
    the name's line, and an amount on two lines ("Cover −1, no range Bane") doesn't push the description down. The mockup measures the
    text after the draw (`fadeD`); the code can do the same or use `chatcards.mjs fadeWrap`'s length rule. Shown: Judged (open "The damage"
    in Smite) carries its whole text from `book/cards/stage0/paladin.json` (with the mockup's "your Smite dice are 1d8!s" kept in it);
    Find the Gap (Strafe) is cut too, by its own sentence. A, B and C still draw `rowB` and Judged's short sentence.

Checked again in a headless browser (Playwright): the four cases, dark and light, folded and open, and the same stress as above: every sum
line one row, no label on two lines, the Modifier's name whole, every unopened description at most 34 px (2 lines), the tick, the amount and
the name on one line, no console errors. Under the worst load (Strafe, "4 count" present) the names read "Shifting …", "Nonleth…", "of 9 Ban…".

**The window grew wider when a group opened (Lucas, 2026-12-04, on the cloud page): the mockup page's bug, fixed.** On a page 820 px wide or
less, the page's own rule set the window to `width:100%` inside a column that takes its content's width (`.stage .col`, `flex:none`), so the
window was as wide as its longest unwrapped line: 540 to 587 px folded, up to the page's width once a group with long sentences opened. The
rule is gone: the window is 580 px (C: 700) on every page width, as Foundry's, and the stage scrolls sideways on a narrow page. Checked in a
headless browser at 1400, 820, 760, 700, 600, 420 and 400 px, dark and light, the four cases, every option: each group opened alone and all
together, the long descriptions opened, 9 Boons and 9 Banes by hand on every row, Favored and Doomed, Empowered, Smite's 3 AP Version: the
window's width never changes and nothing passes its right edge. Nothing in D's own rules was the cause. The plan for Foundry: `build-plan.md`.

Why under the heading and not at the foot (B's place): at the foot, a line above can still grow (a "Favored and Doomed cancel" note wrapping
onto a second line) and push the row; under the heading nothing above it reacts. One thing still can move the damage row: Empowered writes
"+ 1d6!" on the card's Tiers, and on a card whose Tier line is already full that tag would wrap. It doesn't in the four cases.

Not changed: the tick boxes' lines (switching one off keeps its place). A hand Empowered when a Condition already gives it says so
("you are Empowered already, so it adds nothing").

## What the code needs

Already in `inp` (`rollinput.mjs`): every chip's kind, amount, name limit, scope (shared or a creature), start state, the trait-mismatch
reason, the Defense, the Modifier, the Versions, the Tier texts, the chances (`oddsOf`).

New, for all three:

1. **The reason a gate fails.** A pure `gateWhyNot(rule, ctx)` in `fxrules.mjs` (beside `gateSummary`), and `rulesOfKind` / `modifierList`
   returning the rules they drop today, marked inactive with that reason, in place of skipping them. This is the one piece that touches the
   Effects' query layer: by EFFECTS-PROTOCOL it is an option on an existing query, no new kind.
2. **Each chip's Effect text**: `sentence(rule)`, the origin's name, `endsSentence` / the duration. Three fields on the chip.
3. **Damage sources as lines**: Judged (Profane), Find the Gap and the like, today inside the dice rule or a notice.
4. **"Counted for less" per source**: `bbFinish` knows the totals after the limit, not which chip lost a point.
5. **A Save Action's targets**: each target's Save modifiers before it rolls, and the Empowered target chosen in the dialog.

Only B and C: the Defense's parts (`defense.mjs computeDC` has them in `note`; only `def` and `dc` reach `inp.creatures`).
Only C: the card face without the Tier rows, and the window's width.

## Found on the way (not part of the mockup)

- **`rolldlg.mjs saveTranslation` and the book disagree.** The code writes "Targets are Doomed" for a Favored caster and "Targets take N Banes"
  for a caster's Boons left; Chapter 1 says "Your own Boons don't apply to it" (only Banes turn around; a roll that would be Doomed makes the
  Saves Favored). The mockup draws the book.
- `fxrules.mjs` still writes "Empowered 1" in a payload; Chapter 8's Empowered has no value. The mockup writes "Empowered".
- No live Effect carries a Defense `value` rule (Vanish, Beacon and Covering Fire's +1 Defense are old cards), so B's Defense group and C's
  right column show nothing changing it in these cases.
- `tokens.css` Tier colors are Direction 3's (ochre, forest green, slate blue); CLAUDE.md still says "palette A". The mockup uses the tokens.
- A Save, a Check or a Shake Off a creature rolls itself opens `checkwindow.mjs`, not this dialog (question 8).

## Recommendation

**B's ledger, with C's sum line.** B is the option where a reader never has to infer anything: a line's place says what it changes, its box says
whether it counts, its sentence is the Effect's own, and each group shows its arithmetic. It keeps the card model's face, so "one card
everywhere" holds without a new face. From C it should take the named-term equation in place of its result box's first line (it reads faster),
and from A the "Add by hand" row's place when one target only, if the height bothers. C is the most coherent with the Effects tab, and I would
keep it as the direction for a later pass once B's data (points 1 to 5) exists: C needs the same data and more layout. A is the fallback if the
ledger's height is too much at the table: it fixes "+N off" and nothing else.

## Questions for Lucas (one decision each; the default is what the mockup draws)

1. **Which option?** Default: B.
2. **An Effect that doesn't apply: always drawn, with its reason?** Default: yes, in every option (A: a list under the strip; B and C: in its
   place, greyed). The other way: drawn only when its gate could be met this turn.
3. **The Effect's sentence: always on the dialog, or after a click?** Default: always in B and C, after "i" in A.
4. **Does "i" still open the Effect's sheet?** Default: no; the sentence block has an "Open the Effect" link.
5. **Several targets: each target's lines open from the start?** Default: yes (today they are folded).
6. **What changes the damage (Judged, Empowered, Find the Gap) is a line like the others?** Default: yes, and the Tier rows show the changed
   dice with a small tag ("d8s: Judged").
7. **A Save Action shows each target's Save before it rolls?** Default: yes. It needs point 5; without it the dialog keeps the caster's side only.
8. **Does the window a creature rolls its own Save or Check in (`checkwindow.mjs`) take the same design?** Default: yes, in the same version.
9. **The Defense group when nothing changes it (B):** a line "No Effect changes it", or no group? Default: the line.
10. **C drops the Flavor line.** Default (if C): dropped in the dialog only.
11. **C's width, 700 px.** Default (if C): 700; A and B stay 580.
12. **The switch (C): the word "On" / "Off" at the right.** The other way: B's tick box. Default: the word.
13. **`saveTranslation` against Chapter 1** (above): which is right? Default: the book; the code is fixed with this work.
14. **Strafe stood in for Quick Shots** in the two-target case: fine, or is another several-target Action wanted in the mockup?
**Answered by Lucas's notes of 2026-12-04:** 1 (D), 5 (no: folded, with every other group), 18's first half (all start folded; whether a fold
is remembered from one roll to the next is still open). Still open for D: 15, 16, 17, 19, and where the Target button sits (the mockup: the
bottom bar; the other way: in the result box, beside each target's name).

15. **(D) "Add by hand" under the group's heading**, the one place where nothing above it changes. The other way: at the group's foot (B's
    place), fixed in width only. Default: under the heading.
16. **(D) What is added by hand is counted on the button, not a line of the ledger** (it is named in the sum line). Default: yes.
17. **(D) The total is written once, in the sum line; the bottom bar no longer repeats it.** In Foundry the bar stays in view when the ledger
    scrolls, so the other way is to keep "2d12 + 4" there too. Default: once.
18. **(D) Every group folds, all start open.** Should a fold be remembered (for the user, from one roll to the next)? Default: yes, remembered
    for the user; the result box never folds.
19. **(D) The ladder and the "dice must show" line stay under the sum line.** The other way: C's table (Tier, total, on the dice, chance) in
    their place. Default: stay.
