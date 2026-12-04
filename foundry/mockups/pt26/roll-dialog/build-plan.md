# The roll dialog, option D: the build plan (2026-12-04)

Lucas (2026-12-04): "Review it on cloud and plan to put into Foundry, by checking the styles, past changes on the roll dialog, seeing where the
bugs were mainly." Nothing is built. The design is `index.html`, option D, with `notes.md` items 1 to 14: build to match it. The code was read
at v0.0.644; a line or a name given here is from that version: check it again before editing.

## 1. The target design (D, as decided)

- **The card** on top, the card model's face as today (`rolldlg.mjs cardHtml`), without its bottom rule; the Tier table keeps its closing line
  only when something of the card follows it.
- **Groups under it, each a heading that folds, all starting folded**: The roll, Each target (several targets), The damage, the target's
  Defense; a Save Action: Your side, Their Saves; no roll: The cost, What it gains. Folded, a group is one line with its sum.
- **A line a rule**: tick, what it adds ("▲1 Field"), the name, where it sits and how long it lasts, then the Effect's own sentence or
  "Doesn't apply: ...". Five states with the same words: On, Off, Your choice, Doesn't apply, Counted for less. A description is 2 lines at
  most; a longer one fades with "more" and opens on a click.
- **A fixed row of buttons under each heading** (Boon and Bane counted on the button with a "−", Favored, Doomed, +1, −1; Empowered under The
  damage). Nothing added by hand is a line, and no click moves a button.
- **The result box, never folded**: the sum on one row ("2d12 + 2 Signature + 3 Feint, Prone, Flanking − 1 Taunted = +4 vs 13 AD"), one a
  target, then the Tier bar with its ranges and chances. The total is written there only.
- **The bottom bar**: the roll mode, the Target button, "One roll against Orc Warrior", Roll.
- **Gone**: the "+N off" button and its drawer, the chip strip, the "Net +2" badge, the creature lines, every hover text of the dialog.

## 2. What exists and where it comes from

| Piece | Where | Note |
|---|---|---|
| The window | `rollwindow.mjs RollWindow` | ApplicationV2, 580 px wide, height "auto", resizable; redraws everything on each click and gives the focus and the scroll back |
| The model and the HTML | `rolldlg.mjs` (pure) | `tally`, `creatureCalc`, `bbState`, `oddsOf`, `ladder`, `chipMeta` (which chip is past its name's limit), `result()` (what the roll gets), `dialogHtml` |
| The input | `rollinput.mjs rollDialogInput` | builds `inp.chips` from `effects.mjs modifierList`, `actions.mjs` `extraMods` (cover, range, Flanking, Senses), `hooks.mjs` (Shifting Aim), `bonus.mjs bonusesNotNow`, Empowered, Nonlethal, Reload |
| The Boons' and Banes' limits | `calc.mjs bbCount` (2 a name), `bbResolve` (at most 4, Favored / Doomed) | used by the dialog and by the roll |
| The Defense | `defense.mjs computeDC` | returns `dc`, `defense`, and `note` (its parts as one string) |
| The roll itself | `actions.mjs useAction`: `resolveModifiers(actor, data.fx, ...)` | it counts the ids the dialog sends in `fx`, not what the dialog drew |
| A Save Action's Saves | `actions.mjs` (about line 1600), `inline.mjs saveExtraMods`, `checkwindow.mjs` | each target's Save is computed when it rolls |
| The styles | `styles/items-dialogs.css` (the sole owner; 167 `.rolldlg` selectors) | `system.css` still has one live rule that reaches it (`.rd-sub` in the dark theme, line 3983); `theme.css` has none |

## 3. The data layer

Everything below is pure and lives in `rolldlg.mjs` unless said otherwise, so the tests load it without Foundry.

**New fields on a chip** (`rollinput.mjs`; `modifierList` passes them, it has the rule and the Effect in hand):
- `text`: the rule's own sentence (`fxrules.mjs sentence(rule)`), or the fixed sentence a map source has today as its `tip`.
- `from`: "Effect on you, from your Feint", "Condition on Orc Warrior", "your Feature", "the map".
- `lasts`: `effects.mjs durationText` / `endsLine` ("EoT", "1 round").
- `group`: `"roll"`, `"damage"` or `"defense"`.
- `choice: true` for what the player may add at a price (Nonlethal, Reload shot, Steady Draw's dice): today `pinned` / `special`.
- `why` exists already (a trait that doesn't match, Flanking, no AP left): it becomes the "Doesn't apply: ..." text and stops being a hover.

**New pure functions:**
1. `ledger(inp, st)`: the groups in order, each `{ id, title, open, foldLine, addRow: [buttons with their counts], lines: [{ id, state, amount,
   name, from, lasts, text, why, less }], sum }`. One function decides a line's state, so the HTML never does.
2. `lessOf(chips, st)`: per source, what it was counted for (`chipMeta` says only "past the limit"; this says "1 of 2", "0: Favored and Doomed
   cancel", "ignored: Find the Gap"). Its sums must equal `bbCount`'s.
3. `sumTerms(inp, st, uuid)`: the result box's row: dice, Modifier and its name, by hand, one Boon term and one Bane term with their names,
   "4 count", the net, "vs 13 AD". Built from `creatureCalc`, so it can't disagree with `result()` or the chances.
4. `calc.mjs saveTurned(boons, banes, favored, doomed)`: what a Save Action's user gives each Save (see 7). `actions.mjs` and the dialog both
   read it.

**New data that needs more than the dialog** (each its own step below):
- The rules a gate drops, with the reason (the Effects' query layer: Lucas's approval first, see step 5).
- What changes the damage as lines: Judged's d8s live in the dice rule (`actions.mjs` `ruleCtx.profane`), Find the Gap is a notice.
- The Defense's parts: `computeDC` returns them as a string; it should also return them as a list.
- A Save Action's targets before they roll.

**Unchanged on purpose:** `result()`'s fields and `st` (the state: `toggled`, `manual`, `removed`, `rollMode`, `forceTier`), so `actions.mjs`,
a restart (Target, another weapon, placing an area, a Setup) and "Skip roll dialog" keep working with no change.

## 4. The steps

Each step is one Foundry version: the tests and the lint clean, the version bumped, the changelog, `to-test.md` (rebuilt with
`build-checklist.mjs`), the backlog ticked, and `node tools/gallery/shoot.mjs` (the "roll" face is the dialog's). The next free test is
**t418**. Every style goes in `items-dialogs.css` with `--ui-*` tokens only (t337): the mockup's fade uses `#000` in its mask; write it the
chat card's way (`currentColor`, as `.cc-fade`).

### Step 1 (v0.0.645): a Save Action's preview says what the book says
- `saveTranslation` reads `saveTurned`: only the Banes left give Boons, a Doomed roll makes the Saves Favored; Boons left and Favored give
  nothing (today it writes "Targets take N Banes" and "Targets are Doomed"). `actions.mjs` reads the same function.
- Tests: t418 (the four cases, and that the dialog's words match what `actions.mjs` puts in the Save's `cfg`).
- To test: `rd-save-preview` · Do: with **Kaela**, target a **Goblin Sneak**, open Blood Bloom, press Boon twice, then Favored. Expect: the
  bar says nothing about the targets. Press Bane three times: "Targets gain 1 Boon". Remove the Boons and press Doomed: "Targets are Favored".

### Step 2 (v0.0.646): the result box and the bottom bar
- The sum row and the Tier bar in a box under the roll panel (`sumTerms`); one a target with several. The bar loses its formula and the "Net"
  badge, gains the Target button. The chips stay as they are for this version.
- Tests: t419 (`sumTerms` against `creatureCalc`, `oddsOf` and `result()` for one target, three targets, Favored on one target only, 6 Banes,
  a typed DC, the player view); t214, t237, t297, t348 follow.
- To test: `rd-sum-row` · Do: with **Aveline**, Feint an **Orc Warrior**, knock it Prone, then open Smite on it. Expect: one row, "2d12 + 2
  Signature + ... = +N vs 13 AD", with the Tier bar under it; the bottom bar no longer repeats the total. Press Bane ten times: the row stays
  on one line and the window keeps its width.
- `rd-target-bar` · Do: with **Sylwen**, open Quick Shots on a **Goblin Sneak**, target an **Orc Warrior** on the map, press Target in the
  bottom bar. Expect: the dialog comes back on the Orc Warrior with what you had switched kept.

### Step 3 (v0.0.647): the ledger takes the chips' place
- The groups, the lines with their five states, the fixed button rows, the folds (all folded at first), the sentence under each name
  (`text`, `from`, `lasts`), "Doesn't apply: ..." in words from the reasons that exist today, "Counted for less" (`lessOf`). The damage group
  holds what is a chip today (Bonus Damage, Empowered, Nonlethal on a Save Action, Reload shot). The Defense group says "No Effect changes
  it".
- Removed: see 5.
- Tests: t420 (`ledger`: every state, a line never moves when switched, the button row's markup is the same after any click, the fold line's
  sum, `lessOf` equals `bbCount`); t421 (**what the ledger shows as On is exactly what `result().fx` sends, and an Off or "Doesn't apply"
  line is never sent**); t214, t217, t278, t282, t283, t305, t396, t417 follow; t264 loses the dialog's hover texts.
- To test: `rd-ledger` · Do: with **Sylwen**, open Quick Shots on a Prone **Orc Warrior** behind Medium cover. Expect: every group folded,
  each on one line with its sum. Open "The roll": Prone and cover as lines, the second Field Bane marked as counted for less. Untick Prone:
  the line stays in its place, struck through, and the sum row follows.
- `rd-add-row` · Do: with **Durgan**, open a Basic Attack on a **Grave Wisp** and press Boon, Bane, Favored, +1 several times. Expect: no
  button moves, the counts are on the buttons, "−" takes one away, the sum row names "by hand".
- `rd-fold-size` · Do: with **Aveline**, open Smite on an **Ogre Chieftain**, open every group, then fold them. Expect: the window grows
  and shrinks with its content, never wider than it was, the bottom bar always in view; when it is taller than the screen, the middle scrolls.
- `rd-multi` · Do: with **Kaela**, open an Action against a **Goblin Sneak** and an **Orc Warrior** (one of them Vulnerable 1). Expect: "Each
  target" has a block a creature with its own buttons; the result box has a row a creature.

### Step 4 (v0.0.648): what changes the damage, the Defense's parts, long descriptions
- Lines for what today sits in a dice rule or a notice (Judged's d8s, Find the Gap, "Low cover ignored"), each with a tag on the Tier it
  changes; `computeDC` returns its parts as a list and the Defense group draws them; a description past 2 lines fades with "more".
- This touches the card's Tier lines: the change goes into the dialog's face of the card model, then the gallery.
- Tests: t422 (a damage line is drawn only when the dice rule really changes; the tag sits on the Tiers that deal those dice; the parts add
  up to `dc`); the gallery's "roll" shots updated on purpose.
- To test: `rd-damage-lines` · Do: with **Aveline**, Judge an **Orc Warrior**, then open Smite on it. Expect: "The damage" folded reads "d8
  Smite dice (Judged)"; open, Judged is a fixed line and its text is cut at 2 lines with "more"; a click opens it, a click folds it.

### Step 5 (v0.0.649): why an Effect doesn't apply (needs Lucas's approval first)
- **This is the one part under CLAUDE.md's Effects gate.** No new rule kind, no new field on a rule, nothing in the editor: it is a reason
  for what the gate already decides. Proposed, the smallest form:
  - `fxrules.mjs gateWhyNot(rule, ctx)`: pure, beside `gateSummary`; the same tests as `ruleActive`, in the same order, returning the first
    one that fails as words ("your Escalation is 1 (it works at 2 or more)", "you don't see Ogre Chieftain now"). `ruleActive` becomes
    `!gateWhyNot(...)`, so the two can't drift.
  - `rulequery.mjs rulesOfKind(actor, kind, { withInactive: true })`: opt-in; the entries it drops today come back marked
    `{ inactive: true, why }`. Every other caller is untouched.
  - `effects.mjs modifierList(..., { withDropped: true })`: opt-in; what it skips today (a rule aimed at another creature, once a round and
    used, a Condition another rule ignores, a turn-move gate) comes back with `match: false` and `naWhy`. `rollinput.mjs` is the only
    caller that asks; `cardview.mjs`, `inline.mjs` and `resolveModifiers` keep today's list.
- Tests: t423 (`gateWhyNot` for each gate option, and `ruleActive` equal to it on every Effect of `tools/content.mjs`; the default calls
  return what they return today; a dropped rule is drawn and never sent in `fx`).
- To test: `rd-why-not` · Do: with **Aveline** Daunted of an **Ogre Chieftain** standing where she can't see it, open Smite on an **Orc
  Warrior**. Expect: under "The roll", a greyed line "Daunted" with "Doesn't apply: you don't see Ogre Chieftain now"; it can't be ticked.
  Move the Ogre Chieftain into sight and press Target: the line is on.

### Step 6 (v0.0.650): a Save Action shows each target's Save
- "Your side" (what step 1 computes) and "Their Saves": each target's Attribute, its own Conditions, Cover, Vulnerable, before it rolls; the
  Empowered target chosen in the dialog. The Save's own modifiers come from the function the Save card already uses, moved to where both read
  it (`inline.mjs saveExtraMods` and the target's `modifierList`), never a second copy. Ticks the backlog's "The Save Action's roll dialog is
  extremely bare".
- Tests: t424 (what the dialog shows for a target equals what its Save card starts with).
- To test: `rd-save-targets` · Do: with **Kaela**, Exhausted 1, open Blood Bloom on an **Orc Warrior** (Vulnerable 1) and a **Goblin Sneak**
  behind Low cover. Expect: "Their Saves" lists each with its Save, the Boon from Kaela's Bane, the orc's Vulnerable Bane and the goblin's
  cover Boon; press Use and roll each Save: its window starts with the same Boons and Banes.

### Step 7 (v0.0.651): the cleanup
- Dead functions, classes and CSS out (5); a fold remembered for the user if Lucas wants it (question 2); `STYLE-MAP.md` and
  `tooltips-inventory.md` updated; the one `system.css` rule for `.rd-sub` checked against the new markup.
- The window a creature rolls its own Save or Check in (`checkwindow.mjs`) takes the design here or in a pack of its own (question 1).

## 5. What is removed (step 3, the leftovers in step 7)

- `rolldlg.mjs`: `foldRow`, `rowsHtml`, `chipHtml`, the `ROWS` panel, `netBadgeHtml`, the "+N off" toggle and drawer (`rd-offtog`,
  `rd-offdrawer`), the chip strip (`rd-chipwrap`), the notices' chips (`rd-note`), the "Situational ×2" manual chips (the count is on the
  button; `manualChips` stays as data for `tally`), `creaturesHtml`'s lines and "Add here:".
- `rollwindow.mjs`: the right-click paths for a manual chip and a creature line, the `fold` action's old keys, `rule` (the "i" that opens the
  Effect's sheet).
- `items-dialogs.css`: the chips', the rows', the drawer's and the creature boxes' rules.
- Hover texts: a chip's reason and a notice's (two of the three the dialog has in t264). The third, a Version the creature can't pay, is a
  "reason a button is off" and stays.

## 6. Where the bugs were, and how each step guards against it

| Area | What happened (version) | The guard |
|---|---|---|
| **Shown, not rolled** | Shifting Aim's and Blade and Bow's Boons shown and never rolled (v0.0.426); a Feature's Boons listed and not counted (v0.0.320); Reload shot counted as Empowered too (v0.0.588) | t421: the ledger's On lines are `result().fx`; inactive lines never get an id that `resolveModifiers` reads |
| **The preview against the roll** | The preview's dice didn't follow the chips (v0.0.194, v0.0.440, v0.0.588); the sum looked wrong (v0.0.326); `saveTranslation` today | `sumTerms` and `saveTurned` are read by both sides; t418, t419 |
| **Targets** | Removing one did nothing, twice (v0.0.216, v0.0.217); the last one couldn't go (v0.0.399); Target's handler sat in the wrong listener (v0.0.400); the card named the first target after a change on the map (v0.0.532) | Removing a target and Target keep today's code paths (`_untarget`, a restart); the mockup has no remove control yet: question 4; `rd-target-bar` |
| **Several targets** | One of two targets shown (v0.0.343); per-creature Favored and "first 2 d12" (v0.0.301, v0.0.606) | a row and a block a creature from `liveCreatures`; t419's three-target case |
| **Save Actions** | Only Empowered at first (v0.0.537); Empowered by hand not passed on (v0.0.468); Nonlethal drawn as a help (v0.0.465); "extremely bare" (open) | steps 1 and 6, t424 |
| **Versions, two weapons, two Attributes** | A crash reading the Version before the dialog chose it (v0.0.514); the wrong weapon's Banes (v0.0.426); a hand's Bane as a button (v0.0.448, v0.0.449) | the Version tabs, the weapon columns and the Roll buttons are not touched by D; `st` keeps its shape so a restart keeps the choices; t282, t396 must pass unchanged in step 2 |
| **A click that moves things** | Empowered's line slid the dialog (v0.0.559); a toggle cut on a narrow window (v0.0.597); the quick buttons' widths (v0.0.349, v0.0.558) | the fixed row; t420 checks its markup after every click; `rd-add-row` |
| **Rules and space in the CSS** | The rule under the card clipped what follows (v0.0.644); a doubled box (v0.0.557); Foundry's button height made a 32 px box (v0.0.597); `display` beat `hidden` (v0.0.216); undefined tokens (v0.0.549); legacy rules in `theme.css` and `system.css` winning (v0.0.548, v0.0.558) | every new control is a `button`: set its height and line-height against Foundry's own; no `hidden` attribute, the HTML leaves the element out; t337 (no hex, tokens defined); t417 rewritten for the card with no rule; the gallery in both themes |
| **Colors by theme** | Dark blue on dark (v0.0.452); the window bar light on dark (v0.0.370); damage types gold (v0.0.588) | tokens only; the gallery, dark and light |
| **Hover texts** | The tooltip review (v0.0.420) | t264's list gets shorter, never longer |

## 7. The known bug, confirmed

`rolldlg.mjs saveTranslation` (line 575) writes "→ Targets are Doomed" for a Favored user and "→ Targets take N Banes" for Boons left. Chapter
1, Save Actions: "Your own Boons don't apply to it, but your own Banes do, turned around [...] each Bane you have left gives every target 1
Boon on its Save [...] if your roll would be Doomed, their Saves are Favored." **Only the preview is wrong.** The roll path (`actions.mjs`,
about line 1610) takes the Banes left only (`Math.max(0, -own.add)`, at most 4) and Favored Saves only from Doomed; a Favored user or Boons
left change nothing. Step 1 fixes the preview and makes both read one function.

## 8. What can't be checked without Foundry

- The window's height when a group opens or folds (`height: "auto"` after a redraw, a window Lucas resized by hand, a dialog taller than the
  screen): `rd-fold-size`.
- The focus and the scroll after a redraw in the real window (the mockup redraws the same way; `_replaceHTML` exists).
- Foundry's own button and input styles against the new controls, in both themes.
- Target, placing an area, a Setup's restart, another weapon's Roll: the state kept across each.
- The real texts of every Effect in the ledger (the tests cover the compendium's; a world's own Effects only in play).

## 9. What the mockup doesn't draw (kept as today unless Lucas says otherwise)

The player view with the Defenses hidden (the sum row ends on "vs ?" and has no Tier bar), "No target" with its typed DC (the DC field sits
in the result box), an area not placed yet (the Place button where the result box is), the GM's click on a Tier to force it and the
Designer's line, the warnings above the bar, the "Setup movement runs after Roll" note, Smite's and Steady Draw's spend buttons in the bar.

## 10. Open questions for Lucas

1. **The window a creature rolls its own Save or Check in** (`checkwindow.mjs`): the same design, in this pack (step 7) or later? Default:
   later, its own pack.
2. **A fold remembered** for the user from one roll to the next? Default: yes (notes.md, question 18's second half).
3. **Step 5's form** (above): `gateWhyNot` and the two opt-in options. Approve, or another shape?
4. **Removing one target of several**: today a right-click on its line or an "x". D has no creature line. Default: a small "x" beside the
   creature's name in the result box (a button, with an `aria-label`).
5. **Two held weapons** (the card's weapon columns, a Roll button each): one sum row a weapon, or one row for the weapon in hand that
   changes when the other Roll is hovered? Default: one row, the main hand's, and each Roll button keeps its weapon's name.
6. **The Target button's place**: the bottom bar (the mockup). The other way: beside each target's name in the result box. Default: the bar.
7. **"Add by hand" under the heading, counted on the button, the total written once** (notes.md, questions 15 to 17): the mockup's defaults
   were not answered one by one. "This is the way" is read as yes to the three.
8. **The ladder under the sum row** (notes.md, question 19): kept as the mockup draws it. Read as yes.
