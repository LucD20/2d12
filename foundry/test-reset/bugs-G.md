# Bugs found by group G (first sign in, its switches by hand)

Certain: 1, 2. Very likely: 3. Doubts, maybe on purpose: 4, 5, 6. No fix was made.

## 1. The HUD says "Dying" or "Shattered" for an NPC that is Dead

- What the test says: conditions-by-hand, last step: "The orc's sheet and HUD say Down". The rules (Chapter 4, NPCs Going Down; v0.1.73): an NPC dies or falls Unconscious, it never keeps fighting and never breaks.
- What the code does: the sheet says "Down · DEAD", the token's ribbon "DEAD", the HUD's word is "Dying" (Vigor damage) or "Shattered" (Resolve damage). It is so with every switch on too, for every NPC killed in play and then selected.
- Where: `foundry/twod12/module/hud.mjs:161-162` (`healthOf`: `downState(s, statuses)`) and `module/sheetmodel.mjs:151` (`downState` reads "dead" only when the states are set by hand, and doesn't know an NPC). `module/pcsheet.mjs:211` has the correction for the sheet alone.
- See it: `node foundry/twod12/tools/tests/checklist/_npc-down-word.mjs`, the 2nd and 3rd checks. In Foundry: kill an Orc Warrior, click its token. The live part `conditions-by-hand#5.2` is red for it (and for 3).
- How sure: certain.
- Smallest fix: move the line of pcsheet.mjs:211 into `downState` behind a third argument (npc), and give it from both places: "Dead" when Lethal damage is more than Nonlethal, "Unconscious" when less, "Dead or Unconscious" when equal.

## 2. With Foundry's Interface volume at 0 the Reaction chime still sounds, at half volume

- What the setting says: the system's sounds play "at Foundry's interface volume" (hud.mjs:1318's own words).
- What the code does: `Number(...) || 0.5` turns 0 into 0.5, so the chime plays while every other cue is silent. The same for the first sign in window's "Play" of the chime.
- Where: `foundry/twod12/module/hud.mjs:1323`.
- See it: read there; seen on the bench too (volume 0: 11 of the 12 Play buttons were silent, the chime was not).
- How sure: certain.
- Smallest fix: use `interfaceVolume()` of rollaudio.mjs, which has it right.

## 3. "Bloodied, Strained and Down" switched on again doesn't make an NPC at 0 Dead

- What the test says: "The orc's sheet and HUD say Down, from the damage it has."
- What the code does: it is Down on the sheet, and Bloodied and Strained are set, but it gets no Dead: no skull, its turns still come, the token says "DYING". The next change of its damage makes it Dead. A PC at 0 should get no Down window either until then (read in down.mjs, not tried).
- Where: `foundry/twod12/module/autolevel.mjs:32` (`statesChanged` toggles Bloodied and Strained only); Dead is set by `checkDead` in `module/twod12.mjs:667`, on an update of the actor.
- See it: `_npc-down-word.mjs`, the last check.
- How sure: sure that it happens; whether it should be so is Lucas's to say. The Expect only asks for "Down".
- Smallest fix: export `checkDead` and call it for each NPC in `statesChanged`.

## 4. "Auras and Zones" switched off, then a Zone placed at once: nobody in it is asked

- What the code does: what stands in a Zone the first time the scene is read after the switch counts as "there before" (zone.mjs `offersIn`, on purpose for Zones already on the map). Nothing reads the scene when the switch turns, so a Zone placed right after it is that first reading: Durgan and Kaela inside Hearthward get no line. Once a turn has ended in between, both are named.
- Where: `foundry/twod12/module/zone.mjs:126` (`offersIn`) and aura.mjs the same way; the setting has no onChange (`autolevel.mjs:66`).
- How sure: sure that it happens (tried headless: no line; with one reading before, "Hearthward: Durgan: Hearthward (Boon); Kaela: Hearthward (Boon)"). Rare in play.
- Smallest fix: `onChange: () => { scheduleZoneRefresh(); scheduleAuraRefresh(); }` on autoZones.

## 5. On a slow server the first sign in window opens before the question about the sheets

- What the test says: "after any question about updating the sheets".
- What the code does: the window waits 1.5 s and then looks for an open question. The question itself comes only after a write to the server (`refreshAskedFor`). If that write takes longer than 1.5 s, the window opens first and the question comes over it. Nothing is lost.
- Where: `foundry/twod12/module/firstsignin.mjs:270-277`; `module/refresh.mjs:107-115`.
- How sure: sure for a write of 2.5 s (tried headless: both are open). How often a hosted world is that slow isn't known.
- Smallest fix: refresh.mjs keeps the promise of its question; the window waits for it, then for the pick window.

## 6. The line under the End of Turn card has no comma

- What the test says: "Kaela: Lingering, Pressed 2 ends". The code writes the two chips with a space between them: "Kaela: Lingering Pressed 2 ends" (`module/byhand.mjs` `jobsLine`, `join(" ")`). Each is a chip of its own, so it can be read. Very likely only the text's way of writing it.
