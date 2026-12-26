# The Down window (mockup)

Lucas: "The Keep Fighting/Collapse window needs a bit of enhancement." Nothing in `foundry/twod12` changed. `node build.mjs` rebuilds `index.html` and the PNGs with the live stylesheets; `keep-fighting.css` is the proposed CSS alone.

- **A, side by side (recommended):** Fighting and Unconscious in two columns, one line for each moment, each button under its column. It puts the two answers to each question on one line, and the three smaller questions fit the same columns.
- **B, two rows:** today's compact window with the head and three lines under each choice. The smallest change; the two choices must be compared from memory.
- **C, the chances:** each Check as its Tiers, as wide as its chance. It shows the risk best, but it is the busiest, and the smaller questions have no Tiers to draw.

The head is shared: portrait, name, Dying or Shattered, total damage / Health Pool, the damage to remove to get up, and a bar (Vigor, Resolve, a mark at the Health Pool).

## To decide

1. A, B or C?
2. Closing today's window with the × collapses the character (`ask()` returns the last option). The mockup draws no ×. Should Escape and × do nothing until the player answers?
3. C shows percentages. Should every player see them, or only Designer mode?

## Not true to the real thing

- The numbers are invented; the Table's results are the book's placeholders ("something moderate").
- The window's frame is a stand-in for Foundry's. Foundry was not run.
- "Slowed 1" is for a character with no other Slowed; the real window would write the actual value (at most 3).
