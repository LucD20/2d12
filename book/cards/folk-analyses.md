# Folk: the nine level 1 features, priced

**2026-12-04, for `book/folk-design.md` ("Next: pricing them against the anchor").** Claude's analysis; nothing here is decided. The cards are the latest wording in the record (F4 and the Human's rounds). The format is `paladin-analyses.md`'s: the card, its lines priced and tagged, a total, then the analysis. The proposals at the end are Claude's, for Lucas to take or leave.

## The anchor and the method

- **The anchor (F2, T17):** every Folk feature is worth about one Talent pick: **about +6 points a turn over the best other use of the same AP, in the situation it is built for** (a placeholder). A normal fight lasts about 3½ rounds [SIM: `ruler/README.md`, 3.4 to 3.7], so one pick is **about 21 points a fight**.
- **The unit** is the PC budget's (`book/cards/README.md`): a Basic Attack = 25 points, so 1 AP = 25; 1 Health kept = 12 [SIM]; 1 Guard = 6 [SIM, guide]. The ruler gives a Basic Attack at +2 against Defense 13 an average of 6.01, and 4.2 when Doomed (`node book/ruler/cli.mjs card "Basic Attack" --def 13 --mod 2`).
- **The enemy** is the Standard (Chapter 14): Armor Defense 13, Ward Defense 13, Health 50, Arms and Power +3, a Basic attack of 1 + 1d10! / 7 + 1d12! (about 7.7 Health an attack against Defense 13), a 2 AP Round Action of about 15 / 23½, about 17 Health a turn.
- **Two prices for each feature, because seven of the nine only work in some fights:**
  - **In its fight:** what it is worth in a fight where its situation comes up. This is T17's measure ("in the situation it is built for"), read against 21.
  - **Across the game:** that, times the share of fights where the situation comes up. **The share is judged against everything the game will have** (creatures with Reactions, spells, hiders, darkness, Forced Movement), never against today's four creatures. Every share is [judgment]: they are the softest numbers here and the first thing to correct.
- **How I read the two together:** an always-usable feature should sit near 21 a fight. A feature that works in some fights may pay more when it does (as an Encounter Action is double its AP), and lands near when it is 21 or more in its fight **and** about 10 to 20 across the game. Under 10 in its own fight is under.
- **A warning on the unit:** Health kept is priced at 12 a point and damage dealt at about 4 a point. So every feature that stops damage reads high in its fight (Stone Blood, Unbound Mind, Stone-Sense). That is the SIM's finding ("Health is worth much more than damage"), not a mistake, but it is why the "in its fight" column is uneven.
- **The ruler can't price these** (it reads Action cards with damage lines): it gave the attack numbers above, nothing more. Tags: [SIM] measured · [Lucas] his rate or his words · [judgment] Claude's estimate, with its anchor · [not priced] no agreed number (a range follows).

---

## Dwarf

### Stone Blood (endure)

> **0R · Encounter** · Trigger: you become Bloodied. · You gain Guard 6.

```
Guard 6 ...................................... 36   [SIM, guide: 6 a point]
× the Guard is used before the fight ends .. ×0.85  [judgment: you were just hit to your Vigor; a creature is on you]
─── In its fight: about 31 (9 a turn), of 21: over by 10
× you become Bloodied in a fight ............ ×0.40  [judgment: a normal fight costs a PC about a third of its Health;
                                                      more for a Dwarf whose Vigor is the low value (12 + 4 = 16)]
─── Across the game: about 12 a fight (3½ a turn)
```

**Analysis.**
- **No decision at the table:** it costs nothing, so you always use it. That is fine for an endure feature (it is a moment: "the Dwarf doesn't go down"), and it takes no attention.
- **The rules hold with no gap.** A Trigger happens after its moment, so the Guard comes after the damage that Bloodied you: it never stops you being Bloodied (your Steadiness still drops by 1). Guard doesn't stack, but you can't have Guard left when damage reaches your Vigor, so nothing is lost. If healing ends Bloodied and you become Bloodied again, the Encounter frequency has already been spent.
- **Who it is for:** worth most to a Dwarf who puts the class's low value in Vigor (an Archer, a caster: Bloodied at 16), least to a Paladin with Vigor 34, who becomes Bloodied late or never. Good: it is not the front-liner's automatic pick.
- **It shrinks with the Stages** (Lucas, 2026-12-03: "it needs to grow because HP will grow"): 6 is 12% of a level 1 Health Pool. Kept for the Stage improvements, as he said.
- **Siblings:** Push Through is the Human's endure and is far weaker (below). Unbound Mind also saves Health, in fewer fights but more of it.

### Rooted Line (protect)

> **For 1 round, you and your allies within your Reach increase your Steadiness by 1.**
> *The record gives no AP cost or Frequency (the first draft's line isn't written there). Priced under F2's base: an Encounter Action, at 0 AP and at 1 AP.*

```
One Forced Movement made 1 square shorter ............ 13   [judgment: 1 Collision damage not taken (12) or a
                                                             position kept; the Bestiary's table has no price for a Push]
× Forced Movements on you or an adjacent ally in the round .. ×1.3   [judgment]
× you called the right round (it is used before the push) .. ×0.6   [judgment]
─── In its fight: about 10 at 0 AP (3 a turn), of 21: under by 11.  At 1 AP: 10 − 25 = a loss
× a creature with Forced Movement is in the fight ..... ×0.35  [judgment: every NPC has Shove; pushers, pullers and
                                                             throwers are one creature in three across the game]
─── Across the game: about 3½ a fight (1 a turn)
The edge of a Deadly Hazard (Imperiled: Doomed, Vulnerable 3, 1 AP lost) .. [not priced: rare and large; 40 to 80 when it happens]
```

**Analysis.**
- **Clearly under, and the reason is the timing, not the number.** It is used on your turn, before anyone is pushed, so you must guess the round. A protect feature that needs a guess is mostly wasted, and when it works it removes one square.
- **One square is small against the game's pushes.** Shove is Pushed 2 or 3 (5 on a 2 AP Tier 3): +1 Steadiness rarely brings one to 0, so the ally is still moved and the line still breaks. It does cancel Bloodied's −1.
- **The Dwarf already has Steadiness 1.** For the Dwarf himself this is the feature that adds least to what the body already gives; its worth is in the allies beside him, and they have to stand within Reach 1.
- **Ambiguity:** (1) the cost and Frequency are missing. (2) "Your allies within your Reach": checked when you use it, or all round as they move in and out? An area that follows you is an aura and should say so; "checked when you use it" is the simpler rule. (3) "For 1 round" from an Action on your turn counts down at the end of your next turn (Chapter 2), so it covers the enemies' turns: correct for its job.
- **Siblings:** inside the Dwarf it is the pick nobody takes next to Stone Blood (12 a fight against 3½). Lucas's change from "end of turn" to "1 round" was right and not enough.

### Stone-Sense (sense)

> **Passive** · You have Lesser Tremorsense (4 sq.): you perceive creatures within 4 squares as Obscured, if they are on your ground and no thick wall is between you.

```
In a fight where a creature within 4 squares would be Hidden to you (Darkness with no light, invisible, you Blinded):
  Your attacks: Doomed becomes 1 Field Bane (4.2 → about 5.6 of 6.01), 2½ attacks a turn ..... +14 a turn   [SIM dice, judgment]
  Its attacks on you: Favored becomes 1 Field Boon (10.9 → 8.4 Health an attack), 1 to 2 a turn  +30 to 60 a turn  [SIM dice × 12 a Health]
  × the creature is within 4 squares, on your ground, and not using Hide ................... ×0.5   [judgment]
─── In its fight: about 30 a turn, 100 a fight, of 21: far over
× such a fight ................................... ×0.10  [judgment, 5% to 20%: a torch lights 4 squares Bright, so with a
                                                         light the sense adds nothing; it is for invisible creatures,
                                                         magical Darkness, a light that went out, both hands full, Blinded]
─── Across the game: about 10 a fight (3 a turn)
Outside a fight: someone behind a thin wall or a door, a watch in the dark, an invisible visitor .. [not priced: 2 to 5 a fight's
                                                         worth; real at the table, and what players pick it for]
```

**Analysis.**
- **A silver bullet: nothing in nine fights, the best feature in the game in the tenth.** That is what a sense is, and the research says players pick it for the scenes outside a fight (`research/tremorsense.md`). I would not change its number: the price above moves entirely with how much Darkness and invisibility the game ends up having, which nobody knows yet.
- **Its worth depends on a rule decided the same day: no Folk sees in the dark at levels 1 and 2** (Dim-light Sight is an Art). So for two levels Stone-Sense is the only non-light answer to Darkness a PC has, and Dim-light Sight later doesn't replace it (Dim-light Sight does nothing in Darkness).
- **The rules it touches are settled** (never ends Hide; your ground; thick walls; sleeping). **One gap: Blinded.** Blinded says "you perceive creatures only with your other senses" and also "any Roll that needs sight is Doomed". Is an attack on a creature you perceive as Obscured by Tremorsense a Roll that needs sight? If yes, Stone-Sense does nothing for a Blinded Dwarf's attacks (it still removes the enemy's Favored). The book should say which.
- **Passive against Encounter:** it is the only always-on feature of the nine. No tracking, which suits a Dwarf's player who wants nothing to remember.
- **Siblings:** Sharp Eyes is the Elf's sense and answers the opposite case (creatures that Hide, which Stone-Sense never helps against). The two don't overlap at all: good.

---

## Elf

### Light Step (move)

> **0 AP · Encounter** · Until the end of your turn, your Advances don't trigger Reactions and Difficult Terrain doesn't slow them.

```
An Advance past a movement Reaction, in place of the Evade Action
  (Evade: 2 AP for 3 squares at Speed 6; Light Step: 1 AP for 6) ........ 25   [SIM: 1 AP; the cap is what the other way out costs]
Difficult Terrain at normal cost on the same turn (an ally's space, a
  Bloodied creature's space, rubble, Daunted's squares) .................. 3   [judgment: a few squares, seldom a whole AP]
─── In its fight: about 28 (8 a turn), of 21: over by 7
× an enemy with a Reaction to movement stands where you need to go,
  or the ground is Difficult ............................................ ×0.50  [judgment: a rank's numbers leave room for one
                                                         Reaction a creature (Chapter 14); about half answer movement]
─── Across the game: about 14 a fight (4 a turn)
```

**Analysis.**
- **The decision is when:** once a fight, so you keep it for the turn you must leave a creature's reach or cross its line. A real choice, made on your own turn, with nothing to guess (unlike Rooted Line).
- **Capped by the Evade Action.** Whatever the Reaction would have done, you could have paid 1 more AP to Evade instead, so Light Step is never worth more than about an AP, plus the squares (an Elf's Advance is 6, an Evade 3).
- **Rules and ambiguity:** (1) **"Your Advances"**: Charge "Advances in a straight line", and an Evade used as an Advance is an Advance. Both are covered as written; say so, or say "your Move Actions". (2) It names **every** Reaction, an ally's included (an ally's "Trigger: an ally moves next to you" wouldn't fire). "Enemies' Reactions" is probably what is meant. (3) **Charge can't cross Difficult Terrain** "even if you have movement left": does "doesn't slow" lift that? As written no (it is not slowed, it is forbidden). One sentence settles it. (4) Daunted's and Blinded's Difficult Terrain are lifted for the turn: fine, and a small extra.
- **Overlap with Never the Same Way Twice (the Human):** see that card. In short: on one Advance past a Reaction they do the same thing; Light Step adds every other Advance of the turn and the terrain, and stops there.
- **Siblings:** the Elf's Speed 6 already makes it the mover; this is the feature that fits the body best. It is the Archer's pick (out of Engaged, where a [Ranged] Action is Doomed) only when the enemy has a Reaction: otherwise an Archer just walks away.

### Sharp Eyes (sense)

> **1 AP · Encounter · [Subtle]** · You Seek (1 AP). Every creature it helps you perceive better, every ally within 10 squares who can see or hear you perceives as well as you do.

```
A Point Out you don't pay for (1 AP) and don't roll .................... 25   [SIM: 1 AP]
Allies' attacks on the found creature not Doomed (+7½ each), about 4 ... 30   [SIM dice, judgment on the count]
Its next attack on an ally not Favored (3.2 Health), 6 times in 10 ..... 23   [SIM dice × 12 a Health; judgment]
× the Seek succeeds (Tier 2 or 3, +2 against Instinct DC 13) ......... ×0.72  [SIM dice]
− the Basic Attack the AP would have been ............................ −22   [SIM: 25, or 17 Doomed]
─── In its fight: about 35 (10 a turn), of 21: over by 14
× a creature Hides within 5 squares of you in the fight ............... ×0.22  [judgment: sneaks and lurkers are one kind of
                                                         creature among many; Seek only finds what used Hide]
─── Across the game: about 8 a fight (2 a turn)
```

**Analysis.**
- **The narrowest of the nine.** It is Seek, and Seek targets only creatures "Hidden or Unsensed to you **from Hide**", within 5 squares at 1 AP. Against Darkness, an invisible creature, or a hider 6 squares away, Sharp Eyes does nothing. Stone-Sense is narrow too, but it is passive and has its scenes outside a fight; Sharp Eyes costs an AP and can roll a Tier 1 (the Encounter use is then spent).
- **When it works it is strong and it feels good:** one AP does Seek and a perfect Point Out, and the whole party turns on the creature. That is the decision it gives ("I find it for everyone" against attacking it Doomed).
- **Ambiguity:** (1) **"Perceives as well as you do"** has no "up to what its own senses allow": a Blinded ally would perceive the creature as Clear. Point Out says "1 step better [...] never better than you perceive it"; this should say which limit applies. (2) **How long?** Like Point Out, it lasts until the creature Hides again; the card should lean on Point Out's wording so there is one rule. (3) Seek's Tier 3 gives a Boon on Point Out, which Sharp Eyes makes useless: a wasted Tier 3. (4) It is filed as the Elf's strike job (Lucas: "can be something related to seek/point out") and it strikes nothing; in the chapter it reads as sense.
- **Siblings:** next to Light Step (14) and Unbound Mind (13½), it is the Elf's weak pick across the game, though not by the margin Rooted Line is.

### Unbound Mind (shrug off, magic only)

> **0R · Encounter** · Trigger: you make a Save against a [Magical] Action. · That Save is Favored.

```
Favored on a Save: Tier 1 from 41.7% to 13.9%, Tier 3 from 19.0% to 38.8% (Modifier 0)   [SIM dice: research/class-save-bonuses.md]
  against a Standard's 2 AP Save Action (23½ / 15 / 0): 15.7 → 10.4 Health ........ 64   [SIM dice × 12 a Health]
  against a 1 AP-sized one (about half) ......................................... 30   [the same]
  a Tier 1's condition avoided 28 times in 100 (a rider of 3 to 6 damage) ....... +12   [Chapter 14's table × 12; judgment]
─── In its fight: about 45, the mix of the two (13 a turn), of 21: over by 24
× a creature uses a [Magical] Save Action on you in the fight ............ ×0.30  [judgment: every spell is Magical; casters and
                                                         creatures with magical powers, with magic still unwritten]
─── Across the game: about 13½ a fight (4 a turn)
```

**Analysis.**
- **The decision is which Save:** once a fight, so against the big one. You know the Action before you roll, so it is an informed choice. It is the "felt moment" the Save research asked for (`class-save-bonuses.md`, takeaway 5 and option 4: Favored is worth +4 to +5 and "wants pricing as a small Feature").
- **The timing is wrong as written.** A Trigger happens **after** the moment it names (Chapter 2), so "Trigger: you make a Save" fires after the Save is rolled. Either it should be an **Interrupt: you would make a Save** (decided before the dice), or it is meant as "after you see your two dice, roll a third", which is stronger (you only use it on a bad roll: about a reroll) and needs its own sentence. The price above is for "before the dice".
- **Class-neutral in a good way:** it helps the Save you are worst at. The Elf's Body −1 makes Body Saves its weak side, and this patches it once a fight.
- **It depends on magic, which isn't written.** With few casters in a campaign it is the pick that never fires; with many it is the best of the Elf's three. The 30% is the softest share on this page.
- **Siblings:** Stone Blood (saves about 5 Health in 40% of fights) and this (about 4 Health in 30%) are the same size. Push Through is the Human's version of "shrug it off" and is a quarter of either.

---

## Human

### Quick Study (adapt)

> **0 AP · Encounter** · You Assess (0 AP). On a Tier 2 or 3, your next Action against that creature this turn rolls against its lowest Defense (Armor Defense, Ward Defense or an Attribute DC), whichever Defense the Action names.

```
An Assess for no AP: one group learned, told to the table .............. 8   [not priced: 5 to 12; an Assess is worth less
                                                         than the Basic Attack it replaces, or nobody would hesitate]
The next Action against Defense 10 or 11 in place of 13 (a Standard's
  lowest Attribute DC, 11 + an Attribute of −1 or 0): a Basic Attack
  6.01 → 6.82 / 7.27, +13% to +21% ........................ +17% of the Action   [SIM: cli.mjs card "Basic Attack" --def 11 / 10]
  on a 2 AP Encounter Action (100 points) ............................. 17   [SIM dice; the player saves it for the big one]
  × the Assess is a Tier 2 or 3 (a Check at +2 against DC 13) ........ ×0.72  [SIM dice]
─── In its fight, and across the game (every fight has a creature to Assess): about 20 a fight (6 a turn), of 21: on the anchor
```

**Analysis.**
- **On the anchor, and the only one of the nine that works in every fight.** Lucas's own reading ("about the anchor") holds. It is the most reliable feature here, which is why the Human comes out a little ahead in the summary.
- **The decision is good:** which creature, and which Action to spend it on. It rewards planning the turn (Assess, then the Encounter Action), and it hands the table a fact as well.
- **It is not a number in disguise, but it is close.** It reads as "−2 or −3 to one Defense, once a fight". F1's "no bare number" is respected because the size comes from the creature, and a creature with flat Defenses gives nothing. Worth watching in play.
- **Ambiguity:** (1) **A [Save] Action doesn't roll**, so "rolls against its lowest Defense" does nothing for a caster whose big Action is a Save. Either say so (then it is not class-neutral: F2 asks that no choice be tied to a class) or give the Save its own line ("the target rolls that Save with its lowest Attribute"). (2) "Your next Action against that creature": the next Action **that targets it** (an Advance in between doesn't use it up)? (3) An Action with several targets: only that creature's Defense changes; say it. (4) When Armor Defense 13 is already the lowest (every Attribute +2 or more), nothing happens: fine, and rare.
- **Siblings:** inside the Human it is the pick to beat: 20 a fight against 16 and 3.

### Push Through (endure)

> **0R · Encounter** · Trigger: you gain Daunted, Slowed, Dazed or Exhausted. · You ignore that condition until the end of your next turn; its duration doesn't run while you ignore it.

```
Dazed 1 or Slowed 1 paid one turn later: 1 AP (25) × the fight ends or
  you are Down before you pay (0.3), + acting whole on the turn that matters (3) ... 10   [SIM: 1 AP; judgment]
Daunted (1 round), put off one turn: a Bane on 2½ rolls and the blocked
  squares (8) × its source is Down or the fight is over before it starts (0.4) ..... 3   [SIM dice; judgment]
Exhausted 1 ignored for one turn (a Bane, Speed, Resolve −4) ..................... 10   [judgment]
─── In its fight: about 7, the mix (2 a turn), of 21: under by 14
× one of the four lands on you in the fight ........................... ×0.45  [judgment: Dazed and Slowed are on Chapter 14's
                                                         rider table; fear is common across the game]
─── Across the game: about 3 a fight (1 a turn)
For comparison, the same card under the general rule (the duration runs: a cure of a
  1-round condition): Dazed or Slowed 25, Daunted 8 to 16, Exhausted 10 .... about 18 in its fight, 8 across the game
```

**Analysis.**
- **Clearly under: a delay is worth about a third of a cure.** The condition still arrives; you only choose the turn. It pays when the fight ends, or the source goes Down, before the bill comes.
- **On Lucas's worry ("This would likely be too good, unless it also doesn't pass the rounds, because most conditions are 1 round"):** priced, the cure is not too good. Ending one Dazed 1, Slowed 1 or one round of Daunted, once a fight, is about 18 points in its fight: just under one Talent pick, and smaller than Stone Blood (31) or Unbound Mind (45). The revision moved it from the anchor to well under it. What the cure does risk is feel (a hero who shrugs off every first fear), not points.
- **The timing has three holes.** (1) **It is a Trigger, and a Trigger happens after its moment:** Dazed "takes AP right away", so by the time Push Through fires the AP are gone. It must be an **Interrupt: you would gain**. (2) **Slowed and the end of the turn:** Slowed takes its AP when you regain AP "at the end of your turn, after everything else". If "until the end of your next turn" ends before that regain, Push Through does nothing at all against a Slowed gained on an enemy's turn; if it ends after, the Slowed bites one turn later. The card must say which (the second, or Slowed should leave the list). (3) **Dazed has no duration to pause:** say that its AP are lost when the ignoring ends, from the AP you have then.
- **Exhausted is the odd one of the four:** it comes mostly from outside a fight, lasts days, and ignoring it for one turn can't be "paused" in any way that matters. It is on the list for the fiction ("you've been tired before"); in a fight it is nearly never the trigger.
- **Siblings:** the weakest endure of the three Folk by a wide margin (Stone Blood 12 a fight, Unbound Mind 13½, this 3). Inside the Human nobody takes it over Quick Study.

### Never the Same Way Twice (move / adapt)

> **0 AP · Encounter** · **Effect:** your next Action doesn't trigger Reactions.

```
One Action that a Reaction would have answered:
  an Advance past a movement Reaction (the Evade Action's extra AP) ............. 25   [SIM: 1 AP]
  or your big Action past a Reaction that halves, blocks or punishes it
  (a 1R Reaction is worth 10 to 15 a turn; more on an Encounter Action) ..... 15 to 40   [SIM anchor for a Reaction; judgment]
  less: the enemy keeps the Reaction and its AP for the next trigger ............ −5   [judgment]
─── In its fight: about 25 (7 a turn), of 21: over by 4
× an enemy has a Reaction one of your Actions would trigger, and you know it ... ×0.65  [judgment: room for one Reaction a creature
                                                         (Chapter 14); you learn of it when it first fires, or by Assess's Danger]
─── Across the game: about 16 a fight (4½ a turn)
```

**Analysis.**
- **The decision is the best of the nine:** it works on anything (a move, a Strike, a spell), so the player reads the enemy's Reaction and picks the one Action to slip past it. It pairs with Assess's Danger group and with Quick Study's place in the Human ("adapt"), though you can only take one.
- **Overlap with Light Step (the Elf).** Both are 0 AP, Encounter, "doesn't trigger Reactions".

  | | Light Step | Never the Same Way Twice |
  |---|---|---|
  | Which Actions | Advances only | any one Action |
  | How many | every Advance until the end of the turn | the next Action only |
  | Difficult Terrain | ignored | no |
  | Fights where it has a use | about 50% | about 65% |
  | In its fight / across the game | 28 / 14 | 25 / 16 |

  They price the same, and they belong to different Folk, so nobody chooses between them. But the Human's is the wider of the two: an Elf's move feature does one thing the Human's doesn't (terrain), and the Human's does everything else the Elf's does plus Strikes and spells. If one of them should feel like the mover's, Light Step needs something only an Elf gets (see the proposals).
- **Lucas's rewording fixed the old ambiguity and left four smaller ones.** (1) **No end:** "your next Action" could be next turn, or the 0 AP Action you use right after; "this turn" closes it. (2) **Allies' Reactions** are stopped too (the first draft said "an enemy's Reaction"). (3) **A Reaction to what the Action causes:** "Trigger: you become Bloodied", "Trigger: a creature deals damage to you". Chapter 2 calls the creature whose Action sets a Reaction off the triggering creature, so these are triggered by your Action and are stopped, as written. That is strong (it turns off an enemy's Stone Blood) and should be meant, not found. (4) **A Reaction to a moment that is no Action** ("an enemy ends its turn adjacent") is not stopped: correct, and worth one example in the chapter. Also: the Basic Attack at the end of a Charge is part of the Charge, so one use covers both.
- **Siblings:** with Quick Study the Human has two picks near the anchor that work in most fights; the Dwarf and the Elf have picks that pay more in fewer fights.

---

## Summary

Points a fight; the anchor is 21 in its fight (6 a turn × 3½ rounds). "A turn" is the across-the-game price ÷ 3½.

| Folk | Feature | In its fight | Fights it works in | Across the game | A turn | Against the anchor |
|---|---|---:|---:|---:|---:|---|
| Dwarf | Stone Blood | 31 | 40% | 12 | 3½ | near |
| Dwarf | Rooted Line | 10 (0 AP) | 35% | 3½ | 1 | **under** |
| Dwarf | Stone-Sense | about 100 | 10% | 10 + outside a fight | 3 | near (a silver bullet: far over in its fights) |
| Elf | Light Step | 28 | 50% | 14 | 4 | near |
| Elf | Sharp Eyes | 35 | 22% | 8 | 2 | near, the narrowest |
| Elf | Unbound Mind | 45 | 30% | 13½ | 4 | near |
| Human | Quick Study | 20 | every fight | 20 | 6 | near (on it) |
| Human | Push Through | 7 | 45% | 3 | 1 | **under** |
| Human | Never the Same Way Twice | 25 | 65% | 16 | 4½ | near |

- **Inside a Folk:** the Dwarf and the Human each have one pick nobody takes (Rooted Line, Push Through). The Elf's three are close; Sharp Eyes trails.
- **Between Folk (the best pick / the three's average, across the game):** Dwarf 12 / 8½, Elf 14 / 12, Human 20 / 13. The Human leads because its features work in more fights, not because they are bigger; with the two weak cards fixed the three Folk are within a few points. None is over.
- **What the numbers rest on:** the shares of fights (all [judgment], set against a game that isn't written: magic, the Bestiary's Reactions, how dark the dungeons are). Moving a share by 10 points moves a feature by 3 to 10. The two "under" verdicts don't depend on a share: both are under in their own fight.

## Proposed fixes (Claude's proposals; nothing applied)

**Numbers**

1. **Rooted Line: make it a Reaction, and 2.** "0R · Encounter · Interrupt: you or an ally within your Reach would be moved by Forced Movement. · For 1 round, you and your allies within your Reach (when you use this) increase your Steadiness by 2." No guess, and a Pushed 2 is stopped. About 28 in its fight, 10 across the game: near. It keeps Lucas's "increase" and "1 round".
2. **Push Through: one of two.** (a) **Back to the general rule** (the duration runs: the condition is ignored until the end of your next turn and is usually over by then): about 18 in its fight, on the anchor, and smaller than Stone Blood. (b) **Keep the delay and take something off:** "when it starts again, Dazed or Slowed is 1 lower, and Daunted lasts 1 round less (to none)". Either way, Exhausted could leave the list.
3. **Sharp Eyes: widen what it finds.** "You Seek (1 AP) out to 10 squares, and it also targets creatures Hidden or Unsensed to you for any reason other than Hide (Darkness, invisibility)." It becomes the Elf's answer to what can't be seen, at about 14 across the game, and stays apart from Stone-Sense (an Action, a roll, the party; not a passive).
4. **Light Step, only if it should differ more from the Human's:** add something of the body ("and you can pass through enemies' spaces as Difficult Terrain", which the same card then ignores). Not needed for the price.

**Wording (ambiguity)**

5. **Unbound Mind and Push Through are Interrupts**, not Triggers ("you would make a Save", "you would gain"): a Trigger fires after the roll and after Dazed's AP are lost.
6. **Push Through:** say that the ignoring ends after you regain AP at the end of that turn (or drop Slowed), and when Dazed's AP are lost.
7. **Never the Same Way Twice:** "your next Action **this turn** doesn't trigger **enemies'** Reactions", and one sentence on Reactions to what the Action causes (damage, Bloodied): stopped or not.
8. **Light Step:** "enemies' Reactions"; say whether Charge and an Evade taken as an Advance count, and whether Charge may cross Difficult Terrain this turn.
9. **Sharp Eyes:** allies perceive it "as well as you do, up to what their own senses allow", until it Hides again.
10. **Quick Study:** what happens with a [Save] Action; "your next Action that targets that creature"; only that target's Defense changes.
11. **Rooted Line:** write its AP cost and Frequency in the record; "allies within your Reach when you use it".
12. **Blinded and a non-Sight sense** (Chapter 8, for Stone-Sense): does "any Roll that needs sight is Doomed" apply to an attack on a creature you perceive by Tremorsense?
