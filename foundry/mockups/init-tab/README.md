# The order as a tab of the HUD: three mockups

**Since v0.0.966 the system has design A** (Lucas, 2026-12-23, after playing with C: "build A, I think i will change to it"), with I4 B and I5 A; differences from the mockup: none meant.

**Built in v0.0.941 (design C; `pack-init-tab`).** The build: `module/hudview.mjs` (`orderPaneHtml`, `sideView`), `module/hud.mjs`, `module/carousel.mjs` (`orderModel`, the shared handlers), `styles/hud.css` section 3b, `styles/look-classic.css` section 26, the client setting `turnOrder`; test t630. Two changes from the mockup: Swap is an icon alone so that Next keeps its word and room (Lucas); in Classic the portraits wear the enamel ring with no green or red border, on purpose (Lucas), the side shows in the row's left rule.

**Lucas (2026-12-23):** "Lets mockup an alternative initiative view. I am thinking of doing it in the situational bar space, as a new tab. This way, it keeps the top part free for people who prefer this way."

Mockups only: nothing under `foundry/twod12/` is changed; nothing is built. Made by Fable. The comparison page (pick a design, a look and a theme): https://claude.ai/artifact/2SvrSpU8ddi6Zev7LsMURo (private to Lucas).

## How to open and rebuild

- `index.html?look=modern|classic&theme=dark|light&design=A|B|C&s=own|gm|prep|tabs|strip` (serve the repository over http, e.g. `node -e "import('./serve.mjs').then(m => console.log(m.serve().base))"`; the system's modules don't load from `file://`). `&strip=1` keeps today's top strip. `&open=sit` opens another tab.
- "Today" is the real HUD: `init-tab.mjs` is a copy of `foundry/gallery/looks/hud.mjs` (the system's own `hudview.mjs`, `pickbar.mjs`, `hudhotbar.mjs` and stylesheets, made-up data). The tab is added on top: its markup in `init-tab.mjs`, its rules in `init-tab.css` (`--ui-*` tokens only), Classic's paint in `init-tab-classic.css`.
- `node shoot.mjs [A|B|C|screen]` (about a minute) writes `shots/<design>-<state>-<look>-<theme>.jpg` at 2x, `shots/overview-<design>.jpg` (the states stacked, Modern dark at the left, Classic dark at the right, cropped to the HUD's right half) and `shots/overview-screen.jpg` (the screen today, then with the strip gone and the tab open). It prints every text under 4.5:1, every cut label, two hairlines in a row and a block taller than its box.
- Font Awesome is not on the page: the icons are small line drawings (`init-tab.mjs` `G`); the system would use `fa-backward-step`, `fa-rotate-left`, `fa-power-off`, `fa-right-left`, `fa-forward-step`, `fa-dice-d20`, `fa-play`, `fa-eye-slash`, `fa-crosshairs`.

## The states (the same data in every design)

1. **own:** the player's view on their own turn. Aveline selected, round 2, Aveline acting (19), Orc Warrior (17, Foe), Durgan (15), Ogre Chieftain (14, Foe), Kaela (12), Sylwen (11), Goblin Sneak 1, 2, 3 (9, a squad of Minions): nine, more than fit.
2. **gm:** the GM's view with Orc Warrior selected while Aveline acts: the GM's buttons; Goblin Sneak 2 hidden (eye), Ogre Chieftain targeted (crosshairs), Durgan's Reaction waiting (R?), Goblin Sneak 3 defeated.
3. **prep:** the combat not started: the Prep line with Init (5 unrolled), Begin (filled), End; the unrolled creatures with a dashed ring and an empty seal.
4. **tabs:** Situational 3 (one urgent Reaction, the dot) and Target 2 beside Order 9. The picture shows the pane after the player clicked Order; by the rule below Situational would have opened by itself.
5. **strip** (design A only): no token selected, the party strip; the same pane at the right of the party cards.

## The three designs

- **A. The list.** One row per combatant: the seal, a small portrait, the name, the side as a word in the band's color, the AP marks (the Reaction diamond and the Strikes too, as the strip's). The acting row has a gold rule at its left, the gold wash, the name in gold; its second line carries Move 5 sq, Swap (outlined) and Next (filled). The Round and the GM's buttons on a slim line under the tab bar. Four and a half rows show; the rest scrolls. The badges sit after the name. A squad's members have no line between them. **Costs:** a scroll from the fifth creature; the Round line takes 23 px.
- **B. The plates, small.** The strip's plate shrunk: the acting plate at the left, full height, with everything the strip's has (band, portrait, seal, name, marks, Move, Swap, Next); the others wrapped beside it, three a row. **Costs:** the small plates lose the band's word (its colored line and the portrait's ring keep the side) and the Strikes; "Ogre Chieftain" and "Goblin Sneak 1" are cut at 55 px; seven of nine in sight, the rest by a scroll; in Classic the bigger marks push the second row 4 px under the fold.
- **C. Acting plus up next.** The acting creature large at the left (portrait, name, Acting, marks, Move, Swap, Next), the next four as rows, then "+4 more" (a click unfolds the rest). In Prep the left block shows the first in the order, marked First. The rows show the AP squares only (no Strikes) and their side as the row's left rule in the band's color (green Ally, red Foe) instead of the word: with four squares there is no room for both. **Costs:** "Ogre Chieftain" loses its last letters in a row, more with a badge beside it; the creatures past the fourth are a click away.

## Lucas's answers (2026-12-23)

"I like C, and your decisions too, but one thing: This mockup is showing 3 APs and a weird golden AP." Read as: **I1 C, I2 to I8 as picked** (I5's Strikes on C's rows could not fit: the acting block shows them, the rows the AP only). The marks were the looks gallery's made-up data (3 AP and a Reaction Point, from before v0.0.535): the mockup and `foundry/gallery/looks/hud.mjs` now draw 4 AP (a Minion 3) and no Reaction Point; C's rows were redrawn (above).

## Rules proposed

- **Which tab opens by itself:** Situational while something there is urgent (a Reaction waits, a Charge's attack); otherwise the tab the player chose last; otherwise Order when a combat exists and the other two are empty (today the pane says "No target or active situational effects"). A turn change never switches the tab by itself.
- **The party strip state (no token selected):** the same pane, with the same tab bar, at the right of the party cards (there is room: four cards and Momentum take about 900 of 1480 px). Design A's shape, as `shots/A-strip-*.jpg`.
- **The setting:** a client setting `turnOrder` ("Turn order") with two values: `strip` "At the top of the screen" (today's strip, the default) and `tab` "In the HUD" (the top strip gone, the Order tab in the HUD's right pane). Each player picks; the GM's choice changes nothing for the players.

## Decisions (answer "I1: A, I2: B ...")

- **I1. The design.** A the list; B the plates, small; C acting plus up next. **Pick: A**: every row reads whole (seal, name, side, marks), nothing is cut, and nine fit with one scroll.
- **I2. The tab's word and count.** A "Order" and the number of combatants (as drawn); B "Initiative", no count; C "Turns" and the round. **Pick: A**: the count says how many are in the fight at a glance; the Round is on the line under.
- **I3. The Round and the GM's buttons.** A a slim line under the tab bar (as drawn); B the Round in the tab's label ("Order · R2"), the buttons at the pane's foot; C the Round only, the GM's buttons in the Turn dock. **Pick: A**: one place, the same in the three designs, 23 px.
- **I4. Where the acting creature sits in the list.** A the real order, scrolled so the acting row is in sight; B the acting creature first, those who acted at the end, muted (as the strip's `acted`); C the acting row fixed at the list's top, the rest scrolling under it. **Pick: B**: Move, Swap and Next are always in sight and the list reads as "up next".
- **I5. The Strikes on the other rows.** A on every row (as A draws it); B only on the acting one (as B's small plates and C's rows). **Pick: A**: the strip shows them and A has the room.
- **I6. The badges (hidden, targeted, R?).** A in the row after the name (A, C); B on the portrait's corner (B, the strip). **Pick: A**: an 18 px portrait has no corner.
- **I7. Swap's click target.** A click the ally's row, as the strip's plate (the swap badge on the rows that can); B a small picker under the acting row. **Pick: A**: the same gesture as today.
- **I8. The Order tab in the party strip state.** A the same pane at the right of the cards (as drawn); B nothing (select a token to see it); C one line of portraits under Momentum. **Pick: A**.

## Unsure

- **Widths under 298 px:** the pane is 200 to 298 px (`hud.css` `grid-template-columns`). The mockup's screen is 1480 px wide so the pane is 298; at 200 the acting row's second line (Move, Swap, Next: about 190 px) and A's marks would not fit. Not drawn.
- **More than nine combatants:** A scrolls, B and C hide the rest; with twenty the list is long. Not drawn.
- **The Turn dock at the bottom:** it shows the acting creature's turn too; with the order in the HUD, Next would be in two places. Not looked at.
- **The GM's AP adjuster** (`#twod12-apfloat`, under a hovered plate) and the plate's hover on the map (`tok-hov`): where they go in a row. Not drawn.
- **The hidden creature for players:** the strip hides it; the tab would too, and the count drops by one. Not drawn.
- **Classic's marks** are bigger (14 px): B's second row goes 4 px under the fold; A's and C's rows are fine.
- **The tab's word:** "Order" is short; "Initiative" is the book's word (I2).

## What the system would need

- `hudview.mjs rightHtml`: a third `.h3-rt` tab (`h3-rt-init`) and a third `.h3-pane` (`h3-p-init`), built from the combat; `.h3-side.has-init`.
- `hud.mjs`: the `rtab` handling (lines about 1031 and 1215) learns `init`, remembers the tab chosen, the "which opens by itself" rule above; a re-render on `combatTurnChange`, `updateCombat`, `updateCombatant` and `targetToken` (as `carousel.mjs` does).
- `carousel.mjs` as the data source: `card` and `renderCarousel` split into a model (the plate's data: seal, side, badges, states, Swap's state, the bookend's buttons) and two views (the strip's plate, the tab's row); the click handlers (select, pan, roll, swap, the GM's AP) shared. With `turnOrder: tab` the strip is not drawn.
- `settingsui.mjs`: the client setting `turnOrder` (`strip` | `tab`), beside `look`.
- `hud.css`: the pane's rules (this folder's `init-tab.css`); `chrome.css`: the plate's pieces (`tp-seal`, `tp-band`, `tp-marks`, `tp-move`, `tp-swap`, `tp-next`, `tc-btn`) scoped so the HUD can share them. `look-classic.css`: `init-tab-classic.css` (paint only, t618). The gallery's `hud.mjs` and `shoot.mjs` get the tab's states.
- Tests: the tab's markup (rightHtml), the rule for the tab that opens, the setting; t268's checklist lines.
