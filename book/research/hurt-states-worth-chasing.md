# Hurt states worth chasing: do Bloodied and Strained pay enough to be a goal?

**Asked (Lucas, 2026-12-14):** "a research said that there is no reason to pursue strained or bloodied since their bonuses are negligible." Is that so, do other games make their hurt state a goal, does 2d12 want it to be one, and what are the levers? Options only: Lucas decides. Nothing here is a rule.

**Priced against** Chapter 14's Standard (Armor Defense 13, Ward Defense 13, Health 50 = Vigor 25 / Resolve 25) and a generic party (the benchmark turn of 17 damage, `bestiary-design.md` decision 4), over every damage mix a party can have and three other pool splits. No playtest creature, pregen or deprecated card is argued from.

**How far to trust this file.** One pass, one day.
- [read] = counted or read in the rules' own text (a count is a word search over a public copy, not hand-checked card by card): the D&D 4e Compendium crawl, the Draw Steel Steel Compendium, the 13th Age SRD, Lancer's data, the Daggerheart SRD.
- [lead] = a search summary only. **EN World and Bell of Lost Souls are outside this session's network**, so every statement about how 4e's Bloodied was received is a lead.
- [memory] = not checked (Fabula Ultima, Pathfinder 2e, video games).
- [Ruler] = `node book/ruler/cli.mjs` (Tier odds at +3 against Defense 13: 22.2% / 45.6% / 32.2%; card EVs; `core/bestiary.mjs RIDER_MARGINS`). [mine] = a scratch model written for this file (below), not the Ruler and not the frozen SIM (the SIM was not used: it is behind today's rules). [judgment] = an estimate with no count behind it. [not priced] = a blind spot, never a 0.

## Takeaways

1. **The claim holds, and the reason is size and window, not the number of lines.** 2d12 already has more player-side hurt-state lines than the games known for them (11 to 15% of its cards against 1 to 4%). Each line is worth about 0.5 to 2 points of damage on a 17-point turn, and it is live on 0 to 60% of the Actions used on a Standard, depending on the party.
2. **In the games read, the hurt state is a clock, and its weight is on the monster's card, not the player's.** One 4e monster in three changes at Bloodied; one 4e power in seventy asks for a Bloodied target.
3. **The few payoffs that do make players chase the state are the ones that feed focus fire:** the execute (Draw Steel: a winded non-leader drops to 0), a flat damage bonus half an attack big, an accuracy bonus.
4. **2d12 has what those games lack: a choice that reaches a state sooner (two pools).** Today that choice loses: a Resolve Basic attack deals about 1 less than a Basic Attack [Ruler], and the Strained line it would buy pays about 1.2 only once the target is Strained.
5. **Vigor and Resolve attackers push the state away from each other.** A party dealing half and half makes a Standard Bloodied in 42% of its lives and Strained in 43%, mostly on the blow before it goes Down [mine]. A party on one pool gets its state every time, for half the creature's life.
6. **Two forms hold up for every party:** a line written after the Tiers, and a Bloodied/Strained (either) line. Either-after is live on 38 to 60% of Actions whatever the mix [mine].
7. **A built-in penalty falls mostly on PCs.** A Standard under focus takes 0.1 to 0.4 turns of its own in a state; a spread party gives it about one [mine]. A PC stays up, hurt, for rounds [not priced].

## (a) Other games: how dense, and is it chased?

| Game | The state | Player-side payoffs | Monster-side | Chased? |
|---|---|---|---|---|
| **D&D 4e** [read: counts over the crawl] | Bloodied, half HP, no effect | 329 of 8,655 powers name it (3.8%); **120 (1.4%) ask for a bloodied target**, 77 key on you being bloodied, 54 on an ally. Feats: 147 of 3,271 (4.5%), more for yourself (79) than the target (41) | **1,721 of 5,193 monsters (33%) have Bloodied text beyond the Hit Points line; 1,001 (19%) do something "when first bloodied"** | A clock. Liked as a visible turn in the fight and a "reverse death spiral"; disliked as bookkeeping and "gamey" [lead] |
| **13th Age** [read] | staggered, half HP, no effect | 13 of 17 class files mention it, a line or two each: +2 or +4 to hit a staggered enemy, crit range +2, +1d6 a level, "targets: all nearby staggered enemies", heals for staggered allies | **114 of 691 monster files (16%)**, mostly a switch: "unless staggered" it has a thing, or it gains one | A clock; the Rogue's lines are the nearest to a goal |
| **Draw Steel** [read] | winded, half Stamina, "no effects on its own" | **16 of 545 abilities (3%)**: about 7 executes (a winded non-leader, non-solo "is reduced to 0 Stamina": Censor, Talent, Shadow), "+5 damage to winded creatures", 5 Fury lines on being winded yourself | 21 of 416 stat blocks (5%); 14 are one trait (winded: an edge on its strikes and on strikes against it); a few shields that drop ("any power roll against them is tier 1" until bleeding, weakened or winded) | The executes are a goal: they halve the Health left |
| **Daggerheart** [read] | none for PCs | none | Horde: at half HP its attack drops to a smaller die | The party is paid for half-killing a horde, not for finishing it |
| **Lancer** [read: a count] | Danger Zone (your own Heat at half) | 7 of about 300 player items key on your own Danger Zone | Structure and Stress: each lost point rolls on a table (family c, at the bottom of the pool) [memory] | Yes, but it is the player's own state, entered on purpose |
| **Fabula Ultima** [memory] | Crisis, half HP | a handful of class Skills, mostly on your own Crisis (the Fury's extra damage) | villains' phases | A clock |
| **Pathfinder 2e** [memory] | none | none | a few creatures with a "below half Hit Points" line | No state to chase. No designer's reason was found [lead]; its injury rule is the wounded condition, tied to dying |

**Payoff types, and what each does to targeting** [mine, from the rows above]:

| Type | Example | Makes players... |
|---|---|---|
| Execute | Draw Steel's Censor | finish the hurt one (focus), and fights shorten |
| More damage or accuracy against it | 13th Age's Rogue, Draw Steel's +5, the ettin's double damage | finish the hurt one (focus) |
| A new option against it | a Slide instead of a Pull, a condition on a lower Tier | use that card on it; small pull |
| A switch in the target's own card, a loss | 13th Age "unless staggered"; Draw Steel's shield; Daggerheart's Horde | **spread**: hurt each one to the line, then choose |
| A switch in the target's own card, a gain | 4e "when first bloodied"; an edge both ways | brace for it, or burst through it; the event the table remembers |
| It leaves the fight | morale, a rout | spread; fights end early |
| A trigger for someone else | 13th Age "the first time an ally becomes staggered"; Draw Steel's piety | nothing; it pays for what happens anyway |
| Your own state pays you | the Fury, Danger Zone, 4e's 79 feats | stay hurt, heal late |

**Density against goal.** No game read reaches a goal by count. 4e at 33% of monsters is still a clock: Bloodied can't be chosen, it only arrives. What makes a goal is three things together: **a choice that reaches the state sooner, a payoff bigger than that choice's cost, and a window long enough to cash it.** Draw Steel's executes meet all three with 3% of its abilities.

## (b) Does 2d12 want them chased?

- **Against, for damage payoffs.** `wounded-states.md` takeaway 4: easier to hurt feeds focus fire. `bestiary-design.md`: "Focus is cheap: nothing but position stops every enemy striking one PC"; its count has three Standards on one PC taking about 24 of 29 to 35 Health in a round. The rules are the same for both sides: a line that pays a PC for hitting the Bloodied enemy pays three NPCs for hitting the Bloodied PC.
- **Against, for length.** The aim is 3 to 4 rounds. An execute or a large damage line shortens the fight.
- **For, in two forms that don't kill faster:** payoffs that are position or conditions, and switches on the creature's own card that reward reaching the line on several creatures.
- **For, from the system's purpose:** a labeled line that almost never matters is text the table reads, automates and remembers for nothing. Either it earns its place or the honest label is "a clock".
- **Open to Lucas:** whether Strained should be a goal (the second pool makes it possible) while Bloodied stays a clock (it comes from the damage everyone deals).

## (c) Internal: what today's effects and lines are worth

**The count** (`book/cards/stage0/*.json`, 2026-12-14; `rules-src` class chapters carry the same cards):

| Where | Cards | Target-state lines | Other hooks |
|---|---:|---|---|
| Archer | 20 | 2: Steady Draw (Strained), Harrying Shot (Bloodied) | |
| Paladin | 21 | 2: Sworn Blade (Strained), Drawing Light (Bloodied) | Kindled Wrath (an ally becomes Bloodied) |
| Scoundrel | 9 | 4: Low Blow (either), Needling Word (Strained), Get Under Its Skin (Strained), Cheap Distraction (Bloodied) | Take the Opening (an ally's Strike makes it either) |
| Sorcerer, spells | 5 + 3 | 1: Fire Bolt (Bloodied; a placeholder) | |
| Talents, Folk, gear, Skill Talents | 7 + 9 + 12 + 4 | 0 | |
| Basic Actions | 30 | 0 | |
| Bestiary cards | 20 | 0 | 2 on the creature's own state (a Reaction and a Feature while Bloodied) |

9 lines and 1 trigger on 90 PC-side cards (11%; 15% of the 65 class, spell and Talent cards). **5 Bloodied, 4 Strained (Low Blow in both), all at level 1.**

**When the state starts** [mine: a scratch model. A stream of generic PC Actions (3 / 7 / 11 by Tier at the Ruler's odds, 17 a turn), each one Vigor with chance s, against one creature until it is Down; 40,000 lives a row]:

| Standard 25 / 25, party's Vigor share s | Bloodied in the life | Strained | Actions on it already Bloodied | Bloodied after the blow | already Strained | Strained after | either, before / after |
|---|---:|---:|---:|---:|---:|---:|---:|
| 100% | 100% | 0% | 46% | 60% | 0% | 0% | 46% / 60% |
| 85% | 95% | 2% | 37% | 51% | 0% | 1% | 38% / 51% |
| 70% | 77% | 12% | 26% | 38% | 3% | 6% | 29% / 43% |
| 60% | 61% | 25% | 19% | 29% | 7% | 12% | 26% / 40% |
| 50% | 42% | 43% | 12% | 20% | 12% | 20% | 25% / 38% |
| 30% | 12% | 78% | 3% | 6% | 26% | 39% | 30% / 43% |

- **The closed form** [mine]: the share of a creature's life spent Bloodied is 1 − Vigor ÷ (s × Health), never below 0. The two states can't both be had before Down: together they need the whole pool.
- **Other pool splits** (the same model): a 30 / 20 creature against a 70% Vigor party is Bloodied in 61% of lives and Strained in 25%; a 33 / 17 one against an even party is Strained in 72%, already Strained for 30% of the Actions on it. **A lopsided creature is the one a party can aim at.**
- **In a normal fight** (three Standards, four PCs, about 68 damage a round on paper; the aim of 3 to 4 rounds includes moving and waste) [mine]:
  - Focused, one pool: the first Standard is Bloodied on the second PC turn of round 1 and Down on the third or fourth; one Bloodied event about each round after.
  - Spread, one pool: all three are Bloodied about round 2 and Down in rounds 3 to 4, each taking about 1.1 turns of its own while Bloodied.
  - An even party: a state arrives one or two Actions before Down, if at all.
- **The creature's own turns in a state** [mine]: focused by four PCs 0.07 to 0.40; two PCs on it 0.14 to 0.79; one PC on it 0.29 to 1.6. So an effect that acts on its turn lands about once at best.
- **PCs in a state:** [not priced]. A PC is healed by Rally Points, stays up for rounds and has unequal pools by build; the model above is for creatures only.

**The built-in effects** (each is a loss for the hurt creature; "worth" = what its enemies gain):

| Effect | Worth against a Standard | Tag |
|---|---|---|
| **Bloodied: Steadiness −1** | +1 square on a Forced Movement that lands. With a wall in line, 2 Vigor damage; into a creature, 1 to each; else position. About 10 PC-side cards move a creature. With a wall there one time in four: about 0.4 damage for each such Action (2% of a turn); ceiling 2 | [Ruler] the Collision rule and odds; the one in four is [judgment] |
| **Bloodied: any creature passes through its space** | Breaks a body block: a detour of 2 or 3 squares saved, at most about 1 AP (about 4 of a 17 turn) once, where a line or a doorway is held. In the open: nothing. Its larger side is a Bloodied PC front-liner that no longer walls off its back line | [not priced] in damage; the ceiling is [judgment] |
| **Strained: Speed −2** | The Ruler's margin for Hindered (Speed halved) is 1.5 damage; Speed 5 to 3 is the weaker form: about 1 for each turn the creature takes while Strained, when it has to move more than 3 squares. Times 0.1 to 1 turns: **0.1 to 1 damage a Standard**, of the 42 it deals in a fight. Nothing against a creature that shoots or is already Engaged | [Ruler] margin, scaled; the turns [mine] |

**The lines** (worth for one use on a target in the state; a Bane or Boon as 9% of a roll, `ruler/README.md`; Dazed 3 a point, `RIDER_MARGINS`):

| Card | Line | Worth per use in the state | Live on (Standard 25 / 25, s from 100% to 30%) | Tag |
|---|---|---|---|---|
| Steady Draw | Strained (before): Tier 3 deals 1[D] more | 32.2% × a d4! or d6! = +1.0 to 1.3 (Basic Attack: 6.41) | 0 to 26% | [Ruler] |
| Harrying Shot | Bloodied (after): Tier 3, Daunted of you (EoT) | 32.2% × 1 Bane on a 17 turn = 0.5 kept off the party; its Difficult Terrain [not priced] | 60 to 6% | [Ruler] odds, [judgment] |
| Sworn Blade | Strained (after): Slide 1 | position [not priced]; 2 with a wall beside it: about 0.5, ceiling 2 | 0 to 39% | [judgment] |
| Drawing Light | Bloodied (after): Slide instead of Pull | position [not priced]; walls: about 0.5, ceiling 4 on a Tier 3 | 60 to 6% | [judgment] |
| Low Blow | either (before): a second Dirty Fighting, another target | +1d4! (3) a Boon on that roll, when a second target in a state has a Boon on it: about 1.2 a round, ceiling 6 | 46 to 25% | [Ruler] dice, [judgment] |
| Needling Word | Strained (after): 2 Boons, not 1, on a Tier 2 or 3 | 77.8% × (+0.6 on the next roll, +3 if Dirty Fighting is spent on it) = 0.5 to 2.8 | 0 to 39% | [Ruler] |
| Get Under Its Skin | Strained (after): Provoked 1 higher | 1 more Bane on its Actions against others: about 1.5 a turn it takes | 0 to 39% | [Ruler] |
| Cheap Distraction | Bloodied (before): Dazed 1 on a Tier 2 too | 45.6% × 3 = 1.4 (1.9 at an AP's share of 17) | 46 to 3% | [Ruler] |
| Fire Bolt (placeholder) | Bloodied (after): Tier 3, Lingering [V] 1d4 | 32.2% × about 4 = 1.3 | 60 to 6% | [Ruler] margin, scaled |
| Take the Opening | an ally's Strike makes it either, or is a Tier 3 | The Reaction is 4.01. A Tier 3 alone offers it most rounds; the state adds about 0.2 to 0.4 a round | an either event: about 0.85 to 1 a Standard, so about 3 a normal fight | [Ruler] EV, [mine], [judgment] |

- **Read together:** a line is 3 to 12% of a turn while it is live. Times the window it is **0 to 0.8 damage a use** (Steady Draw against a 70% Vigor party: 1.2 × 3% = 0.04; against a 30% one: 0.3; Cheap Distraction on a one-pool party: 0.6).
- **The chase test for Strained** [Ruler]: Harrying Shot 5.37, Drawing Light and Needling Word 5.72, Basic Attack 6.41. Getting a Standard Strained with Power Basic attacks costs about 0.7 to 1.0 an AP over four or five AP; the Strained lines pay back 0.5 to 1.5 a use for the one or two Actions left before Down. It doesn't pay.
- **The chase test for Bloodied:** it is the damage everyone deals already. Nothing to choose, so nothing to chase: a clock.
- **Which class holds which line:** three of the four Strained lines sit on a Weapon (Vigor) card of a class whose Vigor damage delays Strained.
- **Checked, not relied on:** `cli.mjs card` prints 41.64 for Cheap Distraction, 102.52 for Quick Shots and 203.27 for Volley, which look wrong. The Tier odds and Basic attack EVs used here were checked by hand.

## (d) The levers, each with its cost

Every candidate is listed, the ones Claude would not pick included.

| # | Lever | What it does | Cost |
|---|---|---|---|
| 1 | **Leave it: the state is a clock** | Nothing. The lines stay small riders | The finding stays true; 10 lines of card text and automation that seldom matter |
| 2 | **More lines** | Each class always has something live | Density is already 3 to 10 times the other games'; it adds reading and automation, not a reason to chase |
| 3 | **Bigger lines** | A line worth a quarter of a turn or more is noticed | Priced at its window (0 to 60%), it must be very large on the card to matter on average, so it swings; **as damage it is family (b): focus fire on both sides**; as position or conditions it isn't. Each needs its budget against the Standard with a margin |
| 4 | **Robust forms, same size** | Move a line after the Tiers (about +13 points of Actions live); make it Bloodied/Strained (38 to 60% for every party) | "Either" loses the pool's identity (body against mind); after the Tiers can't change the roll or the damage |
| 5 | **The state does more by itself** | The candidates of `wounded-states.md` (Speed halved, Actions of 3 AP cost more, and so on) | Symmetric: a PC lives in the state for rounds, a Standard for 0.1 to 1 turn, so the weight falls on PCs (a death spiral). Family (c) spreads fire; family (b) feeds it |
| 6 | **The creature's own card switches: it loses something** (a shield that drops, a weaker attack, a Reaction gone) | The party is paid for reaching the line on each creature: it rewards spreading, the opposite of focus. A goal with no new rule | Design work on each creature; the creature's CV drops, or it is stronger before the line; the GM tracks it |
| 7 | **The creature's own card switches: it gains something** (4e's "when first bloodied"; today's two orc cards) | The state becomes an event the table sees; a reverse death spiral | The state becomes something to avoid or burst through, not chase; CV rises; one more thing on the GM's turn |
| 8 | **It leaves or yields** (morale at Strained, a rout) | Strained becomes a second way to win; fights end before the last body | Lucas rejected a Minion or Grunt fleeing at Strained on 2026-11-21 (the two states should be even); fights already ran short of the aim; open in `bestiary-design.md` (item 10) |
| 9 | **A trigger for player features** ("when it becomes": Take the Opening, Kindled Wrath) | An either event comes about once a Standard, about 3 a normal fight: a dependable trigger for a Reaction or a once-a-round feature. Fits "Talents are the meat" | It pays for what happens anyway (no chase); it competes for the Reaction; the ally who lands the blow decides the timing |
| 10 | **An execute** (a creature in the state, not an Elite, drops) | The strongest chase there is | Halves the Health that matters, feeds focus the most, shortens the fight; symmetric on PCs it is binary lethality. Listed, not suggested |
| 11 | **Your own state pays you** (the Fury, Danger Zone) | Players choose to stay Bloodied or Strained | Healing gets worse to use (Rally Points); the same reverse spiral for enemies if symmetric; a class identity, not a general rule |
| 12 | **Lopsided creature pools** (33 / 17 instead of 25 / 25, said by Assess) | The party can aim at the short pool: Strained in 72% of lives for an even party, live for a third of the Actions. Makes "which pool" a decision with today's rules | Bestiary design only; it rewards a party for having both damage kinds, and a one-pool party can't use it |
| 13 | **Cheaper Resolve damage** (the Power Basic attacks nearer 6.4) | Removes the cost of the Strained route | It moves every Power card's price; Strained then comes from choice of flavor, not a trade |
| 14 | **Drop the lines, keep the states** | Less text; the states stay as the built-in effects and as triggers | Undoes the 2026-11-21 decision that the lines carry the weight |

**Levers that go together** [judgment]: 4 costs nothing in power and fixes the window for mixed parties; 6 and 12 make a goal without feeding focus fire; 9 is where Talents can sit. 3 as damage, 5 in family (b) and 10 are the ones takeaway 4 of `wounded-states.md` warns about.

## Sources

- D&D 4e Compendium crawl: [toddcblank/4eitems](https://github.com/toddcblank/4eitems), `crawled/` (8,655 powers, 5,193 monsters, 3,271 feats; word searches for "bloodied", the Hit Points line removed for monsters). [read]
- Draw Steel: [SteelCompendium/data-rules-md](https://github.com/SteelCompendium/data-rules-md) (`Rules/Abilities` 545 files, `Bestiary/.../Statblocks` 416; "Although being winded has no effects on its own, certain ancestry, class, item, title, and monster abilities affect winded creatures"). [read]
- 13th Age SRD: [Obsidian-TTRPG-Community/13th-Age-SRD-Markdown](https://github.com/Obsidian-TTRPG-Community/13th-Age-SRD-Markdown) (691 Bestiary files, 17 class files). [read]
- Lancer: [massif-press/lancer-data](https://github.com/massif-press/lancer-data) (Danger Zone in talents, systems, frames, weapons). [read: a count]
- Daggerheart SRD (the Horde passive on 8 adversaries). [read]
- 4e's reception: EN World, "Jumping ahead: Bring back Bloodied for monsters", "Changing the Bloodied Condition", "Bloodied Condition in 5e"; Bell of Lost Souls, "Bloodied Is Back In 5.5E, But It Doesn't Do Much... Yet". Search summaries only: both hosts are blocked here. [lead]
- Pathfinder 2e: no designer statement found; Paizo's "Building Monsters" blog named by the search, not opened. [lead]
- Fabula Ultima (Crisis and the Skills keyed on it), Lancer's Structure and Stress tables. [memory]
- In the repo: `wounded-states.md`, `nova-burst.md` (takeaway 5), `bestiary-design.md` (decision 4, "Focus is cheap", the Elite's and Boss's open "what happens at Bloodied and at Strained"), `cards/creating-features.md` (the rule against arguing from the roster), `ruler/README.md`, `ruler/current-report.md`.

## Not covered yet

- How 4e's players and designers judged Bloodied, first-hand (EN World needs to be allowed).
- A PC's time in each state (Rally Points, unequal pools, the enemies' damage mix): [not priced].
- The pass-through rule's worth on a real map; Elites (Health 99) and Minions (ticks) in the window model.
- The model's stream of Actions is generic (3 / 7 / 11); a class with many small hits or one large one moves the "after the blow" columns a little.
