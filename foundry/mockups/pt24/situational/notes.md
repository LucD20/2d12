# Playtest 24, the Situational tab: I3 (Lingering) and I5 (Judge)

Mockup: `index.html` (one file, dark / light switch, Google Fonts). Nothing is built. Every pane is the HUD's right pane at its real size
(hud.css: 298 x 172 px, 132 px under the tab words); the heights are measured on the page. Built on `sit-review/decisions.md` (the question's
frame, one 22 px button, creatures as pictures, the "Next:" line, the Marks entry); the tab is not redesigned.

## I3. Lingering's "Add another Lingering"

What it is today: the pick bar of `statuspal.mjs` (the GM clicks Lingering in the status palette on a creature that has one), hosted in the tab.
Its buttons are "Add another Lingering" and one "End Lingering [V] 1d6 Fi (Bo/In)" a Lingering, each on its own line. The creature's Lingering
entry (hud.mjs, v0.0.597: the notation and Shake Off) sits under it and writes the same Lingerings again.

| | One Lingering | Two |
|---|---|---|
| Today | 189 px | 215 px |
| A. One line a Lingering | 145 px | 171 px |
| B. One row of buttons | 138 px | 138 px |
| C. In the Lingering entry | 74 px | 100 px |

- **A. One line a Lingering.** In the question: each Lingering in the book's notation with a short "End" at its right; "Add another" and Cancel on
  the last row. No sentence (the title and the creature's name as its tag say it).
- **B. One row of buttons.** The Lingerings as the sentence; one row: Add, "End 1d6 Fi", "End 2 Ps", Cancel (with one: "End it"). The full name
  stays in each button's aria-label. A third Lingering wraps the row.
- **C. No question (recommended).** The Lingering entry lists each Lingering on its line; the GM gets a ✕ on each (aria-label "End Lingering
  ...") and "Add" beside Shake Off; a player sees neither. The palette's click on Lingering, when the creature has one, only adds another.

**Recommendation: C.** The height comes less from the long buttons than from writing the Lingerings twice (the question, then the entry). C is
the only option that fits the pane with two Lingerings. If the question must stay (C adds controls to an existing entry and changes the
palette's click), **B**.

## I5. Judge at the start of an encounter

Today: a chat card ("choose a creature to Judge. Target it and use Judge:", a button, 0 AP); nothing in the tab.

- **A. The question (recommended).** The tab's own Judge pick (decisions.md G5): the title "Judge" (opens the card), the tag "Start of the
  encounter · 0 AP", "Which creature?", the two-column list of pictures, **Skip** at the right. An enemy that can't be Judged is off with its
  reason ("Too far"), as the Charge's list. One click places the mark. Behind another question it waits as "Next: Judge, which creature?".
  Placed: the Marks entry the tab already has ("Ogre Chieftain, Judged"); skipped: nothing. 145 px with five enemies: four fit the pane, from the
  fifth it scrolls to reach Skip (as today's Judge pick).
- **B. One line with Use.** The Granted look: "Judge, 0 AP, Use, Skip" (48 px); Use opens A's pick. Two clicks.
- **C. The pictures alone.** One line of numbered pictures and Skip (72 px); the sentence's line names the picture under the mouse and the reason
  of one that can't be Judged. One click; same-looking tokens differ only by number until hovered.

**Recommendation: A.** It is the pick Lucas already approved, one click, and it leaves no new kind of line behind. C if five or more enemies
at the start is common enough for the scroll to matter.

## Questions for Lucas

1. **I3:** may the palette's click on Lingering only add (ending moves to the ✕ in the tab's entry), as C needs?
2. **I3, C:** the ✕ and Add for the GM only? (A player ends a Lingering with Shake Off.)
3. **I5, a rule:** until when is "the start of an encounter"? The card says only "at the start of an encounter". The mockup assumes the
   question stays until answered or skipped; it needs an end (the first turn's start? the Paladin's first turn's start?), and the book should say it.
4. **I5:** does Skip only close the question (Judge then costs 1 AP on a turn), with no way to bring the 0 AP use back?
5. **I5:** the chat card: gone once the tab asks, or kept as a one-line record ("Durgan Judged Ogre Chieftain")?
6. **I5:** Judge's other reminder (the Judged creature goes Down: Judge another, 0R) is the same chat card today. The same treatment, as a
   Reaction at the pane's top (Use · 0R / Pass, then this pick)? Not drawn.
7. **I5, A:** enemies out of 10 sq. or not seen: listed off with the reason (drawn), or left out of the list?

## Not checked

Drawn by hand from hud.css's values, not with the system's own stylesheet or in Foundry. The chat card is an approximate drawing. Font Awesome is
not loaded (the Marks icon is a small drawing).
