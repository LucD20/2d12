# Turn Tracker: the Turn dock as "X's Turn" (playtest 19)

**Lucas (playtest 19):** "The end of turn text needs some adjusting, it still shows the action pips as if it was showing how many you kept, plus showing how many you have regained at the start of your turn etc. It should be a 'X Turn' tracker now, updating after each action used, still fixed at the bottom, showing the starting AP on its turn etc. We can do a mockup run of this as well."

Mockups only: nothing under `foundry/twod12/` is changed. Made by Opus (Fable unavailable; Lucas allowed it).

- `index.html`: Today (exact), what is wrong, designs A, B and C in the same states; Dark / Light at the top right.
- `mockup-dark.png`, `mockup-light.png`: the whole page at 2x.
- `build.mjs` (`node build.mjs [shoot]`): draws Today with the system's own functions (`turndock.mjs` `dockHtml` / `endCardHtml`, `ticker.mjs` `makeLine`, fed the lines `combat.mjs` `setAP` and `move.mjs` write) and stylesheets, the designs from `tracker.css` (tokens of `styles/tokens.css` only), keeps only the CSS rules the page uses, and checks that every figure draws the same with the trimmed CSS as with the full CSS in both themes.

**The scenario, in every design:** Kaela, round 2. She regained 4 AP at the end of her round 1 turn and used Overwatch (1R) in Orc Warrior's turn, so her turn starts with 3. She uses Mark Quarry (1 AP), Advances 4 squares (Orc Warrior reacts with Rebuke), then uses Overwatch (1R) on her own turn when Goblin Sneak 1 slips away: 0 AP left. Also drawn: Durgan's turn start with 4 AP, and his end with 1 AP lost while Slowed 1 (he regains 3); a Goblin Sneak that starts its turn with 0 AP.

## What today shows that is wrong now

1. **The pips read as AP kept.** Four pips (the old "most AP"), filled for the AP left; on the End of Turn line they are the AP after the regain (4 filled). Nothing is kept since v0.0.535.
2. **"Turn start +0"** (+1 while Quickened) opens every turn: the old regain at the turn's start.
3. **"AP regained +4" is logged as a turn start, and wipes the Turn Log.** `regainAtTurnEnd` (combat.mjs) and `postTurnEnd` (effects.mjs, through turndock.mjs) both run on `combatTurnChange`; the regain's update goes out first, so the End of Turn line most likely shows only "AP regained +4" and loses the turn's Actions. From the code; not seen in Foundry.
4. **Why a turn starts with 3 is lost:** the Reaction paid in another creature's turn is logged after the regain, then the "Turn start" line wipes it.
5. **The Reaction Point diamond** still ends every row's pips (`setAP` always passes a Reaction Point line).
6. **Other creatures' Reactions** show their own AP pips in Kaela's turn and are listed after all her rows, not where they happened.
7. **Dead code still wired:** the "Guard N (unused AP)" rows (`apGuard`, always 0) with the "unused AP" book link; the pip count reads `apMax`, a flag nothing writes, and falls back to 2 for a Minion (3 now) and 6 for a Boss.
8. **Style (STYLE-3):** "Turn" and the section heads are small-capital serif micro-labels; the badges are boxes inside the box.

## The designs

All three: the title is "Kaela's Turn"; the first line says what the turn started with and why; Actions in order, with what they cost; a movement under way counts up with its "of 6"; a Reaction she pays on her turn is a line of the turn (↺, "−1R"); other creatures' Reactions stay but cost her nothing; "At the end of this turn" and "On Kaela" stay as today (sentence-case heads, plain badges); the End of Turn line ends with "Regained 4 AP for the next turn" (or 3, Slowed 1). The frame is today's (fixed above the chat input, the gold rule).

- **A. The count.** Numbers only: the folded line says "1 of 3 AP left"; unfolded, two narrow columns: what each line cost, and what is left after it. End of Turn: "3 of 3 AP spent" or "3 of 4 AP spent · 1 lost". Cost: no pips (the HUD keeps its own).
- **B. The AP bar.** The AP regained at the end of the last turn as one bar under the title, folded or not; each spent AP is named by what spent it, in order (a 2 AP Action spans two); the ones paid before the turn are hatched, the ones left AP blue; on the End of Turn line the ones left say "lost". Cost: names wrap in narrow segments (6 AP while Quickened is tight); the folded dock is two lines; the cost of each Action is read from the segments.
- **C. The pips, corrected.** Today's layout: the pips count this turn's AP only, a spent pip is ringed on the line that spent it, no diamond, no "+0". Cost: the least code; pips are still a count to read, which is how today's were misread.

## Decisions (answer "T1: A, T2: A...")

- **T1. The design.** A: the count. B: the AP bar. C: the pips, corrected. **Pick: A** (a number can't be misread as "kept"; it fits 290 px at any AP).
- **T2. The first line's reason** ("4 regained at the end of round 1; Overwatch (1R) in Orc Warrior's turn"). A: shown (needs the Reactions paid between turns to survive the turn's start in the Turn Log). B: only "Started with 3 AP". **Pick: A** (it answers "why 3?" at the table).
- **T3. Quickened at the turn's start.** A: in the first line ("Started with 5 AP: 4 regained; Quickened 1"). B: a line of its own, "Quickened 1, +1". **Pick: A** (one line says where the number came from).
- **T4. Other creatures' Reactions in the turn.** A: in order among hers, muted, "(its 1R)", no cost counted (A and C as drawn). B: a list of their own under the turn (B as drawn). C: dropped (the chat has them). **Pick: A**.
- **T5. The End of Turn line, folded.** A: "3 of 4 AP spent · 1 lost". B: the final bar or pips. C: today's "1 ticked · 1 ended". **Pick: A** (what ticked is one click away; today's is cut at 290 px).
- **T6. "Regained N AP for the next turn"** as the last line of the opened End of Turn line, with Slowed's reason. A: yes. B: no. **Pick: A** (the regain happens at the end now, so it belongs to that turn's line).
- **T7. Style of the heads and badges.** A: sentence-case sans heads, plain text badges (as drawn). B: today's small-capital serif heads and boxed badges. **Pick: A** (STYLE-3).

## What to look at first

- **Bug 3 above** (the regain wiping the Turn Log before the End of Turn line reads it): whatever design is picked, the End of Turn line needs the turn's lines kept when AP are regained. Worth fixing even before the redesign.
- B's bar at 4 segments in the real sidebar width (the mockup's column is 302 px), and with a long card name.

## Lucas's answers (2026-12-01)

"T1: I like C but always show 4 pips, even they started with 3, with the 4th faded like it used it you know?
T2: A
T3: B
T4: A
T5: A
T6: A
T7: A"

Read as: **T1 C, corrected pips, always the full turn's 4** (the AP a turn regains at most); an AP gone before the turn started (a Reaction
paid between turns, Slowed) is drawn as a faded pip, the same as one used in the turn. Claude's readings, to revert if wrong: Quickened's
extra AP is a 5th pip while it lasts; T5's folded line stays the words ("3 of 4 AP spent · 1 lost"), the pips are drawn in the open line.
