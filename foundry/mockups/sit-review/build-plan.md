# The Situational tab: the build plan (2026-12-01)

Lucas, on the second-round mockup (`final.html`, the artifact "Situational Tab Review", round 2): "All works. Now organize it so we can apply
it." This is that organization: every decision of `decisions.md` (and Lucas's batch 3 in `README.md`) mapped to the code it changes, in
steps, each a Foundry version with its tests and its checklist entries. The design is `final.html` + `final.css`: build to match it.
Where it says a line number, it is from `inventory.md` (the code as of v0.0.590): check it again before editing.

**The question before step 6 is answered** (the end of this file): "You too" only on an Emanation around a creature.

## The rules every step keeps

- CLAUDE.md, "Modular Direction 3 UI Architecture": the tab's rules go in `styles/hud.css` (its owner) and `styles/overlays.css` (the bars'
  frame), **only `--ui-*` tokens, no hex** (t337), nothing new in `system.css` or `build-theme.mjs`, no `!important` in `actor-sheets.css`.
- No hover texts but the allowed ones (t264): the pictures' names on hover stay; nothing new.
- A chat line uses `sysLine` / `sysCard`; a choice is a pick window or the bottom bar (`pickbar.mjs`).
- Each step ends with: the tests (339 today) and lint clean, the version bumped, the changelog, `foundry/to-test.md` (each Do names its PC or
  NPC), the backlog ticked, the gallery run (`node tools/gallery/shoot.mjs`) where a card face changed (not expected here).

## Step 1 (v0.0.591): the frame of every question

What every entry shares. CSS first, then the frame's markup.

| Decision | Change | Where |
|---|---|---|
| R1 / P2 A: the title line back | Stop hiding `.lb-head` (keep `.lb-ic` and `.lb-keys` hidden: P21 B): one line, 12 px bold, ellipsis | `hud.css` 866-868 |
| R2 / P3 B: sizes | 12 px for the title, the main sentence and the buttons; 10.5 px for second lines (`.lb-sub`, notes, counts) | `hud.css` 840-917, `overlays.css` 380-449 |
| R3 / P13 A: one button | Every button in the tab 22 px tall, 12 px semibold, 7 px side padding (questions, list entries, the Prone row, Granted, Unloaded) | `hud.css`, `primitives.css` (the button primitive) |
| P14 A: hit areas | At least 22 x 22 px (the list's remove mark, the "0 AP" stamp) | `hud.css` 919-1101 |
| R4 / P4 A: off buttons | Outline, faint ink, no fill; the button keeps its place (`disabled`, never hidden) | `hud.css`; the callers that hide a button instead (Undo, Back a step, the Charge, the swap) |
| R5 / P8 A: buttons that don't move | Reserved lines: the text box and the status line keep their height while empty; the button row is the last row | `sitframe.mjs askHtml` 22-33, `hud.css` (rule A of v0.0.529, lost in the cleanup) |
| R9 / P30 C, P26 A | Tags at the right in normal case; every color from a token (the Forced Movement's `#f3d39c`, the green "You", the dark badge) | `hud.css`, `move.mjs forcedBar`, `pickbar.mjs`, `hudview.mjs` |
| R12 / P19 A | The tab's word in Source Serif 4 (small caps kept) | `hud.css` 749-806 |
| G8 / P18 C, G11 / P17 B | The bronze pulse back on the Charge's Basic Attack (with the urgent colors) and on Granted's use (its gold bar kept); stopped under `prefers-reduced-motion` | `hud.css` (`.pulse`), `hudview.mjs` 201-208, `hud.mjs` 320-324 |

Tests: a pure test of `askHtml`'s fixed bands (the title, the reserved lines, the button row last); t337 (no hex). Checklist: one entry per
look (a question with its title, an off button, the pulse) with the PC or NPC named.

## Step 2 (v0.0.591, the same version): the words

| Decision | Change | Where |
|---|---|---|
| R6: the trims | Every how-to sentence goes (the list in `decisions.md` rule 6 and `README.md` batch 2) | `move.mjs freeMoveBar` 744-800, `moveBanner` 837-888, `forcedBar` 1030-1060, `openChargePicker` 2536-2720, `pushPicker` 1574-1606; `setup.mjs setupBar` 45-79; `template.mjs showBar` 240; the pick-bar callers (`inventory.md` 2.4) |
| R6: a capital first letter | Every sentence of the tab (P7: "Which ally perceives...") | the same callers |
| R1 / P29 A: the Action's name as the title | A free movement's and a Setup's title is the Action's name ("Circling Shot", "Ricochet", "Evade"), not the creature's | `freeMoveBar`, `setupBar` (the Action's name reaches them through `fAct` / the Setup's item) |
| G1 (batch 3) | The Evade: "Evade up to N squares." (no rule clause); swapped: "Advance up to N squares." (no "triggers reactions"); a card's Evade: "Evade up to 1 square, ending no farther from X (3 sq.)."; Crawl: "Crawl 1 square." (not an Advance) | `freeMoveBar`, `moveBanner` |
| G1 / P24 B | Crawl, Tumble, Sneak: a muted second line from the card's Special, cut at two lines | `freeMoveBar` (the item's Special, `basic-data.mjs`) |
| G3 / P10 A + batch 3 | No small print; the status line "Push 3 squares", "Pull 2 squares", "Slide 1 square", "Reposition 5 squares" (never the Collision's damage); the direction ("Away from X", "Toward X", "Within the area", "In any direction") on the same line when both fit one line, else on the text line | `forcedBar` |
| G5 / P2 | Judge's "Later" becomes "Cancel" | `actions.mjs` 1646 (the Judge pick) |
| P7 C | The way out is never an empty button: `cancel: ""` means none; a caller names it only where leaving is a real choice | `pickbar.mjs pickBarHtml` 10-29; callers: `move.mjs` 636 (the stow), `actions.mjs` 1758 (Point Out), `bounce.mjs` 29, `ccdamage.mjs` 160, `critical.mjs` 81 |
| G5, Move back (batch 3) | Its options as a 2 x 2 grid of equal buttons, labels left ("Rebuke · 3 sq.", "Snap Shot · 1 sq.", "Where it started"), Cancel the fourth cell; the title is the creature, "Move back" its tag; the sentence "Back to where a Reaction could come:" | `moment.mjs moveBack` 826-882, `pickbar.mjs` (a grid option layout) |

Tests: pure tests of the sentences (`freeMoveBar`'s, `forcedBar`'s status line, the one-line rule) where the functions are pure; a check that
no caller passes `cancel: ""` any more. Checklist: Kaela's Evade (before and after a move), Durgan's Crawl, a Shove's Push, Move back.

## Step 3 (v0.0.592): creatures as pictures

| Decision | Change | Where |
|---|---|---|
| R7 / P1 C, P22 | A pick of creatures is a two-column list: picture 20 px, number, and the name **only if this user may see that token's name** (Foundry's token name display: the GM always; a player when the token shows its name to them); the row is the button | `pickbar.mjs` (a picture-list layout), `hud.css` |
| R7: the callers | Judge, Seek, Point Out, Tend's Rally, the Push of several, Empowered's creature: options with the token's picture instead of words | `actions.mjs` 1646 (Judge), `hide.mjs` (Seek, Point Out), `actions.mjs` (Tend, Empowered), `move.mjs pushPicker` |
| P6 A | The token under the mouse on the map outlines its row (a `hoverToken` hook while a pick is up) | `pickbar.mjs` |
| P5 A | The chosen one in a gold frame | `pickbar.mjs`, `move.mjs openChargePicker` |
| R8 (P9, P13 notes) | A creature's name in a title, a sentence or a Reaction pings its token on the map; an Action's name opens its card; both text with a faint dashed underline (never in a pick row: the row is the button) | a small helper (`sitnames.mjs`, new) used by `askHtml`, `hudview.mjs sitItemHtml`; `canvas.ping` |

## Step 4 (v0.0.592): the squad in the middle panel (G6 / P16 A)

The squad's "Which one goes now?" always opens in the HUD's middle panel (`.hud-ask`, 280 px), whatever creature is selected; its buttons on
the panel's bottom edge; nine Minions or more scroll inside it. Where: `combat.mjs _squadPick` 277-297 (asks `hudAskSlot` today: give it the
middle slot), `hud.mjs hudAskSlot` 856. (Its selection fix of v0.0.588, `hold: false`, stays.)

## Step 5 (v0.0.592): the Charge (G7)

| Decision | Change | Where |
|---|---|---|
| P11 B | Every enemy a picture (rule 7), the reason under each one that can't be charged ("Too close", "Too far", "No straight line") | `openChargePicker` |
| P5 A | The chosen enemy in a gold frame | the same |
| P12 C | The Ties as one button that flips; its word names the side ("Tie: Left") | the same; the Line's Ties (step 6) share it |
| Wording | The title "Charge" with the range as its tag ("3 to 7 sq., then 1A"); before a target "Which enemy?"; picked: the card's sentence; blocked: "Charge" (not "Charge anyway") | the same |
| L2 B | Where it ends: the end squares are clicked on the map, no note in the tab | `openChargePicker` (a click on a square of the line ends it there); the backlog's "the Charge needs a better selector" item (PLAYTEST 13) closes with it |

## Step 6 (v0.0.593): areas without the apply window (G4 / P20, P12 C)

- The placement bar: the title (the Action, "Line 3", "3 Burst within 15 sq."), the count or "Too far", the Ties as one flipping button (a
  Line), a **"You too" toggle on an Emanation around a creature only** (Lucas: a Burst keeps the book's rule; off by default; **Tab** turns it on while placing), the main button (Place; Apply for an Emanation) and Cancel.
- **The area-apply window goes** (`template.mjs` 393-399, "Apply, not X / Apply, X too"): the toggle decides it while placing.
- **An Emanation around its user** (War Howl, Word of Radiance, Consecrated Ground, Reckoning, Dying Flare), which isn't placed today, gets
  the same bar to confirm it: Apply, "You too", Cancel.
- Tab: flips the Ties on a Line, toggles "You too" on an Emanation (a Line never covers its user, so the key has one job each time).
- Where: `template.mjs place` 207-310, `showBar` 240, 393-399; `actions.mjs` 709-725.

## Step 7 (v0.0.593): the Evade's swap (G1 / P25)

End move filled, the swap and Undo outlined. The swap goes both ways (Evade → Advance → Evade); **off once the creature has moved, on again
after an Undo brings it back to where it started.** Where: `freeMoveBar` (the swap button), `move.mjs` undo (`undoLastMove`) and the movement
flags (`evadeMove`, `freeMove`).

## Step 8 (v0.0.593): the Push's path (G3 / L3 B)

A Push or a Pull has one button that flips its path (straight / diagonal), Tab doing the same. It closes the backlog's "Push: Tab to change
the path" (PLAYTEST 12). Where: `forcedBar`, `move.mjs` push paths (`pathTo`, `sideShifts`: the tie side).

## Step 9 (v0.0.593): the urgent list (G9, G10 / P9 A, P23 A, P27 B)

- **Reactions fixed at the pane's top**, above the question (the order in `hudview.mjs` 226 becomes urgent, then the question, then the rest;
  the urgent band doesn't scroll).
- **One sentence for the moment, a line per Reaction under it** (two Reactions on one moment no longer repeat the sentence).
- **One question at a time:** a second waiting question shows as one line "Next: ..." under the first (`hud.mjs drawHud` 581-590 carries them).
- Rule 8 on the names (step 3's helper).

## Step 10 (v0.0.593): the rest (G11 to G14)

- Granted: the use's stamp 22 px, reading **"Use"**, with step 1's pulse.
- Prone / Grabbed: **Stand and Break Free filled**, the Crawls outlined (P15 A + note).
- Marks: the condition's word as plain text, not a button-looking label (P15 A).
- Hiding: 22 px targets; **Unsensed and Hidden the same width** (P14 A + note).
- Where: `hudview.mjs` 151-214, `hud.mjs` 280-299, `marks.mjs placedHtml` 34-42, `hide.mjs hidingModel` 186.

## After the build

The mockup's `final.html` stays as the reference; the backlog's "The Situational tab, one mockup pass" item is ticked with each version; the
"X Turn" tracker's mockup pass comes next (PLAYTEST 19).

## Answered (Lucas, 2026-12-01: "Correct, start."): the toggle only on an Emanation around a creature; a Burst keeps the book's rule

(The question as it was asked:)

**"You too" on a Burst.** The book (Chapter 3, Areas) already lets the origin decide for an **Emanation around a creature** ("If its target is
a creature, the origin decides whether that creature is affected too"), so the toggle, off by default, is the rule there. **A Burst** "affects
every creature in its area unless the Action says otherwise": a creature that places a Burst on itself is in it. The mockup gave a Burst the
toggle too. **Claude's reading:** the toggle only on an Emanation around a creature (the user); a Burst keeps the book's rule (everyone in it).
If Lucas wants it on a Burst too, the rule goes into Chapter 3 first.
