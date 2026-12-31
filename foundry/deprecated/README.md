# Old code (out of the system)

Windows and templates that left the system, kept for reference. **Nothing here is loaded by Foundry.** The old cards that were here are text now, in `archive/old-cards/` (Lucas, 2026-12-31).

- `module/targeting.mjs`: the targeting banner, unused since v0.0.392 (the roll dialog's Target button replaced it).
- `module/classeditor.mjs` (v0.0.660): the Class's Levels window: a level's groups are edited on the Class sheet itself (`twod12/module/classsheet.mjs`). Its rules (`.classed`, `.ce-*`) stay in `styles/system.css` and `theme.css`; nothing uses them.
- **v0.0.415 (pack CL, the code cleanup):** `templates-actor-sheet.hbs` (the old actor sheet, unused since v0.0.291) and `styles-old-sheet.css` (its 552 rules, out of styles/system.css); `module/versions.mjs` and `templates-versions-editor.hbs` (the Versions editor); `module/gen-openGenerator.mjs` (the old Action generator, replaced by genaction.mjs).

## Retired with pack SHEETS-HUD (v0.0.441, 2026-11-18)
- `module/statblock.mjs`: the one-page NPC sheet (`NpcStatBlockSheet`, v0.0.375) and its world setting "New NPCs open with". Lucas: "no need for
  one-page sheet since the npc one is already better anyway". The small NPC sheet replaces it; an NPC that used it opens the NPC sheet (the GM's
  client clears the flag at ready). Its CSS (`.twod12-sb`, system.css's v0.0.375 block) is left in place, unused, for the clean-up pack (CL).
