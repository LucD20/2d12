# Weapon properties on the attack card, and the weapon's use in the roll dialog (mockup)

Lucas, 2026-12-25: "Mockup a chat card that shows the weapon properties on weapon attacks, so we know the properties in play. It can be inside a collapsed menu or something". Round 2, on the three options: "B but dont write their descriptions out, just do like a click on it opens the rules page, that we have been doing. - For fists and thrown, dont place a button at the button, it will certainly cause misclick. Mockup a toggle or another area to place it in the roll dialog".

Built in v0.0.986 (Lucas: "Build both mockups"). `node foundry/mockups/weapon-props/build.mjs` writes `index.html` (one file, about 2.4 MB: the system's stylesheets, fonts and icons are inside it) and `weapon-props.css` (the proposed rules alone). The cards are drawn by `chatcards.mjs cardContent`, the dialogs by `rolldlg.mjs dialogHtml`, the rule's window by `pickwindow.mjs pickWindowHtml`, with the live stylesheets. The page has a switch for Modern / Classic and dark / light; the folds, the property names and the dialogs' choices work. Round 1's options A and C are in git's history.

## 1. The chat card (decided: B, names only)

Nothing is added to the card. In the roll's fold, after the Total, one line: the weapon's name, then its properties as names. The ones that changed this attack are first and in ink, the others quiet.

| Property | In play when |
|---|---|
| Puncture X (material) | the target wears that material |
| Vicious | the roll is a Critical |
| Two-handed | the weapon is held in one hand |
| Strung | the other hand holds something |
| Long, Light, Thrown, Reload (not drawn) | the target is adjacent; it is in the off hand; it is thrown; a Reload Shot |

Every other property is listed and never marked.

- **A click on a name** calls `openBook({ ref, doc: "Chapter 15" })` (`module/inline.mjs`), as an @Book chip does. Today that shows the small note window, drawn on the page with the real code: the book is not in Foundry as a Journal. Once a Journal page has the heading's name, the same click opens it.
- **The refs** are headings of `book/rules-src/15-gear.md`: Puncture, Vicious, Strung, Projectile, Tool, "Relocate (property)", "Light (property)". Two-handed opens "Hands". Melee and Ranged have no heading: they open "Properties", whose second paragraph is their rule.
- **Several targets:** each target already has its own fold; the line goes in each and speaks for that target (Puncture in ink for the Soldier, quiet for the Knight).
- **Target details hidden:** in a player's view Puncture is never marked, so the line says nothing about the armor. Vicious, Two-handed and Strung depend on the roll and the attacker, and are marked.

## 2. The roll dialog: one Roll, the use chosen elsewhere

Today a Thrown weapon gives two columns and two foot buttons, "Roll · Dirk" and "Roll · Dirk (thrown)"; the Fists are offered only when no held weapon fits. Proposed: the foot has one Roll, and "Dirk", "Dirk, thrown" and "Fists" are one choice away from it. Choosing changes the traits, the Distance, the Tiers, the Banes and the sum in place. The foot says the chosen way as plain text beside Roll ("Dirk, thrown · leaves your hand").

- **A. A Weapon line in the card (the pick).** The card's first line, over Distance, in the look of `.rd-vers`.
- **B. A toggle in the head.** Beside the damage subtype's toggle; a spell's head already carries ranks and versions.
- **C. Pick a column.** Today's columns, one for each way, a column's head is the choice. Dense; the traits and the result box can't follow the choice.

**Why A:** the choice sits at the top of the card on the line it changes, as far from Roll as the window allows, and the same control fits a weapon's column when two weapons are held.

Rules drawn: the choice starts on the weapon in hand; with a target beyond its melee Range it starts on thrown (as `wKey` does today). A choice out of range stays, struck, with the reason, and can't be chosen. With no free hand the Fists are not listed. Fists with only the off hand free take 1 Bane. Thrown at 6 squares (4 / 8 / 12) takes 1 Bane for the far range.

**Two held weapons:** the columns and the two Roll buttons Lucas approved (group2, v0.0.444) stay. The Thrown weapon's use is a toggle in its column's head, and its button reads "Roll · Dirk (thrown)" as today. The alternative is one Weapon line for everything ("Arming Sword", "Dirk", "Dirk, thrown") and a single Roll: fewer buttons, but the side-by-side comparison goes.

## What building it would touch

- `module/chatcards.mjs`: `breakdownHtml` takes the weapon's line (a pure `weaponPropsHtml`); `module/actions.mjs` puts `weapon` (name, properties, grip) and each row's target material on the card's model. A property's ref: a small table in `module/config.mjs`.
- `module/twod12.mjs` (the chat's click handler): a `data-book` click calls `openBook`.
- `module/rolldlg.mjs`: `cardHtml` draws the Weapon line from `inp.uses`; `dialogHtml`'s foot loses the per-use buttons of one weapon and says the use; `dualHtml` gets the toggle in a Thrown weapon's column. `module/rollwindow.mjs`: the choice re-renders the dialog. `module/actions.mjs` (about 1273 to 1290): the thrown columns become `inp.uses`, each with its traits, Distance, Tiers and chips; the Fists join when a hand is free (`fists.mjs heldFirst` hides them today).
- `styles/cards-chat.css` and `styles/items-dialogs.css`: `weapon-props.css` (tokens only; nothing for `look-classic.css`).
- Headless tests: the "in play" table; a hidden view never marks Puncture; the uses offered for a scene.

## Open questions

1. Which setting hides the armor's material from players: "Hide target details" (as drawn), or "Hide enemy Defenses" too?
2. Fists beside a held weapon is a change of behavior (today they are hidden): wanted for every [Weapon] Action, or the Basic Attack only?
3. Two held weapons: keep the two Roll buttons (as drawn), or one Weapon line and one Roll?
4. Should Melee and Ranged be listed on the card? They repeat the Action's traits and have no rule page of their own.
5. Puncture against a Mail wearer with no Guard left: marked (as the rule reads) or quiet?

## Not true to the real thing

- The models are written by hand in `build.mjs` (the Tiers, the chips' labels "Far range" and "Fists, off hand only", the roll's "Arms" line), not made by `actions.mjs`. The dialog's card uses an empty set of card lines, so only the Attack line, the Tiers and the Critical show.
- Each state of a dialog is drawn at build time and the page shows one; nothing is rolled, and the folds inside a dialog don't open.
- A Foundry window's frame is a stand-in (Foundry's own stylesheet is not loaded); the speaker's picture is left out of the chat's top line.
- In placement C the result box shows the roll without the chosen column's own Bane, as today's columns do.
