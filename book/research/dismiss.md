# Dismissing spells & non-dismissible drawbacks in tactical TTRPGs

**Asked 2026-12-28** (Lucas, while designing Wall rules: planning a general `Dismiss` Basic Action plus a non-dismissible trait to allow stronger, more dangerous spells on the balance ruler).

**Evidence key:** `[read]` = primary rules text or local repo file opened in full; `[checked]` = cross-referenced from prior checked thread in `walls.md`; `[lead]` = search snippet only.

**2d12 baseline `[read]`:** `Held Magic` (`10-magic.md`) lets `[Woven]` and `[Sustained]` spells end on your turn for **0 AP**. Normal-duration spells (`Burning Ground`, `Rime Barrier`, `Flash Flood`, etc.) have no dismiss rule, though `Replacing an area` (`03-movement.md`) ends an earlier area on recast. 2d12 has no universal Ready/Delay action, `0 AP` actions are turn-locked (`02-turns.md`), and friendly-fire protection is already priced at `Overcast: Safe` (1 Surge).

## 1. How tactical TTRPGs handle dismissing

- **PF2e `[read]`:** Opt-in per spell (no `Dismissible` trait — buried in card text). `Dismiss` costs **1 Action** (`Concentrate`), no range/LoE check, ends entire effect. *Wall of Stone*, *Wall of Fire*, and *Wall of Force* are all non-dismissible.
- **D&D 4e `[read/lead]`:** Mostly **Minor Action** to dismiss, or stop sustaining.
- **D&D 5e (2024) `[lead]`:** **All** Time Span and Concentration spells are dismissible for **no action** (if not Incapacitated), no range/LoE check; *Instantaneous* spells (*Plant Growth*) are not.
- **Draw Steel `[read/lead]`:** Default **yes** (*"unless the ability says otherwise"*), **Free maneuver** on your turn.
- **Savage Worlds (SWADE) `[lead]`:** Default **yes** (*"unless a power says otherwise"*), **Free action**.
- **13th Age `[read/lead]`:** Summons dismiss as **Quick action**; Demonologist dismissing a demon in combat triggers a **control save** (risk of rogue demon).
- **D&D 3.5e / PF1e `[lead]`:** Opt-in `(D)` tag, **Standard Action** within range (widely disliked as too slow, spawning *Fleeting Spell*).

## 2. Most disliked mechanics & friction

1. **Non-dismissible party-trapping slogs (PF2e):** Sitting 10 rounds behind your own *Wall of Fire* (`1i2tmza` `[lead]`) or trapping allies behind *Wall of Stone* (`1vyupt6` `[checked]`).
2. **Hidden / inconsistent eligibility:** PF2e omitting a trait forces re-reading spell text; 5e's split between Concentration, Time Span, and Instantaneous trips players up.
3. **Too slow (3.5e Standard Action):** Almost never worth spending a full turn mid-fight.
4. **Range/LoE bookkeeping:** Tracking range/LoE just to drop your own spell adds friction with little payoff.

## 3. Tactical uses vs. munchkin abuse

- **Fun tactical uses:** Clearing a lane/fog right before an ally's turn, dropping a hazard once enemies flee so melee can advance, pivoting control zones.
- **Abuse 1 — Peekaboo / Yo-Yo toggling (biggest risk for 2d12):** If `Dismiss` is **0 AP on your turn**, a 4-AP caster can loop **`0 AP Dismiss -> 1 AP Attack -> 2 AP Recast Wall`** with 1 AP left over — one-way cover/LoE every round.
- **Abuse 2 — Off-turn dismissal:** Dropping fog/walls between turns (blocked in 2d12 by keeping `Dismiss` on your turn only).
- **Abuse 3 — Dropping bridges/floors under enemies:** Prevented by keeping solid-ground defaults on walls/platforms.

## 4. Non-dismissible as a balance-ruler lever

- **GURPS `Always On` (B110 `[read]`):** Formalizes "cannot turn off" as a cost discount (−10% cosmetic, −20% inconvenient, −40% dangerous to user) and **bans pairing it with `Selective Area`** so players can't take the discount and buy away friendly fire.
- **13th Age / SotDL / 5e `[read/lead]`:** Used on volatile summons (*Conjure Elemental*, flame genie, Demonologist) to keep risk real.
- **Takeaway for 2d12:** In a **2-round** fight pace, "non-dismissible" alone is a **small** drawback (~0.25–0.5 Surge equivalent — easy to aim away from allies on ranged blasts, and feels like slog on solid corridor walls). It earns a real ruler bump **only** on indiscriminate/contested hazards when **paired with no `Safe` Overcast** (mirroring GURPS banning `Always On` + `Selective Area`), with short durations (2–3 rounds) and clear counterplay so it never soft-locks allies.

## 5. Concrete recommendations for 2d12

1. **Universal `Dismiss` Basic Action (Chapter 6, `1 AP`, on your turn, `[Subtle]`):** Ends one ongoing spell or `[Magical]` effect you created (whole effect, no range/LoE check, no free hand or speech, requires not being Unconscious/Down). **1 AP** kills the 0-AP peekaboo wall loop cleanly while keeping `[Woven]`/`[Sustained]`'s 0-AP drop as a perk of Held Magic.
2. **Non-dismissible trait (`Unchecked` or `Fixed` in `07-traits.md`):** *"An **[Unchecked]** effect can't be ended with Dismiss; it lasts its full duration unless broken, replaced, or ended by another effect."* (Decide whether `Replacing an area` still replaces it.)
3. **Ruler pricing:** Minor guardrail alone; real power bump only when paired with **no `Safe`**.

## 6. Sources

- **Pathfinder 2e `[read]`:** Archives of Nethys — [Dismiss (Remaster)](https://2e.aonprd.com/Actions.aspx?ID=2311), [Dismissing](https://2e.aonprd.com/Rules.aspx?ID=2245), [Wall of Stone](https://2e.aonprd.com/Spells.aspx?ID=1751), [Wall of Fire](https://2e.aonprd.com/Spells.aspx?ID=1748).
- **D&D 4e / Draw Steel / 13th Age / GURPS `[read]`:** D&D4 Wiki — [Freezing cloud](https://dnd4.fandom.com/wiki/Freezing_cloud); Steel Compendium — [Wall of Fire](https://steelcompendium.io/v2/Browse/feature/ability/elementalist/level-3/wall-of-fire/); 13 Vaults — [Summoning Rules](https://www.13vaults.com/compendium/basic-rules/summoning-rules); GURPS Wiki — [Always On](https://gurps.fandom.com/wiki/Always_On_(limitation)).
- **D&D 5e / 2024, SWADE, SotDL, Lancer `[lead]`:** Roll20 — [Casting Spells (2024)](https://roll20.net/compendium/dnd5e/Rules:Casting%20Spells); [SWEX to SWADE](https://s3-us-west-2.amazonaws.com/peg-swade/SWEX_to_SWADE.pdf); [Lancer Hydra](https://omninet.fandom.com/wiki/Hydra); `r/Pathfinder2e` — [End a spell early?](https://www.reddit.com/r/Pathfinder2e/comments/1i2tmza/end_a_spell_early/), [An Entire Session of Wall of Stone](https://www.reddit.com/r/Pathfinder2e/comments/1vyupt6/an_entire_session_of_wall_of_stone/) `[checked]`.
