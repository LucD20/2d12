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

### ai-hints-gone · v0.0.761 · No grey explanations on the item sheets' Details
Do: Open **Aveline (level 1)**'s Smite Action sheet (Details, with Show help on), **Kaela (level 1)**'s Fireblood Effect sheet (Details; open a rule, "+ Add an ending"), the Dagger and the Dwarf folk.
Expect: No explanatory grey lines ("Works while this … is on the sheet", "No rule yet…", "0: none. 1 to 6…", "Effects applied with…" are gone); only formula and damage syntax notes remain; Escalation reads "an Apex" only when above 0. No empty box, no console error.

### ai-hints-sheets · v0.0.761 · No grey explanations on the PC and NPC sheets
Do: Open **Aveline (level 1)**'s PC sheet: Actions, Build, Skills, Mastery, Inventory, Effects, Notes. Then the **Orc Warrior**'s NPC sheet: Actions, its Builder tab, Loot.
Expect: No rule explanations under the headings (Mastery's long rules paragraph, "Granted"'s and "Features"' subtitles, "Levels 1 and 3", "not written yet" are gone); empty lists read "No armor." / "No favorites."; the Loot tab's note reads "Loot only"; the HP bars' hover is unchanged. No console error.

### fx6-editor-pass · v0.0.760 · The rule editor in one pass (was fx6-try-it, fx6-button-ink, fx6-code-view, fx5-applied-edit)
Do: Dark theme. (1) Open **Kaela (level 1)**'s Fireblood, Details: click "+ New rule" twice, open the second rule, click a line's segment ("or less"), "+ Add"; switch to the light theme and look once. (2) On that rule press "{ }", add `"bogus": 1,` above `oncePer`, then remove it and Save. (3) Open **Aveline (level 1)**'s Sworn Blade, its rule, "Try it"; pick Smite in "They use". Then open her Smite, Details, and look at its selected Version tab. (4) With the **Goblin Sneak**'s token on the scene, "Try it" on the rule of **Tobin (level 1)**'s Heckle.
(5) Give Kaela Vulnerable 2 for 2 rounds (token HUD), open it from her dock, set the value to 3, "+ Add an ending", a Body Save (Shake Off); close and hover it in the dock.
Expect: (1) A selected or pressed button is filled bronze with light text in both themes, never black text or a cream box. (2) `bogus` shows "Line N … isn't a key" and Save is off; removed, Save works and the listing comes back. (3) Basic Attack is already picked: "Applies."; Smite: "Doesn't apply." Smite's selected Version tab is bronze with light text. (4) The enemy and distance lines are read, no red "couldn't read the creatures" line.
(5) "+ Add an ending" opens its list of endings; the dock shows Vulnerable 3, the hover card names the Body Save with Shake Off, and Shake Off is in Kaela's Situational tab. No console error.

### ai-windows-smoke · v0.0.759 · The windows v0.0.759 reworded, opened once each (was ai-rule-editor, ai-item-sheets, ai-settings, ai-tools-windows)
Do: As GM, in the dark theme, open once each: Configure Settings (2d12), **Kaela (level 1)**'s Fireblood Effect sheet (Details, "+ New rule", "+ Add an ending"), her Fire Bolt Action sheet, the Dagger, the Dwarf folk, the 2d12 tools drawer and its Encounter builder.
Expect: Each opens with no console error; headings are in their own case and still read as headings (not lost in the body text); no empty box, no "undefined"; the settings show only "Reload" and World / Client in plain text, and Area animations offers Low, Full, Outlines only, Off.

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
Do: When **Kaela (level 1)** uses Blood Bloom with Dice So Nice on (a Vulnerable target if there is one).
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

### slowed-squares · v0.0.756 · Slowed's AP squares
Do: When a creature is Slowed N (if none is, give the **Orc Warrior** Slowed 2 from the token HUD): look at its AP squares on the combat strip and on its sheet, before and after its turn ends.
Expect: No squares added; after its turn N are struck, the sheet's the same dashed diamond as the strip's (no ×); its Speed is halved.

### fx5-zone-light · v0.0.750 · Once: a placed Zone and an applied light follow their edits
Do: Once, while **Kaela (level 1)**'s Burning Ground is on the map: double-click it, add a Difficult Terrain row, save. Once, while **Aveline (level 1)**'s Smite light is on: open the Effect from her dock, Bright 1 → 3, save.
Expect: The area takes the new row at once (its squares, origin and rounds stay); the token's light grows to 3 squares of Bright light.
Rev: 2
