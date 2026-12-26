# Homebrew wiki

How to make your own Effects, Actions and Features for 2d12 in Foundry, without code. The words in **bold** are the ones on Foundry's sheets. What a Boon is or how a Save works is in the rulebook.

| Page | What is in it |
|---|---|
| [The parts of a rule](rules.md) | How the **Rules** list on a sheet works |
| [Your first kit, step by step](first-kit.md) | A GM makes a frost mage's kit in nine steps |
| [Which rule does it](which-rule.md) | "I want..." and the kind of rule that does it |
| [Numbers that depend on a creature](formulas.md) | Formulas, and the names they read |
| [When it does nothing](troubleshooting.md) | What to check, in order |
| [What has no rule yet](limits.md) | What Foundry can't do by itself yet |
| [The kit as text](kit-text.md) | Every piece of the frost kit, to paste into **{ }** |
| [The recipes](../foundry/effects-recipes.md) | 34 more working examples |

A test (t760) plays the frost kit on the system's code at every version. The pages were not tried in Foundry itself.

## Where an idea goes

Say the idea in one sentence first. The sentence tells you which item to make.

| The sentence starts with | Make | Example |
|---|---|---|
| "The target is..." or "for 2 rounds, they..." | an **Effect** | They are slower and take more Cold damage |
| "You attack...", "you spend 2 AP to..." | an **Action** | A spike of ice |
| "You always...", "when you..., you..." | a **Feature** (or a Talent) | Each time you use a [Power] Action, you gain 1 Frost |
| "While you wear it..." | the **Armor**, **Weapon** or **Gear** itself | A ring that warms you |
| "The ground there..." | an **Effect** set to **On the map (a Zone)** | Ice on the floor |
| "Creatures near you..." | a **Feature** or an **Effect** with an Aura | Cold air around you |

An Action never holds what it does to others for a while. That goes on an Effect, and the Action gives the Effect.
