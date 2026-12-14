# Checklist triage C: the gameplay fixes (v0.0.750 to v0.0.756)

Slice: folk-gold, fx5-behavior, fx-save-vulnerable, dsn-effects-wait, formula-numbers, fx5-zone-light. Read against `foundry/to-test.md`, the v0.0.750 and v0.0.756 changelog entries and the automated tests (t513 for all six fixes of v0.0.756; t357, t397, t381, t500, t503, t504, t507 for the rest).

**None is NOW.** Each of these fixes shows itself on the first turn that uses it, a failure is narrow (one Reaction, one Condition, one card) and blocks no other work. The logic of every v0.0.756 fix is in t513; what is left for a human is the click, the drag and the dice, which a playtest gives for free.

| id | decision | owner | new one-line Do → Expect | reason |
|---|---|---|---|---|
| folk-gold | PLAYTEST | **Orc Warrior** (on Durgan; on Tobin) | When the Orc Warrior's axe (melee) damages Durgan: Pass on Steel Rebound, then Use Stone Blood → both were offered ("A [Melee, Strike] Action damages you"), passing one leaves the other. When it damages Tobin → Catch the Blade is offered. Its Javelin → offers none. | (next row) |
| folk-gold (cont.) |  |  |  | The Orc hitting a PC in melee is the most common turn of any playtest. t513 holds the answer logic (Pass alone, Use passes the other); t488 the offer's words. Only the click is left. Dropped from the text: checking each Reaction's Effects on the Orc (old, passed behavior). |
| fx5-behavior (Prone) | PLAYTEST | **Orc Warrior** (Trip) / GM | When the Orc Warrior's Trip leaves a PC Prone: drag that token on the Orc's turn and on its own, try its Advance, then Crawl → every drag refused ("… can't move (Prone)"), Advance refused, the Crawl's square moves it. After the combat ends, drag a still-Prone token → it moves. | (next row) |
| fx5-behavior (Prone) (cont.) |  |  |  | Trip is in the Orc's kit, so Prone comes up by itself. t513 holds every case of `dragBlockedBy` and its wiring before the turn check; a human only confirms the drag in Foundry. Dropped: "remove Prone, Advance 2, Prone again, drag the squares left" (a contrived sequence; t513's "squares left from an Advance" case covers it). |
| fx5-behavior (Unburnt) | PLAYTEST | **Kaela** | When Kaela's own fire area covers her → she takes none of it (Unburnt). | One clause, seen the first time she catches herself. t503 and t507 hold the rule's `when`. |
| fx5-behavior (Armor of Faith, Blade and Bow, Tobin's chips) | DROP | | | "Not automated yet" on the two cards is t357. "Tobin's chips read as in v0.0.749" is the frozen answers of t501/t504, and nobody can compare against a version from memory; a wrong chip shows on his first attack anyway. |
| fx-save-vulnerable | MERGE with dsn-effects-wait (Kaela's line) + DROP the rest | **Kaela** | (in Kaela's line below) "… if the target has Vulnerable, 'Their Saves' and the Save card's sum read Vulnerable ▼N once." | The doubled number is four checks in t513 (`nameLessCount`, Their Saves' line, the card's sum, the dialog's line). Dropped: changing Vulnerable with the Save dialog closed / open (a GM never does it mid-roll; Rev 2 already retested it once). |
| dsn-effects-wait | PLAYTEST (takes fx-save-vulnerable's display) | **Kaela** (Blood Bloom); **Orc Warrior** (Trip) | Kaela, Dice So Nice on: when she uses Blood Bloom → no dice roll on use; the target's Save rolls only the Save's dice and its Effects appear after they land; the damage dice roll only on the card's Damage button; a Vulnerable target reads "Vulnerable ▼N" once. Orc Warrior: when Trip gets a Tier 2 → Prone appears after the dice land. | (next row) |
| dsn-effects-wait (cont.) |  |  |  | Dice So Nice can't run in the tests (t513 only reads the code's order), but a wrong order is plain on the first Save spell of the night. Dropped: the second pass with the system's roll animation off (a settings permutation; try it only if Lucas plays with it off). |
| formula-numbers (Slowed's squares) | PLAYTEST | **GM** (whoever gets Slowed; Push Through gives it) | When a creature is Slowed N: look at its AP squares on the combat strip and on its sheet, before and after its turn ends → no squares added; after its turn N are struck, the sheet's the same dashed diamond as the strip's (no ×); its Speed is halved. | A look, not a procedure. t513 holds the shared `--ui-ap-struck` token and the sheet's markup; t498 the AP rule. If nobody is Slowed in the playtest, the GM gives Slowed 2 to the Orc Warrior from the token HUD once (10 seconds). |
| formula-numbers (Charge, Cinder Mantle) | PLAYTEST | **Durgan**; **Kaela** | Durgan, when he Charges → he moves his Speed, at least 3. Kaela, when she casts Cinder Mantle → Guard 2 + her Power Modifier and Fire Resistance of the same. | Each is one number read on the turn that uses it. The formulas are in the tests (t397, t381 for Cinder Mantle; the Charge tests). "Hindered on the Orc" and "No console error" dropped: nothing to see beyond the above. |
| fx5-zone-light (the Zone and the light in play) | PLAYTEST | **Kaela**; **Aveline** | Kaela, when she places Burning Ground → a creature moving in takes its Hazardous Terrain. Aveline, when she Smites → her token gains Smite's light, and it goes out when the Effect ends. | Both are their signature Actions; this is the part of v0.0.750's rename that matters in play. t500 holds the Zone's rows. |
| fx5-zone-light (editing a placed Zone, editing the applied light) | PLAYTEST, once | **GM** | Once, while Burning Ground is on the map: double-click it, add a Difficult Terrain row, save → the area takes it at once (squares, origin, rounds stay). Once, while Smite's light is on: open the Effect from Aveline's dock, Bright 1 → 3, save → the token's light grows. | (next row) |
| fx5-zone-light (editing a placed Zone, editing the applied light) (cont.) |  |  |  | No automated test sees a placed Region or a token's light follow an edit (only the hooks exist: `areafx.mjs` on `updateRegion`, `updateActiveEffect`), so this is the one check of the slice that only Foundry can answer. But it is a GM tool used rarely, a failure harms nothing else, and it has sat untried since v0.0.750. Not NOW; if Lucas wants the list shorter still, this is the row to drop. |

## By PC / NPC (what the checklist would show)

- **Orc Warrior:** (1) axe on Durgan / Tobin: Stone Blood, Steel Rebound, Catch the Blade offered, Pass answers one; the Javelin offers none. (2) Trip: Prone appears after the dice; the Prone token's drags are refused in combat, Advance refused, Crawl moves it; out of combat it drags.
- **Kaela:** (1) Blood Bloom: no dice on use, the Save's dice only, Effects after the dice, damage on its button; Vulnerable ▼N once. (2) Her own fire doesn't burn her. (3) Cinder Mantle's Guard and Fire Resistance. (4) Burning Ground hurts who walks in.
- **Durgan:** Charge moves Speed, at least 3.
- **Aveline:** Smite's light on, and out when it ends.
- **GM:** Slowed's squares (strip and sheet alike); once: edit a placed Burning Ground, edit Smite's applied light.

## Totals

- Tests in: **6**.
- NOW: **0**.
- PLAYTEST: **5** tests, rewritten as 11 one-line "watch for" items under 5 owners (Orc Warrior 2, Kaela 4, Durgan 1, Aveline 1, GM 3).
- MERGE: **1** (fx-save-vulnerable into Kaela's Blood Bloom line).
- DROP (whole clauses): Armor of Faith / Blade and Bow / Tobin's chips; Vulnerable changed with the dialog closed and open; Prone's "squares left" sequence; the roll-animation-off pass; the Reactions' Effects on the Orc.
- Net for the "do it now" list: **6 → 0**.
