# Smaller Initiative windows: three mockups

**Lucas:** "Mockup in opus 5.6 (high) a few different initiative windows. The current one is useful but too big, and for new players might be confusing", with a hover that shows the creature on the map, and a "build squad" made by clicking creatures on the map.

**Design A was built in v0.1.12** ("Build A short list"), with the picks I1 to I8. The source here read the system's modules as they were in v0.1.11, so `index.html`, `build.mjs` and `shoot.mjs` no longer run: open `standalone.html`.

The data, the map and the dice are made up. `compare.png` shows today's window beside the three.

## How to open

- `standalone.html` opens with a double-click: one file, no server. The buttons on top pick the window, the creatures (5, 14, 22), who is looking, the look and the theme. Squads and settings stay when you change the window.
- From source: `node -e "import('./serve.mjs').then(m => console.log(m.serve().base))"`, then `<base>/index.html`.
- `node build.mjs` rebuilds the file, `node check.mjs` drives it with a mouse and keyboard, `node shoot.mjs` takes the pictures in `shots/` and prints the sizes.

## The three designs

| Window | 5 creatures | 14 creatures | 22 creatures |
|---|---|---|---|
| Today | 980 × 615 | 980 × 1261 | 980 × 1593 |
| A. Short list | 400 × 392 | 400 × 590 | 400 × 755 |
| B. Portraits | 800 × 315 | 800 × 315 | 800 × 401 |
| C. Guided | 350 × 361 | 350 × 379 | 350 × 361 |

Whole windows in px, nothing opened, on a screen tall enough for all of it. On a shorter screen each one scrolls inside, and Roll stays in view.

- **A. Short list.** A 32 px row per creature or squad, showing only what is unusual about it. A click opens its settings under the row. Cost: with settings open and 14 creatures it scrolls on a 768 px screen.
- **B. Portraits.** Two groups of portraits, one settings strip that never moves. Cost: names show only on a hover, it covers the top middle of the map, and at 1366 × 768 with 22 creatures it hides some tokens.
- **C. Guided.** Four questions, each answered already; open one to change it. Cost: one more click to reach a creature's settings, and a creature with nothing special isn't on show until question 4 is open.

**The pick is A.** Every creature has a visible row to hover, which is what the map highlight needs, and it reads the same with 5 or 22. Its first sentence says what Roll will do, taken from C.

## The same in all three

- **Hover:** the creature's token gets a ring, a glow and its name, and the rest of the map dims. A squad lights both, joined by a line, marked 1st and 2nd. A creature off the screen or under the window gets an arrow at the edge; a click on its row moves the map to it. Hovering a token marks its row. Keyboard focus does the same.
- **Numbers:** creatures of the same name carry the same number in the window and on the token.
- **Build Squad:** the window gives way to a bar at the bottom. Click the 1st, click the 2nd, go on with the next squad, then Done. A click on a member takes it out. Undo goes back one step; Escape or Cancel puts everything back.
- **Who can join:** Heroes and creatures that rolled or go last are dimmed, and a click on one says why. A non-Minion or a third member (Shift and click) gives a warning and is allowed.
- **Players:** their character, the Check in plain words, a big Roll, the party's status. The creatures in sight are folded. A hidden creature isn't there; a hidden name reads "Creature".

## Where each control went

| Today | A | B | C |
|---|---|---|---|
| Check for everyone | top line | strip, Everyone | question 2 |
| GM rolls all | Heroes' header | strip, Everyone | question 2 |
| Auto-Squad, Ungroup All | Enemies' header | strip, Everyone | question 3 |
| Group Selected, drag to a squad | Build Squad | Build Squad | Build Squad |
| A creature's Check, Favored, Doomed, Boons, Banes | its settings | strip, on a portrait's click | question 4 |
| GM, player or Wait; Goes Last; side; Reroll | its settings | strip | question 4 |
| Add, take out, Ungroup one squad | its settings | strip | questions 3 and 4 |
| The order inside a squad (asked on the squad's turn) | Swap | Swap | Swap |
| Stacks of identical creatures | "Change: This one / All 6" | same | same |
| Effect notes (Exhausted 1: −1) | on the row | under the portrait, full text on a hover | question 4 |
| Players' status | on the row | hover | the sentence over Roll |
| Folding a side | header | gone | question 1 lists the sides |
| Ties, Roll N, Cancel | foot | foot | foot |

## Decisions for Lucas

- **I1. Which window?** A (pick), B, C, or C for a GM's first fights with a switch to A.
- **I2. How strong is the highlight?** A: ring, name and a dimmed map (pick; a dimmed map finds a small token fastest). B: ring and name only.
- **I3. A creature off the screen, on a hover?** A: an arrow at the edge, and only a click moves the map (pick). B: the map moves on the hover.
- **I4. Auto-Squad pairs who?** A: the Minions closest to each other (pick; it matches what the table sees). B: by number.
- **I5. Numbers on tokens?** A: only when several share a name, while the window is open (pick). B: always.
- **I6. The question "Which one goes now?" on a squad's turn?** A: keep it, starting from the order set here (pick; a fight changes). B: drop it.
- **I7. Do players see that an enemy has rolled?** A: no (pick). B: yes.
- **I8. A click on a token while the window is open?** A: opens its settings in the window (pick). B: Foundry's normal select.

## What the build needs in Foundry

- **Window:** new markup in `initview.mjs` over the same `initmodel.mjs`; the mockup already runs on that model for sides, squads and rolls. The sentence, the marks and the nearest pairs are in this folder's `model.mjs`.
- **Hover:** `carousel.mjs` `plateEnter` calls the token's `_onHoverIn` and is the start of it. The ring, name, number and line come from `mapmark.mjs` (`attentionRing`, `plate`, `numberPin`, `dashLine`). The dimming and the edge arrow are new, and drawn only for the person hovering.
- **Build Squad:** `pickbar.mjs` `pickBar` picks one creature and closes; this needs a bar that stays open for many clicks, with `holdTokenClicks` (`util.mjs`) so a click doesn't select the token.
- **Order in a squad:** `init.sqOrder` exists and `combat.mjs` `zipper()` reads it. The window would write it before the roll.
- **To try in Foundry:** clicks on tokens under other tokens, large maps, two GMs with the window open, and whether the numbers match names a GM typed by hand. None of it can be tried here.
