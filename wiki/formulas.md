# Numbers that depend on a creature

Where a field says it takes a formula, you can write names in it.

- **`@origin.`** reads the creature that gave the Effect: `2 + @origin.pow`.
- **`@target.`** reads the creature it is on: `floor(@target.body / 2)`.
- **`@value`** is the Effect's own value.
- The names: `pow`, `wpn` and `sig` (the Power, Arms and Signature Modifiers), `body`, `mind`, `appeal`, `instinct`, `level`, `stage`, `speed`, `escalation` (a card's [E]).
- **`1dE`**, where the field asks for dice, is the Escalation die of the creature that gave the Effect.
- `min( )`, `max( )`, `floor( )`, `ceil( )` and + − × ÷ work. Dice work only where the field asks for dice.

---

[Wiki home](README.md) · Previous: [Which rule does it](which-rule.md) · Next: [When it does nothing](troubleshooting.md)
