# The Situational tab: Lucas's decisions, consolidated (2026-11-30)

Every answer of the two batches in `README.md` ("Lucas's answers"), read together. Where a later answer changes an earlier one, the later one wins
and the overlap is named. This is the spec of the second mockup round ("the chosen design, all together"); nothing is built in the system yet.

## The rules that apply to every entry

1. **The title line is back (P2 A),** one line, 12 px bold, cut with an ellipsis. **A movement's or a Setup's title is the Action's name (P29 A)**
   ("Circling Shot", "Ricochet", "Judge"), not the creature's.
2. **Sizes (P3 B):** 12 px for what is read first (the title, the main sentence, the buttons), 10.5 px for second lines.
3. **One button (P13 A):** 22 px tall, 12 px semibold, everywhere in the tab. **Hit areas at least 22 x 22 px (P14 A).**
4. **An off button (P4 A):** outline, faint ink, no fill. **It keeps its place** (rule A of v0.0.529).
5. **Buttons that don't move (P8 A):** reserved lines inside each question (the text box and the status line keep their height while empty),
   so no button moves when a sentence or a status changes.
6. **The trims:** the tab says what is happening and its values, never how to use the mouse. Gone everywhere: "Drag your token.", "Move your
   token, then Continue.", "Click its token.", "click a creature (here or its token) to move it.", "Click the last square again, or press Enter,
   to move...", "click the squares of the path one by one", "(on the map, or pick it here)", "Another enemy: click it.", ": click the square
   where it ends.", "Within the area: click its new square.", "(click here or the token)", "In any direction: click the squares of its path
   one by one, then the last one again (Enter).", "An ally's space is Difficult Terrain." (P4, P8, P10, P12, P26, P7 and the trims rule).
   A sentence always starts with a capital letter (P7).
7. **Creatures are shown as their token's picture (P2's note, P22, P1 C, P6 A):** every pick of a creature is a picture, never a word button.
   **The layout is P1 C:** a two-column list, each row the picture (20 px), its number, and the name **only where this user may see that
   token's name** (Foundry's token name display); otherwise the picture and number alone (P22: a GM who hides NPC names). The row is the
   button. **The hovered token on the map outlines its row (P6 A).** **The chosen one has a gold frame (P5 A).**
   *Overlap resolved:* P1 C (a list with names) and P22 (token images, because of hidden names) are the same list; the name follows the
   token's own visibility. Lucas's P6 "we might change to just pictures" is this.
8. **A creature's name, and an Action's name, can be clicked (P9's and P13's note):** a creature's name pings its token on the map, an Action's
   name opens its card. Both are drawn as text with a faint dashed underline, never as buttons.
9. **Colors only from tokens (P26 A).** Tags at the right, in normal case (P30 C). Boxes as today (P28: keep today's).
10. **One question at a time (P27 B):** a second one waits as one line "Next: ...". **Reactions are fixed at the pane's top (P9 A)**, above the
    question. **The keys line stays hidden (P21 B).**
11. **The way out** is never an empty button and is named only where leaving is a real choice (P7 C). **Judge's "Later" becomes "Cancel"** (P2).
12. **The tab's word in Source Serif 4 (P19 A).**

## Each group, as decided

- **G1 Free movement (Advance, Evade, Crawl, Tumble, Sneak; card movements).** Title: the Action's name. The sentence without "Drag your
  token". **Crawl, Tumble, Sneak: their rule as a muted second line from the card's Special (P24 B).** **The Evade's swap is a two-way control
  Evade / Advance (P25 A as answered: "End move" filled, the others outlined, and:)** the swap goes both ways (Evade → Advance → Evade);
  **it is off once the creature has moved, and on again after an Undo** brings it back to where it started.
  *Overlap:* the README's P25 A was "End move filled, the others outlined"; Lucas's notes about reverting and locking are added to it. The
  two-way control of P25 C is not drawn.
- **G2 A Setup's movement.** Title: the Action's name (P29 A). The card's Setup sentence without "Move your token, then Continue".
- **G3 Forced Movement (P10 A).** No small print of the rule. Kept: the direction ("Away from Ogre Chieftain", "Toward ...") and "Within the
  area" for a Reposition. The status line is the count only: **"Push 3 squares"**, "Pull 2 squares", "Slide 1 square", "Reposition 5
  squares", never the Collision's damage (the map shows it). **The Push's path choice (L3 B) is one button that flips** (straight back /
  diagonal).
  *Overlap:* P2 said "Reposition: remove the 'within the area'"; P10 (later) keeps "within the area". **P10 wins:** "Within the area" stays,
  only its how-to clause ("click its new square") goes.
- **G4 Area placement (P20, P12 C).** **No area-apply window any more (P20):** every area Action asks once, while its area is placed: the
  placement bar has the title (the Action, "Line 3", "3 Burst within 15 sq."), the count or "Too far", **the Ties as one button that flips
  (P12 C)**, **a "You too" toggle (off by default: the area doesn't affect its user; Tab turns it on while placing)**, the main button and
  Cancel. *Claude's reading, to confirm on the mockup:* an Emanation around the user (War Howl, Word of Radiance, Consecrated Ground,
  Reckoning, Dying Flare) has no placement today, so it gets the same bar to confirm it (Apply, the "You too" toggle, Cancel), in place of the
  window with "Apply, not X / Apply, X too".
- **G5 Word picks.** Creatures become pictures (rule 7): Judge, Seek, Point Out, Tend, the Push of several, Empowered. What stays words: the
  Charge's weapon, Drawing Light's "Slide instead?", Darting Blade's stow, Shake Off, Move back, Ricochet's bounce, a Critical row's choice,
  the damage-card choices. Judge: **Cancel**. Every sentence with a capital first letter (P7).
- **G6 Picture picks: the squad.** **The squad's question moves to the HUD's middle panel (P16 A)** (it isn't about the selected creature),
  as the P1 C list (rule 7). The Push of several: the same list, **Done: the rest stay** at the left, a moved creature shown off.
- **G7 The Charge (P11 B, L2 B, P5 A).** Every enemy a picture (rule 7), **the reason under the ones that can't be charged** ("Too close",
  "Too far", "No straight line"); the chosen one in a gold frame (P5 A); the chosen tie side filled. **Where it ends: the end squares are
  clicked on the map, with no note in the tab (L2 B).**
- **G8 The Charge's Basic Attack (P18 C):** the bronze pulse back **and** the urgent colors; the pulse stops under reduced motion.
- **G9 A Reaction waiting (P23 A, P9 A).** One sentence for the moment, a line per Reaction under it. Fixed at the pane's top. The creature's
  name pings it, the Action's name opens its card (rule 8).
- **G10 Another creature's Reaction.** As today, with rule 8 on the names.
- **G11 Granted (P17 B + Lucas's note).** The stamp 22 px reading **"Use"**, and **the same glow as P18** (a granted use is used at once).
- **G12 Prone / Grabbed / Immobilized / Unloaded (P15 A + note).** Stand **and Break Free** filled, the rest outlined.
- **G13 Hiding (P14 A + note).** 22 px hit areas; **Unsensed and Hidden the same width.**
- **G14 Marks (P15 A).** The condition's word as plain text, not a button-looking label.

## Questions left (Claude will ask if the mockup doesn't settle them)

- G4: the "You too" toggle on an Emanation around the user that isn't placed today (Claude's reading above).
- G1: after an Undo, the swap comes back only if the creature is back where it started (Claude's reading of "allow clicking again if the
  movement has been Undone").
