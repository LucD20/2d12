# Playtest 24 (2026-12-02): the Elite with fodder, with the Fire Sorcerer

The four pregens (Kaela as the Fire Sorcerer since v0.0.604) against three Goblin Sneaks, two Grave Wisps and the Ogre Chieftain:
playtest 15's, 18's and 19's line-up, on **v0.0.606**. Lucas: "Review and organize the bug reports and improvements, see which ones will
need mockups. Then review the playtest." Nothing is built. His Foundry notes: `foundry/foundry-backlog.md`, "PLAYTEST 24"; his design
notes: `book/rules-backlog.md`, "PLAYTEST 24". His checklist report (45 tests: 34 pass, 9 fail, 2 open) is in section 5.

## 1. The numbers

| | Playtest 18 | Playtest 19 | **Playtest 24** |
|---|---:|---:|---:|
| Health taken | 36% (Easy) | — | **52% (Hard)**, 55% attempted, 7 prevented |
| Rally Points a PC | 1.1 | 1.6 (Normal) | **1.5** |
| Rounds | 4 | about 3.3 | **3** (the ogre fell in Durgan's turn of round 3) |
| Enemy turns / Reactions | — | — | **9 / 3 used** (Goblin Shriek, Dying Flare, Backhand), 4 passed |
| The party's damage | about 13 a turn | about 11.7 a turn | **177 in 11 PC turns: about 16** |
| The ogre's damage | low dice | low dice | **63 in 3 turns and a Reaction: about 21 a turn** |
| Downs (PCs) | 0 | 0 | **0** |
| Exploding dice | | | 8 of 47 (17%), +20 damage (7% of the raw) |

**Kaela, the Fire Sorcerer: 48 damage, 16 a round** (playtest 23: 7.5 a round, with Burning Ground's placement bug). Burning Ground
dealt 14 over two casts (6 to the first wisp on placement, 5 to the ogre walking through, 3 to the second wisp), Heartfire 15 and 13,
Fire Bolt 4 and 2 (two Tier 1s). She took 21, 19 of it from one Crushing Grip (8 from an explosion).

## 2. Claude's reading

1. **On the party's usual damage, this line-up is Normal to Hard.** The party dealt about 16 a PC turn (its usual is 16 to 18), and the
   ogre rolled normally this time (5 Tiers of 2 or 3 in 6), where playtests 18 and 19 had it rolling low. Playtests 18, 19 and 24
   together: 1.1, 1.6, 1.5 Rally Points a PC. The fight cost about what the Encounter Score expects of it.
2. **The Sorcerer pulled her weight here.** 16 a round puts her with Aveline (15) and Durgan (15), above Sylwen (12.7). Playtest 23's
   7.5 was mostly the placement bug and two Tier 1s; one fight each way is not a verdict, but the class is not obviously weak.
3. **Burning Ground did its job as terrain, not as damage.** 14 damage from 4 AP is low next to Heartfire (28 from 4 AP), but the ogre
   walked through it and the wisps were caught; Lucas's note (section 4) says the control is what was fun. The open item on its numbers
   (`rules-backlog.md`, PLAYTEST 23: 3 + 1d6, a larger area) still stands.
4. **The goblins did what they are for and died in round 1 to 2** (one Shiv each, a Jeer, a Goblin Shriek); the wisps each landed one
   Guttering Glance. The ogre was the fight: 63 of the enemies' 92.
5. **Durgan's Shield of Faith took 7 of a Great Sweep** (the only damage a card prevented); Aveline passed Rebuke twice.
6. **What the log shows that Lucas didn't list** (logged as bugs to check):
   - Durgan's last turn (round 3) has no "[AP 4/4]" tag: v0.0.606's fix for the fight's last turn did not hold.
   - Results still come before their Action: "OC: Vulnerable 1; Demoralize vs OC" (rounds 1 and 3).
   - Dying Flare: Durgan's Instinct Save was a Tier 2 ([R] 1d10 Co by the card) and no damage line follows. Either it wasn't applied, or
     the Save card didn't send it.
   - "? 0/1" in the exploding dice: one roll was logged with no creature (likely Burning Ground's zone damage or a collision).
   - Aveline's start-of-encounter Judge (0A) is written inside the first goblin's turn.
   - Sylwen's "Half-Blinded" shows again at the start of her round 2 turn: probably put back by hand after the bug in section 3.

## 3. Lucas's notes, organized

Each item says what it is, the likely cause where the code shows one (checked on v0.0.606), and whether it needs a mockup first
(CLAUDE.md: a new look or a new element on a surface is mocked up first, by Fable).

### Bugs (no mockup)

| # | Note | Where / likely cause |
|---|---|---|
| B1 | Expanding a Level 1 feature on the Build tab turns the "X AP" button in its title black | `actor-sheets.css`: the open state's text color reaches the AP button |
| B2 | Overlays are under the token | the canvas overlays' layer order (`rxoverlay.mjs`, `mapmark.mjs`, `flankoverlay.mjs`; v0.0.605 raised only the Mark nudges, `Z.ACTIVE`) |
| B3 | The start-of-encounter card is completely broken | v0.0.605's Direction 3 start-of-encounter card (`startstack.mjs`): a screenshot or the console's error is needed |
| B4 | Goblin Shriek's "the goblin uses Jeer (1A)" posts Jeer to the chat instead of granting it | it should grant the use (1A), as Judge's grants do |
| B5 | Judge's "X went down": clicking to see more does nothing | the fold of that chat line |
| B6 | Skipping Judge fills the chat | one line, not one message per step |
| B7 | Guttering Glance's Half-Blinded (EoT) ended at the end of the wisp's turn | the book (Chapter 2): an EoT gained on another's turn lasts until the end of your next turn. `effects.mjs durationStep` ends an EoT effect when any turn with the same initiative number ends: likely the wisp and Sylwen tied on initiative (unverified) |
| B8 | Burning Ground damaged dead tokens | a rule to write first (section 4, R1); then `hazard.mjs` skips dead creatures |
| B9 | Several creatures in an area: one message per creature, one roll each | Lucas: one message, one damage roll (R2) |
| B10 | "Back" on the trigger window fired Burning Ground again | undoing a move must not count as entering again; the book's once-a-turn-cycle also forbids it |
| B11 | Crack the Ground plays the forest animation | found: `areavisuals.mjs resolveAreaPreset` gives every Difficult Terrain zone the "nature" (leaves) preset |
| B12 | Crack the Ground applies an effect to the tokens | the log has "Durgan: Crack the Ground": its Effect item lands on the target as well as on the floor |
| B13 | Stoke's 1dE on the roll dialog is too red; "why does this keep happening?" | found, see below |
| B14 | The checklist's failures | section 5 |

**Why the 1dE color keeps coming back (B13).** The book's color rule is one function (`config.mjs colorToken`), but the roll dialog
restyles its result with its own, stronger rule (`items-dialogs.css`: `.rdc-tier .pool-b` in the Vigor ink and bold). v0.0.604 colored
only "[V] 1" because the pattern stopped at the "d"; v0.0.606 widened the pattern to take "1dE" whole, which was right for the chat card,
and the dialog's bold red now covers the whole expression. Each fix was checked by a text test on one surface, and the gallery shoots
cards, not the roll dialog, so nobody saw the other surface. The fix that stops it: write down which part of "[V] 1dE Fi" takes which
color (the book's rule: the pool tag and its numbers in the pool's color, the damage code in its type's color), make the dialog use the
same classes without its own bold override, and add the roll dialog to the gallery so a change to the colors shows on every surface.

### Messages to remove (no mockup)

| # | Message | Where |
|---|---|---|
| M1 | "Apply effect places the mark again by hand (on the creature targeted, else the card's)." | `actions.mjs` (the mark's follow-up line) |
| M2 | Lingering's "Ends with Shake Off (1 AP) and a ... Save, DC 13." | `conditions.mjs` (the Lingering damage card's note) |
| M3 | "Burning Ground is placed" | `areafx.mjs` (a Zone's placement card). Assumption: drop it where it has no "End it" button; keep it where it does |

### Improvements

| # | Note | Mockup? |
|---|---|---|
| I1 | Icons for Spd, Rch, Size and Stdy on the HUD (v0.0.606 wrote them as words) | **Yes** (the icons) |
| I2 | Surge: no permanent "+X"; it blinks and shows +X or −X only when it changes | **Yes** (small, animated) |
| I3 | Lingering's "add another lingering" (Situational tab): the buttons are too long, the block too tall | **Yes** |
| I4 | The damage breakdown on the chat card still looks odd (image 1), and worse on Heartfire (image 3) | **Yes**; needs images 1 and 3 |
| I5 | Judge at the start of combat as a Situational tab item | **Yes** (a new element on the tab) |
| I6 | The taking-damage sound is too subtle; a few variations (tones, slightly different lengths) | An audition page (sounds to click), not a picture |
| I7 | Cards now show a button for an Action ("Judge (0R)", "Jeer"); a card has either "Apply Effect" or the button in its text, never an extra one | No: a rule for every card; the list of cards that show one comes with the fix |
| I8 | Burning Ground's damage comes before its Action card; it goes after | No |

**Five need a mockup (I1 to I5), plus the sound audition (I6).** Lucas's images are in `book/playtests/playtest-24/` (section 6).

## 4. Lucas's design notes (the playtest)

> "Terrain control is quite cool, and it will need love in talents, actions etc. and we havent utilized the variable AP actions. [...]
> variable actions can increase damage, areas and such, but slightly, not enough to just be the better choice, like a die step increase,
> mod added, something very small could be there, but of course the main thing is the extra effects a new action provides, meaning most
> times it wont need a damage increase."

1. **Variable AP Actions: a change to the class charter's rule 10** ("a second Version only when it does a different thing, never a
   bigger one"). The new direction: a costlier Version still does a different thing first; it may also be slightly bigger (a die step,
   [Mod] added, a square of area), never enough to make it the default. The research behind rule 10 (`book/research/versions-criticals.md`)
   found the failure was Versions that differ *only* in size; Lucas's direction keeps that guard. **Open:** whether an Action may now
   have three Versions (1, 2 and 3 AP; the charter says at most two), and how much "slightly" is (a number to price, like Talents' +6).
2. **Terrain control** goes on the list for Talents (`talents-design.md`) and for the spell list (`magic-design.md`): it worked at the
   table, and only Burning Ground and Crack the Ground make it today.
3. **Two rule gaps from the bugs** (the least ambiguity: the rule first): R1, an area or Hazardous Terrain does not affect a dead
   creature (Chapter 3 says so only for Collision); R2, when an area or Hazardous Terrain affects several creatures at the same moment, its
   damage is rolled once (Chapter 1 says it for an Action's Tiers, not for terrain).

## 5. The checklist (v0.0.606)

Passed and deleted from `foundry/to-test.md`: 34 tests. The 9 failures stay until their fix:

| Test | Lucas's note | Reading |
|---|---|---|
| hud-range | Works, but doesn't update when the token moves | the HUD's target card listens to targeting, not to token moves |
| turn-tracker | Only "End of turn" showed; no "Sylwen's Turn" during the turn | |
| turn-tracker-float | "game.twod12.dock undefined", and `dockInfo` printed the function | it is a function that returns a promise: `await game.twod12.dockInfo()`. The test now says so (Rev 2) |
| hit-slam-float | The slam played, but the token stayed on its old square, slightly off; its HP and overlays were on the right square until it moved again | the collision animation moves the token's picture and doesn't put it back (the document is right) |
| settings-org-auto | The settings tab is still the old one | v0.0.605's settings window isn't replacing Foundry's on V14 |
| stack-drag-timer | No grip on the slab (image 2) | |
| heartfire-heat | Works, but the roll dialog doesn't update and the chat's damage line is the default until Damage is clicked | the heat dice are added only when the damage is rolled |
| lingering-title | Works; remove "Ends with Shake Off..." | M2 |
| burning-ground | Works; the damage must come after the Action's card; remove "Burning Ground is placed" | I8, M3 |

Open: log-band, log-ex-bonus.

## 6. Lucas's screenshots (`book/playtests/playtest-24/`)

1. **`1-critical-breakdown.png`, Sylwen's Basic Attack, a Critical (I4).** No die says where it came from: the header reads "Hunting
   Bow ×2, Reload Shot 1d4!+2", and four dice follow in two shapes. The Critical's [V] 1d10! sits under the damage box, so you can't tell
   whether it is in the 15. "Base +2" and "Arms +2" don't say what they are (Heartfire calls its +2 "Modifier"). These are the mockup's
   points: each group of dice labeled by its source, the Critical's dice inside the breakdown, one name for the Modifier everywhere.
2. **`2-heartfire-breakdown.png`, Heartfire at Tier 2 (two new bugs).**
   - **It rolled against Ward Defense ("vs WD 13"); the book says Armor Defense** (Fire Bolt too). Their items set no Defense, and
     `defense.mjs defenseOf` gives anything with the Power trait Ward Defense. In playtest 23 it changed nothing (the orcs: 13 and 13);
     in playtest 24 it made the wisps harder (Ward 14, Armor 12) and the ogre easier (Ward 12, Armor 14). No Tier changed.
   - **The base 1d8! is listed under "Heat dice".** Tier 2 is 1d8! + [Mod] + the heat dice: the 2 and the 5 are one base die and one
     heat die, two groups.
3. **`3-reaction-stack.png`, the Reaction stack:** no ⋮⋮ grip on the slabs (stack-drag-timer).

## 7. The Sorcerer and the dice

### Her numbers (against a Standard, Armor Defense 13, Power +2)

Her Tiers: Tier 1 31%, Tier 2 49%, Tier 3 17%, Critical 3%. Averages, exploding dice counted:

| | Average |
|---|---:|
| Fire Bolt (1 AP) | 5.4 |
| Heartfire, 0 / 1 / 2 / 3 stacks held (2 AP) | 7.8 / 11.4 / 14.9 / 18.5 |
| Burning Ground, a creature it affects | 5.1 |

1. **Her damage grows through the fight.** Heartfire and Fire Bolt each turn, the stacks going 1, 2, 3: about 17, 20 and 24 in rounds
   1 to 3, single-target at range, against the party's usual 16 to 18. In play: 7.5 a round (playtest 23: the placement bug, Tier 1s,
   moving) and 16 (playtest 24). Her peak comes at round 3, when fights end.
2. **Stoke works in one order and one round only** (corrected 2026-12-02, before the Stoke decision: the first count compared only
   Stoke before Heartfire, and missed that Doubles raise the Tier). By the record's count (200,000 rolls), a 3-round fight, Heartfire
   and two Fire Bolts a turn: 21.2 / 24.9 / 28.5, average 24.9. **Heartfire, then Stoke, then Fire Bolt in round 3** (Heartfire reads
   the stacks, Fire Bolt takes the release): 34.9, average 27.0, the best plan. **Stoke before Heartfire** (released stacks aren't
   heat), what was played in both playtests: 24.1 in round 3, below holding. **Releasing in round 2** costs the next round's heat:
   average 22.4. So Stoke is a last-round button in a set order, and the table rarely knows which round is the last.
3. **Burning Ground: about 7 a cast in play** (14 in two casts, about 1.4 creatures each), against Heartfire's 11 to 18 for the same
   2 AP: its worth is the denial, which is what Lucas liked. 3 + 1d6! would be 7.2 a creature (+40%). Its growth fits the variable AP
   idea better: a 3 AP Version with the bigger area and Difficult Terrain (today its +1 Surge Overcast).
4. **Surge does nothing at level 1** (Overcast isn't usable at rank 1): part of why the HUD's permanent "+X" reads as noise (I2).
5. **She is fragile:** 41 Health, and one Elite explosion (Crushing Grip, 19, 8 of it from the explosion) took almost half.

### Exploding dice

| | Dice that exploded | Bonus |
|---|---|---|
| Playtest 23 | PCs 9 of 33 (27%), orcs 1 of 19 | |
| Playtest 24 | 8 of 47 (17%) | +20, 7% of all damage |

- What the dice give: a d4! explodes 25% of the time (+33% to its average), a d8! 12.5% (+14%), a d10! 10% (+11%), a d12! 8% (+9%).
  Minor enemies' dice explode only on a Critical. With this mix about 15% is normal: playtest 24 is on it, playtest 23 a little lucky
  for the PCs (about 1.7 standard deviations).
- **Sylwen's d4 bow is where explosions matter** (4 of 10, +7): a d4! gains the most from exploding.
- Kaela's 1 of 12 (d8s, about 1.5 expected) is normal.
- About 7% of damage from explosions is what to expect: flat numbers are a big share of each damage line.
- **The explosions to watch are the Elite's:** +8 on one hit against the PC with the least Health.
