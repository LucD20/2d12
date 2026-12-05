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
| Reaction moments | 16 in `moment.mjs MOMENTS`. `strikeAgainst` is a **Trigger after the card**. The damage moments take a `momentState` filter (Bloodied / Strained). **No moment for "an ally's Strike makes an enemy Bloodied or Strained" and no Interrupt before an Action is used.** | moment.mjs line 26 |
| State lines on a card | `Bloodied:` / `Strained:` lines (before or after the roll) are read by `book/cards/load.mjs readBody`. Only the card body's own lines are read (a Version block's are dropped); a state line with a chip runs by itself after the damage and reads an "On a Tier 2 or 3" prefix (`statelines.mjs`, `ccdamage.mjs`). | load.mjs lines 92, 124 |
| Class items, PCs | `tools/content.mjs` (the classes at ~line 380, `pc()` at ~line 780); the Dagger and the Handaxe are Light | content.mjs |

## 2. The conditions

| Condition | Data or extension | How |
|---|---|---|
| **Staggered (X) on the cards** | **Fix first (a regression already in the tree)** | `gen.mjs:143` reads a duration only right after the word: "Staggered (Reactions) (1 round)" becomes a Staggered with no duration, "Staggered (Round)" would apply the Reactions item, "Staggered (Reactions, Round)" is not read. Two live cards are hit since the book change: Darting Blade Tier 3 (archer.json) and the Ogre Chieftain's Roar Tier 3 (bestiary.json). Unreleased (system.json is still 0.0.663), but version 1 must carry the fix: `Staggered (X[, Y]) (dur)`, one chip per X, a duration shared across "A and B (dur)", and `Fading` read by that block's `DUR`. |
| **Provoked N** (was Taunted) | **Data** | The id becomes `provoked`; valued; `rBy(0, 1, {}, { vs: "notorigin", bb: { byValue: true } })`. Its "at most 3" is a card's cap, not the condition's. The rename reaches: `condrules.mjs`, `conditions.mjs` ("by whom"), `gen.mjs` lines 76 and 138 (now with a value), `fxsheet.mjs COMMON_CONDS`, `statuspal.mjs`, `hudview.mjs DEBUFF_RE`, `twod12.mjs` status list, `inline.mjs`, `marks.mjs`, `enclog.mjs`, `hud.mjs`, `moment.mjs`, `effects.mjs:1132`, `config.mjs:201`, `tools/cardgen.mjs:104`, `README.md`; the icons (`icons/conditions/taunted.svg`, `icons/conditions/token/taunted.svg`, `tools/gen-condition-icons.mjs:42`); the cards: Shield of Faith's `after` and `sub` (paladin.json 394, 398), Commandment's Challenge `after` (paladin.json 600), the goblin Jeer's `sub`, the `automationNote` texts (paladin.json 392, 647; bestiary.json 299), `book/cards/structure.json` (t260). The SIM: `roundrules.mjs rollerConditionMods({ taunted })` and its one caller `book/ruler/sim/engine.mjs:327` change in the same commit (a renamed parameter would be dropped silently by its default); the SIM's other "taunt" words are its own and stay; `spec.mjs --check` must stay "ok". |
| **Staggered (Reactions)** | **Data** | Today's Staggered, renamed. `conditionItem("staggered")` matches the exact name (`effects.mjs:1027-1040`), so `staggered` goes into `COND_NAME` (`effects.mjs:1042`, the Lingering precedent), or every chip and the token HUD would find no item. |
| **Staggered (Round)**, **(Encounter)**, **([trait])** | **Extension E1** | One condition item per X (separate items stack separately; they share the status icon). A trait X item is made when a card needs one. |
| **Riled N**, **Winded N** | **Extension E2** | Two valued conditions, one `value` rule `stat: "attribute"` each. They need the registrations Provoked has (status list, statuspal, COMMON_CONDS, DEBUFF_RE, `gen.mjs:76,147`, icons) and `effectPolarity` (`rulequery.mjs:436`) so the HUD counts them as harmful. The Dying and Shattered Tables (`down.mjs:108`) and the Attribute DCs (`defense.mjs:113`) read `system.attributes`, so they follow with no extra work: tested. |
| **Sickened** | **Data** | Removed from the compendium and every list. `limit noConsumables` stays for the later "can't eat or drink" condition. No card or book text uses it. |

## 3. The Scoundrel's cards

`book/cards/load.mjs FOUNDRY_STRUCTURE` gains `"scoundrel.json"`; each card gains a `foundry` block. The ratings go into `foundry/automation-ratings.md` and each card's `automation`. No card name appears in `module/` (t164).

| Card | Data or extension | How | Rating |
|---|---|---|---|
| **Dirty Fighting** | **E3 + E4** | `act` by, filter `[Weapon]` + the Light flag (E4), `uses: "round"`, one damage entry `[R] 1d4! Ps` per counted Boon (E3). An unticked chip is not spent, so the player can save it (checked: `bonus.mjs`, `actions.mjs keepOnce`). | Gold with E3/E4 |
| **Gang Up** | **E5** | How the bearer flanks. | Gold with E5 |
| **Low Blow** | **E8** (or Bronze) | The line on the Basic Attack is data (`modact basicLine`, gated `bloodiedBefore` and a second rule `strainedBefore`, since a gate takes one state: two lines where the book writes one, unless E9). The second Dirty Fighting is **not** data: a used once-a-round damage chip has no `force` (`rollinput.mjs:140-143`, `bonus.mjs:22-23`), and nothing stores which creature took the first use (`fxOnce` keeps only round and turn). Never two `act` damage rules (a target both Bloodied and Strained would get it twice). | Silver with E8; Bronze without |
| **Needling Word** | **E10** (small) | Feint's shape, not an effect on the target: an EoT effect ends on its bearer's turn (`effects.mjs:733`), so on the target the Boon would outlive "this turn" and reach Take the Opening. So: a self-applied valued effect, `by`, filter `[Weapon]`, `vs: "target"`, `byValue`, `uses: "next"`, EoT. The Strained line ("2 Boons instead") runs as a state line with a chip ("On a Tier 2 or 3"); the valued effect keeps the higher value. `version.sub` cannot do it (it reaches only Tier texts, `cardgen.mjs:105,127`). | Gold with E10 |
| **Get Under Its Skin** | **Data + a book choice** | Two Versions, `@Condition[provoked|value:N|rounds:1]` / Fading. The 3 AP block needs `foundry.tiers` written out (Provoked 2 / 3 / 3, Fading). **Its Strained line sits inside the 2 AP block, and `load.mjs` drops a block's state lines** (checked: the output has none): either `load.mjs` and the card model learn a block-level state line, or the line moves to the card's own body (a book change). | Silver |
| **Cheap Distraction** | **Data** | Two Versions; Staggered (Reactions) (1 round), Dazed 1. The "Bloodied (before): On a Tier 2, it is Dazed 1 too" line runs by itself as a state line once `gen.mjs`'s END accepts "too". The 3 AP Vulnerable 1 is written into the Tier texts (a Version's `after` runs only on Tier 2 or 3, `ccdamage.mjs:312`). | Gold |
| **Take the Opening** | **E6** | A Reaction on a new moment. Its Special's 1 Boon is data: an `act` rule on the Action with a `__name:` filter (precedent `content.mjs:104`). | Gold with E6 |
| **Heckle** | **E7** (or Bronze) | A Reaction on a new Interrupt; see E7. | Silver with E7; Bronze without |
| **Swing and a Miss** | Deferred | Level 2. | (not built) |

The **Scoundrel class item** in `tools/content.mjs`: Health 28 / 14, Rally 6, Speed +0, Modifiers +2 / +1, Medium armor, the Attribute choices. **Starting Mastery is not a class field:** it is a `modact mastery` rule (`mprop: "light"`, `mval: 5`) on a granted Feature, as the Archer's (`archer.json:40`, `content.mjs:680`), and `pc()` takes `start: "<that Feature>"`. A **Scoundrel PC**: Get Under Its Skin + Heckle, a Dagger, Medium armor.

## 4. The extensions (each waits for Lucas's yes)

Every one is an option on an existing kind or list; none is a new `core` behavior or an 11th kind. E6 and E7 are Reaction moments, not rule options: they live in `config.mjs moments`, `data.mjs`, `actionsheet.mjs`, `moment.mjs` and their caller, and are tested there (not through `normRule` / `fxsheet`).

| # | What | Why the engine can't express it now | The smallest extension | Size |
|---|---|---|---|---|
| **E1** | Block a Frequency | `blockActions` takes traits and Basic Actions only | `limit.blockActions.freqs: ["round", "encounter"]`, read on use (`actions.mjs:650-657`) **and** by the Reactions prompt's `blockedWhy` (`moment.mjs:316-320`), or a Round Reaction is offered and then refused | small |
| **E2** | Lower an Attribute | No rule touches an Attribute; they are derived once in `data.mjs` | `value.stat: "attribute"`, `attrs: [...]`, `val`, `byValue`; read in `prepareDerivedData` for PCs and NPCs | medium |
| **E3** | Dice for each counted Boon | A damage entry has fixed dice | Each target's own Boons after the cancels (`calc.mjs bbResolve().add`). Three readers: damage is rolled once per Tier and shared (`actions.mjs:2168-2177`), so these dice need their own group per target (the `byExtra` precedent); the chip's key must come from the entry, not the rolled dice (`actions.mjs:1009,1149`); and the round's use must not be spent on a roll with 0 Boons. Possibly smaller: a `[Boons]` token in the dice string, as `[Mod]` works today (`bonus.mjs modDamage`) | medium-large |
| **E4** | "With a Light weapon" | The roll carries no Light | A hidden `__light` key in `rollUse` (the `__twohanded` precedent, `actions.mjs:833`), offered in the filter (`config.mjs:96`, `fxrules.mjs:76,93`, `bonus.mjs:87`) | small |
| **E5** | Gang Up's flanking | Flanking is fixed | The rule goes into `roundrules.mjs` first, beside `flankBoon` / `oppositeSides` (the SIM imports them), and `flanking.mjs:86-95` calls it: the bearer's partners are any ally that threatens the creature, the bearer must threaten it, the cancel stays (record S10d). Carried by its own field (not `value.mode`, which is normalized to bonus / inc / set), probably a flag in `act.ign` rather than a `value` stat. `flankingWhyNot` gains the bearer's case | small-medium |
| **E6** | Take the Opening's trigger | No such moment | A new `allyStrikeState` Trigger. `momentState` can't be reused: it tests the state after the damage, not that this blow caused it (`damage.mjs:118`, `moment.mjs:423`), takes one state (`data.mjs:511`) and falls back to the owner's own state when the subject has none. So: `damage.mjs` passes the state before and after, an "either" option, and a test that the **source** is the owner's ally (`sideOk` checks only the subject) | medium |
| **E7** | Heckle | Every Action moment is a Trigger after the card; nothing holds an Action before its roll | A `wouldUse` Interrupt with a Frequency filter (never a Reaction): `useAction` waits for the stack before its roll. Then Heckle's effect: a Doomed against one target the Heckler picks, merged into a roll whose dialog is already confirmed. Cases to settle: a Save Action (Doomed becomes that target's Save Favored, Chapter 1), an area placed after the dialog, an Action with no roll or target (only Riled), a free or granted use, an Action Staggered already blocks | large |
| **E8** | Low Blow's second use | A used once-a-round damage chip can't be forced on; the first use's target isn't stored | `force` on a used damage chip (`rollinput.mjs`, `rolldlg.mjs`, `actions.mjs keepOnce`) and the first use's target kept with the once-key | small-medium |
| **E9** | "Bloodied or Strained" | A gate's Target state takes one value | An `either` option in `TARGET_STATES` (Low Blow's one line; E6 uses it too) | small |
| **E10** | Needling Word's Boon | A `vs: "target"` rule gets its creature only in Feint's own code | `createEffect` fills `targetUuid` for a `vs: "target"` rule from the chip's target (`effects.mjs:665-672` has both); Feint's `applyFeintEffect` could then become data too | small |

## 5. The order of the versions (from 0.0.672, tests from t442, after pack-613 is merged in)

1. **The conditions** (the Staggered fix in `gen.mjs`; E1, E2; Provoked, Staggered (X), Riled, Winded; Sickened out). **It breaks old worlds** three ways: `taunted` is gone, Sickened is gone, the Staggered item is renamed. A new world.
2. **The Scoundrel's cards, class, Mastery Feature and PC** (E3, E4, E5, E8, E9, E10; the data cards; Heckle Bronze if E7 waits).
3. **The Reactions** (E6, then E7 as its own version).

Each version: a test per extension; the full suite (expected to change: t220, t224, t255, t256, t267, t300, t328, t330, t351, t353, t354, t427, t260; expected-only t101, t112, t189, t193, t334; flanking t217, t246, t309); `spec.mjs --check`; `guard.sh check`; the gallery (three Paladin and goblin cards change); the version bump; the changelog in `docs/reference.md` + `foundry/reference.md`; `foundry/to-test.md` (each Do names the Scoundrel PC or an NPC) + `build-checklist.mjs`; the backlog ticked in the same commit.

## 6. Questions for Lucas

**Engine (the protocol's gate):**
1. May I build E1 to E6 and E8 to E10 as written above?
2. E7: build it now, or Heckle by hand (Bronze) first and E7 as its own version?
3. E3: a `[Boons]` token in the dice string (smaller) or a "per counted Boon" option on the damage entry?

**Rules the cards leave open (the book first):**
4. Dirty Fighting: is the round's use spent on a miss (a roll with no Boon, or a Tier with no damage)? Does it deal on a Tier that deals no damage (the record's S1b says "whatever the Tier")?
5. Does Staggered (Round) block a Reaction whose Frequency is Round (Take the Opening, Heckle)?
6. Cheap Distraction's 3 AP Vulnerable 1: on every Tier, or Tier 2 and 3 only?
7. Get Under Its Skin's Strained line: teach `load.mjs` a Version block's state line, or move the line to the card's own body?
8. Low Blow: one "Bloodied or Strained" line (E9) or two lines?
9. Staggered (X): one condition item per X?
10. Swing and a Miss: wait for level 2?
