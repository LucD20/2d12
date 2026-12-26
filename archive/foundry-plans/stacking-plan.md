**BUILT in v0.0.778 and v0.0.779. The text below is the plan as it stood before it was built, so its "nothing built" is out of date.**

# Stacking: Foundry follows the book's new rule (plan only, nothing built)

Written 2026-12-14 on `pack-armor-passives`, at v0.0.777. The rule: `book/rules-src/02-turns.md` "#### Stacking" (applied 2026-12-14), `book/rules-backlog.md` "STACKING: SAME EFFECTS ONLY", `book/research/stacking.md`. Lucas: "Same effects dont stack, and we already have named effects (field, support etc), so we can just focus on same effects stacking." "We dont need to name all. Unnamed effects simply add up." Paths are under `foundry/twod12/`. Everything here was read in the code, nothing was run: step 1 of the build is the test that freezes today's numbers.

## 0. The short answer

- **Foundry has no idea of "the same effect" when it reads.** It has one when it applies (the same Effect item on the same creature is merged into one, `module/effects.mjs:461-489`), and each reader has its own stand-in: Speed skips rules of the same shape, a Defense keeps the highest of each name, Steadiness the best and the worst, Vulnerable is found by its name.
- **One identity rule, read in one place.** A source's key is its slug (P1's `system.slug`, else its name), with what already tells two apart (the aim, the chosen type, a Lingering's subtype). `rulequery.mjs rulesOfType` keeps, for each rule of each key, the one instance with the highest value. Every reader gets "the same effect counts once" from it: Boons, Speed, Defenses, extra damage, two of the same item, the same aura from two allies.
- **One sum.** `fxrules.mjs bonusTotal` becomes the book's: unnamed add up, a name adds up to +2 and to −2, the whole to ±4. Defenses, Speed and Steadiness all use it (today each has its own copy).
- **Own durations** is the second half: `createEffect` stops merging, and keeps a second instance only when neither covers the other (a higher value for less time beside a lower one for more).
- **No new rule key, no flag, no schema field.** Two existing options change meaning (`countsAs`, and the default of `ifAppliedAgain`): they need Lucas's yes because they change what every card does (section 2.3).
- **Recommended: two versions.** v0.0.778 the reading (identity, the sum, the cap); v0.0.779 the instances (own durations, the dock). The first is pure and fixes the Speed bug Lucas found; the second touches every place that looks for "the" condition.

## 1. Audit

### 1.1 Where "the same" is decided today

| What | Where | Today |
|---|---|---|
| An Effect applied again | `module/effects.mjs:461` (`olds`: the same `effectUuid`), `:462` (the chosen type), `:464` (the aim), `:468` (a Lingering's subtype), `:469` (`stackSeparately`: never the same) | the old ones are deleted (`:490`) and one new one is made |
| Its value and time | `effects.mjs:29-39` (`stackValued`), `:478-483` | the higher value **and** the longer duration, merged into one (Fading: the higher value with its own time). The book now: each keeps its own |
| A condition with a source | `effects.mjs:409` (`sameSourceKeeps`), `:476` | another source: the new one replaces, its own values. Matches the book |
| A Lingering | `effects.mjs:484-488` | the higher average stays. Matches the book |
| The mode on the item | `module/fxrules.mjs:168` (`STACKING_MODES`: onePerSubtype, stackSeparately, replace), `:444-451`; the editor `module/fxsheet.mjs:418` (the default's label "Keep the higher and longer") | the default is what changes |
| A slug on what is applied | `effects.mjs:531` (`flags.twod12.slug`: the item's `system.slug`, else its name; P1, C9); `module/data.mjs:392`, `:444`, `:592`, `:620` (Feature, Action, Talent, Effect have `slug`; Weapon, Armor, Gear, Folk don't) | written, read only by the facts (`rulequery.mjs:395`) |
| An item's passive | `module/passives.mjs:27-54` (`id: passive-<item id>`, `srcUuid`) | no identity: two copies of one Gear are two sources, both count |
| An Aura's Effect | `module/aura.mjs:82-88`: one Effect a source token (`auraFrom`), made by `createEffect` | the second ally's copy deletes the first's (`effects.mjs:461`, `:490`), and the next refresh makes it again: to verify in step 1 (it may flip on each refresh). A Zone the same (`module/zone.mjs:128-134`) |
| A linked or rider condition | `effects.mjs:680-684` (`createRiders`: it has one, raise it in place), `:698-699` (`createLinked`: it has one, skip) | the second parent brings none; when the first parent ends, its linked condition goes with it |

### 1.2 Where a value is summed from rules

| Value | Where | Today | The book | Cap of 4 |
|---|---|---|---|---|
| A Defense | `module/defense.mjs:31-52` (`defenseBonus`; its own copy of the name logic, `:44-51`) | `bonus`: the highest of each name, or the best unnamed if it beats them; the worst penalty alone; `increase` always adds | all add; a name to ±2 | yes, each Defense |
| Speed | `module/speedmods.mjs:41-79` (`applySpeedMods`), `:18-36` (`speedModParts`) | skips a rule of the same shape (`:24-25`, `:49-50`: mode, amount, value, minimum), whatever gives it; `increase` adds; `bonus` through `bonusTotal` (`:66-67`); the lower of reduced and halved (`:72-77`) | skip the same effect only | yes |
| The named sum | `fxrules.mjs:1565-1572` (`bonusTotal`; frozen by `tools/tests/t224.mjs:79-80`) | a name: the highest; unnamed never adds; the worst penalty | section 2.1 | it becomes the cap's home |
| Steadiness | `defense.mjs:59-72` (`steadinessOf`) | the best and the worst only, `countsAs` not read (two `increase` rules don't add) | all add | yes |
| Resistance, Weakness | `module/ccdamage.mjs:42-61` (`creatureDamageLines`), `module/sheetmodel.mjs:414-430` (`damageLinesFrom`: the highest of each kind and subtype) | matches the book | no change | no (not a sum) |
| Boons and Banes | `effects.mjs:214-312` (`modifierList`), `:322-351` (`resolveModifiers`), `module/calc.mjs:46-58` (`bbCount`: a name to 2 a side, unnamed add), the 4 in `calc.mjs:73` | no skip of the same effect: two copies of an item give two Boons. Vulnerable alone is skipped, by its name (`effects.mjs:160-164`, `:174-180`, `:268-282`) | the same card's Boon once, first | its own (4), exists |
| Extra damage, Empowered | `effects.mjs:88-108` (`damageSteps`), `module/actionrows.mjs:48` | Empowered is 1 whatever; extra dice from each source | the same effect once | no |
| Attributes | `module/attrmods.mjs:13-23` | all add (Riled: −1 times its value) | Q4 | Q4 |
| AP | `module/combat.mjs:28-49` (`slowedOf`: the highest valued plus the rest; `quickenedOf`: the highest) | a condition's value | no change | no (a condition's value) |
| Guard | `effects.mjs:505-525`, `:564-578` (`expireHigherGuard`), `:556` (`syncActorGuard`: the highest) | the higher value | no change | no (a pool) |
| Rally | `module/automation.mjs:170-180` | the best one | not in the rule; left | no |
| Starting Surge, Surge cost | `module/hooks.mjs:23-27`, `:33-50` | all add | add; the same effect once comes with C2 | left (Q4's assumption) |
| Evade squares | `hooks.mjs:66-71` | all add | the same | left |
| A damage reduction | `actor.system.reduceNext`, one number (`ccdamage.mjs:66-68`) | one at a time | "reductions from different effects add up": **out of scope**, logged for the backlog |

### 1.3 The data that the change touches

- `countsAs` on shipped `stats` rules: `bonus` on five Defense rules (`tools/content.mjs:233`, `:304`, `:605`, `:715`); `increase` on two Steadiness rules (`:384`, `:774`), on Bulky (`module/config.mjs:375`) and on No armor (`config.mjs:379`); `setTo` on the halvings and Speed 0 (`content.mjs:51`, `:53`, `:72`).
- Named Defense or Speed bonuses shipped: none (`named` is on Boons and Banes only: four `field`, one `pressure`).
- No shipped rule uses `minimum` (Judge's "to a minimum of 1" is by hand, `book/cards/stage0/paladin.json:880`).

## 2. The smallest change

### 2.1 The sum (the book's three lines)

`bonusTotal(list)`, each `{ name, n }` after the same effect was skipped: positives of one name add up to 2 at most, negatives of one name to −2; unnamed all add; the whole is clamped to −4..+4. It returns `{ total, cut }` (`cut`: what a limit took, for the breakdown's line "limit of 2 (Support)" or "at most 4").

### 2.2 The changes

| # | Step | Change | File, function |
|---|---|---|---|
| C1 | 778 | `sameKey(e)`: an applied Effect: `fx:` + `flags.slug` (else its name's slug) + its aim + its chosen type + a Lingering's subtype; `stackSeparately`: its own id (never the same). A passive: `it:` + type + `system.slug` or the name's slug. A built-in source: its id. Pure | `module/rulequery.mjs` (beside `effectValue`, `:17`); `passives.mjs:39` carries `slug` on the source object (a runtime property, as `drawback` is) |
| C2 | 778 | `rulesOfType` keeps one entry for each `sameKey` + rule id: among those whose now terms hold, the highest value (a tie: the one that ends last, then the first). `withInactive`: a skipped one comes back with `why: "the same effect counts once"` | `rulequery.mjs:123-156` |
| C3 | 778 | `bonusTotal` as 2.1 | `fxrules.mjs:1565-1572` |
| C4 | 778 | `defenseBonus` uses it: `bonus` rules through `bonusTotal`, `increase` rules added outside it (2.3); the parts list every source, and one last part when a limit cut something | `defense.mjs:44-51` |
| C5 | 778 | `steadinessOf` the same way (Bloodied's −1 stays apart) | `defense.mjs:67-70` |
| C6 | 778 | Speed: the `seen` key goes (C2 does it by identity); `bonus` rules through `bonusTotal`, its positive part before the halving, its total in the reduced Speed; every `setTo` is worked out from the Speed after the increases and the lowest counts (never one halving of another: Q3) | `speedmods.mjs:18-36`, `:41-79` |
| C7 | 778 | Bulky becomes `countsAs: "bonus"` (a penalty, counted in the 4); No armor stays `increase` (Q2) | `config.mjs:375` |
| C8 | 778 | Vulnerable's name check goes: C2 keeps the highest instance | `effects.mjs:160-164`, `:174-180`, `:268-282` |
| C9 | 778 | Words: the comments that state the old rule; the sentence of a `stats` rule ("+1 bonus" / "Increase by": checked, likely unchanged) | `defense.mjs:6`, `:28`; `fxrules.mjs:1561-1564`, `:1171-1173` |
| C10 | 779 | `createEffect` stops merging. `covers(a, b)` (pure, replaces `stackValued`'s non-Fading branch): a covers b when its value is at least b's and it ends no sooner. The new one covers an old one: the old one is deleted. An old one covers the new one: nothing is made. Neither: both stay, each with its own clock. Fading, a condition's other source, `replace`, `stackSeparately` and Lingering stay as today | `effects.mjs:29-39`, `:461-490` |
| C11 | 779 | An Effect from an Aura or a Zone is never covered and covers nothing (it lasts while inside): two allies' same aura give two instances, C2 counts one | `effects.mjs:461` (`extra.auraFrom` / `zoneFrom`) |
| C12 | 779 | A linked or rider condition is made through `createEffect` each time (C10 decides); `raiseBy` still raises the one that applies | `effects.mjs:680-684`, `:698-699` |
| C13 | 779 | "Next roll only" and "once a round" are spent for every instance of the same key (the same card twice gives its Boon once, not one after the other) | `module/bonus.mjs` (the spend), `module/automation.mjs:19` (`onceKey`: the key, not the id) |
| C14 | 779 | Whatever ends "the condition" by name ends every instance (Stand and Prone); the value's + and − act on the instance that applies. Each site that finds one Effect is read: `effects.mjs` (4), `module/sleep.mjs` (2), `module/down.mjs`, `module/freeuse.mjs`, `module/fxapplied.mjs`, `module/actor-sheets.mjs` | listed sites |
| C15 | 779 | The dock and the sheet show an instance that doesn't apply as off, with the reason ("Vulnerable 2 applies"): `rulequery.mjs shadowed(actor)` gives the ids; the look reuses the existing off state (a new look: a Fable mockup first); the reason is a line in the chip's card, never a new hover text (t264) | `rulequery.mjs`, `module/turndock.mjs`, the sheet's Effects list |
| C16 | 779 | The editor's default label: "Each keeps its own time; the highest applies" | `fxsheet.mjs:418`, `fxrules.mjs:444` |

### 2.3 What needs Lucas's approval (no new key; two meanings change)

| Option | Today | After | Layers (protocol Step 3) |
|---|---|---|---|
| `stats` `countsAs: "bonus"` | follows the old Stacking (highest of a name) | a bonus or a penalty: adds up, a name to ±2, all to ±4 | 2 (`fxrules.mjs`: `bonusTotal`, the hover text if it states the rule), 3 readers (`defense.mjs`, `speedmods.mjs`), 6 tests. No facts, no editor line |
| `stats` `countsAs: "increase"` | always adds | part of the value itself (equipment, a category's rule): adds, outside the name limits and the 4 | the same |
| `ifAppliedAgain.stacking` absent | one Effect: the higher value and the longer time | each instance its own time, the highest applies | 2 (the label and summary), 3 (`rulesOfType`, `createEffect`), 4 (the select's first option), 6 tests |

`sameKey` is a query, not a model key. "A card can say otherwise" is `stackSeparately`, which exists (Judge).

### 2.4 What gets deleted

- The `seen` shape keys (`speedmods.mjs:24-26`, `:49-51`) and `defenseBonus`'s own name logic (`defense.mjs:44-50`).
- `vulnerableOf` and its three uses (`effects.mjs:160-164`, `:174-180`, `:268-282`), after t530 shows C2 gives the same lines.
- `stackValued`'s merge of value and rounds (`effects.mjs:37-38`) and its call's write of `d.rounds` (`:482-483`).

## 3. What could break

| Risk | Why | Guard |
|---|---|---|
| Every Defense and Speed number | the sum changes | t530 freezes today's numbers first; after C3 to C7 only the named lines differ (two unnamed bonuses now add; a Support pair gives 2, not the higher) |
| Two different cards, one name | the key is the slug: two Effects named alike count once | by the rule (one card); t531 prints every shipped slug two items share, to read before shipping |
| An Effect and a Feature of one name, rule ids alike | they would hide each other | the key holds the host (`fx:` / `it:` + type) |
| The same rule on purpose twice | two copies of a Gear, a Talent taken twice | by the book ("two of the same item count once"); the changelog says it |
| A skipped instance still shows | its status icon is on the token twice; its chip in the dock | C15; the token's second icon stays until Lucas says (Q6) |
| "The" condition found by `find` | with two instances, a reader that takes the first may take the lower | C14 reads each site; t532 holds Vulnerable 1 and 2 together and asks each reader |
| A value fact | `rulequery.mjs:381-385` already takes the highest value of a status | t532 |
| Cost | `rulesOfType` runs in data prep | the pass is one Map over the entries, only when two share a key |
| The halvings | two different cards that halve: today the shape key gives one halving; without it the code would halve twice, so C6 takes the lowest instead | Q3; t531 |
| Frozen tests | below | read each difference before `--update` |
| Old worlds | applied Effects keep working (the slug flag is from v0.0.771; older ones fall back to the name) | none needed |

**Tests that may show "changed"** (run before and after each step): t224 (`bonusTotal`'s printed cases: meant), t529 and t479 (Speed, the breakdown), t24, t41, t47, t106, t107, t113, t141, t142, t274, t353 (they call `defenseBonus`, `applySpeedMods` or `steadinessOf`).

**Must not move, or move only as named:** t351 and t355 to t359 (applied again: step 779 only), t501, t504, t528 (frozen answers: must not move; a move is a bug), t514, t524 (sentences: must not move unless C9 or C16 change a word), t493 (the editor's lines), t494 and t506 (shipped shapes: Bulky's `countsAs`), t507 (zero issues), t498 (the status reads: the Vulnerable name check leaves), t164, t264, t268, t310 (pregens: Speed and Defenses must not move).

## 4. Tests

The highest file today is t529: this takes **t530, t531, t532** (check again before creating; update CLAUDE.md's count).

| Test | Asserts |
|---|---|
| **t530** (today, written first) | Frozen before any change: each pregen's and the four NPCs' Speed, Defenses, Steadiness; a table of hand-made cases (Bulky and a −1 Effect; two unnamed +1 AD; Support 1 and Support 1; two copies of one Gear; Vulnerable 1 and 2). After 778 only the named lines differ |
| **t531** (778) | `bonusTotal`: the book's four examples (Drak −2; Jacob 2, then 3, then 3; Nick 5 gives 4; +1 AD and +1 Defense give 2), named penalties to −2, a name's Boon side and Bane side apart, ±4. `sameKey` for each host. `rulesOfType`: one entry a key and rule, the highest value, a rule that holds on one instance only is kept from it (part by part); `stackSeparately` and two aims stay two. Speed: Bulky and a spell's −1 give −2; two Hindered halve once; the lower of reduced and halved. Steadiness adds |
| **t532** (779) | `covers`. Krysta: Resistance Slash 1 for 10 rounds, then 2 for 1 round: two instances, 2 applies, after a round 1 with 9 left. Vulnerable 1 twice, same time: one instance. Equal values: lasts until the last ends. Daunted from another source replaces. A Lingering keeps the higher average. Two allies' same aura: two instances, one counts, leaving one aura keeps the other. A next-roll Boon is spent on both. Stand ends every Prone |
| Existing | the whole suite after each step, the lint, t507 at zero, `node book/ruler/spec.mjs --check`, `bash book/tools/guard.sh check` |

## 5. Steps, in order

Each step ends with `node tools/tests/run.mjs` and the lint.

1. **t530 on today's code** (no module change). If a number isn't what the audit says (the aura's flip, the shape skip), stop and re-plan.
2. **C1 + C2 + C8** (the key, the one filter, Vulnerable's name check out). t531's first half. Nothing else should move but two-copies cases.
3. **C3 + C4 + C5** (the sum; Defenses and Steadiness). t224 accepted by hand, line by line.
4. **C6 + C7** (Speed; Bulky). t529 and t479 read.
5. **C9**; version **v0.0.778**, the changelog entry, `to-test.md`, `build-checklist.mjs`; tick the Foundry line of "STACKING: SAME EFFECTS ONLY" in `book/rules-backlog.md` (first half) and "Two equal Speed rules count once" in `foundry/foundry-backlog.md:138`; `EFFECTS-PROTOCOL.md` Step 1 sections 1 and 4; `.claude/rules/effects.md` if its words change; HANDOFF.md.
6. **C10 + C11 + C12** (`createEffect`). t532's first half.
7. **C13 + C14** (the spends; every site that finds one Effect).
8. **C15 + C16** (what shows). Version **v0.0.779**, the same closing list; tick the backlog line whole.

**Ships in two versions: recommended.** 778 is pure arithmetic over what is on the creature and fixes the bug Lucas found; 779 changes what is put on a creature, which only Lucas's table can prove. If 778 goes alone, the gap until 779: the same condition applied again still merges (higher value and longer time, as today).

Checklist entries (drafts):

| Version | Do | Expect |
|---|---|---|
| 778 | Give **Durgan (level 1)** (Gothic Harness) a hand-made Effect "Speed −1, bonus" | His Speed is 2 lower than with no armor; the breakdown lists Bulky and the Effect |
| 778 | Give **Aveline (level 1)** two hand-made Effects with different names, each "Armor Defense +1, bonus"; then name both Support and add a third Support +1 | +2; still +2 with the third, and the breakdown says "limit of 2 (Support)" |
| 778 | Give **Tobin (level 1)** five different "+1 Armor Defense" Effects | Armor Defense rises by 4; the breakdown says "at most 4" |
| 778 | Put two of the same Gear with a "1 Boon on Stealth" rule in **Sylwen (level 1)**'s inventory; she rolls a Stealth Check | One Boon line; the other shows as n/a, "the same effect counts once" |
| 778 | Make the **Orc Warrior** Hindered by **Kaela (level 1)** and by **Tobin (level 1)** | Its Speed is halved once |
| 779 | **Kaela (level 1)** and **Tobin (level 1)** each make the **Goblin Sneak** Vulnerable 1 until the end of the same turn; then one makes it Vulnerable 2 for 1 round while it is Vulnerable 1 for the encounter | First: one Vulnerable 1. Then: both in the dock, Vulnerable 2 applies and Vulnerable 1 shows off; after the round Vulnerable 1 applies |
| 779 | Give **Aveline (level 1)** (Heavy armor: Resistance Slash 2) an Effect "Resistance Slash 3, 1 round"; the **Orc Warrior** hits her for Slash now and next round | 3 off now, 2 off next round |
| 779 | Give **Aveline (level 1)** and **Durgan (level 1)** the same hand-made Aura Effect ("+1 Defense to allies, Support"); **Sylwen (level 1)** stands in both, then one walks away | +1, not +2; still +1 after one leaves; no flicker in the dock |
| 779 | The **Ogre Chieftain** knocks **Durgan (level 1)** Prone twice; he Stands | One Prone; Stand ends it |
| 779 | The **Grave Wisp** and the **Ogre Chieftain** each make **Tobin (level 1)** Daunted | Daunted of the second replaces the first |

## 6. Questions for Lucas (one batch)

- **Q1. What makes two effects "the same": the card's name (its slug).** Two Effects are the same when they come from the same card, whoever gives it; a renamed copy keeps its slug. Example: Kaela's and another Sorcerer's Hex on the Orc are one; "Hex" and a homebrew "Greater Hex" are two, and add up. The other way is the source item's uuid, which breaks for a world copy of a compendium card. **Recommended: the slug.**
- **Q2. Does "No armor: Armor Defense −2" count in the 4?** Example: Kaela wears no armor (−2) and has −1 AD from each of four enemy cards: −6 if the −2 is her armor's value, −4 if it is a penalty. **Recommended: it doesn't count** (the book: "equipment is not a bonus"), kept as `increase`; Bulky's −1 Speed does count (the book's Drak example calls it a penalty). So `increase` means "part of the value" and `bonus` "a bonus or a penalty".
- **Q3. Two different effects that each halve Speed.** Hindered twice is one halving (the book). Hindered and another card's "Speed halved": Speed 6 becomes 3, or 1? **Recommended: 3** (every halving is worked out from your Speed after increases, the lowest counts; "use whichever is lower"). It needs one book line.
- **Q4. The 4 and a condition's penalty.** Riled 5 lowers an Attribute by 5; with another card's −1: −6, or −4? The book says a condition's own value isn't a bonus, and an Attribute is "one value". **Recommended: no cap on Attributes for now** (only Defenses, Speed and Steadiness are capped), and one book line saying which values the 4 covers.
- **Q5. The same condition, the same value, the same time.** Two Actions make the Orc Vulnerable 1 until the end of the same turn. **Recommended: the creature shows one Vulnerable 1**, not two; a second instance stays only when it could matter later (a lower value that lasts longer, or the reverse). The result is the book's; the dock stays clean.
- **Q6. The instance that doesn't apply: how it shows.** Vulnerable 2 (1 round) over Vulnerable 1 (the encounter). **Recommended: both chips in the dock, the lower one drawn as off with "Vulnerable 2 applies"; one icon on the token.** If you want a new look for it, Fable mocks it first.
- **Q7. Ending one of two.** The Orc has Burning from Kaela's Fire Bolt twice (different times), and Shakes Off. **Recommended: a Shake Off ends the instance that applies** (the other then applies, with its own Save); an Action that ends a condition by name (Stand) ends every instance.
- **Q8. A next-roll Boon from the same card used twice.** Tobin Feints the Orc twice before he Strikes. **Recommended: one Boon in all** (the Strike spends both), as the book says "the same card used twice gives its unnamed Boon once".
- **Q9. Two versions** (v0.0.778 the sums and the cap; v0.0.779 own durations), or one? **Recommended: two.**

## Assumptions I made

- A name's limit is counted a side: +2 from Support bonuses and −2 from Support penalties, then added (as Boons and Banes do).
- The cap is applied to the net of bonuses and penalties (5 bonuses and 2 penalties give +3, not +2).
- For Speed, the halving sees the Speed after its bonuses (at most +4), and the reduced Speed takes the capped net; Strained's and Exhausted's reduction (`opts.minus`) stays outside the 4, with its floor of 1, as today.
- Steadiness is "one value" and gets the 4; the two shipped armor rules are `increase` (equipment) and stay outside it.
- A tie between two instances of one value: the one that ends last applies; the breakdown names that one.
- A built-in source (Bulky, Heavy armor) is its own effect: its key is its id.
- Quickened, Slowed, Rally, Evade squares, the Surge rules and Guard keep today's arithmetic; only "the same effect once" (C2) reaches them.
- Damage reductions that add up (`reduceNext` is one number) are not in this plan: a line goes to `foundry/foundry-backlog.md` when this is built.
- An Aura's or a Zone's Effect is one instance a source and ends when its bearer leaves that source, whatever other instance it has.
- `raiseBy` ("increase your Slowed value by 1") raises the instance that applies.
- The test count in CLAUDE.md (509) is checked against the folder (518 `t*.mjs` files today) when the tests are added.
