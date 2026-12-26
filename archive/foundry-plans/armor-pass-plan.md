**BUILT in v0.0.793 to v0.0.854. The text below is the plan as it stood before it was built, so its "nothing built" is out of date.**

# Foundry's armor pass: the plan (2026-12-14; nothing built)

Lucas: "Plan the foundry changes, making sure to remove deprecated features, bring the new ones. Give the best armor for each PC." Branch `pack-armor-passives`, system at v0.0.770. The book: `book/rules-src/15-gear.md` "## Armor" (lines 222 to 316), Chapter 6 (Drop Prone, Grab), Chapter 2 (`02-turns.md:211-215`, willing). The record: `book/cards/armor-redesign.md` Pass 2; pricing: `book/cards/armor-pricing.md`. Paths below are under `foundry/twod12/` unless they start with `book/`.

**Read this first:** 7 of the 16 passives and all the drawbacks but Surge build in data today. 9 passives need a small engine extension each (section 2.4): by the Effects gate these wait for Lucas's yes, one by one. Section 5 holds the questions; Q1 (Almain Rivet) and Q2 (Unconscious and willing) change rules, not only Foundry.

## 1. What Foundry has today, and what leaves

### 1.1 The audit

| Piece | Where | State |
|---|---|---|
| Armor item: `category`, `bonus`, `ward`, `bulky`, `noisy`, `actions[]`, `worn`, `dropped`, `rules[]` | `module/data.mjs:581-594` | `bulky` / `noisy` are read only for a label (`module/inventory.mjs:81`); the Speed and Stealth numbers are rules on Gothic Harness itself (`tools/content.mjs:384`) |
| Four armors + three "retired generic" ones | `tools/content.mjs:380-387` | Gambeson (Resist Bl 2), Buff Coat (Resist Sl 1; +1 Boon Break Free, Tumble), Brigandine (Resist Pi 2), Gothic Harness (Steadiness +1, Resist Sl 1, Speed −1, Stealth Bane); Light / Medium / Heavy Armor are empty shells |
| Four armor Reactions | `book/cards/stage0/gear.json` (category "Armor Reaction", `armor`, `moment`); linked in `tools/content.mjs:822`; pack folder `tools/build-packs.mjs:21-22,49` | Drop & Absorb (`strikeDamage`, `momentSelf`, `momentSplit: halve`), Slip Aside (`strikeTier12`), Catch the Blade and Steel Rebound (`selfDamage`) |
| The Reaction's tie to its armor (flag `armorId`) | `module/grants.mjs:146-152`, `module/usage.mjs:84-95`, `module/actions.mjs:573-574`, `module/actor-sheets.mjs:333,1679`, `module/pcsheet.mjs:487`, `module/twod12.mjs:582`, `tools/content.mjs:903-906` | Dead once the Reactions go |
| Moments made for them | `module/moment.mjs:65-67` (`strikeTier12`, `meleeStrikeHit`), fired at `module/moment.mjs:1578-1597`, labels `module/config.mjs:205-206` | `strikeTier12`: only Slip Aside uses it; `meleeStrikeHit`: no card uses it since v0.0.748 |
| Surge drawbacks | start −1: `module/escalation.mjs:226-230`; first spell +1: `module/actions.mjs:1246-1255` | Both read the worn armor's `category` in code; the second keeps a one-off flag `flags.twod12.heavySpellTurn` |
| Armor Defense | `module/data.mjs:152-177` (`deriveDefenses`) | Class Base AD + the armor's `bonus`; no penalty with no armor |
| Armor Training and "untrained armor" (gone from the book on 2026-12-08) | `armorUntrained` is always false (`module/data.mjs:164,177`) yet still read in `module/actions.mjs:300-301,895,985,1180,2604`, `module/defense.mjs:120-123`, `module/rollinput.mjs:97,103`, `module/pcsheet.mjs:300`, `module/actor-sheets.mjs:463,527,560`; `armorTraining` on the class: `module/data.mjs:120-122,139-142,369`, `module/classsheet.mjs:145-164`, `module/createwin.mjs:22,172,180,221`, `module/item-sheet.mjs:135`, `module/config.mjs:384`, `tools/content.mjs:418,441,462,480` | Dead, 43 lines |
| Sheets | item sheet: `templates/item-sheet.hbs:111-114`, labels "Light (Armor 12)" at `module/item-sheet.mjs:149`; rows: `module/inventory.mjs:78-88`, `module/actor-sheets.mjs:464-472` (an "Armor 11 + category value" box), `module/pcsheet.mjs:451-452` | Stale: a category gives no Armor Defense since v0.0.721 |
| Pregens | `tools/content.mjs:924-940` | Aveline, Durgan: Gothic Harness; Sylwen: Buff Coat; Kaela: Gambeson; Tobin (both): Brigandine |
| Drop Prone, Grab | `module/basic-data.mjs:33-34`, groups `module/config.mjs:229-244` | Cards only, Bronze, empty `fx` |
| Willing | nothing reads it for a roll; movement takes "same disposition = willing" (`module/move.mjs:672`) | To build |
| `foundry/automation-ratings.md` | no armor rows; no Drop Prone or Grab | To add |

### 1.2 To remove (old worlds don't matter: no migration; the changelog says a new world is needed)

1. **The four Reactions:** their cards in `book/cards/stage0/gear.json`, their names in `book/cards/set-aside.txt:117-123` (with the comment), then rebuild (`book/cards/structure.json`, the packs: `packs/_source/actions/{drop-absorb,slip-aside,catch-the-blade,steel-rebound}.action.json`).
2. **Their plumbing:** `ArmorData.actions`; the `armorId` flag and every reader (list above); the "Armor Reactions" pack folder; `tools/content.mjs:822`.
3. **Dead moments:** `strikeTier12` and `meleeStrikeHit` (`moment.mjs:65-67`, the `t12` / `meleeHit` branches of `strikeMoment` 1578-1597, `config.mjs:205-206`, the comment at `actions.mjs:2034`). Kept: `strikeDamage`, `selfDamage`, `momentSelf`, `momentPool`, `momentSplit` (other cards use them: 7, 4 and 2 files).
4. **Old armors:** the three generic shells (`content.mjs:385-387`) and the old rules of the four names (rewritten in section 2).
5. **Old fields:** `ArmorData.bulky`, `ArmorData.noisy` (the category says it); the stale Armor boxes and the "(Armor 12)" labels.
6. **Armor Training and untrained armor:** every line in the audit row. The roll window's "Untrained armor" chips and the sheet's chip go with it.
7. **Docs:** the to-test entry `folk-gold` (`foundry/to-test.md:76-78`) rewritten without the two Reactions (Rev + 1); `GEMINI.md:88,93` and `MASTER-PLAN.md:37` lines that stopped being true.
8. **Open choice (Q8):** `ArmorData.bonus` and `ward` have no use in the book today (Wards and Special Materials are "not written yet", `15-gear.md:228-229`). The plan keeps them at 0.

## 2. What to add

### 2.1 The category's drawbacks: one shared form

**Proposed (needs Lucas's yes, extension E0):** a table `TWOD12.armorCategories` in `module/config.mjs`, each category holding canonical `rules[]`; `module/passives.mjs:78` (the one place a worn armor becomes a rule source) adds the worn armor's category rules as a second source named "Heavy armor". No field on the item, no check of a name; a homebrew armor gets its drawbacks from its Category select. The item sheet shows them read-only under the category.

| Category | Rules in the table (all existing types) |
|---|---|
| Light | none |
| Medium | Noisy: `rolls`, `theirs`, 1 Bane, `when: ["roll:skill:stealth"]` (as `content.mjs:384` today; Q3 for Hide) |
| Heavy | Noisy as above; Bulky: `stats` `speed` −1 `increase`; Stiff: `rolls`, `theirs`, 1 Bane, `when: ["roll:skill:athletics"]` (see below); `stats` `resistance` `Sl` 2 |

- **Stiff is Silver at best:** a skill Check carries its skill (`__skill:`, `module/actor-sheets.mjs:1222`, `module/rulequery.mjs:408`) but not "to climb or swim". The Bane shows as a chip the player unticks for other Athletics uses. Out of combat stays loose (memory note `feedback_loose_outside_combat`), so no picker is proposed.
- **Surge (start −1; Heavy: first spell each turn +1):** no rule type writes Surge. Two ways: (a) keep the two code reads, pointed at the table (`armorCategories.heavy.surgeStart`, `.firstSpellSurge`), the smallest change; (b) extension E9 below, which also retires the one-off flag. The plan takes (a) unless Lucas picks E9.
- **The other way (data only, no E0):** `armorDoc` writes the drawback rules into each of the 16 items from its category. Zero engine change, but a homebrew armor has no drawbacks until someone copies the rules.

### 2.2 Armor Defense −2 with no armor

`deriveDefenses`, the PC branch only (`module/data.mjs:165-177`): no worn armor item gives `armorDC − 2` and a part "− 2 (no armor)" in `armorParts` (the breakdown popover reads it, `module/statbreak.mjs:20-24`). An NPC keeps its typed Defense (`data.mjs:159-164`): the book says a creature's card writes it. A core rule like Base AD, not an Effect.

### 2.3 Drop Prone, Grab, willing

- **Drop Prone (target Gold):** its Version's `fx.all` gives Prone with mode auto (the form Raise Shield uses, `module/basic-data.mjs:32`); Prone's own rules and its Stand / Crawl offers already exist (`tools/content.mjs:60-64`). Source: `book/cards/basic-actions.json` `foundry`, then `tools/gen-basic.mjs`.
- **Grab (target Gold):** the Tier text "Grabbed by you (1 round)." is plain today (`basic-data.mjs:34`, empty `fx`). Give the Versions `fx` (1 AP: t3; 2 AP: t2, t3) with the Grabbed Condition (`tools/content.mjs:147-150`), origin the user (that is "by you"), 1 round. The Requirement "SR is at most 1 higher" is already checked (`module/config.mjs:692-693`); Body or Appeal is `vs: roll` (as Trip). To verify while building: the holder's busy hand (`module/config.mjs:671`).
- **Willing (target Silver: the player says it):** a core roll rule, so a chip, not an Effect.
  - A roll against a creature: the roll window gains a chip "Willing target (Favored)" for each target, beside the existing Favored chips (`module/rollinput.mjs:96-103`). It starts off; it is offered only for a target of the roller's own side or an Unconscious one (Q2).
  - A Save or a Check: its window (the same `askRoll`; `module/inline.mjs:626-646` for chips) gains "I want to fail (Doomed)", off by default.
  - Chosen before the dice: both are part of the window, which closes on Roll. No chat line (the "no narration" rule).

### 2.4 The 16 passives

Rule names are from `module/fxrules.mjs` (`RULE_TYPES`), facts from `module/facts.mjs:91-141`.

| Armor | Passive | How | Target |
|---|---|---|---|
| **Gambeson** (L) | Shake Off gains 2 Boons | **Extension E1.** The Shake Off Save carries only `[attribute, "__save"]` (`module/inline.mjs:993-998`): no rule can name it. E1: the chip adds `__name:shake-off` (`rollsource.mjs:41` `nameKey`); then `rolls`, `theirs`, 2 Boons, `when: ["action:name:shake-off"]`. Q4: whose roll | Gold |
| **Buff Coat** (L) | Speed +1 while not Engaged | **Extension E2 (positional).** No `engaged` fact exists. E2: fact family `self:engaged` (flag), measured by `module/engaged.mjs:20-27`; then `stats` `speed` +1, `when: [{ not: "self:engaged" }]`. Speed is derived in data prep (`module/data.mjs:79,103`), so it must be derived again when a token moves next to the wearer: its cost. No token on the scene: the rule stays off | Silver |
| **Arming Doublet** (L) | Stand or Break Free: Evade 1 | **Composes.** `changesAction` `actionLine` (`module/hooks.mjs:21-28`) with a line holding `@Move[evade\|distance:1]`, `when: [{ or: ["action:name:stand", "action:name:break-free"] }]`. The player clicks the chip; on Break Free it shows on a Tier 1 too (by hand: only if you broke free) | Silver |
| **Cuir Bouilli** (L) | The Evade Action can enter Difficult Terrain | **Extension E3.** An Evade refuses Difficult Terrain in code (`module/move.mjs:2471-2481,2710`). E3: `limits` flag `evadeEntersDifficultTerrain`, read where the Evade Basic Action starts its move (its `when: ["action:name:evade"]` keeps a card's `@Move[evade]` out). Q5: the extra square's cost | Gold |
| **Brigandine** (M) | Resistance Pierce 1 | **Composes.** `stats` `resistance` `Pi` 1 | Gold |
| **Lamellar** (M) | Resistance Blunt 1 | **Composes.** `stats` `resistance` `Bl` 1 | Gold |
| **Almain Rivet** (M) | Flanking gives 1 Field Boon less against you | **Extension E4 (positional; Q1 first).** Flanking is worked out on the map (`module/flanking.mjs:83-87`, `roundrules.mjs:282`). A matching Field Bane isn't equal (`book/rules-src/01-roll.md:66`). E4: a `rolls` key for `againstThem`, `flankingBoonLess: 1`, read in `flanking.mjs` beside `flanksWithAnyAlly` (`flanking.mjs:16`) | Gold on a map |
| **Coat of Plates** (M) | A Feint or a Tumble against you takes 1 Bane | **Feint composes:** `rolls`, `againstThem`, 1 Bane, `when: ["action:name:feint"]` (read by `module/effects.mjs:266-275`). **Tumble: extension E5 (positional).** Tumble's roll is a chip Check against the targeted creatures (`module/inline.mjs:606-626`): no Action name, and the targets' "against them" rules aren't read. E5: the chip passes its card's Action name and asks each targeted creature's `againstThem` rules. The crossed creatures stay the player's targeting | Feint Gold; Tumble Silver |
| **Reiver's Jack** (M) | Noisy doesn't apply to Hide | **Composes, after Q3.** If Noisy reaches Hide: `rolls`, `theirs`, 1 Boon, `when: ["action:name:hide"]`. An unnamed Boon cancels the unnamed Bane exactly (`01-roll.md:54,72`); the window shows both lines. If Noisy doesn't reach Hide in Foundry, this armor has nothing to do | Gold |
| **Hauberk** (M) | Break Free +1 Boon; while Grabbed, others gain no Boon from your Vulnerable | **Break Free composes** (`rolls`, `theirs`, 1 Boon, `when: ["action:name:break-free"]`, the old Buff Coat's form, `content.mjs:382`). **The second line: extension E6.** Needs "the roller isn't my holder" and "this roll ignores my Vulnerable": fact family `user:holds` (the origin of the `heldInReach` Effect) and `ignores.conditions` allowed on an `againstThem` rule (the roller's side only today, `effects.mjs:223-228`), read where Vulnerable's Boons are counted (`effects.mjs:268`) | Gold |
| **Field Harness** (H) | Steadiness +1 | **Composes.** `stats` `defense` `steadiness` +1 `increase` (today's Gothic Harness rule, `content.mjs:384`) | Gold |
| **Gothic Harness** (H) | While Prone, Melee Strikes against you and your own are Doomed | **Composes.** Two `rolls` rules, `doomed`, `when: ["action:trait:melee", "action:trait:strike", "self:condition:prone"]`, one `againstThem`, one `theirs` | Gold |
| **Milanese Harness** (H) | No enemy moves through your space, even Bloodied (Lucas, 2026-12-15, C: the Tumble part gone) | **Extension E7 (positional) + E5.** A Bloodied enemy's space is passable today (`module/move.mjs:673`, `roundrules.mjs:144`). E7: `limits` flag `spaceBlocksEnemies` on the occupant, read by `wayKind`. The Tumble part: `rolls`, `againstThem`, `doomed`, `when: ["action:name:tumble"]`, which needs E5 | Block Gold; Tumble Silver |
| **Foot Combat Harness** (H) | 1 Size Rank higher for the Requirements of Grab, Trip, Haul, Relocate | **Extension E8.** The Requirement reads `target.system.size` raw (`module/config.mjs:692-693`). E8: `stats` stat `sizeRank` (`amount`), whose `when` names the Actions (`{ or: [grab, trip, haul, relocate] }`), read by `requirementProblem` from the target's side. Willing: not counted for a target of the user's side (`move.mjs:672`'s test). Shove is not in the book's list: kept out | Gold |
| **Lancer's Harness** (H) | Bulky doesn't apply to your Charge | **Extension E10.** A `speed` rule is read standing, so it can't name an Action. E10: a `speed` rule may hold an Action term, read where an Action asks for Speed: Charge's "Speed 3" Requirement (`config.mjs:690-691`) and its `@Move[charge\|distance:speed…]`. Then `stats` `speed` +1, `when: ["action:name:charge"]` cancels Bulky there and nowhere else | Gold |
| **Maximilian Harness** (H) | Fists need no free hand, and threaten | **Threaten composes:** `changesAction` `weaponProperty`, `weapons: "fists"`, `loses`, `nonthreatening` (Brawler's rule; `module/fists.mjs:16-24,61`). **No free hand: extension E11.** Fists count only with a free hand (`fists.mjs:26-30,36`, the card's Requirement). E11: a weapon property "needs no free hand" the same rule type can give (`gainsOrLoses: "gains"` is in the model, `fxrules.mjs:289`, with no reader yet), read by `hasFreeHand`'s callers. | Gold on a map |

**The extensions, for Lucas to approve one by one** (all are the gate's first choice: an option on an existing type, or a fact family):

| # | Extension | Layer | For | Reusable for |
|---|---|---|---|---|
| E0 | Category rules table read by `passives.mjs` | config, passives | all drawbacks | any future category rule |
| E1 | Shake Off's Save names its Action | reader (`inline.mjs`) | Gambeson | any rule on Shake Off |
| E2 | Fact `self:engaged` | facts, rulequery, re-derive on token move | Buff Coat | every "while (not) Engaged" card |
| E3 | `limits.evadeEntersDifficultTerrain` | fxrules, move | Cuir Bouilli | Talents on Evade |
| E4 | `rolls.flankingBoonLess` | fxrules, flanking | Almain Rivet | "can't be flanked" creatures |
| E5 | A chip Check reads its targets' `againstThem` rules and its Action's name | reader (`inline.mjs`) | Coat of Plates, Milanese | every card Check against a creature |
| E6 | Fact `user:holds` + `ignores.conditions` on `againstThem` | facts, fxrules, effects | Hauberk | "only the holder", "immune to a condition's Boons" |
| E7 | `limits.spaceBlocksEnemies` | fxrules, move | Milanese | walls of creatures, swarms |
| E8 | `stats` stat `sizeRank` | fxrules, config | Foot Combat | Enlarge, mounts, "counts as larger" |
| E9 (optional) | `stats` stat `surgeStart`; `changesAction` `surgeCost` with `oncePer: "turn"` | fxrules, escalation, actions | Surge drawbacks as data | spells and items that change Surge |
| E10 | A `speed` rule read for one Action | fxrules, speedmods, config | Lancer's | "your Charge / Crawl is faster" |
| E11 | Weapon property "needs no free hand", `gains` read | config, fists | Maximilian | kicks, bites, gauntlets |

If an extension is refused or waits, its armor ships with the rule that composes and the rest as text on the item (rated Bronze or Silver), never a flag.

## 3. The best armor for each PC

Judged by `armor-pricing.md` (H/r against the Standard, whole-game frequencies), then by how the PC plays. **Honest size of it:** every gap below is under 0.6 H/r (under 5% of the 12.75 H/r a PC takes), except a caster's Surge costs (Medium −1.3, Heavy about −5.5).

| PC | Class, build, weapon, role | Surge | Best | Why | Runner-up |
|---|---|---|---|---|---|
| **Aveline** | Human Paladin (Base AD 14, Speed 5); Judge, Binding Light, Shield of Faith; Longsword; pulls her Judged creature onto herself (Provoked) | none today | **Field Harness** (Heavy) | A focused front-liner: Steadiness 0.7 + Slash 2 about 0.6 − Bulky 0.9 = about +0.4, and Speed 4 still Tumbles and Charges | Almain Rivet (+0.5 on the front line, keeps Speed 5 to stay within Shield of Faith's 5 squares; see Q1) |
| **Durgan** | Dwarf Paladin (Speed 4); Lay On Hands, Rebuke, Stone Blood; Arming Sword; mends in the line | none today | **Almain Rivet** (Medium) | A Speed 4 folk pays the top of Bulky's range (−1.25) and at Speed 3 loses Tumble (its Requirement is Speed 4): Heavy nets about +0.05. Medium costs him nothing, and he stands where flanks happen (+0.5) | Lamellar (0.4 on a focused PC); Field Harness if a Paladin in plate matters more than the Speed |
| **Sylwen** | Elf Archer (Base AD 12, Speed 7); Quick Shots, Slip Away, Shifting Aim (moves every turn); Recurve Bow | none | **Buff Coat** (Light) | Light's top pick (0.6) on the PC who is unengaged most and wants the square: Speed 8 | Arming Doublet (0.3). Cuir Bouilli does nothing for Slip Away (a card's Evade) |
| **Kaela** | Human Sorcerer, Fire (Base AD 12, Speed 5); Blood Bloom, Fire Bolt, Cinder Stride; Dirk; ranged Save caster | spends it every round | **Buff Coat** (Light) | Light is the only category a caster can afford. Unengaged at 8 squares: 0.6, against the Gambeson's about 0.1 | Arming Doublet (0.3) |
| **Tobin** (both builds) | Human Scoundrel (Base AD 13, Speed 5); Dirty Fighting wants Boons, so he flanks; Dirk; Heckle or Take the Opening; Stealth 1 | none | **Almain Rivet** (Medium) | He stands across from an ally, inside the enemy's line: flanked more than anyone (+0.5; +0.3 if he also Hides, Noisy −0.2) | Arming Doublet (Light, +0.3, no Noisy: his Stealth point stays clean) |

**The book's starting armor against this:**

| Class | Book today | Change? |
|---|---|---|
| Paladin | Field Harness (`12-paladin.md:15`) | Keep: right for a Speed 5 Paladin. Durgan differs because of his folk's Speed, not his class |
| Archer | Buff Coat (`13-archer.md:15`) | Keep |
| Scoundrel | Brigandine (`16-scoundrel.md:18`) | Almain Rivet is about 0.2 H/r better for a flanker; inside the margin. Lucas's call |
| Sorcerer | Gambeson (`17-sorcerer.md:28`) | Buff Coat (0.6 against 0.1), or Arming Doublet (0.3) if no two classes should start alike. The widest gap of the four |

A finding for the lists, not for Foundry: for any PC that fights unengaged, Buff Coat beats every other Light armor by 2 to 6 times (the pricing's own outlier row). Two of four classes land on it.

## 4. The order of work

Each step ends with the tests (`cd foundry/twod12 && node tools/tests/run.mjs`), the lint, and `node tools/build-checklist.mjs`. New tests take **t520, t521, t522** (the highest today is t519; check again before creating). One version a step, so each reaches Lucas's Foundry: **v0.0.771, v0.0.772, v0.0.773**.

**Step 1, v0.0.771: the removals, the 16 armors (what composes), the −2, Drop Prone, Grab, the pregens.** Needs only E0's yes (or the data-only way of 2.1).
- Remove everything in 1.2. Write the 16 armors with `armorDoc` (book's Flavor lines in the description); Buff Coat, Cuir Bouilli, Almain Rivet, Foot Combat, Lancer's, Milanese and the half-lines of Gambeson, Hauberk, Coat of Plates, Maximilian carry their text only for now.
- `deriveDefenses` −2; Drop Prone and Grab `fx`; pregens' armor (section 3, after Lucas's answer); the sheet rows and the item sheet's labels.
- **Existing tests to update (`--update tNN`, each read first):** t476 and t479 (the v0.0.721 and v0.0.724 armor tests: old armors, Reactions, `armorId`, the two moments: rewrite, don't only update);
- **More to update:** t478 (Durgan's AD and Steadiness through Gothic Harness); t135, t106, t113, t121 (`deriveDefenses`, untrained armor); t112, t310, t227, t257, t364, t446 (pregen and compendium lists); t209, t210, t513 (Reaction stacks that name Steel Rebound or the two moments); t501 and `t501-frozen.json` (the Reaction fields list, line 160); t506, t494 (shipped items' words and sparse shapes); t116, t131, t285, t433, t55 (Armor Training on sheets); the counts changed by 4 fewer Actions and 9 more armors.
- **t518 (stage 7a's freeze):** its frozen answers hold the four Reactions (`t518-frozen.json`, `t518-triggers.mjs:10-17`, `t518.mjs:22,28,61`). Remove their rows and run `node tools/tests/t518.mjs --freeze`; say so in the report, since the freeze is meant to move only on purpose. `foundry/mockups/fx-redesign/stage7-proposal.md` names them 17 times: note there that they are gone (the `halveVigor` answer loses its only user).
- **New t520:** every armor has a category and passes `itemIssues` (t507 stays at zero); the category rules reach a wearer (Speed, Stealth Bane, Athletics Bane, Resist Slash 2) and stop when it is taken off; Surge start and first-spell tax per category; AD −2 with no armor, not for an NPC; Gothic Harness's two Doomed rules hold only Prone; Drop Prone gives Prone; Grab's Tiers give Grabbed with the user as origin; no item or module line names a removed Reaction, `armorId`, `armorUntrained` or `armorTraining`.
- **to-test.md:** see the entries below. **Backlogs:** tick `book/rules-backlog.md` "THE ARMOR PASS: APPLIED TO THE BOOK", its open "Foundry" line, with what v0.0.771 built and what waits; add a section to `foundry/foundry-backlog.md` listing the extensions still open; `foundry/automation-ratings.md`: an Armor table and the two Basic Actions.

**Step 2, v0.0.772: the approved extensions,** each through the protocol's Step 3 layers in order (facts, `fxrules.mjs` `TYPES` and words, `rulequery.mjs`, reader, `fxlines.mjs` / `fxsheet.mjs` line, content, test). Suggested order, cheapest first: E1, E5, E8, E11, E3, E7, E4, E6, E10, E2, then E9 if wanted. **New t521:** one block an extension (normRule, sentence, `ruleIssues`, the query, the reader, the editor's line). t493, t503, t507, t509 must stay green; t264 (no new hover text).

**Step 3, v0.0.773: the willing rule.** The two chips; Foot Combat's "when you are willing". **New t522:** the chip is offered only for an own-side or Unconscious target, makes the roll Favored, a Save Doomed; off by default. t293 / the roll window's expected chips updated if they list every chip.

**End of the pack:** README, HANDOFF.md, MASTER-PLAN.md (current state only), CLAUDE.md's test count (505 + the new ones), `GEMINI.md`'s armor lines.

**The checklist entries (drafts):**

| Group | Do | Expect |
|---|---|---|
| Now | Open **Durgan (level 1)**'s Inventory; take his armor off, then put it on | Armor Defense drops by 2 with "no armor" in its breakdown, and comes back; no Reaction row, no "Untrained armor" anywhere |
| Now | Start an encounter with **Kaela (level 1)** in her Light armor, then in a Brigandine, then in a Field Harness; cast Fire Bolt twice in one turn in the Harness | Starting Surge: full, −1, −1; in the Harness the first spell of the turn costs 1 more, the second doesn't, and her Speed is 1 lower |
| Playtest: Aveline | When **Aveline (level 1)** uses Drop Prone, then the **Orc Warrior** attacks her in melee | 1 AP, she is Prone, Stand and Crawl are offered; in a Gothic Harness the Orc's melee Strike is Doomed, and so is hers |
| Playtest: Tobin | When **Tobin (level 1)** uses Grab (2 AP) on the **Orc Warrior** and gets a Tier 2 or 3 | The Orc is Grabbed by Tobin for 1 round (Immobilized, Vulnerable 1), Break Free is offered to it; a creature 2 Size Ranks larger is refused |
| Playtest: Sylwen | When **Sylwen (level 1)** rolls a Stealth Check in a Brigandine, then in her Buff Coat | 1 Bane named for the armor, then none |
| Playtest: Durgan (step 3) | When **Durgan (level 1)** uses Lay On Hands on **Aveline (level 1)** | No willing chip is needed (no roll); when **Tobin** Relocates Aveline, "Willing target (Favored)" is offered, off |

**Changelog entry, v0.0.771 (draft, under 800 characters):** "The armor pass. Armor is Light, Medium or Heavy: the category gives the drawbacks (Surge, Bulky, Noisy, Stiff, Heavy's Resistance Slash 2) and each of the 16 named armors one passive (the list: Chapter 15). Wearing no armor lowers Armor Defense by 2. Drop Prone and Grab run by themselves. Gone: the four armor Reactions, their two moments, Armor Training and untrained armor, the generic armors. Passives that wait for an engine extension are text for now. This version breaks old worlds: make a new one. Tests t520."

## 5. Risks, and the questions for Lucas (one batch)

**Rules (they change the book or its reading):**

- **Q1. Almain Rivet removes all of Flanking.** Flanking is a flat 1 Field Boon, "more flankers add nothing" (`book/rules-src/03-movement.md:327,335`). "1 Field Boon less" is therefore "no Flanking Boon against you", the line Lucas called "too strong" while reading it as "you can still get flanked by 4 creatures". The pricing (0.3; 0.5 on the front line) already counts the whole Boon and finds it fair. Keep it as written, or change it?
- **Q2. Unconscious counts as willing** (`02-turns.md:213`), and a roll against a willing creature is Favored (`:215`). Read together, every Action against an Unconscious creature is Favored. Meant, or should the willing roll rule leave Unconscious out?
- **Q3. Does Noisy reach the Hide Action?** Hide rolls Instinct as an Action (`book/cards/basic-actions.json`, Hide), not a Stealth Check, yet Reiver's Jack says "Noisy doesn't apply to your Hide". Proposed: Noisy is 1 Bane on Stealth Checks and on Hide.
- **Q4. Gambeson: whose Shake Off?** The Lingering creature rolls the Save (`inline.mjs:964-998`). Proposed: the 2 Boons count when the wearer rolls it (its own Lingering, whoever spent the AP), not when the wearer uses Shake Off on an ally.
- **Q5. Cuir Bouilli:** an Evade that enters Difficult Terrain pays its extra square as an Advance would? Proposed: yes.
- **Q6. Buff Coat mid-move:** Speed is read when the movement starts (an Advance that ends next to an enemy keeps the +1 for that move)? Proposed: yes.
- **Q7. Hauberk with a second Vulnerable:** Grabbed and Vulnerable 2 from another card: creatures other than the holder gain no Boon at all from Vulnerable (the text as written)? Proposed: yes.

**Foundry:**

- **Q8.** Keep `bonus` and `ward` on the armor item (unused until Wards and Special Materials)? Proposed: keep.
- **Q9.** E0 (the category table) or the drawbacks written into each item?
- **Q10.** E1 to E11: yes or no for each (E9 is optional). Which may wait?
- **Q11.** The pregens' armor as in section 3 (Aveline Field Harness, Durgan and Tobin Almain Rivet, Sylwen and Kaela Buff Coat)? And the Sorcerer's and the Scoundrel's starting armor in the book?

**Risks:**

- **Stage 7 of the Effect redesign is mid-way** (v0.0.770 froze every Reaction in t518). Removing four Reactions and two moments moves that freeze; do it in one commit with the re-freeze, and before stage 7b builds on it.
- **E2 (Engaged) is the costly one:** a Speed that depends on where tokens stand must be derived again on every token move near the wearer; sheets and the HUD read `moveSpeed` in many places. If it slips, Buff Coat (two pregens' armor) shows its +1 as text only.
- **Positional passives stay partly by hand:** Tumble's crossed creatures are the player's targets (Coat of Plates, Milanese); Stiff can't tell a climb from a door. Rated Silver, named on the card.
- **Nothing here was tried in Foundry.** The tests are headless; the map parts (flanking, blocking, Engaged) need Lucas's own run.
- **t476 and t479 were written by another tool's pass** (v0.0.721, v0.0.724): read them whole before updating, they assert strings of the old design.

---

## Lucas's answers and the brainstorm (2026-12-14; nothing built)

**Questions:** (1) Almain Rivet: "Do you think this is too strong, looking at how often flanking was on the playtest?" (answered in chat: priced 0.3 to 0.5 H/r, about a third of +1 AD; the wording kept as negating the Boon, not the flank). (2) Unconscious Favored: "Ok". (3) Gambeson's Boons on your own Shake Off: "Yes". (4) "Yes". (5) Cuir Bouilli: "It kinda needs to ignore it, because otherwise you cant really evade unless you evade 2ap. Maybe ignore the first difficult terrain only?"

**The extensions (his letters A to K are E0, E1, ... in order; his 10 and 11 answer E10 and E11, so E9 is unanswered):**
- E0: "light/medium/heavy have default drawbacks, we can likely hardcode this and then classes and talents can be set to ignore those or we make them to be editable".
- E1: "Any rule on an Action should be configured, like Pf2e does 'action:shove' [...] any @Check[reflex|dc:10|action:shove] does it as well [...] anything that grants Boon/Bane can simply get the addition of 'action:' right?" (Checked: `action:name` exists, `module/facts.mjs:394`, `fxrules.mjs:156`; the missing half is the chip roll's context.)
- E2: "ok". E3: "Yes, dont we already have things that ignore difficult terrain? We can reutilize" (`fxrules.mjs:314` LIMIT_FLAGS has `ignoresDifficultTerrain`). E4: "I dont think stopping flanking is what it is doing, it is negating the boon, it is different."
- E5: "Similar to E1, but something like 'origin:action:feint', Action rolls need to read the flags that apply to their 'action:'. A simple filter, or like in 2e called predicate, solves most of these without creating new properties."
- E6: "Yeah, this one is very specific." E7: "ok". E8: "ok". E10: "again another predicate stuff, like '+2 Speed when action:charge'". E11: "Lets dive deep into this one, explaining more about fists in 2d12."
- **His direction:** "Review things first, organize and lets brainstorm before applying."

**Decided (Lucas, 2026-12-14, "Yes" to each of Claude's seven; applied to the book the same day):** (1) Almain Rivet: "creatures flanking you gain no Field Boon from it", built as P3 (a fact "the roller flanks you") plus a cancelling Bane. (2) Cuir Bouilli's line: the first square of Difficult Terrain on each Evade costs no extra (reuse `ignoresDifficultTerrain`, limited to `action:name:evade`). (3) **The five pieces replace E0 to E11:** P1 every roll knows its Action **(built v0.0.771, with the slug field; P1b, the per-target `vs:` split, next)** (chips carry their card's name and traits; `@Check[...|action:x]`; against-them rules read the incoming `action:name`); P2 drawbacks are built-in named rules from the category, and a rule can be off "when ..." (Lancer's, future Talents) **(built v0.0.772: `TWOD12.armorDrawbacks` / `armorCategories`, `limits` ignoresDrawbacks, Draining as `stats` surgeStart and `changesAction` surgeCost, No armor −2; foundry/p2-plan.md)**; P3 new facts (Engaged, the roller flanks you; the holder fact is no longer needed); P4 your space blocks enemies, Size Rank as a stat; P5 a rule gives or removes a weapon property. (4) Hauberk: Break Free +1 Boon and a Grab against you takes 1 Bane (P1). (5) E9: the Surge costs become data inside P2 (the one-off flag retired) **(built v0.0.772)**. (6) Fists with the Maximilian: no Bane for your hands; Two-handed's Banes already skip Fists; no hand freed for [Handle] Actions; threaten while you can use Fists. (7) The pregens' armor as the plan's table (Aveline Field Harness, Durgan Almain Rivet, Sylwen Buff Coat, Kaela Buff Coat, Tobin Almain Rivet); the book's starting armor: Sorcerer Buff Coat, Scoundrel Almain Rivet.
