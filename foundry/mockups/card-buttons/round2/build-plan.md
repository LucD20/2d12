# B3, the build plan (2026-12-14; a plan only: no code, no version)

Lucas chose B3 (`notes.md`, "Decision"): Damage is the only box; one extra shows its short name in bronze ("+ Steady Draw"); two or more fold into "+ N ▾", which opens an in-card list, each cost at the right. Read at v0.0.756. Line numbers are that version's.

## 1. Every button a chat card can show

"Extra" = folds into "+ N". "Main" = the one filled box of its bar. "Fold" = an existing open/close toggle (`data-cc-toggle` + `data-cc-panel`, `twod12.mjs:488`).

### The Action card (`chatcards.mjs attackCardHtml`, one target: `footHtml`, 320)

| Button | Built in | Label today | Kind | Shows when |
|---|---|---|---|---|
| Damage | `footHtml` 325 (`rollDamage`) | dice icon + "Damage" | Main | `m.hasDamage`, until the damage is rolled |
| Once-a-round extra damage | `extraBtns` 319, from `bonus.mjs extraChoices` 119 (`rollDamageExtra`, `data-once`) | "+ Dirty Fighting" | **Extra** | a held once-a-round bonus still unspent, and Damage shows |
| Steady Draw (a `basicLine` spend-dE line) | `actions.mjs steadyOffer` 2172, joined at 1513 | "+ Steady Draw (1 AP: 2dE)" | **Extra** | a Basic Attack that rolled a Spend tier, not used this encounter |
| Retarget | `footHtml` 324 (`retargetAction` / `retargetSave`) | icon, aria "Target the selected tokens" | Icon | the author, card not locked |
| Card name | `headHtml` 293 (`ccCard`) | the Action's name | Text link | always |
| Roll breakdown, ladder | `resultStripHtml` 282, `ladderHtml` 87 | Tier pill + total; the ladder | Fold | always |
| Heal | `followup.mjs addHealButton` 74 (added at render) | heart icon + "Heal" | Main | a Rally chip and no Damage button |
| "✓ Damage" (used) | `followup.mjs markDamageButton` 52 | "✓ Damage" | Main, muted | the old-look cards only (below) |

### Several targets (`attackCardHtml`, the shared bar `sharedBar` 396)

| Button | Built in | Label | Kind | Shows when |
|---|---|---|---|---|
| Damage | `dmgTop` 435 | "Damage" | Main | before the damage |
| Extras | `extraBtns` in `sharedBar(…, true)` 461 (`cc-xshared`) | as above | **Extra** | as above |
| Apply all | `allTop` 432 (`ccApplyAll`) | "Apply all" | Main | after the damage, 2+ rows pending |
| Apply (a cluster) | 424 (`ccApplyAll` + `data-rows`) | "Apply" / "Apply (2)" | Main of its row | a cluster with pending rows |
| Retarget | `reBtn` 394 | icon | Icon | until a row is applied |
| A target's name, a cluster "3× Goblin Sneak" | 400, 425, 441, 456 | the name | Fold | always |

### The damage, on its card or its own message (`dmgParts` 890-935, `damageCardHtml` 939, `damageInHtml` 962)

| Button | Built in | Label | Kind | Shows when |
|---|---|---|---|---|
| Apply | 912 (`ccApply`; right-click: full / half / double, `twod12.mjs:440`) | "Apply" | Main of its row | the author, a row not applied |
| Undo | 908 (`ccUndo`) | "Undo" | Outline | a row applied |
| Apply all | 933 | "Apply all" (+ "skips rows with a choice") | Main | 2+ rows pending |
| Damage breakdown | 908 / 912 (`data-cc-more`) | "=" icon, aria "Damage breakdown" | Fold | the author |
| The damage dice | 919, 951 | the pools, aria "Show the damage dice" | Fold | always |
| Retarget / Target the selected tokens | 910, `noTargetFoot` 329, 931 (`ccDmgTarget`) | icon; or icon + "Target the selected tokens" | Icon / Outline | no target yet, or before a row is applied |
| "After the damage" step | `afterBtn` in the row | the step's words | Main of its row | a chain step waiting |

### The Save card (`saveCardHtml` 476)

| Button | Built in | Label | Kind | Shows when |
|---|---|---|---|---|
| Roll | `rollBtn` 490 (`saveRoll`) | "Roll" | Main of its row | a creature you own, not rolled |
| Roll all / Damage / Apply all | `barAct` 497-499 (one of the three) | "Roll all", "Damage", "Apply all" | Main (the head) | 2+ of yours unrolled; then damage to roll; then 2+ to apply |
| Retarget | 494 | icon | Icon | the author, nothing rolled |
| A creature's result | 524 | pill + name + total | Fold | rolled |

No extras on a Save card today (nothing feeds `m.extras` there).

### The non-roll card and the rest

| Button | Built in | Label | Kind |
|---|---|---|---|
| A step ("Give Guard 9", "Slide 1") | `nextHtml` 602 (`applyAfter`); off: `data-tooltip` = the reason (allowed, t264) | `st.btn` | Main of its step |
| Inline chips: Use, Place, Bounce, Cleave, EndEffect, Reload, Release, Regrip, Mark, Effect, Condition, Save, Check, Heal, Guard, Move, Swap, Rally, Boon, areas | `inline.mjs inlineEl` 359-441 | each chip's words | Not buttons: `<a>` chips in the card's text. Untouched |
| Granted uses row | `freeuse.mjs` 172, 176 (`useGrant`, `cancelGrant`) | icon + the Action's name; "Cancel" | Its own look (`cc-gbtn`). Untouched |
| Trigger card | `automation.mjs` 385 | Use; "Skip" / "Dismiss" | `ui-btn`. Untouched |
| Reactions card | `moment.mjs` 262-285 | icons (Use, Pass, Cancel, Skip), "Resolve" | `rx-*`. Untouched |
| Start-of-encounter stack | `startstack.mjs` 54-63 | the Action, card, Done, Skip, "Resolve" | `ui-btn`. Untouched |
| System lines | `move.mjs` 62, 688; `conditions.mjs` 119; `areafx.mjs` 276 | "End movement", "Clear", "It ends", "End it (N AP)" | sysline buttons. Untouched |
| Old-look cards | `dmgcard.mjs` 57-99 (Damage / Half / Double / Block / Effects), `inline.mjs` 1382-1386, `actions.mjs` 1485 ("Roll Damage"), 2112 | as written | Legacy markup under the cc card. Untouched |

Thrown is not a chat button: it is the roll window's second Roll column (`actions.mjs` 1130). Release and Regrip prompt by themselves since v0.0.748; their chips remain in card text.

**So the fold has two feeders today:** the once-a-round extra damage bonuses and `steadyOffer`. Everything else keeps its place.

## 2. Short labels

Each extra becomes `{ once, effect, label, detail }`: `label` the short name, `detail` the list's right column. One helper writes both feeders.

| Extra | Shown | Detail in the list | Source of the detail |
|---|---|---|---|
| Steady Draw (any `basicLine` spend line) | "+ Steady Draw" | "1 AP: 2dE" | `rule.spendAp`, `spendDeCount(rule)` (already read in `steadyOffer`) |
| A once-a-round extra damage (Dirty Fighting, its second use by Low Blow, every later one) | "+ Dirty Fighting" | "1d4! Pi" (question 3) | the held bonus's `dmg` + `sub`; left empty when targets differ |

Flags:
- **Low Blow's second use** (`once` ends in "#2") carries Dirty Fighting's name: the row would read "+ Dirty Fighting" again with nothing saying it is the second use. Proposed detail: "second use (Low Blow)"; needs the granting Feature's name passed by `collectBonuses` `opts.again`.
- **Two effects with one name** (a Feature from two sources) give two equal rows. Rule: equal names get the detail forced on, and if still equal, " (2)".
- **`steadyOffer`'s fallback key `"deMore"`** (a rule on an item with no name) would show "+ deMore". Replace with "Extra dice".
- **A very long name** ("Never the Same Way Twice", 24 letters) fits only in the list: see 3b.
- The name is never cut: `white-space: nowrap`, and a list row may wrap its detail under the name before it cuts anything.

## 3. Edge cases

a. **The fold's own mechanics exist.** The toggle is `data-cc-toggle="x"`, the list `class="cc-break cc-xlist" data-cc-panel="x"`: the handler at `twod12.mjs:488` opens it and sets `aria-expanded`. No new click handler for open/close.

b. **One extra by name does not always fit (measured, the card at 292px, B3's CSS).** Room for target + extra is about 138px. "Orc Warrior" + "Steady Draw" fits; "Ogre Chieftain" + "Low Blow" fits; "Ogre Chieftain" + "Steady Draw" or "Dirty Fighting" wraps (+26px); "Ogre Chieftain 2" wraps with every name; "Weight of Judgment", "Thrill of the Kill", "Never the Same Way Twice" wrap with every target. At 420px (popped out) all fit but "Goblin Sneak Skirmisher 3" + the 24-letter name. "+ N ▾" fits every name up to "Ogre Chieftain 2" / "Goblin Sneak 12". Question 2.

c. **Longest names in `tools/content.mjs`:** NPCs "Ogre Chieftain" (14), numbered tokens "Ogre Chieftain 2", "Goblin Sneak 12" (16); PCs are one word. The gallery's stress name "Goblin Sneak Skirmisher 3" (25) wraps even "+ 2" at 292px: the existing `cc-xfoot` wrap stays as the fallback (nothing is cut, the card grows one row).

d. **Several targets:** one bar (the shared bar), one toggle, one list placed right under `.cc-shared`, above the Tier groups. The bar also holds the dice, so a name wraps at 292px for every extra measured; "+ 2 ▾" fits with three dice. Proposal: the bar always folds, even one extra ("+ 1 ▾"). With four or more dice the bar wraps as today (`cc-xshared`).

e. **Damage already rolled:** `footHtml` gets `hasDamage: false` (372) or the foot becomes `dmgFootHtml`: no extras, no toggle, no list. Nothing to build. "Roll the damage again" keeps the extras chosen (`f.chosen`, `f.steadyDE`).

f. **No Damage but extras:** `hasExtras` needs Damage (318, t466), and a held extra makes Damage needed (`actions.mjs:1484`), so the case cannot be drawn. Keep the guard.

g. **One click picks one extra today** (`rollDamageExtra` sends one key): two extras can never be on the same damage, in any layout. The list makes that visible. Question 1.

h. **Keyboard:** all are `<button>`s in DOM order: target icon, toggle, Damage, then the list's rows. Enter / Space work natively. The list is `display: none` closed, so its rows are out of the tab order. Text buttons need a visible focus (the card's `.cc-icon` hides its outline today): `:focus-visible` gets the hover's underline.

i. **Names for screen readers, no hover text (t264):** the toggle's visible text is "+ 2", so it gets `aria-label="2 extras for the damage"` and `aria-expanded`; `aria-controls` is skipped (cards have no unique ids). Rows and the single name read as their own text. The caret is CSS (`::after`), not content.

j. **Light theme:** B3's rules use only `--ui-gold`, `--ui-ink`, `--ui-mute`, `--ui-border`, `--ui-rule-gold`; `light.png` shows both states. No theme-specific rule.

k. **The list after a re-render:** `ccRender` (`twod12.mjs:380`) replaces the card on every render, so every open fold closes (true of all folds today). A click on an extra rolls the damage and the list goes with the extras. Before that, only a retarget or another user's update re-renders. Proposal: accept, as the other folds. If question 1 is "ticks", the ticks are lost the same way; then keep them in a `Map` by message id in `twod12.mjs` and pass them to `renderCard` through `view`.

l. **Who can click:** the extras show to every viewer (t466 "the player sees it too") and `rollDamage` checks the rest. Unchanged.

m. **Steady Draw with no AP left** warns only after the click (`actions.mjs:2238`). Could show the row off with its reason on screen ("no AP left") in the detail column. Not in B3's picture: question 5.

n. **All card buttons get shorter.** B3's base rules set every `.cc-btn` to 24px (`min-height: 0`, against Foundry's 32px): Roll, Roll all, Apply, Apply all, Undo and the step buttons change too (the Save card: 234 to 218px). `.cc-rbtn`'s `min-width: 54px` stays.

## 4. The build

**Files**
1. `module/bonus.mjs extraChoices`: each choice gains `detail` (the bonus's `dmg` + `sub`, per question 3). `label` unchanged ("+ name").
2. `module/actions.mjs steadyOffer`: `label: "+ Steady Draw"`, `detail: "1 AP: 2dE"`; the `"deMore"` fallback named.
3. `module/chatcards.mjs`: one pure helper `extrasParts(m, { bar })` returning `{ inline, list }`, replacing `extraBtns`. `footHtml` writes `inline` in `.cc-fbtns` and `list` after the foot's `</div>`; `sharedBar` writes `list` after `.cc-shared`. The fit rule of question 2 lives here as one constant. The header comment at 314 rewritten.
4. `module/twod12.mjs`: nothing for open/close. If question 1 is "ticks": `rollDamage` reads the card's pressed rows (about five lines at 510) and the rows toggle `aria-pressed`.
5. `styles/cards-chat.css`, beside the v0.0.711 rules (711-718), tokens only: B3's 13 rules from `build.mjs` (`BASE` + `DIRS.B3.css`), plus `:focus-visible`. The 711-718 outline rules that B3 replaces are deleted, not stacked. Then `styles/STYLE-MAP.md` if it lists the foot.
6. `tools/gallery/extras.mjs`: its cases already cover no extra, one, a long name, two, a long target, several targets. Add the list open, and make "a label that wraps" and "the target name cut" fail the run for the closed state.

**Markup**
- One extra, fits: `<button type="button" class="cc-btn small cc-xbtn" data-twod12="rollDamageExtra" data-once="…">+ Steady Draw</button>` (today's element, restyled).
- Folded: `<button type="button" class="cc-btn small cc-xbtn cc-xmore" data-cc-toggle="x" aria-expanded="false" aria-label="2 extras for the damage">+ 2</button>` in `.cc-fbtns`, left of Damage.
- The list: `<div class="cc-break cc-xlist" data-cc-panel="x">` with one `<button class="cc-btn small cc-xbtn" data-twod12="rollDamageExtra" data-once="…">+ Name<span class="cc-xcost">1 AP: 2dE</span></button>` a row.
- This adds two elements to a surface. Lucas's choice of B3 is the approval; say so in the changelog entry.

**Tests** (513 is the last number; check for gaps before taking 514)
- Update t466: the one-extra markup (same element), the two-extras case now the toggle + the list, the shared bar's list, "the rest of the card unchanged" with no extra (byte-identical).
- Update t465: `extraChoices` output now has `detail`. Update t312 if it reads the Steady Draw label.
- New t514: `extrasParts` (0, 1, 2, 4 extras; the fit rule's two sides; the bar; `aria-expanded` and `aria-label` present; no `title` / `data-tooltip`; names escaped; equal names told apart).
- t264 must print the same list; t337 (no hex in modular CSS) and the doc-budget test must pass.

**Gallery:** `cd foundry/twod12 && node tools/gallery/shoot.mjs` (it names the cards whose pixels changed; `--update` after checking them: every card with a button changes by the 24px height), then `node tools/gallery/extras.mjs`.

**Version steps:** bump `system.json`; the changelog entry (one paragraph, 800 characters at most); tick the open item if the backlog has one; HANDOFF's "Next" line; `foundry/to-test.md`, then `node tools/build-checklist.mjs`.

**to-test entries (group: the chat cards)**
1. *One extra by name.* Do: with Sylwen, Basic Attack an Orc Warrior and roll a Spend tier. Expect: "+ Steady Draw" in bronze left of Damage, on the target's row; no box; the card as tall as one with only Damage.
2. *Its click.* Do: with Sylwen, click "+ Steady Draw". Expect: 1 AP paid, the damage rolled with 2dE more, the extra gone from the card.
3. *The fold.* Do: with Tobin, Basic Attack a Goblin Sneak with Dirty Fighting and a second extra available (which one: question 6). Expect: "+ 2 ▾"; a click opens the list under the foot, a row an extra, the cost at the right; a second click closes it.
4. *Several targets.* Do: with Tobin, an Action of his with two targets (named at the build from his sheet), against a Goblin Sneak and an Orc Warrior, Dirty Fighting held. Expect: the fold in the shared bar, its list under the bar.
5. *Keyboard.* Do: with Tobin's card from 3, Tab to "+ 2" and press Enter, Tab to a row and press Enter. Expect: a visible focus on each, the list opens, the row rolls the damage.
6. *Light.* Do: Foundry's light scheme, Sylwen's card from 1 and Tobin's from 3. Expect: the same picture, readable bronze.
7. *The other buttons.* Do: with Aveline, Rebuke an Ogre Chieftain; Roll, then Apply. Expect: Roll, Damage and Apply 24px tall, nothing cut.

## 5. Questions for Lucas (one batch)

1. **Two extras on one damage.** Today a click on an extra rolls the damage with that one only, so Dirty Fighting and Steady Draw can never be added together. Should they be? *Recommendation: yes. In the list a row is a tick (pressed, a "✓"), and Damage rolls with the ticked ones; the single name beside Damage keeps "click = roll with it". If you prefer no change: a row rolls at once, as today.*
2. **One extra whose name does not fit beside the target** ("Ogre Chieftain" + "Steady Draw" at 292px). (a) let the foot wrap to a second row, as today; (b) fold it into "+ 1 ▾" so the card never grows; (c) cut the target's name. *Recommendation: (b), by one rule on the letters of target + extra: 22 or fewer shows the name, else "+ 1 ▾" (a letter count is rough: "Orc Warrior" + "Dirty Fighting", 25, also fits; `extras.mjs` measures the limit at the build). The several-targets bar always folds.*
3. **The detail of a once-a-round extra.** B3 drew a cost only for Steady Draw. Show what the others add ("1d4! Pi") in the same column? *Recommendation: yes: the column then always answers "what do I get, what does it cost".*
4. **"+ 4" or a word.** `notes.md` Unsure 6: "+ 4" alone, or "Options". *Recommendation: "+ 4" (a word cuts long target names).*
5. **Steady Draw with no AP left:** show its row off, with "no AP left" in the detail column, or keep the warning after the click? *Recommendation: off with the reason on screen; when it is the only extra it shows by name, muted.*
6. **A second real extra to test the fold with.** Only Dirty Fighting and Steady Draw exist, on different classes, so no PC of the compendium can show "+ 2" today. *Recommendation: a test Feature in the Testing folder (a once-a-round extra damage), given to Tobin (level 1, Cheap Distraction) for the checklist.*
7. **Low Blow's second use** reads "+ Dirty Fighting" again. *Recommendation: the detail says "second use (Low Blow)".*
8. **The 24px height on every card button** (Roll, Apply, Undo, steps), as the mockup's Save card shows. *Recommendation: yes, all of them, one height.*
