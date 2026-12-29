# Notes on recipes-f.mjs

44 parts: 29 auto, 2 look, 13 player. "Com jogador" needs one player's window (role Player, on the tests' scene, beside the GM's window and in view: a covered window's animations and clocks stop).

## Red on the bench, and why

`node smoke.mjs --only recipes-f.mjs`: 11 PASS, 11 FAIL, 2 BROKE, 7 SKIP.

Certain bugs (bugs-F.md). They should be red in Foundry too, until fixed:

- dsn-effects-wait#2: bug 1, a Bane turned around on a Save counts as a Boon.
- chain-begin#3: bug 2, Tumble's chain never stops on a Tier 1.
- chain-begin#2: bug 4, the Effect that "Set it up" makes does nothing.
- chain-save#4 is bug 3 (Damage dealt twice). It PASSES on the bench, where the damage lands at once; it is red there with a Dice So Nice that takes 400 ms. In Foundry it may be red or green by how long the button comes back; its note says whether a new button was seen.

Only the bench (no layout, style sheet, canvas or sound):

- n1030-init-player#1: its tokens are always visible, so the wall hides nobody.
- n1031-check-player#2, chain-order#1: its canvas lies over everything, so "what is under the mouse" is the map.
- n832-undo-shared#1: its tokens keep no movement history.
- chain-save#1, chain-save#3, chain-save-crit#1: no style sheet, so no lines, colors or opacity.
- chain-begin#1: its chat message has no toObject, so the chain's card can't be posted again at the bottom.
- chain-order#3 (BROKE): no hover on its map. fx10-players#2 (BROKE): its map draws no Region.
- n935-guitar, all six (SKIP): no web audio. n1031-check-player#1.2 (SKIP): no Dice So Nice; it is a SKIP in Foundry too while the module is off.

Each of these was also run with that one thing stood in by hand (a private driver, not in the repository) and was then green, so their logic runs. It says nothing about Foundry's own part.

The player parts can't run in smoke.mjs (it has no player). In the same driver, one page playing both users in turn, 12 of 13 passed; chain-begin#1 player failed its last check because there both users share one page. With a player who does nothing, n1030, n832 #1 to #3, chain-order and chain-save went red. n832-undo-shared#4 stays green then: it checks that nothing happened, so it rests on Lucas's answer.

## Broken on purpose

In copies of the tree, each went red: the AP not given back by the undo (n832-undo-shared#1, #2); the hidden goblin in sight (n1030#1); half an hour instead of one (n1031#2); the turn's end in another order (n1031#1); a dropped row not written (chain-order#1); the link's number off by one (chain-gm); the waiting rows not marked (chain-save#3); the bar not waiting for the riff (n935#1).

## What isn't a full proof

- n832-undo-shared#2: the GM's own F5 would end the script. The auto part undoes with a copy of move.mjs loaded that moment, which remembers nothing; the real F5 is on the player's page. The ledger's claim went from script to player for that.
- n1030-init-player#1, #2 (auto): the player's window is the system's own class opened on the GM's page, told that Aveline is "mine"; what is in sight is read with her token selected. The player part shows the real one.
- chain-order#1: a script can't start the browser's own drag. The drag's events are sent at the mouse's real places; the player part has a real one.
- fx10-players#1 player: the player's dice can't be set from the GM's page. The orc has 5 Banes on rolls against it, so a Tier 1 is likely (about 55% an attack), not certain.
- n935-guitar#4 player: the GM can't hear the other window, so its page is silenced and Lucas is asked what he hears.

## Assumed

Read in the public API, version 14: User#viewedScene, #active, #targets; KeyboardManager.emulateKeypress(up, code, { ctrlKey, shiftKey }); TokenDocument#movementHistory, #revertRecordedMovement, #move; Region#isVisible, #bounds (named there, not described).

Not proven:

- Token#visible follows the selected token's sight for a GM (the In sight check of n1030).
- The key T targets the token under the mouse and lets go of the others, Shift+T keeps them; canvas.tokens.hover, or the token's hover, says which one it is. chain-order#3 answers this.
- Region#bounds is the shape's box in the map's pixels.
- Dice So Nice: diceSoNiceRollStart and diceSoNiceRollComplete give the message's id first; waitFor3DAnimationByMessageID answers at once when no throw runs (a part checks it, with a limit of 10 s); dice added by an update are thrown (same part). Its source could not be read from here.
- AudioBufferSourceNode, OscillatorNode and AudioParam take a wrapped method on their prototype; a click on the panel is enough for the browser to let sound play (else the part is a SKIP that says so).
- The hook userConnected comes with (user, false) as a page is loaded again.

## Runner

- _bench-page.mjs: `window.dispatchEvent` doesn't exist there, so a part that leaves a bar on the map (closeAll sends it Escape) stops the whole run on the bench. In a browser it exists. Worked around: the parts that move a creature end their movement by its own End move.
- _bench.mjs: the canvas is after the sidebar and the HUD in the page, so elementFromPoint always finds the map over them.
- A look's question comes after its run. For a sound that is too late to ask for the speakers, so n935-guitar#1 asks for them first (one more OK).
- smoke.mjs has no way to run the player parts.

## After the first live run (2026-12-28)

- n935: the one sound too many was not the system's: Foundry gives a message with a roll its own dice sound. `listen()` now tells the system's cues from others and names what Foundry was asked to play.
- n832#1: with a creature selected that hasn't moved, the system lets Foundry's own Ctrl+Z run, and that undoes the user's last change on the map, whoever is selected. The part checks whose movement the system takes, then that Foundry's undo gives the drag back whole.
- n1030#2: with no player who owns a hero the GM's window closes after his Roll (nobody is waited for). The part opens it again.
