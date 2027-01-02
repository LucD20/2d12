# The checklist's automated tests: results

Built from foundry/twod12/checklist.json (system 0.0.892). 75 partial-pass, 10 manual, 2 partial-fail, 2 partial-pass+stale.

| Test | Group | Verdict | Left for Lucas |
|---|---|---|---|
| `n885-ruler-dt` | Now | partial-pass | Foundry's ruler label and total on the live map matching the squares used (the Wolf dragged through Fault Line's Line and the planks). |
| `n866-aura-move` | Now | manual | Durnik gaining and losing the Acolyte's Aura Effect as each movement ends, and no Aura outline through the fog of war. |
| `n866-hud` | Now | manual | Where the Mode card opens, the slash fading in under a second, and the Use stamps showing over a line end with nothing moving. |
| `n865-small-text` | Now | partial-pass | The finished Start of the Encounter card with no "done" by its title, folded "Your side" empty, and "vs DC" on the line of the sum's numbers in the Save window. |
| `n846-light` | Now | manual | Every surface in Light and Dark, a sheet keeping its own theme, and game.twod12.themeInfo() if one stays in the other scheme. |
| `n841-ruler-counts` | Now | partial-pass | The ruler's 4 before dropping, the bar taking 4, and game.twod12.rulerInfo()'s notification word ("assigned" or "defined") with no console error. |
| `n833-one-cost` | Now | partial-pass | On the live map, the ruler's number, the edge of the drawn area and the bar's squares being the same for Aveline, her Evade and the Ogre Chieftain. |
| `n832-drag-queue` | Now | partial-pass | The waypoint path and the quick drags on the live map (Foundry's movement events arriving in pieces), and no console error. |
| `n832-undo-shared` | Now | manual | Ctrl+Z as the GM and as the player putting Sylwen back where each drag started, with its squares and AP back on both screens, also after a reload; a non-owner can't undo. |
| `n831-cuir-terrain` | Now | partial-pass | The refusal message "Evade has 1 square left" and the ruler and the Evade's bar agreeing on the live map. |
| `n829-pressed-walks-away` | Now | partial-pass | It leaving at once when the orc walks 3 squares away, and when applied from 3 squares away, each with one chat line "Pressed ends on … (Orc Warrior no longer threatens it)". |
| `batch-1-editors-and-dmgwin` | Now | manual | Light-mode contrast, Escape closing Try it, the Damage window guards and focus, the hotbar scrim and the Target Glance words. The in-Foundry Stage recipe sets it up. |
| `rx7d-light` | Now | manual | The Reaction listing in the light theme: readable ink, keyword column, + Add as the bronze button. The in-Foundry Stage recipe sets it up. |
| `chain-save` | Now | partial-pass | Each player's own Save window opening in the chosen order (the GM gets Kaela's), the waiting rows dimmed, each Tier's damage rolled once, and the look of the rows. |
| `n880-console` | Now | partial-pass | No "turn log … does not exist in the EmbeddedCollection", "targets: 0 is not a valid choice" or "Cannot use 'in' operator to search for 'turn'" in the console when doing the three steps. |
| `n881-hud` | Now | partial-pass | Features and Talents in their own columns, a click showing the card above the line and a second closing it, the stamps hiding as the mouse leaves, and the Templar's tab listing its traits or "Nothing here.". |
| `n882-fixed-attr` | Now | partial-pass | Mind +1 shown set and greyed in the creation window and the class window, and only Body or Instinct asked (Kineticist: Body set, Mind or Appeal asked). |
| `n889-kindling` | Now | partial-pass | That no Reactions window shows, the card posts by itself, and the fire Zone appears on the fallen acolyte's square on the map. / That Tirza's and the Priest's moves into the square deal the damage (the Zone's entering trigger on the live map). / Kindling's Encounter · 0R on the sheet and the HUD (the card's text is checked). |
| `n857-hammer-then-beak` | Aveline | partial-pass | The Situational tab listing both at 0 AP, each opening the Basic Attack's window with the Nadziak on Blunt then Pierce, not Doomed, against any creature, and leaving when used. |
| `n880-warn-mark` | Aveline | partial-pass | That the ⚠ looks small and muted beside the name, and that hovering it really shows the reason (the mark, its place, its style rule and its tooltip text are checked). |
| `n880-weapon-distance` | Aveline | partial-fail | FAILED: her Basic Attack's opened card (actioncard.mjs buildActionCard, the card a sheet or HUD line opens) reads "Weapon (1 sq.)" too {"distance":"Distance: Weapon Target: One crea","why":"buildActionCard looks only at the Action's linked weaponId; the Basic Attack has none, so no weapon reaches distanceText"} / The same words on her sheet's rows, her HUD lines and the posted chat cards (the card text built here is the shared card model's). |
| `loh-line-distance` | Durgan | partial-pass | The card's chip reading "Advance 4" and the straight-line bar's words with an ally 5 or more squares away, and the move stopping at 4. |
| `rx7d-code` | Durgan | partial-pass | The code view's Save button turning off, and the "Only when…" list after "+ Add" showing only the creature's and their own facts. |
| `n858-wounding-shot` | Sylwen | partial-pass | The warning and the ⚠ after she moves 1 square (it reads the turn's move record, written by a live drag), and its hover text. |
| `armor-cuir-bouilli` | Sylwen | partial-pass | The Evade's drawn area showing the square at no extra, and the combatant's ignoreTerrain flag after clicking Evade. |
| `rules-one-square` | Sylwen | partial-pass | The movement area showing the 8 squares around her and the Effect's Speed −7 stepper reaching −20. |
| `rules-climb-cost` | Sylwen | partial-pass | Foundry's own ruler no longer adding its climbing cost on top (4 then 2 squares), and the movement area agreeing. |
| `dsn-effects-wait` | Kaela | manual | With Dice So Nice on: no dice on use, the Save rolling only its dice with the Effects after they land, the damage dice only on Damage. / A Vulnerable target's "Their Saves" and the Save card's sum reading "Vulnerable ▼N" once. |
| `n858-boss-punch` | Tobin | partial-pass | The Boon landing on Tobin by itself when the punch's damage lands, aimed at the punched orc; the Basic Attacks with and without its Boons; the chip aiming at the card's target. |
| `chain-order` | Tobin | partial-pass | The drag, the arrows and the crosses on the card, the numbers following, and every screen seeing the same order. |
| `chain-begin` | Tobin | partial-pass | The windows one after another on the player's screen, the Orc Warrior's 1 Bane from its Effect, each roll's card with the chain card moving under it. |
| `chain-gm` | Tobin | manual | With Tobin's player logged out, the GM gets every window, each against that creature's Instinct DC. |
| `n880-guard-ignored` | Tobin | partial-pass | How the chip and the ledger line look in the window and on the card. |
| `n885-shield-log` | Durnik Hearthguard | partial-pass | The Encounter Report's lines: the ally's reduction naming Shield of Faith, Durnik's Prevented, and "Would reach a plain PC" being the damage before the half. |
| `n884-talent-category` | Durnik Hearthguard | partial-pass | The head drawn at the far right of the sheet's card title. |
| `n867-judge-card` | Durnik Hearthguard | partial-pass | The card as posted when Durnik Judges at the start of the encounter and once with no target (the Apply effect button path). |
| `n865-judge-range` | Durnik Hearthguard | partial-pass | Judging an enemy more than 10 squares away at the start of an encounter (the start list's pick of who he can see). |
| `n886-strained` | Thaugrim | partial-pass | That the sheet's Speed box and the HUD's Advance line show the new number (the numbers themselves are checked). |
| `n885-stone-blood` | Thaugrim | partial-pass | The Reactions message offering Stone Blood and the Guard taking from that same hit (the live damage moment). |
| `n877-battering-charge` | Thaugrim | partial-pass | The picker accepting 2 squares and the line through an ally, and the lines on the Charge's Basic Attack card (and not on the HUD's). |
| `n874-combat-hallmark` | Thaugrim | partial-pass | The Rest window listing only his Combat Talents, the cost shown as 1 AP after picking "It costs 1 AP less", no question on the second use, and the question again after a Rest. |
| `n873-brutish-grip` | Thaugrim | partial-pass | Shove's buttons "Roll · Body" and "Roll · Signature vs. Body", Trip's also "Signature vs. Instinct", and no damage added by the Signature roll. |
| `n868-oa-reach` | Thaugrim | partial-pass | The Reactions message at 2 squares and none at 3, and Move back stopping on the last square within his Reach. |
| `n868-oa-stand` | Thaugrim | partial-pass | The Reactions message before the Orc stands, and its Basic Attack button hitting the Orc. |
| `n883-lay-a-hex` | Tirza | partial-pass | Crooked Step's card showing [Witch] and the line after Lay a Hex, the Effect leaving once the spell is rolled, and Hold the Hex's message when nothing can be extended. |
| `n883-witch-cards` | Tirza | partial-fail | FAILED: Feed on Misery shows [Witch]: its card has the Witch trait word {"card":"Feed on Misery Feature\nEvery bruise and tremor makes the next curse bite deeper.\nGold\nPassive Once per round, when your [Spell] targets a creature that already ","itemTraits":[],"packJsonTraits":"(no traits key in packs/_source/features/feed-on-misery.feature.json)","note":"tools/party1-playtest.mjs writes traits: [\"witch\"]; data.mjs FeatureData has no traits field, so the build drops it and buildFeatureCard has nothing to draw"} / That the sheet's rows and the class window open these cards and look right (the cards' text and the window's list are checked). |
| `n879-borrowed-pace` | Tirza | partial-pass | Tirza's +1 Speed against the faster Wolf and none against the Orc (it reads who she is aimed at, on the live combat), and the copies' durations matching hers. |
| `n876-crooked-step` | Tirza | partial-pass | The bottom bar asking before it moves, "Move 1, then Prone" ending the move, "Pay 1 AP" taking the AP once a turn, and a drag refused with "use Advance from the HUD". |
| `n875-reach-spell` | Tirza | partial-pass | The used card and the HUD line reading 16 sq. (the card built here shows no use's Distance), the out-of-range warning at 14 squares before and after and the Effect leaving once the roll is made. |
| `n867-hold-the-hex` | Tirza | partial-pass | The card's line "Ash Acolyte ✓ Riled 2 +1 round", and the chat line when the extension ends behind the wall. |
| `n865-witch-targets` | Tirza | partial-pass | That the card opens from the sheet and its Target line is laid out right (its words are checked). |
| `n862-mind-needle` | Tirza | partial-pass | The roll window: no Low Cover Bane on Mind Needle (naming Mind Needle as what ignores it) and no Cover row on Hexing Stare's Save. |
| `n863-feed-on-misery` | Tirza | partial-pass | That the second hit in the same round gets no 1d4! (the round's use is marked by the live roll), and the damage card listing it. |
| `n863-mind-needle-exposed` | Tirza | partial-pass | Ragde's roll window showing Low Cover (one level lower, naming Mind Needle (Exposed)) and Tirza's own still Medium (the roll's facts about who rolls, on the live roll). |
| `n864-frays-less-damage` | Tirza | partial-pass | The damage cards listing "Frays of Sleep (2 rounds): N less damage" on every Strike, Exhausted's hover text, and Exhausted leaving after 2 rounds. |
| `n862-frays-surge` | Tirza | partial-pass | The refusal at 0 Surge, and her Surge dropping from 1 to 0 when used (the live use). |
| `rx7b-shriek` | Goblin Sneak | partial-pass | The Reactions message offering it in the open and the chat line naming why behind the wall (the live map's Line of Effect). |
| `n880-hide-combat` | Goblin Sneak | partial-pass | The Hide card's list and the Hidden marks on the map (who can't see the goblin is read from the live canvas). |
| `last-gasp` | Grave Wisp | partial-pass | The order on the table: the damage card, then Dying Flare's card and Sylwen's Save, then her Evade. |
| `n885-ragde-notes` | Ragde | partial-pass | The Start of the Encounter list ticking its row by itself, long text wrapping with "More" under it, the Stone Slab button kept on the settled card, and Channel Elements' Special on its own line. |
| `n885-stonebind` | Ragde | partial-pass | The sheet's Steadiness box showing −1, and the Push's picker offering 2 squares on the map. |
| `n883-channel-elements` | Ragde | partial-pass | The class window drawing those sections, and the pick window when used. |
| `n878-fault-line` | Ragde | partial-pass | The placing: a square past 4 or without Line of Effect refused, Esc back to the first click, the red "Too far: X of 6 squares within 4 sq.", the button offering only empty squares, the slab blocking movement, and the slabs leaving with the Line after 2 rounds. |
| `n875-weapon-infusion` | Ragde | partial-pass | The Blast's own Distance and trait chips reading 2 sq. and [Melee] once a Gate's Mode is picked (the card built here shows the line but no Mode). / That the Effect is removed once the Blast is rolled, and Thrown at his next Action (the use path). |
| `n872-heat-haze-frequency` | Ragde | partial-pass | The "Used this encounter" warning in the roll window in each order (0 AP then 1 AP; 1 AP then 0 AP): the Version's flag is checked, the window's warning is not. |
| `n871-heat-haze-toggle` | Ragde | partial-pass | No "not your turn" question when used on another creature's turn, and no AP spent on the bar (the HUD's use path). |
| `n869-heat-haze-cover` | Ragde | partial-pass | The orc's roll window listing Medium cover from Ragde as 2 Field Banes (the level is checked; the window's line is not). / No Area button in the 0 AP dialog, both from the dialog and from the Token HUD. |
| `n862-channel-elements` | Ragde | partial-pass | The +1 Armor Defense and Steadiness on the sheet with the Earth Gate (they ask "on solid ground", which only the live map answers; headless: 0 then 0). / The start stack's card reading "Use · 0 AP" and the bar spending 0 AP, then 1 AP on his turn. |
| `n862-living-stone` | Ragde | partial-pass | That the Strike waits for the Reactions message, and the Guard lands before the damage (the live damage moment). |
| `n864-squares` | Ragde | partial-pass | The squares on the map (the nearest one to Ragde for the Critical), the targets kept, and all three gone when the combat ends. |
| `n862-elemental-blast` | Ragde | partial-pass | The pick window, the out-of-range warning on the 6-square goblin with the Earth Gate, and [Ranged] on the Fire Gate's card. |
| `n862-stonebind` | Ragde | partial-pass | The Save's Tier and the buttons on the card in the chat, and the icons on the orc's token. |
| `merge-ot-zone` | Ragde | partial-pass | Sight through the Zone on the live map: the goblin seen as Obscured with Heat Shimmer [OT] as the reason, and a line touching only the corner still Clear. |
| `you-too-zone` | Ragde | partial-pass | The Save for Ragde when "You too" is on and none when off, and the turn-end damage on him (the template's own toggle, on the live map). |
| `heat-shimmer-damage` | Ragde | partial-pass | The damage card after the goblin's Basic Attack (from Ragde) and none after its Advance, and the Effect leaving as it walks out (the live moment and the map). |
| `ash-priest` | Ash Cult | partial-pass+stale | Out of date: "or Hindered (EoT)": Word of Ash's Tier 3 now gives only Half-Blinded (EoT). / Out of date: Choking Smoke: the Priest no longer has it (Censer Smoke took its place in v0.0.890; test n890-priest covers it). / Out of date: "rolls Word of Ash": since v0.0.890 Feed the Pyre makes the one who downed the Acolyte Daunted of the priest (EoT) with no roll (test n890-priest). / The Aura's 2 squares on the map and the Boon showing in an ally's Save window; the Reactions message offering Feed the Pyre. |
| `pyre-guard` | Ash Cult | partial-pass | That the Reactions message offers Not One Step when a PC moves within 2 squares, and that its button opens Spear Thrust at that PC. |
| `ash-templar` | Ash Cult | partial-pass+stale | Out of date: "(Advance 2, then a Basic attack)": since v0.0.892 Shield the Faithful splits the damage, the templar taking the rounded-up half (test n892-templar). / The Save windows (one Instinct Save for each creature in the Emanation) and the Reactions message offering Shield the Faithful. |
| `ash-acolyte` | Ash Cult | partial-pass | The "−1 Tick" float on the token, the Advance moving the Wolf on any path, and pushing a Minor enemy into the ravine (the GM's call). |
| `n890-priest` | Ash Cult | partial-pass | That the Reactions message offers Feed the Pyre when the Acolyte goes Down, and that his next roll's window shows the 1 Bane while he sees the priest. / Dazed 1 taking an AP at his turn's start (combat bar). |
| `n892-templar` | Ash Cult | partial-pass | That the Reactions message opens on Tirza's Strike and Shield the Faithful appears in it (the trigger's terms are checked, not the live moment). / That the ring is placed after the Save cards and hits nobody on the spot, and that Thaugrim's turn end inside it posts the damage. |
| `n887-anoint` | Ash Cult | partial-pass | The Save's roll and the Effect icons on Thaugrim's token, and that Ash Catches shows as a Lingering with its Shake Off button. |
| `n887-ashfall` | Ash Cult | partial-pass | The roll windows: Tirza's roll at the Priest shows the Obscured Bane (Field), and the Priest's roll at Tirza shows the Boon (who sees whom through the Zone is computed on the live map). / The Zone's grey look on the map. |
| `n885-hud-discs` | GM | partial-pass | The pool colors, and the discs drawn under a token placed above their own. |
| `batch-b-motion-perf` | GM | manual | Smooth panning and zooming with the overlays on, and the Reaction chime muted by "Hit and collision sounds". The in-Foundry recipe sets it up. |
| `chain-save-crit` | GM | partial-pass | The gold Critical pill and "Stops" on Durgan's row, and the card folding to its head and chips once every damage is applied. |
| `fx5-zone-light` | GM | manual | A placed Zone taking a new row at once, and an applied light growing to 3 squares of Bright light, after editing them. |
| `log-map` | GM | partial-pass | The JSON button in the Encounter Log (live and after the fight) carrying this map, and a gridless scene giving no map with no error. |
| `stack-two-auras` | GM | partial-pass | The two instances an Aura keeps (the aura path is checked by the in-Foundry auto run stack-two-auras-auto), and on the dock one instance faint with no flicker when Aveline walks away. |

## n885-ruler-dt (partial-pass)

```
ok   the second diagonal (2) into the Line, which Foundry priced 4 (its x2): 3 (movepay.mjs hardStepCost)
ok   a square where a plank region and the Line overlap (Foundry: x4 = 4): 2
ok   the same through the mover's step cost (moverules.mjs stepCostOf: a Zone and a region on one square count once)
EYES Foundry's ruler label and total on the live map matching the squares used (the Wolf dragged through Fault Line's Line and the planks).
VERDICT partial-pass (3 ok, 0 failed, 1 for Lucas's eyes)
```

## n866-aura-move (manual)

```
EYES Durnik gaining and losing the Acolyte's Aura Effect as each movement ends, and no Aura outline through the fog of war.
VERDICT manual (0 ok, 0 failed, 1 for Lucas's eyes)
```

## n866-hud (manual)

```
EYES Where the Mode card opens, the slash fading in under a second, and the Use stamps showing over a line end with nothing moving.
VERDICT manual (0 ok, 0 failed, 1 for Lucas's eyes)
```

## n865-small-text (partial-pass)

```
ok   the world sets core's Dynamic Token Ring Fit Mode to Grid once (source text: twod12.mjs)
ok   no "One roll against DC" in the Save window's code, and no "nothing for the targets" (source text)
EYES The finished Start of the Encounter card with no "done" by its title, folded "Your side" empty, and "vs DC" on the line of the sum's numbers in the Save window.
VERDICT partial-pass (2 ok, 0 failed, 1 for Lucas's eyes)
```

## n846-light (manual)

```
EYES Every surface in Light and Dark, a sheet keeping its own theme, and game.twod12.themeInfo() if one stays in the other scheme.
VERDICT manual (0 ok, 0 failed, 1 for Lucas's eyes)
```

## n841-ruler-counts (partial-pass)

```
ok   3 squares with Sylwen's (an ally's space) second: 4 (her square costs 1 more) (moverules.mjs stepCostOf)
EYES The ruler's 4 before dropping, the bar taking 4, and game.twod12.rulerInfo()'s notification word ("assigned" or "defined") with no console error.
VERDICT partial-pass (1 ok, 0 failed, 1 for Lucas's eyes)
```

## n833-one-cost (partial-pass)

```
ok   one rule for the ruler and the area: the ford costs 1 more a square (stepCostOf 2, enterCostOf +1)
ok   4 squares with 2 in the ford: 6
ok   an Evade pays nothing for Sylwen's square (an ally's) and can't enter the ford
ok   a Large mover's step through the ford also costs 1 more, once (one square's facts, however many it covers)
EYES On the live map, the ruler's number, the edge of the drawn area and the bar's squares being the same for Aveline, her Evade and the Ogre Chieftain.
VERDICT partial-pass (4 ok, 0 failed, 1 for Lucas's eyes)
```

## n832-drag-queue (partial-pass)

```
ok   two quick drags of 2: 4 squares in all, one Advance (4 squares) paid once (movepay.mjs spendState)
ok   an Evade of 2 dragged 1 square twice ends after its squares; a third square is never free (it starts an Advance)
EYES The waypoint path and the quick drags on the live map (Foundry's movement events arriving in pieces), and no console error.
VERDICT partial-pass (2 ok, 0 failed, 1 for Lucas's eyes)
```

## n832-undo-shared (manual)

```
EYES Ctrl+Z as the GM and as the player putting Sylwen back where each drag started, with its squares and AP back on both screens, also after a reload; a non-owner can't undo.
VERDICT manual (0 ok, 0 failed, 1 for Lucas's eyes)
```

## n831-cuir-terrain (partial-pass)

```
ok   Cuir Bouilli's Evade: the first square of Difficult Terrain costs 1 (no extra), the second 2 (moverules.mjs enterCostOf, first / firstFree)
ok   a Zone's Difficult Terrain counts like a region (it no longer costs her nothing)
ok   with 1 Evade square left, the second (2) can't be paid by the Evade alone
EYES The refusal message "Evade has 1 square left" and the ruler and the Evade's bar agreeing on the live map.
VERDICT partial-pass (3 ok, 0 failed, 1 for Lucas's eyes)
```

## n829-pressed-walks-away (partial-pass)

```
ok   Pressed (threaten:yes) goes on Aveline with the Orc as its origin and ends when its origin stops threatening her
EYES It leaving at once when the orc walks 3 squares away, and when applied from 3 squares away, each with one chat line "Pressed ends on … (Orc Warrior no longer threatens it)".
VERDICT partial-pass (1 ok, 0 failed, 1 for Lucas's eyes)
```

## batch-1-editors-and-dmgwin (manual)

```
EYES Light-mode contrast, Escape closing Try it, the Damage window guards and focus, the hotbar scrim and the Target Glance words. The in-Foundry Stage recipe sets it up.
VERDICT manual (0 ok, 0 failed, 1 for Lucas's eyes)
```

## rx7d-light (manual)

```
EYES The Reaction listing in the light theme: readable ink, keyword column, + Add as the bronze button. The in-Foundry Stage recipe sets it up.
VERDICT manual (0 ok, 0 failed, 1 for Lucas's eyes)
```

## chain-save (partial-pass)

```
ok   before Begin: "4 creatures" in the head, each row once, and "4 Saves, top first" with one Begin (chatcards.mjs chainBlockHtml)
ok   its stop line: "The chain stops on a Critical."
ok   Begin: the first creature's Save is now, the order is locked
ok   while it runs the head says "1 of 4"
ok   a Save done: its row keeps its Tier and total, the next one is now
EYES Each player's own Save window opening in the chosen order (the GM gets Kaela's), the waiting rows dimmed, each Tier's damage rolled once, and the look of the rows.
VERDICT partial-pass (5 ok, 0 failed, 1 for Lucas's eyes)
```

## n880-console (partial-pass)

```
ok   the Difficult Terrain area's behavior offers Affects: Everyone / Allies / Enemies (source text: fxrules.mjs AFFECTS)
EYES No "turn log … does not exist in the EmbeddedCollection", "targets: 0 is not a valid choice" or "Cannot use 'in' operator to search for 'turn'" in the console when doing the three steps.
VERDICT partial-pass (1 ok, 0 failed, 1 for Lucas's eyes)
```

## n881-hud (partial-pass)

```
ok   the HUD has a Features tab for PCs and NPCs (hudview.mjs HUD_TABS_PC / _NPC)
EYES Features and Talents in their own columns, a click showing the card above the line and a second closing it, the stamps hiding as the mouse leaves, and the Templar's tab listing its traits or "Nothing here.".
VERDICT partial-pass (1 ok, 0 failed, 1 for Lucas's eyes)
```

## n882-fixed-attr (partial-pass)

```
ok   the Witch: Mind +1 fixed (no choice) and Body or Instinct +1 (classlevels.mjs pairOpts / pairText)
ok   the Kineticist: Body +1 fixed and Mind or Appeal +1
ok   a Witch PC's Attributes include the fixed Mind +1 (Tirza)
EYES Mind +1 shown set and greyed in the creation window and the class window, and only Body or Instinct asked (Kineticist: Body set, Mind or Appeal asked).
VERDICT partial-pass (3 ok, 0 failed, 1 for Lucas's eyes)
```

## n889-kindling (partial-pass)

```
ok   the Acolyte has Kindling, a Last Gasp Reaction with a trigger on its own fall
ok   moment.mjs uses a Last Gasp Reaction by itself (no Reactions window) (source text)
ok   a Last Gasp Reaction isn't blocked by its user being Down
ok   its card's after step places the fire Zone on its square: [HT: Entering] [V] 2 Fi, 2 rounds, at once (quick)
ok   entering: Tirza keeps [V] 2 Fi, the Priest 0 (Resistance Fire 2) (the chat card's damage math)
ok   Staggered (Reactions) blocks Kindling
ok   the chat line reads (tags taken out as spaces) "No Reactions: Ash Acolyte's [Kindling]: Staggered…"
ok   Kindling's card reads Encounter and 0R
ok   Assess's first Danger is Kindling, said as "a 0R Reaction" (assess.mjs's order and words, its list rebuilt as actionList does)
EYES That no Reactions window shows, the card posts by itself, and the fire Zone appears on the fallen acolyte's square on the map.
EYES That Tirza's and the Priest's moves into the square deal the damage (the Zone's entering trigger on the live map).
EYES Kindling's Encounter · 0R on the sheet and the HUD (the card's text is checked).
VERDICT partial-pass (9 ok, 0 failed, 3 for Lucas's eyes)
```

## n857-hammer-then-beak (partial-pass)

```
ok   used, it gives an Effect granting two Basic Attack uses, the first Blunt and the second Pierce, with the weapon that caused it
ok   the card itself has no button (its text links the book, no inline button)
ok   the uses last until the end of her turn
EYES The Situational tab listing both at 0 AP, each opening the Basic Attack's window with the Nadziak on Blunt then Pierce, not Doomed, against any creature, and leaving when used.
VERDICT partial-pass (3 ok, 0 failed, 1 for Lucas's eyes)
```

## n880-warn-mark (partial-pass)

```
ok   the Mattock comes with its Technique, Raven's Beak, whose Requirement is "The target is Prone."
ok   the roll window warns: the orc isn't Prone (its Requirement), and the Action can still be rolled
ok   the warning is drawn in the window (rolldlg.mjs dialogHtml: its warnings row)
ok   the chat card has a ⚠ (triangle-exclamation) right after its name, in its head
ok   its hover text (data-tooltip, and aria-label) is the window's reason
ok   the ⚠ has the card's muted, smaller style (cards-chat.css .cc-warn: the mute color, a font-size under 1em) (source text)
[twod12 Reactions] effectGain: offered none; left out: Push Through (Aveline (level 1): that would give them Daunted, that would give them Dazed 1, that would give them Exhausted 1 or that would give them Slowed 1)
ok   the second orc is Prone (the Condition, given through effects.mjs createEffect)
ok   against the Prone orc the window has no warning
ok   against the Prone orc the card has no ⚠
EYES That the ⚠ looks small and muted beside the name, and that hovering it really shows the reason (the mark, its place, its style rule and its tooltip text are checked).
VERDICT partial-pass (9 ok, 0 failed, 1 for Lucas's eyes)
```

## n880-weapon-distance (partial-fail)

```
ok   with the Mattock wielded, Raven's Beak's card reads "Weapon (1 sq.)" (it is linked to the Mattock)
ok   her Basic Attack made with the held Mattock (as the sheet's row and the chat card pick it) reads "Weapon (1 sq.)" (cardmodel.mjs, config.mjs distanceText)
FAIL her Basic Attack's opened card (actioncard.mjs buildActionCard, the card a sheet or HUD line opens) reads "Weapon (1 sq.)" too {"distance":"Distance: Weapon Target: One crea","why":"buildActionCard looks only at the Action's linked weaponId; the Basic Attack has none, so no weapon reaches distanceText"}
ok   with no weapon wielded: "Weapon"
EYES The same words on her sheet's rows, her HUD lines and the posted chat cards (the card text built here is the shared card model's).
VERDICT partial-fail (3 ok, 1 failed, 1 for Lucas's eyes)
```

## loh-line-distance (partial-pass)

```
ok   Durgan's Speed is 4
ok   the bar's words: "Advance up to 4 squares in a straight line toward the target" (source text: sitframe.mjs builds "in a straight line toward …")
EYES The card's chip reading "Advance 4" and the straight-line bar's words with an ally 5 or more squares away, and the move stopping at 4.
VERDICT partial-pass (2 ok, 0 failed, 1 for Lucas's eyes)
```

## rx7d-code (partial-pass)

```
ok   with "within": 3 after the moment, Save is off: the message is on Line 3 and says "within" isn't a key of a trigger (fxcode.mjs checkTrigger)
ok   removed, and 2 changed to 1: it saves
ok   its sentence reads "An enemy adjacent to them moves."
EYES The code view's Save button turning off, and the "Only when…" list after "+ Add" showing only the creature's and their own facts.
VERDICT partial-pass (3 ok, 0 failed, 1 for Lucas's eyes)
```

## n858-wounding-shot (partial-pass)

```
ok   the Hunting Bow brings Wounding Shot, whose Requirement says she hasn't left her square this turn
ok   without moving: no warning, the card has no ⚠
ok   the warning after moving is a warning, not a stop (source text: warnOnly)
EYES The warning and the ⚠ after she moves 1 square (it reads the turn's move record, written by a live drag), and its hover text.
VERDICT partial-pass (3 ok, 0 failed, 1 for Lucas's eyes)
```

## armor-cuir-bouilli (partial-pass)

```
ok   the Cuir Bouilli is in the compendium with a rule about the Evade and terrain
ok   with it, the Evade may end in Difficult Terrain (its free square: no extra); without it, it can't enter (moverules.mjs enterCostOf)
ok   the Advance pays as usual (1 more)
EYES The Evade's drawn area showing the square at no extra, and the combatant's ignoreTerrain flag after clicking Evade.
VERDICT partial-pass (3 ok, 0 failed, 1 for Lucas's eyes)
```

## rules-one-square (partial-pass)

```
ok   Speed 1, climbing 1 square (2): it costs 1 AP, one whole Advance (movepay.mjs payMove's floor)
ok   2 squares away while climbing: 2 AP per climbed square (4)
EYES The movement area showing the 8 squares around her and the Effect's Speed −7 stepper reaching −20.
VERDICT partial-pass (2 ok, 0 failed, 1 for Lucas's eyes)
```

## rules-climb-cost (partial-pass)

```
ok   without the Feature: climbing is clumsy for Sylwen (each square costs 2), walking isn't (movepay.mjs clumsyIn)
ok   with the Climb Feature dropped on her sheet: climbing is native (1 a square)
EYES Foundry's own ruler no longer adding its climbing cost on top (4 then 2 squares), and the movement area agreeing.
VERDICT partial-pass (2 ok, 0 failed, 1 for Lucas's eyes)
```

## dsn-effects-wait (manual)

```
EYES With Dice So Nice on: no dice on use, the Save rolling only its dice with the Effects after they land, the damage dice only on Damage.
EYES A Vulnerable target's "Their Saves" and the Save card's sum reading "Vulnerable ▼N" once.
VERDICT manual (0 ok, 0 failed, 2 for Lucas's eyes)
```

## n858-boss-punch (partial-pass)

```
ok   its Tier 1 text gives Boss Punch (Boon) through an @Effect button
ok   Boss Punch (Boon): Boons on the next [Strike] only against the creature it is aimed at
EYES The Boon landing on Tobin by itself when the punch's damage lands, aimed at the punched orc; the Basic Attacks with and without its Boons; the chip aiming at the card's target.
VERDICT partial-pass (2 ok, 0 failed, 1 for Lucas's eyes)
```

## chain-order (partial-pass)

```
ok   the Ogre Chieftain dragged to the top
ok   moved down one with its arrow
ok   the Orc Warrior removed with its cross
ok   targeted again: the Orc Warrior comes back last
ok   a player who doesn't own its user sees no handles and "… sets the order, then begins."
EYES The drag, the arrows and the crosses on the card, the numbers following, and every screen seeing the same order.
VERDICT partial-pass (5 ok, 0 failed, 1 for Lucas's eyes)
```

## chain-begin (partial-pass)

```
ok   one link at a time: "link 1 of 3", then "link 2 of 3" (chainrun.mjs linkWords)
ok   each against that creature's Appeal (the chip chosen once at Begin)
ok   the order can't change once begun, and Begin can't run twice
EYES The windows one after another on the player's screen, the Orc Warrior's 1 Bane from its Effect, each roll's card with the chain card moving under it.
VERDICT partial-pass (3 ok, 0 failed, 1 for Lucas's eyes)
```

## chain-gm (manual)

```
EYES With Tobin's player logged out, the GM gets every window, each against that creature's Instinct DC.
VERDICT manual (0 ok, 0 failed, 1 for Lucas's eyes)
```

## n880-guard-ignored (partial-pass)

```
ok   the orc has Guard 5, and Gap Thrust's own rule ignores all Guard (for Gap Thrust)
ok   the roll window's passives show "Ignores Guard: all 5" (its chip; the real useAction)
ok   the damage card's row for the orc: "Guard (all ignored)" at 0 (ccdamage.mjs rowPreview)
EYES How the chip and the ledger line look in the window and on the card.
VERDICT partial-pass (3 ok, 0 failed, 1 for Lucas's eyes)
```

## n885-shield-log (partial-pass)

```
ok   Shield of Faith halves the damage (heldDamage halve) on a Judged enemy's direct [Strike] at an ally
ok   a half another creature's card made counts in "Of it, class cards" (enclog.mjs cardShare)
ok   damage.mjs records the half with who made it (source text)
EYES The Encounter Report's lines: the ally's reduction naming Shield of Faith, Durnik's Prevented, and "Would reach a plain PC" being the damage before the half.
VERDICT partial-pass (3 ok, 0 failed, 1 for Lucas's eyes)
```

## n884-talent-category (partial-pass)

```
ok   Oath of Burden's head reads "Combat Talent 1" (config.mjs categoryText on its data)
ok   Bear the Blow's head reads "Combat Talent 1" (config.mjs categoryText on its data)
EYES The head drawn at the far right of the sheet's card title.
VERDICT partial-pass (2 ok, 0 failed, 1 for Lucas's eyes)
```

## n867-judge-card (partial-pass)

```
ok   the target line reads "Ash Acolyte ✓ Judged" (chatcards.mjs footHtml, hand-made card data)
ok   and no line "Ash Acolyte is Judged by Durnik…" under it
EYES The card as posted when Durnik Judges at the start of the encounter and once with no target (the Apply effect button path).
VERDICT partial-pass (2 ok, 0 failed, 1 for Lucas's eyes)
```

## n865-judge-range (partial-pass)

```
ok   the card reads "Target: An enemy you can see" with no Distance
ok   Judge has no Distance on the item
EYES Judging an enemy more than 10 squares away at the start of an encounter (the start list's pick of who he can see).
VERDICT partial-pass (2 ok, 0 failed, 1 for Lucas's eyes)
```

## n886-strained (partial-pass)

```
ok   Thaugrim starts at his folk's Speed, not Strained
ok   Resolve damage at his Resolve makes him Strained
ok   Strained: his Speed is 1 lower (not 2)
ok   his Advance moves that Speed
ok   the sheets' Strained text reads "Speed is lowered by 1" (and nowhere "by 2")
ok   Hindered too: the lower of Speed − 1 (3) and half his Speed (2)
EYES That the sheet's Speed box and the HUD's Advance line show the new number (the numbers themselves are checked).
VERDICT partial-pass (6 ok, 0 failed, 1 for Lucas's eyes)
```

## n885-stone-blood (partial-pass)

```
ok   Stone Blood: a Reaction on a direct melee [Strike]'s damage to Thaugrim
ok   used, Guard 6 lands on him by itself (an after step on you, not a card button)
ok   the Templar's Searing Cut is a direct melee [Strike], so it triggers Stone Blood
EYES The Reactions message offering Stone Blood and the Guard taking from that same hit (the live damage moment).
VERDICT partial-pass (3 ok, 0 failed, 1 for Lucas's eyes)
```

## n877-battering-charge (partial-pass)

```
ok   his Charge's line may be 2 squares and cross Difficult Terrain
ok   the Charge's Basic Attack gains "On Tier 2 or 3, the target is Pushed 1" with a button
ok   and, on a Bloodied target, "On Tier 3, the target is Prone"
ok   both only for the Basic Attack made through the Charge (not the HUD's own)
ok   nothing raises his Charge's distance (no +2)
EYES The picker accepting 2 squares and the line through an ally, and the lines on the Charge's Basic Attack card (and not on the HUD's).
VERDICT partial-pass (5 ok, 0 failed, 1 for Lucas's eyes)
```

## n874-combat-hallmark (partial-pass)

```
ok   the chosen Combat Talent always rolls his Signature Modifier
ok   once a rest: Unfailing or 1 AP less
ok   the two choices' words
EYES The Rest window listing only his Combat Talents, the cost shown as 1 AP after picking "It costs 1 AP less", no question on the second use, and the question again after a Rest.
VERDICT partial-pass (3 ok, 0 failed, 1 for Lucas's eyes)
```

## n873-brutish-grip (partial-pass)

```
ok   every weapon of his gains the shove and trip properties (so no hand is freed: no Release question)
ok   Shove and Trip may roll his Signature Modifier
EYES Shove's buttons "Roll · Body" and "Roll · Signature vs. Body", Trip's also "Signature vs. Instinct", and no damage added by the Signature roll.
VERDICT partial-pass (2 ok, 0 failed, 1 for Lucas's eyes)
```

## n868-oa-reach (partial-pass)

```
ok   Opportunity Attack: a Reaction to an enemy's movement
ok   with the Mattock's Range set to 2, his Opportunity Attack reaches 2 (moment.mjs distanceReach)
EYES The Reactions message at 2 squares and none at 3, and Move back stopping on the last square within his Reach.
VERDICT partial-pass (2 ok, 0 failed, 1 for Lucas's eyes)
```

## n868-oa-stand (partial-pass)

```
ok   it also answers an enemy's Stand (actionUse, action:name:stand, user:enemy), not an ally's
ok   used, it makes a 0 AP Basic Attack against the target (its button)
EYES The Reactions message before the Orc stands, and its Basic Attack button hitting the Orc.
VERDICT partial-pass (2 ok, 0 failed, 1 for Lucas's eyes)
```

## n883-lay-a-hex (partial-pass)

```
ok   Lay a Hex: the next [Spell] Action gains [Witch] and the card line "Lay a Hex: it has the [Witch] trait."
ok   its Effect ends once that spell is used (theyUseAction, at the latest at the turn's end)
ok   Crooked Step has no [Witch] of its own
ok   Hold the Hex may extend a curse whose cause carries [Witch] from her, and not one without it (extend.mjs extendable)
ok   extended: the curse has 1 more round
ok   Hold the Hex's button extends [Witch] effects by 1 round, ending on lost Line of Effect
EYES Crooked Step's card showing [Witch] and the line after Lay a Hex, the Effect leaving once the spell is rolled, and Hold the Hex's message when nothing can be extended.
VERDICT partial-pass (6 ok, 0 failed, 1 for Lucas's eyes)
```

## n883-witch-cards (partial-fail)

```
ok   Evil Eye is gone: no compendium document names it, Tirza has no such item
ok   Tirza has Hexing Stare, a Witch Feature (Round, 1 AP)
ok   Hexing Stare's card has Evil Eye's text: Save Mind; Tier 1 Riled 2 (1 round); Tier 2 Riled 1 (1 round); Tier 3 No effect
ok   Lay a Hex's card: Round, 0 AP, "Your next [Spell] Action this turn gains the [Witch] trait."
ok   the class window's Features (granted) are Hexing Stare, Lay a Hex, Hold the Hex and Feed on Misery, in that order
ok   the compendium's Witch class lists the same four
ok   Tirza's sheet has all four from that section (Class tab: Feed on Misery a Feature, the three Actions under Features)
ok   Crooked Step has no [Witch]: not in its traits, not on its card's trait line
ok   Hexing Stare, Lay a Hex and Hold the Hex show [Witch]
FAIL Feed on Misery shows [Witch]: its card has the Witch trait word {"card":"Feed on Misery Feature\nEvery bruise and tremor makes the next curse bite deeper.\nGold\nPassive Once per round, when your [Spell] targets a creature that already ","itemTraits":[],"packJsonTraits":"(no traits key in packs/_source/features/feed-on-misery.feature.json)","note":"tools/party1-playtest.mjs writes traits: [\"witch\"]; data.mjs FeatureData has no traits field, so the build drops it and buildFeatureCard has nothing to draw"}
EYES That the sheet's rows and the class window open these cards and look right (the cards' text and the window's list are checked).
VERDICT partial-fail (9 ok, 1 failed, 1 for Lucas's eyes)
```

## n879-borrowed-pace (partial-pass)

```
ok   Tier 1: Borrowed Pace (Bound) on the target and Borrowed Pace (Pace) on Tirza; Tier 2: no copying; Tier 3: nothing
ok   the target's Speed can't exceed Tirza's; Bound also copies her Prone and Hindered
ok   Pace: +1 Speed (Support) only while the target is faster than her
ok   all of them end when Tirza becomes Down, Bloodied or Strained
ok   the Wolf (Speed 7) is capped at Tirza's Speed (5) (data.mjs + speedmods.mjs)
ok   when Tirza gains Prone (its gain as effects.mjs gainView describes it), the Wolf's Bound copies it (effectcopy.mjs copiesFor)
ok   a condition other than Prone or Hindered isn't copied
EYES Tirza's +1 Speed against the faster Wolf and none against the Orc (it reads who she is aimed at, on the live combat), and the copies' durations matching hers.
VERDICT partial-pass (7 ok, 0 failed, 1 for Lucas's eyes)
```

## n876-crooked-step (partial-pass)

```
ok   Tier 1's curse (2 rounds): its first [Move] Action on its own turn asks a toll: 1 more AP, or 1 square then Prone
ok   Tier 2: the same, 1 round
EYES The bottom bar asking before it moves, "Move 1, then Prone" ending the move, "Pay 1 AP" taking the AP once a turn, and a drag refused with "use Advance from the HUD".
VERDICT partial-pass (2 ok, 0 failed, 1 for Lucas's eyes)
```

## n875-reach-spell (partial-pass)

```
ok   Mind Needle's Distance is 8
ok   Reach Spell: the next [Spell] Action's Distance times 2, with the line "Reach Spell: its Distance is doubled."
ok   it ends when that spell is used
ok   with it on, Mind Needle's card carries the line "Reach Spell: its Distance is doubled."
EYES The used card and the HUD line reading 16 sq. (the card built here shows no use's Distance), the out-of-range warning at 14 squares before and after and the Effect leaving once the roll is made.
VERDICT partial-pass (4 ok, 0 failed, 1 for Lucas's eyes)
```

## n867-hold-the-hex (partial-pass)

```
ok   Hexing Stare is a [Witch] Action, so its Riled can be extended
ok   Extend: Riled has one more round left
ok   lost Line of Effect with 2 left: back to its own time (1 round)
ok   lost Line of Effect with only the extra round left: it ends
EYES The card's line "Ash Acolyte ✓ Riled 2 +1 round", and the chat line when the extension ends behind the wall.
VERDICT partial-pass (4 ok, 0 failed, 1 for Lucas's eyes)
```

## n865-witch-targets (partial-pass)

```
ok   Hexing Stare: Target reads "One enemy" on every face of its card
ok   Hexing Stare: no "you perceive" anywhere on the card or in the item
ok   Crooked Step: Target reads "One enemy" on every face of its card
ok   Crooked Step: no "you perceive" anywhere on the card or in the item
ok   Crooked Step: Tier 2 reads "As Tier 1, but 1 round."
ok   Crooked Step: Tier 1 still says its 2 rounds, so Tier 2's "1 round" has something to shorten
ok   Hold the Hex: Target reads "One enemy suffering from…" on every face of its card
ok   Hold the Hex: no "you perceive" anywhere on the card or in the item
ok   Hold the Hex: the whole Target is "One enemy suffering from a condition or ongoing effect from one of your [Witch] Actions"
ok   the compendium's Hexing Stare, Crooked Step and Hold the Hex have the same Targets
EYES That the card opens from the sheet and its Target line is laid out right (its words are checked).
VERDICT partial-pass (10 ok, 0 failed, 1 for Lucas's eyes)
```

## n862-mind-needle (partial-pass)

```
ok   Mind Needle's own rule: it ignores Low Cover (for Mind Needle)
ok   Mind Needle is a [Strike]; Hexing Stare is a [Save], no Strike
EYES The roll window: no Low Cover Bane on Mind Needle (naming Mind Needle as what ignores it) and no Cover row on Hexing Stare's Save.
VERDICT partial-pass (2 ok, 0 failed, 1 for Lucas's eyes)
```

## n863-feed-on-misery (partial-pass)

```
ok   Mind Needle on a Riled goblin: Feed on Misery adds 1d4! [R] Psychic (bonus.mjs collectBonuses, the spell's own pool and subtype)
ok   on a goblin with no condition: nothing
ok   once a round (its rule)
EYES That the second hit in the same round gets no 1d4! (the round's use is marked by the live roll), and the damage card listing it.
VERDICT partial-pass (3 ok, 0 failed, 1 for Lucas's eyes)
```

## n863-mind-needle-exposed (partial-pass)

```
ok   the card's Strained line: on Tier 3, a button giving the target Mind Needle (Exposed), its Cover 1 level lower (EoT)
ok   Mind Needle (Exposed): rolls against it ignore one Cover level, for its enemies who aren't its origin, until the end of the turn
ok   put on the goblin, its origin is Tirza
EYES Ragde's roll window showing Low Cover (one level lower, naming Mind Needle (Exposed)) and Tirza's own still Medium (the roll's facts about who rolls, on the live roll).
VERDICT partial-pass (3 ok, 0 failed, 1 for Lucas's eyes)
```

## n864-frays-less-damage (partial-pass)

```
ok   Tier 1: Frays of Sleep (2 rounds) and Exhausted 1 (2 rounds); Tier 2: Frays of Sleep (1 round)
ok   every Strike of the orc: Frays of Sleep's 1d6 less damage (bonus.mjs collectLessDamage)
ok   never below 0 (bonus.mjs lowerDamage: 3 damage, 5 less, leaves 0)
ok   Exhausted 1 on the NPC: its Speed is 1 lower
ok   Exhausted gives its rolls 1 Bane (effects.mjs modifierList)
EYES The damage cards listing "Frays of Sleep (2 rounds): N less damage" on every Strike, Exhausted's hover text, and Exhausted leaving after 2 rounds.
VERDICT partial-pass (5 ok, 0 failed, 1 for Lucas's eyes)
```

## n862-frays-surge (partial-pass)

```
ok   Frays of Sleep's Version spends 1 Surge
ok   without it, the use is refused with "needs N Surge" (source text)
ok   Tier 1: 2d6! Psychic and Exhausted 1 (2 rounds)
EYES The refusal at 0 Surge, and her Surge dropping from 1 to 0 when used (the live use).
VERDICT partial-pass (3 ok, 0 failed, 1 for Lucas's eyes)
```

## rx7b-shriek (partial-pass)

```
ok   Goblin Shriek: a Reaction when a goblin ally goes Down, at the one who downed it, within 6
ok   used, it makes the goblin use Jeer against the attacker (its button)
ok   behind a wall: not offered, and the reason names Line of Effect (moment.mjs reactionSightWhy)
ok   in the open it may be used whether or not the Sneak sees the fallen goblin (only the target, the attacker, is asked about)
EYES The Reactions message offering it in the open and the chat line naming why behind the wall (the live map's Line of Effect).
VERDICT partial-pass (4 ok, 0 failed, 1 for Lucas's eyes)
```

## n880-hide-combat (partial-pass)

```
ok   out of combat: no limit (hide.mjs fightTokenIds gives null: every token counts)
ok   in a combat on this scene: only the combat's tokens (the Orc out of it is not among them)
ok   hideCandidates skips a token outside that set (source text)
EYES The Hide card's list and the Hidden marks on the map (who can't see the goblin is read from the live canvas).
VERDICT partial-pass (3 ok, 0 failed, 1 for Lucas's eyes)
```

## last-gasp (partial-pass)

```
ok   Dying Flare is a Last Gasp Reaction on the wisp's own fall: it goes off by itself (moment.mjs)
ok   its 1 Emanation asks a Save of the creatures around
ok   the Evade waits until the damage has landed (evadeafter.mjs evadeMayStart)
ok   and while the Down stack (Dying Flare) is open
ok   a Darting Blade with no damage starts the Evade at once
ok   Assess's Last Gasp line names Dying Flare (assess.mjs lastGaspText)
EYES The order on the table: the damage card, then Dying Flare's card and Sylwen's Save, then her Evade.
VERDICT partial-pass (6 ok, 0 failed, 1 for Lucas's eyes)
```

## n885-ragde-notes (partial-pass)

```
ok   a limit on Ragde blocks Heat Haze while he has no Fire Gate
ok   with the Fire Gate the lock no longer holds (facts.mjs on his Effects)
ok   nothing blocks Heat Shimmer
ok   the Fire Gate Critical's button reads "[HT: Turn]: [V] 2 Fi"
ok   the Earth Blast pushes only on a Critical, so a Tier 2 card has no Push line
EYES The Start of the Encounter list ticking its row by itself, long text wrapping with "More" under it, the Stone Slab button kept on the settled card, and Channel Elements' Special on its own line.
VERDICT partial-pass (5 ok, 0 failed, 1 for Lucas's eyes)
```

## n885-stonebind (partial-pass)

```
ok   the Ash Templar has Steadiness 1
ok   Stonebind Grit's Tier 1 gives its Steadiness Effect at value 2 (Steadiness −2)
ok   Steadiness reads −1 (defense.mjs steadinessOf)
ok   a Push 1 moves it 2 squares (forcedmove.mjs steadyValue: a negative Steadiness adds to Forced Movement)
EYES The sheet's Steadiness box showing −1, and the Push's picker offering 2 squares on the map.
VERDICT partial-pass (4 ok, 0 failed, 1 for Lucas's eyes)
```

## n883-channel-elements (partial-pass)

```
ok   the card's Effect reads "One of your Gates becomes your active Gate (EoE)."
ok   no Version's Effect names a Gate
ok   the pick offers Earth Gate and Fire Gate (its Modes)
ok   each gives its Gate and ends the other
ok   the class window's level 1 has Features (Channel Elements, Elemental Blast), Earth Gate (Living Stone) and Fire Gate (Heat Haze)
EYES The class window drawing those sections, and the pick window when used.
VERDICT partial-pass (5 ok, 0 failed, 1 for Lucas's eyes)
```

## n878-fault-line (partial-pass)

```
ok   Fault Line's Line becomes a Zone of Difficult Terrain for 2 rounds
ok   "Too far": a Line counts as within reach only when at least half its squares are (linearea.mjs halfWithin: 3 of 6 ok, 2 of 6 too far)
ok   the 3 AP Version's Stone Slab button places it in the Line (in:area) with its Defense from the Action
ok   the Stone Slab is a solid object that breaks at 5 damage
ok   its Defense is the Action's DC: 11 + Ragde's Power Modifier (objects.mjs actionDcOf)
EYES The placing: a square past 4 or without Line of Effect refused, Esc back to the first click, the red "Too far: X of 6 squares within 4 sq.", the button offering only empty squares, the slab blocking movement, and the slabs leaving with the Line after 2 rounds.
VERDICT partial-pass (5 ok, 0 failed, 1 for Lucas's eyes)
```

## n875-weapon-infusion (partial-pass)

```
ok   Reach: the next [Power, Strike] Action gets Distance 2, gains [Melee] and loses [Ranged]
ok   Reach's card line: "Weapon Infusion (Reach): Distance 2 sq., [Melee] instead of [Ranged]."
ok   Reach ends when he uses the next such Action (the roll)
ok   Thrown: Distance 4 / 8 / 12 sq. if shorter
ok   Thrown's card line with a Push 1 button
ok   Thrown lasts through that Action and ends at his next one (or the turn's end)
ok   with Reach on, the Blast's card carries the line "Weapon Infusion (Reach): Distance 2 sq., [Melee] instead of [Ranged]."
EYES The Blast's own Distance and trait chips reading 2 sq. and [Melee] once a Gate's Mode is picked (the card built here shows the line but no Mode).
EYES That the Effect is removed once the Blast is rolled, and Thrown at his next Action (the use path).
VERDICT partial-pass (7 ok, 0 failed, 2 for Lucas's eyes)
```

## n872-heat-haze-frequency (partial-pass)

```
ok   Heat Haze is an Encounter Action; its 0 AP Version is marked as not spending it (noFrequency), the 1 AP isn't
ok   the 0 AP Version places no Area (noArea)
ok   the use and the warning read noFrequency (source text)
EYES The "Used this encounter" warning in the roll window in each order (0 AP then 1 AP; 1 AP then 0 AP): the Version's flag is checked, the window's warning is not.
VERDICT partial-pass (3 ok, 0 failed, 1 for Lucas's eyes)
```

## n871-heat-haze-toggle (partial-pass)

```
ok   the smoke Effect is a Toggle (applied again by the same origin, it ends)
ok   used: on; used again: removed; once more: back (effects.mjs createEffect)
ok   its Version costs 0 AP
EYES No "not your turn" question when used on another creature's turn, and no AP spent on the bar (the HUD's use path).
VERDICT partial-pass (3 ok, 0 failed, 1 for Lucas's eyes)
```

## n869-heat-haze-cover (partial-pass)

```
ok   the 0 AP Version places no Area (noArea) and its Effect is Heat Haze (Smoke)
ok   a creature gives Low Cover by default (coverGivenBy 1)
ok   the smoke on Ragde without his Fire Gate: still Low
ok   with the Fire Gate too: Medium (coverGivenBy 2)
ok   with the smoke removed: Low again
EYES The orc's roll window listing Medium cover from Ragde as 2 Field Banes (the level is checked; the window's line is not).
EYES No Area button in the 0 AP dialog, both from the dialog and from the Token HUD.
ok   the 1 AP Version still has its Area (the item's 2 Emanation) and its fire Zone
VERDICT partial-pass (6 ok, 0 failed, 2 for Lucas's eyes)
```

## n862-channel-elements (partial-pass)

```
ok   Channel Elements is granted at the start of the encounter for 0 AP, and costs 1 AP otherwise
ok   its Earth Gate Version gives Living Stone (Earth Gate); its Fire Gate Version gives Fire Gate
ok   Living Stone (Earth Gate): Armor Defense +1 and Steadiness +1 while on solid ground and not in heavy armor
ok   the Gates are one group: the Fire Gate ends Living Stone (Earth Gate)
EYES The +1 Armor Defense and Steadiness on the sheet with the Earth Gate (they ask "on solid ground", which only the live map answers; headless: 0 then 0).
EYES The start stack's card reading "Use · 0 AP" and the bar spending 0 AP, then 1 AP on his turn.
VERDICT partial-pass (4 ok, 0 failed, 2 for Lucas's eyes)
```

## n862-living-stone (partial-pass)

```
ok   Living Stone is an Interrupt on a [Strike]'s damage to Ragde, only while Living Stone (Earth Gate) is on him
ok   used, it gives 4 Guard to Ragde (its after step)
ok   its Gate term holds with the Earth Gate and fails with the Fire Gate (facts.mjs on Ragde's own Effects)
EYES That the Strike waits for the Reactions message, and the Guard lands before the damage (the live damage moment).
VERDICT partial-pass (3 ok, 0 failed, 1 for Lucas's eyes)
```

## n864-squares (partial-pass)

```
ok   Stonebind Grit: the target's square, Difficult Terrain, 2 rounds, placed at once (quick, no window)
ok   Living Stone: his own square, Difficult Terrain, until the encounter ends, at once
ok   the Fire Gate's Critical: one square of the target, [HT: Turn] [V] 2 Fi, 1 round, at once
EYES The squares on the map (the nearest one to Ragde for the Critical), the targets kept, and all three gone when the combat ends.
VERDICT partial-pass (3 ok, 0 failed, 1 for Lucas's eyes)
```

## n862-elemental-blast (partial-pass)

```
ok   two Modes: Earth Gate and Fire Gate
ok   Earth: Blunt damage on every Tier, Distance 3
ok   Fire: Fire damage, Distance 4 / 8 / 12, [Ranged]
ok   no Push on the Fire Gate's Tier 3 (the Earth Gate's Critical pushes; the Fire Gate's places burning ground)
EYES The pick window, the out-of-range warning on the 6-square goblin with the Earth Gate, and [Ranged] on the Fire Gate's card.
VERDICT partial-pass (4 ok, 0 failed, 1 for Lucas's eyes)
```

## n862-stonebind (partial-pass)

```
ok   Tier 1: Hindered for 2 rounds; Tier 2: Hindered for 1 round (its buttons)
ok   Tier 1: its Effect is Stonebind Grit (2 rounds), value 2
ok   Tier 1: the orc's Steadiness is 2 lower
ok   Tier 2: its Effect is Stonebind Grit (1 round), value 1
ok   Tier 2: the orc's Steadiness is 1 lower
EYES The Save's Tier and the buttons on the card in the chat, and the icons on the orc's token.
VERDICT partial-pass (5 ok, 0 failed, 1 for Lucas's eyes)
```

## merge-ot-zone (partial-pass)

```
ok   Heat Shimmer: a 2 Burst, kept on the map for 1 round
ok   its hover card says "Everyone: [OT: Obscured]" and 1 round
EYES Sight through the Zone on the live map: the goblin seen as Obscured with Heat Shimmer [OT] as the reason, and a line touching only the corner still Clear.
VERDICT partial-pass (2 ok, 0 failed, 1 for Lucas's eyes)
```

## you-too-zone (partial-pass)

```
ok   "You too" on: the hover card says "Everyone"
ok   "You too" off: "Everyone but you" (the Zone's rows leave its origin out unless "You too" is on)
ok   the Zone burns 1d4! Fire at the turn's end
EYES The Save for Ragde when "You too" is on and none when off, and the turn-end damage on him (the template's own toggle, on the live map).
VERDICT partial-pass (3 ok, 0 failed, 1 for Lucas's eyes)
```

## heat-shimmer-damage (partial-pass)

```
ok   the Zone gives everyone inside Shimmering Heat (a Zone's givesEffect row: it goes when the creature leaves)
ok   Shimmering Heat: [V] 2 Fi after an Action its bearer uses that didn't move it
EYES The damage card after the goblin's Basic Attack (from Ragde) and none after its Advance, and the Effect leaving as it walks out (the live moment and the map).
VERDICT partial-pass (2 ok, 0 failed, 1 for Lucas's eyes)
```

## ash-priest (partial-pass+stale)

```
ok   Word of Ash deals [R] Psychic (Resolve pool) on Tiers 2 and 3
ok   its Tier 3 gives Half-Blinded (EoT)
STALE "or Hindered (EoT)": Word of Ash's Tier 3 now gives only Half-Blinded (EoT).
STALE Choking Smoke: the Priest no longer has it (Censer Smoke took its place in v0.0.890; test n890-priest covers it).
ok   Sermon of Ash is a 2-square Aura giving allies (and the Priest) an Effect
ok   that Effect gives 1 Boon on its bearer's Saves
ok   Feed the Pyre is offered when an Ashbound ally goes Down, against the one who downed it
STALE "rolls Word of Ash": since v0.0.890 Feed the Pyre makes the one who downed the Acolyte Daunted of the priest (EoT) with no roll (test n890-priest).
EYES The Aura's 2 squares on the map and the Boon showing in an ally's Save window; the Reactions message offering Feed the Pyre.
VERDICT partial-pass+stale (5 ok, 0 failed, 1 for Lucas's eyes, 3 out of date)
```

## pyre-guard (partial-pass)

```
ok   Not One Step: a Reaction on an enemy's movement within 2 squares
ok   it uses Spear Thrust against the mover (its @Use button)
ok   Spear Thrust reaches 2 (its Distance is its weapon's reach: the Spear; moment.mjs distanceReach)
ok   Sweep the Legs: a Strike at Reach, Prone on its Tier 3
ok   its card's Target says up to two creatures
EYES That the Reactions message offers Not One Step when a PC moves within 2 squares, and that its button opens Spear Thrust at that PC.
VERDICT partial-pass (5 ok, 0 failed, 1 for Lucas's eyes)
```

## ash-templar (partial-pass+stale)

```
ok   Brand of Dread rolls Arms against Armor Defense
ok   it deals [R] Slash
ok   Call of the Pyre has a Pulled button on Tiers 2 and 3, none on Tier 1
ok   Pyre Burst: a 1 Emanation Save against Instinct
ok   Shield the Faithful is offered when a PC's Strike damages an Ashbound ally within 2 squares
STALE "(Advance 2, then a Basic attack)": since v0.0.892 Shield the Faithful splits the damage, the templar taking the rounded-up half (test n892-templar).
EYES The Save windows (one Instinct Save for each creature in the Emanation) and the Reactions message offering Shield the Faithful.
VERDICT partial-pass+stale (5 ok, 0 failed, 1 for Lucas's eyes, 1 out of date)
```

## ash-acolyte (partial-pass)

```
ok   the Acolyte is a Minion with 3 ticks (its Health is its ticks)
ok   four Acolytes go in squads of 2 (roundrules.mjs: one squad for every 2 Minions)
ok   a lost tick floats "−1 Tick" (two: "−2 Ticks")
ok   Ember Toss deals Resolve damage
ok   the Wolf's Bite: an Evade 1 button after it, Prone on Tier 3
ok   Pounce is a [Move] Strike whose card offers the Advance
ok   The Sunken Road has the ravine as a region the GM handles (no behavior kills by itself)
EYES The "−1 Tick" float on the token, the Advance moving the Wolf on any path, and pushing a Minor enemy into the ravine (the GM's call).
VERDICT partial-pass (7 ok, 0 failed, 1 for Lucas's eyes)
```

## n890-priest (partial-pass)

```
ok   in the 1 Burst only Thaugrim and Tirza are kept; the Acolyte (Resistance Fire 2) is left out (rulequery.mjs areaTargetFits)
ok   the Area part's sentence: "Only a creature that has no Fire Resistance or Immunity"
ok   Censer Smoke is a [Power] Save with no attack roll, its card asks a Body Save, and the Priest's Power Save DC is 14
ok   Tier 1: Dazed 1 and Half-Blinded (EoT); Tier 2: Half-Blinded (EoT); no Tier deals damage
ok   Feed the Pyre is offered when an Ashbound ally goes Down, and answers the one who downed it
ok   used, it makes no roll and makes him Daunted of the priest (EoT)
ok   Daunted on Durnik, from the priest, EoT: 1 Bane on his rolls, only while he sees the priest (its rule's terms)
EYES That the Reactions message offers Feed the Pyre when the Acolyte goes Down, and that his next roll's window shows the 1 Bane while he sees the priest.
EYES Dazed 1 taking an AP at his turn's start (combat bar).
VERDICT partial-pass (7 ok, 0 failed, 2 for Lucas's eyes)
```

## n892-templar (partial-pass)

```
ok   Searing Cut's damage is Fire on every Tier that deals damage, and its Critical
ok   Brand of Dread's Tier 3 adds Daunted of the templar (EoT) (its Tier 3 button)
ok   Daunted: 1 Bane on its bearer's rolls while it sees its origin
ok   Shield the Faithful: an Interrupt on an enemy's direct [Strike] damaging an Ashbound ally within 2 squares
ok   the Acolyte is Ashbound
ok   used, it splits the damage: Half to you (rounded up)
ok   7 damage: the Templar takes 4, the Acolyte 3 (share.mjs splitComps)
ok   Pyre Burst's Tier 1 is [V] 13 + 2d12 Fi
ok   then its 1 Emanation becomes [HT: Turn] [V] 2 Fi for 2 rounds, placed at once (quick), not on entering
ok   at a turn's end inside: Thaugrim keeps [V] 2 Fi, the Ashbound 0 (Resistance Fire 2)
EYES That the Reactions message opens on Tirza's Strike and Shield the Faithful appears in it (the trigger's terms are checked, not the live moment).
EYES That the ring is placed after the Save cards and hits nobody on the spot, and that Thaugrim's turn end inside it posts the damage.
VERDICT partial-pass (10 ok, 0 failed, 2 for Lucas's eyes)
```

## n887-anoint (partial-pass)

```
ok   Anoint in Ash is a Save spell whose Tier 1 gives Anointed in Ash and Tier 2 Anointed in Ash (Tier 2), Tier 3 nothing
ok   its card asks an Instinct Save
ok   Thaugrim gains Anointed in Ash, ending at the end of the turn (EoT)
ok   the Templar's Fire damage to him is 3 higher (8 becomes 11; the damage card's own math)
ok   a Fire hit gives him Ash Catches
ok   Ash Catches: 1d4 Fire at his turn's end, ended by a Save rolled with Shake Off (better of Body or Instinct)
ok   a Slash hit gives no Ash Catches, and its damage is unchanged
ok   Tier 2: Weakness (Fire) 2 only (8 Fire becomes 10), and a Fire hit gives no Ash Catches
EYES The Save's roll and the Effect icons on Thaugrim's token, and that Ash Catches shows as a Lingering with its Shake Off button.
VERDICT partial-pass (8 ok, 0 failed, 1 for Lucas's eyes)
```

## n887-ashfall (partial-pass)

```
ok   Ashfall places a 1 Burst Zone for 2 rounds, grey
ok   its row makes the Area Obscured
ok   the row holds for Tirza (no Fire Resistance) and not for the Priest (Resistance Fire 2)
ok   its sentence says so
ok   with Cinder Mantle on (it gives Resistance Fire), the row no longer holds for Tirza
EYES The roll windows: Tirza's roll at the Priest shows the Obscured Bane (Field), and the Priest's roll at Tirza shows the Boon (who sees whom through the Zone is computed on the live map).
EYES The Zone's grey look on the map.
VERDICT partial-pass (5 ok, 0 failed, 2 for Lucas's eyes)
```

## n885-hud-discs (partial-pass)

```
ok   the HUD's pools: Searing Cut [V]; Brand of Dread and Call of the Pyre [R] (hudview.mjs poolsOf)
ok   the line shows it before its Distance, classed by pool (r)
ok   a disc that lies on another token is one layer under the tokens (source text: tokenhalo.mjs; grit-disc-order.mjs runs it)
EYES The pool colors, and the discs drawn under a token placed above their own.
VERDICT partial-pass (3 ok, 0 failed, 1 for Lucas's eyes)
```

## batch-b-motion-perf (manual)

```
EYES Smooth panning and zooming with the overlays on, and the Reaction chime muted by "Hit and collision sounds". The in-Foundry recipe sets it up.
VERDICT manual (0 ok, 0 failed, 1 for Lucas's eyes)
```

## chain-save-crit (partial-pass)

```
ok   the head says "stopped at link 2" (chatcards.mjs chainParts)
ok   Durgan's row stops, Sylwen's is "Not reached"
ok   the last line: "The chain stops: Durgan's Save is a Tier 3, a Critical."
ok   the Encounter Log's words: "2 of 3, stopped at Durgan" (chainrun.mjs chainOutcome)
EYES The gold Critical pill and "Stops" on Durgan's row, and the card folding to its head and chips once every damage is applied.
VERDICT partial-pass (4 ok, 0 failed, 1 for Lucas's eyes)
```

## fx5-zone-light (manual)

```
EYES A placed Zone taking a new row at once, and an applied light growing to 3 squares of Bright light, after editing them.
VERDICT manual (0 ok, 0 failed, 1 for Lucas's eyes)
```

## log-map (partial-pass)

```
ok   text rows the scene's size plus a border of # (mapexport.mjs mapText, hand-made scene)
ok   "#" on the squares the wall passes through and under the Tile, "~" on the Difficult Terrain, "." elsewhere
ok   a wall exactly on a grid line: in walls, but no # beside it
EYES The JSON button in the Encounter Log (live and after the fight) carrying this map, and a gridless scene giving no map with no error.
VERDICT partial-pass (3 ok, 0 failed, 1 for Lucas's eyes)
```

## stack-two-auras (partial-pass)

```
ok   the same Effect given by two allies counts once on Sylwen (rulequery.mjs rulesOfType, the new Stacking; given through createEffect, not the aura path)
EYES The two instances an Aura keeps (the aura path is checked by the in-Foundry auto run stack-two-auras-auto), and on the dock one instance faint with no flicker when Aveline walks away.
VERDICT partial-pass (1 ok, 0 failed, 1 for Lucas's eyes)
```
