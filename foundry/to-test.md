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
  Thaugrim, Weaponmaster (was the Fighter until v0.0.936); Tirza, Witch; Ragde, Kineticist); the NPCs Goblin Sneak, Orc Warrior, Grave Wisp, Ogre Chieftain, and since v0.0.836 the Ash Cult (Ash Acolyte, Ash Priest, Pyre Guard, Ash Templar) and the Wolf.

## Run 1: The live runner
Setup: A new, empty world of this version: only you connected, no other tab of it open, no fight begun. Dice So Nice on, if you use it. Make a Script macro with the text of `foundry/live-tests/macro.js`.

### live-run · v0.1.26 · What the second run left, by itself
Do: Run the macro and press "Rodar tudo". Keep this tab in front until it stops.
Expect: About 3 minutes, in its own scene: the 18 parts left, and 7 that passed whose code changed since. It puts everything back at the end.
Do: Answer its questions, each with the thing on the screen.
Expect: 2 questions: the words over the tokens while the map moves, and the two round condition icons with their pictures.
Do: Press "Copiar relatório" and paste it to Claude.
Expect: A line for each test. What is red goes to Claude; every id with no red is done.
Rev: 3

## With players

### live-run-player · v0.1.26 · The live runner's parts for a second screen
Setup: The same world and macro. Make a user with the role Player and log it in from another browser or a private window. Keep the GM's tab in front.
Do: Run the macro, press "Com jogador" and do what it asks on each screen.
Expect: 17 short parts. The report has a line for each, to paste to Claude.
