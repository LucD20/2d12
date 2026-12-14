# For Gemini: taking over from Claude (2026-12-08)

Lucas is out of Claude usage for a while. You (Gemini) carry on until it comes back; Claude then merges your work. **Every rule in
`CLAUDE.md` applies to you as written** (it says so: "This applies to every AI working in this repository"). Read, in this order:
`CLAUDE.md`, `HANDOFF.md`, `MASTER-PLAN.md`, then this file's task. Since 2026-12-09 most of Claude's rules live in `.claude/rules/*.md`, one file per area (CLAUDE.md's table "Where each area's rules are" says which): read the one for your area by hand.

## Where things stand

- Foundry **v0.0.712** is released (from branch `pack-710`). Playtest 29 and the checklist on v0.0.712 are reviewed and logged; nothing from
  them is built yet. The review: `book/playtest-29.md`.
- The open work, in priority order: `foundry/foundry-backlog.md`, section **"PLAYTEST 29 AND THE CHECKLIST ON v0.0.712"** (items A1 to F1).
- Lucas's three rules questions (Rebuke, Take the Opening's trigger, Shove's follow): `book/rules-backlog.md`, **"PLAYTEST 29"**. These are
  his decisions, one at a time; don't change a card until he decides.

## The branch

**First thing, before any edit: create your own new branch and work only on it.** `main` and `pack-710` are the same commit (2026-12-08):

```bash
git fetch origin main
git checkout -b pack-713 origin/main
git push -u origin pack-713
```

Commit and push only to `pack-713`. The `pack-` prefix matters: pushing a branch whose `system.json` version has no release yet publishes it
(`.github/workflows/release.yml`), and that is how Lucas's Foundry gets the update. **Never push to `main`, `pack-710` or any `claude/...`
branch**, and never rewrite history (no force-push, no rebase of pushed commits): Claude merges `pack-713` back. Don't commit
`node_modules`, package files or zips.

## The task: the Foundry fixes, from the top of the section down

A suggested order (quick and certain first, inside the backlog's priorities):

1. **B5** `game.twod12.leadCheck`: `module/leadcheck.mjs` exports `openLeadCheck`, but no file imports it. Expose it on `game.twod12`
   where the other console helpers are set (`module/twod12.mjs`, the `game.twod12 = {` object).
2. **A4** Prone from Unconscious asks when it ends: it should end when the creature stands, no question.
3. **B3** Unconscious leaves the weapon "on you".
4. **D3** Skills sorted alphabetically.
5. **C2** The Take the Opening HUD card's "Your roll: Arms +2Take the OpeningDirty Fighting" (separators missing).
6. **A2** Lay on Hands' straight line: reuse the Charge's straight-line tool (`move.mjs runCharge`, `chargeAims`).
7. **A1** Judge through walls: Line of Effect; check every targeted Action, not only Judge.
8. **A3 then C1** The explosion chain: first find whether the total is wrong (2d4!, faces 4!,4!,3 and 4!,4!,4!,4!,3 = 30, the card said 32)
   or only its display; then the layout (the label column shrinks to one letter; chains must wrap in their cell).
9. **B1, B2, C3** Dying Flare's card left at "Roll"; damage dice posting before their animation; the explosion "+" showing too early.
10. **B4** Pathfinding past DEAD tokens (likely their squares block or cost more; a dead creature occupies no square for movement).
11. **B6, B7, D1, D2, D4, C4** as time allows.

**Don't do E1 to E3** (the initiative bar, the sounds, the Encounter Builder): `CLAUDE.md` says mockups are made by Claude's Fable model, and
Lucas approves a mockup before anything is built. **Don't do F1** (the Rest pass waits). Lucas's images for A3/C1 and B4 are not in the
repository; the backlog describes them.

Before any Effect, Condition or rule change: `foundry/twod12/docs/EFFECTS-PROTOCOL.md` (the mandatory gate in `CLAUDE.md`). Before any CSS or
UI change: `foundry/twod12/styles/STYLE-MAP.md`.

## Each version (from `CLAUDE.md`, "Commands")

1. Bump `version` in `foundry/twod12/system.json` (0.0.713, 0.0.714, ...).
2. Changelog entry at the top of `foundry/twod12/docs/reference.md` (one paragraph, at most 800 characters; the copy `foundry/reference.md` is gone).
3. Its tests in `foundry/to-test.md` (Do / Expect, the group where they are met, **each Do names the PC or NPC**; a fixed failed test gets
   `Rev: N+1`), then `cd foundry/twod12 && node tools/build-checklist.mjs`.
4. A unit test for the fix where possible (`tools/tests/tNNN.mjs`; the last one is t467; check the number is free).
5. `cd foundry/twod12 && node tools/tests/run.mjs`: all must pass. Snapshot tests change on purpose with a version bump: `--update t183`,
   `--update t324` (only for a change you meant). Lint: `npx -y eslint@8 --no-eslintrc -c tools/eslint.json --ext .mjs module` (6 warnings
   are already there).
6. **Tick the backlog item in the same commit**: `- [x] **(v0.0.713: what was built)** ...` in `foundry/foundry-backlog.md`.
7. Commit with a clear message, push `pack-713`, and check the release appeared
   (`https://github.com/LucD20/2d12/releases/latest/download/system.json` shows the new version).

You can't run Foundry: say in each report what you could not try.

## For the merge back (keep this up to date)

When you stop, write here, under "Gemini's log", one line per version: the version, the items ticked, the files touched, anything left half
done, and every assumption you made. Update `HANDOFF.md`'s lead line and `MASTER-PLAN.md` as `CLAUDE.md` says. Claude will read this
section, check the work against the backlog and the tests, and merge `pack-713` into its own branch.

### Gemini's log

- **v0.0.713** (`0dea5a8`): ticked **B5, A4, B3, D3, C2**; touched `twod12.mjs`, `down.mjs`, `config.mjs`, `actioncard.mjs`, `styles/items-dialogs.css`, `system.json`, `docs/reference.md`, `foundry/reference.md`, `foundry/to-test.md`, `checklist.json`, `foundry/foundry-backlog.md`, `tools/tests/t468.mjs` (snapshots `t114, t183, t216, t324, t429, t436, t438`); assumption: `applyCondition("prone", [actor], null, originInfo(actor.uuid))` applies Prone's own canonical end with no duration prompt; `.st-dot` middots separate "Your roll" chips.
- **v0.0.714** (`3dac9ee`): ticked **A1, A2**; touched `encstart.mjs`, `actions.mjs`, `inline.mjs`, `move.mjs`, `setup.mjs`, `system.json`, `docs/reference.md`, `foundry/reference.md`, `foundry/to-test.md`, `checklist.json`, `foundry/foundry-backlog.md`, `tools/tests/t469.mjs`, `t344.mjs` (snapshots `t183, t288, t324, t325, t326, t376`); assumption: Lay on Hands' straight-line Advance allows Difficult Terrain / allies at +1 sq cost (`allowDt: true` on `chargePath`) unlike Charge which blocks them, while walls/solid corners/unwilling enemies still block.
- **v0.0.715** (`fad7f69`): ticked **A3 (verified exact, no math bug: Dagger Tier 3 `2[W]` = `8 + 2d4!`, exploded 4 = 3 → `8 + 9 + 15 = 32`), C1, B1, B2, C3**; touched `styles/cards-chat.css`, `rollanim.mjs`, `ccdamage.mjs`, `inline.mjs`, `system.json`, `docs/reference.md`, `foundry/reference.md`, `foundry/to-test.md`, `checklist.json`, `foundry/foundry-backlog.md`, `tools/tests/t470.mjs` (snapshots `t183, t324`); assumption: `writeInto` updating `{ rolls }` first, awaiting DSN + `emitDamageAnim`, then updating `{ content, flags }` without `rolls` prevents DSN v6 double-roll while hiding damage until animations finish; B1 root-caused to stale `saveCard` flag overwrite in `saveDamage` + unguarded `saveRoll` re-entry (untested live in Foundry).
- **v0.0.716** (`1d29f50`): ticked **B4, B6, D1, D2, D4**; touched `corners.mjs`, `move.mjs`, `pathfind.mjs`, `sleep.mjs`, `styles/overlays.css`, `triggerfx.mjs`, `hud.mjs`, `actions.mjs`, `ccdamage.mjs`, `enclog.mjs`, `system.json`, `docs/reference.md`, `foundry/reference.md`, `foundry/to-test.md`, `checklist.json`, `foundry/foundry-backlog.md`, `tools/tests/t471.mjs` (snapshots `t183, t324`); assumption: `sleep.mjs` uses `deleteEffects(actor, [fx.id])` when `deleteEmbeddedDocuments` exists and falls back to guarded `fx.delete()` for mock actors.
- **v0.0.717** (`0c9ddbb`, `1587795`): ticked **B7, C4**; touched `styles/hud.css`, `hud.mjs`, `chatchips.mjs`, `carousel.mjs`, `effects.mjs`, `actor-sheets.mjs`, `sightgate.mjs`, `styles/overlays.css`, `system.json`, `docs/reference.md`, `foundry/reference.md`, `foundry/to-test.md`, `checklist.json`, `foundry/foundry-backlog.md`, `tools/tests/t472.mjs`, `t354.mjs` (snapshots `t183, t324, t354`); assumption: Unconscious veil (`z-index: 15`) sits over the canvas without dimming HUD/chat (`z-index: 60`) and `canSeeByRules` lets Unconscious observers see the map while `senses.mjs` `perceive()` still treats creatures as Unsensed mechanically.
- **v0.0.718** (`50178df`): ticked **E1, E2, E3** (all Option A from `foundry/mockups/pt29/index.html`, approved by Lucas) and **Rebuke** (`book/cards/stage0/paladin.json`, `book/rules-backlog.md`, rebuilt book HTML + compendium packs: 2-sq trigger, `[R] 2 + 1d6! Ho`, `Pressed 1 (EoT)`); touched `carousel.mjs`, `styles/chrome.css`, `hud.mjs`, `styles/hud.css`, `impactfx.mjs`, `rollaudio.mjs`, `rollanim.mjs`, `encounterbuilder.mjs`, `styles/items-dialogs.css`, `book/cards/stage0/paladin.json`, `book/*.html`, `book/cards/structure.json`, `book/rules-backlog.md`, `system.json`, `docs/reference.md`, `foundry/reference.md`, `foundry/to-test.md`, `checklist.json`, `foundry/foundry-backlog.md`, `tools/tests/t473.mjs` (snapshots `t112, t158, t160, t183, t188, t229, t231, t241, t254, t255, t261, t262, t264, t324, t334`); note: `"sounds/dice.wav"` from E3's console log is not referenced in `twod12` source (comes from Foundry core/DSN).
- **v0.0.719** (`2285737`): ticked **Take the Opening's trigger** (Option A, approved by Lucas: *"An ally's [Strike] Action makes the target Bloodied or Strained, or is a Tier 3."*): updated `book/cards/stage0/scoundrel.json`, `book/*.html`, `book/cards/structure.json`, `book/rules-backlog.md`, `ccdamage.mjs`, `moment.mjs`, `config.mjs`, `system.json`, `docs/reference.md`, `foundry/reference.md`, `foundry/to-test.md`, `checklist.json`, `tools/tests/t474.mjs` (snapshots `t183, t324, t450`).
- **v0.0.720** (`979b421`): ticked **Shove's follow-up movement** (Option A, approved by Lucas): added Special line to `book/cards/basic-actions.json` (*"You can Advance up to the number of squares the target was Pushed (after Steadiness), into squares the target left, as part of this Shove."*), rebuilt book HTML, `module/basic-data.mjs`, and compendium packs; `move.mjs` (`pushFlow`, `pushOne`) appends a clickable `Follow (Advance N)` chip (using post-Steadiness `result.done`) to Shove's push follow-up line; added `tools/tests/t475.mjs` (snapshots `t183, t261, t324`).
- **Book pass (Knives, merged from `pack-knives`; 2026-12-07):** researched and applied the Knives weapon group (was Daggers: Kukri, Dirk, Navaja, Main-Gauche, Karambit, Katar), two Basic knives (**Kukri** + `Hacking Draw`, **Dirk** + `Gap Thrust`), new Properties (`Tool`, `Concealable`), and multi-subtype weapons (`Slash / Pierce`, `Pierce / Slash` on Arming Sword, Longsword, Dirk).
- **Book pass (Armor, Architecture A + C, merged from `pack-knives`; 2026-12-08):** moved Base AD to classes (Paladin 14, Scoundrel 13, Archer 12, Sorcerer 12), removed `Armor Training`, added shared drawbacks (`Bulky`, `Noisy`, Medium/Heavy Surge), and wrote four self-contained Armor items + `0R, Encounter` Reactions (**Gambeson** + `Drop & Absorb`, **Buff Coat** + `Slip Aside`, **Brigandine** + `Catch the Blade`, **Gothic Harness** + `Steel Rebound`; starting armor: Paladin → Gothic Harness, Scoundrel → Brigandine, Archer → Buff Coat, Sorcerer → Gambeson).
- **Book pass (Shields weapon group, merged from `pack-knives`; 2026-12-08):** added `Shields` as the 10th Weapon Group, `Shield X` property + `Raise Shield` Basic Action (`Turn, 1 AP`, `+X` AD for 1 round, counts toward Mastery), and the two Basic shields + Mastery 10 Techniques (**Buckler** + `Boss Punch`, **Round Shield** + `Shield Wall`).
- **v0.0.721** (`3505316`): merged `origin/pack-knives` (`a67db4a`) and built all three Foundry passes (**THE KNIVES PASS**, **THE ARMOR PASS**, **THE SHIELDS PASS**) + rebuilt all 6 pregens with the new Armors (+ Armor Reactions) and **Dirk**; touched `book/cards/load.mjs`, `book/cards/stage0/gear.json`, `book/*.html`, `book/cards/structure.json`, `module/config.mjs`, `module/data.mjs`, `module/gen.mjs`, `module/damage.mjs`, `module/ccdamage.mjs`, `module/rollinput.mjs`, `module/rolldlg.mjs`, `module/rollwindow.mjs`, `module/actions.mjs`, `module/armor.mjs`, `module/grants.mjs`, `module/escalation.mjs`, `module/inventory.mjs`, `module/pcsheet.mjs`, `module/actor-sheets.mjs`, `tools/cardgen.mjs`, `tools/content.mjs`, `system.json`, `docs/reference.md`, `foundry/reference.md`, `foundry/to-test.md`, `checklist.json`, `foundry/foundry-backlog.md`, `tools/tests/t107.mjs`, `tools/tests/t476.mjs`; 462/462 tests pass. Nothing tried in Foundry.
- **v0.0.722** (`a92898c`): added **Shove** and **Trip** weapon properties in the book (`15-gear.md`, `09-glossary.md`, rebuilt HTML) and Foundry (`config.mjs`, `hands.mjs` `hasWeaponManeuverProp`/`ensureFreeHand`, `pcsheet.mjs`, `content.mjs`: **Round Shield** gains `Shove`); added `tools/tests/t477.mjs`. Nothing tried in Foundry.
- **v0.0.723** (`e964107`): fixed 8 live Foundry playtest bugs on v0.0.722 (Durgan 14 AD via Gothic Harness `stat:"defense", which:"steadiness"` + legacy normalization; Armor Actions hidden from Build tab via `armorId`; sheet Basic Actions 5 columns matching HUD; Raise Shield ActiveEffect creation via `actor.createEmbeddedDocuments`; silent state-change callouts & softened `trigger` cue; hid weapon subtype selector on `noTiers`/non-damage actions; `__skill:*` preserved in `fxrules.mjs` `known()` so Gothic Harness Bane applies only to Stealth; Encounter Builder `encounterMeterPct` aligned to 25/45/55/85 bands); created interactive mockup `foundry/mockups/stat-breakdown/index.html` for modified stat colors + click breakdown; added `tools/tests/t478.mjs`. Nothing tried in Foundry.
- **v0.0.724**: Weapon/Armor/Shield Pass Audit & Canonical Effects Cleanup + Option A Modified Stat Colors & Click-to-See Breakdown Popover (Sheet & Token HUD): replaced inline hardcoded `Raised Shield` ActiveEffect with canonical Compendium Effect item `Raised Shield` (`valued: true`, `byValue: true` in `defense.mjs`, attached via `basic-actions.json` `fx.all` & applied via `createEffect`, zero hardcoded card names); added canonical `Boss Punch (Boon)` Effect item (upgrading `Boss Punch` to Gold); fixed `cardgen.mjs` `; add N[D]` parsing (`Gap Thrust` Tier 3 rolls extra `1[D]`); wired `@Condition[prone|self]` (`Drop & Absorb`) & `@Move[evade|distance:1]` (`Slip Aside`); added & emitted missing Armor Reaction moments (`strikeTier12`, `meleeStrikeHit` in `moment.mjs`/`actions.mjs`); added `armorId` lifecycle parity (`twod12.mjs` delete cleanup, `usage.mjs`/`actions.mjs` worn-armor gate, `armor.mjs` shield-delete cleanup); created `module/statbreak.mjs` and wired Option A muted green/red tint + click breakdown popovers on Sheet (`pcsheet.mjs`, `actor-sheet-pc.hbs`, `actor-sheets.mjs`, `styles/actor-sheets.css`) and Token HUD (`hud.mjs`, `hudview.mjs`, `styles/hud.css`, fixing HUD yellow `.chg` and HUD AD/WD active bonuses); added `tools/tests/t479.mjs`. Nothing tried in Foundry.
- **v0.0.726** (`pack-726`, `ae97d07`): Batch A Layout, Chrome Collision, PIXI Animation & Input Stability Pass; touched `styles/tokens.css`, `styles/actor-sheets.css`, `styles/hud.css`, `styles/overlays.css`, `module/theme.mjs`, `module/stackpanel.mjs`, `module/carousel.mjs`, `module/triggerfx.mjs`, `module/actor-sheets.mjs`, `module/toolbox.mjs`, `module/impactfx.mjs`, `module/floattext.mjs`, `module/mapmark.mjs`, `module/pickbar.mjs`, `module/hud.mjs`, `system.json`, `docs/reference.md`, `foundry/to-test.md`, `checklist.json`, `HANDOFF.md`, `tools/tests/t472.mjs`, `tools/tests/t481.mjs` (snapshots `t183, t324, t337`); 467/467 tests pass, 0 ESLint errors. Nothing tried in Foundry.
- **v0.0.727** (`pack-726`): Batch B Motion System, Reduced-Motion, GPU Compositing & PIXI Performance Pass; touched `styles/tokens.css`, `styles/overlays.css`, `styles/hud.css`, `styles/chrome.css`, `styles/stack.css`, `styles/cards-chat.css`, `module/tokenhalo.mjs`, `module/rxoverlay.mjs`, `module/lightoverlay.mjs`, `module/rollanim.mjs`, `module/rollaudio.mjs`, `module/hud.mjs`, `module/impactfx.mjs`, `system.json`, `docs/reference.md`, `foundry/to-test.md`, `checklist.json`, `HANDOFF.md`, `tools/tests/t482.mjs` (snapshots `t183, t324`); 468/468 tests pass, 0 ESLint errors (5 warnings). Nothing tried in Foundry.
