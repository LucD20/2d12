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

## The map

### canvas-labels · v0.0.725 · Condition plates and lines over Area effects
Do: Place a burning Area (**Kaela (level 1)**'s fire Area, or any Zone with particles) over an **Orc Warrior**; turn on Show Conditions and Show Flanking in the 2d12 Tools drawer; give the Orc Prone.
Expect: The Orc's "Prone" plate under its token, and the Flanking / Line of Effect lines and their plates, draw over the Area's fill and particles; the plate follows the token as it moves and goes when the token is deleted.

## Characters and sheets

### stat-breakdown-and-armor-audit · v0.0.724 · Option A stat colors/breakdown popover, canonical Raised Shield & Armor Reactions
Do: On **Durgan (level 1)** (wearing **Gothic Harness** and wielding **Round Shield**), click Update Basic Actions, use **Raise Shield**, and click AD and Speed on both his sheet and Token HUD. Take off **Gothic Harness** and check **Steel Rebound**. Have an **Orc Warrior** hit **Durgan (level 1)** (with **Gothic Harness** worn) with a Melee Strike, and roll a Tier 1/2 Strike against **Sylwen (level 1)** (wearing **Buff Coat**).
Expect: **Raised Shield 1** appears as a real Effect (editable on click); AD shows **15** in muted green and Speed shows **3** in muted red on BOTH Sheet and Token HUD (no yellow); clicking either stat opens the breakdown popover (`Base: 14`, `Raised Shield: +1`, `Total: 15`; `Base: 4`, `Gothic Harness: −1`, `Total: 3`); unworn **Gothic Harness** fades **Steel Rebound**; **Steel Rebound** triggers on Melee Strike hits and **Slip Aside** triggers on Tier 1/2 Strikes with a clickable Evade 1 chip.

### gear-knives-armor-shields · v0.0.723 · Armor, Shields, Basic Actions 5-col, Raise Shield, Noisy & Encounter Builder fixes
Rev: 3
Do: Import fresh **Durgan (level 1)** from Player Characters. Check his AD, his Build tab, and his Basic Actions grid. Use **Demoralize** on an **Orc Warrior**, then roll a Stealth check. Drop a **Round Shield** on **Durgan (level 1)**, wield it with his **Arming Sword**, and open/use **Raise Shield** (then unwield it). Damage a **Goblin Sneak** to 0 HP. Open the Encounter Builder (4 PCs) and add 1 Elite + 2 Standards (Deadly).
Expect: **Durgan (level 1)** has **14 AD** (and +1 Steadiness from Gothic Harness); **Steel Rebound** is in Actions only (not in Build); Basic Actions show **5 columns** matching the HUD; **Demoralize** has NO Gothic Harness Bane while **Stealth** gets 1 Bane; **Raise Shield** shows NO Slash/Pierce toggle, creates a 1-round **Raised Shield (+1 AD)** effect raising AD to 15, and ends when unwielded; dropping the **Goblin Sneak** to 0 HP plays no impact sound; the **Encounter Builder** needle moves cleanly into the **Deadly** segment as soon as the score crosses 55.

### folk-gold · v0.0.703 · Stone Blood, Light Step and Never the Same Way Twice run
Do: In a combat: damage **Durgan (level 1)** until he is Bloodied. **Sylwen (level 1)** uses Light Step and Advances through Difficult Terrain past an **Orc Warrior**. **Kaela (level 1)** uses Never the Same Way Twice, then an Action next to an Orc Warrior that would offer it a Reaction.
Expect: Durgan is offered Stone Blood (0R) and its card gives Guard 6 on a click. Sylwen's Advance costs no extra for the Difficult Terrain and offers the Orc no Reaction. Kaela's next Action offers the Orc no Reaction; the one after it does.

## Hiding

### hide-drag · v0.0.701 · A drag that isn't a Sneak ends Hide
Do: **Sylwen (level 1)** Hides, then is dragged a few squares (not with Sneak); Hide again, then Sneak.
Expect: The plain drag ends her Hidden; the Sneak keeps it.

## The HUD

### hud-your-roll-sep · v0.0.713 · Action card "Your roll" separates labels
Do: Select **Tobin (level 1)** (the second Tobin with Take the Opening) and click **Take the Opening** on the HUD to open its card.
Expect: The "Your roll" line separates Arms +2, Take the Opening, and Dirty Fighting with middots and spacing instead of pasting them together.

### trigger-feed-place · v0.0.725 · Trigger callouts sit above the HUD
Do: With **Durgan (level 1)** selected, trigger a callout (**Shield of Faith**, or make him Bloodied).
Expect: The callouts stack upward from a small gap above the HUD's top edge (never over the HUD), their right edge lined up with the Situational column's right edge.

### batch-a-ui-stability · v0.0.726 · Buffed stats green, HUD popovers Escape & right-edge chrome clear
Do: On **Durgan (level 1)** with **Raised Shield** active, check AD on both his scrolled sheet and Token HUD (in Dark and Light themes); click AD, Surge, and `+N` Conditions on the HUD and press `Escape` each time; open the 2d12 Tools drawer and click outside it. In combat with **Aveline (level 1)** and an **Orc Warrior**, switch the sidebar off the Chat tab (floating Turn Dock) and trigger a Reaction while a Trigger callout fires.
Expect: Buffed AD renders in muted green (`15`) in both Dark and Light themes; clicking AD on a scrolled sheet opens the popover right next to AD; `Escape` closes HUD popovers and Action cards cleanly; clicking outside closes the 2d12 Tools drawer; the Reaction Stack, floating Turn Dock, and Trigger Feed stack cleanly without covering each other's buttons.

### batch-a-pixi-stability · v0.0.726 · Overlapping hits/slams keep camera and token art aligned
Do: Have **Aveline (level 1)** land a two-pool **Smite** (Vigor + Resolve) on an **Orc Warrior**, and Shove a **Goblin Sneak** into a wall while panning the canvas slightly.
Expect: Both tokens return to their exact resting scale and grid alignment with no camera pivot drift or snap-back.

### batch-b-motion-perf · v0.0.727 · Smooth pan with Reactions/Conditions/Light overlay & unified Reaction chime
Do: Put 3 conditions on **Orc Warrior** (with Condition discs on), turn on the **Light levels** overlay, trigger **Shield of Faith** on **Aveline (level 1)** so the Reaction arrow is live, then pan and zoom the canvas and hover tokens. Also toggle **Combat & roll sounds** off and trigger a Reaction.
Expect: Panning stays smooth without Reaction arrows flickering or Light levels stuttering on token hover; zooming rescales the Reaction pin cleanly; the bronze Reaction chime plays through the shared audio pipeline and mutes when **Combat & roll sounds** is off.

## Starting a combat

### encounter-builder · v0.0.725 · The Encounter Builder opens without a combat
Rev: 3
Do: As GM with no encounter on the scene, open the 2d12 Tools drawer and click Encounter Builder; close it, then open the Combat Tracker (no encounter) and click its Builder button. Add three **Orc Warrior**s and change Party (PCs) from 4 to 3.
Expect: The Builder opens from both places with no combat started; the score and band update as before.

### initiative-bookend · v0.0.725 · The Round card sits level with the waiting creatures; no Momentum pill
Rev: 2
Do: Start an encounter with **Aveline (level 1)**, **Tobin (level 1)** and an **Orc Warrior**; look at the strip on Aveline's turn and on Tobin's; look above the bottom HUD in and out of combat.
Expect: The left Round / Prev / Reset / End card starts at the same height as the waiting creatures' plates (not stretched down to the acting card's buttons). There is no Momentum pill above the HUD (Momentum is still set in the Combat Tracker before the combat).

### dmg-tick-sounds · v0.0.725 · Damage dice are heard as they land
Rev: 2
Do: Have **Tobin (level 1)** hit an **Orc Warrior** with his **Dirk** and roll damage (Dice So Nice and roll animations on; sound on).
Expect: Each damage die landing on its tile plays a short soft knock with a tick (Resolve higher than Vigor), an exploding die a double tick, the total a final knock; no heavy slam.

## The roll dialog

### routine-check · v0.0.713 · Routine (Tier 2) and the Lead Check
Rev: 2
Do: **Sylwen (level 1)** rolls a Survival check at a DC her 11 + total meets, then at one it doesn't. As GM, type `game.twod12.leadCheck()` in the console and ask for a Perception Lead Check, then a Group Check.
Expect: A Routine button shows only when 11 + her total meets the DC (and she isn't Doomed) and gives Tier 2 without a roll. `game.twod12.leadCheck()` opens the Lead / Group Check window, names the PC with the highest total, and posts a clickable check card in the system's style.

### dual-weapon-dialog · v0.0.725 · The Roll dialog with two weapons
Do: Have **Durgan (level 1)** hold his Arming Sword and Round Shield and open **Basic Attack** at an **Orc Warrior**.
Expect: The two-weapon block is a table: a column per weapon under its name and hand, rows Distance, Tier 1 to 3 and Your roll, each on one line; the off hand's "▼2 Off hand" is a small button under its column (click: crossed out, the column's Banes drop). Tier names still force a Tier.

## Conditions and their Tiers

### imperiled · v0.0.725 · Imperiled lasts until you leave the Deadly Hazard
Rev: 2
Do: Make **Durgan (level 1)** Imperiled; roll an attack and a Save; end his turn and start his next one; then move him one square.
Expect: Both rolls are Doomed and he is Vulnerable 3. Imperiled stays through the turn change (no "gets back to safety" line, no Slowed 1 at the end of his turn); it ends when he leaves his square (a chat line names it).

## Movement

### shove-follow · v0.0.725 · Shove's Follow goes in a straight line toward the Push's last square
Rev: 2
Do: Give **Durgan (level 1)** a Reach 2 weapon if you can (or use his own); **Shove** an **Orc Warrior** 2 squares; click "Follow (Advance 2)".
Expect: The Follow is a straight-line picker toward the Orc Warrior's new square (as Lay On Hands'); Durgan can stop on any legal square along that line, not only squares the Orc left. Shove's card reads "in a straight line toward the last square of the Push".

### tumble-bloodied · v0.0.709 · Tumble through a Bloodied enemy costs a normal square
Do: In a combat, damage an **Orc Warrior** until it is Bloodied. **Tobin (level 1)** uses Tumble (1 AP) and drags through the Orc's space; then through an unhurt Orc Warrior's space diagonally; then an ordinary Advance through the Bloodied Orc.
Expect: The Tumble pays 1 square for the Bloodied Orc's space (not 2), and the diagonal follows the usual 1, 2 count. The plain Advance still pays 2 for the Bloodied Orc's space. The Tumble card reads "counts as a normal square for you (its terrain still counts, and diagonals count as usual)".

## Reactions and Judge

### dying-flare-save · v0.0.715 · Dying Flare's Save card updates after rolling and dealing damage
Do: With **Tobin (level 1)** and **Durgan (level 1)** adjacent to a **Grave Wisp**, kill the Grave Wisp so **Dying Flare** triggers; roll Tobin's Save and click Damage while Durgan rolls.
Expect: Each rolled target updates to its Tier result and never reverts to "Roll" after Damage is posted.

## Areas, light and Cover

## Ending an encounter and resting

### mastery-player · v0.0.702 · A player picks their own Mastery
Do: With a player logged in as **Sylwen (level 1)**, win a Normal or harder encounter where she used both the Recurve Bow and the Dirk.
Expect: The pick of which weapon gets +1 Mastery opens on the player's screen, not the GM's.

## The Encounter Log

## Windows

### hotbar · v0.0.725 · Drag to the hotbar
Rev: 3
Do: Drag **Tobin (level 1)**'s Needling Word, his Dirk, and the Prone condition (from his sheet's conditions) to the hotbar; select Tobin's token and click each.
Expect: Each stays in its slot. Needling Word is used as from the sheet; the Dirk makes a Basic Attack with the Dirk; Prone toggles on Tobin's token. If one disappears, Fail it: the report's snapshot has "hotbar" trace lines.
