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

## Run 1: The live runner

Setup: A new, empty world of v0.1.91 or later, as the GM, with nobody else connected and no fight begun. Dice So Nice may be on or off.

### live-run · v0.1.91 · The 8 parts that are left: the journal, Foundry's windows on Light, and Heat Haze's Cover
Do: Load the new world and wait.
Expect: The first sign in window opens by itself about 2 seconds after the world is ready.
Do: Press Next, then Finish, and press F5.
Expect: It doesn't open again.
Do: Make a Script macro with the text of `foundry/live-tests/macro.js`, run it and press "Rodar tudo". Leave the window on the screen and the mouse off the map until it stops.
Expect: It goes through its parts by itself in its own scene and puts everything back at the end. After an F5 in the middle, run it again: it puts things back first.
Do: Answer its questions, each with the thing on the screen.
Expect: One question: the journal beside Aveline's sheet in Classic. Its list of pages is a plain dark brown, a little see-through, with a bronze seam.
Do: Press "Copiar relatório" and paste it to Claude.
Expect: A line for each part. What is red goes to Claude.
Rev: 4

## With players
