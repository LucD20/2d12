# Bugs found by group D's tests

**The certain ones are fixed in v0.1.24** (2026-12-28). The rest of this file is as it was found, on v0.1.23; the answers to "For Lucas to decide" are in its section.

Each check named under a number is red on today's code. In a copy with only those lines changed (the two readers of noAreaAp, module/actions.mjs:632 and 1351;
module/actions.mjs:1024), they turned green. Nothing in module/ was changed here.

## 1. Heat Haze's 0 AP never ends: `useAction` calls itself for ever
- Where: module/split.mjs:34 gives the view of a no-Area Version `noAreaAp: Number(ap)`, which is 0 for the 0 AP Version; module/actions.mjs:632 (and
  the roll window's path, near line 1351) asks `!item.noAreaAp`, which is true for 0 too, so the view is made again and `useAction` is called again.
  In the code since v0.0.870.
- What: Ragde's smoke is never put on nor taken off with the 0 AP. In Node the loop left no timer a chance to run, so in the browser it would keep the
  tab busy: I expect Foundry to freeze, but I saw only the headless loop.
- To see it: Ragde (level 1), Fire Gate, Heat Haze, 0 AP, press the button. Save the world first. Headless: w949-ragde-looks, "Heat Haze's 0 AP, used first,
  puts the smoke on him", "the 1 AP after that 0 AP..." and
  "on another creature's turn the 0 AP switches the smoke off...".
- How sure: high. Seen in two separate test benches (this group's, and _c-magic.mjs's).
- Behind it, the 1 AP on the same turn warns "Used this turn": see "For Lucas to decide", A.

## 2. The user of an Area is left out when another creature is in it too
- Where: module/actions.mjs:1024, the loop over several targets: `tk.id === selfToken?.id && !areaSet?.self` skips the user. `areaSet.self` is the
  Action's own setting; what the area bar decided ("You too", or a Burst's square on the user) isn't read.
- What: Kaela in her own Blood Bloom with an orc in it: both are targeted, only the orc is on the Save card. Ragde's Heat Haze with "You too" on and an orc
  in the area: the same. Alone in the area, each gets a row. Blood Bloom's card says "All creatures in the Area", and I found no exception for
  a Burst's user in the book's Chapter 3.
- To see it: place Blood Bloom so that it covers Kaela and an orc, and read the names on the card. Headless: fx10-own-fire "with an orc in it too..." and
  w949-ragde-looks "with "You too" on and an orc in the area too, each has a Save".
- How sure: high that it happens; that it isn't wanted, high for "You too", good for a Burst.

## For Lucas to decide

**Lucas answered on 2026-12-28 (branch `pack-answers-13`, v0.1.25):** A, both uses may come on one turn, with no warning; B, the seal wears the spell's own picture.
No red check: the tests print what the system does today.

### A. After Heat Haze's 0 AP, the 1 AP on the same turn warns "Used this turn"
- Today: it can't be seen until bug 1 is fixed. In a copy with only bug 1 fixed, w949-ragde-looks prints it: the 1 AP's window, right after the 0 AP, warns "Used this turn".
- Where: module/usage.mjs:207, the write of a use that keeps its Frequency (the 0 AP's noFrequency, v0.0.872) marks `turnUsed` as an Unfailing use does; line 131 reads it.
- The question: the card says the 0 AP "doesn't spend the Encounter use". May he also use the 1 AP on the same turn? If so the warning is a bug, to fix with bug 1.

### B. The Woven seal shows a generic wing, not the spell's picture
- Today: module/mark.mjs:79 takes the Effect's `img`; Borrowed Pace's Effects have icons/svg/wing.svg, while the spell's card has
  systems/twod12/icons/cards/borrowed-pace.svg. The comment above that line says "wears its picture", the spell's. It has been so since v0.0.974, the seal's own version.
- To see it: cast Borrowed Pace on an Ash Acolyte that gets a Tier 1 or 2, and look at Tirza's token: the seal has a wing. Headless: n974-woven-seal prints both paths.
- The question: should the seal wear the spell's own picture, as the Expect says, or is the wing fine (then the Expect changes)?
