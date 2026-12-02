# I9: a card with several Versions, on every surface (playtest 24)

**Why:** Lucas, 2026-12-02: "the new layout doesnt have 2 AP layouts yet right? This will need a mockup". Class charter rule 10 (any number of Versions; each AP past the first adds at most half by numbers, the rest a different effect) makes such cards common: Smite, Binding Light, Quick Shots, Burning Ground, Lay On Hands.

**The page:** `index.html` (one file, dark by default, a Light switch; the roll dialogs are live: click a Version). Static; nothing is built. The looks are the system's own rules copied (`tokens.css`; the Action card from `items-dialogs.css` section 6; the HUD's line and stamps from `hud.css`; the roll dialog's `.rd-vers`; the chat card drawn short).

**The examples:** Smite 2 / 3 AP (paladin-redesign.md, decision 3b), Burning Ground 2 / 3 AP (sorcerer-redesign.md, S23 to S26: 2 + 1d6! Fi, Overcast Carry, Echo, Safe, +1 Surge Lingering), Lay On Hands 1 / 2 AP (stage0/paladin.json).

## What is already there (checked in the code)

- The card model already prints a block a Version under its cost (`cardmodel.mjs`, `actioncard.mjs` `.st-b` / `.st-bh`), the HUD shows one stamp a Version on hover and "2/3" at rest (`hudview.mjs`), the roll dialog has one button a cost (`rolldlg.mjs` `.rd-vers`). So "every Version in full" works today; what has no layout is a Version that writes only what it adds.
- The Structure (card-structure.md, part 3, 2026-11-16) decided **in full** and retired "As X AP". The 2026-12-02 records write "3 AP: as the 2 AP Version, with…". The two disagree; this mockup is that decision.
- The bar: the Structure and the book's files say "1 or 2 AP"; Foundry's model joins with a slash ("2 / 3 AP").

## The options

**A. Every Version in full.** The Structure as decided. Card: a block a cost, every line written; a value that changes sits on the heading ("3 AP · Area: 2 Burst"). Chat: the head's cost is the Version used. HUD: today's stamps on hover. Roll dialog: today's cost buttons. Smite's card is 489 px (its Tiers twice); the reader finds the difference by comparing two blocks. Nothing to build.

**B. What it adds, everywhere.** The cheapest Version in full; each costlier one "As the N AP Version, with…" and its own lines. Smite's card is 390 px, and the difference is the text. Chat: a line in the AP's color repeats the Version's sentence. HUD: one click target, then the HUD's question slot asks which Version (each with what it adds). Roll dialog: the Versions as rows with what they add. Costs: the reader adds up the costlier Version's Tiers ("1 more Smite die on every Tier" over Tier 3's own "1 more Smite die"), at the table too, and the HUD takes two clicks for every use.

**C. The Tiers are never written twice; a chosen Version reads whole (recommended).**
- **On the card, one rule:** a Version with the same roll and Tiers as a cheaper one writes what it adds (Smite, Binding Light); a card with no Tiers writes each Version in full, since that is one line (Lay On Hands, Burning Ground).
- **On the screen:** wherever a Version has been chosen (the roll dialog, the chat card), Foundry prints that Version resolved (Tier 2: [V] 1[W] + [Mod] + your Smite dice + 1 more Smite die), with what the extra AP added underlined in the AP's color.
- **HUD:** the cost hint becomes the buttons: one small square a Version, always shown, one click, the unpayable one dashed.
- **Roll dialog:** today's cost buttons; the card under them is the chosen Version resolved; the Roll button says the cost ("Roll · 3 AP").

## Recommendation: C, and why

1. **Least ambiguity where it is played.** At the table the Version is always chosen in Foundry, and there C never asks anyone to add a sentence to a Tier line: the dialog and the chat write the result.
2. **The card shows the decision.** Rule 10 makes a costlier Version "the cheaper one plus something"; "As the 2 AP Version, with…" is that sentence, and it is how Lucas wrote the three new Versions himself.
3. **It keeps his earlier ask.** Lay On Hands stays in full (he asked for the full line there on 2026-11-16); in full it is no longer than the other writing (249 against 235 px).
4. **It scales.** A third Version adds a short block, not a third Tier table.
5. **One click from the HUD.** With "Skip roll dialog" on, the HUD's button is the only place the Version is chosen, so a button a Version is safer than a question after the click.

**Its cost, plainly:** a card that writes "what it adds" must carry the resolved lines too (Foundry needs them anyway to roll: the card files' `foundry.version.tiers`). Two writings of one Version can drift apart; nothing checks one against the other but a reader. And on paper (the book) the costlier Version of a card with Tiers is still added up by the reader.

**The bar: "2 or 3 AP"** (with three: "1, 2 or 3 AP") on every card; the slash only in the HUD's narrow hint if A's or B's HUD is kept. A dash reads as a range.

## Words that are mine, not the records' (marked † on the page)

- Smite's 3 AP Version in full: "Tier 1: Your Smite dice + 1 more Smite die." / "Tier 2: … + 1 more Smite die." / "Tier 3: … + 2 more Smite dice." and "Special: The more Smite dice are on top of the 4." (the record's "(on top of the 4)" needs a home once the sentence is expanded).
- Burning Ground's 3 AP Effect in full (the 2 AP sentence, then "The Area is also Difficult Terrain for every creature while it burns."), and its other writing "As the 2 AP Version, and the Area is also Difficult Terrain…"; "2 Burst" sits on the heading, as the Structure says.
- Lay On Hands' 2 AP as "As the 1 AP Version, and the target can use 1 Rally Point."
- Under a heading the record's "3 AP: as the 2 AP Version" starts with a capital.

## Assumptions

- The current built look (Direction 3's `--ui-*` tokens, the Tier ticks on the card) is drawn, not STYLE-3's earlier palette.
- Afterglow is a labeled line of its own (as "Smite dice" is), not "Effect".
- Burning Ground's Special and Overcast are written once, after the blocks (where the model puts `special` and `after`).
- The chat cards are simplified (no dice breakdown, no damage card); the Apply / Damage buttons stand for today's.
- On the HUD page the three cards share one panel only to show the three cases; glossary underlines and the automation mark are left off.

## Not drawn

- Quick Shots' 3 AP Version (it changes two Tier lines themselves: "Tier 2 [V] 3[W] + [Mod], Tier 3 [V] 4[W] + [Mod] (Tier 1 and the Critical as the 2 AP Version)"). It is the hard case for "what it adds": under C's rule it would read "As the 2 AP Version, but Tier 2 … and Tier 3 …; the target is Hindered (EoT)", or it writes its Tiers in full as a Version "with Tiers of its own".
- The NPC stat block, the hover card, the class window, the Quick row's pinned Version: they draw the same card model, so they follow (a).
- Nothing was tried in Foundry.

## Questions for Lucas

1. **A, B or C?** (Or C's card with A's HUD: the pieces are independent.)
2. **C's rule for the card:** "the Tiers are never written twice; a card with no Tiers writes each Version in full". Or should Burning Ground and Lay On Hands also write only what they add?
3. **Quick Shots** (above): when a Version changes Tier lines, does it list the changed Tiers after "As the 2 AP Version, but…", or write all its Tiers?
4. **A value that changes with the cost** (Burning Ground's Area): on the block's heading ("3 AP · Area: 2 Burst", the Structure), or inside the sentence ("a 2 Burst, and…", S23's words)?
5. **Smite's "(on top of the 4)":** keep it in the 3 AP sentence, or move it to the Smite dice line so no Version repeats it?
6. **The underline in the AP's color** for what the extra AP added (dialog and chat): is it a meaning worth a color, or should the resolved text be plain?
7. **The HUD:** the always-shown squares (C) replace the hover stamps for every Action, or only for Actions with several Versions?
8. **The bar:** "2 or 3 AP" confirmed for Foundry too (the model's slash goes)?
