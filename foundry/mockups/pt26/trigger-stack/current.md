# The Reactions stack today (v0.0.635), read from the code

Read on 2026-12-03 for Lucas's request ("The trigger stack should work like initiative [...] like stacking from MTG"). Nothing here was tried in Foundry: it is what the code says. Paths are under `foundry/twod12/`.

## 1. The short version

- **There is not one stack. There is one stack per moment.** Every moment (`openMoment`, `module/moment.mjs:525`) makes its own state, its own hidden chat message and its own block in the floating panel. Two things that one event triggers through two different moments (the wisp's Dying Flare and the Paladin's Judge 0R) are two separate stacks that know nothing of each other.
- **The order inside one stack is not chosen first: it is the order of the clicks.** Use gives the row the next number (`answerGroup`, `moment.mjs:158-167`); the stack resolves Interrupts before Triggers, then the last Use first (`stackOrder`, `moment.mjs:93`). The GM can drag afterwards, only inside one kind, and only when two or more rows were used.
- **Resolve exists only with two or more Reactions used in the same moment** (`moment.mjs:581`, `stackpanel.mjs:138`). With one, the stack resolves the instant the last row is answered.
- **A Reaction to a Reaction is a new, separate moment**, drawn as a second block in the same panel. Nothing links it to the row it interrupts.

## 2. What is on screen, step by step

1. **A moment comes.** The callers: `damageMoment` (damage about to land, Interrupts only, `moment.mjs:1130`), `downMoment` (would go Down, Interrupts, `:1151`), `landedMoment` (damage landed, Triggers, `:1172`), `strikeMoment` (`:1221`), `moveMoment` (`:1310`), `endTurnMoment` (`:1195`), `markedDownMoment` (`:1205`).
2. **`collectReactions` (`moment.mjs:392-486`)** walks every token of the started combat and every Action with `system.moment` set and `reaction` or `reactionUse`. It checks the kind wanted (`only`, `:412`), the side (`sideOk`, `:81`), the range, the mark (`momentMarked`, `:461-465`), Line of Effect and senses (`reactionSight`, `:341`), then spent / Down / Staggered / AP (`blockedWhy`, `:314`). Result: `rows` (can react) and `blocked` (would, but can't). Rows are sorted Interrupts first, then nearest first (`:484`).
3. **No row:** nothing opens. If some were blocked, one line "No Reactions: Aveline's [Shield of Faith]: no AP" is posted and deletes itself after 5 seconds (`postNobody`, `moment.mjs:512-518`; two world settings, `:499-500`).
4. **Rows: a chat message is created** with the state in its flags (`moment.mjs:544`), on the client that brought the moment (`host`, `:531`). **That message is hidden while the moment is live** (`moment.mjs:1014`, `styles/stack.css:7-9`). Its HTML (`liveHtml`, `moment.mjs:224-246`) is still built but nobody sees it.
5. **What everyone sees instead is the floating panel "Reaction Stack · N Pending"** (`module/stackpanel.mjs:88-164`): fixed at the right of the map, above the HUD, 340 px wide (`stack.css:12-22`); its title bar drags it, a double-click puts it back (`stackpanel.mjs:227-251`).
6. **The map overlay** (`module/rxoverlay.mjs`) draws the triggering Action's arrow with a "#1" pin, gold rings on the creatures that can react, an arc and a numbered pin per used Reaction; hovering a slab dims the rest (`stackpanel.mjs:339-344`).
7. **Each row is answered.** The row's owner (`answererFor`, `moment.mjs:541`) sees two buttons, "Trigger <Action name>" and "Pass" (`stackpanel.mjs:120`); everyone else sees "Deciding…"; **the GM sees the buttons on every row** (`stackpanel.mjs:104`, `moment.mjs:576`). A creature with two Reactions to the same Action: Use on one passes the other (`answerGroup`, `moment.mjs:158`; the book's "once per triggering Action").
8. **The timer** is off by default (`moment.mjs:496`); on, it is 1 minute (a world setting, `:497`). It shows as a line "Auto-skip timer 0:41" over each block (`stackpanel.mjs:144`); the GM or anyone who owns a row pauses it with a click (`moment.mjs:563-566`). When it runs out, every waiting row is skipped and the stack resolves without Resolve (`:561`, `:581`).
9. **The GM's foot** (`stackpanel.mjs:135-141`): "Skip Others" (every waiting row skipped), "Resolve Stack" (only when ready with two or more used), "Cancel" (nothing resolves; a held damage lands as it was, `cancelMoment`, `moment.mjs:589-600`). Deleting the hidden message cancels too (`:740-743`).
10. **All rows answered:**
    - none used: the message is deleted, nothing is left (`moment.mjs:648-654`);
    - one used: it resolves at once (`:581-583`);
    - two or more: `st.ready` is set; used slabs get a grip; the GM drags them and clicks "Resolve Stack" (`stackpanel.mjs:109-112`, `bindReorder` `:253-312`).
11. **Resolving (`resolveStack`, `moment.mjs:618-676`):** the used rows run one at a time in `stackOrder`, each on its owner's client (`runHere`, `:791-849`, by socket `rxRun`): the Action is used as from its card (`useAction`), aimed at the row's target; its card and roll land in the chat as usual. The slab shows "Resolving…". If the triggering creature is Down when a row's turn comes, that row is "spent": its AP is paid and nothing is rolled (`:628-634`; the book's "the remaining creatures still lose the AP").
12. **After:**
    - a held damage (an Interrupt) lands only now: `damage.mjs:64` awaits `damageMoment`; a half (Shield of Faith's `momentSplit: "halve"`) is applied at `damage.mjs:70`, then reductions and Guard; `noteLanded` (`moment.mjs:682-697`) writes the final number into the resolved state;
    - the panel block goes (`dropStackMoment`);
    - the record: for a moment tied to an attack or damage card (`base.kind` "against" or "landed" with a message id), a block "↳ Triggered: Grave Wisp · Dying Flare (Tier 1)" is appended to that card (`attachReactionChain`, `moment.mjs:657-663`, `stackpanel.mjs:170-191`); otherwise the hidden message is posted again at the bottom of the chat as one line that unfolds (`doneHtml`, `moment.mjs:288-296`; `toBottom`, `:717-729`).

## 3. Where the order comes from

| Layer | Rule | Where |
|---|---|---|
| Between kinds | Every Interrupt before any Trigger. Never changed by a drag. | `kindRank` `moment.mjs:91`; `setStackOrder` `:170-181`; `validStackOrder` `stackpanel.mjs:24-34` |
| Inside a kind | The last one **used** resolves first (its `order` number is given at the click on Use). | `answerGroup` `moment.mjs:162`; `stackOrder` `:93` |
| The GM | Drags used slabs inside a kind, once every row is answered and two or more were used. Only the GM (`moment.mjs:569`). | `bindReorder` `stackpanel.mjs:253` |
| The list of waiting rows | Interrupts first, then nearest to the subject. | `moment.mjs:484` |
| Between moments | None. Each moment is its own stack; two open moments are two blocks in the order their messages were drawn. | `active` map, `stackpanel.mjs:9`, `:355-360` |

The numbers shown are confusing: the panel counts from the bottom. The triggering Action is "#1", the top slab is "TOP · #N" (`stackpanel.mjs:102`, `:113`, `:149`), and the header says "Top resolves first (LIFO)". Waiting rows are numbered as if they were already on the stack, above the used ones (`lifoSlabs`, `stackpanel.mjs:58-64`). On the map the pins use the same numbers.

**The start-of-the-encounter card, for comparison (`module/startstack.mjs`):** one chat card (not a floating panel). Rows are listed **in the turn order** before anyone answers (`postStartStack`, `:81-106`); numbered 1, 2, 3 from the top, "in turn order, top first" (`stackHtml`, `:48-67`); the GM drags any row anywhere (`dragRows`, `:203-224`; `setOrder`, `:31`), then clicks **Resolve**, and each row is asked in turn, in its creature's Situational tab, the next waiting for the answer (`gmAct`, `:118-139`; `runRow`, `:143`). So there the order is decided first and the question comes at the row's turn. In the Reactions panel it is the reverse: everyone answers first, the order comes from the clicks, and Resolve appears only sometimes.

## 4. What the window contains and why it is large

Measured on the mockup page's copy of today's markup and CSS (`index.html`, "Today"): about 480 px tall and 340 px wide for Lucas's example, where the two Reactions are two blocks.

One block (`stackpanel.mjs:143-154`), per moment:

- the title band "Reaction Stack · 2 Pending" and "Top resolves first (LIFO)" (once for the panel);
- a line "Auto-skip timer" with the clock (when the timer is on);
- **one bordered slab per row**, three lines tall: (1) the rank tag "TOP · #2", "Creature · Action" (wraps to two lines, v0.0.597), "0 AP" or "-1 AP next"; (2) "Target: <name> · Trigger"; (3) two buttons the full width of the slab, "Trigger <Action name>" and "Pass", or "Deciding…", or "Queued · Trigger";
- the base slab "#1 · Sylwen · Down (Triggering)", a second line "8 [V] dealt → Grave Wisp", a chip "Active" or "Held", the Back button for a movement;
- the GM's foot: Skip Others, Resolve Stack, Cancel.

Why it is large:

1. **Every row is a box with its own border, tint and padding** (8 px + three lines + 6 px gaps: about 90 px waiting, 70 px used). The start card's row is one line.
2. **The same thing is said several times:** the kind is in the row's second line, again in "Queued · Trigger"; the Action's name is in the title and again in the button "Trigger Dying Flare"; "TOP", "#2" and "LIFO" all say the order.
3. **The triggering Action is a slab as big as a Reaction**, with a chip that says "Active".
4. **Each moment repeats the whole block** (its own base slab and its own foot with Cancel), so one event with two moments is two full blocks.
5. The panel's own frame (a double inset line and 10 to 12 px padding) wraps boxes that have their own borders: boxes inside boxes.

Against STYLE-3 it also uses a pill for the clock (`stack.css` `.st-tm`, radius 999) and capital micro-labels ("TOP").

## 5. Lucas's example today

"Kill grave wisp, trigger judge, then after grave wisp we can interrupt with shield of faith, continue, then judge finally ends it."

The cast, from `packs/_source`: the Grave Wisp's **Dying Flare** (`npcs/grave-wisp.npc.json`: a Reaction, `reactionKind: "trigger"`, `moment: "selfDowned"`, 0R, traits Area, Power, **Save**; no Strike). Aveline's **Judge** (`pcs/aveline-level-1.pc.json`: `reactionUse: true`, `moment: "markedDown"`, `momentTarget: "pick"`, `marksTarget: true`) and **Shield of Faith** (`reaction: true`, `reactionKind: "interrupt"`, `moment: "strikeDamage"`, `momentRange: 5`, `momentMarked: "judge"`, `momentSplit: "halve"`, 1R). Say Sylwen stabs the wisp Aveline Judged and stays next to it.

What happens:

1. **Sylwen's damage is applied** (`damage.mjs` `applyToActor`). Before it lands, `damageMoment` (`damage.mjs:64`) and, since it would take the wisp to its Pool, `downMoment` (`damage.mjs:108`) look for Interrupts: none here. The damage is written.
2. **Two moments open, from two different places, neither waiting for the other:**
   - `landedMoment` (`damage.mjs:128`, `moment.mjs:1172-1190`) opens **"selfDowned"** for the wisp alone (`:1184`): one row, Dying Flare, answered by the GM. Hosted by the client that applied the damage.
   - the Down status is created on the wisp; `mark.mjs:261-273` (the active GM) ends Aveline's mark (`unsetFlag "quarry"`, `:272`), then calls `markedDownMoment` (`moment.mjs:1205-1219`): a second moment, one row, Judge, answered by Aveline's player. It also draws the sign "Mark fell · Judge (0R)?" over Aveline's token (`mark.mjs:273`).
3. **The panel shows "Reaction Stack · 2 Pending" with two blocks**, one per moment, each with its own base slab and its own foot. Which block is on top depends on which message was drawn first. Each has one row, so **neither ever shows Resolve and neither can be ordered against the other.** Dying Flare's slab reads "Target: Grave Wisp · Trigger" (its target is itself; the Area is not named).
4. **Whoever clicks first resolves first.** The GM clicks "Trigger Dying Flare": that moment resolves at once (`moment.mjs:581-583`). Aveline's player clicks "Trigger Judge": that one resolves at once too, whatever the other is doing. If she clicks first, "Which creature?" opens in her Situational tab while the Flare has not happened yet; if both click, the Flare's Save and her question run at the same time.
5. **Dying Flare runs** on the GM's client (`runHere`): the wisp's Save card is posted. The row is marked done when `useAction` returns (`moment.mjs:812-842`), which for a Save card is, as far as the code shows, before the targets have rolled and before any damage is applied. So the Flare's block closes; its damage comes later, from the Save card's buttons.
6. **The Flare's damage is applied to Sylwen.** `damageMoment` opens a new moment for Interrupts. **Shield of Faith is not offered**, for three separate reasons:
   - its moment is `strikeDamage`, which is only in the list when the damage comes from a [Strike] Action (`moment.mjs:1132`); Dying Flare is a [Save] Area, not a Strike. The card says the same: "would damage the target with a [Strike] Action";
   - `momentMarked: "judge"` needs the triggering creature to be the one Aveline Judged (`moment.mjs:461-465`), and the mark ended at step 2 when the wisp went Down (the card: Judged "ends only when the creature goes Down");
   - if it were offered and used, `resolveStack` would treat it as "the triggering creature dropped" (`sourceDown`, `moment.mjs:607`, `:628-634`, `:644`): the wisp is Down, so Shield of Faith would be "spent" (1 AP paid, nothing done) **and the held damage would be marked "never lands"** (`damage.mjs:67` zeroes it).
7. **Judge.** Read from the code, the Judge 0R row itself hits the same `sourceDown` check: `markedDownMoment` sets the moment's base face to the fallen wisp (`moment.mjs:1211`), the wisp is Down, so at `:628` the row takes the "spent" path, `runHere` returns at `:795-798` before the "Which creature?" branch at `:802-803`, and nothing is asked. v0.0.635's note says the 0R "wasn't offered after the Grave Wisp's Dying Flare" and fixed the sight check as "the likely reason"; this looks like a second cause, on Use instead of on the offer. Not tried in Foundry.
8. **The record:** the Flare's line "↳ Triggered: Grave Wisp · Dying Flare" is appended to Sylwen's damage card; Judge's moment is posted at the bottom of the chat as its own one-line Reactions card.

## 6. What would not work, or would confuse, in the example

| # | What | Why | Where |
|---|---|---|---|
| 1 | Dying Flare and Judge can't be ordered against each other | Two moments, two stacks; one row each, so no Resolve and no drag | `moment.mjs:1184`, `:1217`, `:581` |
| 2 | The order is "who clicks first" | One Use in a moment resolves at once | `moment.mjs:581-583` |
| 3 | Shield of Faith is not offered on the Flare's damage | Not a [Strike]; the Judged ended when the wisp went Down | `moment.mjs:1132`, `:461-465`; `mark.mjs:272`; the cards' own text |
| 4 | If offered, Shield of Faith would be spent and the damage cancelled | "The triggering creature dropped" is checked on a creature that is Down by design | `moment.mjs:607`, `:628-634`, `:644`; `damage.mjs:67` |
| 5 | Judge's 0R, once used, probably asks nothing | The same check, on the fallen creature as the moment's face | `moment.mjs:1211`, `:628`, `:795` |
| 6 | The Flare's row closes before its damage | The row ends when its card is posted, not when its damage is applied | `moment.mjs:812-842` |
| 7 | An Interrupt on a resolving Reaction is a second block, not "on top" | Nested moments are not linked | `stackpanel.mjs:9`, `:143` |
| 8 | Dying Flare needs a source to fire correctly | With no attacker (a Lingering), the moment's face is the wisp itself, Down: the Flare would be "spent" | `moment.mjs:1183`, `:628` |
| 9 | The numbers count from the bottom | "#1" is the triggering Action, "TOP · #3" resolves first | `stackpanel.mjs:102`, `:113`, `:149` |
| 10 | Two "Cancel" buttons, two base slabs, two timers | One block per moment | `stackpanel.mjs:135-154` |

Rows 3 to 5 and 8 are rule or code questions, not layout: the mockups draw Lucas's example as he described it and `notes.md` lists what each needs.

## 7. The book (Chapter 2, `book/rules-src/02-turns.md`)

- **The Start of the Encounter (`:26`):** each ability "waits in a stack, in the turn order. The GM can change that order [...] Then they resolve one at a time, in the stack's order".
- **Interrupts before Triggers (`:81`):** "every Interrupt resolves before any Trigger" on the same Action.
- **Several creatures reacting (`:84`):** "they all decide whether they will react before making any rolls. The creatures taking the Reactions decide the order; if they are opposed, the GM decides or asks for a simple Check [...] If the triggering creature becomes an invalid target after a creature reacts (such as being killed), the remaining creatures still lose the AP".
- **Reactions to Reactions (`:87`):** "The newest resolves first, whole; then the one it interrupted goes on, then the Action under both (the last one in is the first one out)."
- **The example (`:90`):** the Archer stabs a wisp, Dying Flare happens at that moment, before the Archer's Evade.

So the book already says what Lucas asks for: decide, order, then resolve one at a time; a Reaction to a Reaction goes on top. "Last in, first out" in the book is only about a Reaction to a Reaction. The code applies it to the order of the clicks on Use as well, which the book leaves to the reactors and the GM.
