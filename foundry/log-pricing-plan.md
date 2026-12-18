# The Encounter Log for pricing Actions, and the merge with `pack-picks` (the plan, 2026-12-18; nothing built)

Lucas, 2026-12-18: "pack-picks is working on a big pack, plan (dont do anything yet) for a merge eventually. In the mean time, I want to enhance the log a bit to be able to price Actions more clearly, with their properties and traits."

## 1. Where things stand

- `pack-picks` already holds all of `pack-armor-materials-fx` (it merged it at v0.0.856 and released v0.0.857 above it). This branch has nothing that `pack-picks` lacks.
- So a release from this branch now would ship a Foundry **without the Picks** (Nadziak, Mattock, Hammer Then Beak, Raven's Beak). Foundry takes the higher number, so Lucas would lose them until `pack-picks` released again.
- `pack-picks` doesn't touch `enclog.mjs`, `ccdamage.mjs` or `book/ruler/sim/logreader.mjs`. It changes 5 lines of `actions.mjs` (imports, and a block near line 665), far from the log call (line 1745).

## 2. The log today

- An Action line (`enclog.mjs logAction`, kind `act`) holds: the name, its AP (when the card has more than one Version), its targets with Tier and Critical, the Save, Free, Reaction, and the roll.
- A damage line (`logDamageCard`, kind `dmg`) holds the damage, raw and reduced, its origin creature and the exploded dice. **It doesn't say which Action dealt it.**
- The report ("Copy for Analysis") counts Tiers and damage per creature, never per Action. Neither the log nor the report has the Action's traits, frequency, or weapon.

## 3. What to add (proposal)

1. **The Action line carries its card**, as words. These are the facts a price needs:
   - its traits ("Arms, Weapon, Melee, Strike")
   - its Frequency (At-will, Round, Encounter)
   - the Version's AP
   - the weapon used, with its properties ("Greatpick: Melee, Two-handed, Puncture 3 (Mail), Vicious")
   - a Weapon Technique flag

   It is read at use from what `useAction` already holds (`it.traits`, `previewWeapon`).
2. **A damage line names its Action.** The card's message already keeps the Action line's id (`logId`). The damage card (`ccdamage.mjs`) passes it to `logDamageCard` as `act`. Damage with no Action (a Lingering tick, Collision, damage by hand) has none.
3. **The Guard a hit ignored, and the properties' share.** The damage line also notes "3 Guard ignored" (Puncture, Gap Thrust) and the extra damage each named bonus added ("Vicious +5"), so a property's worth shows apart from the Action's.
4. **A new report section, "## Actions"** (Copy for Analysis and the JSON), one row per creature and Action (and AP when it has several):
   - uses and AP spent
   - T1 / T2 / T3 / Crit
   - damage dealt (net, and raw)
   - per use and per AP
   - Guard ignored, and what each bonus added
   - the traits, the weapon and its properties

   This is the row to put next to a ruler price.
5. **The log reader** (`book/ruler/sim/logreader.mjs`) reads the same rows from the JSON, summed over several fights. After the merge it can print them beside `weapon-worth.mjs` and `technique-worth.mjs` (both on `pack-picks`).

Effects gate: none of this adds or changes a rule. It is the log only.

A test (the next free number after the merge: `pack-picks` uses t579, so t580 or above) would check:
- the Action line's new fields
- the damage line's `act`
- the "Actions" section on a made-up fight
- the log reader's rows

## 4. The merge

1. Build the log work here as one version, **without releasing it**: no push of a version bump until the merge, or the release run would publish a Foundry without the Picks. The commits can be pushed with the version unchanged (no release, since the version already has one).
2. When `pack-picks` ends (or before, if Lucas wants the log sooner):
   - `git fetch origin pack-picks && git merge origin/pack-picks` here (or the other way, whichever branch ends last).
   - Conflicts expected only in the shared heads: `system.json` (version), `docs/reference.md` (changelog top), `foundry/to-test.md` and `checklist.json`, `CLAUDE.md` (test count), `HANDOFF.md`, and the version lines of `t183` and `t324`.
3. Then:
   - take the next free version from the releases list (and the other `pack-*` branches' `system.json`)
   - rebuild the packs and `node tools/build-checklist.mjs`
   - run all tests and the lint
   - follow EFFECTS-PROTOCOL Step 4 (no legacy file or retired key comes back)
   - after the push, confirm the release's `target_commitish` is the merge commit

## 5. Open, for Lucas

- **Which log:** the Foundry Encounter Log (Copy for Analysis and JSON) plus the log reader, as above?
- **When it ships:** build now and release with the merge (the plan above), or wait to branch from `pack-picks` once it ends?
- **Anything else on the "Actions" row:** for example the Conditions an Action applied, or the AP its movement used.
