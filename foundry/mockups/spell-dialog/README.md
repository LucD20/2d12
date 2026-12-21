# The roll dialog for a spell, and the HUD's Spells tab: the mockups

Lucas, 2026-12-21: "We need to make a more enhanced roll dialog screen for spells. I havent tested any Overcast yet because of it." and
"A new HUD Tab, called "Spells", sorting spells by Path or School you have access to." On Overcast at rank 1: "No, wait for ranks", so the
book's rule stands (Chapter 10, Overcast) and every stretch is off at Stage 0.
**Mockups only: nothing in `foundry/twod12/` or `book/` changed.** Open each file in a browser (self-contained; a Dark / light button at the top right).

- `spell-roll-dialog.html`: Tirza casts Frays of Sleep at an Ash Acolyte. Two options, each in two states: Stage 0 (rank 1, every stretch off
  with its reason) and a pretend rank 2 (Astral 2, Thaumaturgy 2, Surge 4; the toggles work, the Surge total and the Use button follow).
  - **Option A, an Overcast group:** a folded group above "Your side", one row a stretch (a box, what it changes in words, its price), a sum line. The card stays as printed. Taller.
  - **Option B, a strip in the card:** one row of buttons in the card with the Surge squares; the card's own lines change (Distance 6 → 8 sq., 2 → 3 rounds). Shorter, less to read, but the reason for an off stretch is one line and a hover.
- `hud-spells-tab.html`: the bar with a fifth tab, Spells, after Actions; Tirza and Ragde. Markers on a line: Innate, the Surge cost, "Oc" (the card has an Overcast line; dashed while no stretch is open).
  - **Option A, by Path** (the School a quiet word on the line). Tirza: one group. Ragde: two.
  - **Option B, by School** (the Path a quiet word on the line). Tirza: three groups. Ragde: one.

## Lucas's questions

1. The dialog: A (a group, everything in words) or B (a strip, the card rewrites itself)?
2. The Spells tab: by Path, by School, or by whichever the character has more of (Witch: School; Kineticist: Path)?
3. Do spells leave the Actions tab once they have their own, or show in both?

Not decided by the book, guessed here: Echo adds its round to every duration on the card (Tier 2's 1 round and Exhausted 1 too); a casting
can hold every stretch it can pay for; "No Evade" is only this mockup's short name for Frays of Sleep's own stretch.
