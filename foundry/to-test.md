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
  she was the Strafe Archer), Tobin (Scoundrel, Get Under Its Skin and Heckle, since v0.0.678); the NPCs Goblin Sneak, Orc Warrior, Grave Wisp, Ogre Chieftain.

## The Test checklist

### fail-snapshot · v0.0.701 · A Fail keeps a Debug Snapshot
Do: Fail any test on this bar (Skip it back afterward if it passed) and write a word; open the List and Copy report.
Expect: The pasted report has the failed test with a Debug Snapshot attached under it (recent [twod12 ...] trace lines), not only the console's errors.

## The map

## Characters and sheets

### npc-typed-mods · v0.0.706 · A typed NPC adds its Arms and Power to its attacks
Do: As GM, make an NPC in the NPC Builder with its Arms and Power typed in (not from a role), give it a weapon, then attack **Durgan (level 1)** with it. Open its weapon's sheet too.
Expect: The roll and the weapon's preview add its Arms (or Power) and Signature Modifiers, not +0.

### folk-gold · v0.0.703 · Stone Blood, Light Step and Never the Same Way Twice run
Do: In a combat: damage **Durgan (level 1)** until he is Bloodied. **Sylwen (level 1)** uses Light Step and Advances through Difficult Terrain past an **Orc Warrior**. **Kaela (level 1)** uses Never the Same Way Twice, then an Action next to an Orc Warrior that would offer it a Reaction.
Expect: Durgan is offered Stone Blood (0R) and its card gives Guard 6 on a click. Sylwen's Advance costs no extra for the Difficult Terrain and offers the Orc no Reaction. Kaela's next Action offers the Orc no Reaction; the one after it does.

## Hiding

### hide-drag · v0.0.701 · A drag that isn't a Sneak ends Hide
Do: **Sylwen (level 1)** Hides, then is dragged a few squares (not with Sneak); Hide again, then Sneak.
Expect: The plain drag ends her Hidden; the Sneak keeps it.

## The HUD

### roll-anim · v0.0.708 · The 2d12 roll animation starts from the dice and waits for them
Do: In a new world with Dice So Nice installed, reload once. In a combat, **Sylwen (level 1)** uses Quick Shots on an **Orc Warrior**; **Aveline (level 1)** makes a Save; roll Initiative for one creature in the Initiative window. Then turn off the client setting "2d12 Roll Animation" and roll again.
Expect: Dice So Nice and Quick Insert are on after the one reload. Each number leaves its own 3D die where it lands (not the screen's center), only after the dice stop, into a tally bar above the HUD (not over it); the Boons and Banes feed in, the total takes the Tier's color, the chat card waits for it; a click or Space skips it. The Initiative window rolls with no error. With the setting off, no tally bar.

### explode-seq · v0.0.700 · Exploding 12s roll one after another
Do: With Dice So Nice, roll **Tobin (level 1)**'s Dagger attacks until a die shows 12.
Expect: The 12 lands, flips to 11 in the tally bar, then one more d12 is thrown on its own and added; a second 12 chains again.

### damage-slam · v0.0.705 · The damage dice roll once and slam into their tiles
Do: **Kaela (level 1)** hits an **Orc Warrior** with Heartfire and clicks the damage button; then **Tobin (level 1)** hits one with the Dagger and clicks its damage.
Expect: The damage dice are thrown once (not twice); a tile per pool and damage type above the HUD, each die slams into its tile's count, an exploding die flashes gold, the flat Modifier is added last.

### sounds · v0.0.700 · The Steel and Leather sounds
Do: Play the rolls above with the sound up, then lower Foundry's Interface volume, then turn off the combat sounds setting.
Expect: Rim clicks for dice and Boons, low thuds for Banes and slams, an iron strike for Favored, Doomed, an Exploding 12 and a Critical; no synth or cymbal. They follow the Interface volume and stop with the setting off.

### trigger-callouts · v0.0.699 · Trigger callouts and token pings
Do: In a combat, **Tobin (level 1)** Heckles the **Ogre Chieftain**'s Crushing Grip; damage an **Orc Warrior** until it is Bloodied. Then turn off the client setting "Tactical Trigger Callouts & Token Pings" and do it again.
Expect: A card slides in on the left edge (Heckle's icon, one-line name, a short summary from the card) with a ping on Tobin's token and a dashed line to the Ogre; Bloodied gets its own. Nothing shows with the setting off. If a callout's text reads wrong or crowds the screen, Fail and say which.

## Starting a combat

### encounter-builder · v0.0.702 · The Encounter Builder
Do: As GM, click Builder on the Combat Tracker; add the four level 1 PCs and three **Orc Warrior**s and two **Grave Wisp**s; change the party to 3.
Expect: A window in the system's style gives the Encounter Score and its band (Chapter 14), the same as the tracker shows for that fight, and it changes with the party's size.

## The roll dialog

### routine-check · v0.0.702 · Routine (Tier 2) and the Lead Check
Do: **Sylwen (level 1)** rolls a Survival check at a DC her 11 + total meets, then at one it doesn't. As GM, type `game.twod12.leadCheck()` in the console and ask for a Perception Lead Check, then a Group Check.
Expect: A Routine button shows only when 11 + her total meets the DC (and she isn't Doomed) and gives Tier 2 without a roll. The Lead / Group Check window names the PC with the highest total and posts a clickable check card in the system's style.

## Conditions and their Tiers

### prone-melee · v0.0.698 · Prone gives your own [Melee] Actions 1 Field Bane
Do: Make **Tobin (level 1)** Prone and attack an **Orc Warrior** with the Dagger; then an Orc Warrior attacks Tobin.
Expect: Tobin's roll has 1 Field Bane from Prone; the Orc's melee attack against him has 1 Field Boon, as before.

### imperiled · v0.0.701 · Imperiled Dooms all Rolls and slows the turn after
Do: Make **Durgan (level 1)** Imperiled; roll an attack and a Save; start and end his turn.
Expect: Both rolls are Doomed. At the start of his turn he stops being Imperiled; at the end of that turn he regains 1 AP less (Slowed 1 shown).

### unconscious · v0.0.702 · Going Unconscious drops Prone and the weapons
Do: Give **Tobin (level 1)** Nonlethal damage to half his Health Pool; then advance the world time by 2 hours.
Expect: Unconscious adds Prone and unequips the Dagger, with a chat notice in the system's style. Each hour he recovers a third of his pool while not Dying.

## Movement

### large-area · v0.0.704 · A Large creature's area fits its space and goes around Difficult Terrain
Do: As GM, in a combat, place the **Ogre Chieftain** (Large) above a 1-square gap between walls, then beside a strip of Difficult Terrain 1 square wide under only one of its columns; drag it (and Advance) each time. Then drag it to a square past a patch of Difficult Terrain that a clear path of the same length or shorter goes around.
Expect: The area never goes down the 1-square gap; over the strip, the area is 1 square shorter, as if all of it were Difficult. Past the patch, the route takes the clear path when it is no dearer (v0.0.704; Lucas on v0.0.702: "it doesnt go around difficult terrain if it would be a faster route"). If it still wades through, Fail and say where.
Rev: 2

### tumble-bloodied · v0.0.709 · Tumble through a Bloodied enemy costs a normal square
Do: In a combat, damage an **Orc Warrior** until it is Bloodied. **Tobin (level 1)** uses Tumble (1 AP) and drags through the Orc's space; then through an unhurt Orc Warrior's space diagonally; then an ordinary Advance through the Bloodied Orc.
Expect: The Tumble pays 1 square for the Bloodied Orc's space (not 2), and the diagonal follows the usual 1, 2 count. The plain Advance still pays 2 for the Bloodied Orc's space. The Tumble card reads "counts as a normal square for you (its terrain still counts, and diagonals count as usual)".

## Reactions and Judge

### df-after-roll · v0.0.711 · Dirty Fighting is a button on the card, after the roll
Do: In a combat, **Tobin (level 1, Cheap Distraction)** attacks an **Orc Warrior** with the Dagger while flanking it (a Boon that counts). Look at the roll window, then the card; click "+ Dirty Fighting". Attack again the same round. Next round, attack with no Boon. Then attack two Orc Warriors at once with a Boon (if an Action allows it, or retarget the card to two).
Expect: The roll window shows Dirty Fighting as a note ("Chosen after the roll"), not a tick box. The card shows "+ Dirty Fighting" as an outline the height of Damage, just left of it: on Damage's row when it fits, otherwise both drop under the target's name as a pair with Damage in the right corner (nothing cut or wrapped, in the chat and popped out). The button rolls the damage with [R] 1d4! Ps per Boon; the line goes. The second attack that round has no button. With no Boon, no button. Plain Damage leaves it unused (the next attack still offers it). If it looks off anywhere, Fail and say where.
Rev: 2

## Areas, light and Cover

## Ending an encounter and resting

### rough-rest · v0.0.702 · The Rough Rest
Do: Damage **Durgan (level 1)**, spend 2 of his Rally Points, give him a Wound; click Rest on his sheet and pick Rough Rest.
Expect: The pick window offers Sleep, Rough Rest and Rest; Rough Rest removes the damage, brings Rally Points back up to half his maximum (rounded down), keeps the Wound, and posts a card in the system's style.

### mastery-player · v0.0.702 · A player picks their own Mastery
Do: With a player logged in as **Sylwen (level 1)**, win a Normal or harder encounter where she used both the Recurve Bow and the Dagger.
Expect: The pick of which weapon gets +1 Mastery opens on the player's screen, not the GM's.

## The Encounter Log

### enclog-positions · v0.0.712 · The log writes squares, and every creature's square each round
Do: As GM, start a combat with **Durgan (level 1)** and the **Ogre Chieftain** (Large). On Durgan's turn drag him 3 squares, then 2 more; click Undo movement once; drag him 1 square. Push the Ogre or a goblin with **Durgan**'s Shove. Go to round 2. Open the Encounter Log and Copy the report.
Expect: Round 1 and round 2 each open with "Positions: ..." naming every creature's square (the Ogre as two corners, like "F6-G7"). Durgan's line reads one Advance with its squares, "Advance 4 (C3 to F3)", from where he started to where he ended; the undone piece is struck (shown under Removed) and not counted. The Shove's line ends with its squares. In the report, a drag in pieces is one Advance line (playtest 28's "five Advances").

## Windows

### popout · v0.0.702 · Popped-out windows keep the system's look and buttons
Do: Pop out the chat log and **Tobin (level 1)**'s sheet; click a damage button and a condition chip in a chat card there.
Expect: The popped-out windows have the system's styling, and the buttons and chips work as in the main window.

### hotbar · v0.0.702 · Drag to the hotbar
Do: Drag **Tobin (level 1)**'s Needling Word, his Dagger and the Prone condition to the hotbar; click each.
Expect: Each makes a macro; Needling Word and the Dagger are used as from the sheet; Prone toggles on Tobin's token.

