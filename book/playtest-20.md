# Playtest 20 (2026-12-01): three Orc Warriors and two Grave Wisps at the ford

Lucas ran **playtest 14's line-up again** (3 Standards, 2 Grunts, CV 400) on a new map, the ford, on v0.0.595 (a Rally Point of a third, 3-tick
Minions, the X Turn tracker). Lucas: "Dont apply anything, organize the bugs and improvements, see the encounter log report, then review the
playtest." The Foundry notes are in `foundry/foundry-backlog.md`, "PLAYTEST 20"; the screenshots in `playtest-20/`.

## 1. The numbers

| | Playtest 14 (same line-up) | Playtest 16 (4 Standards) | **Playtest 20** |
|---|---:|---:|---:|
| The last enemy fell | round 3 | 3.0 | **round 3, the 5th turn (about 2.9)** |
| PC turns | | | **12** |
| The party's damage | | | **220, 18.3 a PC turn** (Kaela 60, Durgan 55, Sylwen 54, Aveline 51) |
| Raw enemy damage | | 126 | **111** (0 prevented) |
| Cost, Rally Points a PC, **a third** (the log's unit) | | 2.0 | **1.8** (the log says "Normal") |
| The same, a quarter (the unit of the bands' decisions) | Deadly | 2.6 | **about 2.3** |
| Downs | | 0 | **0** (Aveline down to 1 Health before Lay On Hands: 49 of 50 taken, 17 healed) |

**What each enemy did:**

| | Turns | Damage | A turn | Note |
|---|---:|---:|---:|---|
| Orc Warrior 1 | 2 + Blood for Blood | 18 | 9 | two Javelins at Tier 1 and a Demoralize in round 1 |
| Orc Warrior 2 | 2 | 39 | 19½ | the Lingering Javelin (6, then 10) and a War Howl of 13 |
| Orc Warrior 3 | 2 + Blood for Blood | 42 | 14 (with the Reaction) | the Charge, a War Howl on three PCs |
| Grave Wisp 1 | 3 | 12 | 4 | three Slipping Touches at Tier 1 or 2 |
| Grave Wisp 2 | 2 | **0** | 0 | round 1 spent crossing the ford; Pass Through at Tier 1 for nothing |

## 2. Claude's reading

1. **The count holds again, on the orcs.** For the turns the enemies actually had (six orc turns, five wisp turns) the count's averages give about
   145 raw damage: about 102 from the orcs and 42 from the wisps. **The orcs dealt 99, on the mark. The wisps dealt 12 of their 42**, and that
   gap is the whole difference. The party's damage (18.3 a PC turn, 73 a round) is a little above the count's 68, so the fight ended a little
   early, just under 3 rounds.
2. **So this is the same fight as playtest 16, a little cheaper because the Grunts did nothing.** 1.8 in the new unit against playtest 16's 2.0,
   which Lucas called Deadly ("this should be considered a Deadly fight"). **The log's "Normal" is not the bands Lucas decided:** the Encounter
   Log still uses the old edges (Normal up to 2), which were set in the old unit (a quarter); in the new unit (a third) every cost reads about a
   quarter lower. Read with the old unit, 2.3 is at the Hard / Deadly line of Claude's proposed edges. **For Lucas (the bands' edges, which wait
   on playtests):** converted to the third, the proposed edges are about Easy up to ¾, Normal up to 1⅓, Hard up to 1⅔, Deadly above, with about
   2¼ as the ceiling; the Encounter Log would then call this fight Deadly, like playtest 16. Nothing changed until he decides.
3. **War Howl was the orcs' biggest damage: 43 of their 99** (three uses: 9 + 9, 13, 6 + 6, all Resolve). It is an area against a Mind Save,
   and the PCs fail it: of six Saves, five were Tier 1 (Durgan 6 and 12, Sylwen 8 and 7, Aveline 9). **For the Bestiary [Claude's reading]:** the
   Standard's "about 17 a turn" counts one target; an area that hits two or three PCs is worth about twice that on the turn it is used, and the
   count only came out right here because the wisps' shortfall cancelled it. Worth pricing when the Orc Warrior's Actions are reviewed, together
   with the PCs' Mind Saves (the front line's Modifier there is low).
4. **Aveline took 98% of her Health (49 of 50; 17 healed by Lay On Hands).** She was the focus from round 1: two Javelins and a Demoralize
   (Vulnerable 1), the Charge, the Lingering Javelin's 6 and then 10, three Slipping Touches, two War Howls. She was never Down because Durgan
   spent his round 2 on Lay On Hands. **That is the front line working, but with no margin:** a fourth orc (playtest 16's line-up) or a wisp
   that rolled its average would have put her Down.
5. **Strafe at three targets every round** (Lucas's correction from playtest 15 holds): 14, 6, 6. At Tier 1 it is 2 a target, so its value is
   mostly against wounded creatures and Minions (playtest 17's finding).
6. **Rebuke was offered 7 times and used once** ("[Rx passed: Aveline Rebuke]" six times). Either the trigger is too wide for how often it is
   worth its AP, or the prompt is noise. A small point for the Paladin's pass and for how Reactions are asked (only when they can matter).
7. **The Charge and the repeated Strike (Lucas: "Charge is no longer applying repeated Strike penalty; intended?"): yes, it is the rule.**
   Chapter 2: "A card lets you make a Basic Attack (1A) as part of it. If you then use Basic Attack as its own Action in the same turn, that is
   your first use: it isn't Doomed." Orc Warrior 3's Charge made its Basic attack as part of the Charge; its next Hamstringing Axe was the first
   use of that Action, so not Doomed. Lucas played it right. **This was decided on 2026-11-28** (rules-backlog "Charge and the repeat": the Charge's "That Basic Attack counts toward At-will Banes" removed, Lucas: "Good, remove it"; v0.0.541); before it, the Charge's attack did count. **Asked again (2026-12-01), Claude's advice: keep it.** A Charge (2 AP) is an Advance and a Basic Attack (2 AP) with a straight line required. With 4 AP: Charge and two Basic Attacks make three attacks, one Doomed; Advance and three Basic Attacks make three attacks, two Doomed. If the Charge's attack counted, the Charge would be an Advance and a Basic Attack with a restriction and nothing gained; not counting it is what the straight line buys (one attack outside the Doomed count).

## 3. The encounter log's own oddities (for Foundry; listed in the backlog)

- **The re-targeted Javelin is logged against its first target:** "Barbed Javelin vs OW1 T3 ... Aveline takes 6 Vigor" (the re-target bug, below).
- **(Lucas: "was mine, because of miss click": not a bug.)** **Grave Wisp 2 has more Advances than its 3 AP:** round 1 "Advance 6; Advance 4; Advance 2; Advance 1"; round 2 three Advances, Pass Through
  and another Advance. Either one Advance is logged in pieces (cut by a Reaction's prompt or an Undo) or AP went unspent again (playtest 19's
  first item). Its AP line reads "[AP 3/3]", which doesn't say which.
- **"Pass Through vs GW2":** the wisp is named as its own target (Pass Through's targets are picked by hand: whatever was targeted then).
- **Durgan's round 3 line has no "[AP 4/4]"**: it opens with the two Judges that moved to Grave Wisp 1 when Grave Wisp 2 died during Sylwen's
  turn, written before his turn started.

## 4. Foundry notes (Lucas's, organized; all in `foundry/foundry-backlog.md`, "PLAYTEST 20", nothing built)

**Bugs**
1. **Re-targeting on a chat card adds a target instead of replacing it** (image 3: Barbed Javelin at an orc, then Aveline targeted and the
   button used): the new card lists both, has no re-target button, and shows a stray "Aveline" line at its bottom.
2. **The X Turn tracker shows only at the end of the turn**; it should be there during the turn, to follow it while playing (v0.0.595).
3. **Difficult Terrain isn't counted on a second Advance in a turn** (image 2): the Orc Warrior Advanced twice (10 squares) and the second leg
   through the ford showed "5 sq" with no Difficult Terrain added. The first leg showed "9 sq (+4)". Like playtest 14's diagonals, the count
   doesn't carry across a turn's movements.
4. **After Pass, the R on the combat strip stays** (visual only).
5. **Dark mode:** the "↳ Triggered: Orc Warrior · Blood for Blood" line has a white background (image 4; checklist `triggered-bg` was still
   open), and **the PC sheets are light**. To check first: Foundry has two color schemes (Applications and Interface); if Applications is
   light, the sheets follow it.
6. **The Reaction window cuts its title** (image 4: ": Warrior · Blood for Bl...").
7. **The Lingering damage card's title is too big and cut.**
8. **A Minion's sheet still shows one bar** (checklist `bp-log` FAIL: "It still looks like a single bar"): the label says Ticks, but the ticks
   should be drawn as ticks.
9. **Two horizontal lines in a row** on Harrying Shot's card before Damage is clicked.
10. **The roll dialog's buttons (Boon, Bane, Favored, Empowered...) are too wide:** "Empowered" is cut.
11. **The encounter log's oddities** (section 3).

**Improvements**
1. **The Tier ladder (image 1):** remove about 90% of the space between the Tier line and the ladder bar; check that the Tier pill's text is
   centered.
2. **The Reaction window can be moved** (dragged). Not in the backlog before.
3. **No hover text on a token picture in the Situational tab** (image 5: "Durgan"). The tooltip rule (t264) allows none there.
4. **Lingering in the Situational tab, like Prone** (its Shake Off as a button).

**Not a bug:** the Charge's Basic attack doesn't make the next Strike Doomed (section 2, point 7).

## 5. Lucas's checklist on v0.0.595 (19 passed, 1 failed, 22 open)

Passed and removed from `foundry/to-test.md`: talent-groups, sit-frame, sit-off, sit-pulse, sit-pictures, sit-urgent, sit-rest, hud-order,
charge-auto, turn-end-line, rd-colors, states-text, sit-charge, sit-evade-words, sit-push, sit-moveback, lay-line, rx-back, minion-three.
Failed: bp-log (bug 8). Open: 22, plus trait-words (v0.0.596).
