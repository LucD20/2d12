# Chips in a typed chat message; two weapons, one bonus (mockup, 2026-12-22)

Lucas, on n829-pressed-walks-away: "works, but i think we should work on a mockup for chat cards, i havent thought about it and didnt think we could create stylized buttons". **Built in v0.0.916: C and 1 (Lucas: "Build C and 1"); v0.0.917: C without Foundry's box.** Build: `node foundry/mockups/typed-chat-cards/build.mjs && node foundry/mockups/typed-chat-cards/shots.cjs`.

`index.html` holds everything (tokens.css and the fonts inlined; the roll dialog's rules copied by line from `items-dialogs.css`). The chat is 300px wide. Screenshots: `today-*.png`, `a-*.png`, `b-*.png`, `c-*.png`, `dual-today-*.png`, `dual-one-*.png`, `dual-two-*.png`, each `-dark` and `-light`.

## Part 1: the typed message

Four messages in every option: one Condition chip; a trap sentence with a Save and Pressed; a GM note with a title line, damage and a Save; Sylwen's sentence with no chip (Foundry's own message in all three).

- **Today:** Foundry's message, the grey bold chip of `system.css` (line 113), the same in dark and light.
- **A. The chip, restyled.** Foundry's message stays. The chip takes the tokens: 20px, the icon in bronze behind a hairline, the label at 600. Used: a tick, muted, the names after it in the sentence. CSS, plus the used state saved on the message.
- **B. A row for each chip.** The message becomes a system card (`sysCard`'s frame). The text on top with the game words in bold; under it one ruled row a chip, its verb ("Apply", "Roll") in bronze at the right, the whole row the click. A title line becomes the band. The message is rewritten when drawn; each chip adds 26px.
- **C. A card, chips in the sentence (recommended).** The same frame and band, A's chips where they were typed. A ruled foot appears once a chip is used: the chip's label at the left, the names at the right (the `sm-row` shape). The sentence reads as typed and the names are in rows.

Heights in px (dark, with Foundry's header; the trap's Save already used):

| Message | Today | A | B | C |
|---|---|---|---|---|
| One chip | 60 | 62 | 67 | 76 |
| Trap, two chips | 101 | 104 | 143 | 148 |
| GM note | 146 | 149 | 211 | 177 |
| No chip | 80 | 80 | 80 | 80 |

States drawn under each option: ready, hover, used, no target.

## Part 2: two weapons, one bonus

Tobin's Basic Attack, Dirk (main hand) and Buckler (off hand), Pressed 1, and a 1 Boon that counts only with the Dirk.

- **Today:** the Boon is a line in "The roll" and both columns count it (`dualHtml` writes `dl.boons` in every column).
- **1. Under its weapon (recommended).** "▲1 Knife Work" under the Dirk's column, the hand Bane's shape in the Boon's ink, switched off by a click. "The roll" keeps what counts for both. Dirk ▲1 ▼1, Buckler ▲0 ▼2.
- **2. Named in the ledger.** The line stays in "The roll" and ends with "Dirk only". Same numbers.

## Choices for Lucas

1. A, B or C. C can be built as A first (the chip), then the frame and the foot.
2. What makes a title line: a first line alone, or a mark such as `#`.
3. "No target": shown only after a click with nobody targeted (drawn), or every chip faint while nobody is targeted.
4. Used: does the chip stay clickable for a second use on other targets? Drawn as spent.
5. In B, the verbs: "Apply" for Conditions, "Roll" for the rest.
6. Do the cards of the system (an Action's text in chat) take A's chip too? Not drawn.
7. Two weapons: 1 or 2.

## Unsure

- Foundry's message frame, its colors and its 14px text are drawn by hand; Foundry was not run.
- The Buckler is Light, so its hand Bane is 1 ("Off hand (Light)", `actions.mjs`); with Pressed 1 its roll reads ▼2.
- "Knife Work" is a stand-in name; the Tiers are the weapons' table values and "+ 4 Arms" is an example.
- A Save chip's second half (the Save card button) and links to items are not drawn; a link would keep Foundry's look.
- The used state has to be saved on the message for every client to see it; today a chip only has `.spent` on sheets.
