# The trigger stack: three ideas (2026-12-03)

Lucas: "The trigger stack should work like initiative, where you decide the order, then the GM clicks to resolve, in the order, like stacking from MTG. The trigger window is very large and could use tidying up and we can do this combat: Kill grave wisp, trigger judge, then after grave wisp we can interrupt with shield of faith, continue, then judge finally ends it."

- `current.md`: how the Reactions stack works today, read from the code (v0.0.635), and how his example runs today.
- `index.html`: today's panel and three ideas, each drawn through his example as frames, dark and light. Self-contained but for the two fonts.

Nothing is built. Mockups only.

## What all three change (the principle)

1. **One stack per event.** Everything one event triggers is one list. Today each moment is its own stack: the wisp's Dying Flare (`selfDowned`) and Judge's 0R (`markedDown`) are two blocks that can't be ordered against each other and each resolve on the click.
2. **Numbered 1, 2, 3 from the first to resolve**, as the turn order and the start-of-the-encounter card. Today "#1" is the triggering Action and "TOP · #3" resolves first.
3. **The GM drags, then clicks Resolve.** Resolve runs the list one Reaction at a time, waiting for each, and stops by itself only for an Interrupt.
4. **An Interrupt goes on top of the Reaction it answers**: shown under (or in front of) that Reaction with the damage it holds; it resolves first, whole, then that Reaction goes on, then the next number. This is the book's "Reactions to Reactions" (Chapter 2).
5. **Tidy:** the triggering event is a line of text, a Reaction is one line, no "Queued", no "LIFO", no chips, no slabs with their own borders. Color only for a meaning (a face's side, a damage's pool, the gold line on what is resolving, the filled button for the thing to click).
6. **The record** is a few lines under the card that triggered it (today's "Triggered" lines), numbered, the Interrupt indented.

## The ideas

Sizes measured on the page, each at its tallest state in the example. Today's panel for the same fight: 340 × 481 px.

### A. The order list (Claude's pick): 340 × 185 px, 38% of today's area

The floating panel kept, in the same place and at the same width, redrawn as a list in the start card's manner. **Flow:** everyone answers first (Use / Pass on their own rows; the GM on every row), then numbers and grips appear, the GM drags and clicks Resolve. An Interrupt is indented under the row it answers, with "Sylwen would take 8 [R]" above it.

- Changes: one stack per event; the order; Resolve; the nesting; the look. Where it lives and who answers stay as today.
- For: the smallest change to learn and to build (`stackpanel.mjs` redrawn; the map overlay, the drag and the socket stay). The nesting reads at a glance. It follows the book's "they all decide whether they will react before making any rolls".
- Against: it still floats over the map (it can be dragged, as today).

### B. The strip: up to 867 × 59 px, 31% of today's area

A bar over the HUD in the HUD's table look, read left to right like the turn order's carousel: the event, the Reactions in the order they resolve, Resolve at the right end. The same flow as A. An Interrupt's cell opens in front of the Reaction it answers.

- Changes: the same as A, and the place and the shape.
- For: the least height, and it sits where the eyes already are in a fight. It reads like initiative.
- Against: it grows sideways: each Reaction is about 190 px, so five or six Reactions (a movement past several enemies) need a second line or a scroll. Two levels of Interrupt are hard to read in one row. It shares the place of the pick bar, which a Reaction's own choice ("Which creature?") may need at the same moment.

### C. The chat card, in the start card's flow: 300 × 232 px, 43% of today's area

No floating window: a card in the chat, the start-of-the-encounter card's twin. **It also changes the flow to that card's:** the Reactions are listed at once in the turn order, the GM orders them and clicks Resolve, and each is asked at its turn (Use / Skip in its creature's Situational tab, as Judge's question is today). Only an Interrupt is asked at once, because a damage waits on it. When done, the same card folds into its own record.

- Changes: the same as A, and the place, and when a creature decides.
- For: one family with the start card; one round of clicks fewer; it literally is "decide the order, then the GM clicks to resolve".
- Against: **a creature decides after seeing what resolved before it**, which the book forbids today ("You must decide to react before making the rolls"): it needs a rule change, Lucas's call. The chat scrolls and can be closed, and the live card was moved out of the chat into the panel in the UI overhaul, so this goes back on that.

## Recommendation

**A.** It gives everything he asked for (decide, order, Resolve, an Interrupt on top, then on) in the least space that still shows the nesting clearly, with no rule change and the least new code. Take from C its record (the folded lines) and, if he wants the start card's flow, that is open question 2, which A can follow too. B is worth a second look only if he wants the map free at any price.

## Open questions, each with a default

1. **Shield of Faith on the Dying Flare.** By the cards it can't be used there: Shield of Faith answers a [Strike] Action and Dying Flare is a [Save] Area; and the Judged ends when the wisp goes Down, so the wisp is no longer "the creature you Judged". Is the example meant as a rule (Shield of Faith answers any damage from the Judged creature; the Judged lasts until the things its fall triggered are resolved), or only as a picture of an Interrupt on a Reaction? **Default: a picture.** The cards stay; the mockups keep his example; the build is tested with a pair the cards allow (a Judged orc's Blood for Blood strike, interrupted by Shield of Faith).
2. **When does a creature decide?** All at once before anything resolves (A, B; the book today), or each at its turn (C; the start card's way)? **Default: all at once**, as the book says.
3. **The order before the GM touches it.** Today: the last one used resolves first. The start card: the turn order. **Default: the turn order** (Interrupts still before Triggers, as the book says), then the GM drags.
4. **One Reaction used, nobody else waiting: still a click on Resolve?** Today it resolves at once. **Default: at once**; Resolve appears with two or more, as today. It saves a click on most Reactions.
5. **One click for the whole list, or one per Reaction?** **Default: one click**; it runs the list and stops only for an Interrupt (the start card does this too). The GM's Skip passes the row being resolved.
6. **May the GM put a Trigger before an Interrupt?** Today no, and the book says no. **Default: no.** The list shows the Interrupts first and a drag never crosses the line.
7. **Who orders?** The book: "The creatures taking the Reactions decide the order; if they are opposed, the GM decides". **Default: only the GM drags** (the players say it aloud), as today and on the start card.
8. **The timer.** Off by default today. **Default: unchanged**; when on, it shows as plain numbers in the header (no pill), a click pauses it, and it only skips the unanswered rows: it no longer resolves the stack without Resolve.
9. **A passed row.** **Default: it stays in the list, dimmed, without a number**, until the stack resolves, so everyone sees who passed.
10. **"The triggering creature dropped" (the Reaction is spent, a held damage never lands).** Today this is checked against whoever is the moment's face, which is wrong when the moment is about a creature that is Down by design (see below). **Default: it applies only to a Reaction aimed at the triggering creature of an Action that creature is still making**, never to `selfDowned` or `markedDown`.

## Found while reading (code, not layout)

Read from the code, not tried in Foundry. Details and lines in `current.md`, sections 5 and 6.

- **Judge's 0R probably asks nothing once used.** `markedDownMoment` makes the fallen creature the moment's face; `resolveStack` then sees "the triggering creature is Down" and takes the "spent" path, which returns before "Which creature?" (`moment.mjs:1211`, `:628`, `:795`). v0.0.635 fixed the offer (the sight check); this is on Use.
- **Dying Flare with no attacker** (the wisp falls to a Lingering) would be "spent" the same way (`moment.mjs:1183`, `:628`).
- **An Interrupt on the Flare's damage would cancel that damage** for the same reason (`moment.mjs:644`, `damage.mjs:67`), if one were ever offered.
- **A Reaction's row ends when its card is posted**, not when its damage is applied (`moment.mjs:812-842`), so "then the stack goes on" needs the row to wait for its damage.

## What a build would touch (for the plan, not decided)

`moment.mjs` (one stack per event: the moments one event opens join one state; the default order; nested moments linked to the row that brought them; the "dropped" check), `stackpanel.mjs` and `styles/stack.css` (the window), `rxoverlay.mjs` (the pins' numbers follow 1, 2, 3), `mark.mjs` (Judge's moment joins the event's stack), tests t336 and the moment tests. The book needs no change for A or B; C needs Chapter 2's "decide before the rolls" rewritten.
