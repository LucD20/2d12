# The chat card's buttons, round 2: three ways of B (mockup, 2026-12-12)

Lucas on round 1: "B is the best but still not great, it is still giving quite a bit of verticality, and maybe there will be more of those at once in a single card, like never the same way twice is a huge word. Also, lets keep names short, Steady draw doesnt need the whole '1AP dE' line." Nothing is built. Build: `node foundry/mockups/card-buttons/round2/build.mjs && node foundry/mockups/card-buttons/round2/shots.cjs`.

Kept from B: Damage is the only box (24px, `min-height: 0`), an extra is bronze text. New in all three: an extra shows only its name ("+ Steady Draw"). The cards are the system's own (`chatcards.mjs`, the real stylesheets, v0.0.755) at 292px. Five cards a row: Sylwen's Basic Attack (1 extra), Smite (only Damage), Tobin's Basic Attack (2 extras), four extras with a long one and a longer target name, the Save card.

## B1. One running line (`b1.png`; CSS only, 13 rules)

- The foot reads as one line of text: the target, then each extra. Damage is pinned to the target's row on every card, where a card with only Damage has it.
- One extra fits on the target's row (no added height). More wrap like a sentence under it, 20px a line; a name never breaks inside.
- No element added or moved. The CSS pins Damage with `position: absolute` and a `::before` holding its place; the same picture with plain CSS needs Damage written before the extras in `.cc-fbtns` (a reorder).

## B2. On the damage line (`b2.png`; 9 rules; MOVES the extras)

- The extras leave the foot and continue the line they add to: "1d4!+4 Pi  + Dirty Fighting". The foot is target + Damage on every card.
- One extra: no added height. More wrap under the damage, 17px a line (the tightest of the three with the names shown).
- **Moves an element:** the extra buttons go from `.cc-fbtns` (the foot) to `.cc-dmgline` (the outcome) in `chatcards.mjs`. Against "a style change moves no element"; needs Lucas's yes.

## B3. One word that opens a list (`b3.png`; 13 rules; ADDS a toggle and a list)

- One extra shows its name beside Damage. Two or more fold into "+ 2" / "+ 4" with a caret; a click opens a list under the foot (the roll breakdown's left line), one row an extra, its cost in muted type at the right.
- Closed, every card is as tall as one with only Damage, whatever the number of extras. Open, four extras add 84px (21px a row), only while open. The list works in `index.html` (click it).
- **Adds elements:** the toggle button and the list (`chatcards.mjs`, and a click handler). Two clicks for an extra when there are two or more.

## Heights (px, the card at 292px; `ref.png` draws today and round 1's B on the same cards)

| Card | Today | Round 1's B | B1 | B2 | B3 |
|---|---|---|---|---|---|
| Sylwen, 1 extra | 255 | 237 | 211 | 211 | 211 |
| Smite, only Damage | 219 | 211 | 211 | 211 | 211 |
| Tobin, 2 extras | 291 | 259 | 230 | 228 | 211 |
| 4 extras | 291 | 259 | 251 | 245 | 211 (open: 295) |
| Save, Roll | 234 | 218 | 218 | 218 | 218 |

Today and round 1's B carry today's long label on Sylwen's card ("+ Steady Draw (1 AP: 2dE)"); with the short name round 1's B would also fit Sylwen's on one row. Their 4-extras card is as tall as the 2-extras one because four short buttons happen to pack into the same two rows.

## Where the cost is read, with no hover text

- B3: in the open list (drawn for Steady Draw, the one real cost here).
- B1 and B2: not on the chat card. It is on the Feature's own card (the sheet), and the roll's message can say what was spent. If that is not enough, the cost could follow the name in muted regular type ("+ Steady Draw 1 AP"); not drawn, since Lucas asked for the name only.

## Light (`light.png`)

One extra and four extras in B1, B2, B3 (B3 closed and open) with the light tokens. No rule is theme-specific.

## Unsure

1. **The short label is a text change in `actions.mjs` (`steadyOffer`)**, not CSS: all three need it.
2. **B1 with a long target name:** the one extra then drops to a second line (+20px), as it would for "Ogre Chieftain" + "Steady Draw" (not drawn alone; the 4-extras card shows the wrap). B3's single name does the same (the foot wraps as today).
3. **B1's pinned Damage** assumes Damage is the only box in an extras foot. Thrown, Release and Regrip are not drawn; if one can share that foot it needs its own place.
4. **B2 separates the extra from Damage.** A click on an extra rolls the damage with it (`rollDamageExtra`); away from the Damage button that may be less plain. It also assumes one damage line: a card whose Tiers differ, or the several-targets card (damage per group, buttons in the shared bar), is not drawn and would need a rule for where the extras go.
5. **B2's baseline:** the extras sit about 1px lower than the damage text (12px beside 12.5px); to tune if chosen.
6. **B3's "+ 4"** is short so a long target name is never cut ("+ 4 options" cut "Ogre Chieftain" to "Ogre Chie..."). Whether "+ 4" alone says enough is Lucas's call; "Options" (55px) is the other candidate.
7. **B3's costs:** only Steady Draw's is real; the three stand-ins show none. "Never the Same Way Twice" and "Low Blow" are stand-ins, not cards of the game.
8. The several-targets card (the shared bar) is not drawn in any variant. B1's rules are scoped to `.cc-foot.cc-xfoot` and would need a twin for the bar; B3 needs the list's place there.
9. Touch screens: a text action has no hover; it rests on the bronze ink and the "+", as in round 1.
10. "Today" (32px buttons) is measured from a screenshot of v0.0.710, as in round 1.

## Decision (Lucas, 2026-12-12)

B3 chosen: "B3. Build it when I send the next checklist". Short labels ("+ Steady Draw"), one extra shown by name, two or more fold into "+ N", which opens the in-card list with each cost at the right.

## Lucas, 2026-12-14: a damage window instead

On the B3 plan: "do you think we should do a damage dialog like pf2 does? You click, opens a dialog with each instance of damage and what each thing is adding to the roll, you can add extra damage rolls etc. Which we can then mostly discard this and mockup a damage roll window". B3 is on hold; the damage window is mocked in `foundry/mockups/damage-window/`.
