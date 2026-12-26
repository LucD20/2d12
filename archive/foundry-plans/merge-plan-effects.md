# Preparing the merge: the Effects Unification line and the Sorcerer line (2026-12-02)

**Status: DONE in v0.0.612 (2026-12-02, branch `merge/effects-into-sorcerer`; committed, to push and release). Section 6 is the record; sections 1 to 5 are the plan as it was written, with the test numbers as they are now (the Sorcerer line's t353 to t363 = t364 to t374).**

Written while the effects repack was still working (Lucas: nothing goes into the book or Foundry meanwhile). A plan, not a build. Checked by a trial merge in a scratch copy (nothing committed) of `claude/gifted-hopper-offo0i` (the Sorcerer line + this session's records) with `origin/pack-effects-unify-4`.

## 1. The two lines

Both split at **v0.0.603** (`680474a6`), and both are released:

| Line | Releases | What it has that the other lacks |
|---|---|---|
| **The Sorcerer line** (`pack-magic-kit` → `pack-effects-settings-tools`; this branch adds records only) | v0.0.604, v0.0.605, v0.0.606 | v0.0.604: the Sorcerer (Fireblood, Stoke, Unburnt, Heartfire, Blood Bloom), Fire Bolt, Burning Ground, Surge, Kaela as a Fire Sorcerer, explosions in the Encounter Log. v0.0.605: canvas overlays and trigger cards, area FX and collision slams, floating damage and sounds, the Settings tab's accordions and Auto-apply damage, the Stack Panel's drag and timer, the Ruler's rewrite, `release-check.mjs`. v0.0.606: playtest 23's fixes (Burning Ground's `1d8!`, zonetip, the HUD's Surge badge, Fireblood's row, Spd · Rch · Size · Stdy). |
| **The Effects line** (`pack-effects-unify-0` to `-4`) | 0.0.604 and 0.0.605 were never released (their numbers were taken); **v0.0.607, v0.0.608, v0.0.609 are released** | The canonical `system.rules[]` model (10 kinds, `gate`, `ends`, `lifecycle`, `zone`), all 8 hosts, `rulequery.mjs`; **retired:** `appliedflags.mjs`, `Feature.hooks` and `activeHooks`, `hazard.mjs`, `condnum.mjs`, `fxdetails.mjs`, `settingsmigrate.mjs`, `TWOD12.effectSettings`; `docs/EFFECTS-PROTOCOL.md` (a top-priority rule in its CLAUDE.md); "breaks old worlds" (v0.0.606 of that line). |

**Foundry's "latest" is v0.0.609, so the Update button now installs the Effects line: the Sorcerer, Surge and v0.0.605 / v0.0.606's work are not in it.**

**A third line, merged into this branch on 2026-12-02:** `claude/fervent-johnson-dtzujg` (also numbered v0.0.604, never released): the `--ui-faint` contrast fix in `styles/tokens.css`, `foundry/impeccable-audit.md`, the `/diagnose` house skill. The Effects line touches neither `tokens.css` nor `.claude/skills/`, so it adds no conflict to the merge below.

## 2. What the trial merge showed

**27 conflicts**, all small:
- Records: `HANDOFF.md`, `foundry/foundry-backlog.md`, `foundry/reference.md`, `docs/reference.md`, `foundry/to-test.md`, `checklist.json`, `system.json`. Resolve by keeping both sides' entries; the version becomes **v0.0.610**.
- Code, one hunk each: `actions.mjs`, `areafx.mjs`, `fxrules.mjs`, `template.mjs`.
- Test expectations: `t103`, `t112`, `t183`, `t324` (regenerate after the code is merged).
- **Test numbers that clash:** both lines created `t353` to `t358`. Proposal: the Effects line keeps `t353` to `t358` (its protocol names `t353`); the Sorcerer line's `t353` to `t363` become **`t364` to `t374`**, with their mentions in the changelog and the backlogs updated.

**No import points at a deleted file.** The danger is not a conflict line:

## 3. The real work: the Sorcerer is built on what the Effects line retired

- `blood.mjs` imports `activeHooks` from `hooks.mjs`; the Effects line's `hooks.mjs` no longer exports it ("retired FeatureData.hooks and activeHooks"). **A plain merge would fail to load `blood.mjs`**, and with it the HUD's Fireblood row, Unburnt in `ccdamage.mjs`, and everything that imports them statically. Fireblood's `bloodStacks` hook and Unburnt's `ownImmune` hook live on `Feature.hooks`, a field the Effects line removed from the schema.
- So the merge must **port the Sorcerer's Features onto the `rules[]` model**, and `EFFECTS-PROTOCOL.md` says how: audit the 10 kinds first; **if a mechanic can't be expressed cleanly, stop and go step by step with Lucas.** Claude's reading [unverified, to check in that audit]:
  - **Fireblood's stacks:** a valued Effect on the Sorcerer ("Fireblood N": Lucas asked after playtest 23 to see it as an Effect or in the Situational tab), ending at the encounter's end and on Down (`ends`). **Its gain** ("once a turn, after a [Fire, Spell] Action of 2 AP or more") has no `moment` trigger on using an Action: likely an extension to discuss (a new `moment.trigger`).
  - **Unburnt** (immune to your own [Fire, Spell] damage and its areas): `value` → `resist` `immune` Fire, but limited to **damage you are the source of**: `vs` has `origin`, not "self as source"; likely an extension to discuss.
  - **Decided (Lucas, 2026-12-02: "A for both"; Sorcerer S31):** **Fireblood** = a valued Effect ("Fireblood N" on the token; ends: encounter end, the bearer Down) + **a new `moment.trigger` "afterAction"** (filter: traits, `minAp`; once a turn; `do: grantEffect` increase 1) with a value cap (3) and "not when a release went into it"; **Unburnt** = **a new option on `value` → `resist`** (`immune`, Fire) limiting it to **damage whose source is the bearer's own Action with these traits** ([Fire, Spell]), Lingering and areas included. Both follow the protocol's step 3 (fxrules → rulequery → readers → fxsheet → content → a test). So the merge pack doesn't stop for these.
- **Stoke** (`bloodRelease`) and **Heartfire's heat dice** (`diceRule: "heat"`) are Action fields, not hooks: they should survive, reading the stacks from wherever Fireblood ends up.
- **Also to re-check after the merge:** Burning Ground's Zone (its `[HT: Entering, Turn]` moved from `hazard.mjs` to the unified Zone; v0.0.606's exploding-dice fix sat in `fxrules.mjs evalFormula`, a conflicting file); the "recast" Ends; Surge (`escalation.mjs`, the HUD badge: the Effects line also changed `hud.mjs`); v0.0.605's Settings tab against the retired `settingsmigrate.mjs`.
- **Playtest 24's bug list** (`foundry-backlog.md`, "PLAYTEST 24") was written on v0.0.606: B8 to B12 (Hazardous Terrain, Crack the Ground) touch what the Effects line rewrote. Re-check each against v0.0.609 before fixing it.

## 4. Today's decided cards against the new model

Claude's reading of `EFFECTS-PROTOCOL.md` step 1 [unverified; the build pack audits each]:

| Decided card | Likely expressed by | Needs Lucas? |
|---|---|---|
| Burning Ground 3 AP (2 Burst, Difficult Terrain while it burns) | a Zone with `inside.ht` and `inside.diff` | No |
| **Safe** (damage spares you and your allies; other effects stay) | `inside.ht` takes `who` ("enemies") and `self` (checked 2026-12-02: `insideDefault` in the Effects line's `fxrules.mjs`), while `inside.diff` keeps "all" | No |
| **Cinder Stride**'s trail | **decided (S32): a new Zone shape, `trail`** (Chapter 3's new Trail: the squares left during one movement, built from the move's recorded path) | Done (Lucas: A) |
| Cinder Stride's mantle (Guard and Fire Resistance) | **decided (S32, S33): each Guard is its own Effect with its own value; the sheet shows the highest; damage Guard takes comes off every Guard Effect at once, and one at 0 ends** (Lucas: LoH 8 and the Mantle 4, 4 damage: LoH 4, the Mantle gone with its Resistance); **two `ends` options**: the Effect's own Guard reaches 0; another Guard Effect higher than the bearer's current Guard is applied. Check how today's Guard is stored (a number on the actor?) before building | Done (Lucas) |
| Smite's Afterglow (Bright light 2, Vulnerable 1 for 1 round) | `sense` → `light` + Vulnerable through `grant` | No |
| Binding Light 3 AP (Immobilized until it Breaks Free) | Immobilized (`core` `forcedMoveLock`) with no time `ends` | No |
| Quick Shots 3 AP (Hindered (EoT)) | a condition on the Tier | No |
| Heartfire 1d6! heat, Stoke 1d8! release | Action fields (`blood.mjs`) | No, after the port above |
| Range bands on spells; Versions (rule 10, the card Structure's part 3) | card data and `cardmodel.mjs` | No |

## 5. The order this suggests

1. **(Done: `docs/EFFECTS-PROTOCOL.md` step 4.)** The Effects session finishes its safeguards.
2. **(Done, v0.0.612: section 6.)** **One merge pack**, on a `pack-` branch: the merge (records combined, v0.0.610, the tests renumbered), then the Sorcerer's port to `rules[]` (the protocol's step 2 questions to Lucas first: Fireblood's gain, Unburnt's "own damage"), then the full test run, `spec.mjs --check`, `guard.sh check`, and a checklist for Lucas. **Make a new world** (the Effects line already breaks old ones).
3. Then the build pack of MASTER-PLAN section 0 (playtest 24, the mockups, the cards of 2026-12-02), each card through the protocol's step 1.

## 6. Done: the merge pack's record (v0.0.612, 2026-12-02, branch `merge/effects-into-sorcerer`)

- [x] **(v0.0.612)** The merge (`git merge --no-ff origin/pack-effects-unify-4` into `claude/gifted-hopper-offo0i`), after one commit that renumbered the Sorcerer line's tests: so 15 files were in conflict, not the trial's 27 (its other 12 were the two lines' t353 to t358, test and expected output).
- [x] **(v0.0.612)** The test numbers: the Effects line keeps t353 to t359; the Sorcerer line's became **t364 (was t353), t365 (t354), t366 (t355), t367 (t356), t368 (t357), t369 (t358), t370 (t359), t371 (t360), t372 (t361), t373 (t362), t374 (t363)**; the port's new test is t375.
- [x] **(v0.0.612)** The version: **v0.0.612** (the Effects line had reached v0.0.611 by the time of the merge, so not the v0.0.610 of section 2).
- [x] **(v0.0.612)** The port of section 3, as decided (S31), through EFFECTS-PROTOCOL step 3 for each option (`fxrules.mjs` → `rulequery.mjs` → the readers → `fxsheet.mjs` → the content → a test).

**The conflicts (15 files) and how each was resolved:**

| File | Resolution |
|---|---|
| `module/actions.mjs` (one hunk, the damage roll's extra dice) | The Effects line's lines (the weapon's pool on `strainedExtraD` and `steadyDice`, `spendDeCount`, no `moreW`) with the Sorcerer line's two (Heartfire's heat dice, Stoke's release) between them. |
| `module/areafx.mjs` (one hunk, a Hazardous Terrain hit) | The Sorcerer line's `traits` on the damage card (the placing Action's, for Unburnt) and the Effects line's note card for an area with no damage written. |
| `module/fxrules.mjs` (`normEnds`) | The Effects line's Ends (`originState`, `leave`, `unthreatened`, `higherGuard`, `keepAfterCombat`) with the Sorcerer line's `recast`. |
| `module/template.mjs` (placing an area) | The Effects line's order (the Zone, else the ad-hoc Hazardous Terrain Zone) with the Sorcerer line's `srcTraits` and `srcName` on the Zone (and `srcTraits` on the ad-hoc one) and its recast step. |
| `system.json` | v0.0.612. |
| `docs/reference.md`, `foundry/reference.md` | Every entry of both lines, newest first; the Effects line's own v0.0.604 to v0.0.606 say so in their heading (the Sorcerer line released those numbers). |
| `foundry/to-test.md`, `checklist.json` | Both lines' open tests (26: no test either line pruned came back), `turn-tracker` in the Sorcerer line's wording (Sylwen), then the new ones; the JSON rebuilt. |
| `HANDOFF.md`, `foundry/foundry-backlog.md` | The current state rewritten; both lines' lines kept. |
| `tools/tests/expected/t103.txt`, `t183.txt`, `t324.txt` | The Effects line's text (its tests changed), with this version. |
| `tools/tests/expected/t112.txt` | Regenerated: 124 documents, 60 references (118 / 51 at the split, +8 / +9 the Sorcerer line, −3 / −2 the Effects line, +1 / +2 the Fireblood Effect). |

**What the port added to the model (reusable):**
- `moment.trigger: "afterAction"` with `filter`, `minAp`, `oncePerTurn`, and for its Grant Effect `valMode` ("set" / "increase"), `val`, `valMax`, `notOnRelease`.
- `value` → `resist` → `own: { on, traits }`.
- The Zone Ends `recast` (v0.0.604) has its editor row.

**Not done here (on purpose):** Cinder Stride and the other cards of 2026-12-02 (section 4), playtest 24's bugs. **Not possible here:** running it in Foundry.
