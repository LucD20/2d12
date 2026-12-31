# To test in Foundry: the running list

The one list of what Lucas looks at in Foundry. **Foundry shows it:** the world setting **Test checklist** (GM) puts up a bar with one run at a
time (Shift+K shows or hides it): the test's Setup, then its numbered steps, each Do with its own Expect under it; Pass / Fail / Skip. A Fail asks
what happened and keeps the console's errors; the bar's List has every run, the watch list and **Copy report** (paste it to Claude). The answers
are saved in the world.

**Short runs (since v0.0.949; Lucas, 2026-12-23: "100+ is quite a bit at once", then "Short runs"; why: `checklist-plan.md`).** A new check goes to
the first of these that fits:
1. **Code:** a number, a list, a wording, a refusal, what a window's HTML says. Write its headless test in `twod12/tools/tests/checklist/` (README
   there) and its text in `tested-by-code.md`; t637 runs them all before every release. It never reaches this list.
2. **A run** (`## Run N: name`, then the run's own `Setup:`): a fix of something Lucas reported, a new thing that would stop a playtest, or a look
   only he can judge. Put it in the run whose setup it shares. **At most 3 runs of 12 tests;** `build-checklist.mjs` refuses more. When they are
   full, move the least risky test to Watch, or wait.
3. **Watch** (`## Watch: who`): what shows itself when that creature acts in a playtest. The bar never asks about it: Lucas opens it from the List
   and reports only what looks wrong. **Claude closes it:** after a playtest where that creature did it and Lucas reported nothing about it,
   delete the test and say so in the review.
4. **With players** (`## With players`): what needs a second client or Dice So Nice; for a day when someone is connected.

**How Claude keeps it** (`foundry/twod12/tools/build-checklist.mjs` builds `foundry/twod12/checklist.json` from this file; t268 fails when they
differ):
- **Stage run** places the creatures that the run's `Setup:` names in bold; **Stage** does it for one test. Bold compendium names in `Setup:` and
  `Do:` are links in Foundry.
- `### id · vX · Title`, then (since v0.0.947; Lucas, 2026-12-23: "in order like 'Do X, expect Y; Do Z, expect B'"):
  - `Setup:` (optional, one): who and what to have ready, a theme or a look to repeat the steps in, the console line to paste if it fails.
  - `Do:` and right under it its own `Expect:`; then the next `Do:` and its `Expect:`. One `Do:` is one thing to try, and its `Expect:` says only
    what that Do shows. A Do with nothing to look at belongs in Setup or in the next Do. Foundry numbers the steps.
  - `Rev: N` last, when a test's text is rewritten so that it must be tried again (its old answer no longer counts). Splitting a test into steps
    without changing what it checks keeps its Rev and its answer.
  - `build-checklist.mjs` refuses a Do without its Expect, a Do over 45 words, an Expect over 60 and a test of more than 8 steps.
- A test Lucas reports as passed is deleted from here in the next version (the report's PASS line); a failed one stays until its fix (Rev + 1).
- Only what the automated tests can't see: how it looks, how it feels, Foundry itself.
- **Each test's Setup or Do names the creature to test it with** (Lucas, 2026-11-18: "When asking for an action on the checklist, write which PC has it").
- The names: the compendium's PCs Aveline (Paladin, Smite), Durgan (Paladin, Lay On Hands), Sylwen (Archer, Quick Shots), Kaela (Sorcerer, Fire Bloodline, since v0.0.604;
  she was the Strafe Archer), Tobin (Scoundrel, Get Under Its Skin and Heckle, since v0.0.678), Party 1 (since v0.0.786, armor since v0.0.893: Durnik Hearthguard, Paladin;
  Thaugrim, Weaponmaster (was the Fighter until v0.0.936); Tirza, Witch; Ragde, Kineticist), and all nine at level 2 since v0.1.57 ("Aveline (level 2)"); the NPCs Goblin Sneak, Orc Warrior, Grave Wisp, Ogre Chieftain, and since v0.0.836 the Ash Cult (Ash Acolyte, Ash Priest, Pyre Guard, Ash Templar) and the Wolf.

## Run 1: First sign in

Setup: Any world, loaded with this version as the GM.

### first-sign-in · v0.1.52 · The first sign in window
Do: Load the world.
Expect: The window opens by itself about 2 seconds after the world is ready, after any question about updating the sheets. The three loops play. The level picked fits your present settings.
Do: Switch AP off, then Movement off.
Expect: The example at the right changes to that switch, on its Off side. "2 changed" shows above the list.
Do: Press Next, pick Classic, then play each sound.
Expect: The whole interface turns Classic at once, and each Play button is heard.
Do: Press Finish and load the world again.
Expect: It doesn't open. 2d12 Settings shows what you picked.
Do: In a fight, use an Action, then drag a token through an enemy's space.
Expect: The Action takes no AP. The drag goes through and spends nothing.

### conditions-by-hand · v0.1.52 · Conditions, Bloodied and Down by hand
Setup: **Aveline (level 1)** and an **Orc Warrior** in a fight. In 2d12 Settings, switch off "Conditions and Effects" and "Bloodied, Strained and Down".
Do: Hit the Orc Warrior with Thwart Cut and apply the damage.
Expect: The orc has no Pressed. Under the card: "Orc Warrior: Pressed 2".
Do: Click that "Pressed 2" twice.
Expect: The orc is Pressed 2, once. The line shows a check.
Do: Deal the orc damage past its Vigor, then past its whole Health Pool.
Expect: No Bloodied, no skull, no Down window.
Do: Set Bloodied from the token's palette.
Expect: The token, the sheet and the HUD say Bloodied.
Do: Switch "Bloodied, Strained and Down" on again.
Expect: The orc's sheet and HUD say Down, from the damage it has.

### turns-by-hand · v0.1.54 · Turns, Escalation and areas by hand
Setup: **Kaela (level 1)**, **Tobin (level 1)** and an **Orc Warrior** in a fight, in round 1. In 2d12 Settings, switch off "Boons and Banes", "Turn start and end", "Escalation" and "Auras and Zones".
Do: Give Kaela Lingering and Pressed 2 until the end of her turn, then end her turn.
Expect: Her End of Turn card has a line: "Kaela: Lingering, Pressed 2 ends". Each click does its part and shows a check.
Do: Go to round 2 and click the line.
Expect: "Round 2: Escalation +1". The click raises everyone by 1.
Do: Use Tobin's Hearthward, then walk Kaela in and out.
Expect: One line names her. The click gives the Effect, and it stays when she leaves.
Do: Attack the orc with a flanking ally.
Expect: Flanking is in the roll window, not ticked.

## Run 2: Vigor, Resolve and Grit

Setup: **Durgan (level 1)**, a **Goblin Sneak**, an **Orc Warrior** and an **Ash Priest** on a map, in a fight.

### grit-bars · v0.1.75 · The bars on the map, the HUD and the sheet
Do: Look at the tokens, zoomed in and out, in Modern and then in Classic.
Expect: On the token: red and blue bars over a green one, inside its lower edge, easy to read, with no symbols. In the HUD and on the sheet: numbers and no names, the heart and the anvil at the left, the brain at the right. The bars change with the look.
Do: Deal the orc 10 Vigor damage from its Token HUD (type -10 in the red box).
Expect: The red part shrinks from right to left with a pale trail. The Turn order and the HUD follow. Nothing jumps.
Do: Deal it 15 more Vigor damage.
Expect: On the token the red side is empty, with a bronze line before the blue. In the HUD the bar cracks and the heart breaks; Grit turns brighter and starts to go down. The ribbon says Bloodied.
Do: Hold Shift and click the red box on the orc's sheet with the right button, a few times.
Expect: Violet stripes grow over Grit's line from the right, on the token too. You still see how much Grit is left.
Do: Give Durgan three conditions, place him alone, select him, then move him beside the orc and select nothing.
Expect: Selected, his discs are over the orange frame and the bars. Beside the orc, no disc covers the orc's picture.
Do: Open Durgan's sheet, pop it out, click a bar, then right-click it.
Expect: The same bars in the new window. A click heals 1, a right-click deals 1. Nothing happens on a right-click on Grit.
Rev: 4

### breaking-point · v0.1.58 · The first time Bloodied or Strained
Do: Hit Durgan with an attack that takes his Vigor to 0.
Expect: One line says this is a Breaking Point and offers Prone. Clicked twice, he is Prone, once. The heart on his sheet breaks.
Do: Heal him to full and take his Vigor to 0 again.
Expect: No second line in this fight. The heart stayed broken while his Vigor was full.
Do: Heal him to full and end the encounter.
Expect: The heart is whole again.
Rev: 2

### grit-heal · v0.1.76 · Healing
Do: Open Aveline's sheet in Modern and then in Classic.
Expect: Her Rally Points are green coins with a plus, a spent one is an empty place, and the line doesn't break in two.
Do: With Durgan Bloodied and missing Grit, use a Rally Point.
Expect: The window shows Grit filling first, then Vigor and Resolve with "Change the split". The chat says how much went to each. The coin about to be spent has a bronze edge.
Rev: 2

## Run 3: Foundry's interface

Setup: Any world with a scene and a few chat messages, as the GM.

### core-ui-modern · v0.1.74 · Foundry's interface in Modern
Setup: Look on Modern, Foundry's color schemes on Dark.
Do: Look at the scene controls, the scenes, the players, the hotbar and the sidebar's tabs.
Expect: Warm dark panels, thin borders, the ones that are on solid bronze with a light icon, easy to tell even while the bars are faded. Nothing blue-black, orange or out of place.
Do: Type a line in the chat, whisper one, and roll `/r 2d12`.
Expect: Dark cards like the system's own, not parchment. The name, the time and the result are easy to read.
Do: Open Configure Settings, a journal page and Configure Scene.
Expect: The head has a bronze line. The fields, tick boxes, sliders and tabs are easy to read. In the list at the left only the chosen row is filled. Only the Save button is filled.
Do: Open **Aveline (level 1)** and 2d12 Settings beside them.
Expect: Both look as they did in v0.1.59.

### core-ui-classic · v0.1.69 · Foundry's interface in Classic
Setup: Look on Classic, Foundry's color schemes on Dark.
Do: Look at the same bars, then open Configure Settings and a journal page.
Expect: Bronze and leather like the sheet's, on Foundry's bars and windows too. The page itself stays easy to read.
Do: Right-click an actor in the sidebar and hover a few entries.
Expect: The menu has the same paint, and the entry under the mouse stands out.
Do: Look at the players' box over the HUD, and at the writing tools over the chat's message box ("Format").
Expect: The box has a bronze edge, the tools a leather strap. Nothing grey or purple. If the box is still grey, paste what `game.twod12.coreUi()` prints.
Do: Close the sidebar, then open the Actors tab.
Expect: No bronze line at the screen's edge while it is closed; one beside the list of actors.

### core-ui-switch · v0.1.60 · Light, and the switch
Do: Set both of Foundry's color schemes to Light and look at each part in both looks.
Expect: Light panels with dark words everywhere, the chat's messages too.
Do: Switch "Style Foundry's interface" off in 2d12 Settings, World tools.
Expect: Foundry's own look is back at once, the messages in parchment too. The 2d12 sheets and cards keep theirs.

## With players
