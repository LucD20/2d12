# Conditions coverage: is 2d12 missing a condition?

**Date:** 2026-12-04. **Asked by Lucas:** "I feel the game might be missing conditions, or it is just speculation. Run a research on TTRPG conditions from tactical, high powered ttrpgs like draw steel, 13th age, etc see if we are missing some."

**Other games' rules and opinions, never 2d12's. Nothing here is decided.** Not repeated here: the "Stunned" name and losing a turn (`conditions-and-senses.md`), a condition from a second source (`condition-sources.md`), charm, control and confusion (`charm-confusion-summons.md`, and `magic-design.md` decision 39), when an effect ends (`durations.md`).

## What was read

- **[read]** Draw Steel, the nine conditions (Steel Compendium, Heroes 1.01b), through a summarizing reader: its wording is paraphrased, the mechanics are the page's.
- **[read]** D&D 4e Player's Handbook, Chapter 9: "Conditions", "Insubstantial", "Ongoing Damage" (the Markdown copy in the private repository; no page numbers).
- **[read]** 13th Age 2e Heroes' Handbook, Combat Rules: "Conditions", "Clarifying Three Conditions", "Conditions Don't Stack", "Conditions End When the Battle Ends", "Grabbing & Grabbed", "Ongoing Damage" (the same repository). The 1e SRD's list was read through a summarizing reader, to see what 2e changed.
- **[read]** DC20 Beta 0.10.5, "Conditions List", "Condition Stacking & Overlapping" (the same repository; the conversion scrambled the order of a few entries, so three one-line effects are matched to their names by elimination: marked [read, matched]).
- **[read]** Lancer: the 8 statuses and 7 conditions, from the publisher's own data file (`massif-press/lancer-data`, `lib/statuses.json`).
- **[read]** Pathfinder 2e: the Conditions index on Archives of Nethys (42 entries, one line each), through a summarizing reader. The full entries were not opened this time.
- **[read]** D&D 2024 Rules Glossary, the 15 conditions, through a summarizing reader.
- **[lead]** Daggerheart's three conditions (search extracts of SRD mirrors); EN World and Paizo forum opinions on condition counts (search summaries; no thread opened).
- **Not found:** a statement from MCDM on why Draw Steel's list is short (two searches). The list being short is a fact; the reason is not sourced here.
- **2d12:** Chapter 8 (all), Chapter 4 (Health States, Guard), Chapter 3 (Forced Movement, Steadiness, Engaged, Flanking, Senses), Chapter 1 (Boons and Banes, Favored and Doomed, Resistance, Weakness and Immunity), and the backlog's history of the list (`rules-backlog.md`: the conditions pass of 2026-11-04, "Enfeebled is gone" of 2026-11-13, the Chapter 8 review candidates of 2026-11-07).

## How many conditions each game has

| Game | Count | What the list leaves out on purpose | Trust |
|---|---|---|---|
| Daggerheart | 3 (Hidden, Restrained, Vulnerable) | Everything else is written on the card that causes it | [lead] |
| Draw Steel | 9 | No blinded, stunned, invisible, charmed; no damage-over-time name but Bleeding | [read] |
| 13th Age 2e | 11 (1e: 9) | No blinded, prone, slowed, immobilized by that name (Stuck); 2e added Charmed and Shocked, renamed Hampered to Hindered, rewrote Vulnerable and Stunned | [read] |
| Lancer | 8 statuses + 7 conditions | No fear, no charm, no blindness | [read] |
| D&D 2024 | 15 | No slowed, dazed, weakened | [read] |
| D&D 4e (PHB) | 16, plus ongoing damage and insubstantial as separate rules | No frightened, no charmed (both are written per power) | [read] |
| **2d12** | **19 in Chapter 8**, plus 6 Health States and 4 perception states | No whole-turn loss, no charm or control (decided shapes wait in the magic record), no Deafened or Silenced (logged "for later") | [read] |
| DC20 0.10.5 | about 30 | Almost nothing; most carry an X that stacks | [read] |
| Pathfinder 2e | 42 on the index (it counts 5 attitudes, 6 detection states and Broken) | Nothing | [read] |

## The cross-game table

By lever, not by name: the same word means different things in different games (Slowed is Speed in Draw Steel and 4e, actions in Pathfinder 2e and 2d12; Dazed is an action limit in 4e and Draw Steel, an attack penalty in 13th Age, a mental-check penalty in DC20; Hindered is Speed in 2d12, attacks in DC20, a power lockout in 13th Age 2e). All game rows are [read] unless marked.

| # | Lever | Other games | 2d12 today | Verdict |
|---|---|---|---|---|
| 1 | **Lose part of a turn** | 4e Dazed (one action, no immediate or opportunity actions); Draw Steel Dazed (one of main action / maneuver / move, no triggered actions); Pathfinder 2e Stunned N, Slowed N; DC20 Stunned X (max AP down by X), Surprised (AP down by 2) | Dazed N (AP now), Slowed N (AP next), Staggered (no Reactions) | **Covered**, and finer than any of them |
| 2 | **Lose the whole turn** | 4e Stunned, Surprised, Petrified; 13th Age Stunned (2e adds a hard save at the start of the turn to get one action); Lancer Stunned; 5e Incapacitated, Stunned, Paralyzed; DC20 Incapacitated, Paralyzed, Stunned 4; Pathfinder 2e Paralyzed, Petrified | None; Unconscious only from Health and Sleep | **Missing on purpose** (the Chapter 8 review: "no condition takes a whole turn"). Dazed 4 would be the same thing by another name |
| 3 | **Speed down** | Draw Steel Slowed (Speed 2, can't shift); 4e Slowed (Speed 2); DC20 Slowed X (each square costs X more); Lancer Slowed (standard move only, no Boost); 5e Exhaustion | Hindered (half), Strained (Speed −2), Exhausted N, Difficult Terrain | **Covered.** The "can't shift" half of Draw Steel's Slowed has no stand-alone 2d12 word (Prone and Immobilized each stop Evade as part of more) |
| 4 | **Can't move** | 4e Immobilized, Restrained; 13th Age Stuck; Draw Steel Grabbed, Restrained; Lancer Immobilized; Pathfinder 2e Immobilized, Grabbed, Restrained; DC20 Immobilized, Restrained; Daggerheart Restrained [lead] | Immobilized (with a rule for Forced Movement), Grabbed (Immobilized + Vulnerable 1, only the holder moves you) | **Covered.** "Restrained" elsewhere is "Immobilized, attacked more easily, attacking worse, can't be force moved" with no holder: in 2d12 a card writes Immobilized + Vulnerable N (+ Pressed N), three known words |
| 5 | **A leash** | DC20 Tethered (can't go farther than N from a creature or square) | None | **Missing**, niche; a card can say it in one sentence |
| 6 | **Rolls worse (attacks)** | Draw Steel Weakened (a bane on power rolls); 13th Age Dazed (−4 attacks), Weakened (−4 attacks and defenses), 2e Shocked (roll twice, keep the lower); Lancer Impaired; DC20 Hindered X; Pathfinder 2e Enfeebled, Clumsy, Frightened, Sickened; 5e Poisoned | Pressed N ([Strike] Actions only, at most 2), Daunted (all Rolls, while you see the source), Exhausted N, Doomed from Blinded, Imperiled, Hidden | **Covered for Strikes.** See row 7 for what Pressed doesn't reach |
| 7 | **Offense worse when the attacker doesn't roll** | Pathfinder 2e Frightened, Stupefied, Clumsy, Enfeebled lower the creature's own **DCs** as well as its checks; DC20 Exhaustion X lowers its Save DC | A Save Action doesn't roll, so Pressed, Daunted, Taunted and Blinded's Doomed do nothing to it; nothing lowers an Action DC | **Missing lever.** Every 2d12 roll penalty leaves a Save Action user untouched |
| 8 | **Deals less damage** | 4e Weakened (half damage); 13th Age 2e Confused (a half-damage attack) | Enfeebled was this and was removed (Lucas, 2026-11-13: "1 Bane on its Strikes is good"); the defender's side has Guard, halving and reductions | **Missing on purpose** |
| 9 | **Easier to hit** | 4e combat advantage; Pathfinder 2e Off-Guard; DC20 Exposed X; Lancer Lock On (consumed by one attack), Prone; Daggerheart Vulnerable [lead]; 13th Age Weakened, Stunned, Helpless (−4 defenses) | Vulnerable N, Prone, Flanking, Obscured, Hidden | **Covered.** Lancer's Lock On is "Vulnerable against the next Action, then it ends", a duration, not a new condition |
| 10 | **Saves worse** | DC20 splits by side: Weakened X (physical saves), Disoriented X (mental saves) [read, matched], Dazed X (mental checks), Impaired X (physical checks) [read, matched]; Pathfinder 2e Clumsy / Enfeebled / Drained / Stupefied (one per ability group); 5e's auto-failed Strength and Dexterity saves | Sickened N: Body and Instinct Saves only. Nothing for Mind and Appeal Saves but Daunted's and Exhausted's Bane on everything | **Half covered.** The Resolve side has no Sickened |
| 11 | **Takes more damage** | Lancer Exposed (kinetic, explosive and energy damage doubled), Shredded (no Armor, no Resistance); 13th Age 2e Vulnerable (bonus damage of twice the attacker's level, hit or miss); 4e "vulnerable 5 fire" given by a power | Weakness N is a creature's line, and the grammar to give one exists ("you gain Resistance Fire 2"). Nothing removes a Resistance or eats Guard | **Partly covered.** An imposed Weakness needs no new word; "its Resistance doesn't apply" (Shredded) has no word |
| 12 | **Damage each turn** | 4e ongoing damage (start of turn, save ends, by type, the higher of a type); 13th Age (end of turn, save ends, **stacks**, mooks immune); Pathfinder 2e Persistent Damage (flat check DC 15); DC20 Bleeding X and Burning X (stack; ended by healing, by water, or by an ally's 1 AP) | Lingering X (by subtype, the higher of a subtype, Shake Off) | **Covered.** 2d12's is 4e's rule with an Action in place of the free save |
| 13 | **Damage when you act** | Draw Steel Bleeding: 1d6 + level each time you use a main action, a triggered action, or roll Might or Agility | None | **Missing lever**, small: a cost on doing things, where Lingering is a cost on time passing |
| 14 | **Who you attack** | 4e Marked (−2 against others); Draw Steel Taunted (double bane, needs line of effect), Frightened; DC20 Taunted, Intimidated, Frightened; 5e Frightened, Grappled (Disadvantage against others) | Taunted, Daunted | **Covered.** The defender's punishment (4e's mark plus a class power) is on cards (Judge), as in 4e |
| 15 | **Can't attack one creature** | 5e and DC20 Charmed (can't target the charmer); 13th Age 2e Charmed (can't attack at all; ends when an enemy attacks you) | Not in Chapter 8; the shape is decided in the magic record (decision 39) | **Decided, not written** |
| 16 | **Someone else plays your turn** | 4e Dominated; Pathfinder 2e Controlled, Confused, Fleeing; 13th Age Confused; DC20 Terrified (must run) | Not in Chapter 8; decision 39: one Action, never a turn | **Decided, not written.** 13th Age 2e now tells GMs to replace Confused with weakened, hindered, shocked or charmed, and never to make it "save ends" on a PC |
| 17 | **Which Actions you can use** | 13th Age 2e Hindered: no spells, powers or limited-use abilities, only plain attacks; you still move. Lancer Jammed: no attacks but Improvised Attack, Grapple and Ram, no reactions, no tech, no comms. Pathfinder 2e Stupefied (a flat check or the spell is lost). 4e Dominated (at-will powers only). 5e's Silence | Staggered (no Reactions). [Incanted] needs a voice, but nothing takes the voice. Sickened stops potions | **Missing lever**, the largest one: every 2d12 condition changes how many Actions, how well, or where; none changes **which** |
| 18 | **Senses** | Blinded (all but Draw Steel, 13th Age, Lancer); Deafened (4e, 5e, Pathfinder 2e, DC20); Pathfinder 2e Dazzled, Concealed, Hidden, Undetected, Invisible; Lancer Hidden, Invisible (half of all attacks miss); DC20 and 5e Invisible | Blinded, Half-Blinded; Clear / Obscured / Hidden / Unsensed; "an invisible creature that you only hear is Hidden" | **Covered, except Deafened.** In the other games Deafened does close to nothing. In 2d12 Hearing is what makes an unseen creature Hidden instead of Unsensed, so it would do something |
| 19 | **Half damage from everything** | 4e Insubstantial; 5e Petrified's Resistance to all | "Takes half" is a step in Guard's order | **Covered** by a card's sentence |
| 20 | **Healing blocked or lowered** | DC20 Doomed X (max HP down, each heal restores X less); Pathfinder 2e Drained (max HP down), Doomed, Wounded | Exhausted lowers Resolve; Wounds; Dying's table. Nothing touches Heal or a Rally Point | **Missing.** Tactical games mostly keep it off the list: Draw Steel, 4e, 13th Age and Lancer have no such condition |
| 21 | **Healing each turn** | 4e regeneration (a monster's line, not a condition) [memory] | Heal is defined; a card can say "at the start of your turn, heal N" | **Covered** by a card's sentence |
| 22 | **Helpful conditions** | Pathfinder 2e Quickened; nothing in Draw Steel, 4e, 13th Age, Lancer (buffs are written on the power) | Empowered, Quickened N, Guard | **Ahead** of the field |
| 23 | **Surprised** | 4e Surprised; DC20 Surprised (2 AP less) | No surprise rule found in Chapters 1 to 9 (a search for the word) | **Not a condition question**; noted for the round's rules |

## Takeaways

1. **By levers, 2d12 is not short.** [read] Of the 23 rows, 2d12 covers 11 with a condition or a line of grammar, half covers 2 (rows 10, 11), has decided 2 that are not written yet (rows 15, 16), leaves 2 out on purpose (rows 2, 8), and lacks 5 (rows 5, 7, 13, 17, 20) plus Deafened inside row 18; row 23 is not a condition. Only two of the missing ones are levers a tactical game leans on (rows 7 and 17).
2. **The short-list games are short because they push effects onto cards.** [read] Draw Steel's 9 and 13th Age's 11 cover the same ground as 2d12's 19 by leaving blindness, fear's details, buffs and damage-over-time flavors to each ability's text. Daggerheart's 3 is the extreme [lead]. 2d12 names more because its stated purpose is the least ambiguity: a named word with one rule.
3. **The long-list games are long for reasons 2d12 doesn't share.** [read] Pathfinder 2e's 42 include attitudes, detection states and four near-identical penalties, one per ability group; DC20's 30 include four "DisADV X on one kind of roll" conditions and three ranks of fear (Intimidated, Frightened, Terrified). Neither list holds a lever the short lists lack, except rows 7, 10 and 20.
4. **What players complain about is tracking, and durations more than names.** [lead] A Paizo poster: "I'm not going to remember 42 conditions, nor 32, nor even 12"; others answer that numbered conditions made play easier than the older stacking bonuses. EN World's 4e threads ("Fewer conditions?", "Are you tired of conditions?") name the mix of durations (start of turn, end of turn, end of next turn, save ends) as the cost, not the 16 names. `durations.md` already led 2d12 to two durations.
5. **Stacking is where the lists differ most.** [read] 13th Age: a condition once, the worst version, and penalties from two conditions don't add (ongoing damage does stack: "yes, it's scary"). 4e: ongoing damage of one type, the higher. DC20: every X condition adds up, and the book admits "you need to track them independently". 2d12 sits with 4e and 13th Age (the higher value, the longer duration, Named Banes capped at 2).
6. **13th Age 2e moved the same way 2d12 did on turn loss.** [read] It gave Stunned a save for one action, forbade "save ends" Confused on PCs, and offered Hindered ("you can't cast spells, use powers...") as the replacement that keeps the player playing. That is row 17, the lever 2d12 lacks. It also needed most of a page to say what "limited-use" means and what a hindered creature may still do.
7. **Draw Steel's Bleeding is not damage over time.** [read] It charges Stamina for acting (a main action, a triggered action, a Might or Agility roll), so the creature chooses between acting and bleeding. It is the one Draw Steel condition with no 2d12 counterpart.
8. **A "weakened" that cuts damage is rare and disliked enough that 2d12 already dropped it.** [read] Only 4e has it as a condition; Draw Steel and 13th Age use the word for a roll penalty. Lucas removed Enfeebled on 2026-11-13 for a Bane on Strikes, which is where those two games landed.

## How it applies to 2d12 (observations; Lucas decides)

**The verdict: mostly speculation.** The list has the levers the tactical games use, in finer steps for action loss than any of them, and its two big absences (whole-turn loss, damage halving) were chosen. The real gaps are few and narrow. Ranked by how much play they would add:

1. **A limit on which Actions a creature can use (row 17).** 13th Age 2e's Hindered, Lancer's Jammed. *Adds:* the only debuff aimed at a caster or a creature with one big Action; an answer to a boss's signature move that isn't "it loses AP"; a second lockout beside Staggered. *Risk:* the line must be drawn by something a card already shows (a trait, a frequency, an AP cost), or it becomes 13th Age's page of clarifications; pointed at a PC it can leave only Basic Attacks, which is a dull turn, though still a turn.
2. **Something that reaches a Save Action user (row 7).** Pathfinder 2e and DC20 lower the creature's DCs. *Adds:* today Pressed, Daunted, Taunted and Blinded cost a Strike user and cost a Save Action user nothing, so a caster shrugs off the defender's whole kit; this matters more once magic arrives. *Risk:* a moving DC is a number change on the target's side of every Save (bookkeeping); the same end can be reached by Boons on the Saves against it, which is Vulnerable's mirror and may be only a sentence on Daunted or Taunted.
3. **The Resolve-side twin of Sickened (row 10).** DC20's Disoriented, Pathfinder 2e's Stupefied. *Adds:* a setup for Mind and Appeal Save Actions as Sickened is for Body and Instinct ones; symmetry between the two pools. *Risk:* one more valued condition that does the same thing as an existing one (Pathfinder 2e's four-of-a-kind problem); a card could instead write "N Banes on Mind and Appeal Saves" until a third card wants it.
4. **Deafened, or a word for a lost voice (row 18 and D4 in the backlog).** *Adds:* in 2d12, unlike elsewhere, losing Hearing turns unseen creatures from Hidden to Unsensed, a real effect in darkness; a silenced creature can't use [Incanted] Actions, which is candidate 1's lever for casters at no new rule. *Risk:* two words that matter only in some fights; Silenced overlaps candidate 1.
5. **A cost on acting (row 13).** Draw Steel's Bleeding. *Adds:* a decision each turn (act and pay, or hold), which no 2d12 condition gives; Lingering only asks for a Shake Off. *Risk:* a trigger to remember on every Action (Draw Steel limits it to once per action for that reason); it overlaps Lingering in the fiction (both are "bleeding").
6. **Healing lowered or blocked (row 20).** DC20's Doomed. *Adds:* a counter to Rally Points and Lay On Hands, a mood for undead and curses. *Risk:* the four most tactical games read here leave it out; with Rally Points removing a third of the Health Pool, blocking one is a large swing, and it punishes the player who is already losing.

**Already expressible, no new word needed:** Restrained without a holder (Immobilized + Vulnerable N), Lock On (Vulnerable against the next Action), an imposed Weakness, insubstantial (takes half), regeneration (heal N at the start of the turn), a leash (one sentence). Shredded ("its Resistance doesn't apply") is the one of these with no existing phrase.

**Waiting, not missing:** Charmed, control and Confused have decided shapes (magic decision 39) and no Chapter 8 entry.

**Design risks seen in the other games.** Each valued condition is a token at the table: 2d12 has nine. 13th Age stops two condition penalties from adding; 2d12's Named Banes do the same job for Field and Pressure, but Daunted's, Taunted's, Sickened's and Exhausted's Banes have no name and add up. A new roll-penalty condition raises that pile unless it joins a name.

## Sources

- [Steel Compendium: Draw Steel conditions](https://steelcompendium.io/v2/Browse/rule/combat/condition/)
- [Archives of Nethys: Pathfinder 2e Conditions](https://2e.aonprd.com/Conditions.aspx)
- [13th Age SRD (1e): Combat Rules](https://www.13thagesrd.com/combat-rules/)
- 13th Age 2e Heroes' Handbook, Combat Rules, "Conditions" to "Ongoing Damage" (private copy)
- D&D 4e Player's Handbook, Chapter 9, "Conditions", "Insubstantial", "Ongoing Damage" (private copy)
- DC20 Beta 0.10.5, "Conditions List", "Condition Stacking & Overlapping" (private copy)
- [Lancer: massif-press/lancer-data, statuses.json](https://github.com/massif-press/lancer-data/blob/master/lib/statuses.json)
- [D&D Beyond: 2024 Rules Glossary](https://www.dndbeyond.com/sources/dnd/br-2024/rules-glossary)
- [Daggerheart SRD mirror: Conditions](https://seansbox.github.io/daggerheart-srd/contents/Conditions) (lead; not opened)
- [Paizo forum: Un-Ease of Play: Conditions, Buffs / Debuffs...](https://paizo.com/threads/rzs42aw2&page=2) (lead)
- [Paizo forum: Managing status effects at high levels](https://paizo.com/threads/rzs4edlr) (lead)
- [EN World: Fewer conditions?](https://www.enworld.org/goto/post?id=5206695) (lead)
- [EN World: Are you tired of conditions?](https://www.enworld.org/goto/post?id=4807828) (lead)
- [EN World: "Fixed duration" to "save ends"](https://www.enworld.org/threads/fixed-duration-to-save-ends.297068/) (lead)

## Not covered yet

- Pathfinder 2e's full entries (only the index lines were read); Draw Steel's stability and forced movement against 2d12's Steadiness (the Chapter 3 review in the backlog has it); why MCDM kept nine; Daggerheart's SRD itself; Lancer NPC-only effects; whether any game has a surprise rule worth a 2d12 look.

## Lucas's answers (2026-12-04)

1. The limit on which Actions: "Give me examples" (answered in the chat: row 17's 13th Age 2e Hindered, Lancer Jammed, 4e Dominated, 5e Silence). Open.
2. The Save Action user: "This isnt right is it? Doesnt it apply to the save roll?" **He is right; candidate 2 is withdrawn.** Chapter 1, Save Actions: "Your own Boons don't apply to it, but your own Banes do, turned around": each Bane left gives every target 1 Boon on its Save, and a roll that would be Doomed makes their Saves Favored. So Pressed (on a [Strike] Save Action), Daunted, Taunted and Blinded already reach a creature using Save Actions. This note's row 7 missed the rule.
3. Sickened's twin: he asked what Sickened does (N Banes on Body and Instinct Saves, and nothing swallowed). Open.
4. Deafened: "This is a good one." Written on 2026-12-26 (Chapter 8); a lost voice stays open (`rules-backlog.md`, "CONDITIONS").
5. A cost on acting: "it kinda overlaps." Left out.
6. Healing lowered or blocked: "better leave it out." Left out.
