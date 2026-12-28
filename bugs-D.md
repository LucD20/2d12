# Bugs found by group D's tests

Each check named here is red on today's code. In a copy with only these three lines changed (module/split.mjs:34 or its reader, module/actions.mjs:1024,
module/mark.mjs:79), the red checks of all three tests turned green. Nothing in module/ was changed here.

## 1. Heat Haze's 0 AP never ends: `useAction` calls itself for ever
- Where: module/split.mjs:34 gives the view of a no-Area Version `noAreaAp: Number(ap)`, which is 0 for the 0 AP Version; module/actions.mjs:632 (and
  the roll window's path, near line 1351) asks `!item.noAreaAp`, which is true for 0 too, so the view is made again and `useAction` is called again.
  In the code since v0.0.870.
- What: Ragde's smoke is never put on nor taken off with the 0 AP. In Node the loop left no timer a chance to run, so in the browser it would keep the
  tab busy: I expect Foundry to freeze, but I saw only the headless loop.
- To see it: Ragde (level 1), Fire Gate, Heat Haze, 0 AP, press the button. Save the world first. Headless: w949-ragde-looks, "Heat Haze's 0 AP, used first,
  puts the smoke on him" and "on another creature's turn the 0 AP switches the smoke off...".
- How sure: high. Seen in two separate test benches (this group's, and _c-magic.mjs's).
- Behind it (seen only in the copy with the loop fixed): after the 0 AP, the 1 AP's window on the same turn warns "Used this turn". module/usage.mjs,
  the write of a use with keepFrequency, marks `turnUsed` as an Unfailing use does. The Expect only speaks of "Used this encounter".

## 2. The user of an Area is left out when another creature is in it too
- Where: module/actions.mjs:1024, the loop over several targets: `tk.id === selfToken?.id && !areaSet?.self` skips the user. `areaSet.self` is the
  Action's own setting; what the area bar decided ("You too", or a Burst's square on the user) isn't read.
- What: Kaela in her own Blood Bloom with an orc in it: both are targeted, only the orc is on the Save card. Ragde's Heat Haze with "You too" on and an orc
  in the area: the same. Alone in the area, each gets a row. Blood Bloom's card says "All creatures in the Area", and I found no exception for
  a Burst's user in the book's Chapter 3.
- To see it: place Blood Bloom so that it covers Kaela and an orc, and read the names on the card. Headless: fx10-own-fire "with an orc in it too..." and
  w949-ragde-looks "with "You too" on and an orc in the area too, each has a Save".
- How sure: high that it happens; that it isn't wanted, high for "You too", good for a Burst.

## 3. The Woven seal shows a generic icon, not the spell's picture
- Where: module/mark.mjs:79 takes the Effect's `img`; Borrowed Pace's Effects have icons/svg/wing.svg, while the spell's card has
  systems/twod12/icons/cards/borrowed-pace.svg. The comment above that line also says "wears its picture", the spell's.
- To see it: cast Borrowed Pace on an Ash Acolyte that gets a Tier 1 or 2, and look at Tirza's token: the seal has a wing. Headless: n974-woven-seal, "the
  seal has the spell's picture", for each Tier.
- How sure: medium. The code does what it was written to do; it is the picture that isn't the spell's. If the wing is fine for Lucas, the Expect is
  what should change.
