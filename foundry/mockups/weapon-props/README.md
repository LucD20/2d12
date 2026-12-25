# Weapon properties on the attack card (mockup)

Lucas, 2026-12-25: "Mockup a chat card that shows the weapon properties on weapon attacks, so we know the properties in play. It can be inside a collapsed menu or something".

Nothing is built. `node foundry/mockups/weapon-props/build.mjs` writes `index.html` (one file, about 2 MB: the system's stylesheets, fonts and icons are inside it) and `weapon-props.css` (the proposed rules alone). The cards are drawn by `chatcards.mjs cardContent` with the live stylesheets; the page has a switch for Modern / Classic and dark / light, and every fold opens with a click.

## What "in play" means

A property is in play when it changed this attack (book, Chapter 15, Properties):

| Property | In play when |
|---|---|
| Puncture X (material) | a target wears that material |
| Vicious | the roll is a Critical |
| Two-handed | the weapon is held in one hand (3 Banes) |
| Strung | the other hand holds something (3 Banes) |
| Long | the target is adjacent (1 Bane) |
| Light | it is in the off hand (1 Bane, not 2) |
| Thrown | it is thrown (Ranged, 1 less damage on Tiers 2 and 3) |
| Reload | the attack is a Reload Shot (Favored, 1[D]) |

Melee, Ranged, Projectile and Firearm say which Actions the weapon can make: listed, never "in play". Barehanded, Concealable, Non-threatening, Relocate, Shield, Shove, Tool, Trip and Unassuming never count in an attack: listed with their rule, quiet. The mockup draws the Mattock's and the Hunting Bow's properties; the last four rows of the table are written here only.

## The three options

- **A. A line of its own.** A folded line above the card's foot: the weapon's name, and at the right the properties in play. A click opens every property, the ones in play first with what they did, the rest quieter with their rule. It uses the card's existing fold (`data-cc-toggle` / `data-cc-panel`), so the click needs no new code. On a card with several targets it is one line for the card, and Puncture names the targets it counts for.
- **B. Inside the roll's fold.** Nothing is added to the card. The result line opens the roll's sum, as today, and the weapon's block follows the total. Folded, the card says nothing about the weapon.
- **C. A row of words.** Every property on the card, under the traits, in the weapon table's order; the ones in play in ink. A word shows its rule on hover and writes it under the row on a click. A weapon with six properties takes two lines.

**The pick: A.** It tells what is in play without a click, costs one line of 22 px, and reads the same on a card with several targets. B hides the answer behind a click; C is the tallest and its quiet words compete with the traits above them.

## Hidden information

With the GM's setting "Hide target details" on, a player's card can't say what the target wears. Puncture is then written quiet and with its condition ("Puncture 3 if Mail"; open: "The GM hides target details."), and the GM's own card says the truth. Vicious, Two-handed and Strung depend on the roll and on the attacker, so they are never hidden.

## What building it would touch

- `module/chatcards.mjs`: a pure `weaponPropsHtml(m.weapon, view)` and its call in `attackCardHtml` (the place `extraHtml` has today, for one target and for several).
- `module/actions.mjs` (the attack's model, near `kind: "attack"`): `m.weapon = { name, props, puncture, grip, otherHand, thrown, reloadShot }`, and each row's target material. The card's flags already keep `weaponId`.
- `module/ccdamage.mjs`: after Apply, the Guard a row had and how much was ignored, so the line can say "ignored 3 of 5".
- `module/config.mjs`: a short rule line a property (the mockup's `RULE` table), beside `traitHelp`.
- `styles/cards-chat.css`: the `cc-wp*` rules (`weapon-props.css`, tokens only); nothing for `look-classic.css`, the block has no paint of its own.
- A headless test for the "in play" table, and the looks check (`gallery/looks/shoot.mjs`).

## Open questions

1. Which setting hides the armor's material from players: "Hide target details" (as drawn) or "Hide enemy Defenses" too?
2. Puncture against a Mail wearer with no Guard left: in play (as the rule reads) or quiet (it changed nothing)?
3. Should Melee, Ranged and Projectile be listed at all? They repeat the Action's traits.
4. Fists and an NPC's natural weapon: the same line, or no line when the weapon has one property?

## Not true to the real card

- The speaker's picture is left out of the message's top line, and Foundry's core stylesheet is not loaded (as in the gallery).
- The attacks' models are written by hand in `build.mjs` (the Tier lines' damage, the roll's "Arms" line), not made by `actions.mjs`.
- The attacks are invented: Basic Attack with a Mattock and a Hunting Bow (Arms +2), and Final Verdict with a Mattock; the Soldier's numbers are the book's own Puncture example.
