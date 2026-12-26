# P1b: the Check window against several creatures (mockups, 2026-12-16)

Nothing is built. Plan: `archive/foundry-plans/p1b-plan.md` (2.1; Lucas, 2026-12-15: "two mockups at least"). The state: a chip's Check (`@Check[appeal|vs:mind]`) with 2 or more creatures targeted. One roll; each creature its own DC, lines, Favored / Doomed and Tier.

The example (both pages): Tobin (level 1, Appeal +2, Exhausted 1: 1 Bane, shared) against the Orc Warrior (Mind DC 13, 2 Banes on rolls against it), the Goblin Sneak (Mind DC 12, Vulnerable 1: 1 Boon) and the Ogre Chieftain (Mind DC 15, rolls against it Doomed). The Effects' names (Stone Mind, Dread Mantle) and Tobin's +2 are invented for the picture.

- `A.html`: the roll dialog's pattern. "The roll", "Each target" (a block a creature), the result box (a sum row and a Tier bar a creature). Shown as it opens (960 px) and with the creatures' blocks folded (708 px). No new CSS: every part is drawn by `rolldlg.mjs` (`ledger`, `lineHtml`, `addRowHtml`, `resultHtml`; `rd-grp`, `rd-gsub`, `rd-line`, `rd-res`, `rd-rline`, `rd-who`, `rd-sum`, `rd-ladder`).
- `B.html`: one row a creature in place of "Each target" + the result box: name, its own lines as words, its DC, its ×, then its total and the short Tier bar; a click on a name opens its add row and lines. Shown closed (517 px) and with one row open. Reuses `rd-cimg`, `rd-amt`, `rd-cx`, `rd-ladder short` (`ladderHtml`), `addRowHtml`, `lineHtml`; new: about 20 `ckm-*` rules (in the page's style block) and a function in place of `resultHtml`.
- Both: the card part and the bar are `checkwindow.mjs checkRollHtml`'s; no DC field, no Routine button; the bar reads "3d12, one roll for 3 creatures"; Target reads the targets again.

Files: `build.mjs` (`node foundry/mockups/p1b-check-window/build.mjs` writes both pages from the system's own `rolldlg.mjs`), `page.css` (the window frame's stand-in and the page). The pages load the system's stylesheets from `../../twod12/styles/`.

What the picture assumes of the build: the ledger leaves out "The damage" and "The targets' Defenses" for a Check (`ledgerHtml` draws them for every roll today); the sum row writes "vs Mind DC 13" (`sumTerms` would write "vs 13 Mind DC" today).
