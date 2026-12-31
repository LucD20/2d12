# The options of the Effects system, and why each new one exists

Every option added after v0.1.31 has a row here before its commit: a rule's key or value, a condition, a moment, an ending, a chip's option, an Action's field. **`tools/tests/t769.mjs` collects them from the code and the cards and fails on one with no row.** The older ones are in `foundry/twod12/tools/tests/options-known.json`, frozen: never add to it.

- **Nearest** names what exists and comes closest, in backticks as the test writes it. If you can't say why it isn't enough, use it.
- **Used by** names the cards. One card alone: say who else could.
- **Review** is the verdict of the `effects-reviewer` agent (`.claude/agents/effects-reviewer.md`), or "Lucas" with the date when Lucas decided it.
- An option that is deleted loses its row.

| Option | Since | Nearest | Why that isn't enough | Used by | Review |
|---|---|---|---|---|---|
| `action heldLess`, `stretch heldLess` | v0.1.32, v0.1.34 | `held halve` | A half can't say "5 less". `lessDamage` on a `rolls` rule changes the roller's dice, not one held damage. The stretch's is the same option with the stretch chosen. It replaced `@Reduce`. | Stone Aegis, Death's Reprieve, Bear the Blow, Interpose, Hearth's Warmth | Lucas 2026-12-30; audit: keep |
| `action takesTarget` | v0.1.34 | `held shareHalf` | A share moves damage after the roll. This moves the roll itself: it is made against the Reaction's user. `reactsTo` only says whom the Reaction affects. | Interpose; any guardian who steps in front | Lucas 2026-12-30; audit: keep |
| `ending answeredActionOver` | v0.1.34 | `ending duration` | A duration ends with a turn or a round. This ends with the Action the Reaction answered, which is another creature's. | Stone Aegis; any Reaction that lasts for one Action | Lucas 2026-12-30; audit: keep |
| `fact target:solid-ground` | v0.1.34 | `fact target:condition` | Solid ground is the map's: no Condition says it, and a creature can fly with none. | Stone Aegis, Root Anchor, Earth spells | Lucas 2026-12-30; audit: keep |
| `chip @Swap` | v0.1.33 | `chip @Move` | A Move pays squares and stops at a creature. A swap moves two creatures at once, each into the other's space. | Interpose; any card that trades places | Lucas 2026-12-30; audit: keep |
| `chip @Condition\|down:` | v0.1.35 | `chip @Condition\|on:` | `on:` asks the roll's result; a Reaction has no roll. This asks how the target is once the held damage landed. It replaced `keptUpGives`. | Death's Reprieve; the `down:yes` side is older | Lucas 2026-12-30; audit: keep |
| `moment actionUse:raisesEscalation` | v0.1.35 | `moment stateChange:raisesEscalation` | The same result at one more moment: after your own Action, whatever became of its targets. | Unchecked Power, Gates Thrown Wide | Lucas 2026-12-30: approved |
| `fact action:overcast` | v0.1.35 | `fact action:paid` | Overcast is paid in Surge, and the AP paid doesn't change. | Unchecked Power; any card about Overcasting | Lucas 2026-12-30: approved |
| `fact action:damaged`, `fact action:affected` | v0.1.35 | `fact action:targets` | Targets are whom you aimed at. These count the enemies it damaged, or damaged, moved or gave a Condition to, as each lands. Two facts because the cards say two different things. | Unchecked Power (damaged), Gates Thrown Wide (affected) | Lucas 2026-12-30: approved |
| `rule changesAction.dice`, `rule changesAction.pool`, `rule changesAction.subtype` | v0.1.36 | `rule changesAction.ap` | A toll cost AP only; this card's price is damage. The keys are the names `atMoment` damage already uses, and the same code rolls both. `atMoment` alone can't offer the choice, or hold the movement until it is made. | Crooked Step; any curse or hazard paid to move | stage A: extend the toll; stage B: keep |
| `value changesAction.what=evadeSquares` | v0.1.36 | `rule stats.amount` | An Evade doesn't use the Speed, so a Speed penalty never reached it. Older than the list; new here: a negative number, and its first card. | Crooked Step (Tier 3); any slow | stage A: extend, no new key; stage B: keep |
| `fact self:tag` | v0.1.36 | `fact target:tag` | A Weakness is read with nobody acting, so the creature that has it is only `self`. Same family, one more subject. | Brittle Frost; any rule about Undead, Metal or Construct creatures | stage A and B: keep |
| `chip @Use\|mod:` | v0.1.36 | `chip @Use\|ap:` | The attack is the creature's own, so its card can't lose its [Mod]; only this use does. An Effect would have to come and go around each use. | Opportunity Attack; any off-hand or extra attack | stage A: on the chip; stage B: keep |
| `rule changesAction.optional` | v0.1.36 | `rule changesAction.gains` | Those always change the Action; the card says "if you do". The key is older, for `distance` only: now the same question carries the traits too. | Weapon Infusion (Thrown); any form chosen at each use | stage A: extend; stage B: keep |
