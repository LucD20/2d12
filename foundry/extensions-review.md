# The waiting extensions, reviewed (2026-12-30, on v0.1.35)

What the `effects-reviewer` agents found (stage A, `foundry/twod12/docs/EFFECTS-PROTOCOL.md` step 2), before anything is built. **Nothing here is approved.** Paths are under `foundry/twod12/module/`. "Ran" means tried headless by the reviewer; the rest was read in the code. Delete a section when it is built.

## 3. Crooked Step's toll: widen `toll`
- The `toll` rule does all of it but the price (`hooks.mjs tollFor`, `move.mjs tollAsk`, `tollFall`). Give it `dice`, `pool`, `subtype`, the keys `atMoment` damage uses; with `dice` there is no `ap` (`fxrules.mjs`: the normalizer writes `ap ?? 1` today). A damage price always asks, even with no AP left.
- If the damage puts them Down, the movement doesn't start.
- **Bug, checked:** an Evade never pays it (`move.mjs`, `kind !== "evade"`), and the book's "moving with an Action" includes Evade (Chapter 3). The Stumble's −1 Speed has the same gap.
- Merge: rolling a rule's damage and posting it is written twice (`automation.mjs applyAfterActionDamage`, `conditions.mjs bleedAtTurnEnd`). One helper for the three.
## 4. Opportunity Attack: one new chip option
- `@Use[Basic Attack|ap:0|mod:no]`: `src.attrMode = "none"` in `actions.mjs`, and `useAt` left out for an Action that writes [Mod]. `lessDamage` is the nearest: it would have to repeat which Modifier and Tiers have it.
- Nearby: the weapon's reach is checked only when the button is named "Weapon Attack" (`actions.mjs`, a name in the code); `pcsheet.mjs` still tests a Basic Action `opportunityAttack` that is gone. The card's "[Melee]" isn't enforced.
## 5. Thrill of the Kill: no new option
- The rule is right already. Only the window is missing: `hurtBy` (`damage.mjs`) keeps who, not when. Store the turn-cycle stamp `once.mjs` already has, and refresh it on each hit. "Since the start of your most recent turn" is the book's turn-cycle.
- Merge: `states.mjs` checks that the damage is of this encounter, `moment.mjs` doesn't. One reader.
## 6. Veiled Cast: three parts
- **"Circle X or lower":** a new fact `action:circle` (a number; `magic.mjs circleOf` counts it). X is the Effect's value: `{ atMost: ["action:circle", "@value"] }`. Every Counter needs the same fact.
- **X chosen on use:** one widening, for a Version's Surge and for `spends` ("spend any number of Fury").
- **The Bane on their Saves:** really missing: a caster's Boon gives a Save nothing (ran). A third value of `whoseRolls`: Saves against their Actions (`effects.mjs saveTurnAround`).
## 7. Walls: a Zone with one new row, `wall`
- The Zone keeps the time, the recast, Sustained and the terrain. The row stands one object on each square (`objects.mjs`), since one square breaks at a time and only tokens can be targeted. A Passable Wall is a Zone without the row. The Ice Pillar and the Stone Slab move onto it, and `@Place`'s `one:` and `eoe:` go.
- **New:** the area shape `wall` (square by square), the row `wall`, a row `saveToCross` (Veil Wall and Briar Snare), a chip `@Break` (Sundering Blow), `someoneEndsIt` for one square ("or 2 AP"). Later: `squares:"broken"`.
- **Exists:** Low's Medium Cover (`stats` `coverGiven`), Veil Wall's concealment (two `obscuringTerrain` rows), the times.
- **Bug, checked:** Resolve damage breaks a placed object (`damage.mjs`); the book says objects ignore it. **Likely bug, to see in Foundry:** the Ice Pillar's own four walls block Line of Effect to it (`cover.mjs wallBlocks`), so it can't be targeted. Both are fixes, not options.
- Order: the two bugs; Full Walls; Low, clearing, crashing through (Rime Barrier); `saveToCross`; `@Break`. Height by hand.
## 8. The smaller ones
- **Data only:** Heat Shimmer on Stand (`{ or: [{ not: "action:moved-user" }, "action:name:stand", "action:name:break-free"] }`; Stand ran). Brittle Frost's Overcast (the stretch's `gives` with `tiers: [2]`; ran).
- **A fix:** a Tier 2 copy of Frays of Sleep ends a Tier 1 copy that would last as long, and its Bane with it (ran). `effects.mjs covers` must not count a rule only one Tier has as covered. Anointed in Ash is fine (ran).
- **One fact widened:** the Metal Tag: `self:tag` beside `target:tag`, and one more term in `METAL`.
- **One rule widened:** Weapon Infusion's [Ranged]: `optional` on a `traits` change, as `distance` has; the same question answers both.
- **One option for two cards:** Hoarfrost's two damages and Smite's d8s: a `when` on a Version's damage part. Smite's count and its cap of 4 become a formula on the card (`@self.escalation` is the missing name), and `diceRule` keeps only `heat`. Hoarfrost needs `target:difficult-terrain` too.
- **One list for two:** `each` (Twin Sigils, Veil Wall) and Overreach are rows of the Overcast group in the roll window. Overreach is its own field (Eclipse cancels stretches, not Overreach), with a fact `action:overreached` for Unchecked Power. Foundry's cards don't show the Overreach line today.
- **Eclipse is four things:** the roll against the held Action's DC (`vs: "action"` is read, but gives 13); "you can Counter" (`action:circle`); the disruption (widen `disruptsMove` to a held Action); cancelled stretches by hand.
- **Hollow Siphon is three:** one stat for what a creature gains (Guard, healing; 0 is "can't heal"); `givesTo: "origin"` at `damage`; `oncePer: "round"` on `atMoment`.
- **A [Chain] of Attacks** (Arc Lightning): a third kind of link in `chainrun.mjs`. The largest of these.

## The order
1. The bugs, the data-only cards and the small widenings: 3, 4, 5, the Tier copy, Heat Shimmer, Brittle Frost, the Metal Tag, Weapon Infusion, the two object bugs.
2. `action:circle`, then Veiled Cast and Eclipse's DC.
3. The `when` on a damage part: Hoarfrost and Smite.
4. `each` and Overreach.
5. Hollow Siphon, then the [Chain] of Attacks.
6. Walls, a pack of its own.
