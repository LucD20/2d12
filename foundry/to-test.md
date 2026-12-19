# To test in Foundry: the running list

The one list of what Lucas tries in Foundry (since v0.0.425; it replaced the per-version "TO TEST" sections of foundry-backlog.md, which stay as
history). **Foundry shows it:** turn on the world setting **Test checklist** (GM): a bar shows one test at a time (Shift+K shows or hides it),
Pass / Fail / Skip; a Fail asks what happened and keeps the console's errors; the bar's List has every test and **Copy report** (paste it to
Claude). The answers are saved in the world.

**How Claude keeps it** (`foundry/twod12/tools/build-checklist.mjs` builds `foundry/twod12/checklist.json` from this file; t268 fails when they
differ):
- The groups (since v0.0.760, Lucas: "organize it on the checklist by PC/NPC name, I can watch it when their turn comes around"): **"## Now"**
  first (what must be checked before more work), then **"## Playtest: <name>"**, one per creature and one for the GM: watch these when that
  creature acts. In Foundry, the List's "Show a group" row puts a group's first open test in the bar. Since the triage of 2026-12-16
  (Lucas: "Apply the triage"; `foundry/checklist-triage.md`): "Now" holds about 10, in sitting order; **"## To automate"** last holds the tests
  Run open auto checks (Lucas doesn't run them by hand: each has a recipe since v0.0.807; one leaves the list when its auto result passes).
- `### id · vX · Title`, then `Do:` and `Expect:` (a field can go on over several lines), and `Rev: N` when a test's text is rewritten so that
  it must be tried again (its old answer no longer counts). A playtest item is one line each: `Do: When <creature> …`, `Expect: …`.
- A new version adds its tests to "Now" only if they must be checked before more work, otherwise to the creature's playtest group (one line
  each); it rewrites a test it changes (Rev + 1) and deletes a test it replaces. A fixed string the automated tests hold needs no test here.
- A test Lucas reports as passed is deleted from here in the next version (the report's PASS line); a failed one stays until its fix (Rev + 1).
- Only what the automated tests can't see: how it looks, how it feels, Foundry itself. v0.0.387 to v0.0.406 are not here: Lucas tested them at
  the merge ("All works except momentum").
- **Each test's Do names the creature to test it with** (Lucas, 2026-11-18: "When asking for an action on the checklist, write which PC has it").
- The names: the compendium's PCs Aveline (Paladin, Smite), Durgan (Paladin, Lay On Hands), Sylwen (Archer, Quick Shots), Kaela (Sorcerer, Fire Bloodline, since v0.0.604;
  she was the Strafe Archer), Tobin (Scoundrel, Get Under Its Skin and Heckle, since v0.0.678), Party 1 (since v0.0.786, no armor: Durnik Hearthguard, Paladin;
  Thaugrim, Fighter; Tirza, Witch; Ragde, Kineticist); the NPCs Goblin Sneak, Orc Warrior, Grave Wisp, Ogre Chieftain, and since v0.0.836 the Ash Cult (Ash Acolyte, Ash Priest, Pyre Guard, Ash Templar) and the Wolf.

## Now

### n866-aura-move · v0.0.866 · An Aura applies when its creature's movement ends
Do: In a combat, move the **Ash Acolyte** so that **Durnik Hearthguard (level 1)** ends inside its Aura, then move it away again. Then, with Durnik's token selected (his vision on), put the Ash Acolyte out of his sight in a part of the map he has already seen.
Expect: Durnik gains the Aura's Effect as soon as the Acolyte's movement ends and loses it as soon as the next one ends (not one movement late, not at the end of the turn). With the Acolyte out of sight, no Aura outline or squares show through the fog of war.

### n866-hud · v0.0.866 · The hit slash, the Mode card and the HUD's hover
Do: Have **Ragde (level 1)** use Elemental Blast from the Token HUD on the **Ash Acolyte** and apply its damage; then move the mouse up and down Ragde's HUD lists.
Expect: The Mode card opens beside the click (not at the top right). The slash on the Acolyte's token fades away in under a second. Hovering a line shows its Use stamps over the line's end, and no column or line moves.

### n865-small-text · v0.0.865 · Small text, the Save window and the token ring
Do: In a new world, open Configure Settings, Core. Start a combat with **Durnik Hearthguard (level 1)** and the **Ash Acolyte**, resolve the Start of the Encounter card, then have **Tirza (level 1)** use Evil Eye on the Ash Acolyte and fold "Your side"; roll the Ash Acolyte's Mind Save from it.
Expect: Dynamic Token Ring Fit Mode is Grid. The finished Start of the Encounter card has no "done" by its title. Folded "Your side" is empty when nothing changes the Save (no "nothing for the targets"). The Save window's bar has no "One roll against DC N", and "vs DC" sits on the line of the sum's numbers.

### n859-log-actions · v0.0.859 · The Encounter Log's Actions table
Do: Drag the **Mattock** from the Weapons compendium (folder Picks) onto **Aveline (level 1)** and wield it. In a combat, on her turn, attack the **Orc Warrior** with it and apply the damage, then attack once more with her Longsword. Press Copy for Analysis and the JSON button.
Expect: The Mattock's damage line ends "(ignored N Guard)" when the Orc Warrior had Guard; "## Actions" has one Aveline row for each attack, the Mattock's with "Mattock: … Puncture 3 (Mail), … Vicious", each with uses, AP, Tiers and damage; the JSON has `actions`. No error in the console.

### n848-hidden-all · v0.0.848 · Hidden applied by hand is Hidden to every creature; Seek changes it for the seeker
Do: In a combat with a **Goblin Sneak** and an **Orc Warrior** within 5 squares of **Aveline (level 1)**, in dim light, apply Hidden to Aveline from the token HUD. Select her, then hover her token. Make the Goblin Sneak use Seek (1 AP) and get a Tier 2. Hover Aveline again and open her HUD's Situational tab. Then remove the Hidden status.
Expect: At first her plate reads "Hidden to every creature" and the HUD's Hiding entry shows "Every creature: Hidden"; the Goblin Sneak's Seek finds her. After the Seek: the plate adds "Obscured to: Goblin Sneak" (a solid line to it); her Basic Attack's roll window shows the bonus for being Hidden to the target against the Orc, not against the Goblin. Removing the status clears the plate and the entry.

### n847-seek-area · v0.0.847 · Seek's "How far?" shows its squares
Do: With nothing selected, make the **Goblin Sneak** use Seek while **Aveline (level 1)** is Hidden from it. Hover "1 AP: 5 squares", then "2 AP: 10 squares", then move the mouse off the panel; pick one.
Expect: Each hover draws faint gold squares around the Goblin Sneak, 5 or 10 squares out, the edge outlined; off the panel and after the pick the squares are gone. The question still sits in one panel, as in v0.0.811.

### n846-light · v0.0.846 · Light mode
Do: Configure Settings, Core: set the interface's and the applications' color schemes to Light, then Save. Open **Durgan (level 1)**'s sheet, select his token (the HUD), start a combat with an **Orc Warrior** and make Durgan use Raise Shield. Then set both back to Dark, without reloading.
Expect: In Light the sheet, the HUD, the turn strip and the chat cards are all on the light vellum with dark ink; back on Dark they all turn dark. If any stays in the other scheme, run `game.twod12.themeInfo()` in the console and paste its line.

### n845-cards-sheets · v0.0.845 · Reload, Send to chat, the sheet's green, the item window
Do: In a combat, make **Sylwen (level 1)** use Reload and roll a Tier 2 or 3. Right-click her Quick Shots on her sheet and pick Send to chat, with Foundry's interface Dark, then Light. Give **Durgan (level 1)** Raise Shield and look at AD on his sheet and his HUD. Open Durgan's shield and **Aveline (level 1)**'s Smite.
Expect: Reload's chat card has no Damage button. The card sent to the chat has the system's chat frame (the speaker's line on top) and follows the interface's scheme, dark on Dark. Durgan's AD is muted green in a green-edged box on the sheet as on the HUD. The item windows have the actor sheets' look: the glass title bar, the shadow, no see-through ring around the sheet.

### n843-lean-bar · v0.0.843 · Leaning: the corner bar and the gold brackets
Do: On the turn of **Aveline (level 1)**, stand her beside the end of a wall with a **Goblin Sneak** behind it, and use Leaning. Hover each corner on the bar, then each gold bracket on the map. Press numpad 3, then Change, click another corner on the map, click the mark at the square's center, then Stop Leaning. Also try it in the light interface theme.
Expect: The bar (in the HUD's Situational tab) shows the four corners as on the map, each saying what it changes ("Goblin: Total → No cover" or "No change"); a corner the wall closes is dimmer. A hover shows a faint ghost of her at that corner, green and red lines to the Goblin and a "Total → No cover" label. A pick folds the bar to "Leaning · Bottom-right corner. Your cover is 1 level lower." with Change and Stop Leaning. The center mark puts her back in the middle, still Leaning. Stop Leaning ends the condition and the bar goes. No movement spent, no error in the console.

### n837-pictures · v0.0.837 · The playtest actors' pictures and the token ring
Do: In a new world, import **Durnik Hearthguard (level 1)**, **Tirza (level 1)**, **Ragde (level 1)** and **Thaugrim (level 1)** from the PCs compendium, and the **Ash Acolyte**, **Ash Priest**, **Pyre Guard**, **Ash Templar** and **Wolf** from the NPCs compendium. Open each sheet, then drag each onto a scene.
Expect: Every sheet shows its picture, none a placeholder icon. Durnik, Tirza and Ragde stand inside Foundry's token ring: the figure fills the ring and is neither tiny nor cut off, and their Token window has the Dynamic Ring on with the picture as its Subject Texture. Thaugrim and the five NPCs show their own drawn frame and no ring. No error in the console.

### n836-scenes · v0.0.860 · The Playtest Scenes import and play; the pillars are diamonds
Do: In a new world, import the three scenes of the compendium **Playtest Scenes** and open each. On **Playtest: The Burnt Chapel**, drag **Durnik Hearthguard (level 1)** across a pew; on **Playtest: The Pyre on the Hill**, move **Kaela (level 1)** into the pyre; on **Playtest: The Sunken Road**, move **Tirza (level 1)** into the reeds and look at her from another PC. Back on the Burnt Chapel, move Durnik diagonally past a pillar, then try to drag him onto it.
Expect: Each scene shows its picture, the grid on its squares, and walls on the stones, trees and chapel walls (sight blocked); a pillar, grave or standing stone has four walls in a small diamond on its stone, not around its square. Durnik passes a pillar diagonally but can't enter its square. The pew costs 1 more square. The pyre deals [V] 1d8! Fi on entering. Tirza in the reeds is Obscured. The Pyre on the Hill is dark but lit around the pyre. No error in the console.
Rev: 1

### n834-take-back · v0.0.834 · Move back and Ctrl+Z still take a move back
Do: On the turn of **Aveline (level 1)**, drag her 3 squares out of the Orc Warrior's Reach; when its Reaction is offered, click Move back and pick the square she left. Then drag her 2 squares elsewhere and press Ctrl+Z.
Expect: Move back puts her on the square, gives the squares back and opens no new Reaction. Ctrl+Z puts her back with her squares and AP. No error in the console.
Rev: 1

### n842-forced-order · v0.0.842 · A Forced Movement of several creatures asks their order first
Do: In a combat, select the **Orc Warrior**, target the **Goblin Sneak** and **Aveline (level 1)**, post `@Move[pushed|distance:2]` in the chat and click it. In the window, drag Aveline's row above the Goblin Sneak's, press an arrow, then Begin, and place both. Click the chip again, remove one creature with its X, then Begin. Click it a third time and press Cancel. Last, target one creature only and click the chip.
Expect: A small window in the system's look lists both creatures, numbered, with their pictures; the drag and the arrows change the numbers. After Begin the map asks for each creature in the order shown. The removed creature is not asked. Cancel moves nobody. One creature: no window, the map asks at once. No error in the console.

### n841-ruler-counts · v0.0.841 · The ruler still counts Difficult Terrain (its cost is on the movement actions only)
Do: After a reload (F5), on the turn of **Aveline (level 1)**, drag her 3 squares so that the second is the square of **Sylwen (level 1)**, and read the ruler before dropping. Then type `game.twod12.rulerInfo()` in the console (F12) and read the notification.
Expect: The ruler reads 4 (Sylwen's square counts 1 more) and the bar takes 4 squares. The notification ends in "the ruler counts it" and names each action with "assigned" or "defined": note which word in the report. No error in the console.

### n833-one-cost · v0.0.833 · The ruler, the area and the counter agree
Do: On a map with a Difficult Terrain region (the ford), in a combat: on the turn of **Aveline (level 1)**, show her Advance's area, then drag her 4 squares through 2 squares of the ford and read the ruler before dropping. Use her Evade and drag her through the square of **Sylwen (level 1)**. Then drag the **Ogre Chieftain** (a Large token) 3 squares through the ford on its turn.
Expect: Each time the ruler's number, the edge of the area and the squares the bar takes are the same: the ford costs 1 more a square (once, for the Ogre Chieftain too), Sylwen's square costs the Evade nothing, and the Evade can't enter the ford. No error in the console.

### n832-drag-queue · v0.0.832 · Several pieces of one movement are each paid once
Do: In a combat, on the turn of **Aveline (level 1)**: hold Ctrl and click 3 waypoints, then drop her at the end of a path about 5 squares long; drag her 2 squares, drop, and drag 2 more at once, as fast as you can; then use her Evade and drag her 1 square twice, quickly.
Expect: The movement bar counts every square once: the waypoint path costs its length, the two quick drags cost 4 squares in all, and the Evade ends after its squares (a third quick square is refused or starts an Advance, never free). No error in the console.

### n832-undo-shared · v0.0.832 · Undo is shared: the GM and the owner undo a creature's last move
Do: With a player logged in as **Sylwen (level 1)** (or a second browser), on her turn have the player drag her 3 squares. As the GM, select her token and press Ctrl+Z. Have the player drag her again, reload the GM's page (F5), then press Ctrl+Z as the GM again. Last, have the player drag and press Ctrl+Z right after dropping.
Expect: Each undo puts her back where that drag started and gives back its squares and AP, on both screens (her bar may take a moment on the player's screen). The undo after the reload still works. The player's quick Ctrl+Z undoes the drag just made. A player who doesn't own her can't undo her move.

### n832-sneak-last · v0.0.832 · A Sneak's last square keeps Hide
Do: With the **Goblin Sneak** Hidden behind cover (Hide), use Sneak and drag it its full distance, one square at a time, staying out of sight. Then drag it one more square (an Advance).
Expect: Hide holds on every square of the Sneak, the last one too (before v0.0.832 the last square could post "Moved without Sneak: no longer Hidden"). The extra Advance ends Hide with that line.

### n831-move-ends · v0.0.831 · A movement still ends the same ways (its flags now have one owner)
Do: In a combat, on the turn of **Aveline (level 1)**: use Evade, click Advance instead on its bar and drag her; use Evade again, drag 1 square and click End movement; give her Prone, use Crawl through the square of **Sylwen (level 1)**, then Stand and Advance through that square again.
Expect: Advance instead turns the Evade's squares into an Advance's (the area redraws, no AP spent). End movement closes the bar and the area, and the next drag starts a new Advance (1 AP). The Crawl pays nothing extra for Sylwen's square; the Advance after it pays 1 more there. No error in the console.

### n831-cuir-terrain · v0.0.831 · Cuir Bouilli's Evade pays for Difficult Terrain after its first square
Do: Give **Sylwen (level 1)** the Cuir Bouilli (worn, from the compendium, in place of her Buff Coat). Next to an area of Difficult Terrain at least 2 squares deep, use her Evade and drag her 2 squares into it, one square at a time.
Expect: The first square of Difficult Terrain costs 1 of the Evade's squares and the second costs 2 (the ruler and the Evade's bar agree). With fewer than 2 squares left the second drag is refused ("Evade has 1 square left"). Before v0.0.831 an area made by a Zone cost her nothing at all.

### n829-pressed-walks-away · v0.0.849 · An Effect that ends when its origin stops threatening is checked once a move; to:targets
Do: Select the **Orc Warrior**, target **Aveline (level 1)** next to it, post `@Condition[pressed|value:1|threaten:yes|to:targets]` in the chat and click it. Drag the Orc Warrior 3 squares away. Apply it again, then delete the Orc Warrior's token instead. Last, clear your targets and click the button once more.
Expect: Pressed goes on Aveline, not the Orc, with the Orc Warrior as its origin. Each time Pressed leaves Aveline at once with one chat line ("Pressed ends on … (Orc Warrior no longer threatens it)"), never two, and no error in the console. With no target: the warning "This button applies to your targeted tokens: target one first." and nothing applied.
Rev: 1

### settings-window · v0.0.846 · The 2d12 Settings window's colors
Do: GM: Configure Settings, the 2d12 tab: press Open 2d12 Settings (no PC needed) with the console open. On Me, open the Turn order colors group without touching it; then change one color, Save, and press its Reset.
Expect: No warning "the 2d12 settings were not found" in the console. The untouched colors carry no "changed" mark; the changed one says "changed (default #…)" until Reset puts it back and the mark goes. The rest works as before.
Rev: 2

### n810-dock-notes · v0.0.846 · The turn strip doesn't cover new chat cards
Do: With the sidebar on another tab than the chat (the turn strip floating at the right, above the HUD), in a combat, make the **Goblin Sneak** use Jeer on **Aveline (level 1)**. If the card still hides under the strip, run `game.twod12.dockInfo()` in the console and paste its line.
Expect: The Jeer card shows above "Goblin Sneak's Turn" (the turn strip), never under it; with the chat tab open, the strip sits above the input as before.
Rev: 1

### batch-1-editors-and-dmgwin · v0.0.776 · Editor Light contrast & Escape, Damage Window guards, Hotbar scrim & NPC size
Do: In Light mode, open **Kaela (level 1)**'s Fireblood Effect sheet (Details), open a rule's Code View and Try it, pick a creature and clear it back to empty, then press `Escape`. Open the Damage window on **Sylwen (level 1)**'s Basic Attack against an **Orc Warrior**, untick all parts, click "+ Extra damage", type "abc" and press `Enter`, then type "1d6". Drop a macro into **Durgan (level 1)**'s HUD hotbar, tab to it and press `Enter`, and target the **Orc Warrior**.
Expect: Primary Save/Add buttons show light text on bronze in Light mode and disabled buttons look muted; `Escape` closes Try it (and unmodified Code View) without closing the sheet; Damage window disables Roll when empty or with invalid hand dice, auto-focuses the new dice box on "+ Extra damage", keeps unticked optional extras un-struck and unclipped; HUD hotbar key digit has a readable dark scrim over the icon and runs on `Enter`; Target Glance reads "Standard · Medium" (not "Standard · 3").
Rev: 2

### rx7d-light · v0.0.774 · The Reaction listing in the light theme
Do: In Foundry's light theme, open **Durgan (level 1)**'s Rebuke, Reaction section; click a line, then "+ Add".
Expect: As the rule editor's listing: readable ink on the light page, the keywords in their column, the opened line's fields under it, + Add pressed is the filled bronze button; nothing unreadable or dark-only.
Rev: 2

### chain-card · v0.0.783 · Tumble against three creatures: the chain's card
Do: Make a new world. **Tobin (level 1)** targets the **Goblin Sneak**, then the **Orc Warrior**, then the **Ogre Chieftain**, and uses Tumble (1 AP).
Expect: The card lists the three in that order, numbered, each with a drag handle, up / down arrows and a cross; the line "The chain stops on a Tier 1."; Begin: Appeal and Begin: Instinct; no roll window yet; the Special's Appeal roll / Instinct roll are plain words; one line between blocks, never two.

### chain-save · v0.0.785 · A Save chain: one list, one Save at a time, in order
Do: When a fight has **Aveline**, **Durgan**, **Sylwen** and **Kaela** in it (Kaela's player logged out): on the **Ogre Chieftain** make a test Action (Traits Chain, Save, Power; a Body Save; Tier 1 2d6, Tier 2 1d6; the Chain field `["roll:critical"]`), target the four, use it, reorder them on its card and click Begin.
Expect: One head "Body Save · DC 14 · Chain 4 creatures" (then "Chain 2 of 4" while it runs), the Tier lines, "The chain stops on a Critical.", then one row a creature (no second "Chain" head, nobody twice); "4 Saves, top first" and one Begin, no Roll all; each player gets its own Save window in the chosen order, the GM gets Kaela's; only the row now has Roll ("X makes its Save."), waiting rows dimmed; a rolled row shows its Tier, total, = and Apply; each Tier's damage rolled once; one line between blocks.
Rev: 1

### slowed-squares · v0.0.765 · Slowed's AP squares, kept after its Slowed ends
Do: Give the **Orc Warrior** Slowed 2 from the token HUD (no other duration). Look at its AP squares on the combat strip and on its sheet; end its turn and look again (if it fails, mark the Fail right then: the report's trace has a "regain" line saying what Slowed took); then through its next turn and end that one.
Expect: Before its turn ends: 4 filled, nothing added or struck. After: the Slowed is gone from its Effects, 2 filled and 2 dashed, struck squares on the strip, the HUD and the sheet (the same look). They stay while it spends AP; at the end of its next turn it regains 4 and the struck squares are gone.

## Playtest: Aveline

### n858-thwart-cut · v0.0.861 · Thwart Cut: the Basic Attack's damage, Pressed 1 / 2 / 2
Do: When **Aveline (level 1)** uses Thwart Cut with her Longsword (give it Mastery 10 on her sheet first) on the **Orc Warrior**.
Expect: The auto run (n861-techniques-auto) checks its Tier lines and riders; look: Pressed lands on the Orc at the Tier rolled, and ends when she stops threatening it.
Rev: 1

### n850-drop-prone · v0.0.850 · Drop Prone
Do: When **Aveline (level 1)** uses Drop Prone (1 AP).
Expect: She is Prone at once, with no button to click; her HUD's Situational tab offers Stand and Crawl.

### rx7b-judge · v0.0.771 · Judge's 0R when the mark goes Down
Do: When the creature **Aveline (level 1)** Judged goes Down.
Expect: The auto run (rx7b-judge-auto) checks the offer in the Down's stack; use it: it goes to a creature she picks.
Rev: 1

### n857-hammer-then-beak · v0.0.857 · Hammer Then Beak: two Basic Attacks, Blunt then Pierce
Do: Drop the **Nadziak** from the Weapons compendium (folder Picks) on **Aveline (level 1)**, wield it, give it Mastery 10 on her sheet; in a combat, target an **Orc Warrior** and use Hammer Then Beak (3 AP). Click "Basic Attack (Blunt)" on its card, roll; then "Basic Attack (Pierce)", roll.
Expect: Each opens the Basic Attack's roll window with the Nadziak and its damage subtype already on Blunt, then on Pierce, at no AP; neither is Doomed, and a Basic Attack after them in the same turn isn't Doomed either. Each button is used once.

## Playtest: Durgan

### n858-seizing-cut · v0.0.861 · Seizing Cut: Reposition 2, Slid 2 then Grabbed
Do: When **Durgan (level 1)** uses Seizing Cut with his Arming Sword (Mastery 10 on his sheet, a hand free) on the **Orc Warrior**.
Expect: The auto run (n861-techniques-auto) checks its Tier lines and riders; look: the Reposition stays within his Reach; on Tier 3 the Slide comes first, then Grabbed, holding one hand.
Rev: 1

### rx7b-guard · v0.0.771 · Q1: no offer when Guard takes it all
Do: Give **Durgan (level 1)** Guard 20, then let the **Orc Warrior** (Judged by **Aveline (level 1)**) Strike him.
Expect: No Reactions card for Shield of Faith (nothing reaches his Health); the console line says what was left out.
Rev: 2

### chain-one · v0.0.783 · Tumble with one target or none: no chain
Do: When **Durgan (level 1)** uses Tumble with one creature targeted (the **Orc Warrior**), then with none.
Expect: One target: the Appeal roll / Instinct roll buttons, one roll against its DC. None: DC 13. No chain list either time.

### loh-line-distance · v0.0.776 · Lay On Hands' straight line reaches 5 squares
Do: When **Durgan (level 1)** uses Lay On Hands on an ally 5 or more squares away (in combat, target the ally).
Expect: The straight-line bar lets him Advance up to 5 squares toward the ally (fewer if his Speed is lower), not 1.

### rx7b-rebuke · v0.0.771 · Rebuke on a movement within 2
Do: When an enemy within 2 squares of **Durgan (level 1)** moves.
Expect: The auto run (rx7b-rebuke-auto) checks the offer and the Move back square; look: standing up offers nothing; Move back puts the creature on that square.
Rev: 1

### rx7b-rooted · v0.0.771 · Rooted Line on a Forced Movement
Do: When **Durgan (level 1)** (Rooted Line dragged onto him) or an ally within his Reach would be pushed.
Expect: The auto run (rx7b-rooted-auto) checks the offers; use it: it reaches him and each ally within his Reach.
Rev: 1

### rx7d-code · v0.0.774 · The trigger's code view
Do: On **Durgan (level 1)**'s Rebuke, Reaction section, click "{ }"; add a line "within": 3, after the moment; then remove it and change 2 to 1; Save. Then "+ Add" and look at "Only when…".
Expect: The stored trigger shows one term a line; with "within" Save is off and the message says Line 3 "within" isn't a key of a trigger; fixed, Save stores it and the sentence reads "An enemy adjacent to them moves."; "Only when…" lists only the creature's and their own facts (no target, no Action).
Rev: 2

## Playtest: Sylwen

### n858-circling-shot · v0.0.861 · Circling Shot: Evade 1 first, no Evade on Tier 3
Do: When **Sylwen (level 1)** uses Circling Shot with her Recurve Bow (Mastery 10 on her sheet) on the **Goblin Sneak**.
Expect: The auto run (n861-techniques-auto) checks its Tier lines and riders; look: the Setup's Evade 1 comes first, and no Tier offers a second Evade.
Rev: 1

### n858-wounding-shot · v0.0.861 · Wounding Shot: Lingering 2 / 3
Do: Drop the **Hunting Bow** from the Weapons compendium on **Sylwen (level 1)**, wield it with Mastery 10; without moving, use Wounding Shot on the **Orc Warrior**.
Expect: The auto run (n861-techniques-auto) checks its Tier lines and riders; look: the Lingering lands on the Orc as Piercing (Bo/In).
Rev: 1

### armor-cuir-bouilli · v0.0.793 · Cuir Bouilli: an Evade into Difficult Terrain
Do: Give **Sylwen (level 1)** the Cuir Bouilli (worn, from the compendium, in place of her Buff Coat); next to Difficult Terrain, use Evade into it; then Advance through it.
Expect: The auto run (armor-cuir-bouilli-auto) checks the rule (the Evade's first square of Difficult Terrain free, the Advance as usual); look at the Evade's area: the Difficult Terrain square shows at no extra and she can end there; without the armor the Evade can't enter it.
Rev: 1

### rules-one-square · v0.0.792 · A whole Advance always moves 1 square
Do: In combat, give **Sylwen (level 1)** Speed 1 (a stats rule, Speed −5, or the GM's edit), set her movement action to **Climb**, start her turn and drag her 1 square.
Expect: The movement area shows the 8 squares around her; the drag costs 1 AP (one Advance), not 2. A drag 2 squares away still costs 2 AP per climbed square.

### rules-climb-cost · v0.0.791 · Climbing costs 2 squares a square, 1 with the Climb Feature
Do: In combat, select **Sylwen (level 1)**'s token, set Foundry's movement action to **Climb** (the token HUD) and drag her 2 squares; then drag the **Climb** Feature (compendium Features, Creature Features) onto her sheet and do it again.
Expect: Without the Feature the ruler and the movement area count 4 squares (2 a square, as Difficult Terrain); with it, 2. With Walk, 2 either way.

### chain-closed · v0.0.783 · A closed window, Roll, Skip and Stop
Do: Start **Sylwen (level 1)**'s Tumble chain against two **Goblin Sneak**s and close the first window without rolling; click Roll; close it again; as the GM click Skip on that row; start another chain and click Stop the chain (GM).
Expect: The row stays current with Roll (and Skip, Stop for the GM); Roll opens the window again; Skip marks it "Skipped" and opens the next window; Stop marks the rest "Not reached" and the last line says the GM stopped it.

### ai-hints-rolls · v0.0.768 · No grey explanations in the roll and damage windows and the chat cards
Do: In the dark theme: **Sylwen (level 1)**'s Basic Attack on the **Orc Warrior** (the roll window, then Damage: the damage window, add "+ Extra damage" and type "abc"); **Kaela (level 1)**'s Fire Bolt Save card on the Orc Warrior; the Reactions card when the **Orc Warrior**'s axe damages **Durgan (level 1)** (Stone Blood).
Expect: No grey subtitles or explaining lines (no "what Tier 2 deals", "what you can add to this damage", "Nothing is spent", "top resolves first"); warnings ("no AP left", "Not dice … not rolled") and "Doesn't apply: …" reasons still show; no empty gap; no console error.
Rev: 2

## Playtest: Kaela

### dsn-effects-wait · v0.0.756 · Blood Bloom with Dice So Nice (was also fx-save-vulnerable)
Do: When **Kaela (level 1)** uses Blood Bloom with Dice So Nice on (since v0.0.763 it starts off: its settings, "Enable 3D dice"; a Vulnerable target if there is one).
Expect: No dice roll on use; the target's Save rolls only the Save's dice and its Effects appear after they land; the damage dice roll only on the card's Damage button. A Vulnerable target's "Their Saves" and the Save card's sum read "Vulnerable ▼N" once.
Rev: 2

## Playtest: Tobin

### n858-hacking-draw · v0.0.861 · Hacking Draw: two dice on Tier 2, Winded 1 / 1 / 2
Do: Drop the **Kukri** from the Weapons compendium on **Tobin (level 1)**, wield it with Mastery 10, and use Hacking Draw on the **Orc Warrior**.
Expect: The auto run (n861-techniques-auto) checks its Tier lines and riders; look: Winded lands on the Orc at the Tier rolled and ends at the end of its turn.
Rev: 1

### n858-boss-punch · v0.0.861 · Boss Punch: 2 Boons on Tier 2
Do: Drop the **Buckler** on **Tobin (level 1)**, wield it in the off hand with his Dirk (Buckler Mastery 10); use Boss Punch on the **Orc Warrior**, then a Basic Attack with the Dirk.
Expect: The auto run (n861-techniques-auto) checks its Tier lines and riders; look: no off-hand Bane on the punch, and the Boons reach the Dirk's Basic Attack against it this turn.
Rev: 1

### n852-gap-thrust · v0.0.861 · Gap Thrust: its dice, and it still ignores Guard
Do: When **Tobin (level 1)** hits a creature that has Guard with Gap Thrust (give the **Orc Warrior** Guard 5 by hand first if none has it).
Expect: The auto run (n861-techniques-auto) checks its Tier lines and riders; look: the damage card shows no Guard line for that row and Apply leaves the Guard whole; his other Strikes still meet the Guard.
Rev: 2

### n850-grab · v0.0.850 · Grab gives Grabbed
Do: When **Tobin (level 1)** uses Grab (2 AP) on the **Orc Warrior** and gets a Tier 2 or 3.
Expect: The Orc is Grabbed by Tobin for 1 round (Immobilized, Vulnerable 1), Break Free is offered to it, one of Tobin's hands is taken; at 1 AP only a Tier 3 grabs; a creature 2 Size Ranks larger is refused.

### chain-order · v0.0.783 · The order: drag, arrows, remove, target again
Do: On **Tobin**'s chain card, as Tobin's player drag the **Ogre Chieftain** to the top, move it down one with its arrow, remove the **Orc Warrior** with its cross, then target the Orc Warrior again and click the crosshairs; then do the same as the GM.
Expect: The order changes for everyone each time (the numbers follow); the Orc Warrior comes back last; a player who doesn't own Tobin sees no handles, arrows, crosses or Begin, only "Tobin sets the order, then begins."

### chain-begin · v0.0.783 · Begin: one window a creature, in order
Do: Give the **Orc Warrior** an Effect "rolls against them, 1 Bane, only Tumble" (action:name:tumble). On **Tobin**'s card with his player logged in, click Begin: Appeal; roll each window.
Expect: One window at a time on the player's screen, "(link 1 of 3)" then "(link 2 of 3)", each against that creature's Appeal DC; the Orc Warrior's has its 1 Bane, the others don't; each roll posts its card and the chain card moves under it with the row's Tier and "total vs DC"; the order can't change any more; Begin can't be clicked twice.

### chain-gm · v0.0.783 · The player logged out: the GM rolls
Do: Repeat the test chain-begin with **Tobin**'s player logged out, the GM clicking Begin: Instinct.
Expect: The GM gets every window, each against that creature's Instinct DC.

### chain-stop · v0.0.783 · A Tier 1 stops the chain
Do: Run **Tobin**'s Tumble chain against the **Goblin Sneak** and the **Orc Warrior**; in the first window set the DC to 30.
Expect: The chain ends at the Goblin Sneak: "Stops" on its row, "Not reached" on the Orc Warrior's, no further window; the card's last line "The chain stops: Tier 1 against the Goblin Sneak. Tobin stops in the last square before it."; the Move button still works.

### chain-log · v0.0.783 · A chain in the Encounter Log
Do: When **Aveline (level 1)** Tumbles past the **Ogre Chieftain** and the **Orc Warrior** (both targeted, Begin), open the Encounter Log.
Expect: A line a roll, each naming its creature and "(link 1 of 2)" / "(link 2 of 2)"; her Tumble line ends with how the chain ended ("chain: 2 of 2" or "stopped at ...").

### chain-gone · v0.0.783 · A deleted token is skipped
Do: Start **Tobin**'s chain against the **Goblin Sneak**, the **Grave Wisp** and the **Orc Warrior**; before the second window, delete the Grave Wisp's token.
Expect: The Grave Wisp's row says "Skipped (gone)"; the Orc Warrior's window opens next.

## Playtest: Durnik Hearthguard

### n867-judge-card · v0.0.867 · Judge's card says who is Judged
Do: When **Durnik Hearthguard (level 1)** Judges the **Ash Acolyte** (at the start of the encounter, and once with no target, using the card's Apply effect button).
Expect: The Judge card's target line reads "Ash Acolyte ✓ Judged"; no "Ash Acolyte is Judged by Durnik…" line appears under it.

### n865-judge-range · v0.0.865 · Judge reaches any enemy Durnik can see
Do: When **Durnik Hearthguard (level 1)** Judges at the start of an encounter, pick an enemy more than 10 squares away that he can see.
Expect: The card reads "Target: An enemy you can see" with no Distance, and the far enemy is Judged.

## Playtest: Thaugrim

### n877-battering-charge · v0.0.877 · Battering Charge: 2 squares, through Difficult Terrain, its Tier lines
Do: When **Thaugrim (level 1)** Charges an enemy 2 squares away, then one behind an ally (his space on the line), then uses the Basic Attack from the Charge card on a Bloodied enemy; once, Basic Attack from the HUD.
Expect: The picker accepts 2 squares and the line through the ally (1 extra square). The Charge's Basic Attack card shows "On Tier 2 or 3, the target is Pushed 1" and, on the Bloodied target, "On Tier 3, the target is Prone", with buttons; the HUD's Basic Attack shows neither. His Charge moves no farther than his Speed (no +2).

### n874-combat-hallmark · v0.0.874 · Combat Hallmark: chosen on a Rest, Signature, once a day Unfailing or 1 AP less
Rev: 1
Do: With **Thaugrim (level 1)**, click Rest and choose Vicious Swing in the Combat Hallmark window. In combat, use Vicious Swing; in the window that opens, pick "It costs 1 AP less". Use it again later, then Rest and use it again.
Expect: The Rest window lists only his Combat Talents. Vicious Swing rolls his Signature Modifier. The first use costs 1 AP (the dialog shows Use · 1 AP); the second asks nothing; after the Rest it asks again. "It gains Unfailing" instead: a Tier 1 keeps its Frequency.

### n873-brutish-grip · v0.0.873 · Brutish Grip: Shove and Trip with both hands full, rolled with Signature
Rev: 1
Do: Give **Thaugrim (level 1)** Brutish Grip in his class window, a weapon in each hand (or one in both), and use Shove, then Trip, on an adjacent enemy.
Expect: No Release question. Shove's dialog has "Roll · Body" and "Roll · Signature vs. Body"; Trip's also has "Signature vs. Instinct". A Signature roll uses his Signature Modifier against the Defense on the button, and adds nothing to the damage.

### n868-oa-reach · v0.0.868 · Opportunity Attack reaches as far as his weapon
Rev: 1
Do: Set the Range of **Thaugrim (level 1)**'s Mattock to 2 on his sheet (no compendium weapon reaches 2 yet). In a started combat, put him 2 squares from the **Orc Warrior**, then move the Orc away.
Expect: The Reactions message offers Opportunity Attack; with the Orc 3 squares away it doesn't. Move back stops on the last square within his Reach.

### n868-oa-stand · v0.0.868 · Opportunity Attack on Stand
Rev: 1
Do: Make the **Orc Warrior** Prone next to **Thaugrim (level 1)** in a started combat, then have the Orc use Stand.
Expect: Before the Orc stands, the Reactions message offers Opportunity Attack; using it, its Basic Attack button hits the Orc. An ally of Thaugrim's standing up next to him offers nothing.

### n856-two-weapons · v0.0.856 · Puncture counts only with its own weapon
Rev: 1
Do: Give **Thaugrim (level 1)** a Dirk in his other hand by hand (hold the Mattock in one hand if needed), then Strike the **Orc Warrior** (Hauberk, Guard 5 by hand) with the Dirk.
Expect: The Dirk's damage row has no "Guard (3 ignored)"; a Strike with the Mattock still has it.

### n853-puncture · v0.0.853 · Puncture 3 (Mail) against a Hauberk
Rev: 2
Do: Give the **Orc Warrior** (it wears a Hauberk since v0.0.855) Guard 5 by hand, then hit it with **Thaugrim (level 1)**'s Mattock "Matilda" (v0.0.857: the Greatpick's place); then hit the **Ash Templar** (Field Harness, Plate) with Guard 5 the same way.
Expect: The Orc's row says "Guard (3 ignored)" and Apply takes only 2 from the Guard; against the Templar, the Guard takes its full share. The Mattock's sheet row shows "Puncture 3 (Mail)", "Relocate", "Tool", "Vicious".

### n853-vicious · v0.0.853 · Vicious adds 1[D] on a Critical
Rev: 1
Do: Strike with **Thaugrim (level 1)**'s Mattock until a Critical.
Expect: The damage has one more 1d6! named Vicious on that target; a hit that isn't a Critical has none.

### n857-ravens-beak · v0.0.857 · Raven's Beak asks for a Prone target
Do: In a combat, make **Thaugrim (level 1)** use Raven's Beak (1 AP) on an **Orc Warrior** that isn't Prone, then make the Orc Warrior Prone (token HUD) and use it again next round.
Expect: The first time the roll window warns "Orc Warrior isn't Prone (its Requirement). Used anyway." and the roll still goes on; against the Prone orc, no warning. A Tier 2 deals 4 + 1d6! (the Mattock) + 1d6! + his Modifier.

### n857-relocate · v0.0.857 · Relocate with both hands on the Mattock
Do: In a combat, with **Thaugrim (level 1)** holding his Mattock in both hands, make him use Relocate on an adjacent **Orc Warrior**.
Expect: No "no free hand" question and no Release offered: the Relocate rolls as usual. A Shove still asks for a free hand.

### n862-opportunity-attack · v0.0.862 · Opportunity Attack is offered when an adjacent enemy leaves
Do: In a combat, put **Thaugrim (level 1)** next to an **Orc Warrior**; on the orc's turn, drag it one square away. Use Opportunity Attack from the Reactions message, then its Basic Attack button.
Expect: The Reactions message offers Opportunity Attack before the orc leaves its square; Use spends 1R and the button rolls the Mattock's Basic Attack against the orc (no AP). An orc 2 squares away that moves: no offer.

### n863-vicious-swing · v0.0.863 · Vicious Swing's extra damage against Guard
Do: With **Thaugrim (level 1)**, use Vicious Swing on an **Orc Warrior** with 3 Guard (type it on its sheet), then on one with no Guard.
Expect: Against the guarded orc the damage window lists Vicious Swing: +2 of the Mattock's subtype; against the other orc it isn't there.

## Playtest: Tirza

### n879-borrowed-pace · v0.0.879 · Borrowed Pace: the Speed cap, the copied Prone, the +1 Speed
Do: In a started combat, have **Tirza (level 1)** cast Borrowed Pace on a **Wolf** (Speed 7) until it rolls Tier 1. Then make Tirza Prone (Token HUD), then Hindered for 1 round. Next, make Tirza Bloodied; once more, cast it on an **Orc Warrior** (Speed 5).
Expect: Tirza has Borrowed Pace (Pace) and 1 more Speed; the Wolf's Speed equals Tirza's new Speed. When Tirza becomes Prone the Wolf becomes Prone; her Hindered gives the Wolf Hindered for 1 round, and the Wolf's Speed follows hers. When Tirza becomes Bloodied, both Effects end. On the Orc (if it isn't faster than her), Tirza gets no +1. On Tier 2 there is no copy; on Tier 3, nothing.

### n876-crooked-step · v0.0.876 · Crooked Step's curse asks a price on the first Move
Do: When **Tirza (level 1)** lands Crooked Step on the **Ash Acolyte** (Tier 1), on its turn use Advance from its HUD and pick "Move 1, then Prone"; on a later turn pick "Pay 1 AP"; once, drag it without Advance first.
Expect: The bottom bar asks before it moves. "Move 1": it moves 1 square, then is Prone and the movement ends. "Pay 1 AP": 1 more AP goes and it moves its full Speed; a second Advance that turn asks nothing. The drag is refused with "use Advance from the HUD".

### n875-reach-spell · v0.0.875 · Reach Spell lengthens the next Spell; the range warning
Do: When **Tirza (level 1)** has an enemy 11 squares away, use Mind Needle at it; then use Reach Spell and Mind Needle again; then Mind Needle a third time in the same turn.
Expect: The first Mind Needle warns "… is out of range: 11 squares away, the Distance is 8 sq." and still rolls. After Reach Spell her card shows the Reach Spell Effect, the second Mind Needle reads Distance 11 sq. with no warning, and the Effect is gone after it; the third warns again.

### n867-hold-the-hex · v0.0.867 · Hold the Hex extends a Witch condition by 1 round
Do: When **Tirza (level 1)** has Riled the **Ash Acolyte** with Evil Eye, use Hold the Hex on it and click its Extend button; later, move Tirza behind a wall (no Line of Effect to it).
Expect: Riled shows one more round left and the card reads "Ash Acolyte ✓ Riled 2 +1 round". When she loses Line of Effect, a line says the extension ends and Riled is back to its own time (or ends, if only the extra round was left).

### n865-witch-targets · v0.0.865 · The Witch's Targets and Crooked Step's Tier 2
Do: When **Tirza (level 1)** opens Evil Eye, Crooked Step or Hold the Hex, read the card.
Expect: Target reads "One enemy" (Hold the Hex: "One enemy suffering from…"), no "you perceive"; Crooked Step's Tier 2 reads "As Tier 1, but 1 round."

### n862-mind-needle · v0.0.862 · Mind Needle ignores Low Cover
Do: With **Tirza (level 1)**, target a **Goblin Sneak** behind Low Cover with Mind Needle, then with Evil Eye.
Expect: Mind Needle's roll window has no Low Cover Bane (it names Mind Needle as what ignores it); Evil Eye is a Save, so no Cover row at all.

### n863-feed-on-misery · v0.0.863 · Feed on Misery adds 1d4! once a round
Do: With **Tirza (level 1)**, hit a Riled **Goblin Sneak** with Mind Needle, then hit it again the same round; then hit a goblin with no condition.
Expect: The first hit's damage adds Feed on Misery's 1d4! [R] Psychic; the second hit that round doesn't; the goblin with no condition gets none.

### n863-mind-needle-exposed · v0.0.863 · Mind Needle's Strained line lowers the target's Cover
Do: With **Tirza (level 1)** Strained, get Tier 3 on a **Goblin Sneak** behind Medium Cover with Mind Needle and press the Strained line's button; then roll **Ragde (level 1)**'s Elemental Blast at it, and Tirza's Mind Needle again.
Expect: The goblin gains Mind Needle (Exposed) until the end of the turn. Ragde's roll shows Low Cover (one level lower, naming Mind Needle (Exposed)); Tirza's own roll still sees Medium Cover.

### n864-frays-less-damage · v0.0.864 · Frays of Sleep makes the target's Strikes weaker
Do: With **Tirza (level 1)**, cast Frays of Sleep on an **Orc Warrior** until it gets Tier 1 on its Mind Save; then have the orc attack Thaugrim.
Expect: The orc gains Frays of Sleep (2 rounds) with Exhausted 1. Its Strike's damage card lists "Frays of Sleep (2 rounds): N less damage" and its damage is lower by that much, never below 0. On a Tier 2 it lasts 1 round.

### n862-frays-surge · v0.0.862 · Frays of Sleep spends 1 Surge
Do: In a combat, with **Tirza (level 1)** at 0 Surge, use Frays of Sleep on a **Goblin Sneak**; give her 1 Surge by hand and use it again until it rolls a Tier 1.
Expect: At 0 Surge it is refused ("needs 1 Surge"); with 1 it is used and her Surge drops to 0. On a Tier 1 the goblin takes 2d6! Psychic and is Exhausted 1 for 2 rounds.

## Playtest: Goblin Sneak

### audit-faint-disc · v0.0.781 · A faint instance gets no disc
Do: The **Goblin Sneak** gets Vulnerable 1 until the end of the encounter, then Vulnerable 2 for 1 round (condition discs on, the default).
Expect: The auto run (audit-faint-disc-auto) checks that one Vulnerable is shown, its number 2; look at the token: one disc, showing 2.
Rev: 1

### rx7b-shriek · v0.0.771 · Goblin Shriek
Do: When a goblin ally of the **Goblin Sneak** goes Down (even out of its sight).
Expect: The auto run (rx7b-shriek-auto) checks the offer in sight; look: it is offered too when the goblin can't see the one that went Down.
Rev: 1

## Playtest: Grave Wisp

### last-gasp · v0.0.775 · Last Gasp: Dying Flare after the wisp goes Down
Do: In combat, **Sylwen (level 1)** stands next to a **Grave Wisp** and hits it with Darting Blade so it goes Down (its Evade waits). Then again with a second wisp, Sylwen Hidden or out of its sight and hearing (12 squares, behind a wall) with a ranged attack. Then have **Tobin (level 1)** Assess a third wisp and get a Tier 2.
Expect: No Reaction window before the damage; the damage card lands, the wisp is Down, then the Reactions window offers Dying Flare (the stack keyed to its fall); used, its 1 Emanation hits Sylwen (her Save), and only then does her Evade happen. From the unseen spot it is offered too. Assess lists a fifth group, Last Gasp, which names Dying Flare. The wisp's sheet shows the Last Gasp trait. No console error.
Rev: 2

## Playtest: Ragde

### n878-fault-line · v0.0.878 · Fault Line: the Line within 4 squares, the Stone Slab
Do: In a started combat, have **Ragde (level 1)** use Fault Line's 3 AP against two **Orc Warriors** 5 to 7 squares away: click a square within 4 (once first a square 6 away, and Esc after the first click), aim the Line, then press the Stone Slab button on the card and the Overcast's. Then make an orc deal 5 damage to a slab; next, let 2 rounds pass.
Expect: A square past 4, or one without Line of Effect, is refused; Esc goes back to the first click. Aimed so that less than half of the Line is within 4, it is red with "Too far: X of 6 squares within 4 sq.". The Line holds the orcs, its first square the one clicked. Each button offers only the Line's empty squares; the slab blocks movement, its Defense is Ragde's Power DC. 5 damage breaks it; the slabs go with the Line after 2 rounds.

### n875-weapon-infusion · v0.0.875 · Weapon Infusion's Reach and Thrown forms
Do: When **Ragde (level 1)** has the Fire Gate open, use Weapon Infusion, pick Reach, then Elemental Blast; next turn, Weapon Infusion Thrown, then Elemental Blast with the Earth Gate.
Expect: Reach: the Blast card reads Distance 2 sq. and [Melee], not [Ranged]; the Effect ends after it. Thrown: the Earth Blast reads 4 / 8 / 12 sq. and its card has a "Weapon Infusion (Thrown): on Tier 3, the target is Pushed 1" line with a Push button.

### n872-heat-haze-frequency · v0.0.872 · Heat Haze's toggle keeps the Encounter use
Rev: 1
Do: In a started combat, have **Ragde (level 1)** use Heat Haze's 0 AP from the sheet (the roll dialog), then its 1 AP blast; in another encounter, the 1 AP first, then the 0 AP.
Expect: The dialog shows no Area for the 0 AP. After the 0 AP, the 1 AP has no "Used this encounter" warning; after the 1 AP, the 0 AP has none either, and the 1 AP does.

### n871-heat-haze-toggle · v0.0.871 · Heat Haze's 0 AP switches the smoke off
Rev: 1
Do: With Heat Haze (Smoke) on **Ragde (level 1)**, use Heat Haze's 0 AP again from the Token HUD, once on his turn and once on another creature's turn.
Expect: The smoke Effect is removed both times, with no AP spent and no "not your turn" question. Used once more, it comes back.

### n869-heat-haze-cover · v0.0.870 · Heat Haze's smoke gives Medium cover
Rev: 2
Do: In a started combat, give **Ragde (level 1)** his Fire Gate (Channel Elements), then use Heat Haze's 0 AP Version (from the roll dialog, and once from the Token HUD). Put Ragde between the **Orc Warrior** and an ally, and have the Orc Strike the ally.
Expect: No Area to place and no Area button in the dialog; Heat Haze (Smoke) is on Ragde. The Orc's roll dialog shows Medium cover (2 Field Banes) from Ragde, not Low. Without the Fire Gate, or with the Effect removed, it is Low again. The 1 AP Version still places its 2 Emanation.

### n862-channel-elements · v0.0.862 · Channel Elements: the Gates, one at a time
Do: Start a combat with **Ragde (level 1)** and an **Orc Warrior**. In the start stack, answer Channel Elements and pick Earth Gate. On his turn, use Channel Elements again (1 AP) and pick Fire Gate.
Expect: At the start it costs 0 AP and Ragde gains Living Stone (Earth Gate): his sheet shows Armor Defense and Steadiness 1 higher. The second use costs 1 AP: Fire Gate replaces it and both values go back.

### n862-living-stone · v0.0.862 · Living Stone's Interrupt
Do: With **Ragde (level 1)**'s Earth Gate on, make an **Orc Warrior** Strike him; use Living Stone in the Reactions message. Then switch to the Fire Gate and let the orc Strike again.
Expect: The first Strike waits for the offer; Use gives Ragde 4 Guard before the damage lands (the damage takes it first). With the Fire Gate on, no offer.

### n864-squares · v0.0.864 · Difficult and burning squares under a creature
Do: With **Ragde (level 1)**: cast Stonebind Grit on an **Orc Warrior** and press its Effect's button; use Living Stone when a Strike would hit him and press its button; with the Fire Gate, get a Critical with Elemental Blast and press the button on its Critical row. End the combat.
Expect: The orc's square becomes Difficult Terrain (2 rounds); Ragde's own square becomes Difficult Terrain; one square of the orc (the nearest to Ragde) becomes [HT: Turn] 2 Fi for 1 round. No window asks first, and the targets stay. Ending the combat removes all three.

### n862-elemental-blast · v0.0.862 · Elemental Blast's Gates are Modes
Do: With **Ragde (level 1)**, use Elemental Blast on a **Goblin Sneak** 2 squares away: pick Earth Gate; then on one 6 squares away: pick Fire Gate. Then, on a Bloodied goblin, use the Fire Gate until a Tier 3.
Expect: A pick between Earth Gate and Fire Gate. Earth: Blunt damage, the 6-square goblin is out of range (3). Fire: [Ranged], Fire damage, 4 / 8 / 12. The Fire Gate's Tier 3 on a Bloodied goblin pushes nothing.

### n862-stonebind · v0.0.862 · Stonebind Grit's Hindered and Steadiness
Do: With **Ragde (level 1)**, use Stonebind Grit on an **Orc Warrior** until it fails the Save with a Tier 1, then on another with a Tier 2.
Expect: Tier 1: Hindered (2 rounds) and Stonebind Grit (2 rounds) with value 2: the orc's Steadiness is 2 lower. Tier 2: Hindered (1 round) and Steadiness 1 lower for 1 round.

### merge-ot-zone · v0.0.786 · Heat Shimmer places an [OT: Obscured] Zone that Sight reads
Do: With **Ragde (level 1)**, use Heat Shimmer on a square between him and a **Goblin Sneak** in bright light; hover the placed area, then target the goblin with Ragde.
Expect: A 2 Burst Zone for 1 round whose card says "Everyone: [OT: Obscured]"; Ragde perceives the goblin as Obscured (the reason names Heat Shimmer [OT]); a line that only touches the area's corner is still Clear.

### you-too-zone · v0.0.789 · Heat Haze's zone follows "You too"
Do: When **Ragde (level 1)** uses Heat Haze (1 AP) with "You too" on, then later with it off, and each time ends his next turn inside the area beside an enemy; hover the area each time.
Expect: On: Ragde makes the Save too, and at the end of his turn inside he takes 1d4! Fire like the enemy; the card over the area says "Everyone". Off: no Save for Ragde and no Fire at the end of his turn; the enemy still takes it; the card says "Everyone but you".

### heat-shimmer-damage · v0.0.788 · Heat Shimmer burns a creature that acts without moving
Do: When **Ragde (level 1)** places Heat Shimmer over a **Goblin Sneak**: on the goblin's turn it makes a Basic Attack, then Advances out of the area.
Expect: The goblin has Shimmering Heat while inside; after the Basic Attack's card, a [V] 2 Fi damage card targets it (from Ragde); the Advance posts none, and the Effect goes when it leaves.

## Playtest: Ash Cult

### ash-priest · v0.0.836 · Ash Priest
Do: When the **Ash Priest** acts: Word of Ash, Choking Smoke on two PCs, its Sermon of Ash Aura on an ally's Save, Feed the Pyre when an Acolyte goes Down.
Expect: [R] Psychic damage; Half-Blinded (EoT) or Hindered (EoT) on a Tier 3; an ally in the Aura (2 squares) has 1 Boon on its Save; Feed the Pyre is offered and rolls Word of Ash on the one who downed the Acolyte.

### pyre-guard · v0.0.836 · Pyre Guard
Do: When a PC moves within 2 squares of the **Pyre Guard**, and when it uses Sweep the Legs on two PCs.
Expect: Not One Step is offered and rolls Spear Thrust (Reach 2); Sweep the Legs hits up to two within Reach 2, Prone on a Tier 3.

### ash-templar · v0.0.836 · Ash Templar
Do: When the **Ash Templar** uses Brand of Dread, Call of the Pyre and Pyre Burst, and when a PC's Strike damages an Acolyte within 2 squares of it.
Expect: Brand of Dread rolls Arms vs. Armor Defense and deals [R] Slash; Call of the Pyre's Pulled button on a Tier 2 or 3; Pyre Burst's 1 Emanation asks each creature's Instinct Save; Shield the Faithful is offered (Advance 2, then a Basic attack).

### ash-acolyte · v0.0.836 · Ash Acolyte and Wolf
Do: When an **Ash Acolyte** or a **Wolf** acts, and when one is Pushed into the ravine of The Sunken Road.
Expect: The Acolyte has 3 ticks and acts in squads of 2; the Wolf's Bite has the Evade 1 button and Prone on a Tier 3, Pounce's Advance button. The ravine is the GM's: a Minor enemy pushed in dies.

## Playtest: GM

### n855-npc-gear · v0.0.861 · The NPCs carry Gear weapons and armor
Do: Open the **Orc Warrior**, **Goblin Sneak**, **Ogre Chieftain** and **Ash Templar** from the compendium; make the Orc's Barbed Javelin at 6 squares and its Hamstringing Axe.
Expect: The auto run (n861-npc-gear-auto) checks what each holds and wears; look: their Defenses, Speed and damage are the stat block's, and the Javelin at 6 squares takes no range Bane.
Rev: 1

### n854-willing · v0.0.854 · A willing target makes the roll Favored
Do: As **Aveline (level 1)**, use an Action that rolls against **Tobin (level 1)**; then against the **Orc Warrior**, and once more after giving the Orc Warrior Unconscious.
Expect: Against Tobin the window offers "Willing target", off; ticked, the roll is Favored. Against the Orc Warrior it isn't offered; against the Unconscious Orc Warrior it is, already on. No chat line.

### n854-want-to-fail · v0.0.854 · I want to fail on a Save or a Check
Do: Roll a Check with **Tobin (level 1)**, then answer a Save on a card.
Expect: Both windows offer "I want to fail", off; ticked, the roll is Doomed. No chat line.

### chain-begin-stack · v0.0.783 · Begin on the start stack and the Reactions card
Do: Start an encounter with **Kaela (level 1)** and the **Orc Warrior** in it; later get two Reactions on one stack (**Durgan (level 1)**'s Rebuke and **Durnik Hearthguard**'s Shield Wall against the Orc Warrior's attack).
Expect: The Start of the Encounter card's button says Begin ("in progress, top first" while it runs, "done" after) and works as before; the Reactions card's and the stack panel's button says Begin.
Rev: 2

### batch-2-audio-and-feedback · v0.0.777 · Default-play B2 micro-audio, Guard float & tactical feedback beats
Do: With Roll animation off (default), have **Aveline (level 1)** roll a Strike against an **Orc Warrior**, open the Damage window and toggle an extra, apply damage that hits Guard first on **Durgan (level 1)** (give him Guard 5) and crosses Bloodied/Down on the **Goblin Sneak**, trigger a Reaction, and advance a combat turn.
Expect: Subtle non-blocking ticks play on roll/crit, damage/heal, and Guard absorb/gain (with muted steel-blue `−N Guard` / `+N Guard` floats); Trigger callouts slide vertically above the HUD with matte rings (no neon glow); Stack pushes/steps, Bloodied/Down rim settle, Turn-start carousel handoff, HUD popovers, Escalation pip step-up, and Damage Window `.rd-res` updates each show a crisp <=200ms beat with zero delay.

### batch-b-motion-perf · v0.0.773 · Smooth pan with Reactions/Conditions/Light overlay & unified Reaction chime
Do: Put 3 conditions on **Orc Warrior** (with Condition discs on), turn on the Light levels overlay, trigger **Shield of Faith** on **Aveline (level 1)** so the Reaction arrow is live, then pan and zoom the canvas and hover tokens. Also toggle "Hit and collision sounds" off and trigger a Reaction.
Expect: Panning stays smooth without Reaction arrows flickering or Light levels stuttering on token hover; zooming rescales the Reaction pin cleanly; the bronze Reaction chime plays through the shared audio pipeline and mutes when "Hit and collision sounds" is off.

### merge-rollanim-wait · v0.0.773 · The roll animation's new waits (pack-726 rewrote them)
Do: With the Roll animation on (Configure Settings), **Durgan (level 1)** Shoves the **Goblin Sneak**; then Skip an animation once (click or Space) on **Kaela (level 1)**'s Fire Bolt.
Expect: The Shove's push preview and movement wait until the dice have landed; the skipped animation ends at once and its card shows; no console error.

### chain-save-crit · v0.0.785 · A Critical Save stops it, then the card folds
Do: When the **Ogre Chieftain** uses the test Save chain from the test chain-save on **Aveline**, **Durgan** and **Sylwen**, in Durgan's Save window set the DC to 1 (a total 20 over it is a Critical); then Damage and Apply every row.
Expect: The head says "Chain stopped at 2"; Durgan's row has the gold Critical pill and "Stops", Sylwen's is dimmed "Not reached"; the last line "The chain stops: Durgan's Save is a Tier 3, a Critical."; the Encounter Log says "stopped at Durgan". Once every damage is applied the card folds to its head and the chips of those who rolled (Durgan's a Critical), as a finished Save card.
Rev: 1

### ai-enclog · v0.0.760 · The Encounter Log in the book's words
Do: When a fight ends: open the Encounter log.
Expect: The auto run (ai-enclog-auto) checks the words; look at the tiles: heads in their own case, no column cut.
Rev: 3

### fx5-zone-light · v0.0.750 · Once: a placed Zone and an applied light follow their edits
Do: Once, while **Kaela (level 1)**'s Burning Ground is on the map: double-click it, add a Difficult Terrain row, save. Once, while **Aveline (level 1)**'s Smite light is on: open the Effect from her dock, Bright 1 → 3, save.
Expect: The area takes the new row at once (its squares, origin and rounds stay); the token's light grows to 3 squares of Bright light.
Rev: 2

### log-map · v0.0.773 · The Encounter Log's JSON carries the fight's map
Do: On a square-grid scene with a wall through a few squares, a solid Tile and a Difficult Terrain region (or a Zone with a Difficult Terrain row), start a combat with **Kaela (level 1)** and the **Goblin Sneak**; move each once and end the combat. Open the Encounter Log, pick that fight in its list and press its JSON button; also press it during a live combat.
Expect: Near the end of the JSON, a "map" with "grid": text rows the size of the scene plus a border of "#", "#" on the squares the wall passes through and under the Tile, "~" on the Difficult Terrain, "." elsewhere; "walls" lists the walls. A wall drawn exactly on a grid line shows in "walls" but no "#" (that is expected). On a gridless scene there is no "map" and nothing breaks. No console error when the fight ends.
Rev: 2

### stack-two-auras · v0.0.779 · Two allies' same aura count once, without a flicker
Do: Give **Aveline (level 1)** and **Durgan (level 1)** the same hand-made Aura Effect (an aura row giving an Effect "+1 Defense, Support" to allies); **Sylwen (level 1)** stands in both, then Aveline walks away.
Expect: The auto run (stack-two-auras-auto) checks the instances, the +1 and that nothing is removed and put back; look at the dock: one instance faint, nothing flickers when Aveline leaves.
Rev: 1

## To automate

### n861-techniques-auto · v0.0.861 · The Weapon Techniques of v0.0.858: Tier lines and riders
Do: Run auto: **Aveline (level 1)** (Longsword), **Durgan (level 1)** (Arming Sword), **Sylwen (level 1)** (Recurve Bow, then a Hunting Bow) and **Tobin (level 1)** (Dirk, then a Kukri, then a Buckler in the off hand), each at Mastery 10, open their Technique's roll window on the **Orc Warrior**.
Expect: Thwart Cut, Circling Shot, Wounding Shot and Boss Punch: 1d4! / 1[W] + [Mod] / 1[W] + 1[D] + [Mod]; Hacking Draw and Gap Thrust: 1d4! / 1[W] + 1[D] / 1[W] + 2[D] + [Mod]; Seizing Cut: none / 1[W] + [Mod] / 1[W] + [Mod]. Riders: Pressed 1/2/2, Reposition 2 / 2 / Slid 2 then Grabbed, no Evade on Circling Shot's Tiers, Lingering none/2/3, Winded 1/1/2, Boons 1/2/2. Each window opens.

### n861-card-data-auto · v0.0.861 · Armor materials, Natural Armor, Shield Wall's text
Do: Run auto: the compendium's **Hauberk** and **Natural Armor (Scale)**, and **Durnik Hearthguard (level 1)**'s Shield Wall.
Expect: Five materials; the Hauberk is Mail and its text says "Medium, Mail."; Natural Armor (Scale) has a material rule, Scale, no amount, read "Counts as wearing Scale"; Shield Wall reduces "by 8 + your Arms Modifier".

### n861-npc-gear-auto · v0.0.861 · The playtest NPCs' Gear
Do: Run auto: the **Orc Warrior**, **Goblin Sneak**, **Ogre Chieftain** and **Ash Templar** from the compendium.
Expect: The Orc holds a Handaxe, has a Spear not in hand and wears a Hauberk; the Goblin holds a Dirk and wears a Buff Coat; the Ogre holds a Mace and has Natural Armor (Leather); the Templar holds an Arming Sword and wears a Field Harness.

### n861-npc-armor-auto · v0.0.861 · An NPC's armor gives no passive
Do: Run auto: the **Orc Warrior** puts on a **Buff Coat** in a combat, next to **Aveline (level 1)**, and opens its Basic Attack on her.
Expect: Its Armor Defense, Ward Defense and Speed don't change, none of them lists the Buff Coat or Light armor, and its Basic Attack's window shows no armor line.

