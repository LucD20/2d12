# The waiting extensions, reviewed (2026-12-30, on v0.1.35; group 1 built in v0.1.36)

What the `effects-reviewer` agents found (stage A, `foundry/twod12/docs/EFFECTS-PROTOCOL.md` step 2), before anything is built. **Nothing here is approved.** Paths are under `foundry/twod12/module/`. "Ran" means tried headless by the reviewer; the rest was read in the code. Delete a section when it is built.

## 6. Veiled Cast: three parts
- **"Circle X or lower":** a new fact `action:circle` (a number; `magic.mjs circleOf` counts it). X is the Effect's value: `{ atMost: ["action:circle", "@value"] }`. Every Counter needs the same fact.
- **X chosen on use:** one widening, for a Version's Surge and for `spends` ("spend any number of Fury").
- **The Bane on their Saves:** really missing: a caster's Boon gives a Save nothing (ran). A third value of `whoseRolls`: Saves against their Actions (`effects.mjs saveTurnAround`).
## 7. Walls: a Zone with one new row, `wall`
- The Zone keeps the time, the recast, Sustained and the terrain. The row stands one object on each square (`objects.mjs`), since one square breaks at a time and only tokens can be targeted. A Passable Wall is a Zone without the row. The Ice Pillar and the Stone Slab move onto it, and `@Place`'s `one:` and `eoe:` go.
- **New:** the area shape `wall` (square by square), the row `wall`, a row `saveToCross` (Veil Wall and Briar Snare), a chip `@Break` (Sundering Blow), `someoneEndsIt` for one square ("or 2 AP"). Later: `squares:"broken"`.
- **Exists:** Low's Medium Cover (`stats` `coverGiven`), Veil Wall's concealment (two `obscuringTerrain` rows), the times.
- Order: Full Walls; Low, clearing, crashing through (Rime Barrier); `saveToCross`; `@Break`. Height by hand.
## 8. The smaller ones
- **One option for two cards:** Hoarfrost's two damages and Smite's d8s: a `when` on a Version's damage part. Smite's count and its cap of 4 become a formula on the card (`@self.escalation` is the missing name), and `diceRule` keeps only `heat`. Hoarfrost needs `target:difficult-terrain` too.
- **One list for two:** `each` (Twin Sigils, Veil Wall) and Overreach are rows of the Overcast group in the roll window. Overreach is its own field (Eclipse cancels stretches, not Overreach), with a fact `action:overreached` for Unchecked Power. Foundry's cards don't show the Overreach line today.
- **Eclipse is four things:** the roll against the held Action's DC (`vs: "action"` is read, but gives 13); "you can Counter" (`action:circle`); the disruption (widen `disruptsMove` to a held Action); cancelled stretches by hand.
- **Hollow Siphon is three:** one stat for what a creature gains (Guard, healing; 0 is "can't heal"); `givesTo: "origin"` at `damage`; `oncePer: "round"` on `atMoment`.
- **A [Chain] of Attacks** (Arc Lightning): a third kind of link in `chainrun.mjs`. The largest of these.

## The order
1. `action:circle`, then Veiled Cast and Eclipse's DC.
2. The `when` on a damage part: Hoarfrost and Smite.
3. `each` and Overreach.
4. Hollow Siphon, then the [Chain] of Attacks.
5. Walls, a pack of its own.
