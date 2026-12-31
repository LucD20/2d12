# The mockups: what each one decided

One line for each folder or loose file here. **Search it (`grep -n -i 'WORD' foundry/mockups/README.md`), then open only the one you need:** the folder is 407 MB, and a wide search in it reads thousands of drawings.
A mockup is a record of a choice, never of today's look: the code and `foundry/twod12/styles/STYLE-MAP.md` are. The letter is the option Lucas picked; the version is the one that built it, and its changelog entry says the rest.
A new mockup gets its line here when it is made, and its version when it is built. `node tools/maps.mjs --mockups` lists what has no line. Older ones: `archive/mockups/`.

## Still in use
Don't move, rename or tidy these: a rule names them, or a test, a tool or the gallery reads them. **Some folders below are read by other mockups' `build.mjs`** (`hud3/`, `group1/`, `damage-icons/`, `modern-symbols/`, `fx-layouts/`, `fonts/`): search for a folder's name before you move it.

- `style-book.md` (2026-11-17): **the rules of the look, STYLE-3, in Lucas's words**, and the seven steps that decided it. Built in v0.0.387 to v0.0.410
- `style-audit.md` (2026-11-12): every surface the system draws and how far it was from the look; the first decisions (STYLE-1, v0.0.369)
- `npc-hud.css` (2026-11-12): the two settled looks, a sheet and a table surface; `.claude/rules/foundry-style.md` names it
- `npc-hud-icons.mjs`, `npc-hud-signika.mjs` (2026-11-12): the icons, which later mockups and `foundry/gallery/looks/` load, and a font for the mockups
- `sheets/` (2026-11-18): the small PC and NPC sheets. Built in v0.0.441 and v0.0.442. Its `model.mjs`, `sheets.css` and `handlebars.min.js` run `foundry/gallery/looks/`
- `fx-redesign/` (2026-12-11): the Effect editor's redesign: the spec, the words table (t506 reads it), the names. Built in v0.0.745 to v0.0.774
- `icon-sheets/` (2026-12-22): where a new batch of painted icons is drawn for Lucas's review, before `icon-art.mjs`; its rules: `foundry/icon-style.md`
- `icon-sheets-2/` (2026-12-31): the second batch, 202 painted icons on six sheets (`sheet-a.png` to `sheet-f.png`), **waiting for Lucas**; `node build.mjs` draws and checks them, `BRIEF.md` is what the artists got
- `build-choices/` (2026-12-21): the Build tab's outline and the one Choices window. Built in v0.0.904; `tools/preview-build.mjs` writes its `built/`
- `tally-riffs/` (2026-12-23): the guitar sounds of the roll and the script that makes them. Heroes: Grit and Enemies, v0.0.935
- `classic-sounds/` (2026-12-31): old-game sounds for the roll, heroes and enemies. Round 1 built in v0.1.56: Armory as "Classic", Town drums, Arcade. Round 2 (Loot, Melee, Forge, from CC0 recordings) not built. Its build reads `tally-riffs/`

## Open: not built, or waiting for Lucas
- `painted-sheet/` (2026-12-22): the PC sheet in the painted style, for fun. Not built; it led to `classic-sheet/`
- `spell-dialog/` (2026-12-21): Overcast in the roll window (A group, B strip) and a Spells tab on the HUD. No pick here: Lucas took it to another session (v0.0.905 has the sheet's Spells tab and Overcast in the roll window)

## Not built: replaced or dropped
- `card-buttons/` (2026-12-12): the chat card's extra damage buttons. B3 picked, then `damage-window/` replaced it
- `df-button/` (2026-12-07): the Dirty Fighting damage button. Built in v0.0.710 and v0.0.711, then replaced by `damage-window/`
- `fx-details-tidy/` (2026-12-11): a tidy-up of the Effect's Details tab. Replaced by the full redesign (`fx-redesign/`, `fx-layouts/`)
- `rolldlg-leftovers.html`, `rolldlg-leftovers-after.css` (2026-11-17): small fixes to the roll window's look. Withdrawn for `rolldlg-card.html`
- `chatsize/` (2026-11-17): how tall two turns of chat are, options A and B. Lucas took C, one message: `chatone/`

## Chat and cards
- `card/` (2026-11-17): the Action card in the book's look. Built in v0.0.410
- `action-preview-prototype.html` (2026-11-08): the card that opens in place on a sheet, D2 "Ink and gold". Built in v0.0.297
- `chat-cards-brief.md` (2026-11-07): the attack, Save and damage cards. Built in v0.0.283
- `chat-frame.html`, `chat-frame-build.mjs` (2026-11-13): no Foundry box; the token, the time and the trash bin in the card. B, v0.0.372
- `chat-leftovers.html`, `chat-leftovers-after.css` (2026-11-17): traits as words and a line under the header. Built in v0.0.394
- `chat-turnlog.html` (2026-10-31): the AP ticker and its Turn Log, M1 + L3. Built in v0.0.200; the Turn dock took its place in v0.0.362
- `chatone/` (2026-11-17): one message per Action: the damage is written into the attack card. C, v0.0.388
- `multi-damage.html`, `multi-damage.css` (2026-11-17): the damage of a card with several targets, a group a Tier. Built in v0.0.398
- `save-card/` (2026-11-18): the Save card: quiet Tier rows, only the rolled one colored. Built in v0.0.431
- `roll-breakdown/` (2026-11-27): the roll's sum on the card, "the written sum". Built in v0.0.533
- `chain/` (2026-12-15): [Chain]: the order list and its Save card (B). Built in v0.0.783 to v0.0.785
- `typed-chat-cards/` (2026-12-22): a typed message with chips drawn as a card. C and 1, v0.0.916 and v0.0.917
- `weapon-props/` (2026-12-25): the weapon's properties on the attack card (B) and its use in the roll window (A). Built in v0.0.986
- `npc-hands-magic/` (2026-12-24): NPC hands, Paths and Schools, and who knows a spell that is cast (B). Built in v0.0.979
- `ai-footprints/` (2026-12-14): the audit of the system's text for signs of AI writing. Applied in v0.0.759

## Rolls, damage and Checks
- `roll-dialog-brief.md` (2026-11-08): the roll window, boards C2. Built in v0.0.292; its layout today is option D of `pt26/roll-dialog/`
- `rolldlg-card.html`, `rolldlg-card.css` (2026-11-17): the roll window's top part in the card's format. Built in v0.0.397
- `p1b-check-window/` (2026-12-16): one Check against several creatures. B, v0.0.794
- `damage-window/` (2026-12-14): the window the Damage button opens. Built in v0.0.764
- `damage-icons/` (2026-12-22): the painted damage types. Round 4, v0.0.924
- `lingering-window/` (2026-12-03): the Lingering window as a sentence. A, v0.0.622
- `assess/` (2026-12-24): the Assess window and its card. A, v0.0.977

## Reactions and triggers
- `reaction-offer/` (2026-12-25): when a Reaction is offered. C, v0.0.993
- `reaction-one-window/` (2026-12-25): one Reactions window for an Action with several targets. A, v0.0.995
- `compact-reactions/` (2026-12-25): a shorter Reaction choice, and Next turn on the dock and the Order tab. A, v0.0.998
- `pick-windows/` (2026-12-25): choose-one windows: a creature is picked in the HUD, the rest in a compact window. A, v0.0.987

## The HUD and the turn
- `hud2-brief.md`, `hud2/` (2026-11-17): the HUD remade after Lucas's 4e module, with the twelve decisions. Built in v0.0.390
- `hud3/` (2026-11-18): the HUD, round 3: the identity column, the Hands, the Situational section. Built in v0.0.441
- `npc-hud-brief.md`, `npc-hud-build.mjs`, `npc-hud-sheet.html`, `npc-hud-hud.html`, `npc-hud-screen.html` (2026-11-12): the one-page NPC sheet (v0.0.375) and the first HUD (v0.0.376)
- `init-tab/` (2026-12-23): the turn order as a tab of the HUD. C in v0.0.941, then A in v0.0.966
- `hud-order-area/` (2026-12-25): the turn order above the HUD's right pane, with each creature's AP. A, v0.0.990
- `sit-review/` (2026-11-30): the Situational tab, 30 problems and their answers. Built in v0.0.591 to v0.0.593
- `sit-fixed/` (2026-11-26): its buttons stay in one place. Rule A, v0.0.529
- `lean-rework/` (2026-12-18): Leaning with four corner buttons, "B with A visual". Built in v0.0.843
- `hide-hud/` (2026-11-25): hiding by hand from the HUD. A, v0.0.517
- `stat-breakdown/` (2026-12-09): changed stats in color, a click shows why. A, v0.0.724
- `turn-breakdown.html` (2026-11-11): the turn as a dock at the bottom of the chat. A, v0.0.362
- `turn-tracker/` (2026-12-01): that dock as "X's Turn", with corrected pips (C). Built in v0.0.595
- `keep-fighting/` (2026-12-26): the Down window, its two answers side by side. A, v0.1.7

## Initiative and the encounter
- `combat-strip.html` (2026-10-31): the strip of portraits, D2 "Plates, condensed". Built in v0.0.199
- `combat-tab/` (2026-12-23): the Combat tab in the look of the HUD's Order tab. B, v0.0.963
- `init-window/` (2026-12-26): the Initiative windows as a short list, and Build Squad. A, v0.1.12
- `pt29/` (2026-12-08): no bar over the strip, the damage ticks, the Encounter Builder. "All A", v0.0.718

## Sheets and building a character
- `class-selection-brief-original.md`, `class-selection-brief.md`, `class-selection-step0.md`, `class-picker.html`, `class-levels.html`, `class-details.html` (2026-10-30): choosing a class level by level, pack C2. Built in v0.0.185; the Levels window went in v0.0.660
- `granted-row-brief.md`, `granted-C2-ladder.html` (2026-10-30): the Granted tickets and the Escalation block. C2, v0.0.194
- `basic-actions-grouped.html` (2026-10-30): the Basic Actions in groups on the sheet. Built in v0.0.198
- `grip-redesign-brief.md` (2026-10-31): the Hands tiles and their menu. Built in v0.0.289
- `weapon-hands-W.html` (2026-10-31): fewer clicks to use a weapon: the button shows the hand. Built in v0.0.208
- `group1/` (2026-11-19): the sheets' marks, the Basic Actions, the NPCs. Built in v0.0.443
- `group2/` (2026-11-19): hands and dual wielding. Built in v0.0.444
- `group3/` (2026-11-19): the Build tab, before the outline. Built in v0.0.455; `build-choices/` replaced its look
- `group4/` (2026-11-19): the Inventory tab and the NPC's Loot tab. Built in v0.0.455
- `creation-window/` (2026-12-04): the character creation window. A, v0.0.664
- `skills-tab/` (2026-12-04): the Skills tab. A, v0.0.662
- `sheet-tabs/` (2026-12-22): tabs as symbols, the chosen one clear. A, v0.0.914
- `build-dividers/` (2026-12-22): lines between rows and smaller pictures on the Build tab. A at 24 px, v0.0.919
- `folk-class-sheets/` (2026-12-04): the Folk (v0.0.657) and Class (v0.0.659) item sheets as printed stat blocks
- `npc-builder/` (2026-12-04): the NPC Builder tab, the form beside the stat block. Built in v0.0.665
- `senses-window/` (2026-12-05): the Senses window. B, v0.0.680
- `checklist-673/` (2026-12-05): the Builder's layout, the Folk sheet's toggles, the folk feature choice. "All B", v0.0.675

## Item sheets and Effects
- `action-effects-audit.md`, `action-sheet-compare.md`, `action-sheet-build.mjs` (2026-11-11): the Action sheet's audit (D1 to D55) and its three layouts. A2, v0.0.355
- `action-props-review.md` (2026-11-10): which Action options to merge or drop. Applied in v0.0.339
- `generate-action.html` (2026-11-11): Generate Action. G2 "paste the card", v0.0.357
- `button-builder.html` (2026-11-11): Create Button, "B3 on top of B1". Built in v0.0.356
- `effect-sheet-brief.md`, `effect-rules-mockups.html` (2026-11-10): the first Effect sheet, Prototype C. Built in v0.0.323; `fx-editor/` replaced its rule list
- `fx-layouts/` (2026-12-11): the Effect editor's four layouts. "D for sure"
- `fx-picker/` (2026-12-11): the `when` picker, Lucas's answers in `decisions.md`. Used in v0.0.752 to v0.0.755
- `fx-editor/` (2026-12-12): the Effect editor as a listing, the code view and Try it. Built in v0.0.752 to v0.0.755
- `class-magic-and-code/` (2026-12-26): a class's magic on its sheet and the `{ }` view of an item (B). Built in v0.1.13

## The map
- `mapnotes/` (2026-11-20): the marks on tokens, Forced Movement, Charge, Advance and Evade. Built in v0.0.461
- `area-height-live/` (2026-12-23): an area's height while it is placed. A, v0.0.931
- `area-height-window/` (2026-12-23): whom an area hits, from above and from the side. Built in v0.0.933
- `hide-indicator/` (2026-11-25): to whom a creature is Hidden. A, v0.0.515
- `classic-fx/` (2026-12-23): Classic's hit, tally and callout. B, v0.0.934
- `dragging.png`, `dragging-two.png` (2026-12-25): the creature's square while Dragging, drawn for the book (Chapter 8)

## Conditions and tokens
- `condition-icons/` (2026-12-03): the conditions as line icons. Built in v0.0.623
- `token-icons/` (2026-12-03): those icons on a token, easy to see. "D with A", v0.0.626
- `overlay-toggle/` (2026-12-03): "Show conditions" as a button, not holding Alt. A, v0.0.622
- `effect-dock-tip/` (2026-12-03): the Effect dock's hover card. B, v0.0.622
- `condition-window/` (2026-12-05): the window that asks a condition's value, time and type. A, v0.0.672
- `apply-condition/` (2026-12-25): a condition in one click, with a strip that corrects it. C, v0.0.992

## Colors, themes and looks
- `fonts/`, `colors/`, `colors2/`, `tiers/`, `theme/` (2026-11-17): STYLE-3's steps 2 to 4: the two typefaces, the colors kept, the Tier colors (A), following Foundry's theme (A). Built in v0.0.387; the decisions: `style-book.md`
- `samples/` (2026-11-13): real sheets and windows saved from Lucas's Foundry, which the style mockups were drawn from
- `style-build.mjs`, `style-dark.css`, `style-tokens.css` (2026-11-12): the generator of the first dark look. Now `foundry/twod12/tools/build-theme.mjs` (v0.0.369)
- `color-headings/` (2026-12-22): color on headings: A + B, the chat card A only. Built in v0.0.911
- `light-colors/` (2026-12-22): the light sheet's colors. B, v0.0.922
- `core-theme/` (2026-12-12): Foundry's own windows in the system's colors, Modern. Approved 2026-12-14 ("Yes to all default"), built in v0.1.60
- `core-classic/` (2026-12-31): Classic's paint for Foundry's own interface. Built in v0.1.60; Lucas has not seen it before the build
- `toggled-controls/` (2026-12-31): Foundry's controls that are on (scene controls, sidebar tabs, chat buttons), four clearer paints for Modern. B (solid bronze), built in v0.1.71
- `classic-sheet/` (2026-12-22): the Classic look beside Modern. Built in v0.0.926
- `classic-tabs/` (2026-12-23): Classic's tab pictures. A, v0.0.960
- `classic-last/` (2026-12-23): Classic's last windows, and the Reactions report. Built in v0.0.930
- `modern-symbols/` (2026-12-22): the damage symbols for the Modern look, three ways. Solid, v0.0.926; the art in use: `foundry/twod12/tools/look/modern-symbols.mjs`
- `modern-icons/` (2026-12-23): Modern's tab and stat symbols. B, Two-tone, v0.0.955
- `first-sign-in/` (2026-12-31): the settings window on the first load, for a GM (Table: Full, Partial or No automation and 12 switches, then Me) and a player (Me), a filmed example for each choice. Layout A, built in v0.1.50, v0.1.52 and v0.1.54 (all twelve switches).
- `settings-redesign/` (2026-12-16): the 2d12 settings window. B, v0.0.815 (the code says v0.0.801, its number on its own branch)

## Playtest rounds and checklists
- `pt6/` (2026-11-19): playtest 6: the Rally and Heal window, an Art's window and three more. Built in v0.0.454
- `pt24/` (2026-12-02): playtest 24: `breakdown/` (A), `hud/` (B), `situational/` (C and A), `sound/` (set B), `versions/` (C). Built in v0.0.613
- `pt26/` (2026-12-03): playtest 26: `trigger-stack/` (A, v0.0.638), `action-groups/` (A, v0.0.642), `roll-dialog/` (D, v0.0.645 to v0.0.651), `check-window/` (v0.0.653)
- `checklist-triage/` (2026-12-14): the test checklist of v0.0.750 to v0.0.759 sorted by what is worth testing; the later one: `archive/foundry-plans/checklist-triage.md`
- `rally-icons/` (2026-12-31, **Lucas kept the coins, in K1 with a plus in both looks; built in v0.1.76**, `src/coins.mjs`, `shots/10-coins.png`): new Rally Point symbols for the sheet and the Rally window, both looks: R1 banner, R2 sprout, R3 war horn, R4 flame; colors K1 Grit's green, K2 the Rally window's paler green, K3 gold; left, spending and spent; 14 px in both looks. Proposed: R1 with K1. Overview: `shots/0-overview.png`. Rebuild: `node foundry/mockups/rally-icons/src/build.mjs`, then `src/shoot.mjs`
- `health-shapes/` (2026-12-31): Health as Vigor, Grit and Resolve that only count down. Settled: Vigor and Resolve on one line, a wide Grit line under them, all emptying right to left (rounds 1 and 2's ring, candle bar and core and wings turned down). Round 3: five styles, D1 to D5; picked (Lucas, 2026-12-31): D1, the brass frame, with an anvil for Grit, and Grit brighter once Vigor or Resolve is at 0. Built in v0.1.58 (`module/healthshape.mjs`). Rebuild: `node foundry/mockups/health-shapes/src/build.mjs`
- `health-shapes/round4.html` (2026-12-31, answered: he wants a bar that fills from the side, see round 5): the Nonlethal tally beside Grit, read against Grit's full value: N1 in the line, N2 an end plate, N3 a bead on the rail; and the crack of an emptied box kept off its word and numbers. Overview: `shots/round4-overview.png`. Rebuild: `node foundry/mockups/health-shapes/src/build4.mjs`, then `src/shoot4.mjs`
- `health-shapes/round5.html` (2026-12-31, picked: F1 with no word, the anvil, no symbols over tokens; built in v0.1.62): Nonlethal as a violet fill on Grit's line, full width = full Grit: F1 hatching from the right, F2 a strip along its foot from the left, F3 the frame's metal; and five symbols for Grit beside the anvil (backbone, gritted teeth, mountain, flexed arm, knot). Pictures: `shots/round5-nonlethal.png`, `shots/round5-icons.png`. Rebuild: `node foundry/mockups/health-shapes/src/build5.mjs`, then `src/shoot5.mjs`
- `health-shapes/round6.html` (2026-12-31, picked: B with G1, no numbers on tokens; built in v0.1.72): readable bars: no words, one style for the three numbers, each symbol in its own place, a new color for Grit. Layouts A cells in a thin frame, B no frame and thicker bars, C numbers beside the bars; Grit G1 green, G2 sea green, G3 teal; numbers on tokens as a separate choice. Overview: `shots/round6-overview.png`. Rebuild: `node foundry/mockups/health-shapes/src/build6.mjs`, then `src/shoot6.mjs`
