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

### stat-breakdown-and-armor-audit · v0.0.724 · Option A stat colors/breakdown popover, canonical Raised Shield & Armor Reactions
Do: On **Durgan (level 1)** (wearing **Gothic Harness** and wielding **Round Shield**), click Update Basic Actions, use **Raise Shield**, and click AD and Speed on both his sheet and Token HUD. Take off **Gothic Harness** and check **Steel Rebound**. Have an **Orc Warrior** hit **Durgan (level 1)** (with **Gothic Harness** worn) with a Melee Strike, and roll a Tier 1/2 Strike against **Sylwen (level 1)** (wearing **Buff Coat**).
Expect: **Raised Shield 1** appears as a real Effect (editable on click); AD shows **15** in muted green and Speed shows **3** in muted red on BOTH Sheet and Token HUD (no yellow); clicking either stat opens the breakdown popover (`Base: 14`, `Raised Shield: +1`, `Total: 15`; `Base: 4`, `Gothic Harness: −1`, `Total: 3`); unworn **Gothic Harness** fades **Steel Rebound**; **Steel Rebound** triggers on Melee Strike hits and **Slip Aside** triggers on Tier 1/2 Strikes with a clickable Evade 1 chip.

### gear-knives-armor-shields · v0.0.723 · Armor, Shields, Basic Actions 5-col, Raise Shield, Noisy & Encounter Builder fixes
Rev: 3
Do: Import fresh **Durgan (level 1)** from Player Characters. Check his AD, his Build tab, and his Basic Actions grid. Use **Demoralize** on an **Orc Warrior**, then roll a Stealth check. Drop a **Round Shield** on **Durgan (level 1)**, wield it with his **Arming Sword**, and open/use **Raise Shield** (then unwield it). Damage a **Goblin Sneak** to 0 HP. Open the Encounter Builder (4 PCs) and add 1 Elite + 2 Standards (Deadly).
Expect: **Durgan (level 1)** has **14 AD** (and +1 Steadiness from Gothic Harness); **Steel Rebound** is in Actions only (not in Build); Basic Actions show **5 columns** matching the HUD; **Demoralize** has NO Gothic Harness Bane while **Stealth** gets 1 Bane; **Raise Shield** shows NO Slash/Pierce toggle, creates a 1-round **Raised Shield (+1 AD)** effect raising AD to 15, and ends when unwielded; dropping the **Goblin Sneak** to 0 HP plays no impact sound; the **Encounter Builder** needle moves cleanly into the **Deadly** segment as soon as the score crosses 55.

### skills-alpha · v0.0.713 · Skills sorted alphabetically
Do: Open **Sylwen (level 1)**'s sheet to the Skills tab, and open New character → Skills.
Expect: The twelve skills are listed in alphabetical order (Arcana through Survival).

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

### hud-demoralize-immune · v0.0.716 · Target HUD shows Demoralize immunity
Do: In combat, have **Tobin (level 1)** use **Demoralize** on an **Orc Warrior**, then keep the Orc targeted and check the HUD's Target tab.
Expect: An "Immune to Demoralize" pill appears on the Target Glance for that Orc Warrior for the rest of the encounter.

### trigger-above-hud · v0.0.716 · Trigger callouts show above the Situational HUD
Do: In combat, trigger a Passive or Reaction callout (such as **Durgan (level 1)** using **Shield of Faith** or **Kaela (level 1)** gaining Fireblood).
Expect: The callout banner appears directly above the Situational HUD pane on the bottom-right, stacking upward.

## Starting a combat

### encounter-builder · v0.0.718 · The Encounter Builder
Rev: 2
Do: As GM, click Builder on the Combat Tracker; add three **Orc Warrior**s and two **Grave Wisp**s using the World NPCs list and Generic Rank buttons; change Party (PCs) from 4 to 3.
Expect: A clean two-column window in the system's illuminated ledger style shows the Encounter Score, Difficulty Band pill, and Difficulty Meter needle; Roster rows show rank color strips and subtotals, and the score updates live with party size.

### initiative-bookend · v0.0.718 · Initiative strip without top bar and HUD Momentum pill
Do: Start an encounter with **Aveline (level 1)**, **Tobin (level 1)**, and an **Orc Warrior**; advance a turn with the active card's "Next" button, then use the left bookend card's Previous and Reset buttons; left/right-click the Momentum pill above the bottom HUD.
Expect: There is no top bar above the initiative strip; Round and GM Prev/Reset/End sit in the slim left bookend card; "Next" sits beside "Swap" on the acting card; Momentum stays visible in and out of combat above the bottom HUD's right edge.

### dmg-tick-sounds · v0.0.718 · Damage uses crisp tally ticks without heavy hit/heal/push sounds
Do: Have **Tobin (level 1)** hit an **Orc Warrior** with his **Dirk** and roll damage, then have **Aveline (level 1)** heal with **Lay On Hands** and **Durgan (level 1)** **Shove** an enemy into a wall.
Expect: 3D dice sounds, roll/boon ticks, and all visual animations still play; heavy weapon-slash, heal chime, and stone-crash sounds are gone, and each damage die/total plays crisp tally ticks.

### rebuke-2sq · v0.0.718 · Rebuke triggers within 2 squares for [R] 2 + 1d6! and Pressed 1 (EoT)
Do: In combat, move an **Orc Warrior** 3 squares away from **Aveline (level 1)**, then move another **Orc Warrior** within 2 squares of her and use **Rebuke**.
Expect: The move at 3 squares does not prompt Rebuke; the move within 2 squares offers Rebuke, dealing `[R] 2 + 1d6! Ho` and applying Pressed 1 (EoT).

### take-the-opening-t3 · v0.0.719 · Take the Opening triggers on an ally's Tier 3 Strike
Do: In combat, place **Tobin (level 1)** threatening an **Orc Warrior**, and have **Aveline (level 1)** land a Tier 3 Strike on that **Orc Warrior** (even if it is not yet Bloodied or Strained) and apply damage.
Expect: **Take the Opening** is offered to Tobin as a Reaction against the Orc Warrior.

## The roll dialog

### explode-wrap · v0.0.715 · Long explosion chains wrap cleanly on the damage card
Do: Have **Tobin (level 1)** roll Tier 3 **Dirk** damage (or force/repeat until several d4! explosions occur) and expand the damage breakdown.
Expect: "Dirk 2[W]" stays readable in its column (never crushed to one letter per line), and the explosion chains and "3 + 3 + ..." counts wrap cleanly inside their cell.

### dmg-anim-wait · v0.0.715 · Damage card waits for 3D dice and damage animation
Do: Have **Aveline (level 1)** hit an **Orc Warrior** with **Smite** and click "Damage" (with Dice So Nice and roll animations enabled).
Expect: The 3D damage dice roll and the damage tile animation finish before the damage breakdown appears on the chat card (and the dice roll only once).

### explode-plus-timing · v0.0.715 · Explosion "+" waits until the follow-up die lands
Do: Have **Tobin (level 1)** roll an attack or check that explodes a 12 (with roll animations enabled).
Expect: The "+" before the second die and before each exploding follow-up die appears only when its flying number lands in the tally bar, never early.

### routine-check · v0.0.713 · Routine (Tier 2) and the Lead Check
Rev: 2
Do: **Sylwen (level 1)** rolls a Survival check at a DC her 11 + total meets, then at one it doesn't. As GM, type `game.twod12.leadCheck()` in the console and ask for a Perception Lead Check, then a Group Check.
Expect: A Routine button shows only when 11 + her total meets the DC (and she isn't Doomed) and gives Tier 2 without a roll. `game.twod12.leadCheck()` opens the Lead / Group Check window, names the PC with the highest total, and posts a clickable check card in the system's style.

## Conditions and their Tiers

### imperiled · v0.0.701 · Imperiled Dooms all Rolls and slows the turn after
Do: Make **Durgan (level 1)** Imperiled; roll an attack and a Save; start and end his turn.
Expect: Both rolls are Doomed. At the start of his turn he stops being Imperiled; at the end of that turn he regains 1 AP less (Slowed 1 shown).

### unconscious · v0.0.713 · Going Unconscious drops Prone and the weapons
Rev: 2
Do: Give **Tobin (level 1)** Nonlethal damage to half his Health Pool (while wielding his Dirk); then advance the world time by 2 hours.
Expect: Unconscious applies Prone immediately without asking when Prone ends, drops the Dirk to the ground ("Dropped", not "On you"), and posts a chat notice in the system's style. Each hour he recovers a third of his pool while not Dying.

### unconscious-view · v0.0.717 · Unconscious dims and desaturates the map instead of hiding it
Do: As a player controlling **Tobin (level 1)** (or as GM selecting **Tobin (level 1)**), apply Unconscious to him, then wake him up.
Expect: Other tokens and the map remain visible through a dim, desaturated vignette veil while Tobin is Unconscious, and the view returns to normal when he wakes up or you select another awake token.

## Movement

### pathfind-dead · v0.0.716 · Pathfinding ignores dead / defeated tokens
Do: In combat, kill two **Goblin Sneak**s (marked Dead / Defeated) with a gap between them; drag **Kaela (level 1)** straight through or past their squares.
Expect: Dead tokens do not block movement or add Difficult Terrain cost, and the route follows the direct path with the true square count.

### shove-follow · v0.0.720 · Shove offers a Follow (Advance N) chip for the post-Steadiness push distance
Do: Have **Durgan (level 1)** use **Shove** on an **Orc Warrior** and push it 2 squares; click the "Follow (Advance 2)" chip on the Shove follow-up line.
Expect: Shove's card shows the follow-up Advance Special line, and clicking "Follow (Advance 2)" lets Durgan Advance up to 2 squares (the distance actually pushed after Steadiness) into the squares the Orc Warrior left.

### loh-straight-line · v0.0.714 · Lay on Hands moves in a straight line toward the target
Do: Place **Durgan (level 1)** 4 squares from **Tobin (level 1)** (target Tobin) and use **Lay On Hands**; click another square along the straight line, flip Tie if available, then confirm.
Expect: The Charge-style straight-line picker opens in the Situational HUD, draws the straight line toward Tobin, and only lets Durgan stop on legal squares along that line (not dragged anywhere off-line).

### tumble-bloodied · v0.0.709 · Tumble through a Bloodied enemy costs a normal square
Do: In a combat, damage an **Orc Warrior** until it is Bloodied. **Tobin (level 1)** uses Tumble (1 AP) and drags through the Orc's space; then through an unhurt Orc Warrior's space diagonally; then an ordinary Advance through the Bloodied Orc.
Expect: The Tumble pays 1 square for the Bloodied Orc's space (not 2), and the diagonal follows the usual 1, 2 count. The plain Advance still pays 2 for the Bloodied Orc's space. The Tumble card reads "counts as a normal square for you (its terrain still counts, and diagonals count as usual)".

## Reactions and Judge

### judge-loe · v0.0.714 · Judge cannot target enemies through walls
Do: Put an **Orc Warrior** behind a solid wall within 10 squares of **Aveline (level 1)** and another in the open; start combat (0 AP Judge in the Situational tab), and also test 1 AP **Judge** with no target.
Expect: The Orc behind the wall is disabled with "No Line of Effect" in both pickers and cannot be Judged through the wall; the Orc in the open can be Judged.

### dying-flare-save · v0.0.715 · Dying Flare's Save card updates after rolling and dealing damage
Do: With **Tobin (level 1)** and **Durgan (level 1)** adjacent to a **Grave Wisp**, kill the Grave Wisp so **Dying Flare** triggers; roll Tobin's Save and click Damage while Durgan rolls.
Expect: Each rolled target updates to its Tier result and never reverts to "Roll" after Damage is posted.

## Areas, light and Cover

## Ending an encounter and resting

### rough-rest · v0.0.702 · The Rough Rest
Do: Damage **Durgan (level 1)**, spend 2 of his Rally Points, give him a Wound; click Rest on his sheet and pick Rough Rest.
Expect: The pick window offers Sleep, Rough Rest and Rest; Rough Rest removes the damage, brings Rally Points back up to half his maximum (rounded down), keeps the Wound, and posts a card in the system's style.

### mastery-player · v0.0.702 · A player picks their own Mastery
Do: With a player logged in as **Sylwen (level 1)**, win a Normal or harder encounter where she used both the Recurve Bow and the Dirk.
Expect: The pick of which weapon gets +1 Mastery opens on the player's screen, not the GM's.

## The Encounter Log

### enclog-dirty-fighting · v0.0.716 · Dirty Fighting is visibly logged in the Encounter Log and Report
Do: In combat, have **Tobin (level 1)** attack an **Orc Warrior** with a Boon, click "+ Dirty Fighting" on the attack card, apply damage, then open the Encounter Log and copy the Report.
Expect: The damage line in both the Encounter Log and the Encounter Report visibly notes `(Dirty Fighting)`.

## Windows

### hotbar · v0.0.717 · Drag to the hotbar
Rev: 2
Do: Drag **Tobin (level 1)**'s Needling Word, his Dirk and the Prone condition to the hotbar; click each; resize the window or toggle the sidebar.
Expect: Each makes a macro; Needling Word and the Dirk are used as from the sheet; Prone toggles on Tobin's token; the hotbar stays cleanly inside its HUD frame with no `ResizeObserver loop` console warnings.

