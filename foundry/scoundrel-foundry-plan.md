# The Scoundrel and the new conditions in Foundry: the plan

Written 2026-12-05, after the book pass (`book/rules-src/16-scoundrel.md`, `book/cards/stage0/scoundrel.json`, Chapter 8). Nothing here is built yet.
It follows `foundry/twod12/docs/EFFECTS-PROTOCOL.md`: step 1 (the audit) is below. Each piece is either **data** (it composes from what the
engine has) or an **extension**, which waits for Lucas's yes (step 2). The open list is `foundry/foundry-backlog.md`, "THE SCOUNDREL AND THE NEW
CONDITIONS".

## 1. The audit: what the engine has today

| Piece | What exists | Where |
|---|---|---|
| Taunted | 1 Bane on Actions against anyone but the origin (`act` `vs: "notorigin"`), origin from the user, ends when the origin goes Down. The Bane count is fixed at 1. | `tools/content.mjs` line 154 |
| Staggered | `limit` `noReactions: "all"` | content.mjs line 161 |
| Sickened | Banes on Body / Instinct Saves (by value) + `limit` `noConsumables` | content.mjs line 157 |
| Blocking Actions | `limit` `blockActions` by trait or Basic Action. **No Frequency.** | fxrules.mjs `normRule` limit |
| Attributes | Derived once in `data.mjs prepareDerivedData` (PC: folk + class; NPC: the ratings). **No rule kind changes an Attribute.** Exhausted lowers things by hand-written lines there. | data.mjs lines 59, 245 |
| Extra damage | `act` `dmg.list` (dice, pool, subtype, tiers), `uses: "round"` (the first each round), toggled by hand in the roll dialog (v0.0.652). **No "per Boon".** | fxrules.mjs, effects.mjs |
| Weapon properties on the roll | A Weapon Action used with a Projectile or Firearm weapon carries `[Projectile]` / `[Firearm]` (v0.0.208, v0.0.594). **Light is not carried.** | actions.mjs line 821 |
| A Boon on the next Action against one creature | `act` `uses: "next"` + `vs: "origin"` or `vs: "target"` (Feint builds one in code) | effects.mjs line 131 |
| Flanking | Fixed: two threatening allies on opposite sides; a flat Field Boon. **No rule changes who flanks.** | flanking.mjs, roundrules.mjs `oppositeSides` |
| Reaction moments | 17 in `moment.mjs MOMENTS`. `strikeAgainst` is a **Trigger after the card**. The damage moments take a `momentState` filter (Bloodied / Strained). **No moment for "an ally's Strike makes an enemy Bloodied or Strained" and no Interrupt before an Action is used.** | moment.mjs line 26 |
| State lines on a card | `Bloodied:` / `Strained:` lines (before or after the roll) are read by `book/cards/load.mjs readBody`. They are shown on the card, and the player applies them. | load.mjs line 93 |
| Class items, PCs | `tools/content.mjs` (the classes at ~line 380, `pc()` at ~line 780); the Dagger and the Handaxe are Light | content.mjs |

## 2. The conditions

| Condition | Data or extension | How |
|---|---|---|
| **Provoked N** (was Taunted) | **Data** | The id becomes `provoked`; it is valued; the rule becomes `rBy(0, 1, {}, { vs: "notorigin", bb: { byValue: true } })`. Every name check moves with it: `condrules.mjs`, `conditions.mjs` ("by whom"), `gen.mjs` lines 76 and 138 (the auto-link, now with a value), `fxsheet.mjs COMMON_CONDS`, `statuspal.mjs`, `hudview.mjs DEBUFF_RE`, `twod12.mjs` status list, `inline.mjs`, `marks.mjs`, `enclog.mjs`, `hud.mjs`, `moment.mjs` comments. Shield of Faith's and the goblin Jeer's `sub` lines change from `@Condition[taunted|...]` to `@Condition[provoked|value:1|...]`. The SIM: `roundrules.mjs rollerConditionMods({ taunted })` becomes `{ provoked: N }`; `spec.mjs --check` must stay "ok" (every Provoked in the SIM is 1, so the reports should not move). |
| **Staggered (Reactions)** | **Data** | Today's Staggered, renamed; the id `staggered` stays (it is the one the cards use). |
| **Staggered (Round)**, **(Encounter)**, **([trait])** | **Extension E1** | Each X is its own condition item, so each keeps its own duration (the book: "a separate condition"). A trait X item is made when a card needs one (none does today). |
| **Riled N**, **Winded N** | **Extension E2** | Two new valued conditions, each one `value` rule `stat: "attribute"` on two Attributes, `byValue`. |
| **Sickened** | **Data** | Removed from the compendium and from every list naming it. `limit noConsumables` stays in the engine for the later "can't eat or drink" condition. |

## 3. The Scoundrel's cards

`book/cards/load.mjs FOUNDRY_STRUCTURE` gains `"scoundrel.json"`; each card gains a `foundry` block (img, folder, automation, rules, moment).
The ratings below go into `foundry/automation-ratings.md` and each card's `automation`.

| Card | Data or extension | How | Rating |
|---|---|---|---|
| **Dirty Fighting** | **E3 + E4** | `act` by, filter `[Weapon, Light]` (E4), `uses: "round"`, one damage entry `[R] 1d4! Ps` with `perBoon` (E3). "You can": the roll dialog's chip, which the player can switch off and save for a later roll. | Gold with E3/E4 |
| **Gang Up** | **Extension E5** | A rule that changes how the bearer flanks. | Gold with E5 |
| **Low Blow** | **Data** | `modact basicLine` writes the line on the Basic Attack (gate: target Bloodied, and a second rule for Strained, since the gate takes one state). The second Dirty Fighting is switched on by hand in the roll dialog (the once-used chip can be forced on, v0.0.652). | Silver |
| **Needling Word** | **Data** | Tier 2 / 3 put a small effect, "Needled", on the target: `act` against, filter `[Weapon]`, `vs: "origin"`, `uses: "next"`, valued (Boons = its value), ending at the end of the turn. The Strained line raises its value to 2 (`version.sub`). | Gold |
| **Get Under Its Skin** | **Data** | Two Versions; `@Condition[provoked|value:N|rounds:1]` / Fading on the Tiers; the Strained line (+1, at most 3) is shown and applied by hand. | Silver |
| **Cheap Distraction** | **Data** | Two Versions; Staggered (Reactions) (1 round), Dazed 1, Vulnerable 1 on the 3 AP Version. The Bloodied line before the roll ("Dazed 1 too on a Tier 2") is shown and applied by hand. | Silver |
| **Take the Opening** | **Extension E6** | A Reaction on a new moment: "an ally's Strike makes an enemy Bloodied or Strained" (`momentState` filter reused). The Special's 1 Boon is the Action's own Boon. | Gold with E6 |
| **Heckle** | **Extension E7** (or Bronze) | A Reaction on a new Interrupt: "a creature would use a Round or Encounter Action". Doomed against one target + Riled 1. | Silver with E7; Bronze without |
| **Swing and a Miss** | Deferred | Level 2: built with the Scoundrel's level 2. It would need a moment trigger "a [Strike] against you gets a Tier 1" with `do: escalation` and once an encounter. | (not built) |

Also: the **Scoundrel class item** in `tools/content.mjs`: Health 28 / 14, Rally 6, Speed +0, Modifiers +2 / +1, Medium armor, the Attribute choices, Starting Mastery 5 with one Light Melee weapon. A **Scoundrel PC** in `packs/pcs`: Get Under Its Skin + Heckle (the book's quick build), a Dagger, Medium armor. The `scoundrel` trait is already in `config.mjs`.

## 4. The extensions (each waits for Lucas's yes)

In the protocol's order of preference: every one is an option on an existing kind or list; none is a new `core` behavior or an 11th kind.

| # | What | Why the engine can't express it now | The smallest extension | Size |
|---|---|---|---|---|
| **E1** | Block a Frequency | `blockActions` takes traits and Basic Actions only | `limit.blockActions.freqs: ["round", "encounter"]`; the sentence "Can't use Round Actions" | small |
| **E2** | Lower an Attribute | No rule kind touches an Attribute; they are derived once in `data.mjs` | `value.stat: "attribute"` with `attrs: [...]`, `val`, `byValue`; read in `prepareDerivedData` for PCs and NPCs (as `applySpeedMods` reads Speed), so every Check, Save, Attribute DC and Attribute Action sees it | medium |
| **E3** | Dice for each counted Boon | A damage entry has fixed dice | `act` damage entry option `perBoon: true`: its dice are rolled once for each Boon that counted on that target's roll (after the cancels), per target | medium |
| **E4** | "With a Light weapon" | The roll carries no Light trait | A Weapon Action used with a Light weapon carries `[Light]` on its roll, as `[Projectile]` and `[Firearm]` do today (reader only, no model change) | small |
| **E5** | Gang Up's flanking | Flanking is fixed in `flanking.mjs` | `value.stat: "flank"`, `mode: "anyAlly"`: the bearer flanks a creature it threatens with any ally that threatens it; the ally gains nothing from it. Read in `flankingFor`, so the Boon, Knife in the Back's Requirement and the flank overlay all see it | small-medium |
| **E6** | Take the Opening's trigger | No moment for an ally's Strike leaving an enemy Bloodied / Strained | A new `MOMENTS` entry `allyStrikeState` (`who: "enemy"`, a Trigger after the damage), with the existing `momentState` filter | medium |
| **E7** | Heckle's trigger | Every Action moment today is a Trigger after the card; nothing holds an Action before its roll | A new `MOMENTS` Interrupt `wouldUse` with a Frequency filter (Round / Encounter; never a Reaction): `useAction` asks the Reactions stack before its roll and waits. Reusable later (a counterspell, a magic Interrupt) | large |

## 5. The order of the versions

1. **The conditions** (E1, E2; Provoked, Staggered (X), Riled, Winded; Sickened out). **This breaks old worlds** (the `taunted` id is gone): a new world.
2. **The Scoundrel's cards, class and PC** (E3, E4, E5; every data card; Heckle Bronze if E7 waits).
3. **The Reactions** (E6, then E7 if approved, as its own version).

Each version: a unit test per extension (`normRule`, sentence, query, reader, `fxsheet` round-trip); the full suite; `spec.mjs --check`;
`guard.sh check`; the gallery (`tools/gallery/shoot.mjs`); `system.json` bump; changelog in `docs/reference.md` + `foundry/reference.md`;
`foundry/to-test.md` (each Do names the Scoundrel PC or an NPC) + `build-checklist.mjs`; the backlog ticked in the same commit.

## 6. Questions for Lucas

1. **E1 to E6:** may I build them as written?
2. **E7 (Heckle's Interrupt before an Action):** build it now (the biggest piece), or ship Heckle by hand first (Bronze) and build E7 as its own version later?
3. **Staggered (X):** one condition item per X (Reactions, Round, Encounter; a trait one when a card needs it), as above?
4. **Swing and a Miss:** wait for the Scoundrel's level 2?
