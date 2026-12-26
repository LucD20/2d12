**BUILT in v0.0.794. The text below is the plan as it stood before it was built, so its "nothing built" is out of date.**

# P1b: a chip's Check against several creatures, split by target (plan only, nothing built)

Written 2026-12-15 on `pack-armor-passives`, at v0.0.781. The open line: `foundry/foundry-backlog.md`, THE ARMOR PASS, "P1b" (Lucas, 2026-12-14, Q3 of `foundry/p1-plan.md`: "after P1"). This file plans P1b alone. Paths are under `foundry/twod12/`. Everything here was read in the code and the book, nothing was run: step 1 of the build is the test that freezes today's answers.

## 0. The short answer

- **Tumble's chip is not a `vs:` Check.** It is `@Check[appeal|roll:action|dc:targets]` (`module/basic-data.mjs:27`): one DC (the highest), 1 Bane for each creature beyond the first, **one Tier** (you pass or you stop). Since P1 it already gets every crossed creature as a target (`inline.mjs:607`, `:664`), so each one's "rolls against them" rules count on the one roll.
- **So P1b doesn't change Tumble.** All their rules on the one roll is what the card says ("every creature you pass applies its own effects on rolls against it") as long as Tumble has one result. P1b as the backlog words it (`vs:`, each creature its own Tier) **does not change Tumble** unless Lucas reshapes Tumble (Q1).
- **No armor passive is blocked on P1b today.** Feint, Seek, Point Out, Grab, Trip, Shove, Haul and Relocate roll from their card (`vs` on the item, `basic-data.mjs`), and a card's roll against several creatures is already split (`actions.mjs:1335-1358`). Coat of Plates, Reiver's Jack, Corslet, Hauberk and Foot Combat Harness compose in data after P1.
- **What P1b fixes is the general case:** a `@Check[attr|vs:attr]` chip (the builder writes it, `builder.mjs:48`; any future card or homebrew) against 2 or more creatures. Today it gets no targets at all, so a Bane, a Boon, Vulnerable or Prone on one of them is never read, though the card already shows a row and a Tier a creature (`inline.mjs:684-703`).
- **The change is a reuse, no new model:** the Check window already draws from the roll dialog's model (`checkwindow.mjs:70-87`), which has a several-targets mode (`rolldlg.mjs` `multi`, scopes, "Each target"); the roll is `roll.mjs performMultiCheck`; the modifiers split by `actions.mjs modifiersForTarget`. No rule type, no fact, no schema field: by the protocol a reader change (Step 3 part 3), as P1 was.

## 1. Audit

### 1.1 How an Action's roll splits by target (the pattern to follow)

| What | Where | Note |
|---|---|---|
| One line a target for a target's rule | `module/effects.mjs:266-287` (`modifierList`) | id `<target uuid>\|<effect>:<index>`; `againstFacts(t, actor, traits)` per target, so `action:name:tumble` is read per creature |
| A roller's rule that tests its target, once a target | `effects.mjs:255-257` | same id shape |
| The ids of one target | `module/actions.mjs:289-293` (`modifiersForTarget`) | everything with no owner (yours), plus that target's own |
| The dialog's scopes | `module/rollinput.mjs:72-77` (`scopeOf`), chips at `:83-93` | a chip is `shared` or a creature's uuid |
| What the dialog answers | `module/rolldlg.mjs:291-327` (`result`): `fx` (every chip that is on), `perTarget[uuid] = { favored, doomed, boons, banes, flat }` | `perTarget` holds what was added by hand and each creature's Favored / Doomed |
| The specs, one a target | `actions.mjs:1335-1353` | `resolveModifiers(actor, modifiersForTarget(data.fx, uuid), extraMods)`; own DC; `favored: global \|\| own \|\| fxm.favored`; sources by name |
| The shared dice | `module/roll.mjs:131-135` (`rollSharedDice`), `:142-154` (`resolveShared`), `:157-160` (`performMultiCheck`) | a third d12 when any spec is Favored or Doomed; `bbRoll` per spec: the named limits, the cancelling and the 4 are each creature's own |
| The card | `actions.mjs:1512` (`ccRowOf` a target), `:1522` (`shared: { d, mod }`), `:1615-1616` (`buildSharedRollAnim`) | `chatcards.mjs checkCardContent`, the "many" layout with the shared bar (`chatcards.mjs:389-391`, `:429`) |
| Once a round, "next roll only" | `actions.mjs:1409` (`useOnceModifiers`, `effects.mjs:291-304`) | marks the rule's owner, the target too |

### 1.2 A chip's Check today (`module/inline.mjs doCheck`, `:621-720`)

| Chip | Creatures | DC | Targets passed (`chipRollTargets`, `:607`) | Result |
|---|---|---|---|---|
| `dc:N` or none | none | written | none | one Tier |
| `dc:targets` (Tumble) | the user's targets, else the card's (`listNow`, `:641-645`) | the highest, 1 Bane a creature past the first (`targetsCheckDc`; `vsMod`, `:651`) | **all** | one Tier |
| `vs:attr`, one creature | the same, else picked on the bottom bar (`pickVsCreature`, `:612-619`, `:648`) | its DC; the window's field can change it | it | one Tier |
| **`vs:attr`, several** | the same | each one's own (`targetsEachDc`, `:596-601`) | **none** | one `performCheck` (`:676`), then each DC against the same total (`tierVs`, `:685`): a row a creature, but no creature's rules, and one Favored / Doomed for all |

Also found: a chip's Check never calls `useOnceModifiers` (only `actions.mjs:1409` does), so since P1 a target's once-a-round rule or "next roll only" rule that counted on a chip's Check is not used up. One target or several: fixed here (C7).

### 1.3 The armor lines against the audit (`book/rules-src/15-gear.md:269-321`)

| Armor line | The roll | Needs P1b? |
|---|---|---|
| Coat of Plates: a Feint against you, 2 Banes | Feint's card roll (`vs: mind`, one creature) | No |
| Coat of Plates: a Tumble against you, 2 Banes | the `dc:targets` chip: on the one roll | No as Tumble is written; Q1 |
| Reiver's Jack: a Seek or a Point Out against you, 1 Bane | card rolls (`vs: instinct`); Seek against several is the Action's own split | No |
| Corslet: a Shove or a Trip against you, 1 Bane | card rolls | No |
| Foot Combat Harness: Grab, Trip, Shove, Haul, Relocate against you, 1 Bane | card rolls | No (the Size Rank half is not a roll) |
| Hauberk: a Grab against you, 1 Bane | card roll | No |
| Milanese Harness: no enemy moves through your space | no roll (book line changed since P1's plan) | No |

So P1b can ship before or after the armors; it does not hold them (Q5).

## 2. The change

The split is asked by one pure test: `chipSplit(cfg, list)` = the chip is `vs:` (`cfg.vsAttr`) and 2 or more creatures. Everything else is today's path, untouched.

| # | Change | File, function |
|---|---|---|
| C1 | `chipRollTargets` returns the creatures for every `dc:targets` / `vs:` chip (the "several with `vs:`: none" clause goes); new pure `chipSplit`. Rewrite the header comment (`:603-606`) | `module/inline.mjs:607` |
| C2 | The Check window goes several-targets when `st.vs.each` has 2 or more: `checkInput` gives `multi: true`, `creatures` = each creature (`uuid`, `name`, `img`, `def: "<Attribute> DC"`, `dc`), and each source its scope (yours `shared`, a creature's its uuid). The scope rule is `rollinput.mjs:72-77`: move it to an exported pure `scopeOfId(id, creatures)` in `rolldlg.mjs` and call it from both | `module/checkwindow.mjs:70-87`; `module/rollinput.mjs:72-77`; `module/rolldlg.mjs` |
| C3 | The window draws it with the roll dialog's own parts: "The roll" (yours, "on every target"), then "Each target" (a block a creature: its DC, its lines, its add row), then the result box (a sum row and a Tier bar a creature). `RD.ledger` / `ledgerHtml` and `RD.resultHtml` already do this for `multi`; the one-creature window keeps its own lines (`:112-124`) | `module/checkwindow.mjs:101-131` (`checkRollHtml`); reuse `rolldlg.mjs:628-660`, `:700`, `:411-417` |
| C4 | The window answers `perTarget` and every scope's `fx` (as `RD.result`, `rolldlg.mjs:297-306`), and `removed` (a creature taken out with its ×). The bar reads "One roll for N creatures"; no DC field (each creature's DC is its own, as v0.0.283); the Routine button is not offered on a split Check | `module/checkwindow.mjs:133-148` (`checkResult`), `:126-129` |
| C5 | `_retarget` already rebuilds `st.vs` and `st.mods`; it now also clears the removed creatures and the per-creature state of creatures that left, so the window can go from one creature to several and back | `module/checkwindow.mjs:186-192` |
| C6 | `doCheck`, when split: a spec a creature (the pattern of `actions.mjs:1335-1353`: `resolveModifiers(actor, modifiersForTarget(data.fx, uuid), extra)`, its DC, its own Favored / Doomed from its rules and `perTarget`, the window's shared ones for all, the manual Boons / Banes shared + own), then `performMultiCheck`. `tierVs` (`:685`) goes for the split case: each row is its own `chk`. The Encounter Log line a creature (`:686`) takes that `chk`'s total and Tier | `module/inline.mjs:673-686` |
| C7 | The rules used on the roll are used up: `useOnceModifiers(actor, rollTr, targets, fromSet, data.fx)` after any chip Check that had targets (one or several) | `module/inline.mjs`, after `:676` |
| C8 | The chat card: `checkCardContent` with a row a creature (`ccRowOf` of its own `chk`, its named sources), `shared: { d: dice.d.map(x => x.faces), mod }`, and the shared roll animation (`buildSharedRollAnim`); the message's `rolls` are `multiRoll.rolls` | `module/inline.mjs:697-711`; `module/rollanim.mjs:93` |

Not touched: `facts.mjs`, `rulequery.mjs`, `fxrules.mjs`, `effects.mjs modifierList` (it already writes one line a target), the ten rule types, the editor, any schema, `actions.mjs` (but the export of nothing new: `modifiersForTarget` and `ccRowOf` are exported already). No card-name check: the split is asked by the chip's `vs:` and the number of creatures.

### 2.1 How it is shown

- **The window:** the Check window (`checkwindow.mjs`, Lucas's mockup of 2026-12-04), never a default dialog. With several creatures it shows the roll dialog's "Each target" blocks and one result line a creature; these are the roll dialog's existing markup and classes (`rd-grp`, `rd-who`, `rd-rline`), so no new look is designed. Because the Check window has never shown them, **Fable makes one mockup of this state first** (CLAUDE.md: mockups first) and Lucas approves it before C3 is built (Q4).
- **The chat card:** the Action card's several-targets layout (`cc-attack many`): the shared dice bar once, then a row a creature with its total, its DC ("Mind DC 14"), its Tier stamp and its named Boons and Banes. It is the card a `vs:` Check against several already posts; the rows now differ. No narration line, no new message.

### 2.2 The dice and the modifiers (Chapter 1, Several Targets, `book/rules-src/01-roll.md:204-217`)

| Part | Shared or per creature | Where it comes from |
|---|---|---|
| The d12s | shared: 2d12, 3d12 when any creature's result is Favored or Doomed (the others use the first two) | `rollSharedDice`, `resolveShared` |
| The Attribute Modifier, the card's Modifier, yours by hand | shared | `mod`, `data.mod` |
| Your own rules (Exhausted, a Boon on your Checks) | shared, counted in each creature's sum | ids with no owner |
| A creature's "rolls against them" rule, your rule that tests its target | that creature's result only | ids `<uuid>\|…` |
| Boons and Banes added by hand in a creature's block | that creature's | `perTarget[uuid]` |
| Favored / Doomed | yours (Unconscious) for all; a creature's rule or its block: that creature's | as `actions.mjs:1348-1349` |
| The named limits (2 a name), the cancelling, **at most 4** | per creature, after its own list is summed | `bbRoll` per spec |
| The Tier, Doubles, Critical | per creature | `resolveShared` |

### 2.3 Who the creatures are

Unchanged: the user's targets now; with none, the creatures the card was used against; with none and `vs:`, one picked on the bottom bar (`inline.mjs:641-648`). The window's Target button reads the targets again.

**For Tumble: the player's targets, as today.** The path isn't known when the roll is made (the card says "before you move"; the Move button is the next click), so reading "the creatures whose spaces your path crosses" needs the path drawn first, then the roll, then the movement. That is its own piece (the movement preview feeding a roll), out of scope here (Q3).

## 3. Out of scope

- **Tumble's shape** (one Tier or a Tier a creature): a book decision (Q1). If Lucas says "split", the code is P1b's (C1-C8 already carry it) plus the chip written `vs:` and the stop square read from the first Tier 1; the card and Chapter 3 change first.
- Reading the crossed creatures from the path (Q3).
- A `@Save` chip or a Save Action against several savers: each saver rolls its own Save already.
- A split Check's consequences by Tier (a chip Check has no Tier texts; a card that needs them is an Action with `vs`).
- A `dc:targets` Check (highest DC, one Tier): stays one roll; all its creatures' rules count on it, the sum capped at 4 as any roll.
- C7 of P1 (a Save Action's name) and `source:name`: their own backlog lines.

## 4. What could break

| Risk | Why | Guard |
|---|---|---|
| A one-creature or no-creature Check changes | C2-C4 branch on `st.vs.each.length > 1` only | t535 freezes `checkInput`, `checkResult` and the window's HTML for no creature, `dc:targets` with two, `vs:` with one, **before** C1; equal after |
| t527 turns red | it asserts `chipRollTargets` gives none for `vs:` with two (`tools/tests/t527.mjs:60`) | a meant change: rewrite that line with the build, `--update t527` after reading the difference |
| t305, t427 (the Check window's tests) | they print `checkInput` / the HTML | must not move (one-creature states) |
| The roll dialog moves | `scopeOf` moved to `rolldlg.mjs` (C2) | the roll dialog's frozen tests and the gallery (`node tools/gallery/shoot.mjs`): 0 changed |
| The window's ledger shows a damage or Defense group | `RD.ledger` also builds those groups for an Action | a Check's input has no damage chips and no `def` data; t536 asserts the groups are "roll" and "each" only. If the ledger can't be called cleanly, C3 builds the "each" block from `RD.lineOf` / `RD.addRowHtml`, as the window does for "The roll" today |
| A creature targeted twice, or the roller itself | two tokens of one unlinked NPC share a name | `uniqueLabels` (`roll.mjs:170`) for the rows; `notMe` already drops the roller (`inline.mjs:637`) |
| Twenty creatures | one `againstFacts` a creature, as a card's roll | the roll dialog already handles it ("compact" tiles); none added |
| The Favored third die shows on a creature that isn't Favored | the shared bar shows three dice | as an Action's card: each row says which two it used |
| A once-a-round rule now gets used up on a chip's Check (C7) | it wasn't before | right by the book; named in the changelog |
| The Encounter Log's totals differ by creature | each row had the same total before | `logCheck` takes each `chk` (C6) |
| Old chat cards | they keep their one total | none needed (old worlds don't matter) |

## 5. Tests

Highest today: t534. P1b takes **t535 and t536**.

| Test | Asserts |
|---|---|
| **t535** (no change; written first, on today's code) | Frozen: `checkInput`, `checkResult` and `checkRollHtml` for a Check with no creature, a `dc:targets` Check against two (one DC, the "second creature" Bane, both creatures' rule lines shared on the one roll), a `vs:` Check against one. `chipRollTargets` for those three. Equal after every step |
| **t536a** (the split, pure) | `chipSplit`: false for `dc:targets` with two, for `vs:` with one; true for `vs:` with two. `chipRollTargets` gives both. `scopeOfId`: a roller's id is `shared`, `<uuid>\|…` and `syn:x\|<uuid>` are that creature's. `checkInput` with two: `multi`, two creatures with their own DC, the first creature's Bane in its scope only. `checkResult`: `perTarget` has both; a Bane added by hand to one is not in the other's; a removed creature is in `removed` |
| **t536b** (the roll, fixed dice) | Specs built as `doCheck` builds them, resolved with `resolveShared` over fixed dice: creature A has "rolls against them, 2 Banes, `action:name:tumble`" and DC 13, creature B none and DC 15: A's total is 2 lower than B's, their Tiers are each one's own; the roller's own Boon is in both. A is Doomed by a rule: A keeps the two lowest of three, B the first two. A has 6 Banes from three rules: 4 count for A, B unchanged. The rule with `when: ["action:name:feint"]` gives no line on a chip stamped `tumble` |
| **t536c** (the card) | `checkCardContent` with the two rows and `shared`: the "many" layout, one shared bar, each row its own total, DC label and Tier; the row of A names its Bane's source, B's doesn't |
| Existing | the whole suite after each step, the lint, t527 rewritten, t305 / t427 unchanged, t268 after `build-checklist.mjs`, the gallery at 0 changed |

## 6. Steps, in order

1. **t535 on today's code.** If a state can't be frozen, stop and re-plan.
2. **The mockup** of the window with three creatures (Fable, medium effort; reviewed; Lucas approves).
3. **C1 + C6 + C7 + C8** (the targets, the specs, the shared roll, the card) with the window still one list: every creature's rules would count for all, so this step is not shipped alone; t536b, t536c.
4. **C2 to C5** (the window by creature). t536a. Suite, lint, gallery.
5. Version (v0.0.782 or the next free), changelog (one paragraph: a `vs:` Check against several is split; a chip's Check now uses up once-a-round rules), `to-test.md`, `build-checklist.mjs`; tick the P1b line in `foundry/foundry-backlog.md` in the same commit. `book/rules-backlog.md`: no entry unless Q1 changes Tumble.

### to-test.md entries (group "Now": the window is new to see)

| Do | Expect |
|---|---|
| GM: on Tobin's sheet, add an Action whose text has `@Check[appeal\|vs:mind]{Appeal Check}`. Give the Orc Warrior an Effect "rolls against them, 2 Banes". Tobin targets the Orc Warrior and the Goblin Sneak and clicks the chip | the Check window lists "The roll" (Tobin's own), then a block for each creature with its Mind DC; the 2 Banes are in the Orc Warrior's block only; two result lines, the Orc Warrior's 2 lower |
| Tobin: roll it | one chat card: the dice once, a row for the Orc Warrior and a row for the Goblin Sneak, each its own total, "Mind DC" and Tier; the Orc Warrior's row names the Effect |
| Tobin: the same, with the Goblin Sneak Vulnerable 1 and Tobin Exhausted 1 | Vulnerable's Boon in the Goblin Sneak's block only; Exhausted's Bane in "The roll", counted in both sums |
| Tobin: the same; in the window, click the × on the Goblin Sneak, then Target with the Ogre Chieftain also targeted | the Goblin Sneak leaves the roll; Target brings back all three targeted creatures with their own lines |
| GM: give the Grave Wisp an Effect "rolls against them are Doomed"; Tobin rolls the chip against the Grave Wisp and the Orc Warrior | three dice on the card; the Grave Wisp's row keeps the two lowest, the Orc Warrior's the first two |
| Sylwen: Tumble with the Orc Warrior and the Goblin Sneak targeted, click the Appeal roll | as before the version: one DC (the highest), "A second creature" 1 Bane, one Tier |
| Kaela: an Appeal Check from her sheet; Aveline: a `vs:` chip against the Orc Warrior alone | as before the version: the one-creature window with its DC field |
| GM: give the Orc Warrior an Effect "rolls against them, 1 Boon, once a round"; Tobin rolls the chip against it twice in a round | the Boon counts on the first roll and is listed as used on the second |

## 7. Questions for Lucas (one batch)

- **Q1. Tumble past several creatures: one result, or one a creature?** Today's card: one roll against the highest DC, 1 Bane a creature past the first, one Tier, and every crossed creature's rules count on it (two Coats of Plates: 4 Banes, plus the second creature's 1; 4 count). The other shape: each creature its own DC and Tier, you stop before the first creature you rolled a Tier 1 against, and the "highest DC" and "1 Bane a creature" lines go.
- **Q1, recommended: keep one result.** It is one decision at the table (pass or stop), a crowd is harder by the Bane a creature, and the cap of 4 already bounds a wall of armored creatures; the split shape needs the path's order and makes "the diagonal between two enemies" a third case. P1b then leaves Tumble as it is.
- **Q2. If Q1 stays one result: a Coat of Plates on each of two crossed creatures gives 2 Banes each** (P1's Q2, answered "each counts"). Confirm it still holds with the line now at 2 Banes: one armored creature in a pair is already 3 of the 4. Recommended: yes, each counts; the 4 is the limit.
- **Q3. Tumble's creatures from the path?** Recommended: not in P1b. The roll comes before the movement, so it needs "draw the path, then roll, then move" (the movement preview feeding the roll). Log it as its own item under the movement work; until then the player targets the creatures it will cross.
- **Q4. The window's several-creatures state: a Fable mockup first** (it reuses the roll dialog's "Each target" blocks inside the Check window), or build straight from the roll dialog's look since nothing new is drawn? Recommended: the mockup, one screen, because the Check window has never shown it.
- **Q5. When?** No armor waits for P1b (section 1.3). Recommended: build the armors first, P1b after them as its own version; or drop P1b to the backlog's later part until a card writes a `vs:` chip against several.
- **Q6. A chip's Check uses up once-a-round and "next roll only" rules** (C7; today it doesn't, for one target too). Recommended: yes, in P1b's version, named in the changelog.
- **Q7. The Routine button (Chapter 18) on a split Check:** recommended: not offered (several DCs, one roll); a one-creature Check keeps it.

## Assumptions I made

- The split is asked by `vs:` only; `dc:targets` stays "the highest DC, one Tier" whatever Q1 says about Tumble, because a card may want that shape.
- A split Check has no DC field: each creature's DC is its own (as an Action's, v0.0.283); the GM changes a result with a Boon, a Bane or a flat number in that creature's block.
- Your own Favored / Doomed chips in "The roll" count for every creature; a creature's block can add its own (the roll dialog offers the same kinds there).
- The backlog's sentence "a rule on one creature counts on the whole roll" describes `dc:targets` (Tumble); for `vs:` with several, no creature's rule is read at all today (`inline.mjs:607`).
- The line numbers are v0.0.781's; they move with the armors' versions.

## Decided (Lucas, 2026-12-15)

"All recommended", and Q4: "two mockups at least" (Fable, before building the window). So: Tumble keeps one result (Q1) unless the Tumble question below changes it; each crossed creature's effects count, the 4 is the limit (Q2); path-read targets logged with the movement work (Q3); armors first, P1b after as its own version (Q5); the chip Check uses up once-a-round and next-roll rules, built in the first armor version (Q6); no Routine button on a split Check (Q7). Open: Lucas asked whether Tumble works as the rules do (one pooled result vs Several Targets); his answer may flip Q1.

Tumble (Lucas, 2026-12-15, "Yes"): one roll a creature in path order, no extra Banes (built v0.0.782 as one ordinary Check a creature), so P1b's split is not needed for Tumble either; Q1 to Q3 are moot.

Built so far (2026-12-16, branch `pack-p1b`, not released): step 1 as t549 (t535 and t536 were taken by [Chain]); C1, C2 (model), C4, C5, C6 (`inline.mjs splitSpecs`), C7 (v0.0.793), C8, as t550. Step 2: Fable's mockups A and B. Left: C3 (the window's markup) after Lucas's pick, then the version.

**Built (v0.0.794):** Lucas chose mockup B (2026-12-16: "Build mockup B"); the window's rows are `checkwindow.mjs splitRollHtml`, its CSS `items-dialogs.css` section 2 (`ckm-*`). Done.
