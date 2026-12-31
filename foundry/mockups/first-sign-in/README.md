# First sign in: the settings window on the first load

Mockup (2026-12-31); nothing in the system changed. Open `index.html` (it works alone, by relative paths, from any static server). The strip at the top switches GM / Player, Look, Theme and the Table step's layout.

- **A** (`A.png`): the three levels side by side, each with its loop; the switches under them, the picked one's example beside the list.
- **B** (`B.png`): levels and switches in a list at the left, one large stage at the right with On and Off together.
- **Me** (`me.png`, `player.png`): one design for both layouts, built like B. A player sees only this step.

## Files

- `js/data.js`: every word, switch, level value and default. `js/page.js`: the window. `js/sound.js`: the Play buttons. `page.css`: Foundry's frame (a stand-in) and the new `.fs-*` rules.
- `css/`, `fonts/`, `icons/`, `sounds/`, `js/rollaudio.mjs`, `js/riffs.mjs`: unchanged copies from `foundry/twod12` (`rec/bundle.mjs` makes them again).
- `media/`: the loops (`.webm`) and their posters (`.webp`), in Modern and Classic, dark theme.
- `rec/`: the recording page. `sh rec/all.sh` films everything (5 minutes), `node rec/record.mjs --frames --tmp DIR damage:on` one scene with a contact sheet, `node rec/shoot.mjs` the four pictures, `node rec/check.mjs` the click-through. Needs `foundry/gallery/data.json` (from `foundry/twod12`: `node tools/gallery/data.mjs`).

## What the loops run

The system's own modules and stylesheets draw the chat cards, Combat Strip, HUD lines, Reactions panel, roll window, free hand window, status palette, end of turn line, health bars, discs, floating numbers, hit marks, area effects, movement range, roll animation and callouts. The cards are the real ones (Smite, Thwart Cut, Basic Attack, Rebuke, Hearthward). The scenes set the results; no rules engine runs behind them.

## Stand-ins

- The map: PIXI is replaced by a small canvas 2D version (`rec/pixi2d.mjs`), so glows and blends can differ a little from Foundry.
- Drawn closely, not run: the drag line and its label, the free hand warning (Foundry's notice, with the system's text), the AP + and − box, the Vigor box by the token, the sheet's AP and Escalation cell, the Font Awesome icons.
- Hearthward's Boon uses the Empowered picture. The roll window hides its two other folded groups. The Reaction clock starts at 4 seconds, not 1 minute.
- The callout card and the roll animation's bar stand inside the crop; in Foundry their place follows the HUD.

## Choices made

- The window opens on Partial automation. Picking a level sets all 12 switches again, also the ones changed by hand.
- Skip unanswered Reactions is greyed while Offer Reactions is off, and doesn't count as a change then.
- The Trigger callouts hint says "a card above the HUD": the setting's hint today says the left edge, and `triggerfx.mjs` puts it above the HUD.
- The Hit and collision sounds hint adds that Off also silences the roll sounds and the chime, as `rollaudio.mjs` does.
- The loops stay dark on the light theme.

## Decided

- **Layout A** (Lucas, 2026-12-31: "A"). The HUD's heart and brain beside the bar: built in the system, v0.1.48.

## To decide

- Three switches have a setting today (`autoApplyDamage`, `reactionTimerOn`, `enforceHands`); the other nine need one, and a way to turn their automation off. Which come first?
- The level a new world starts on, if the GM presses Later. Today's defaults are Damage on, Free hand on, Skip off: none of the three levels.
- Does a second GM see the Table step, or only the first one to finish it?
- "Full automation" in the settings window's Quick setup: should it become these three levels?
