# Assess: learning about an enemy in a fight (monster knowledge as an action)

**Date:** 2026-12-03. **Asked by Lucas** (2026-11-27, `rules-backlog.md`: "kinda like Recall Knowledge from 2e: a Check to learn something about an enemy"; 2026-12-03: design it now, so the Human's "Adapt" can build on it).

**What was read, and how far to trust it.** A quick pass, one researcher. **[read]** = the rules text itself: D&D 4e and DC20 0.10.5 in Lucas's rulebooks; Pathfinder 2e (Archives of Nethys: the Recall Knowledge action, GM Core "Recall Knowledge" and "Creature Identification", the Thaumaturge's Exploit Vulnerability) and Lancer's Scan and Lock On (a fan mirror of the rules, not Massif's page), all four through a summarizing tool that gave short quotes, not the whole page. **[checked]** = a forum thread opened (one EN World thread). **[lead]** = a search summary of a page nobody opened (the Paizo forum threads answered 403; D&D 2024's Study). **[memory]** = not opened at all. 13th Age 2e's Hero Core was only searched by word: it has no monster knowledge rule; a background does it ad hoc.

**Already in the project (not repeated):** Chapter 11 ("Recalling something", Knowledge, the DC ladder, "In a fight"), `skill-lists.md` (which skill holds lore), `party-retries.md` and `retries.md` (everyone rolling the same Check), `action-economy.md` (Pathfinder's third action), `helping.md`, `bestiary-frequencies.md` (how often Resistances and Weaknesses occur).

**Other games' rules and other people's opinions, never 2d12's. Nothing here is decided. Sections 3 and 4 are Claude's proposals.**

---

## 1. How other games do it

| Game | Cost | The roll | What it gives | Trust |
|---|---|---|---|---|
| **Pathfinder 2e** (remaster), Recall Knowledge | 1 action; [Secret]: the GM rolls | A skill by the creature's trait (Occultism, Nature, Arcana, Crafting, Religion, Society; a fitting Lore at an easier DC); the DC by the creature's **level**, raised for **rarity** | The player asks **one question**; a success: a true answer; a critical success: more, or one follow-up question; a critical failure: **a false answer**. Each further attempt has a higher DC; after one failure, none. The question must be about the world, "not the game's numerical rules" | [read] |
| Pathfinder 2e, GM Core, Creature Identification | | | A success: "one of its best-known attributes"; a critical success also "something subtler, like a weakness that's not obvious or the trigger for one of the creature's reactions" | [read] |
| Pathfinder 2e, Thaumaturge, **Exploit Vulnerability** | 1 action, once a round | One skill of its own (Esoteric Lore) against the level's DC, **no rarity** | Success: its highest weakness; critical: all resistances, weaknesses, immunities with amounts. **Every result but the worst also gives the mechanical benefit** (its Strikes hit a weakness, a real one or one it makes) | [read] |
| Pathfinder 2e, Combat Assessment (a Fighter feat) | Part of a Strike | | On a hit, a free Recall Knowledge about the target | [lead] |
| **D&D 4e**, Monster Knowledge Checks | **"No action required—either you know the answer or you don't."** | Arcana, Dungeoneering, Nature or Religion **by the creature's origin or keyword**; fixed DCs, +5 and +10 for the two higher tiers of play | A ladder, cumulative: **DC 15 name, type and keywords; DC 20 its powers; DC 25 its resistances and vulnerabilities** | [read: Chapter 5, "Knowledge Skills", "Monster Knowledge Checks"] |
| **DC20 0.10.5**, Analyze Creature | 1 AP | A Knowledge Check by creature type (five Knowledge trades), **DC 10 flat** | Success: "a piece of lore"; **each 5 over: "1 creature statistic (PD, AD, Attacks, Abilities, Resistances, Vulnerabilities, Immunities, etc.)"** | [read: "Skill Actions", "Analyze Creature"] |
| DC20, Combat Insight | 1 AP | Insight against the target's Trickery or Influence | Whether it will attack, cast or flee next turn; at +5 its likely target; at +10 which ability | [read: "Skill Actions", "Combat Insight"] |
| **Lancer**, Scan (a Quick Tech) | A quick action | **No roll** | The player picks one of three: **the whole stat block** ("weapons, systems, and full statistics"), one hidden fact, or public records. True only at the moment of the scan | [read, a mirror] |
| Lancer, Lock On (its sibling) | A quick action | No roll | The next attack on the target by anyone can take +1 Accuracy, then it is spent | [read, a mirror] |
| **D&D 2024**, Study | An action | Intelligence (Arcana, History, Investigation, Nature, Religion) | Unwritten for monsters; a reviewer: "clear rules on exactly what information the Study action provides on monsters would have been well-received" | [lead] |
| D&D 5e 2014 | | | No rule; a GM's call | [memory] |
| D&D 3.5, Knowledge | Free | DC 10 + Hit Dice | One "useful bit" on a success, one more each 5 over | [memory] |
| Fabula Ultima, Study | An action | Fixed DCs | A ladder: at 10 its rank, species and maximum HP; at 13 its traits, Defenses and affinities; at 16 its attacks and spells | [memory] |
| **Draw Steel** | | | None found; its monster book only asks players not to read the stat blocks | [lead] |
| **13th Age 2e** | | | None in the Hero Core; a background Check where the GM wants one | [read: word search only] |

**Three families.** (a) **A question to the GM** (Pathfinder 2e, D&D 2024): open, the GM improvises. (b) **A fixed ladder from the stat block** (4e, DC20, Fabula Ultima, Exploit Vulnerability): the result says which lines are read out. (c) **No roll, the card is shown** (Lancer). Separately, the cost: an action (Pathfinder, DC20, Lancer) or free (4e, 3.5).

## 2. What players liked and disliked

Mostly Pathfinder 2e, the one game where it is a contested action. The Paizo threads could not be opened, so most lines are **[lead]**; the EN World thread is [checked].

- **"One fact" is vague, and the GM carries it.** The pre-remaster text had the GM choose the fact; tables split between generous GMs ("my personal rule is to give weakest save and weaknesses on a success" [lead]) and "tight-lipped" ones whose players stop using it [lead]. Campbell on EN World: "It should not be up to the GM to read the player's mind or have prepared factoids" [checked]. The remaster's answer was the player's question, which moves the burden to "which questions are allowed".
- **Everyone asks for the lowest save.** It is the one answer that changes the next turn for a caster; the rule forbids questions about numbers, so the table talks around it [lead]. One poster reckons a veteran guesses the lowest save 70% of the time without rolling [lead]: the Check is then worth 30% of an answer.
- **The action cost.** DMMike: "The 1 action cost is unfortunate" [checked]. Where the creature has no weakness, resistance or trick, the action bought nothing: a Thaumaturge's player on an ordinary kobold learned "absolutely nothing" [lead]. The classes that like it get it folded into something else (Exploit Vulnerability's benefit on a failure; Combat Assessment on a Strike).
- **The skill tax and rarity.** Six skills by creature trait, a DC that climbs with level and again for rarity: only a specialist keeps up, and the rarity bump "was a huge problem for thaumaturges during the playtest", so Exploit Vulnerability drops it [lead].
- **The secret roll and the false answer.** A critical failure lies; so the GM must roll in secret and invent a plausible lie mid-fight. More GM work, and the players distrust every answer.
- **Fixes people propose** [checked, EN World]: Celebrim: make the result a call-out that helps allies (a bonus to hit, lowered resistance); Campbell: the player says what they want to know; Staffan: be generous outside a fight.
- **What nobody complains about:** 4e's free check with its fixed ladder (no thread found against it; it is also little talked about: free information is not a decision), and Lancer's Scan, whose answer is the whole card with no roll. In Lancer the complaint runs the other way: Scan is rarely worth the action next to Lock On, which gives a number.

**What makes it worth its cost** (Claude's reading):
1. **The answer changes the next turn.** Lowest Defense, a Weakness, an Immunity, a Reaction's trigger: each redirects an attack. Lore ("it comes from the marshes") does not.
2. **There is always an answer.** A fixed list where "it has none" is itself the fact ("no Resistances: hit it with anything") and a success is never empty.
3. **The table can't guess it for free.** If the GM reads Defenses aloud or the VTT shows them, that fact is worth nothing on the card.
4. **A rider that is not the reason to press it.** Where the rider is a number (Lock On), the information becomes flavor on a buff, and it competes with the game's other "give a Boon" buttons.

## 3. What 2d12 already fixes, and the gaps (Claude)

- **The roll exists:** "Recalling something is a Mind Check of the skill whose field it is: a beast is Survival, a poison Medicine, a spirit Arcana, a god Religion" (Chapter 11), and a skill is added in a fight "when a card or a rule names it". Assess is the card that names it.
- **Gap 1: nothing says which skill a creature is.** The four examples are the whole rule; an Orc or a Goblin has no skill (people are Insight's, which is not a Mind skill of lore). In a fight this has to be exact. Smallest fix: **a creature's stat block names it** ("Assess: Survival"), written by whoever builds the creature, next to its Tag; none written = a plain Mind Check (general knowledge). A Knowledge subject that covers the creature ("Undead") can always be used in its place.
- **Gap 2: the DC.** Not by level (Chapter 14: a level never gives a number). Not by rank either: an Elite ogre is not more obscure than a wisp. Candidates: **a fixed DC 13** (as Tend's; DC20's flat 10 is the same idea); **the ladder by obscurity**, a word on the stat block (none = Normal 13; "Obscure" = Hard 16; "Unique" = Very hard 19), which is Pathfinder's rarity without the level; **against one of its DCs** (as Feint against its Mind DC), which fits "reading it" more than "recalling it" and makes a clever creature harder to know, an odd result.
- **The odds at DC 13** (2d12, Tier 3 at 20; Doubles and explosions left out): Mind 0, no skill: about 54% Tier 2 or better, 10% Tier 3. Mind +2 and 2 skill points: about 81% and 31%. The skill's span is small (0 to +2 in Stage 0), so anyone can try and the specialist is clearly better: Pathfinder's skill tax does not appear.
- **What a stat block holds that a player can use** (Chapter 14): Armor Defense and Ward Defense; four Attribute DCs; Resistances, Weaknesses, Immunities; its Reactions (trigger, Frequency); its Features; its Round and Encounter Actions; Health, Vigor and Resolve; Speed, Reach, Steadiness; its Tags and rank.
- **Its price.** 1 AP is about 3 damage (Chapter 14's conversion). A Defense is about 10% of an attacker's damage a point: choosing Ward 12 over Armor 14 is about +20% for a PC who has both kinds of attack, for the whole fight and for every such ally. Priced against the whole game, not today's four creatures: `bestiary-frequencies.md` has how often Resistances and Weaknesses occur.
- **Its siblings, so it is not a second copy:** Feint (1 AP, Round, Mind against Mind DC: 1 or 2 Boons on your next [Strike]), Demoralize (1 AP, Round, Appeal: Vulnerable 1 or 2; once a creature), Aid, Point Out. **A Boon for 1 AP is already sold twice.** `reactions-design.md` (row 8) already counts on Assess to cover "information".
- **Open question for Lucas before any shape: what does a player see without Assess?** Bloodied and Strained change a creature's Speed and space, so they show. Are Defenses said aloud, or learned by hitting and missing? Does Foundry show a creature's Resistance when damage is reduced? Assess only sells what is hidden.

## 4. Shapes for Assess (Claude's proposals)

All four: [Mind], the skill on the creature's "Assess" line, one creature you perceive, no false answers and no secret roll (Tier 1: "No effect"), and **what is learned about a creature holds for every creature of the same name in the encounter and is said to the whole table** (what one PC knows and another doesn't is a rule nobody can run).

**A. The ladder (4e, DC20, Fabula Ultima).** 1 AP, DC 13. The facts are in fixed groups, read from the stat block: **Defenses** (Armor Defense, Ward Defense, the four Attribute DCs), **Hurts** (Resistances, Weaknesses, Immunities, "none" included), **Tricks** (its Reactions with their triggers, its Features). Tier 2: you choose one group. Tier 3: two groups.
- For: no GM judgment; never empty; three presses at most per creature kind; trivial in Foundry (show that part of the sheet).
- Against: pure information for 1 AP: against a plain creature the table will feel it bought little; nothing for the PC with no Mind.

**B. The ladder plus a call-out (Celebrim's fix; Lock On).** As A, and on a Tier 3 the next Action against the target by you or an ally before the end of your next turn gains 1 Support Boon.
- For: a success always "does something"; the helper's turn feels like help.
- Against: the third 1 AP Boon button (Feint, Demoralize); a Support Boon caps at 2 with Aid-like effects; players will press it for the Boon and skip the reading, Lancer's outcome in reverse. A Round Action "does one main thing and at most one rider": this is within the rule, but the rider is the weaker half of the design.

**C. Free at first sight, the Action for more (4e's cost).** When a fight starts, one Check for the party for each kind of creature in sight, made by the PC with the highest total (the Lead Check, already a rule): Tier 2 gives one group, Tier 3 two. The Assess Action (1 AP) is the same Check later, for a group not yet known or a creature that arrived after.
- For: no AP tax on the common case; no "everyone rolls until someone knows" (`party-retries.md`); knowledge skills matter in every fight.
- Against: a roll before every fight (three kinds of creature, three rolls); the Action itself is then rarely pressed, so Adapt would build on something seldom used; it is a rule of the round as much as a card.

**D. The whole card (Lancer).** 2 AP, DC 13. Tier 2: Defenses and Hurts. Tier 3: the whole stat block but its Health.
- For: one press and done; the least text; the least ambiguity.
- Against: 2 AP is half a turn for no effect on the map; all-or-nothing leaves no second decision and nothing for Talents to widen.

**Recommendation (Claude's): A, with the stat block's "Assess" line and DC 13 (16 for a creature marked Obscure), At-will, and one closing rule: "A group you have learned can't be chosen again; after a Tier 1, you can't Assess that kind of creature again this encounter" (Pathfinder's and Demoralize's brake).** No rider on the base card. The reasons: the fixed groups remove every complaint of section 2 that is about the GM (vague fact, lowest save, tight-lipped GM, the lie); the Boon is already Feint's and Demoralize's, so a Boon here makes one of the three the best button; and **what makes Assess pay is exactly what Talents and Folk are for** (Talents are the meat: decision 121): a base card that only informs leaves room for "when you Assess" features without stacking numbers. If playtests show nobody presses it at 1 AP, the next step is C's free first Check, not a Boon.

**Smaller choices left open inside A:** whether the Tier 3 adds a fourth group, **Health** (its Vigor and Resolve left); whether "Tricks" includes its Round and Encounter Actions; whether Assess needs sight or also works by hearing; whether an NPC can Assess a PC (every Basic Action is an NPC's too: what does a GM "learn"? Probably "NPCs don't use Assess").

## 5. The Human's Adapt on top of Assess (Claude's candidates)

`folk-design.md` left the Human as the open problem and rules out a bare number, an immunity or an extra pick. Each candidate is once an encounter and keyed to what Assess revealed.

| | Adapt | Why it is not a bare number | The risk |
|---|---|---|---|
| 1 | **Quick study:** once an encounter, Assess costs 0 AP | Action economy only; it makes the Human the party's reader whatever its Mind | Small; it is "Assess, free", a permission-like pick if Assess is weak |
| 2 | **Change the angle:** after you learn a creature's Defenses, once an encounter one of your Actions against it rolls against its lowest Defense or Attribute DC instead of the one written | It moves which Defense, not the roll; worth 0 against a flat creature and up to 2 points against a lopsided one | It lets an Arms attack ignore armor once: needs a limit by trait (a [Strike] only), and a rule for Actions that roll against a Save |
| 3 | **Seen it once:** after you learn a creature's Tricks, once an encounter one of its Reactions that you would trigger is not triggered | It answers a card, not a number; very "human": learns and does not repeat the mistake | Worth nothing against a creature with no Reaction (one Reaction is every rank's default room, so most have one) |
| 4 | **Turn it on them:** after you learn a creature's Hurts, once an encounter one of your Actions deals its damage as a type the creature is Weak to, or as one it does not Resist | Depends wholly on the stat block; rewards Assess where it found something | Empty against a creature with neither; touches damage types, which magic's Paths own |
| 5 | **Learn by the blow:** once an encounter, when a creature's Action hits you, you Assess it as part of taking the hit (no AP) | The trigger is the fiction (you adapt after being hit) | Reactive: the Human does not choose when; close to 1 |

**Claude's pick: 2 or 3, with 1's "no AP" folded in if Assess proves too dear** (for example "once an encounter, when you Assess, it costs no AP, and ..."). Both make the Human want to press Assess and then do something no other Folk does, and neither adds a number to a roll. Which one depends on Lucas's answer to "what does a player see without Assess": if Defenses are open, 2 loses its tie to Assess and 3 is the one.

## Sources

- D&D 4e, Player's Handbook, Chapter 5 "Skills": "Knowledge Skills", "Monster Knowledge Checks"; Arcana, Dungeoneering, Nature, Religion ("Monster Knowledge") [read, Lucas's rulebook].
- DC20 RPG 0.10.5 Beta, "Skill Actions": "Analyze Creature", "Combat Insight" [read, Lucas's rulebook].
- Pathfinder 2e, Recall Knowledge (Player Core p. 231): https://2e.aonprd.com/Actions.aspx?ID=2367 ; GM Core p. 54, Recall Knowledge, Creature Identification, Additional Knowledge: https://2e.aonprd.com/Rules.aspx?ID=2638 ; Exploit Vulnerability (Dark Archive remastered): https://2e.aonprd.com/Actions.aspx?ID=3545 [read through a summarizing tool]. The level-based DC table and the rarity steps (+2, +5, +10) are from memory.
- Lancer, Quick Tech (Scan, Lock On), a fan mirror: https://lancer-rpg-operation-quiet-glass.vercel.app/mechanics/mech-combat/actions/quick-tech/ [read through a summarizing tool].
- EN World, "Fixing/Improving Recall Knowledge": https://www.enworld.org/goto/post?id=7834750 [checked].
- Paizo forums, answered 403, known only from search summaries [lead]: "Recall Knowledge House Rule Consideration" https://paizo.com/threads/rzs7c8kd ; "Recall Knowledge Clarification in the Remaster has Been Revealed" https://paizo.com/threads/rzs43vii ; "Recalling knowledge can be fun" https://paizo.com/threads/rzs43d86 ; "Thaumaturge First Impressions" https://paizo.com/threads/rzs43suj ; "Recall Knowledge DCs by Rarity Data" https://paizo.com/threads/rzs43i5s
- D&D 2024, the Study action, Arcane Eye's article: https://arcaneeye.com/articles/the-study-action-from-the-2024-players-handbook/ [lead].
- Not opened: Fabula Ultima's Study, D&D 3.5's Knowledge, D&D 5e 2014 [memory]; Draw Steel (nothing found at steelcompendium.io by search) [lead]; 13th Age 2e Hero Core (word search only).
