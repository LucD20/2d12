# A "programming game" editor for Effect rules: is it worth it?

For Lucas (2026-12-11). Analysis only: no mockup, no code, nothing run in Foundry. Judged against the whole game (the 63 shapes of `research-future-effects.md`, Reactions in stage 7, Zones, endings), not today's rules.

**The question (Lucas):** "Do you think instead of doing that nice menu, we do a very 'programming code menu step by step'? Almost like those beginners programming games and such like The Farmer Was Replaced."

**Read for it:** `final-spec.md` (1, 2.3, 2.5 to 2.10, 4.5, 6, 7), the engine as it stands in the working tree (`module/facts.mjs`, the builders in `module/rulequery.mjs`; `system.json` says v0.0.746, stage 3 in progress), `book/research/effect-editors.md`, `research-future-effects.md` (2, 3), this folder's `decisions.md` and states 2 and 6. What is said about tools outside the project is from memory, no page opened: marked **[memory]**.

## The short answer

- **Blocks (Scratch style): no.** They solve problems a 2d12 rule doesn't have and bring back the two things you dislike: the kit look and everything that is off on screen.
- **But the idea under your question is right, and Claude's first answer missed it.** What makes those games good is not blocks. It is: one statement on a line, a small closed vocabulary, and **watching each line run**. A rule can be drawn that way with the model already specced.
- **Recommended (option D): the opened rule becomes a listing**, one line for each head, condition and part, in the sentence's order, with its fact string at the right. It is the same picker, the same data and the same sentence above. The code view then matches it line for line.
- **"Try it" is worth building, in a smaller form than proposed:** an `explain` of each line (holds, fails, unknown, with what was read), run on real actors, with a hand switch on any line the engine can't build without a real roll.
- **The guided "+ New rule" wizard: no.** In a listing, a new rule's empty lines are the steps.

## What those editors are

| Kind | Example | What it is good at | What it costs |
|---|---|---|---|
| Text code with a stepper | The Farmer Was Replaced **[memory]** | A Python-like language typed by hand; functions unlocked a few at a time; help on hover; a step button and breakpoints that show the line running | Typing from memory; syntax errors. Its fun is loops, variables and sequences |
| Blocks | Scratch, Blockly **[memory]** | No syntax errors: a piece only fits where it is valid. Nested sequences, loops, variables | A palette of every piece always on screen; dragging; rounded colored pieces; a large library |
| Node graphs | Unreal Blueprints **[memory]** | Flow and data across many events | Wires; a big canvas; unreadable past ten nodes |
| Rows in three lists | Home Assistant, Zapier (`effect-editors.md`, read) | Trigger, conditions, actions as collapsed lines; a trace that says which condition failed; a test of one condition | Little: it is a form with good debugging |
| Typed data | pf2e rule elements, Foundry's Active Effects (`effect-editors.md`, read) | Short to read once learned; pf2e's Roll Inspector | Slugs typed from memory, silent misses, errors in the console |

**What the programming games really teach** (and none of it is "blocks"):

1. **You see it run.** The line that is running is marked; when it stops you know where. This is the whole troubleshooting value.
2. **A small vocabulary, shown only when it can be used.** The spec already has this: a slot lists only the families approved for the part (settled 25).
3. **Help where you type.** A name's meaning beside it. Your answer 3 ("the grey fact hints always show") is this.
4. **One statement on a line.** A line can carry a mark, an error, a result. A chip in a wrapped row can't, without becoming a bigger pill.

**What they have that 2d12 must not copy:** an open language. The Effects gate says a new mechanic is an engine change you approve, never a script. An editor that looks like free programming promises loops, variables and "then do this" that the engine refuses on purpose.

## The data, and what it asks of an editor

A rule is `{ ruleType, head, parts, when }`. `when` is a list of terms that must all hold; a term is a fact, a `not`, an `or` (an `and` only inside it), or a comparison; nesting stops at two levels; ten subjects, closed. No sequence, no variable, no loop.

**Testing Claude's first reason ("blocks don't fit because the list has no order"):** the conclusion holds, the reason is weak. A list of "if" lines in code is also an AND-list, and the spec gives `when` one written order (2.3 rule 11: the sentence's order). So a rule can be read top to bottom like a short program:

```
on      after they use an Action                         atMoment afterAction
if      the Action has the trait Fire                    action:trait:fire
if      the Action has the trait Spell                   action:trait:spell
if      the AP it cost is 2 or more                      action:paid
unless  a release went into it                           action:with-release
does    gives Fireblood: rises by 1, 3 at most           givesEffect
limit   once per turn                                    oncePer
+ Add
```

The real reasons blocks don't fit: nothing nests deep enough to need them; names come from lists of hundreds or thousands (your answer 6: search first), which a palette can't hold; and the next mechanics (charges, Sustain, "when it ends", Surge) are new parts through the Effects gate, not new arrangements of old pieces.

## The options

| | A. Blocks | B. Chips + Try it + wizard + code | C. Chips + code (as mocked) | D. Listing + Try it + code |
|---|---|---|---|---|
| Fit to the data | Poor: built for sequence and deep nesting | Good | Good | Good; a term is a line, as in the stored list |
| Clutter | High: palette, colored pieces | Medium: a wizard is a second surface | Low; a long `when` wraps into rows of boxes | Low in boxes, taller: about 1 line a term |
| Learning (you) | A new tool to learn for no gain | None beyond C | None | Small: you already read the code view |
| Learning (another GM) | Friendly at first sight, slow in use | Wizard helps the first rule only | Good | Good: reads as "on, if, unless, does" |
| Troubleshooting | None by itself | Good (Try it) | Only the roll dialog's n/a chips | Best: the result sits on each line |
| Build in V14 (no framework) | Very high: drag and drop, or a vendored library to restyle | High: three surfaces | Baseline (stage 6) | Baseline for the listing; medium for Try it |
| Upkeep | A block definition for each family, beside the registry | Wizard steps for each rule type, beside the parts registry | From the registry | From the registry |
| Risk | Looks like a toy inside a serious, dark sheet; dies like pf2e's Rule Element Generator | The wizard drifts from the editor | Silent misses outside a roll stay unexplained | Height on a rule with many parts (Steady Draw) |

### A. Blocks: no

- **The palette is the old complaint.** Blocks need every available piece on screen to drag from. "Many features that aren't on" was the reason for this redesign.
- **The look.** Rounded, filled, colored pieces inside pieces are "boxes inside boxes" by construction. STYLE-3 gives a color only to a meaning.
- **Cost.** ApplicationV2 with Handlebars has no drag-to-nest surface. Either a custom one (weeks, and touch and keyboard after it) or Blockly vendored and restyled **[memory: a large library with its own drawing]**. Both are a second editor beside the registry.
- **It would hold less than the chips.** A formula, a search over a thousand Action names, a number with "or more" are fields, not pieces.

### B. Claude's hybrid: two of its three parts

- **Try it: yes** (its own section below).
- **The wizard: no.** It is a second way to write a rule, to be kept in step with ten rule types and every later part. `effect-editors.md` names this trap twice (pf2e's generator; "don't hide the steps of an ordered flow"). A rule's first steps are already ordered and few: type, head, then "+ Add".
- **Chips stay the weak point for long tests.** Heckle's trigger has five terms with an `or` and a distance (4.5). As chips that is three wrapped rows of boxes joined by "and". `research-future-effects.md` 3 says chips beat prose for long filters; lines beat wrapped chips.

### C. Chips + code, as mocked: good, and incomplete

- It answers "what is on". It does not answer "why didn't it work" outside a roll: the spec says an ending, a row or a moment that misses "does nothing, silently" (2.7). Reactions (stage 7) add twenty more of those.
- The menus and the code are two shapes of one list: a row of chips, and lines of JSON. Whoever learns one has to map it to the other.

### D. The listing: recommended

**What it is.** The mocked rule, with "Only when" drawn as lines in place of a row of chips, and the head and parts as lines of the same kind. Everything settled stays:

- The sentence above it is unchanged (the reading view you like).
- One "+ Add" at the bottom opens the same list by slot, with search (state 2); "or" and "except" stay behind a click on a line (your answer 1); the "Not offered on this rule" footer stays.
- A slot's name is the line's first word, drawn once for a run of lines: "Which Action", "Against whom", "While they…". Or the keywords above (`if` / `unless`); the mockup should show both.
- An `or` is one line with its alternatives ("has the trait Move, **or** is Evade"); a mixed or deeper term ("written in content", 2.10) is drawn indented, read-only, as its sentence.
- The grey fact string at the right of each line (your answer 3) is the "code" feeling, with no typing.
- The Code toggle shows the same lines as JSON: line 2 here is line 2 there, so an error "line 3" means the same thing in both.

**Why it holds for the whole game:**

- **Reactions (stage 7)** are `trigger { event, when }`: an "on" line and its "if" lines. It is Home Assistant's shape, the one with the best debugging in the research.
- **Endings and Zone rows** carry a `when` too (2.1): the same lines, indented under "Ends when they use an Action" or under a row.
- **Variants** (Burning Ground's rows by `cause:ap`, later by stretch): each row's test is a line that Try it can mark for "the 3 AP casting". This is the "view as cast" need of the research.
- **Holes** (a value, an origin, a duration the Action fills): a line with an empty value reads as a hole, not as a default.
- **Dead and unset rules:** an issue ("split this rule", "this can never hold", "nothing reads this") sits on its own line, where the mistake is.
- **It removes pills.** A line of text with one thin rule, as a stat block, in place of bordered chips with "×" in each.

**Its costs, plainly:**

- **Height.** Fireblood's "Only when" goes from 2 rows to 4 lines. Only one rule is open at a time (layout D), and the catalogue's norm is 1 to 3 rules, so it fits; Steady Draw (the most parts today) is the case to draw.
- **Two traits on two lines** read slower than "Fire, Spell". The mockup should try one line for several facts of one family ("has the traits Fire and Spell"), which costs the strict line-for-line match with the code.
- **It may read as "code" to a GM who fears code.** The words are the sentence's words; only the grey strings are code, and they are already approved.
- **Build cost is the same as C:** the same parts registry, slots, `isSet`, t493. A different template, not a different model.

**A new rule, without a wizard.** "+ New rule" asks the type, then opens the listing with the head's lines empty and marked ("on: choose a moment…", "does: choose…"), the cursor on the first. Filling one moves to the next. The steps are on screen at once and nothing is a second path.

## "Try it": feasible? What does it need?

**Yes, and the engine already built is most of it** (checked in the working tree, not run).

**1. `explainWhen` (new, pure, in `facts.mjs`; small).** `testWhen` already tests every top-level term and keeps each answer in a list (`res`: term, class, answer), then returns only the first miss. Returning the list is a few lines. What is missing: the answers of the terms inside an `or`, and **what was read** for a number ("it cost 1 AP": `numberOf` has it) or for an unknown ("no target"). Each family's words already come in two forms (`clause` and `not`), so a line that holds and a line that fails both have their words.

**2. The fact builders are already callable without a real roll.** `rollFacts(actor, traits, opts)`, `useFacts`, `damageFacts(actor, src)`, `standingFacts`, `rowFacts(context, target)`, `forTarget`, `hostFacts(facts, effect, rule)` take an actor, a trait set and plain options, not the roll dialog. Try it calls the same functions. **The one rule to write down: it stays so** (a builder never reads a window's state), with a test that a dry call and the live call give the same facts on the parity corpus.

**3. The situation, asking only what this rule reads.** The registry knows each term's subject, so the form is generated:

- **now terms** (`self`, `origin`, `cause`): nothing to ask on an applied Effect or an owned item; the real creature is read. On an item in the sidebar: "Who has it?" (an actor).
- **roll terms** (`action`, `weapon`, `source`): pick one of that creature's Actions and its AP (search first, as the name picker).
- **target terms** (`target`, `user`, distances, `sees`, `threatens`): the targeted token, or pick one on the scene. These need tokens on a map.
- **What only a real event has** (`action:tier`, `action:paid` after cost changes, `damage:*`, `target:becomes:*`, a Reaction's event): no dry builder can know it. That line gets a hand switch (holds / fails / unknown, or the number), marked "set by hand".

So every one of the 63 shapes, and every Reaction, can be tried: built where the engine can, set by hand where it can't. Nothing new is needed for a later fact but its registry entry.

**What Try it shows, on the listing:**

```
Try it · Kaela · Fire Bolt (1 AP) · no target                     [change]
on      after they use an Action
 ✓ if      the Action has the trait Fire
 ✓ if      the Action has the trait Spell
 ✗ if      the AP it cost is 2 or more          it cost 1          set by hand
 ✓ unless  a release went into it
 – limit   once per turn                        not used this turn
Doesn't apply: the Action cost 1 AP.
```

**What it must also say, or it misleads.** "Why didn't it fire" has answers that are not in `when`. Dirty Fighting's four (research 2, case 13): the test, the use already spent, a formula that came to 0 dice, the weapon. So the last lines show `oncePer`'s state on an applied copy and the worked number of any formula ("[Boons]d4: 0 Boons, 0 dice"), through the one resolver (2.8).

**Its limits:**

- **It tests the `when`, not the reader.** A rule nothing reads still shows all ✓. That stays `ruleIssues`' and t493's job, on its own line.
- **A dry answer that differs from play is worse than no tool.** One builder for both, and a test: the parity corpus's contexts give the same answers through the dry path and the live one.
- **It can't replay what happened at the table.** That is a trace (pf2e's Roll Inspector), and it has a real cost here: a roll is tested on the player's client, so the GM's editor has nothing unless each roll's results are stored on the chat card. Later, and only if Try it proves not enough. The roll dialog's n/a chips (2.7) already cover a roll as it happens.
- **A sandbox with no creature** (an item in a compendium, no actor picked) falls back to hand switches on every line. That tests the logic of `or`, `not` and unknown, which is still where a written rule goes wrong.

**Cost (relative to stage 6 as planned):** `explainWhen`: small, any time. Dry builders: none (they are). What an Action's "traits" and AP are for a dry use (`eventOf`'s inputs) has to come from the picked Action the way a real use builds them: one shared helper, or the two drift. The Try it strip and its pickers: medium, one more version after the editor's four. Blocks would be several times all of this.

## Two smaller things the games suggest

- **Completion in the code view.** pf2e's weakest spot is that its code editor completes nothing that matters (`effect-editors.md`). Here the registry can: after `action:` list its properties with their words; after `action:trait:` the traits. State 6b's "Did you mean `fire`? Fix" is half of it. Foundry ships a code editor element since V13 **[memory: `<code-mirror>`; check it takes a completion source before relying on it]**.
- **The facts true now** (pf2e's "View Roll Options"; idea 10 of the research): on an applied Effect, Try it's now lines already are this list for the facts the rule reads. No separate window is needed.

## Recommendation

1. **Don't mock blocks, and don't mock a wizard.**
2. **Mock option D beside the current chips, same rules, so you choose by eye** (Fable, medium effort, reviewed). The rules to draw, picked for the whole game, not for today:
   - **Fireblood** (`atMoment`, four terms, a value, `oncePer`): states 1 and 6 of the current mockup redrawn as a listing, with the Code toggle beside it to show the line-for-line match.
   - **Heckle's trigger** (4.5, a stage 7 draft: five terms, an `or`, a distance, a relation): the long test, as chips and as lines.
   - **Burning Ground** (a Zone's rows, one on only at 3 AP) and **Take Aim** (two rules, two endings, one with its own `when`): rows and endings as indented lines.
   - **Steady Draw** (the most parts on one rule): the height test.
   - **A new rule** with its empty head lines.
   - **Try it** on Fireblood (applied on a creature: built lines and one set by hand) and on Heckle (an event with a `user`: the hand switches).
3. **Add to the spec, whatever the layout:** `explainWhen` beside `testWhen` (every term's answer and what was read); "a builder never reads a window's state", with its dry-against-live test; one helper that turns a picked Action into the event a real use builds. All three are engine details, not new Effect options; still yours to approve.
4. **Keep everything already answered** in `decisions.md`: one "+ Add condition", the hints, the footer, search-first names, the editable code.

## Assumptions I made

- "Programming code menu step by step" was read as "the rule written as lines, like a short script, built one line at a time", not as free typed code (which state 6 already gives) and not only as a wizard.
- Other GMs than you will use the editor rarely; you and the card files' JSON are its main users. If strangers were the main users, the wizard would weigh more.
- Nothing was opened on the web: the comparison leans on `effect-editors.md` (read sources) and on memory for the programming games, Blockly and Foundry's code editor element.
- Relative costs are estimates from the spec, `facts.mjs`, the builders' signatures and the size of `fxsheet.mjs` (about 800 lines). The working tree has uncommitted stage 3 changes from another session: what is said of the builders is as read today.
