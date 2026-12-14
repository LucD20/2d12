# To test in Foundry: the running list

The one list of what Lucas tries in Foundry (since v0.0.425; it replaced the per-version "TO TEST" sections of foundry-backlog.md, which stay as
history). **Foundry shows it:** turn on the world setting **Test checklist** (GM): a bar shows one test at a time (Shift+K shows or hides it),
Pass / Fail / Skip; a Fail asks what happened and keeps the console's errors; the bar's List has every test and **Copy report** (paste it to
Claude). The answers are saved in the world.

**How Claude keeps it** (`foundry/twod12/tools/build-checklist.mjs` builds `foundry/twod12/checklist.json` from this file; t268 fails when they
differ):
- The groups (since v0.0.760, Lucas: "organize it on the checklist by PC/NPC name, I can watch it when their turn comes around"): **"## Now"**
  first (what must be checked before more work), then **"## Playtest: <name>"**, one per creature and one for the GM: watch these when that
  creature acts. In Foundry, the List's "Show a group" row puts a group's first open test in the bar.
- `### id · vX · Title`, then `Do:` and `Expect:` (a field can go on over several lines), and `Rev: N` when a test's text is rewritten so that
  it must be tried again (its old answer no longer counts). A playtest item is one line each: `Do: When <creature> …`, `Expect: …`.
- A new version adds its tests to "Now" only if they must be checked before more work, otherwise to the creature's playtest group (one line
  each); it rewrites a test it changes (Rev + 1) and deletes a test it replaces. A fixed string the automated tests hold needs no test here.
- A test Lucas reports as passed is deleted from here in the next version (the report's PASS line); a failed one stays until its fix (Rev + 1).
- Only what the automated tests can't see: how it looks, how it feels, Foundry itself. v0.0.387 to v0.0.406 are not here: Lucas tested them at
  the merge ("All works except momentum").
- **Each test's Do names the creature to test it with** (Lucas, 2026-11-18: "When asking for an action on the checklist, write which PC has it").
- The names: the compendium's PCs Aveline (Paladin, Smite), Durgan (Paladin, Lay On Hands), Sylwen (Archer, Quick Shots), Kaela (Sorcerer, Fire Bloodline, since v0.0.604;
  she was the Strafe Archer), Tobin (Scoundrel, Get Under Its Skin and Heckle, since v0.0.678); the NPCs Goblin Sneak, Orc Warrior, Grave Wisp, Ogre Chieftain.

## Now

### ai-hints-rolls · v0.0.768 · No grey explanations in the roll and damage windows and the chat cards
Do: In the dark theme: **Sylwen (level 1)**'s Basic Attack on the **Orc Warrior** (the roll window, then Damage: the damage window, add "+ Extra damage" and type "abc"); **Kaela (level 1)**'s Fire Bolt Save card on the Orc Warrior; the Reactions card when the **Orc Warrior**'s axe damages **Durgan (level 1)** (Steel Rebound).
Expect: No grey subtitles or explaining lines (no "what Tier 2 deals", "what you can add to this damage", "Nothing is spent", "top resolves first"); warnings ("no AP left", "Not dice … not rolled") and "Doesn't apply: …" reasons still show; no empty gap; no console error.

### ai-hints-gone · v0.0.761 · No grey explanations on the item sheets' Details
Do: Open **Aveline (level 1)**'s Smite Action sheet (Details, with Show help on), **Kaela (level 1)**'s Fireblood Effect sheet (Details; open a rule, "+ Add an ending"), the Dagger and the Dwarf folk.
Expect: No explanatory grey lines ("Works while this … is on the sheet", "No rule yet…", "0: none. 1 to 6…", "Effects applied with…" are gone); only formula and damage syntax notes remain; Escalation reads "an Apex" only when above 0. No empty box, no console error.

### card-line-any · v0.0.767 · A card line on any Action, and the dice off by default
Do: (1) Drag a fresh **Aveline (level 1)** from the compendium (one from before v0.0.763 has the old key: its card line does nothing). Open her Sworn Blade, its rule: the kind reads "an Action's card line"; change "their Basic Attack" to Smite and save. Open Smite's card, then her Basic Attack's; use Smite on a Strained enemy. Put it back to Basic Attack. (2) Reload Foundry once.
Expect: (1) Smite's card shows "Strained: You can Slide the target 1." on both its 2 AP and 3 AP Versions and the Basic Attack's doesn't; the roll offers the Slide on the Strained target; back on Basic Attack it is as before. (2) On load Foundry says "Dice So Nice is now off" and reloads once; then rolls show no fly-to-bar animation and no 3D dice; Configure Settings: "Roll animation" is off; Manage Modules: Dice So Nice unticked. Switching either back on stays on after another reload.

### fx6-editor-rest · v0.0.762 · The rule editor's untried steps (was fx6-editor-pass: steps 1 and 2 passed)
Do: (1) Open **Aveline (level 1)**'s Sworn Blade, its rule, "Try it" (don't change the rule); pick Smite in "They use". Then open her Smite, Details, and look at its selected Version tab. (2) With the **Goblin Sneak**'s token on the scene, "Try it" on the rule of **Tobin (level 1)**'s Heckle.
(3) Give Kaela Vulnerable 2 for 2 rounds (token HUD), open it from her dock, set the value to 3, "+ Add an ending", a Body Save (Shake Off); close and hover it in the dock.
Expect: (1) Basic Attack is already picked: "Applies."; Smite: "Doesn't apply." Smite's selected Version tab is bronze with light text. (2) The enemy and distance lines are read, no red "couldn't read the creatures" line.
(3) "+ Add an ending" opens its list of endings; the dock shows Vulnerable 3, the hover card names the Body Save with Shake Off, and Shake Off is in Kaela's Situational tab. No console error.
### dmgwin-open · v0.0.764 · The Damage button opens the damage window
Do: **Sylwen (level 1)** in combat: Basic Attack (Hunting Bow) on the **Orc Warrior** until a Tier 2 or 3; click the card's Damage. Look at it in the dark theme, then switch Foundry to the light theme and open it again.
Expect: The card's foot is only the target and Damage (no "+ Steady Draw" button). A window "Damage · Basic Attack" opens: the head (Basic Attack, Sylwen, the Tier line with the Orc), "The damage" (Hunting Bow and Modifier, grey boxes), "Extras" (Empowered, "+ Extra damage", Steady Draw unticked with "1 AP · once an encounter" at the right), the result box (Vigor Pierce, its terms over their names), the footer "Nothing is spent" and a bronze "Roll damage". Readable in both themes, no hover text, no console error. Closing it spends nothing and Damage still works.

### dmgwin-steady · v0.0.764 · Steady Draw in the window, with and without AP
Do: **Sylwen (level 1)**: Basic Attack, Tier 2 or 3; Damage, tick Steady Draw, Roll damage. Next encounter, spend all her AP first (a Tier 2 or 3 with her last AP), then Damage, tick Steady Draw.
Expect: Ticked, the button reads "Roll damage · 1 AP" and the footer "Uses Steady Draw · pays 1 AP"; the damage card has its 2dE and 1 AP is spent. With no AP the line still ticks, shows "No AP left." in the warning color, the button has no AP; its dice are rolled and no AP is spent. Used a second time in the same encounter: "Used this encounter already." and it still ticks.

### dmgwin-extras · v0.0.764 · Once-a-round extras, automatic Effects and typed lines
Do: **Tobin (level 1)** with a Boon on the roll (Flanking): Basic Attack on the **Goblin Sneak**, Tier 2 or 3; Damage. Tick Dirty Fighting; "+ Extra damage" twice: type 1d6, Vigor, Fire, "Lamp oil" in one and 1d4, Resolve, Psychic in the other; remove one with its cross, add it again. If an Effect adds damage (Sylwen's Open Season on the Goblin), untick it. Roll damage. Later in the same round, his Basic Attack on another creature: Damage.
Expect: The result box has one line a pool and type (Pierce to Vigor, Fire to Vigor, Psychic to Resolve), each term over its name ("Lamp oil, by hand"); the footer names Dirty Fighting. The damage card has those dice, the typed ones named "(by hand)", without the unticked Effect. The next roll's window shows Dirty Fighting with "Used this round already." (still tickable), or its second use (Low Blow) when he has it and the target fits.

### dmgwin-multi · v0.0.764 · Several targets, Empowered and Resistance
Do: **Kaela (level 1)**: Fire Bolt on the **Orc Warrior** and the **Goblin Sneak** (Carry, or any several-target use), with Empowered on in the roll window. Damage. Pick which creature the Empowered die goes to. Then **Aveline (level 1)**'s Smite on the Orc Warrior: Damage, tick Empowered, pick Holy. Give the Orc a Resistance (its sheet) and open a Damage window on it as GM, then as a player with "Hide enemy Defenses" on.
Expect: Kaela: "Each target" has a block a creature with its Tier and lines; one result line a target; the Empowered die lands only on the creature picked, no pick bar after the click. Smite: two result lines (Vigor Slash, Resolve Holy); the 1d6! joins Holy. The Resistance shows as a note line (not added to the sum) for the GM and is hidden from the player.

### dmgwin-straight · v0.0.764 · Shift-click and "Skip the roll and damage windows"
Do: **Sylwen (level 1)**: a Basic Attack that lands; Shift-click Damage. Then turn on the client setting "Skip the roll and damage windows" and click Damage on another card (no Shift), then Shift-click one. As GM, "Roll the damage again" on a card whose window had a typed line.
Expect: Shift-click (setting off) rolls at once: everything automatic in, no extra, the Critical's and Empowered's pick bars ask as before. With the setting on a plain click rolls straight and Shift-click opens the window. "Roll the damage again" rolls straight and keeps the typed line, nothing spent twice.

## Playtest: Aveline

### ai-pc-sheet · v0.0.759 · Bloodied and Strained in the book's words; the health hint
Do: When **Aveline (level 1)** becomes Bloodied (then Strained): read her bar's tag and the Effects tab's line; hover her health bars once.
Expect: The tags read "Bloodied" / "Strained" (not capitals); Bloodied says Steadiness −1 and that any creature can pass through her space, Strained says Speed −2. The bars' hover ends "Click a number to type it." and "Darker: Nonlethal. Lighter or striped: damage past its threshold, spilled into the other part."
Rev: 2

### smite-light · v0.0.750 · Smite's light
Do: When **Aveline (level 1)** Smites.
Expect: Her token gains Smite's light, and it goes out when the Effect ends.

## Playtest: Durgan

### ai-rx-tags · v0.0.759 · The Reactions card's tags
Do: When the **Orc Warrior**'s Strike offers **Durgan (level 1)** Stone Blood: read the Reactions card and the callout at the left edge.
Expect: "Can react", "Stack" and the tag "Interrupt" in their own case; the callout has no spaced capitals.
Rev: 2

### fx6-vtabs-ink · v0.0.758 · The Rally window in the bronze button
Do: When **Durgan (level 1)** uses Steel Yourself at 2 AP: look at the Rally window.
Expect: The chosen count and "Use" are bronze with light text, never a cream box with black text; Cancel and the other counts are outlined.
Rev: 2

### charge-speed · v0.0.756 · Charge moves Speed
Do: When **Durgan (level 1)** Charges.
Expect: He moves his Speed, at least 3.

## Playtest: Sylwen

### ai-hud-labels · v0.0.759 · The HUD's small labels
Do: When **Sylwen (level 1)**'s turn starts: glance at her HUD (bars, AD / WD / Spd, Surge, the Action columns); on a Favored roll, read the roll animation's tag.
Expect: The small labels are in their own case, nothing cut or overflowing its box; the tag reads "Favored: keep the 2 highest".
Rev: 2

### ai-dmg-button · v0.0.759 · The damage card's Damage button (was also ai-bronze-hover)
Do: When **Sylwen (level 1)** deals damage with auto-apply off: look at the damage card; hover "Damage". Once in the light theme.
Expect: "Damage" is filled bronze with light text, a darker bronze on hover, never a cream box with black text; Half, Double and Block are outlined.
Rev: 2

## Playtest: Kaela

### dsn-effects-wait · v0.0.756 · Blood Bloom with Dice So Nice (was also fx-save-vulnerable)
Do: When **Kaela (level 1)** uses Blood Bloom with Dice So Nice on (since v0.0.763 it starts off: its settings, "Enable 3D dice"; a Vulnerable target if there is one).
Expect: No dice roll on use; the target's Save rolls only the Save's dice and its Effects appear after they land; the damage dice roll only on the card's Damage button. A Vulnerable target's "Their Saves" and the Save card's sum read "Vulnerable ▼N" once.
Rev: 2

### unburnt · v0.0.756 · Her own fire doesn't burn her
Do: When **Kaela (level 1)**'s own fire area covers her.
Expect: She takes none of it (Unburnt).

### cinder-mantle · v0.0.756 · Cinder Mantle's numbers
Do: When **Kaela (level 1)** casts Cinder Mantle.
Expect: Guard 2 + her Power Modifier, and Fire Resistance of the same.

### burning-ground · v0.0.750 · Burning Ground hurts who walks in
Do: When **Kaela (level 1)** places Burning Ground and a creature moves in.
Expect: The creature takes its Hazardous Terrain.

## Playtest: Orc Warrior

### folk-gold · v0.0.756 · Stone Blood, Steel Rebound and Catch the Blade on a melee Strike
Do: When the **Orc Warrior**'s axe (melee) damages **Durgan (level 1)**: Pass on Steel Rebound, then Use Stone Blood. When it damages **Tobin (level 1)**; when its Javelin hits.
Expect: Durgan is offered both ("A [Melee, Strike] Action damages you"), and passing one leaves the other; Tobin is offered Catch the Blade; the Javelin offers none.
Rev: 7

### trip-prone · v0.0.756 · Trip: Prone after the dice; a Prone token can't be dragged in combat
Do: When the **Orc Warrior**'s Trip gets a Tier 2 on a PC: watch the dice; then drag that PC on the Orc's turn and on its own, try its Advance, then Crawl. After the combat, drag it while still Prone.
Expect: Prone appears after the dice land. In combat every drag is refused ("… can't move (Prone)"), Advance is refused, the Crawl's square moves it. Out of combat the drag moves it.

## Playtest: GM

### ai-enclog · v0.0.760 · The Encounter Log in the book's words
Do: When a fight ends: open the Encounter log.
Expect: The tiles read "Damage the party took", "Damage prevented", "PC damage a round", "Reactions used / offered"; their small lines say "Health Pool", "before reductions", "per PC a round", "Rally Points spent" (no "Max HP", "HP", "raw", "PC-turn"); heads in their own case, no column cut.
Rev: 2

### slowed-squares · v0.0.765 · Slowed's AP squares, kept after its Slowed ends
Do: Give the **Orc Warrior** Slowed 2 from the token HUD (no other duration). Look at its AP squares on the combat strip and on its sheet; end its turn and look again (if it fails, mark the Fail right then: the report's trace has a "regain" line saying what Slowed took); then through its next turn and end that one.
Expect: Before its turn ends: 4 filled, nothing added or struck. After: the Slowed is gone from its Effects, 2 filled and 2 dashed, struck squares on the strip, the HUD and the sheet (the same look). They stay while it spends AP; at the end of its next turn it regains 4 and the struck squares are gone.
### fx5-zone-light · v0.0.750 · Once: a placed Zone and an applied light follow their edits
Do: Once, while **Kaela (level 1)**'s Burning Ground is on the map: double-click it, add a Difficult Terrain row, save. Once, while **Aveline (level 1)**'s Smite light is on: open the Effect from her dock, Bright 1 → 3, save.
Expect: The area takes the new row at once (its squares, origin and rounds stay); the token's light grows to 3 squares of Bright light.
Rev: 2
