**BUILT in v0.0.771. The text below is the plan as it stood before it was built, so its "nothing built" is out of date.**

# P1: every roll knows its Action (plan only, nothing built)

> Renumbered at v0.0.777 (the merge of pack-loh-distance): t523 here is now t527, t524 is t528, t525 is t529; t526 kept.

Written 2026-12-14 on `pack-armor-passives`, at v0.0.770. Lucas approved P1 ("Any rule on an Action should be configured, like Pf2e does 'action:shove'"; "a simple filter, or like in 2e called predicate, solves most of these without creating new properties"). This file plans P1 alone; P2 to P5 are out of scope. Paths are under `foundry/twod12/`. Everything here was read in the code, nothing was run: the first step of the build is the "no change" test that proves the audit.

## 0. The short answer

- **No new subject and no new rule key are needed.** `action:name` and `action:trait` exist (`module/facts.mjs:119-120`, tested at `facts.mjs:393-394`), and a rule on the target already reads the incoming roll's Action: `rolls` with `whoseRolls: "againstThem"` is tested over `againstFacts` (`module/rulequery.mjs:439-442`), which builds the same `action` thing from the roller's traits. Lucas's "origin:action:feint" is `whoseRolls: againstThem` + `when: ["action:name:feint"]`.
- **Grab, Feint and Break Free already work** (their roll is the card's own roll, which carries `__name:`). The gaps are the **chips**: a `@Check`, `@Save` or `@ShakeOff` roll carries no name, a Check or a Save can never have an `action` at all, and a chip's Check never reads the target's rules.
- The change is: the chip carries its card's name (stamped by the enricher, or written `action:x`), `eventOf` gives a named Check or Save its `action`, and `doCheck` passes its creatures as targets.

## 1. Audit

### 1.1 Where the Action's facts are evaluated today

| What | Where | Note |
|---|---|---|
| Families `action:trait`, `action:name` (points R1, R2, U1, U2) | `module/facts.mjs:119-120` | `action:name` is open-valued, searched as an Action (`facts.mjs:169`) |
| The test | `module/facts.mjs:393-394` | `v.name === val`: the value is a **slug** (`shove`, `shake-off`, `basic-attack`) |
| No `action` in the event: the term fails, never unknown | `module/facts.mjs:335`, `:380` | so `{ not: "action:name:x" }` holds on a roll with no Action |
| The event's things from a trait set | `module/rulequery.mjs:399-420` (`eventOf`) | name: `basicKey` first (`toSlug("name", key)`: `safeMovement` to `evade`, `facts.mjs:46-47`), else `opts.name`, else the trait `__name:<slug>` (`:405-407`) |
| **A Save or a Check has no `action`** | `module/rulequery.mjs:401`, `:417` | `isAction = __action or (not __save and not __check)`; the header comment says so (`:396`) |
| Roller's side, target's side, a use | `rulequery.mjs:426-429` (`rollFacts`), `:439-442` (`againstFacts`), `:444-448` (`useFacts`) | all three call `eventOf` |
| The `__name:` trait | `module/rollsource.mjs:41-48` (`nameKey`, `rollTraits`) | from `item.name` only, never the Basic Action's key |
| Grouping a `when` for the sentence and the editor | `module/fxrules.mjs:156` (`ACTION_FAMS`), `:542-555`, `:623`, `:654-657` | words only; nothing to change |
| The check "a Save has no Action" | `module/fxrules.mjs:1360` | an issue on `roll:save` beside any `action:` term |
| The roll's modifiers, both sides | `module/effects.mjs:214-300` (`modifierList`) | the roller's rules over `rollFacts` (`:221`), each target's `againstThem` rules over `againstFacts(t, actor, traits)` (`:267`) |
| A Save Action's Save, the saver's `againstThem` rules turned around | `module/effects.mjs:170-190` (`saveTurnAround`) | **strips every `__` trait** (`:172`), so the Action's name is lost |

### 1.2 Every roll path

| Roll path | Where | Carries the Action? | Reads the roller's rules? | Reads the target's rules? | Gap |
|---|---|---|---|---|---|
| Action card roll (PC, NPC, a Reaction, a granted use: all `useAction`) | `module/actions.mjs:1041`, `:1170`, `:1268`, `:1382` (`rollTraits(rollUse, src, item.name)`) | Yes: traits + `__name:` of the **item's name** | Yes | Yes (`effects.mjs:266-298`) | G6: a renamed Basic Action (an NPC's Grab called "Tentacle") isn't `action:name:grab` on its roll, though a use reads the key (`actions.mjs:157`, `hooks.mjs:16`, `condrules.mjs:30`) |
| The roll dialog and the Check window | `module/actions.mjs:299-310` (`askRoll`), `module/rollinput.mjs:83` | whatever its caller's traits hold | Yes | only the `targetActors` its caller passes | none of its own |
| Sheet card preview, Action rows | `module/actioncard.mjs:61`, `module/actionrows.mjs:15`, `:37` | Yes | Yes | No (no target yet) | none |
| `@Check[...]` chip (Check or `roll:action`) | `module/inline.mjs:595-694` (`doCheck`); traits at `:631` | **No name.** `roll:action` gives an `action` with the Attribute only; a Check gives none | Yes, but no rule can name the Action | **No**: `askRoll` gets no `targetActors` (`:626-643`), though the creatures are known (`:611-616`) | **G1, G2, G3** |
| `@Save[...]` chip in a card's text | `module/inline.mjs:597` (`from` = the card's traits), `:631` | No name; the card's traits as `source:trait` | Yes (`source:trait` works) | n/a (the saver is the target) | G5 (no `source:name`; see Q1) |
| `@ShakeOff[save]` chip | `module/inline.mjs:968-1011`; traits at `:999` | **No**: `[attribute, "__save"]` | Yes, but nothing can name Shake Off | n/a | **G1, G2** |
| A Save Action's Save card | `module/inline.mjs:1393-1410` (`saveActionCfg`: `source: item.name`, `actionTraits`), `:1668-1671`, `:1753` | traits as `source:trait`; the name is in `cfg.source`, unread | Yes | The saver's `againstThem` rules, turned around (`:1430`), **without the name** (`effects.mjs:172`) | **G4** |
| Sheet Attribute Check, Save, skill Check | `module/actor-sheets.mjs:1200`, `:1222` | No, and rightly: no Action | Yes | No | none |
| Initiative | `module/initwindow.mjs:56` | No, rightly | Yes | No | none |
| A Version's sub chips (`chipRoll`, a Tier's line) | enriched like any card text: `module/actions.mjs:95`, `module/actioncard.mjs:26`, `module/cardlines.mjs:9`, `module/preview.mjs:10` (all `relativeTo: item`) | as the chip kind above | | | closed by the same stamp |
| A use with no roll (blocks, AP cost, card lines) | `module/actions.mjs:157`, `module/hooks.mjs:16`, `:24`, `module/condrules.mjs:30`, `:56`, `module/move.mjs:1671` | Yes (`basicKey` and name) | Yes | n/a | none; this is what P2 reuses |

The click handler gives a chip only its chat message (`module/twod12.mjs:465`, `:479`, `:481`); the message's `action` flag has `itemId` and `traits` but no name (`module/actions.mjs:1620-1660`). So the name must travel in the chip itself.

### 1.3 The armor cases against the audit

| Armor line | Roll | Today | After P1 |
|---|---|---|---|
| Hauberk: your Break Free gains 1 Boon | card roll (`vs: action`) | works (as the old Buff Coat, `tools/content.mjs:382`) | same |
| Hauberk: a Grab against you takes 1 Bane | card roll (`vs: roll`) | `againstThem` + `action:name:grab` should hold (step 1 proves it); fails for a renamed Grab (G6) | holds for any item whose Basic key is `grab` |
| Coat of Plates: a Feint against you takes 1 Bane | card roll (`vs: mind`) | as Grab | same |
| Coat of Plates: a Tumble against you takes 1 Bane | `@Check[appeal\|roll:action\|dc:targets]` | no name, no target rules | G1 + G3 |
| Milanese: a Tumble roll (crossing you) is Doomed | same chip | same | `againstThem`, `doomed`, `action:name:tumble`; "crosses your space" is the chip's creatures until P4 |
| Gambeson: your Shake Off gains 2 Boons | `@ShakeOff` Save | nothing can name it | G1 + G2; the wearer rolls it, whoever spent the AP (Lucas: "Yes") |
| Lancer's: Bulky doesn't apply to your Charge | no roll | P2 | P2 reads `action:name:charge` at the use (`move.mjs:1671` already builds `useFacts` with the name); P1 stamps the name on `@Move` chips too, so P2 has it |

## 2. The smallest change

The value everywhere is the **slug `action:name` already compares**: `toSlug("name", basicKey)` for a Basic Action, `slugOf(name)` otherwise (`shove`, `shake-off`, `evade`). Written by hand: `@Check[reflex|dc:10|action:shove]`; `action:Shake Off` is slugged the same way.

| # | Gap | Change | File, function |
|---|---|---|---|
| C1 | G1 | Parse `action:<name>` on any chip into `cfg.action` (slug). Pure; a text without it parses as today | `module/inline.mjs` `parseInline` (the key loop, `:149-229`) |
| C2 | G1 | The enricher stamps the card's Action when the text belongs to an Action item and the chip wrote none: `cfg.action` (Basic key's slug, else the name's) and `cfg.actionOf = [its traits, without the four Attributes]`. `@ShakeOff` with no card defaults to `shake-off` (the chip is that Action's Save) | `module/inline.mjs` `registerInline` enricher (`:350-384`), beside `saveDcFor` / `actorOfDoc` (`:253-275`) |
| C3 | G1 | The roll's traits get `__name:<cfg.action>` and `cfg.actionOf`; `expireOnUse` keeps its bare `__check` / `__save` set (a chip's roll is not a second use) | `module/inline.mjs` `doCheck` (`:631`, `:653`), `handleShakeOff` (`:999`, `:1011`) |
| C4 | G2 | A Check or a Save whose traits name an Action has an `action` (name + traits; no `weapon`, no AP). A Check or Save with no `__name:` is untouched. Rewrite the header comment (`:396`) | `module/rulequery.mjs` `eventOf` (`:401`, `:417`) |
| C5 | G2 | Drop the issue "a Save has no Action": Gambeson's rule (`roll:save` is not even needed beside `action:name:shake-off`) must pass t507 | `module/fxrules.mjs:1360` |
| C6 | G3 | `doCheck` passes the creatures it rolls against as `targetActors`; the Check window's Target button rebuilds the target lines (today it only swaps the "second creature" Bane) | `module/inline.mjs` `doCheck` (`:611-643`), `module/checkwindow.mjs` `_retarget` (`:186-192`) |
| C7 | G4 | The Save Action's name reaches the saver's `againstThem` rules: `saveUse` adds `name: cfg.source`, `saveTurnAround` passes it as `againstFacts(..., { name })` | `module/inline.mjs:1412`, `:1430`; `module/effects.mjs:170-173` |
| C8 | G6 | A Basic Action's roll is named by its key: `rollTraits` takes the Basic key and writes `__name:` from it (as a use does, `rulequery.mjs:405`) | `module/rollsource.mjs:42-48`; callers `module/actions.mjs:1029`, `:1041`, `:1170`, `:1268`, `:1382`, `:1406`, `module/actionrows.mjs:15` |

Not touched: `facts.mjs` (no family, no subject), the ten rule types, `fxsheet.mjs` (the editor already offers "is a named Action…" on a `rolls` rule, both sides), no schema field, no flag on an item, no card-name check in `module/`. By the protocol this is a reader change (Step 3, part 3), not an extension of the model.

`cfg.action` and `cfg.actionOf` live in the chip's `data-cfg` only (`inline.mjs:276-281`); `cfg.actionTraits` is left alone (a Save Action's, read at `inline.mjs:482`).

## 3. What could break

### 3.1 Shipped rules that name an Action

| Rule | Where | Its roll | Changes? | Right by the book? |
|---|---|---|---|---|
| Immobilized, Grabbed: blocks Move and Evade but Break Free (Crawl, Stand) | `tools/content.mjs:54`, `:64` | a use (`limits`) | No | |
| An Effect's Ends "they use a [Move] Action" | `tools/content.mjs:73` | a use | No (C3 keeps `expireOnUse` bare) | |
| Hide (Tier 3): Seek and Point Out against the hider, 1 Bane | `tools/content.mjs:81` | card rolls | No | |
| The light Effect: 1 Bane on Hide | `tools/content.mjs:192` | card roll | No | |
| **Buff Coat: +1 Boon on Break Free and Tumble** | `tools/content.mjs:382` | Break Free: card; **Tumble: chip** | **Yes: the Tumble half starts to count** | Yes (it is what the card says); the armor pass removes this card anyway |
| Cornered: their Shove while Bloodied | `book/cards/stage0/bestiary.json` | card roll | No | |
| Take the Opening | `book/cards/stage0/scoundrel.json` | card roll | No | |
| Sworn Blade, Low Blow, Steady Draw (`action:name:basic-attack`), Lean and Loose, Roving Judgment | `stage0/paladin.json`, `scoundrel.json`, `archer.json` | card lines and AP cost at a use | No (C8 touches rolls only; a use already reads the key) | |

`action:trait` in shipped data: 41 terms in `tools/content.mjs` plus the cards, all `strike`, `weapon`, `ranged`, `projectile`, `melee`, `spell`, `signature`, `power`, `fire`, and `move` (only in the three use-time rules above). The four Actions that roll by chip are Tumble [Appeal, Instinct, Move], Aid [Appeal, Focus, Instinct], Assess [Instinct, Mind, Subtle] and Shake Off [Handle] (`module/basic-data.mjs`); no class card has a `@Check` or `@Save` chip. **So no shipped trait rule changes its answer.**

A rule made in a world ("1 Bane on [Move] Action rolls") would start to count on Tumble's roll, which is what it says.

### 3.2 Risks

| Risk | Why | Guard |
|---|---|---|
| The card's other Attribute leaks into the roll | Tumble is [Appeal, Instinct]; carrying both would make an Appeal roll answer `roll:attribute:instinct` (`rulequery.mjs:413`) | C2 drops the four Attributes from `actionOf`; the chip's own Attribute stays the only one (t523) |
| A saver gets "their" Action's Boons | With C4, a Save that carried a name would read the saver's own `action:name:shove` rules: a creature with "your Shove gains a Boon" would get it on a Save against someone else's Shove | P1 stamps `__name:` on `@Check` and `@ShakeOff` only; a `@Save` chip and a Save card keep the Action as `source` (see Q1) |
| Two Banes on one Tumble | Two crossed creatures in a Coat of Plates give one line each on the single roll (`effects.mjs:266-298`) | Q2; the code follows the answer |
| A `vs:` Check against several creatures | `doCheck` adds every chosen line to the one roll (`inline.mjs:649`), so one target's Bane would count for all | P1 passes targets for `dc:targets` and for one creature; several with `vs:` stay as today, logged in `foundry-backlog.md` (Q3) |
| Double counting | Tumble, Aid, Shake Off have no card roll (`noTiers`), Assess's chips are separate rolls: one roll, one list. Once-a-round and `nextRollOnly` keys are per rule (`effects.mjs:240`, `:246`) | t523 counts each rule once |
| C8: a rule that names a renamed Basic Action by its new name stops matching its roll | the key wins, as at a use | t489 already wants a Basic Action's own rule to name its slug; t524 checks the shipped ones |
| Chat cards made before the version | their chips have no `cfg.action`: they roll as today | none needed (old worlds don't matter); the changelog says it |
| Performance | one slug at enrich time; the roll builds the same single `rollFacts`; C6 adds one `againstFacts` a target, as a card roll does | none |

### 3.3 Tests that may show "changed"

The suite freezes each test's output (`tools/tests/run.mjs:28`, `expected/`). Candidates, to run before and after each step: t503, t504, t491 (facts and `eventOf`); t185, t89 (the enricher with `relativeTo`); t13, t26, t43, t44, t45, t272, t394, t483 (chips' `data-cfg`); t224, t318, t328, t357, t50 (`rollFacts`); t489, t507, t509 (shipped rules); t518 (the Reactions freeze, `t518-frozen.json`: must not move, P1 touches no trigger). Expected: 0 changed, except a test that prints a chip's `data-cfg` for an Action's text (accept with `--update tNN` after reading the difference).

## 4. Tests

t520 to t522 are the armor plan's; the highest today is t519. P1 takes **t523 and t524**.

| Test | Asserts |
|---|---|
| **t523a** (the chip's parse and the event) | `parseInline("Check", "reflex\|dc:10\|action:shove")` gives `action: "shove"`; a text without it gives no `action` key. `eventOf` with `__check` + `__name:tumble` has `action.name === "tumble"`; with `__save` + `__name:shake-off` too; a bare `__check` or `__save` still has `action: null`. `ruleIssues` has nothing for `["action:name:shake-off"]` on an armor |
| **t523b** (the rules, same file) | A roller's `rolls` rule `action:name:tumble` holds on Tumble's chip traits and fails on Aid's; `action:name:shake-off` holds on Shake Off's Save and fails on a plain Body Save. A target's `againstThem` rule `action:name:tumble` gives one line on that target, once. Tumble's Appeal roll doesn't answer `roll:attribute:instinct` |
| **t524** (no change) | Frozen in the test: for every shipped `rolls` rule (compendium + `book/cards/stage0`), its answer over a fixed corpus (each Basic Action's card roll, the four chip rolls, a Body Save, a Mind Check, with and without a target). The list is written **before** C1 and must be equal after, except the one named line (Buff Coat on Tumble). Also: `againstThem` + `action:name:grab` and `action:name:feint` hold on their card rolls today (the audit's claim), and a renamed Grab holds after C8 |
| Existing | the whole suite after each step (`node tools/tests/run.mjs`), the lint, t507 at zero, t518 unchanged, t268 after `build-checklist.mjs` |

## 5. Steps, in order

1. **t524 first, on today's code** (no module change): the frozen answers and the two "works today" claims. If Grab or Feint fails here, stop and re-plan.
2. **C1 + C2** (parse and stamp). Suite: only `data-cfg` outputs may move.
3. **C4 + C5** (`eventOf`, the dropped issue), then **C3** (`doCheck`, `handleShakeOff`). t523's roller half. Suite.
4. **C6** (targets for a chip's Check, the window's Target button). t523's target half.
5. **C8** (a Basic Action's roll named by its key). t524's renamed Grab.
6. **C7** (the Save Action's name on the saver's side) only if Lucas says yes to Q1's first half; no armor needs it.
7. Version, changelog, `to-test.md`, `build-checklist.mjs`; tick the P1 line in `foundry/armor-pass-plan.md` and `foundry/foundry-backlog.md` in the same commit; `book/rules-backlog.md` gets no entry (no rule changed).

**Ships alone: yes, recommended, as v0.0.771** (the armor steps move up one). It is an engine change with one visible effect (Buff Coat on Tumble), so a problem is found before sixteen armors sit on it. Until the armors exist it is tested with a rule added by hand:

| Do | Expect |
|---|---|
| Sylwen (Buff Coat): use Tumble past the Orc Warrior, click the Appeal roll | the Check window lists Buff Coat, 1 Boon |
| Sylwen: roll an Appeal Check from the sheet | no Buff Coat line |
| Orc Warrior: give it an Effect "rolls against them, 1 Bane, only Tumble"; Sylwen Tumbles past it, then past Durgan | the Bane is listed against the Orc Warrior only; the Target button moves it |
| Kaela: an Effect "their Shake Off, 2 Boons"; give her a Lingering, Aveline uses Shake Off on her | Kaela's Save lists 2 Boons; her own Lingering Save at turn end does not |
| Orc Warrior: rename its Grab "Iron Grip"; Durgan has "rolls against them, 1 Bane, only Grab" | the Bane is listed on the Orc Warrior's Iron Grip |
| Aveline: Basic Attack, Break Free, Smite | the same modifiers as before the version |

## 6. Questions for Lucas (one batch)

- **Q1. A Save an Action forces (your "Shove with a save").** The one who rolls is the target, so I read the Action there as "the Action against them", not "their Action": otherwise a creature's own "your Shove gains 1 Boon" would count on its Save against someone else's Shove. Right?
- **Q1b. If so, two halves.** (a) A rule on the saver "Shoves against you" (`againstThem` + `action:name:shove`) reading a Save Action: C7, no new fact. (b) A rule "your Saves against Shove": needs `source:name` beside the existing `source:trait` (`facts.mjs:127`), one new fact family. Build (a) now and (b) when a card needs it?
- **Q2. Tumble through two creatures that both wear a Coat of Plates:** 1 Bane each (2 on the one roll, beside the "second creature" Bane), or 1 at most? Proposed: each counts, as any two Banes from two sources.
- **Q3. A Check against several creatures with `vs:`** (one roll, each creature's own DC): a rule on one of them should change that creature's Tier only. That needs the roll split by target as an Action's is (`actions.mjs:1328`). Leave it out of P1 (no shipped chip does it) and log it?
- **Q4. Traits too?** P1 as planned carries the card's traits on a chip (a "[Move] Action rolls" rule counts on Tumble's roll), as the Decided line says ("chips carry their card's name and traits"). Confirm, or name only.
- **Q5. Its own version** (v0.0.771, the armors after), or inside the armor version?

## Assumptions I made

- `@ShakeOff` typed outside a card still names `shake-off`: the chip is that Action's Save (not a card-name check: nothing in `module/` reads an item's name).
- `expireOnUse` is not given the name on a chip's roll: an Ends "they use Tumble" ends at the use, not again at its roll.
- A `@Move` chip is stamped too (C2) but nothing reads it in P1; it is there for P2's "when `action:name:charge`".
- The Doomed half of the Milanese Harness is data only after P1; "whose path crosses your space" is the creatures the chip rolls against, until P4.
