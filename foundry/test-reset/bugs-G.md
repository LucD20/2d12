# Bugs found by group G (first sign in, its switches by hand)

Fixed on the lead's word: 1, 2, 3. Open, for the backlog: 4, 5, 6, 7, 8. Two questions for Lucas at the end.

## 1. FIXED: the HUD said "Dying" or "Shattered" for an NPC that is Dead

- The rule (Chapter 4, NPCs Going Down): an NPC dies or falls Unconscious; it never keeps fighting. The sheet had it right by a correction of its own.
- Now `healthboxes.mjs` `npcDownWord` gives the word: what the NPC is marked as (Dead, Unconscious; with the switch off also what the GM set), else what its damage says, "Dead or Unconscious" when equal. `sheetmodel.mjs downState` and `healthbar.mjs planHealthBar` take a last argument, npc; the sheet's own correction is gone.
- Who prints the word, and what each says for an NPC at 0:

| Where | Before | Now |
|---|---|---|
| the HUD, open and folded (`hud.mjs healthOf`) | Dying / Shattered | Dead / Unconscious / Dead or Unconscious |
| the sheet's Down box (`pcsheet.mjs`) | by its damage alone, also when the GM had chosen or marked something else | the same word as the HUD |
| the token's ribbon (`healthbar.mjs`) | Dead once marked; Dying / Shattered until then (the GM's window up; bug 3) | the same word as the HUD |
| the old sheet model (`actor-sheets.mjs:410`) | "Down", with the damage's sentence | untouched, right |
| the turn order, the Combat Strip | no word (greyed, or the skull) | untouched |
| the Initiative window | Dying / Shattered, only for a creature marked so | untouched |
| the chat's cards, the Reactions windows, the Encounter Log | "Down" | untouched, right |
| tooltips | none has the word | |

- Tests: `checklist/npc-down-word.mjs`, t212, t306, live `conditions-by-hand#5` and `#5.2`.

## 2. FIXED: with Foundry's Interface volume at 0 the Reaction chime still sounded, at half volume

- `hud.mjs chime` had `|| 0.5`; it uses `interfaceVolume()` of rollaudio.mjs now. No other place of `module/` does it: riffs.mjs and rollaudio.mjs use that function, and nothing else makes a sound.
- Tests: `first-sign-in.mjs`, t254.

## 3. FIXED: "Bloodied, Strained and Down" switched on again left an NPC at 0 without Dead

- `checkDead` moved from twod12.mjs to down.mjs (exported); `autolevel.mjs statesChanged` calls it for each NPC of the scene on screen that is at 0. The active GM's page alone writes.
- With equal Lethal and Nonlethal damage the GM is asked, as after damage. One with more Nonlethal falls Unconscious (Prone, drops its weapons, with its usual chat line).
- Not touched: a creature with health left, whatever it is marked as (asleep, or Dead by hand); a creature that isn't on the map: it is decided at its next change, as before.
- Still so: a PC at 0 gets no Down window from the switch; it comes with the next damage.
- Tests: `npc-down-word.mjs`, `conditions-by-hand.mjs`, live `conditions-by-hand#5.3`.

## 4. "Auras and Zones" switched off, then a Zone placed at once: nobody in it is asked

- What the code does: what stands in a Zone the first time the scene is read after the switch counts as "there before" (zone.mjs `offersIn`, on purpose for Zones already on the map). Nothing reads the scene when the switch turns, so a Zone placed right after it is that first reading: Durgan and Kaela inside Hearthward get no line. Once a turn has ended in between, both are named.
- Where: `foundry/twod12/module/zone.mjs:126` (`offersIn`) and aura.mjs the same way; the setting has no onChange (`autolevel.mjs`, autoZones).
- How sure: sure that it happens (tried headless). Rare in play.
- Smallest fix: `onChange: () => { scheduleZoneRefresh(); scheduleAuraRefresh(); }` on autoZones.

## 5. On a slow server the first sign in window opens before the question about the sheets

- What the test says: "after any question about updating the sheets".
- What the code does: the window waits 1.5 s and then looks for an open question. The question itself comes only after a write to the server (`refreshAskedFor`). If that write takes longer than 1.5 s, the window opens first and the question comes over it. Nothing is lost.
- Where: `foundry/twod12/module/firstsignin.mjs:270-277`; `module/refresh.mjs:107-115`.
- How sure: sure for a write of 2.5 s (tried headless: both are open). How often a hosted world is that slow isn't known.
- Smallest fix: refresh.mjs keeps the promise of its question; the window waits for it, then for the pick window.

## 6. The line under the End of Turn card has no comma

- What the test says: "Kaela: Lingering, Pressed 2 ends". The code writes the two chips with a space between them: "Kaela: Lingering Pressed 2 ends" (`module/byhand.mjs` `jobsLine`, `join(" ")`). Each is a chip of its own, so it can be read. Very likely only the text's way of writing it.

## 7. "2 changed" is out of view once Movement is in view

- What the test says: "2 changed" shows above the list.
- What the code does: the count is above the first row, and scrolls away with the list. Movement stands low in it: to switch it off he scrolls down, and by then the count is above the top edge. He has to scroll up to see it, or its Reset.
- Where: `module/firstsignin.mjs` (`.fs-status`, the first child of `.fs-list`); `styles/chrome.css:1439` gives it no `position: sticky`.
- How sure: read in the code; the real sizes come with the live report (a note of `first-sign-in#2` says when it is so).
- Smallest fix: `.fs-status { position: sticky; top: 0; }` with the pane's own background, in both looks.

## 8. A PC marked Dead at 0 says Dying in the HUD and on the sheet (found while fixing 1)

- What the code does: with the switch on, `downState` doesn't read a PC's mark Dead (`sheetmodel.mjs`, `if (s.handStates && has("dead"))`). So a PC at 0 that somebody marks Dead has "Dead" on the token, and "Dying" or "Shattered" in the HUD and on the sheet. A creature marked Dead with health left has "Dead" on its token and no word in the HUD.
- How sure: certain by reading; how often a table marks a PC so isn't known.
- Smallest fix: drop `s.handStates &&` there.

## For Lucas: card, pack or text?

**Thwart Cut and Aveline (level 1).** The test has her hit with it, and the first sign in window's own films show "Aveline's Thwart Cut hits the Orc Warrior" (firstsignin.mjs:79), but her HUD and her sheet don't list it.

- The book (Chapter 15, Mastery): every weapon starts at 0; 10 unlocks its Weapon Technique: "Until then, you can't use it." A Paladin starts with no Mastery (Archer and Scoundrel 5, Weaponmaster 10, or 5 and 5).
- Her pc.json has 0 with the Longsword, at level 1 and 2: as the book says. The HUD and the sheet leave out a locked Technique. A macro or a favorite still opens its roll, with a warning ("Locked: 10 Longsword Mastery unlocks it (now 0)"), and goes on.
- Not so for all of level 1: Durgan, Durnik and Kaela are locked too (0); Tobin (10, Lucas's word in v0.0.910), Sylwen (10) and Thaugrim (10, Master of One) have theirs.
- **Recommended: the pack.** Give both Avelines 10 Longsword Mastery (`weaponMastery: 10` in tools/content.mjs), as Tobin got: then the films and the test are true, and the book stays.
- The other way, the text: its Setup gives her 10 (as the recipe and by-code-g.md do now), and the films go on showing what she can't do yet.

**Hearthward and Tobin.** The test names "Tobin's Hearthward"; no Tobin has it. It is the Paladin's Hearth Domain, and Durgan (level 2) has it. **Recommended: the text** (Durgan in the Setup and in the Do).
