# Mockup: when a Reaction is offered

**Picked: C** (Lucas, 2026-12-25: "C, but dont close the window after selecting the option, only closing it by clicking away or clicking on close"). His answers: a creature dragged outside its turn keeps offering Reactions ("No, beuase some actions will allow others to move out of their turns"); Pass stays as it is ("Keep as is").

**Built (v0.0.993): C.** The panel uses the frame and buttons of the condition strip. Left out: the "Offer" button on the waiting Reaction, "Open card" in the panel (the right-click has it), the word on the sheet, and what "against" means for each card.

A mockup. Nothing in `foundry/twod12` changes. Open `index.html` (one file, no outside request). Rebuild: `node foundry/mockups/reaction-offer/build.mjs`.

## The request

Lucas, 2026-12-25: "I want players to be able to toggle when a reaction should be offered. Like, if I move a creatuer around, Rebuke keeps triggering. A click on the action (right click in the HUD) and an option like: Always, Never, Only Against: Minion, Grunt, Standard, Elite and when in a fight, you can select agaisnt whom (with selection on the map and with token pictures, in case the names are hidden)".

## Today

- A right-click on an Action's line in the HUD opens its card (`module/hud.mjs:1170`, `onContext`). The tab line's hint says "Right-click: Card" (`module/hudview.mjs:421`).
- Every Reaction whose Trigger holds is offered (`module/moment.mjs` `collectTriggered`, line 392). A Reaction that is left out goes to `misses` with a reason, and `openMoment` writes one console line with them (line 523). There is no player setting.
- A movement Reaction that was passed is offered again on the next piece of the same Move Action. Only a use stops it (`module/moment.mjs:1609`, `usedOn`, v0.0.279). This is why Rebuke "keeps triggering" while a creature is dragged square by square.
- The ranks are four: Minion, Grunt, Standard, Elite (`module/npcnumbers.mjs:7`, `NPC_RANKS`). There is no Boss rank.

## The proposal

- **The panel.** One bold question, "When is it offered?", and three buttons: Always, Never, Only against. It is a `.hud-hmenu` (the hands menu's frame), opening upward from the Reaction's line. Its name stands once, in its head.
- **Only against.** Rank buttons (read from `NPC_RANKS`, so a new rank appears by itself) and, in a fight, the enemies as rows: picture, number, name, rank. A click on a row or on its token picks it. While the panel is open on Only against, every enemy token wears its number, and the ones the Reaction is offered against wear a gold ring.
- **How they add up.** One match is enough: the creature's rank is on, or the creature was picked. The panel's last sentence says the result ("Offered against any Elite, or creature 4.").
- **Hidden names.** A token whose name this player may not see (`sitnames.mjs nameShown`) is a picture and a number. Its row and its token show the gold frame only when it was picked. Otherwise turning Elite on would show which unnamed creature is the Elite.
- **Out of a fight.** Ranks only, and the line "Creatures are picked during a fight."
- **The mark.** A Reaction that is not on Always wears a word on its HUD line: "Never" (in the warning colors), "Only Elite", "Only 2 picked" or "Limited". The word is a button that opens the panel. The sheet's row can wear the same word (not drawn).
- **Which creature "against" means.** The creature that sets the Reaction off. The page has a table for ten real cards. Shield of Faith: the Judged creature that Strikes; the ally it protects does not count.

## The way in: three options

| | What the right-click does | Never | Back to Always | Cost |
|---|---|---|---|---|
| A | Opens the panel. "Open card" is its last row | 2 clicks | 2 clicks | The card is 1 click further away for Reactions |
| B | Opens the card, as today. The card has an Offer row | 2 clicks | 2 clicks | The choice sits under a card 360 px wide that covers the map |
| C | The card, as today. Every Reaction's line shows its word, and a left click on it opens the panel | 2 clicks | 2 clicks | A word on every Reaction's line |

**My pick: A, with the mark as a button, and the extra below.** A is what was asked and opens at the mouse. The mark gives a visible way back for a player who forgot the right-click.

**The extra (not asked):** the waiting Reaction in the Situational tab gets a third button, "Offer", beside Use and Pass. It opens the same panel with the triggering creature marked "Moves now". A choice that leaves this creature out also answers Pass. From the annoying moment, "Never" is 2 clicks.

## What building touches

- A new small pure module (say `offer.mjs`): `offerAllows(offer, { rank, tokenId })`, the summary sentence, the mark's word. The offer is a flag on the Action: `{ mode, ranks, tokens, combat }`. It is a player's preference, so the Effects protocol does not apply (no rule, no `rules[]`).
- `moment.mjs collectTriggered`: after the Trigger holds, a Reaction the offer leaves out goes to `misses` with the reason "offer: Never" or "offer: not against it". The console line then shows it without more work.
- `hud.mjs`: `onContext` for a Reaction's line, the panel (as `handMenu` is built), the pick on the map (many toggles, not one answer: `pickbar.mjs` answers once, so its map marks are reused, not `pickBar` itself), a `deleteCombat` hook that clears the picked creatures.
- `hudview.mjs`: `lineHtml` (the mark), `rxGroupHtml` (the Offer button), the panel's HTML. `hud.css` and `look-classic.css`: the rules in `reaction-offer.css`. `pcsheet.mjs`: the word on the sheet's row. Headless tests for `offerAllows` and the panel's model.

## Answers, with a recommendation each

1. **"Only these creatures" when the fight ends.** The picked creatures are dropped. Ranks and Never stay. If only creatures were picked, the Reaction goes back to Always. Recommended: yes, this way; picked tokens mean nothing in the next fight.
2. **The GM and NPCs' Reactions.** The same panel, since the HUD is the same code. Against player characters there are no rank buttons: Always, Never, or picked characters by name. Recommended: build it in the same version. An unlinked token keeps its own choice; the actor in the sidebar gives the default to new tokens.
3. **Said at the table or in the log.** Nothing in the chat and nothing in the Encounter Log (no narration lines). The console line `[twod12 Reactions]` already lists each Reaction left out and why. The mark on the line is the reminder.
4. **A creature that joins later.** It gets a row, not picked. Its rank still counts. Recommended: no automatic pick; the mark stays on the line, so the player sees the Reaction is limited.
5. **Interrupts before a roll.** The same setting, the same filter. An Interrupt that the offer leaves out is not collected, so the roll does not wait for it. The risk is a forgotten Never on Shield of Faith; the mark answers it.
6. **Reactions that go off by themselves** (a Feature with a Trigger, a Last Gasp Reaction: `moment.mjs isAutoFeature`, `isLastGasp`). No panel: nobody is asked today, so there is nothing to switch off.
7. **The GM's own rearranging.** Recommended: yes, a separate quiet way, and it may remove most of the need. See the next section.

## What the code does today on a drag

- **No combat started:** nothing is offered. `moveMoment` returns at `module/moment.mjs:1619`, and `collectTriggered` returns empty at `module/moment.mjs:395`.
- **Combat started, a token dragged off its turn (GM or owner):** `currentCombatantFor` gives no payer (`module/move.mjs:1067`), so `planMove` lets the move through unpaid (`module/moveplan.mjs:57`). The `moveToken` hook still calls `moveMoment` (`module/moment.mjs:1689` to `1697`), which checks only that a combat is started and that the mover is not dead or Unconscious (`1619`, `1621`). So Rebuke is offered for a move that cost nothing and was not a Move Action.
- **The GM's Alt-drag:** it is Forced Movement (`module/move.mjs:1469` to `1475`, `forcedmove.mjs:718` `forcedDrag`). No movement Reaction is offered (`module/moment.mjs:1694`), and `forcedDrag` opens no Forced Movement moment either. But it writes a chat line and deals collision damage at a wall.
- **Recommended:** a drag that nobody pays for (the `moveplan.mjs:57` case) opens no movement moment. One condition in the `moveToken` hook. It is a rule question (is a GM's placing "moves"?), so it is Lucas's call.

## Open questions

1. **A Reaction an ally triggers on an enemy** (Take the Opening: "An ally's [Strike] Action makes the target Bloodied..."). The triggering creature is the ally. I propose "against" is then the enemy that was hit: the triggering creature when it is an enemy, else the Reaction's target.
2. **No creature at all** (Push Through against a Zone's condition). I propose: a limited offer lets it through, Never stops it.
3. **Does Never survive the fight?** Drawn: yes, with the red mark. The other way: Never ends with the fight, and only ranks last.
4. **A squad** (Goblin Sneaks 1 to 4). Drawn as four rows. One row for the squad would be shorter but could not leave one goblin out.
5. **Pass again and again** (`moment.mjs:1609`). A Pass could count for the whole Move Action. That reverses v0.0.279, so it is only named here.
6. **The hint** on the Reactions tab: "Right-click: Offer" (drawn), or a longer "Right-click: Offer, card".

## Not true to the real thing

- The map is a stand-in. The rings and numbers on tokens would be PIXI (`mapmark.mjs`), not HTML.
- The icons are the older mockups' drawings (Font Awesome is not in the repository). The card's buttons in a text are plain stand-ins for the enrichers.
- Aveline's pack character has Shield of Faith and Push Through, not Rebuke; the fight gives her Rebuke as the request's example.
- The HUD's data (Vigor, AP, hands) is made up. Costs, Frequencies, Triggers and ranks are read from `packs/_source` and `NPC_RANKS`.
- In the page, "Open card" works in the first figure only. The sheet's row is not drawn.
- Not run in Foundry. Tested in a browser only: four look and theme pairs, wide and at 390 px.
