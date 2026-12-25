# Mockup: one Reactions window for an Action with several targets

**Built in v0.0.995** (design A; Lucas: "Build design A"). The page stays as it was drawn; `build.mjs` reads the styles as they were before it.

A mockup. Nothing in `foundry/twod12` changes. Open `index.html` (one file, no outside request; the switch at the top changes the look and the theme). Rebuild: `node build.mjs`, then `node shoot.mjs` for `shots/`. `reaction-one-window.css` is the proposed CSS alone.

## The request
Lucas, 2026-12-25: "When shield of faith triggers on a multi-target action, it triggers once per creature hit, we should likely make it trigger once and you choose who you are using it on." Today each creature's damage opens its own Reactions message, so Aveline answers for Durgan before she knows about Kaela.

## The designs
In all three, one message opens before any damage lands, and its base slab lists each creature with its own held number.

- **A, rows.** The Reaction's line keeps its name, its cost, the question and Pass. Under it, a row an ally (`pickbar.mjs creatureRowHtml`: picture, number, name) whose second line is the damage waiting ("15 → 8", "15, Bloodied → 8"). A click on a row or on the ally's token is the use. In the chat it is the live "Pick one" group with a button an ally.
- **B, buttons.** Today's Use button becomes one button an ally ("Durgan · 15 → 8"). No pictures, no token numbers; a third ally needs a second line.
- **C, two steps.** Today's line stays; Use opens the live pick bar with Back. One more click on every use, and the numbers show after Use.

**My pick: A.** One click; the rows and token numbers Heckle's question got in v0.0.987; each ally's number beside its name when the choice is made; a place for a struck ally and for a hidden name.

## A's cases (all drawn, four look and theme pairs)
- Three targets: two rows a line in the HUD, two buttons a line in the chat.
- One valid target and no other struck ally: today's line and today's row, from the live code, unchanged.
- An ally out of Distance or with no Line of Effect: its row stays, struck and disabled, with the reason; its token wears no number; its damage still waits in the Stack.
- A second Reaction (Durnik's Bulwark of Faith, whose real Trigger fits): each player has their own block and picks once; both may pick the same ally. Another player's Reaction reads "→ one of 2 allies, deciding…".
- After the choice: the block leaves the HUD, the use is on the Stack ("Shield of Faith → Kaela"), the GM's Begin lands everything.
- The report under the damage card: the trigger names both creatures, the last step has a line a creature.
- Hidden details: the block's sentence is the card's Trigger, so the attacker is never named. An ally whose name the player may not see is a picture and a number, with no damage number.

## What the engine would need
- `damage.mjs` / `moment.mjs damageMoment`: an Action's damage on several creatures is collected first and opens one moment (`st.base.targets`: each creature's held and final damage); all of it waits and lands after the stack resolves. A second creature going Down or Bloodied in the same moment needs its "becomes" Reactions in that message too.
- `collectTriggered`: a Reaction whose Trigger holds for several creatures makes one row with `targets` (valid ones, and the struck ones with `reactionSightWhy`'s reason or "Too far"). `hostAnswer` takes the chosen target; `usedOn` and the Frequency count one use.
- `hudview.mjs rxGroupHtml`, `moment.mjs liveHtml`, `rxreport.mjs` (`endingOf`, the trigger's line), `mapmark.mjs` (numbers and rings while the block waits, a click on the token), `hud.css`, `stack.css`, `look-classic.css` (paint only). Headless tests for the one-moment collection and the target choice. The question's words: "Who takes half?" comes from `heldDamage: "halve"`; any other Reaction gets "Which ally?" from its Target line. No card names in `module/`.

## Open questions
1. With one valid target the HUD does not name it today (the chat does). Add "→ Durgan" to the HUD's line?
2. Two struck, one out of reach: drawn as rows (one to click, one struck). Or today's line, since only one can be picked?
3. The "15 → 8" is before Guard and reductions (the card's note: after Resistance, before them). Show the number after Guard, or keep it as the held number?
4. Does one moment also cover an Area's Save damage on several creatures, or only Strikes with several targets? An NPC's Reaction with several PC targets would give the GM the same rows.

## Not true to the real thing
- "Wide Sweep" (three targets) is invented: no creature in the packs has a Strike with three targets. Durnik's pack character is level 1 and has no Bulwark of Faith yet. The allied Wolf is made up.
- The map, its rings and numbers are drawn by the page (PIXI in Foundry). Font Awesome's icons are stand-in drawings. The HUD's Vigor, defenses and hands are made up. Nothing can be clicked except the look and theme switch. Not run in Foundry; seen in a browser only, at 1400 px and 390 px.
