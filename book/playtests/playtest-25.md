# Playtest 25 (2026-12-03): three Orc Warriors and two Grave Wisps, the new Versions

The four level 1 PCs of v0.0.630 (Aveline, Durgan, Sylwen, Kaela) against three Orc Warriors and two Grave Wisps, on **v0.0.630**.
Lucas: "Dont make anything, organize the notes, bugs and improvements, then review the playtest. Specially the new extra AP actions, area
effect, and explosions." Nothing is built. His Foundry notes: `foundry/foundry-backlog.md`, "PLAYTEST 25"; the design questions:
`book/rules-backlog.md`, "PLAYTEST 25".

## 1. The numbers

| | Playtest 24 | **Playtest 25** |
|---|---:|---:|
| Enemies | the Ogre Chieftain, 3 Goblin Sneaks, 2 Grave Wisps | **3 Orc Warriors, 2 Grave Wisps** (198 Health) |
| Health taken | 52% (Hard), 55% attempted | **74% (Deadly), 77% attempted**, 7 prevented |
| Rally Points a PC | 1.5 | **2.2** (3 spent: Sylwen 2, Durgan 1) |
| Rounds | 3 | **4** (round 4 is one turn: Kaela's) |
| The party's damage | about 16 a PC turn | **210 in 13 PC turns: about 16** |
| The enemies' damage | 92 | **134 landed** (the Orc Warriors 90, the wisps 44) |
| Downs (PCs) | 0 | **0** (Sylwen took 122% of her Health, healed 28) |
| Exploding dice | 8 of 47 (17%), +20 (7% of the raw) | **5 of 54 (9%), +7 (2%)**; Kaela 0 of 12 |

By PC: **Aveline 83 (20.8 a round)**, Kaela 52 (13.0), Durgan 40 (10.0), Sylwen 35 (8.8). Taken: Sylwen 50, Aveline 36, Durgan 33
(7 more stopped by Shield of Faith), Kaela 22.

## 2. Claude's reading

### The extra AP Versions (the 3 AP Versions decided on 2026-12-02)

Used three times in the fight: Quick Shots 3 AP once, Smite 3 AP once, Burning Ground 3 AP once. Binding Light's 3 AP Version was never
used (Aveline cast it at 2 AP in round 1).

| Use | AP | Result | A round's worth |
|---|---:|---|---|
| Sylwen, Quick Shots 2 AP, R1 | 2 | Tier 2: 9 | 4.5 an AP |
| **Sylwen, Quick Shots 3 AP, R2** | 3 | **Tier 3: 20 and Hindered (EoT)** on Orc Warrior 2 | 6.7 an AP, and the Hindered |
| Durgan, Smite 2 AP, R3 | 2 | Tier 1: 7 (Resolve) | 3.5 an AP |
| **Aveline, Smite 3 AP, R2** | 3 | **Tier 3: 39 (16 Vigor, 23 Resolve), Afterglow, Vulnerable 1**; Orc Warrior 3 from 32 left to dead | 13 an AP |
| Kaela, Burning Ground 2 AP, R3 | 2 | 4 to one wisp on placement | 2 an AP |
| **Kaela, Burning Ground 3 AP, R1** | 3 | **5 to Orc Warrior 3 on placement**; nobody entered it after | 1.7 an AP |

1. **Quick Shots' 3 AP Version did what it is for.** One more [W] on Tiers 2 and 3 and a Hindered (EoT): 20 on a Tier 3 is about what
   rule 10 allows (each AP past the first adds at most half the cheapest Version's worth: the 2 AP Tier 3 averages about 15, the 3 AP about
   19.5 plus the Hindered). Sylwen still used her other 2 AP for a Shake Off: the 3 AP Version leaves 1 AP, which a Shake Off or a step fills.
   One use is no verdict. **The Hindered was not applied automatically** (Lucas's note): a bug, section 3, B4.
2. **Smite at 3 AP was the fight's biggest hit (39), and that is mostly the dice, not the Version.** The 3 AP Version adds one Smite die to
   every Tier; a Tier 3 is 1[W] + [Mod] + the Smite dice (one an Escalation) + 2 more: the 23 Resolve came from those dice, +2 from
   explosions. Its cost is Encounter frequency: one per fight. Against the 2 AP's Tier 3 the Version adds one 1d6! (about 3.5) and the
   Afterglow (Vulnerable 1, 1 round, Bright light 2): within rule 10. **Watch, don't change:** with Escalation 4 the 3 AP Tier 3 is 6 dice,
   about 21 Resolve on top of the weapon, from one button. A second fight at higher Escalation would show whether it becomes the only thing a Paladin does with
   3 AP.
3. **Binding Light's 3 AP Version (Immobilized until it Breaks Free) was not chosen.** Aveline used the 2 AP Version, then a Basic Attack
   (a Tier 3, 15). Not enough to judge; worth asking Lucas whether the 3 AP was considered and passed over, or missed (the roll dialog
   shows the Versions).
4. **The 3 AP Versions don't crowd out the rest of a turn yet.** Every PC turn that used one still did something with its last AP (Sylwen a
   Shake Off, Aveline a Judge, Kaela an Advance). The "no one best button" rule (class charter rule 23) holds on this fight.

### The area (Burning Ground)

5. **Burning Ground dealt 9 in two casts (5 AP), each time to one creature on placement, and nothing after.** Playtest 24: 14 in two casts.
   The 3 AP Version (a 2 Burst, also Difficult Terrain) was placed on Orc Warrior 3 alone, and it left at once ("Advance 10": see the log
   item below). Nobody walked into either fire. As damage it is the weakest thing Kaela has (Heartfire: 11 and 23; Fire Bolt 2 to 7 an AP).
   As control it is only as good as what it denies, and Orc Warriors with Speed 5 and a Charge simply leave. **The open item stands**
   (`rules-backlog.md`, PLAYTEST 23: 3 + 1d6, a larger area), now with a second data point: two playtests, 23 damage in four casts.
6. **What the 3 AP Version needs to be worth it:** enemies that must cross it (a doorway, a line in front of the casters) or several
   enemies close together at placement. The four creatures so far are mostly lone melee. A question for Lucas (section 4), not a change.
7. **Cinder Stride was not tested:** Kaela's two spells are the only two her class lists (Fire Bolt and Burning Ground, `sor1spells`
   picks 2 of 2). To test it, Kaela needs it on her sheet (a third spell, or a swap): a question for Lucas.

### Explosions

8. **5 of 54 dice exploded (9%), for +7 (2% of the raw damage).** Playtest 24: 17%, +20 (7%). The fight's dice are a mix of d6!, d8! and
   d10! (an exploding d6 is 1 in 6, a d8 1 in 8, a d10 1 in 10), so about 12% was expected: 9% is ordinary luck.
   **Kaela rolled 12 exploding dice and none exploded** (expected about 1.7): Heartfire's Tier 3 (2d8! + 2 + a heat die) came to 11.
9. **Where explosions mattered:** Aveline's Smite (3 of 11, +4: two of them in the 39) and Durgan's Basic Attack (+3, the one that took
   Orc Warrior 1 down). Both are Smite dice or [W] dice; they swing single hits, not the fight's total. Two playtests are 7% and 2% of the
   raw damage: explosions add a little on average and a lot now and then, as designed.

### The fight

10. **Three Orc Warriors and two Grave Wisps were Deadly (2.2 Rally Points a PC)**, against Hard for playtest 24's line-up. 198 Health
    against 182; the Orc Warriors dealt 90 of the 134. Sylwen took 122% (Orc Warrior 2's Barbed Javelin, its Lingering, then two
    Hamstringing Axes and a Feint): the Orcs focused the one with the lowest Armor Defense. No PC went Down. This is a data point for the
    Bestiary's budget row (MASTER-PLAN section 2, item 3): three Standards and two small creatures for four level 1 PCs is at the top of
    what a fight should cost.
11. **The Reactions were mostly passed:** Durgan passed Rebuke 3 times, Sylwen passed Slip Away twice; the Reactions used were Shield of
    Faith (7 prevented, the fight's only prevention) and the wisps' Dying Flare twice. Worth asking Lucas whether Rebuke and Slip Away were
    passed by choice (not worth their cost) or because the prompt came at a bad time.

### What the log shows that Lucas didn't list (logged as bugs to check)

- **Aveline Judged Sylwen, an ally, twice** (round 3, in Durgan's turn), then Orc Warrior 2. Judge's target is "one enemy you can see"; the
  pick should never offer an ally. Likely the same tangle as Lucas's Judge note (B2): the re-Judge after the wisp went Down.
- **Orc Warrior 3's "Advance 10" in round 1:** an Orc Warrior has Speed 5. Either two Advances logged as one, or the 3 AP Burning Ground's
  Difficult Terrain wasn't counted as it left. Check with Lucas's memory of the turn.
- **"Sylwen takes 2 Vigor" inside Grave Wisp 1's turn (round 3), with no source:** likely Sylwen's Lingering ticking at the end of her own
  turn, written into the next creature's turn without its name.
- **Grave Wisp 1's Dying Flare in round 3 shows no target and no Save** ("GW1 Rx Dying Flare; Advance 1"); Grave Wisp 2's has both.
  Either nobody was within its reach, or the Save wasn't sent.
- **The start of the encounter's Judges show no target** ("Aveline Judge 0A; Durgan Judge 0A").
- **B14 (playtest 24) looks fixed:** Dying Flare's damage line now follows its Save (round 3, "Aveline takes 4 Resolve"), and the fight's
  last turn has its AP tag ("Kaela [AP 3/4, kept 1]").

## 3. Lucas's notes, organized

Each item: what it is, the likely cause (checked on v0.0.630), and whether it needs a mockup first. The full list with check-boxes:
`foundry/foundry-backlog.md`, "PLAYTEST 25".

### Bugs

| # | Note | Where / likely cause | Mockup |
|---|---|---|---|
| B1 | The Grave Wisp moved 6, then "not enough AP to move", a new movement started, and the strip reads "Move 5.74 sq" | the movement left is a fraction (`move.mjs stripMove` sums `moveLeft` and rounds to 0.01): a path measured in fractions (the token off the grid, or a Small token's offset); and the second Advance began although the first had squares left | no |
| B2 | When initiative is rolled and he has to pick Judge, he can't select or target tokens until the Judge is done | the start of the encounter's Judge is a map pick (`encstart.mjs` through `pickbar.mjs`), which holds every token click (`holdTokenClicks`) while it waits | no |
| B3 | Hindered says "lasts until removed" even with a turn limit | the hover card's duration is `durationText(e)`, which doesn't read an applied condition's `ends` (EoT) (`effects.mjs`, `actor-sheets.mjs`) | no |
| B4 | Quick Shots (3 AP) didn't apply Hindered automatically | the 3 AP Version's "Effect: the target is Hindered (EoT)" is a Version line; the card data (`book/cards/stage0/archer.json`) gives that Version `tiers` but no `fx`, so nothing applies it | no |

### Improvements

| # | Note | Where | Mockup |
|---|---|---|---|
| I1 | Automate Hide's Tier 3 "1 Bane, 1 round" | `hide.mjs` lists them, "(by hand)". An Effect on each observer: 1 Bane on its Seek and Point Out against the hider, 1 round. **EFFECTS-PROTOCOL first:** a Bane limited to two Actions against one creature may need a gate option (an Action-name filter plus a "against the source" target); to be checked before building | no |
| I2 | The Shake Off should roll the Save at once (now: Shake Off, then the chat card, then the roll) | the HUD's Shake Off posts a card whose button opens the roll; one click could open the roll window directly (or roll, with "skip the dialog" on) and post the result card | no (the existing roll window and Save card) |
| I3 | "Re-judge" in the Situational tab | Judge's 0R Reaction when the Judged creature goes Down: today a prompt; a Situational entry like the start of the encounter's (I5 of playtest 24) | no (the start-of-encounter entry's look) |
| I4 | "Are you placing things on the Situational tab one by one? Hardcoded? There might be an easier way." | **Yes, mostly one by one:** `hud.mjs` builds the tab from a list of hand-written blocks (Stand / Crawl / Break Free from capabilities, Shake Off from an Effect's `ends`, the Charge's Basic Attack, Hiding, the marks, the waiting questions). Proposal in section 4 | no, until Lucas picks |

### Rules (the book; `rules-backlog.md`)

| # | Note | Answer |
|---|---|---|
| R1 | Aveline with Hindered and Strained has Speed 1: intended? | **Yes, by the book.** Chapter 3, "Changes to your Speed": additions first, then halving. Strained −2 (Chapter 4) takes Speed 5 to 3, Hindered halves it, rounded down: 1. The other order would also give 1 here (5 halved is 2, −2 is 0, minimum 1). Two slowing effects on one creature leave it nearly stuck; whether that's what Lucas wants is his call (section 4) |

## 4. Questions for Lucas

1. **The Situational tab (I4): one way for every entry.** Proposal: a card says when it belongs in the Situational tab, as data, the way
   its `rules[]` already say when they work: a "Situational" option on an Action, with a "When it works" gate (`ruleActive`: a mark of yours
   went Down, you are Prone, you hold an unloaded weapon, an Effect you carry has a Shake Off...). The HUD then shows every Action whose gate
   is true, with no new code for the next one; the present hand-written blocks move onto it one at a time. It is an extension of the gate
   (EFFECTS-PROTOCOL step 3), so it goes step by step with you. Do it, or keep adding entries as they come?
2. **Burning Ground:** with two playtests at 23 damage in four casts, change its numbers now (the open 3 + 1d6, a larger area), or test it
   first against enemies that must cross it (a narrow map, a group)?
3. **Cinder Stride:** put it on Kaela for playtest 26 (in place of Burning Ground, or as a third spell)?
4. **Speed 1 from Hindered and Strained (R1):** keep it?
5. **Binding Light's 3 AP and the passed Reactions** (Rebuke 3 times, Slip Away twice): chosen against, or missed?
