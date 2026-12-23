# The Combat tab drawn as the HUD's Order tab: three mockups

**Lucas (2026-12-23):** "we need to make the encounter window look similar to the encounter window mode in the action hud, for people who prefer it there in general. Mock a few, and remember that the right-click opens it in a standalone window".

**Built in v0.0.962: design B (Lucas: "Build B").** What the build changed: `foundry/foundry-backlog.md`, "The Combat tab".

Mockups only: nothing under `foundry/twod12/` is changed, nothing is built. Made by Fable. Look at `compare.png` first.

## How to open and rebuild

- Serve the repository over http (the system's modules don't load from `file://`): `node -e "import('./serve.mjs').then(m => console.log(m.serve().base))"`, then open `<base>/index.html`. Its buttons pick what to show, the design, the look and the theme.
- One board directly: `view.html?board=compare|states|gm&design=A|B|C&look=modern|classic&theme=dark|light`.
- `node shoot.mjs [compare|A|B|C|gm]` (about 10 s for all) writes `compare.png`, `shots/<design>-states.png` (every state, Modern dark) and `shots/<design>-gm-<look>-<theme>.png` (the GM's view docked and popped out, the four pairs), at 2x. It prints a label cut short, a block past its box, two rules in a row and every text under 4.5:1. The last run prints "ok" for all 16 pictures.
- What is real: `combat-tab.mjs` calls the system's `orderPaneHtml()` and `marksHtml()` (`module/hudview.mjs`) and places their markup; the page loads the system's stylesheets, so `hud.css` section 3b and `look-classic.css` section 26 style the rows, seals, badges, marks and buttons. What is new is in `combat-tab.css` (`--ui-*` tokens only) and `combat-tab-classic.css` (paint only). `page.css` is the page and Foundry's frames.
- Font Awesome is not on the page: its icons are small line drawings (`combat-tab.mjs`, `G`). The data is made up.

## What every design carries

- **The encounter line (GM):** previous and next encounter with "Encounter 1 of 2", new, settings, delete.
- **The Round line (the Order tab's):** Round 2, "turn 2 of 9" from 400 px, then round back, turn back, Reset Turn, round forward, End. Before the fight: "Not started", Init 5, Begin, End, and under it Momentum as five buttons 0 to 4.
- **The acting creature:** portrait, initiative, name, Acting, its effects, AP and Strikes, Move, Swap (with its word here, there is room) and Next.
- **Each other creature:** initiative, portrait, name, Hidden, R?, Targeted, Frozen, up to three effect icons then "+N", the AP marks with the Reaction AP diamond, the side as the row's left rule. A defeated one is grey; a hidden one is dimmed and absent for players.
- **A click on a creature opens its tools in the row:** Hide, Defeated, Ping, Target (words from 400 px), AP with minus, a field to type and plus, the Reaction AP diamond to toggle, then "Vigor 22/30" and the effects' names in words. A player gets Ping and Target only.
- **Initiative per creature:** an unrolled one shows a die to click; a double-click on the number types it (drawn on Durgan before the fight).
- **The footer (GM):** "Encounter Score 61 · Deadly" and Builder. With no encounter: "No encounter", New Encounter, Builder.
- **Foundry's right-click menu** on a creature stays Foundry's (drawn once per design).

## The three designs

- **A. Acting on top, the others up next.** The Order tab stretched: the acting block is fixed, the list under it is in the order they will act, those who acted come last and muted. One line per creature (29 px), so 20 fit docked. **Costs:** the list turns by one every turn, so a creature has no fixed place; the resource shows in the rows only from 400 px (under that, in the opened tools).
- **B. One list, the acting row opens.** The initiative order, which never moves. Every row has two lines: name and marks, then Ally or Foe, the resource and the effects. The acting row gets a third line with Move, Swap and Next. **Costs:** 41 px a creature, so 9 fit in the small window and 20 need a scroll even docked without folded squads; Next changes place every turn and the list must scroll to it; it looks least like the HUD's tab.
- **C. The round in parts.** A's fixed block and one-line rows, under three plain headings: Still to act, Acted this round, Defeated. From 640 px the acting creature goes to the left, drawn as in the HUD, and the parts stand side by side. **Costs:** two or three heading lines (20 px each); a defeated creature leaves its place in the order; the wide shape hides the resource in the rows.

## Decisions (answer "T1: A, T2: B ...")

- **T1. The design.** A / B / C. **Pick: C.** It is A plus the answer to "who still acts this round", it puts the dead out of the way in a long fight, and it is the only one that gains from a wide window. A if the headings feel like too much.
- **T2. A creature's buttons.** A in its row after a click (as drawn) / B always in every row, as Foundry / C only in the right-click menu. **Pick: A.** 300 px has no room for four buttons, AP and the marks in every row.
- **T3. The GM's AP.** A minus, a field and plus in the opened row (as drawn) / B a click on the squares sets the AP. **Pick: A.** B is faster but hides the typing and misfires.
- **T4. The round and turn buttons.** A all on the Round line, Next in the acting block (as drawn) / B Foundry's footer bar. **Pick: A.** It is the Order tab's line with two buttons added.
- **T5. Momentum.** A five buttons 0 to 4 (as drawn) / B today's one button, left-click up, right-click down. **Pick: A.** Nothing to learn.
- **T6. Squads.** A a squad can be folded into one row, "Skeleton Archer ×4" (drawn in the 20 creatures state) / B always open, as the Order tab. **Pick: A**, open by default. It needs a rule for which member's turn shows.
- **T7. The resource.** A a number (the GM sees all, a player their side's) / B dropped, the HUD has the bars. **Pick: A.** Some will use this tab with no HUD.
- **T8. Foundry's Roll all, Roll NPCs and Reset initiative.** A in the settings button's menu / B dropped. **Pick: A.** Init rolls whoever has not rolled; the three are rare.
- **T9. Before the fight.** A no large block, every creature a row (as drawn) / B the first creature large, marked First, as the HUD's tab. **Pick: A.** Nobody is acting yet and the room goes to Momentum.

## What the build would need

- **Foundry V14's tracker** is an ApplicationV2 (`CombatTracker`, a sidebar tab) with `PARTS` header, tracker and footer; the popped-out window is a second instance of the same class. So the tab's markup exists twice on the page: no ids, no `document.querySelector`, every listener on the instance's own element. The mockup's three blocks follow that split (`ct-head`, `ct-body`, `ct-foot`).
- **How:** a subclass set as `CONFIG.ui.combat` with our own three templates (or their parts replaced), instead of today's `renderCombatTracker` hook in `module/combat.mjs` that adds fields to Foundry's list. Foundry's own actions (`data-action`) stay wired to its handlers: cycle, create and delete an encounter, settings, hide, defeated, ping, the right-click menu, roll and type initiative.
- **`module/hudview.mjs`:** `orderPaneHtml` split into exported pieces (the Round line, the acting block, a row) so the HUD and the tracker write the same markup; the row gains the badges' group, the effects, the resource and the tools.
- **`module/carousel.mjs`:** `orderModel` gives every creature (not only what the HUD shows), its effects, its resource and what the viewer may do; `orderClick` and `tcClick` are shared; `data-hud` attributes need a name that fits both.
- **`styles/`:** the Order tab's rules are scoped to `.twod12-hud .h3-init`; the mockup wraps the tracker in those two classes to reuse them. The build should scope them to both roots instead. The new rules go to `chrome.css` (it owns the tracker's Score line today); Classic's paint to `look-classic.css`; the bronze frame's selector list gains the popped-out tracker. The old `.twod12-ap`, `.twod12-init`, `.twod12-reset`, `.twod12-momentum` and `tc-group` rules in `system.css` go.
- **The width** is read with a container query on the tab's own root (`container-type: inline-size`): 400 px adds words and the resource, 640 px is C's wide shape.
- **Tests and the gallery:** a headless test for the markup in the GM's and a player's view; the states added to `foundry/gallery/looks/`.

## Not verified, or from memory

- **Foundry's markup is from memory** (it is not in the repository): the PARTS' names, the header's buttons, the footer's five controls, the menu's entries, the window's title "Combat Encounters", the sidebar's icon column, and that the popout is a second instance. Whether Target and a separate Pan button exist in V14's row is not certain; both are covered here (Target as a tool, a click on a row selects and pans as the Order tab does).
- **Today's tab** in `compare.png` is a drawing of Foundry's default with our fields, not a screenshot.
- **The docked sidebar in Classic** is drawn with the system's background; how Foundry's own sidebar frame looks around it was not checked.
- **Widths under 300 px** (a window dragged narrower) and a height under 360 px were not drawn. At 300 px the opened tools are icons with no word.
- **A name longer than about 22 letters** is cut at 300 px when the row also has a badge and three effects ("Brother Aldric of the Vigil" fits with none).
- **Swap in progress** (the allies' swap badges), a Slowed creature's struck squares, Evade in place of Move and a Secret or Neutral side use the Order tab's own markup and were not drawn again.
- **Classic's marks** are bigger; the rows still fit at 300 px with four effects' worth of icons, not checked with five AP.
