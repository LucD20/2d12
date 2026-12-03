# To test in Foundry: the running list

The one list of what Lucas tries in Foundry (since v0.0.425; it replaced the per-version "TO TEST" sections of foundry-backlog.md, which stay as
history). **Foundry shows it:** turn on the world setting **Test checklist** (GM): a bar shows one test at a time (Shift+K shows or hides it),
Pass / Fail / Skip; a Fail asks what happened and keeps the console's errors; the bar's List has every test and **Copy report** (paste it to
Claude). The answers are saved in the world.

**How Claude keeps it** (`foundry/twod12/tools/build-checklist.mjs` builds `foundry/twod12/checklist.json` from this file; t268 fails when they
differ):
- `## Group` = where you meet it in play. `### id · vX · Title`, then `Do:` and `Expect:` (a field can go on over several lines), and `Rev: N`
  when a test's text is rewritten so that it must be tried again (its old answer no longer counts).
- A new version adds its tests here (in the group where they are met), rewrites a test it changes (Rev + 1) and deletes a test it replaces.
- A test Lucas reports as passed is deleted from here in the next version (the report's PASS line); a failed one stays until its fix (Rev + 1).
- Only what the automated tests can't see: how it looks, how it feels, Foundry itself. v0.0.387 to v0.0.406 are not here: Lucas tested them at
  the merge ("All works except momentum").
- **Each test's Do names the creature to test it with** (Lucas, 2026-11-18: "When asking for an action on the checklist, write which PC has it").
- The names: the compendium's PCs Aveline (Paladin, Smite), Durgan (Paladin, Lay On Hands), Sylwen (Archer, Quick Shots), Kaela (Sorcerer, Fire Bloodline, since v0.0.604;
  she was the Strafe Archer); the NPCs Goblin Sneak, Orc Warrior, Grave Wisp, Ogre Chieftain.

## The Test checklist

### checklist-long-note · v0.0.636 · A long note keeps the checklist usable
Rev: 1
Do: Fail any test and paste a long text as its note (a few screens of the console); then move through the checklist bar and open its List.
Expect: The bar shows the note's start with "… (N more characters, in the report)" and never grows past the screen (its body scrolls); every button still works. Copy report has the whole note.

## The map

### nudge-under-tooltip · v0.0.636 · The "Mark fell" signs step aside on hover
Rev: 1
Do: With **Aveline (level 1)** Judging an Orc Warrior beside a second one, bring the Judged one Down so her token shows the "Mark fell" sign; hover Aveline's token, then the other Orc Warrior's.
Expect: While a token is hovered, Aveline's sign fades (gone over her own token) and the token's hover text and bars read clearly; it comes back when the mouse leaves. The gold ring stays.

## Characters and sheets

### pcs-level1 · v0.0.635 · The four level 1 PCs
Rev: 3
Do: In a new world, open the PCs compendium; import **Aveline (level 1)**, **Durgan (level 1)**, **Sylwen (level 1)** and **Kaela (level 1)** and open each sheet; drag one onto a scene.
Expect: Only these four PCs. Aveline has Binding Light and Shield of Faith (Appeal 2); Durgan has Lay On Hands and Rebuke (Mind 2); Sylwen has Quick Shots, Slip Away, the Recurve Bow with Circling Shot, and a Dagger; **Kaela has Blood Bloom, Fire Bolt and Cinder Stride only (no Heartfire, no Burning Ground), Mind 2 and Instinct 2, and Resolve 27 above Vigor 14**. Each sheet opens without an error, the token shows the PC's portrait and first name, and the HUD lists the Actions.

## Hiding

## The HUD

## Starting a combat

### judge-start-free-map · v0.0.635 · The start of the encounter: the stack, then Judge in the Situational tab
Rev: 3
Do: Put **Aveline (level 1)**, **Durgan (level 1)** and two Orc Warriors on a scene and start the combat. As the GM, drag Durgan's row above Aveline's in the "Start of the Encounter" card, then click Resolve; while Durgan's question waits, click and target tokens on the map; answer it, then Aveline's.
Expect: The card's rows are one line each: a small round portrait, the name, Judge 0 AP and the card button (no portrait filling the row). The drag changes the order. On Resolve, only Durgan's Situational tab asks "Judge · Start of the encounter · 0 AP: Which creature?"; Aveline's opens only after Durgan answers (or skips). Selecting and targeting tokens works while a question waits; each picture picked is Judged; the card ticks each row and ends with the first turn's name.

## The roll dialog

## Chat cards

## Conditions and their Tiers

### hindered-ends-line · v0.0.635 · A condition's hover card says when it ends
Rev: 2
Do: Make an Orc Warrior Hindered (EoT) with **Sylwen**'s Quick Shots (3 AP), then hover its Hindered in the Effect dock.
Expect: The text reads "Your Speed is halved, rounded down." (no "floor(speed÷2)", no "Lasts until removed"); its Ends line reads "At the end of the turn (EoT)".

## Movement

## Reactions and Judge

### rejudge-situational · v0.0.638 · A Down is one stack: Dying Flare and Judge together
Rev: 6
Do: With **Aveline (level 1)** Judging a Grave Wisp, beside **Sylwen** and two Orc Warriors, bring the Grave Wisp Down. Keep the console (F12) open and type `markedDown` in its filter box.
Expect: **One** Reactions window, its header "Reactions · Grave Wisp goes Down", with one line each for the wisp's **Dying Flare** and Aveline's **Judge (0R)**, listed in the turn order with Use / Pass (no second window after the first). Use both: numbers 1 and 2 and the GM's grips appear, then Resolve; they resolve in that order. Judge: her Situational tab asks "Judge · Mark fell · 0R: Which creature?" with only the Orc Warriors standing; the one picked is Judged as a Reaction. Pass instead: the "Mark fell" sign over her token goes. If it fails, write only the console's "[twod12 markedDown]" line in the note.

### stack-order-list · v0.0.638 · The Reactions window is an order list
Rev: 1
Do: Move an Orc Warrior past **Sylwen (level 1)** and **Durgan (level 1)** so both are offered a Reaction (Durgan's Rebuke and one of Sylwen's). Answer one with Use and the other with Use; then, as the GM, drag the second line above the first, and click Resolve. Repeat with one Use and one Pass.
Expect: A small window: a header with "Reactions", the event as text ("Orc Warrior moves N sq.") and, when the auto-skip setting is on, the time as plain numbers (a click pauses it). One line per Reaction: portrait, the Reaction's name, the creature, its cost, then Use / Pass or "Used". Before everyone answers there is no Resolve; then numbers 1, 2 (1 resolves first) and grips (GM only), "1 resolves first" and Resolve. The drag swaps the numbers and the map's pins (1, 2 from the first to resolve). With one Use and one Pass, the used one resolves at once and the passed line stays dimmed with no number until it closes. The timer, if it runs out, only skips the lines not answered: with two used it still waits for Resolve.

### stack-interrupt-under · v0.0.638 · An Interrupt goes under the Reaction it answers
Rev: 1
Do: **Aveline (level 1)** Judges an Orc Warrior; bring it to Bloodied, then hit it again with **Sylwen (level 1)** so its Blood for Blood is offered (and any other Trigger, e.g. a second creature's). Use Blood for Blood; when it resolves, make its Strike against Sylwen from its card (Advance, then the Strike, then its damage); Aveline's Shield of Faith is offered as an Interrupt.
Expect: While Blood for Blood's line resolves it reads "Its damage next" and the footer "Resolving 1 of N: waits on its damage" with the GM's **Continue**. Shield of Faith appears **indented under Blood for Blood**, with "Sylwen would take N" above it and its Use / Pass; the footer reads "waits on the Interrupt" and the GM's button Skip. Use it: it resolves first, the Strike's damage lands (halved or reduced as the card says), then the stack goes on to the next line by itself. When all is done, the record under the damage card is numbered, Shield of Faith indented under Blood for Blood. If Blood for Blood is the only Reaction, the stack closes at once instead (there is nothing after it to wait for) and Shield of Faith opens its own window as before.

## Areas, light and Cover

## Ending an encounter and resting

## The Encounter Log

## Windows

