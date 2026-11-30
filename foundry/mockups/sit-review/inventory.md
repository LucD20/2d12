# The Situational tab: an inventory for its mockup pass

Written 2026-11-30 from the code at v0.0.588 (`foundry/twod12`), for a mockup designer who will not read the code. **Trust this over
`foundry/mockups/sit-fixed/README.md`:** that pass (v0.0.529, "rule A": fixed bands, buttons that never move) was built, then the UI
overhaul (v0.0.543 onward, `styles/hud.css`) stripped its CSS block from `system.css` and drew the questions its own way. What is described
here is what Foundry draws today.

**Pictures of today's tab:** `current-dark.png` and `current-light.png` (this folder): 41 states, each the HUD's right column at its real size
(298 x 172 px), drawn by Chrome from the system's own pure functions and stylesheets (`replica/build.mjs`; run `node build.mjs out.html
[light]` in `replica/` and open the page). Two limits of the replica: Foundry's own core CSS is not loaded (its base `button` / `kbd` rules
could change a pixel or two, mostly on disabled buttons), and Font Awesome is not available, so **every icon is drawn as a pale 1em square**
(in Foundry they are glyphs of the same width). Every measurement below (x, y, w, h, in CSS px, from the right column's top-left corner) comes
from that replica.

Contents: 1. Where the tab is and what fills it. 2. Every Action that uses it. 3. The groups and the one to mock up from each. 4. The exact
style. 5. Problems. 6. Solutions.

---

## 1. Where the tab is and what fills it

### 1.1 The HUD and its right column

- The HUD is `#twod12-hud.twod12-hud` (`module/hud.mjs`, the HTML from `module/hudview.mjs`, styled by `styles/hud.css`). With one token
  selected it is a fixed-height bar, **172 px** (`hud.css` 98-102, `.is-bar`), a grid of four columns (`hud.css` 108-125):
  `260px | 1fr | 298px | 70px` (identity | Actions deck | **the right column** | the macro bar; the last one only `.with-hot`).
- **The right column** is `.h3-side` (`hudview.mjs rightHtml`, 195-231; `hud.css` 737-747): 298 px wide, padding 6 px top/bottom and
  9 px left/right, a 1 px hairline on its left. Its content box is **279 x 160 px**.
- At its top, a **tab bar** `.h3-rtabs` (`hud.css` 749-806): two tabs, **Situational** and **Target**, each shown only when it has content; the
  whole bar is hidden when both are empty (then the column shows "No target or active situational effects", centered, 11 px italic faint).
  The bar is 24 px (20 px tab + 3 px padding + 1 px hairline) + 4 px margin, so **the tab's pane starts at y = 34 and is 132 px tall**
  (x 10 to 289). (If Foundry's core `box-sizing: border-box` reaches `.h3-wrap`, its 3 px of borders come off: 129 px. The replica gives 132.)
- The Situational tab's label: a small purple dot (6 px, `--ui-btn-rx-border`) when something urgent waits, the word "Situational" (12 px bold
  small caps), and a count (10 px bold faint): the number of entries (each question, each Reaction, each list entry).
- **The tab switches by itself** (`hud.mjs syncSide`, 878-905): to Situational whenever a new urgent thing arrives (a question in `.hb-ask`, a
  Reaction, another creature's Reaction) or a non-waiting entry appears; back to the tab chosen before when it empties.

### 1.2 The pane's structure (`hudview.mjs` 226)

```html
<div class="h3-pane h3-p-sit">
  <div class="h3-sit on urg">            <!-- the scrolling column: flex column, gap 4px, padding-right 3px, overflow-y auto -->
    <div class="hb-ask"> ... </div>       <!-- 1. QUESTIONS asked on the map (each a .twod12-linebar); hidden when empty -->
    <div class="h3-sit-urg"> ... </div>   <!-- 2. URGENT list: my Reactions waiting, the Charge's Basic Attack, other creatures' Reactions -->
    <div class="h3-sit-avail"> ... </div> <!-- 3. the rest: Granted, Hiding, Marks, Marked by, Prone, Grabbed / Immobilized, Unloaded -->
  </div>
</div>
```

Order is fixed: questions, then urgent, then the rest (in the order Granted, Hiding, Marks, Marked by, Prone, extras: `hudview.mjs` 201-214).
Everything scrolls together; nothing is pinned. When the column overflows, a scrollbar appears and the content narrows from 276 to 266 px.

### 1.3 Every kind of entry, and what triggers it

**A. Questions** (`.hb-ask > .twod12-linebar`). Any module that asks on the map calls `hud.mjs hudAskSlot()` (856): with a creature's bar on
screen the question goes into its Situational tab; with the party strip, into the HUD's middle panel `.hud-ask` (280 px wide, `hud.css`
60-80); with no HUD, a floating bar at the bottom of the screen. A question follows the selection (`pickbar.mjs` place, `move.mjs` placeBar,
`hud.mjs drawHud` 581-590 carries waiting ones into the new creature's tab). Several can wait at once (a Setup's movement and a pick bar): they
stack in `.hb-ask`.

| Entry | Built by | Triggered by |
|---|---|---|
| **A1 Free movement ("End move")** | `move.mjs freeMoveBar` 744-800 | A movement-only Action in combat (Advance, Evade, Crawl, Tumble, Sneak: `actions.mjs` 1452-1460 then `move.mjs moveBanner` 837-888); dragging the token, which pays an Advance (`move.mjs` 360); a card's own `@Move[advance/evade]` button or an Effect line "You Evade N" started by itself (`move.mjs grantFreeMove` 665-738, `actions.mjs` 1871-1879); a Reaction whose Effect is only your own movement (`actions.mjs autoMoveChain`, 1849-1856). |
| **A2 A Setup's movement ("Continue")** | `setup.mjs setupBar` 45-79 | An Action whose Setup holds `@Move[advance/evade]`, before its roll (`setup.mjs runSetup` 83, `actions.mjs` 650); Hallowed Stance's "Setup: You Advance 3" on a [Divine] Action (`actions.mjs` 656-660). |
| **A3 Forced Movement ("Don't move it")** | `move.mjs forcedBar` 1030-1060 | A Push, Pull, Slide or Reposition on one creature (`@Move[pushed / pulled / slid / reposition]`, from a card's button or a Tier's damage landing: `ccdamage.mjs` 270-290). |
| **A4 Area placement (Place ...)** | `template.mjs place` 207-310 (`showBar` 240) | An Action with a Burst or a Line (or an Emanation with a distance): the roll dialog's Roll, then the area follows the mouse (`actions.mjs` 709-725). |
| **A5 Pick bar, word options** | `pickbar.mjs pickBarHtml` 10-29 / `pickBar` 31 | About 25 callers (the list in section 2.3): a choice made from the tab or on the map. Options are word buttons; a way out at the right (Cancel, Later) unless the caller passes none. |
| **A6 Pick bar, pictures** | the same (an option with `img`) | The squad's pick (`combat.mjs _squadPick` 277-297), the Push of several (`move.mjs pushPicker` 1574-1606), Empowered's "which creature" (`actions.mjs` 2109, `inline.mjs` 465). |
| **A7 The Charge** | `move.mjs openChargePicker` 2536-2720 | Using Charge (any card with `@Move[charge...]` starts it at once, `actions.mjs` 1860-1868); first, a word pick "which Melee weapon?" when two Melee ways differ in Range (`move.mjs chargeStopRange` 648-663). |

**B. The urgent list** (`.h3-sit-urg`).

| Entry | Built by | Triggered by |
|---|---|---|
| **B1 A Reaction waiting** (Use / Pass) | `hudview.mjs` 197 via `sitItemHtml` 151-157 | A Reactions message that offers this creature a Reaction this user answers (`hud.mjs waitingFor` 909; `moment.mjs openMoment`). One entry per Reaction. |
| **B2 Another creature's Reaction** (Select) | `hudview.mjs` 200 (`.h3-rxjump`) | The same, for a creature this user answers that is not the one selected. One line each. |
| **B3 The Charge's Basic Attack (1A)** | `hud.mjs` 320-324 | A Charge that reached its target (the combatant's `chargeUse` flag). Marked `pulse`. |

**C. The rest** (`.h3-sit-avail`).

| Entry | Built by | Triggered by |
|---|---|---|
| **C1 Granted** | `hudview.mjs` 201-208 (one `.hb-gr` per source), `hud.mjs` 212-224 | An Active Effect on the creature whose flags grant uses (Slip Away's Interact (1A) "waits"; any effect with a Grant). |
| **C2 Hiding** | `hudview.mjs hidingHtml` 162-177, `hide.mjs hidingModel` 186 | The creature is Hidden / Unsensed to someone from Hide, or Point Out gave an ally a step ("Pointed out" rows), or it used Hide this turn. Folds to its title (per viewer). |
| **C3 Marks / Marked by** | `marks.mjs placedHtml` 34-42 | Marks this creature placed (Judged, Bound Ally) and conditions with it as source (Taunted, Daunted, Grabbed...); "Marked by": the mirror on the creature that carries them. Each folds. |
| **C4 Prone** | `hud.mjs` 280-284 | The Prone status: Stand, Crawl 1, Crawl 3, and Break Free when also Grabbed / Immobilized. |
| **C5 Grabbed / Immobilized** | `hud.mjs` 285-289 | The status (not Prone): Break Free. |
| **C6 Unloaded** | `hud.mjs` 290-299 | A weapon held and marked unloaded: Reload, one button per Version. |
| (none) | `hudview.mjs` 214 `s.notes` | Never filled today (`hud.mjs` 371 passes no notes). |

---

## 2. Every Class Action, Basic Action and creature card that uses the tab

Read from `module/basic-data.mjs`, the cards in `book/cards/stage0/*.json` (their `foundry` blocks and automation notes) and the code paths above.
"none" means the card never puts anything in the tab (its choices are in the roll dialog, a window or the chat card).

### 2.1 Basic Actions (`basic-data.mjs`)

| Action | Entry it produces |
|---|---|
| Basic Attack, Fists | A Critical with a typed or written Critical row: **A5** "a Critical! ..." (`critical.mjs askCritical` 71-82, no Cancel: "Don't apply" is an option). Several targets with an exploding die: **A6** Empowered. |
| Advance | **A1** ("Advance up to N squares. Drag your token.": Undo, End move). |
| Evade (1 AP: 1 square; 2 AP: half Speed) | **A1** ("Evade up to N squares: no reactions; not into or through Difficult Terrain. Drag your token.": Advance, Undo, End move). |
| Crawl (1 or 3 squares) | **A1** as an Advance ("Crawl up to N squares. Drag your token."). Also the buttons of **C4** Prone. |
| Tumble (1 AP Advance through enemies; 2 AP Evade 2 through enemies) | **A1** (Advance or Evade wording, with "Tumble" as the name). |
| Sneak | **A1** as an Advance ("Sneak up to N squares."); **C2** keeps holding. |
| Stand | The Stand button of **C4**; standing also offers enemies' Reactions (**B1/B2** on their side). |
| Break Free | The button of **C4** / **C5**. |
| Charge | **A5** "which Melee weapon?" (only with two Melee ways of different Range), then **A7**, then **B3**. |
| Shove | **A3** Pushed 1 to 5. |
| Haul | **A3** Pulled 1 to 5. |
| Relocate | **A3** Reposition 1 to 5. |
| Trip | none for the user; **C4** Prone on the target. |
| Steel Yourself | none (the Rally window, `rally.mjs promptRally`, a window). |
| Tend | **A5** "Who uses a Rally Point? (click here or the token)" when used with no target and several candidates (`rally.mjs` 86-100), then the Rally window. |
| Aid, Demoralize, Feint, Lean, Regrip, Release, Interact | none. |
| Reload | **C6** Unloaded (its buttons are Reload's Versions). |
| Shake Off | **A5** "Shake Off: X has N Lingerings. Which one?" with several (`inline.mjs` 850). |
| Hide | **C2** Hiding (filled by the roll; Add / flip / remove by hand). |
| Seek | **A5** "how far?" (1 AP: 5 squares / 2 AP: 10 squares) when the Version was not chosen in the HUD (`actions.mjs` 737-743). |
| Point Out | **A5** "which ally perceives X better?" when several allies could (`actions.mjs` 1758; no Cancel: see problem P7); the result shows as a "Pointed out" row in **C2**. |

### 2.2 Class cards (Paladin, Archer, gear, playtest Talents)

| Card | Entry |
|---|---|
| **Judge** (0 or 1 AP) | Used with no target: **A5** "Judge: which creature? Click its token." with one button per enemy and **Later** (`actions.mjs` 1640-1646). After: **C3** "Marks: Judged" on the Paladin, "Marked by" on the target. |
| Smite, Armor of Faith, Roving Judgment, Kindled Wrath, Weight of Judgment, Tireless Vigil, Binding Light (user side) | none (Binding Light puts **C5** Immobilized on its target). |
| **Sworn Blade** | **A3** Slid 1 after a Strained Basic Attack (declined with "Don't move it"). |
| **Drawing Light** | **A3** Pulled 1; Bloodied: first **A5** "X is Bloodied (Drawing Light): Slide 1 instead of pulling?" (`ccdamage.mjs` 282); its Critical row: **A5**. |
| **Lay On Hands** | **A2** "You Advance 5 squares in a straight line toward the target." with **Continue** (no roll) and Cancel the Action. Its Rally Point is a roll-dialog chip (no tab entry). |
| **Shield of Faith**, **Rebuke**, **Bulwark of Faith** (Reactions) | **B1** for the Paladin's answerer, **B2** for anyone else's. Bulwark then **A3** Slid 1 on the ally. |
| **Lantern of Faith**, **Commandment** | none (Mode picked in the roll dialog); Challenge puts **C3** Taunted, Kneel **C4** Prone on the target. |
| **Hold the Line** | Rescue: **A3** Reposition 2. Brace and Trade Places: none. |
| **Consecrated Ground**, **Word of Radiance** (2 Emanation around you) | **A5** area apply: "X: apply the area shown on the map? Targets: ... " with "Apply, not Y" / "Apply, Y too" (`template.mjs` 393-399). Word of Radiance then **A6** "Pushed N away from you: click a creature" + **Done: the rest stay**, then **A3** for each creature. |
| **Reckoning** (0 AP) | **A2** "You Advance." then **A5** area apply, then **A6** + **A3** Pushed 2 each. |
| **Hallowed Stance** | **A2** "You Advance 3" before any [Divine] Action, once a turn. |
| **Darting Blade** | No prompt for the draw (it happens on Roll, a chat line, `actions.mjs` 1172-1185); after the roll **A1** Evade 2; when that ends, **A5** "Stow Dagger (drawn with Setup)?" [Stow Dagger] [Keep in hand] (`move.mjs promptStowAfter` 629-640, `cancel: ""`: an empty button, problem P7). **This "Interact" prompt is unique.** |
| **Quick Shots** | Its Critical's Basic Attack (1A) is a button on the chat card: none. Several targets: none (one target). |
| **Strafe** | **A2** "You Advance." then up to three targets; Tier 3 **A3** Pushed 1 each; Empowered **A6**. |
| **Slip Away** (Reaction) | **B1**; Use: **A1** Evade 1 by itself, and **C1** "Granted by Slip Away: Interact (0 AP)" waiting (Cancel skips it). |
| **Snap Shot** (Reaction) | **B1**; Use: **A2** "You Evade 1." (optional, then the roll). Before it: the mover's "Move back" can ask **A5** "back to which square?" (`moment.mjs` 850). |
| **Footwork** | Sidestep **A1** Evade 3; Weave **A1** Advance (ignores Difficult Terrain, through creatures); Hands Busy **A1** Evade 1 (its Interact / Reload are chat buttons). |
| **Trick Shots** | Push Modes: **A3**. |
| Spotter, Shifting Aim, Steady Draw, Harrying Shot, Lean and Loose, Blade and Bow, Thrill of the Kill, Clear Lines, Opening Shot, One More Arrow | none (Harrying Shot's Critical row: **A5**). |
| **Fleet** | Adds 1 square to every **A1** Evade. |
| **Volley** (3 Burst) | **A4** "Place 3 Burst within (range)", then **A1** Evade 2; Empowered **A6**; its Critical's Prone: **C4** on the targets. |
| **Covering Fire** (3 Burst) | **A4**. |
| **Circling Shot** | **A2** "You Evade 1." then, on Tier 3, **A1** "Evade up to 1 square ... ending no farther from X (N sq.)". |
| **Seizing Cut** | **A3** Reposition 1 (Tiers 1, 2) or Slid 1 (Tier 3); the Grab: **C3** / **C5** on the target. |
| Wounding Shot, Thwart Cut | none. |
| **Ricochet** (Talent) | **A2** "You must Advance 2. This Advance doesn't count as leaving your square for other cards." then **A5** bounce "click the creature it hits" with "No ricochet" (`bounce.mjs` 29, `cancel: ""`: P7). |
| **Rime Strike** (Talent) | **A5** "Ice Pillar: click its square (next to X)." with no option button (map only) and Cancel (`objects.mjs` 46). |
| **Oath of Burden** | **C3** Bound Ally. |
| **Bear the Blow** (0R) | **B1** / **B2**. |
| Take Aim, Cold Domain, Shared Burden | none. |

### 2.3 The four creatures (`bestiary.json`)

| Creature | Card | Entry |
|---|---|---|
| **Goblin Sneak** (Minion) | (its squad) | **A6** the squad's pick, asked of the GM before the squad's turn: "Which one goes now?" with each living Minion's picture and number, and Cancel (`combat.mjs` 277-297). It lands in whatever HUD the GM has up: the creature selected at the time (often the last PC), else the HUD's middle. |
| | Shiv, Knife in the Back | none. |
| | Jeer | **C3** Taunted (on the goblin's side "Marks", on the target "Marked by"). |
| | **Goblin Shriek** (Reaction) | **B1** for the GM (selected goblin) or **B2**; Use: a Jeer button on the chat card. |
| **Grave Wisp** | Drifting, Guttering Glance | none. |
| | **Slipping Touch** | Tier 1: **A1** Evade 1 (the card's button). |
| | **Pass Through** | **A2** "The wisp Advances in a straight line; the targets are enemies whose space it passed through. Move your token, then Continue." |
| | **Dying Flare** (0R) | **B1** "Use · 0R"; Use: **A5** area apply for its 1 Emanation ("Apply, not Grave Wisp" / "Apply, Grave Wisp too"). |
| **Orc Warrior** | Hamstringing Axe, Barbed Javelin, Cornered | none (the Javelin's Lingering may lead to Shake Off's pick on the victim). |
| | **War Howl** (2 Emanation) | **A5** area apply. |
| | **Blood for Blood** (Reaction) | **B1** / **B2**; Use: the card's Advance button gives **A1** "Advance up to N squares without spending AP. Drag your token.", then the Basic attack on the card. |
| **Ogre Chieftain** | Crushing Grip | **C5** Grabbed on the target. |
| | Roar, Great Sweep | none (Great Sweep: Empowered **A6** if a die explodes on two targets). |
| | Hurled Goblin | none (the landing is by hand). |
| | **Crack the Ground** (Line 3) | **A4** "Place Line 3" with the Ties pair. |
| | **Backhand** (Reaction) | **B1** / **B2**; Use: damage, then **A3** Pushed 2. |

### 2.4 The remaining pick-bar callers (word options), for completeness

Damage card choices asked of the creature's owner ("Vigor first / Resolve first", `ccdamage.mjs` 160-172, the socket one with `cancel: ""`);
the [C] damage's pool (`ccdamage.mjs` 196); an area's Version when its Versions differ in size or rounds (`actions.mjs` 698: no current card);
"Who gains Guard?" (`inline.mjs` 664: only for `who:pick`, no current card); Empowered's damage kind (`explode.mjs` 90, no Cancel); a
condition's or effect's origin (`conditions.mjs` 206, `fxapplied.mjs` 64, `fxsheet.mjs` 390: GM tools); Lingering add / end
(`statuspal.mjs` 91: the GM's status palette).

---

## 3. Groups (same entry, same controls), and the one to mock up

| # | Group | Members | Mock up this one (the most crowded) | Differences that could conflict |
|---|---|---|---|---|
| G1 | **Free movement** (A1) | Advance, Evade, Crawl, Tumble, Sneak; a dragged Advance; card movements (Darting Blade, Volley, Footwork, Slip Away, Circling Shot T3, Slipping Touch T1, Blood for Blood) | **Circling Shot Tier 3**: Evade with the "ending no farther from Orc Warrior (3 sq.)" note: 3 lines of text, the count, Advance + Undo + End move (state `evade-card`, 92 px tall). | **Evade vs Advance:** an Evade has a third button, **Advance** (it turns the Evade into an Advance; then it reads **Evade** and the text becomes "Advance now (triggers reactions). Drag your token."); an Advance has only Undo and End move, so **Undo sits 68 px further left** in an Advance. The swap's two labels have different widths (Undo shifts when clicked). A card's Advance says "without spending AP", a Basic one doesn't. Crawl, Tumble and Sneak reuse the Advance / Evade wording: nothing says Crawl ignores Difficult Terrain, Tumble passes through enemies, Sneak keeps Hide. Fleet changes only the number. |
| G2 | **A Setup's movement** (A2) | Strafe, Reckoning, Lay On Hands, Snap Shot, Circling Shot, Ricochet, Pass Through, Hallowed Stance | **Ricochet** (3 lines: "You must Advance 2. This Advance doesn't count as leaving your square for other cards. Move your token, then Continue.", `setup-ricochet`, 92 px). | **Lay On Hands** has no roll: the button reads **Continue** (67 px) instead of **Continue: the roll** (104 px). Snap Shot's is a Reaction (Cancel the Action gives up the Reaction). Ricochet's "must": Continue with squares left warns. The text is the card's own Setup sentence, any length. |
| G3 | **Forced Movement** (A3) | Shove, Haul, Relocate; Sworn Blade, Drawing Light, Bulwark of Faith, Hold the Line (Rescue), Trick Shots, Strafe T3, Seizing Cut, Word of Radiance, Reckoning, Backhand | **A Slide or a Reposition with a step taken** (Bulwark's Slid 1, Relocate's Reposition 5): text + the rule's small print + the result + Rules + Take back a step + Don't move it (`forced-slide`, `forced-repo`: 107 px; a Push with a long result: 120 px). | **Push and Pull have no "Take back a step"** (2 buttons, Don't move it the same place). Pull's sentence is the longest ("Toward X: click the square where it ends (its own square: a Collision)"). The result line ("Wall: 1 unused, 3 Vigor damage (1 of 2 squares aimed (maximum 2))") appears only while the mouse is on a square and can be two lines. |
| G4 | **Area placement** (A4) | Volley, Covering Fire (Burst within the weapon's range), Crack the Ground (Line 3) | **Crack the Ground's Line** with a tie: text, count, the Ties pair (label + Left + Right + the Tab key) and Cancel (`area-line`, 65 px). | A Burst has no Ties (Cancel alone in its row) and has the **Too far** warning in place of the count; a Line never has "within". **The title "Place Line 3" / "Place 3 Burst within 15 sq." is not shown** (P2). |
| G5 | **Pick bar, words** (A5) | Judge, Charge's weapon, Seek, Point Out, Tend's Rally, a Critical row, Drawing Light's "Slide instead?", Darting Blade's stow, Shake Off, Move back, Ricochet's bounce, Rime Strike's Ice Pillar, the **area apply** (War Howl, Word of Radiance, Reckoning, Consecrated Ground, Dying Flare), the damage-card choices | **Move back** (2 lines of text, 3 long options on two rows, Cancel: `moveback`, 111 px), and **Judge with four enemies** (4 names on two rows + Later: `judge`, 98 px). | The way out varies: **Cancel**, **Later** (Judge), none (`cancel: false`: Empowered's kind), **an empty button** (`cancel: ""`: Darting Blade's stow, Point Out, Ricochet, the socket damage choice: P7), none because an option is "no" ("Don't apply", "Not now": `hasNo`). The **Ice Pillar** has no option button (its squares are clicked on the map). The **area apply** options carry the creature's name ("Apply, not Orc Warrior") and swap order by the card's "affect the creature it is around" setting. "You (Kaela)" is drawn green in the dark theme only. **Darting Blade's stow is the only Interact question.** |
| G6 | **Pick bar, pictures** (A6) | The squad's pick; the Push of several (Word of Radiance, Reckoning, any `pick:yes`); Empowered's creature | **The squad's pick with 6 to 8 Minions** (`squad8`: two rows of pictures + Cancel, 98 px), **and the Push of several** (`push-several`). | The squad: a number badge on each picture, Cancel. The Push of several: **Done: the rest stay** at the left and no Cancel; a creature already moved keeps its place, **off**; a small "1 of 3 moved: ..." line; a picture's name may carry its own distance ("Goblin Sneak 2 (Pushed 2)") on hover only. Empowered: no button at all (a pick is required). Hover names are the one allowed tooltip (`data-tooltip`, t264). |
| G7 | **The Charge** (A7) | Charge (Basic), any `@Move[charge]` card | **Target picked and blocked, with a tie** (`charge-1`, 91 px): text, the enemies' pictures (the one picked "on"), Ties, Charge anyway, Give up · 2 AP back. | Before a target: Charge is off, Give up filled, the text lists enemies too close / too far (cut: P11). With a clear line: Charge filled, Give up outline. "Too close": Charge off. **Unique.** |
| G8 | **The Charge's Basic Attack** (B3) | Charge | `chargeuse` (one line + Basic Attack (1A) + Cancel, 51 px) | Unique; marked `pulse` (no longer animated: P18). |
| G9 | **A Reaction waiting** (B1) | Rebuke, Shield of Faith, Bulwark of Faith, Snap Shot, Slip Away, Bear the Blow, Goblin Shriek, Dying Flare, Blood for Blood, Backhand | **Two at once** (Shield of Faith + Bulwark of Faith on the same Strike, `rx2`): each 61 px; with a third line they overflow. | The cost reads "Use · 1R" or "Use · 0R" (Dying Flare, Bear the Blow). The sentence is the moment's: "X moves", "X ends its turn", "X's Strike would damage Y", "X takes N damage from Y", "X goes Down", "X would go Down (N damage)", "X's damage reaches its Health Pool", "X makes a Strike against Y, Z", "X stands up": one to two lines, never cut. Two Reactions on one moment repeat the same sentence. |
| G10 | **Another creature's Reaction** (B2) | the same cards, for another creature | `rxjump` (one line, 25 px) | "Kaela · Snap Shot (1R)" cut with an ellipsis; **Select** jumps to that creature. |
| G11 | **Granted** (C1) | Slip Away's Interact; any granting effect | `granted` (two sources: 52 px each) | A use "waits" (Slip Away's: the tab doesn't switch to it) or not; a line per use left, named for its target ("Basic Attack → Goblin Sneak 2"); one Cancel per source. |
| G12 | **Prone / Grabbed / Immobilized / Unloaded** (C4-C6) | Trip, Commandment (Kneel), Volley's Critical; Binding Light; Crushing Grip, Seizing Cut; any unloaded weapon | **Prone and Grabbed** (`prone`: Stand · 1 AP, Crawl 1 · 1 AP, Crawl 3 · 2 AP, Break Free · 1 AP on two rows, 47 px). | Grabbed / Immobilized: one button. Unloaded: the weapon names in the title ("Unloaded · Hunting Bow, Recurve Bow", can wrap) and a button per Version; a Version that can't be used is shown off. |
| G13 | **Hiding** (C2) | Hide, Sneak, Point Out (pointed rows), Seek's effect | `hiding` (title, the Add line, two rows: 113 px) | Folded: its title only. A "Pointed out" row has no state button to flip (a label in its place). With nothing listed: "Not hiding from anyone. To add a creature, target it." |
| G14 | **Marks / Marked by** (C3) | Judge, Oath of Burden; Taunted (Jeer, Challenge), Daunted (Reckoning), Grabbed (Crushing Grip, Seizing Cut) | `marks` (both entries) | "Marks · by you · N" on the marker, "Marked by · others · N" on the carrier; the condition's word sits in a button-looking label that is not a button (P15). |

**Lucas's example, answered.** Evade and Advance look alike in the tab, but **differ in the third button** (the Evade's **Advance / Evade**
swap), which moves Undo between the two and changes width when clicked, in the text after a swap, and in what "Drag your token" allows. A
mockup of the Evade covers the Advance only if Undo's slot is the same in both. **Darting Blade's Interact (the stow question) is unique for
now:** a word pick with two options and, by a bug, an empty way-out button.

---

## 4. The exact style

### 4.1 Tokens (`styles/tokens.css`; dark is `:root, .theme-dark`, light is `.theme-light`)

| Token | Dark | Light | Used for |
|---|---|---|---|
| `--ui-panel` | `#1f1813` | `#f4ebd8` | the HUD's surface (82% over the map, blurred) |
| `--ui-panel-2` | `#282019` | `#e7d9ba` | the right column's surface: `color-mix(panel-2 55%, panel)` = **`#241c16`** dark, **`#ede1c8`** light |
| `--ui-bg` | `#16110e` | `#e8ddc6` | list entry fill: `color-mix(bg 45%, transparent)` = `rgba(22,17,14,.45)` / `rgba(232,221,198,.45)`; `kbd` fill |
| `--ui-hairline` | `rgba(168,133,64,.28)` | `rgba(125,91,31,.28)` | column's left line, tab bar's bottom line, Hiding's Add line |
| `--ui-rule-gold` | `#a88540` | `#78571e` | the question box's 3 px left bar, the selected tab's 2 px underline, Granted's 2 px bar, hover borders |
| `--ui-warn-bg` | `rgba(184,122,56,.12)` | `rgba(158,92,20,.12)` | the question box's fill; the Charge (1A) entry's fill |
| `--ui-border` | `#56432c` | `#9c814c` | a quiet list entry's 3 px bar, the scrollbar thumb, `kbd` border |
| `--ui-ink` | `#efe6d5` | `#24190f` | text, outline buttons' text |
| `--ui-mute` | `#b8a589` | `#594631` | a list entry's sentence, Hiding's tags |
| `--ui-faint` | `#87755d` | `#826d52` | the tab count, the × remove |
| `--ui-gold` | `#d1ad62` | `#735016` | the selected tab, the count of squares / area (`.lb-stat`), list tags (`.tg`), Granted's header, `kbd` text |
| `--ui-bane` | `#e0968f` | `#852b25` | "Too far", the × on hover |
| `--ui-boon` | `#9ebee8` | `#244775` | Hiding's state marks (the dashed / half circles) |
| `--ui-btn-primary-bg` / `-hover` / `-ink` | `#7d5b1f` / `#916a24` / `#f5ecd8` | `#7d5b1f` / `#916a24` / `#f7f0e0` | filled buttons |
| `--ui-btn-secondary-bg` / `-hover` / `-border` | `#32271e` / `#3f3126` / `#665036` | `#e7d9ba` / `#dacaa1` / `#8c703c` | outline buttons |
| `--ui-btn-rx-bg` / `-hover` / `-border` | `#523466` / `#63407a` / `#6e4a87` | `#4d2f61` / `#3f2552` / `#66427d` | the urgent dot, urgent entries' bar, their main button |
| `--ui-rx-bg` | `rgba(82,52,102,.22)` | `rgba(77,47,97,.11)` | urgent entries' fill |
| `--ui-chev` | `#f5ecd8` | `#24190f` | Hiding's chevron |
| `--ui-radius-sm` / `-md` | 2 px / 3 px | same | buttons / the HUD's frame |
| `--ui-font-body` | "Source Sans 3" | same | everything in the tab |
| `--ui-font-display` | "Source Serif 4" | same | meant for the tab's label, but overridden (P19) |

**Hard-coded colors still reaching the tab** (old rules in `system.css` / `theme.css` that the overhaul left): the Forced Movement result
`.lb-res` **`#f3d39c`** in both themes (`system.css` 2615); the squad's number badge: fill `var(--hud-bg, #1f1c18)` (the variable is not defined,
so `#1f1c18` in both themes), border `var(--s-gold)` (= `--ui-gold`), text `#ece3cf` (`system.css` 3786); the picture hover outline `var(--s-stamp)`
(= `--ui-btn-primary-bg`, `system.css` 3787); "You (...)" option `#8fd69b` text and border, **dark theme only** (`theme.css` 1335).

### 4.2 The column and the tab bar (`hud.css` 737-833)

| Element | Box | Type | Color |
|---|---|---|---|
| `.h3-side` | 298 x 172; padding 6 px 9 px; border-left 1 px `--ui-hairline`; `overflow: hidden`; flex column | 12.5 px / 1.35 Source Sans 3 (inherited) | fill `#241c16` / `#ede1c8` |
| `.h3-rtabs` | flex, gap 2 px; padding-bottom 3 px; border-bottom 1 px `--ui-hairline`; margin-bottom 4 px; 279 x 24 | | |
| `.h3-rt` (a tab) | height 20 px, padding 0 6 px, radius 2 px; the selected one: a 2 px `--ui-rule-gold` line 4 px below it (x 4 px in from each side); hover fill `--ui-hover` | **12 px bold small caps, Source Sans 3** (P19) | `--ui-mute`; selected `--ui-gold` |
| `.h3-udot` | 6 x 6 circle, before the word | | `--ui-btn-rx-border` |
| `.h3-rcnt` (count) | after the word, gap 4 px | 10 px bold, normal caps | `--ui-faint`; on the selected tab `--ui-mute` |
| `.h3-sit` (the pane) | x 10, y 34, 279 x 132; flex column, **gap 4 px**; padding-right 3 px; `overflow-y: auto`; scrollbar `thin`, thumb `--ui-border` (Chrome draws the standard thin bar, about 10 px, so content narrows to 266 px) | | |

### 4.3 The question box and its bar (A1-A7): `hud.css` 840-917, `overlays.css` 380-449, `sitframe.mjs askHtml` 22-33

**Markup every question shares** (from `askHtml`; the bands in this order, each present only when the caller gives it):

```html
<div class="hb-ask">                                                    <!-- the box -->
  <div class="twod12-linebar twod12-<kind> in-hud in-side">            <!-- kind: setupbar freebar | setupbar | setupbar forcedbar | areabar | pickbar [squadpick] | chargebar -->
    <i class="fa-solid fa-... lb-ic"></i>                              <!-- HIDDEN in the HUD -->
    <span class="lb-head"><b>Title</b> <span class="lb-tag">tag</span></span>   <!-- HIDDEN in the HUD (P2) -->
    <span class="lb-text" style="--n:2">The sentence ...</span>        <!-- --n (lines kept) is unused in the HUD -->
    <span class="lb-stat ...">what changes</span>                       <!-- the count, "Too far", the result; EMPTY spans take no height -->
    <span class="lb-side lb-opts"> option buttons </span>              <!-- pick bars, the Charge -->
    <span class="lb-keys"><kbd>Esc</kbd> ...</span>                    <!-- HIDDEN in the HUD -->
    <span class="lb-acts"> [main buttons] <span class="lb-sp"></span> [the way out .lb-give] </span>
  </div>
</div>
```

| Element | Box | Type | Color (dark / light via tokens) |
|---|---|---|---|
| `.hb-ask` | full width 276 px; padding 5 px 7 px; **border-left 3 px `--ui-rule-gold`**; radius 0 2 2 0; content 259 px wide | | fill `--ui-warn-bg` |
| `.twod12-linebar` (in the box) | flex **column**, gap 3 px, no padding / border / fill | 11 px / 1.25 | |
| `.lb-text` | full width, wraps freely (no line limit, except the Charge: P11) | **10.5 px / 1.25 (13.1 px a line)**, regular; `<b>` bold | `--ui-ink` |
| `.lb-text small` (Forced Movement's rule) | display block (`system.css` 2614) | **11 px**, opacity .75 | `--ui-ink` at 75% |
| `.lb-stat` | full width; 13.2 px a line; **0 px when empty** | 11 px / 1.2 **bold**; the number in `<b>` | `--ui-gold`; `.lb-warn` `--ui-bane`; `.lb-res` `#f3d39c` |
| `.lb-opts` | flex, wrap, gap 4 px; font 12.5 px (`overlays.css` 396 `.lb-side`) | | |
| `.lb-acts` | flex, wrap, gap 4 px, margin-top 2 px; `.lb-sp` (flex 1) pushes the way out to the right | | |
| a bar button (all of them: options, main, way out) | **height 21 px**, padding 0 6 px, border 1 px, radius 2 px, inline-flex, gap 3 px, nowrap | **10 px / 19 px bold** | outline: fill `--ui-btn-secondary-bg`, border `--ui-btn-secondary-border`, text `--ui-ink`; hover border `--ui-rule-gold`, fill `-hover` |
| `.lb-go`, `.fill` (main) | the same box, border transparent | the same | fill `--ui-btn-primary-bg`, text `--ui-btn-primary-ink`; hover `-hover`. **No disabled style** (P4) |
| `.lb-give` (the way out) | the same | the same | outline; with `.fill` (the Charge's Give up when it is the only choice) filled |
| a picture option `.lb-opt.sq` | **34 x 21 px** (width 34 from `overlays.css` 448; height 21 and padding 0 6 px from `hud.css` 894 win over `system.css` 3784's 40 x 40); the picture inside **20 x 19 px** (Charge: 19 x 19) | | outline button; hover / map-hover: 2 px outline `--ui-btn-primary-bg` |
| the number badge `.lb-num` (pick bar only) | absolute, bottom-right corner (-1 px), **14 x 14 px**, padding 0 3 px, border 1 px | 11 px / 12 px bold | fill `#1f1c18`, border `--ui-gold`, text `#ece3cf`. **It covers the right two thirds of the 20 px picture.** In the Charge it is not a badge: the digit sits beside the picture, 10 px bold. |
| `.lb-ties` (Line, Charge) | inline-flex, gap 6 px: "Ties" label, Left, Right, `kbd` Tab | label **12.5 px** regular | the chosen side's `.on` is **not drawn** (P5) |
| `kbd` (Tab) | padding 1 px 5 px, border 1 px `--ui-border`, radius 2 px; 31 x 17 | 10.5 px | fill `--ui-bg`, text `--ui-gold` |

**Each question, measured (y from the column's top; the pane starts at y 34 and ends at y 166):**

| State | Box height | Text lines | Stat | Options | Buttons row (y; buttons: x, width) |
|---|---|---|---|---|---|
| `area-burst-0` (Burst, mouse off the map) | 52 | 1 ("Click on the map to place.") | empty | | y 60: Cancel 236, 43 |
| `area-burst-1` (placed) | 65 | 1 ("Click to place.") | "2 enemies, 1 ally · cut by wall" | | **y 73**: Cancel (moved 13 px down) |
| `area-burst-far` | 52 | 0 | "Too far (17 sq., max 15)." (bane) | | y 60 |
| `area-line` | 65 | 1 | "2 enemies" | | y 73: Ties 20 ("Ties" + Left 47, 31 + Right 84, 38 + Tab 31x17), Cancel 236 |
| `area-apply` (War Howl) | 86 | 2 | | y 68: "Apply, not Orc Warrior" 111, "Apply, Orc Warrior too" 111 | y 94: Cancel |
| `evade-basic` | 78 | 2 | "3 squares left" | | y 86: Advance 20, 64 · Undo 88, 51 · End move 222, 57 |
| `advance-basic` | 65 | 1 | "4 squares left" | | y 73: Undo 20, 51 · End move 222, 57 |
| `evade-card` (Circling Shot T3) | 92 | 3 | "1 square left" | | y 100: Advance · Undo · End move |
| `setup-strafe` | 65 | 1 | "6 of 6 squares left." | | y 73: Continue: the roll 20, 104 · Cancel the Action 189, 90 |
| `setup-ricochet` | 92 | 3 | "2 of 2 squares left." | | y 100 |
| `setup-loh` | 78 | 2 | "5 of 5 squares left." | | y 86: Continue 20, 67 · Cancel the Action 189, 90 |
| `forced-push` (result shown) | **120** | 1 + 3 small | 2 lines (result) | | **y 128**: Rules 20, 51 · Don't move it 206, 73 |
| `forced-slide` | 107 | 2 + 3 small | empty | | y 115: Rules · Take back a step 75, 99 · Don't move it |
| `forced-repo` (a step taken) | 107 | 1 + 3 small | "Reposition 3 squares" | | y 115 |
| `push-several` | 87 | 2 (+ small "1 of 3 moved") | | y 69: 3 pictures (one off) | y 95: Done: the rest stay 20, 109 (no way out) |
| `squad` (4 Minions) | 73 | 1 ("Which one goes now?") | | y 55: 4 pictures, 34 x 21, 4 px apart | y 81: Cancel |
| `squad8` | 98 | 1 | | y 55 and y 80: 6 + 2 pictures | y 106: Cancel |
| `empowered` | 65 | 2 | | y 68: 3 pictures | none |
| `charge-0` (before a target) | 91 | 2 (clamped, "…") | | y 69: 2 pictures; Ties at x 140 (off) | y 99: Charge 20, 45 (off, drawn filled) · Give up · 2 AP back 183, 96 (filled) |
| `charge-1` (blocked, tie) | 91 | 2 (clamped) | | y 69: pictures (picked one not marked) + Ties | y 99: Charge anyway 20, 81 · Give up 183, 96 |
| `charge-weapon` | 86 | 2 (the question itself hidden) | | y 68: 2 options | y 94: Cancel |
| `judge` | 98 | 1 | | y 55, 80: 4 names on two rows | y 106: Later 242, 37 |
| `stow` (Darting Blade) | 73 | 1 | | y 55: Stow Dagger, Keep in hand | y 81: **an empty button 14 x 21** at x 265 |
| `crit` | 65 | 2 | | y 68: Pierce, Slash, Don't apply | none |
| `moveback` | **111** | 2 | | y 68, 93: 3 options on two rows | y 119: Cancel |
| `icepillar` | 49 | 1 | | none | y 57: Cancel |

### 4.4 List entries (B and C): `hud.css` 919-1101, `hudview.mjs` 151-177, `marks.mjs` 34-42

**B1 A Reaction waiting / B3 the Charge (1A) / C4-C6** use one markup (`sitItemHtml`):

```html
<div class="h3-si [pulse]">
  <div class="h"><b>Rebuke</b><span class="tg">Reaction</span></div>
  <div class="t">Orc Warrior moves</div>                                  <!-- absent when there is no sentence (Prone, Charge) -->
  <div class="bs">
    <button class="hb-btn" data-hud="rx" data-k="rxUse">Use · 1R</button>  <!-- main buttons from the left -->
    <span class="h3-sp"></span>                                           <!-- only when a quiet button follows -->
    <button class="hb-btn q" data-hud="rx" data-k="rxPass">Pass</button>  <!-- the quiet one, at the right end -->
  </div>
</div>
```

| Element | Box | Type | Color |
|---|---|---|---|
| `.h3-sit-urg`, `.h3-sit-avail` | flex columns, gap 4 px / 3 px | | |
| `.h3-si` | 276 wide; padding 4 px 6 px; **border-left 3 px**; radius 0 2 2 0; flex column, gap 3 px | | quiet: bar `--ui-border`, fill `color-mix(--ui-bg 45%)`; **urgent** (in `.h3-sit-urg`): bar `--ui-btn-rx-border`, fill `--ui-rx-bg`; `.pulse`: bar `--ui-rule-gold`, fill `--ui-warn-bg` |
| `.h` (title line) | flex, space-between, gap 5 px; 14.8 px | 11 px; the name bold | `--ui-ink` |
| `.tg` (tag at the right: REACTION, STRIKE, MOVE, WEAPON) | | **9.5 px bold UPPERCASE, letter-spacing .04em** (P30) | `--ui-gold` |
| `.t` (sentence) | wraps, no limit; 13.1 px a line | 10.5 px / 1.25 | `--ui-mute` |
| `.bs` | flex, wrap, gap 4 px | | |
| `.hb-btn` (main) | **18.5 px tall**, padding 2 px 7 px, border 1 px, radius 2 px, nowrap | 10 px bold | filled `--ui-btn-primary-bg`; **in the urgent list** `--ui-btn-rx-bg` with `--ui-btn-rx-border`; hover `-hover`; disabled opacity .45 |
| `.hb-btn.q` (quiet) | the same | the same | outline `--ui-btn-secondary-*` |

Measured: `rx` 61 px tall (title y 38, sentence y 56, buttons y 72: Use · 1R 51 px, Pass 36 px at x 244); `chargeuse` 51 px; `prone` 47 px with
its four filled buttons on two rows (Stand · 1 AP 68, Crawl 1 · 1 AP 75, Crawl 3 · 2 AP 75, Break Free · 1 AP 89); `extras` Immobilized 47 px +
Unloaded 47 px (the off Reload at .45 opacity).

**B2 Another creature's Reaction** (`hudview.mjs` 200):

```html
<div class="h3-rxjump"><span class="rj-txt"><b>Kaela</b> · Snap Shot (1R)</span><button class="hb-btn" data-hud="pickactor">Select</button></div>
```

One line 25 px: padding 3 px 6 px, border-left 3 px `--ui-btn-rx-border`, fill `--ui-rx-bg`, 10.5 px; the text cut with an ellipsis; Select a
purple filled `.hb-btn` at the right (x 237, 43 x 18.5).

**C1 Granted** (`hudview.mjs` 201-208; `hud.css` 1062-1100), one block per source:

```html
<div class="hb-gr [wait]">
  <div class="hb-grh"><span class="src">Granted by Slip Away</span><button class="hb-btn q" data-hud="grantcancel">Cancel</button></div>
  <div class="hb-ln" data-hud="line"><b>Interact</b><span class="h3-ap">0</span>
    <span class="hb-sts"><button class="hb-st" data-hud="grant" aria-label="Use Interact, 0 AP">0 AP</button></span><span class="r">from Slip Away</span></div>
</div>
```

Block: padding 4 px 6 px, **border-left 2 px `--ui-rule-gold`** (the others are 3 px), fill `color-mix(--ui-bg 45%)`, flex column gap 3 px, 52 px
for one line. Header: 10 px bold `--ui-gold`, the source cut with an ellipsis, Cancel quiet at the right (45 x 18.5). A line: min-height 20 px
(22 measured), the name 11 px semibold ink, its use button the stamp **"0 AP", 29 x 14.5 px**, padding 1 px 5 px, 10 px bold, filled primary;
`.h3-ap` and `.r` hidden. `.wait` has no style of its own.

**C2 Hiding** (`hudview.mjs hidingHtml`; `hud.css` 1005-1060):

```html
<div class="h3-si h3-hd [folded]">
  <button class="h h3-hd-fold" aria-expanded="true"><b>Hiding</b><span class="tg">from Hide · 2</span><i class="fa-solid fa-chevron-down"></i></button>
  <div class="h3-hd-add"><div class="t">Add against <b>Ogre Chieftain</b>:</div>
    <div class="bs"><button class="hb-btn q" data-hud="hideadd" [disabled]><svg class="hm">…</svg>Unsensed</button><button class="hb-btn q" …>Hidden</button></div></div>
  <div class="h3-hd-r"><svg class="hm">…</svg><span class="nm">Goblin Sneak 1</span>
    <button class="hb-btn q h3-hd-st" data-hud="hideflip">Unsensed</button><button class="h3-hd-x" data-hud="hiderm">✕</button></div>
</div>
```

Title: a full-width button 15.8 px, "Hiding" 11 px bold, tag 9.5 px semibold `--ui-mute` (normal case here), chevron 9 px `--ui-chev`. The Add
block: its sentence 10.5 px mute, the two quiet buttons 19.5 px tall with their 11 px marks, a hairline under it. A row: 20.5 px, the mark 12 x 12
`--ui-boon`, the name 10.5 px semibold (ellipsis), the state button quiet 18.5 px, the remove **× 15 x 14 px**, 11 px faint (hover `--ui-bane`).

**C3 Marks / Marked by** (`marks.mjs placedHtml`): the same frame as Hiding (title button "Marks · by you · 2" or "Marked by · others · 1"), its rows
an icon (crosshairs for a mark, link for a condition), the name, **the condition's word in a `<span class="hb-btn q">` that looks like a button but
is not one**, and the ×.

### 4.5 Scrolling and what it does

The pane scrolls as one column (`overflow-y: auto`). Measured: `rx2` (two Reactions + another's) is 153 px of content in 132; the `crowded` state
(an Evade question + a Reaction + Granted + Hiding + Prone) is **339 px**: the Reaction's Use button is at y 154 to 173, partly below the pane's
bottom (166). When the scrollbar appears every right-aligned button moves about 10 px left (End move x 222 to 212, Pass 244 to 234).

---

## 5. Problems

### 5.1 Lucas's own notes

1. **"Minion selection in the situational tab is too small, words are too small there."** (playtest 19; `foundry-backlog.md` 35: "gather
   everything else on that tab first, a mockup for each piece, in its own pass".)
2. **"For later: the Charge needs a better selector of where it ends ... the path picks the square by itself"** (`foundry-backlog.md` 66,
   playtest 13; with the path search after Stage 0).
3. **"Push: Tab to change the path"** (straight back, then diagonally), as the Line's Ties (`foundry-backlog.md` 77, playtest 12).
4. **"When using the area, if I move it around, the 'Cancel' button on the hud also moves around [...] Lets make all buttons of the situational
   tab be fixed"** (after playtest 8; `sit-fixed/README.md`). Built in v0.0.529; **largely undone by the overhaul** (P8).
5. **The Charge's Basic Attack "needs to have the blinking as well and a cancel button"** (v0.0.514). The blinking is gone (P18).
6. Earlier: **"Tokens cover all the Situational area, covering all of it, having to scroll"** (checklist v0.0.459; the fix made the pictures
   small, which is today's note 1) and **"the situational button doesnt do anything and is cutting off since its very long"** (`rv-cards`,
   fixed v0.0.538-539; long labels remain a risk).

### 5.2 Problems found in the code and the replica

| # | Problem | Where it happens |
|---|---|---|
| **P1** | **The pictures are 34 x 21 px with a 20 x 19 px image, and the squad's 14 x 14 number badge covers two thirds of it.** Three rules fight: `system.css` 3784 (40 x 40, `all: unset`), `overlays.css` 448 (34 x 34) and `hud.css` 894 (every bar button: height 21, padding 0 6 px), which wins the height and the padding. Lucas's note 1. | A6 (squad, Push of several, Empowered), A7 (the Charge's enemies) |
| **P2** | **Every question's title is hidden** (`hud.css` 866-868 hides `.lb-head`, with the icon and the keys). The text that remains often has no subject, starts in lower case, or loses the question itself: the squad's "Goblin Sneak · 4 of the squad left" (only "Which one goes now?" stays); Judge's "Judge" ("which creature? Click its token."); "Pushed 3" in the Push of several ("away from Durgan: click a creature"); "X is Pushed up to 2 squares" (who moves, how far); "Place 3 Burst within 15 sq." ("Click on the map to place."); the Setup's Action name; **the Charge's weapon question** ("Charge: which Melee weapon do you attack with?" is gone; only "The Charge stops where..." stays); the Charge's state ("Charge → Orc Warrior · blocked / too far / 6 squares"); a Critical's Action name; Drawing Light's target ("is Bloodied (Drawing Light)"); "Empowered"; "Tend"; "Ice Pillar"; the area apply's Action ("apply the area shown on the map?"). | all of A1-A7 |
| **P3** | **The words are small:** question text 10.5 px, every button 10 px bold, tags 9.5 px, stat 11 px, the Hiding rows 10.5 px; the Actions deck beside it uses 12 px. Lucas's note 1. | the whole tab |
| **P4** | **An off button looks on.** Disabled bar buttons keep the full primary fill (no `:disabled` rule for `.twod12-linebar button` in `hud.css`; only `.hb-btn:disabled` has opacity .45): Undo before a move, Take back a step before a step, Charge with no target or too close, the Ties with no tie. | A1, A3, A4, A7 |
| **P5** | **The chosen option is not drawn:** the Charge's picked enemy (`.on`, `aria-pressed`) and the Line's / Charge's chosen tie side (`.on`) look like the others (`overlays.css` `button.on` is beaten by `hud.css` 894). | A4 Line, A7 |
| **P6** | **The map hover doesn't light the matching word button:** `.lb-opt.hover` (`system.css` 1488) is beaten by `hud.css` 894; only the pictures keep their outline. A creature named in two places (map ring, button) can't be matched. | A5 with creatures (Judge, Point Out, Tend, bounce) |
| **P7** | **An empty way-out button** (14 x 21 px, no label) when a caller passes `cancel: ""` meaning "no Cancel": `pickBarHtml` treats "" as a label (`pickbar.mjs` 23). Clicking it cancels. | Darting Blade's stow (`move.mjs` 636), Point Out (`actions.mjs` 1758), Ricochet's bounce (`bounce.mjs` 29), the damage choice through the socket (`ccdamage.mjs` 160) |
| **P8** | **Buttons move again (rule A lost):** an empty `.lb-stat` takes no height, so the area's Cancel drops 13 px when the mouse enters the map (y 60 to 73) and rises again on "Too far"; the Forced Movement's buttons move when the result appears, grows to two lines, or clears; the text wraps differently per sentence, so the way out is at a different height in every question (y 57 to 128); the Evade / Advance swap changes the label width; a scrollbar shifts right-hand buttons 10 px; a new Reaction or question arriving pushes everything below it. | A1-A7, the list |
| **P9** | **Urgent things fall below the fold.** A tall question (up to 120 px of the 132) leaves no room: a Reaction that arrives during it is drawn under it, its Use button half hidden (the `crowded` state, y 154-173); the Reactions' own two-at-once case already overflows (153 px). The tab shows only a count. | the stack |
| **P10** | **Forced Movement is the tallest question:** the rule's small print (3 lines, 11 px: larger than the 10.5 px sentence, at 75% opacity) is shown, though rule A left it out; the result is in hard-coded `#f3d39c`, **unreadable on the light theme**. 120 px of 132. | A3 |
| **P11** | **The Charge's text is clamped to two lines** (`system.css` 1387: height 2.6em, line-clamp 2): the list of enemies too close / too far is cut with "…". Its first sentence reads "(on the map, or pick it here). You run..." because its lead went to the hidden title. The reason for a disabled Charge ("too close") is in the hidden tag. | A7 |
| **P12** | **The Ties control is out of scale and confusing:** its label is 12.5 px (the largest text in the tab), and the `Tab` key is drawn as a gold boxed `kbd` 31 x 17 in the button row: it looks like a fourth button. The Line puts the Ties in the same row as Cancel. | A4 Line, A7 |
| **P13** | **Two button systems in one tab:** questions use 21 px buttons (padding 0 6 px, brown primary), list entries 18.5 px (padding 2 px 7 px; purple primary when urgent, brown otherwise), Granted 14.5 px stamps, Hiding's × 15 x 14. The way out is an outline everywhere but the Charge's (filled when it is the only choice). | everywhere |
| **P14** | **Small targets:** the × remove 15 x 14 px; the Granted stamp "0 AP" 29 x 14.5; the pictures 34 x 21; most buttons 18.5 or 21 px high. | C1, C2, C3, A6 |
| **P15** | **What looks like a button isn't, and the reverse:** Marks' "Judged" / "Taunted" / "Bound Ally" are `<span class="hb-btn q">` (outline button look, no action); Prone's four buttons are all filled (no main choice); Hiding's state button flips on click but reads as a label. | C3, C4, C2 |
| **P16** | **The squad's question lands in the wrong creature's tab:** asked of the GM, it goes into whatever HUD is up (`hudAskSlot`), often the PC who just ended its turn; with its title hidden nothing says it is about the Minions. | A6 squad |
| **P17** | **Granted is hard to read as "uses you have":** the stamp "0 AP" is the only button; the waiting state has no style; its 2 px bar differs from the others' 3 px; the header repeats "Granted by" for each source. | C1 |
| **P18** | **The "pulse" no longer pulses:** the keyframes remain (`system.css` 3293) but the rule that used them was stripped; the Charge (1A) entry is a static gold-barred box. Lucas's note 5. | B3 |
| **P19** | **The tab's label is not in the display font:** `hud.css` 36-43 gives every HUD button Source Sans 3 and beats `.h3-rt`'s Source Serif 4. | the tab bar |
| **P20** | **The area apply is ambiguous:** three ways out ("Apply, not Orc Warrior", "Apply, Orc Warrior too", Cancel) where the creature it is around is named, not "you"; their order swaps with the card's setting, so the same place means different things on different Actions. | A5 area apply |
| **P21** | **The keyboard keys are hidden** (`.lb-keys`), so Esc, Enter, Backspace, Ctrl+Z are invisible; only the Ties' Tab shows (P12). | A1-A4 |
| **P22** | **Row counts change with the data:** Judge with 4+ enemies, the squad with 7+, Prone with Break Free, Move back's options: an extra row each, pushing the way out down. | A5, A6, C4 |
| **P23** | **Repeated and unbounded sentences:** two Reactions on one moment print the same sentence twice; a "makes a Strike against A, B, C" sentence has no line limit. | B1 |
| **P24** | **Free-movement texts don't say the special rules:** Crawl ignores Difficult Terrain, Tumble passes through enemies, Sneak keeps Hide; Basic Advance vs a card's Advance "without spending AP". | A1 |
| **P25** | **The Evade's buttons read as three equal choices:** Advance (swap) and Undo are both filled like main actions, though the main act (dragging the token) is on the map. | A1 |
| **P26** | **Light theme gaps:** the result `#f3d39c` (P10); "You (Kaela)" is green in dark only; the squad badge is dark in both. | A3, A5, A6 |
| **P27** | **Two questions at once** (a Setup's movement and a pick) stack in the box with no separation; the first's buttons and the second's look like one bar. | `.hb-ask` |
| **P28** | **Boxes inside boxes:** the question box inside the pane, Hiding's Add block with its own rule inside its box, Granted's header inside its box (STYLE-3 dislikes "boxes inside boxes"). | the list |
| **P29** | **Context the tab doesn't give:** an Evade bar names no Action after a card (Volley's Evade 2 reads like a Basic Evade); a Setup bar after the overhaul shows the Setup sentence with no Action name; a Reaction entry doesn't say whose turn or which creature triggered when the sentence is short ("Orc Warrior moves": which Orc Warrior?). | A1, A2, B1 |
| **P30** | **Spaced capital micro-labels**, which STYLE-3 names as an "AI feel" trait: the tags REACTION / STRIKE / MOVE / WEAPON (9.5 px, uppercase, letter-spacing .04em, gold). | B1, B3, C4-C6 |

---

## 6. Solutions (2 or 3 for each, within STYLE-3 and the fixed 298 x 172 column)

Costs: "CSS" = a rule in `hud.css` only; "markup" = a pure function changes (`sitframe.mjs`, `pickbar.mjs`, `hudview.mjs`) and its test; "code"
= a module's behavior changes.

| # | Option A | Option B | Option C |
|---|---|---|---|
| P1 | Pictures 40 x 40 (their own rule in `hud.css`, padding 0, the image filling it), the number as a small corner tag over the frame's edge, not the picture. Five fit the 259 px row at 40 px (six at 39 px). Cost: CSS; a second row from the sixth Minion (+44 px). | Pictures 32 x 32 with the name under each (11 px, cut), the number before the name: no hover needed. Cost: CSS + markup; 5 a row, about 52 px a row. | A list, one row per creature: picture 24 px, number, name 12 px, click the row. Cost: markup; 22 px a row, 4 rows visible, scrolls beyond. |
| P2 | Show the title line again in the HUD (one line, 12 px bold, cut with an ellipsis), as rule A had it. Cost: CSS (remove `.lb-head` from the hidden list); +15 px per question. | Fold the title into the sentence for the HUD ("Judge: which creature?"): `splitLead` kept as one text. Cost: markup; no new line, but the sentence gets longer. | Put the title in the tab label's place while a question is up ("Situational · Charge → Orc Warrior"). Cost: markup + code (syncSide); the tab bar is 279 px, long titles cut. |
| P3 | One type scale for the tab: 12 px text, 12 px semibold buttons, 11 px secondary lines. Cost: CSS; every entry grows about 15%, more scrolling (pairs with P9). | 12 px only for what is read first (the question, the title, the buttons), 10.5 px kept for the secondary lines (the rule, a hint). Cost: CSS; mixed scale. | Bigger type by trimming words instead: drop the "Drag your token." / "Move your token, then Continue." repeats (the map says it), "Click to place." Cost: markup; texts reviewed one by one. |
| P4 | A disabled bar button: outline, faint ink, no fill (the shape stays, nothing moves). Cost: CSS. | The same with opacity .45, as `.hb-btn:disabled` already does. Cost: CSS; one rule for both systems. | Hide nothing but replace the label of an off button by its reason ("Charge: pick an enemy"). Cost: markup; long labels. |
| P5 | `.on`: the filled look (primary) for the chosen tie side and the picked enemy's picture a 2 px gold frame. Cost: CSS. | The picked enemy moved first in the row with its name beside it. Cost: markup; the row changes order (a move). | A check mark corner on the picked one. Cost: CSS + an icon. |
| P6 | Let `.lb-opt.hover` win in the HUD (the same gold outline as a picture). Cost: CSS. | Number the word options like the pictures (the map shows the same number). Cost: markup (`num` on word options). | Both. |
| P7 | Treat "" as "no way out" in `pickBarHtml` (as `false`). Cost: markup, one line, a test. | Give those callers a real label ("Skip", "Don't stow"). Cost: code at five callers. | Both: no empty button ever, and a named Skip where skipping is a real choice (the stow). |
| P8 | Re-apply rule A in `hud.css`: reserved heights for the stat (one or two lines kept even when empty), the buttons' row last and pinned to the box's bottom, `scrollbar-gutter: stable`. Cost: CSS; every question gets taller by its reserved lines. | Pin the buttons' row to the pane's bottom edge (the question takes the pane's whole height, its text scrolls inside it): the way out is always at the column's bottom right. Cost: CSS + `.hb-ask` taking `flex: 1`; the list under a question is reachable only by scrolling past it. | Buttons in a fixed right column (rule B): the sentence at the left, one button a line at the right. Cost: markup; the sentence gets 160 px, more lines. |
| P9 | Questions and urgent Reactions get a fixed "now" area at the top (max height), the rest scrolls under it. Cost: CSS + markup (two scroll areas). | A question and a Reaction never share the tab: the Reaction shows as a single line ("Rebuke waits: Use · Pass") under the question, expanding when the question closes. Cost: markup + code. | Order by arrival with the newest urgent at the top, and a line "1 more below" when hidden. Cost: code; things move as they arrive. |
| P10 | Drop the rule's small print in the HUD (the Rules button opens it), as rule A said; the result in `--ui-gold`. Cost: CSS (`.lb-text small { display: none }` in the HUD). | Keep it as one line cut with an ellipsis, at the sentence's size or smaller; the result in `--ui-gold`. Cost: CSS. | Move the rule into the Rules button's label ("Rules: no Reactions, Collisions"). Cost: markup; a wide button. |
| P11 | Remove the two-line clamp in the HUD; the too-close / too-far list goes to its own line under the pictures, cut by one line. Cost: CSS. | Put each reason on its picture: unreachable enemies drawn off, their reason as the picture's caption. Cost: markup; more pictures (all enemies). | The reasons only on the map (they already are, as plates), the tab saying "2 enemies can't be Charged (see the map)". Cost: markup. |
| P12 | The Ties as one two-way control at 11-12 px with the key named in its label ("Ties: Left / Right (Tab)"), in the options row, never the buttons' row. Cost: markup + CSS. | Drop the `kbd` in the HUD (the keys' line is hidden anyway), label at the body size. Cost: CSS. | A single toggle button "Tie: Left" that flips. Cost: markup; half the width. |
| P13 | One button for the whole tab: 22 px tall, 12 px semibold, padding 0 8 px; main filled bronze, the way out outline, Reactions' main purple only inside an urgent entry. Cost: CSS; everything grows a little. | Two sizes on purpose: 22 px for questions (the thing to do now), 20 px for the list. Cost: CSS. | Keep sizes, align padding and radius only. Cost: CSS; smallest change, P3 / P14 stay. |
| P14 | A 22 x 22 hit area for the × and the stamp (the glyph stays small). Cost: CSS. | Replace the × by a "Remove" text button. Cost: markup; wider rows. | Click the row's name to open a small menu (Remove, flip). Cost: code; a hidden action. |
| P15 | The Marks' condition word as plain text (no frame); Prone's Stand filled and Crawl / Break Free outline. Cost: CSS + markup. | Hiding's state as a two-state switch ("Hidden \| Unsensed", the current one filled). Cost: markup; wider. | Both A and B. |
| P16 | Ask the squad's question in the HUD's middle (`.hud-ask`) always, not in a creature's tab. Cost: code (`pickbar.mjs` option). | Keep it in the tab but with the title shown ("Goblin Sneaks: which goes now? · 4 left") and the pictures large (P1). Cost: CSS + P2. | Select the squad's first Minion before asking, so its own tab asks. Cost: code; selection changes under the GM. |
| P17 | A granted use as a full-width button "Interact · free" (the line is the button), Cancel quiet at the right of the header. Cost: markup + CSS. | Keep the line, make the stamp 22 px and read "Use". Cost: CSS + label. | Granted folded into one line per source when it waits ("Slip Away: Interact (free) · Use · Skip"). Cost: markup. |
| P18 | Re-add the pulse on `.h3-si.pulse` (a slow bronze border pulse, as the area button's `twod12-placepulse`). Cost: CSS. | No animation; the entry drawn as urgent (purple, like a Reaction) and first in the list. Cost: CSS. | Both, with `prefers-reduced-motion` stopping the pulse. Cost: CSS. |
| P19 | Let `.h3-rt` use the display font (raise its specificity). Cost: CSS. | Keep Sans (STYLE-3: Serif only for a big title) and drop small caps. Cost: CSS. | — |
| P20 | Two buttons only: "Apply" (as the card says) and "Also on you" as a toggle; Cancel at the right. Cost: markup. | Fixed order and words: "Apply" then "Apply, you too" (always that order), the creature's name in the sentence. Cost: markup. | — |
| P21 | Show the keys as one faint line at the box's bottom (10.5 px), once per question. Cost: CSS (unhide `.lb-keys`); +14 px. | Keys only in the buttons' accessible labels; none drawn. Cost: none (today), document it. | Name the key inside the button ("End move (Esc)"). Cost: markup; wider buttons. |
| P22 | Cap the options' area to two rows, scrolling inside it; the way out stays put. Cost: CSS. | Option buttons and the way out on one wrapping row, the way out always last. Cost: markup; the way out moves. | A compact list for 4+ creatures (P1 C). Cost: markup. |
| P23 | One sentence for all Reactions of the same moment, each Reaction a line under it with Use / Pass. Cost: markup (group by message). | Clamp a Reaction's sentence to two lines. Cost: CSS. | — |
| P24 | Name the special rule in the text ("Crawl up to 1 square, ignoring Difficult Terrain"). Cost: markup (`moveBanner` texts). | A second line with the Action's own note (from its card). Cost: code. | — |
| P25 | Advance (swap) as an outline button, Undo outline, End move the filled main. Cost: CSS + class change. | Move the swap into the sentence ("Evade · switch to Advance"). Cost: markup. | — |
| P26 | Every color from tokens (the result `--ui-gold`, "you" `--ui-ok-ink`, the badge `--ui-panel` / `--ui-ink`). Cost: CSS (and `t337` would then cover it). | — | — |
| P27 | A hairline and 6 px between two questions in the box, the newest first. Cost: CSS. | One question at a time; the second waits under a one-line "Next: ..." Cost: code. | — |
| P28 | No inner boxes: entries as ruled lines (the sheet's "printed" look) with a 3 px colored bar only for urgent ones. Cost: CSS. | Keep boxes for urgent entries only; the rest as plain ruled sections. Cost: CSS. | — |
| P29 | The Action's name before every movement / Setup sentence (P2's title does it). Cost: with P2. | A Reaction's sentence names the token's number ("Orc Warrior 2 moves") as the map does. Cost: code. | — |
| P30 | Tags as normal-case words in `--ui-mute` at the title's size ("Rebuke · Reaction"). Cost: CSS. | No tag; the entry's kind shown by its bar color only (purple = Reaction). Cost: markup; less text. | — |

---

*Measured with `replica/build.mjs` + Chrome (`google-chrome --headless`), the system at v0.0.588. Nothing in the system was changed.*
