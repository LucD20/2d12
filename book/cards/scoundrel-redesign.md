# The Scoundrel: the record

**Started 2026-12-04 (Lucas: "Yes, begin"),** on branch `claude/amazing-maxwell-h5zrk8`, after playtest 25. The fourth playtest class, so the table has four different classes. The same way as the Paladin, the Archer and the Sorcerer: his brief, research, then one decision at a time, each card in the analysis format, in the card Structure (`card-structure.md`). **Nothing goes into the book, the card files or Foundry until he says so.** **The reading page:** `book/cards/scoundrel-desk/index.html`, the artifact "Scoundrel Desk" (slug `ba02ca8a-18ab-46de-9d15-03729234db4f`; updated with every decision). The cards, when applied, go to `book/cards/stage0/scoundrel.json`.

## Why this class, why now (2026-12-04)

Claude's reading of the last two branches and playtest 25, which Lucas took ("Yeah I want 4 different classes"):

- The four playtest PCs are two Paladins (Aveline, Durgan), an Archer (Sylwen) and a Sorcerer (Kaela).
- In playtest 25 "the Orcs focused the one with the lowest Armor Defense": Sylwen took 50 (122% of her Health) and spent 2 of the 3 Rally Points. Durgan passed Rebuke 3 times.
- A new class is level 1 work, so it keeps Lucas's "no extra levels until level 1 feels good" (2026-11-25); the levels wait (MASTER-PLAN 4, item 5).
- Skills K3 (`skills-design.md`) already set a skill monkey's points (5 at level 1, 2 a raise; 3 and 1 for the rest) and "skill monkeys will likely get more Skill Talents too": the rule has nothing to play until this class exists.

## The brief (Lucas, 2026-12-04, in his words)

> Yeah I want 4 different classes, though the paladin is already a kind of defender. I was thinking a high damage frontliner or a skill monkey frontliner, like a rogue/scoundrel

> Rogue I would say is more of a skirmisher, mid-line, scoundrel is the one that uses str in other ttrpgs right? But either way, it needs to be a class that has more skills, a bit less raw damage and needs to stack damage through boons and such (like famous sneak attack)

> 1. Frontliner, up to medium armor, survives by applying debuffs or moving around, dodging. [...] a rogue cant be high AD naturally. I see no way to make it better, most I could do is we set a starting number of WD and AD for each class, players give points to them like skills and attributes, armor is mostly passive by category, light is speed and dodging, medium is rules bending, heavy is more defense. But isnt that making ti all boring? Worth a search.
> 2. I think locks and stealth is main for the "Rogue family", traps/gadgets can be the Rogue's thing, and social for scoundrel if it fits the name

> Yes, begin

(On the name: Claude's note of the same day. 4e's Strength rogue is the Brutal Scoundrel; Pathfinder 2e's Strength rogue is the Ruffian and its Scoundrel is the Charisma one who feints. "Scoundrel" for the social one of the family fits 2e.)

**The brief, line by line:**

| His words | What it asks of the cards | Where the other classes stand |
|---|---|---|
| "4 different classes" | a class that shares no role with the Paladin, the Archer or the Sorcerer | Paladin: protects, the big hit (Smite). Archer: many small hits, back line. Sorcerer: areas, fire |
| "frontliner" | it fights in melee, next to the enemy, every round | only the Paladin |
| "more skills" | 5 skill points at level 1 and 2 a raise (K3); likely more Skill Talents | every other class: 3 and 1 |
| "a bit less raw damage" | its plain hit is below the Paladin's; with no Boons it really does less | Paladin Arms Modifier, Heavy armor, Smite |
| "stack damage through boons and such (like famous sneak attack)" | the class's mechanic turns Boons into damage; teamwork feeds it (Flanking, an ally's Support Boon) | nothing reads Boons as damage today |
| "up to medium armor" | Armor Training Medium: Armor Defense 13 (the Paladin 14, the Archer 12) | |
| "survives by applying debuffs or moving around, dodging" | its defense is in its cards: debuffs on the attacker, Evade, a dodge; never a passive number | |
| "locks and stealth is main for the Rogue family" | the family's shared skills | the Archer has Hide (her Basic Action use) |
| "social for scoundrel" | its own side: the social skills | |
| "traps/gadgets can be the Rogue's thing" | **not this class:** a later Rogue, a mid-line skirmisher | |

## The research

- `book/research/dodge-frontliner-and-defenses.md` (2026-12-04, for this class): no game gives the light melee class the heavy class's defense; they pay it in halving a hit, a reroll, redirecting the attack, not being there, a bonus the next hit spends, or depth. 13th Age 2e dropped Momentum ("lost when hit") for Bravado, which "does not go away when you're hit". Point-bought defenses need a cap on the pair and still make the untouchable and the glass cannon.
- `pillars-of-eternity.md` (takeaway 5: more against a conditioned target), `nova-burst.md` (once a turn, like Sneak Attack, is the cap players accepted), `paladin-roles.md` (the 2024 smite once a turn: "Rogues do not use a BA to sneak attack"), `many-hits.md`, `stealth-infiltration-assassination.md`, `hide-and-stealth.md`, `skill-lists.md`, `skill-talents.md`.

## Decided

| # | Decision | His words |
|---|---|---|
| S0a | **The class:** a frontline, skill-monkey class of the "Rogue family"; named the Scoundrel; its own side is social. The Rogue (traps and gadgets, mid-line) is a later class. | "social for scoundrel if it fits the name" |
| S0b | **Its shape:** more skills, a bit less raw damage, damage that stacks through Boons. | "more skills, a bit less raw damage and needs to stack damage through boons" |
| S0c | **Armor and defense:** Armor Training Medium; the armor rules stay as they are (no class AD, no points bought into AD or WD); the Scoundrel survives through its cards: a dodge that halves, debuffs on the attacker, Evade, maybe depth (Health or Rally). Nothing of its defense switches off when it is hit. | "Yes, begin" (to keep the armor rules and give its defense to its cards) |
| S1 | **The engine: way C, trade Boons for dice.** Before you roll, you may give up any of your Boons: each one you give up is not added to the total and becomes +1d6! damage on a Tier 2 or 3, once a turn. Claude's five defaults stand until he changes one: once a turn; only on a Tier 2 or 3; only Boons that count after the limits and cancelling can be given up (2 Boons and 1 Bane leave 1 to give up); [Weapon] Actions only; the die explodes. | "I really like C, very tactical" |
| S1b | **The engine's die: d4! on every Tier** (replaces "d6! on a Tier 2 or 3"). Each Boon given up deals [V] 1d4! more whatever the Tier, so a Tier 1 also gets the dice (rule 23: a PC's Action does something on a Tier 1). The averages barely move (2 Boons given up: 12.9 against 12.6; 4: 18.9 against 18.4); what changes is that giving up Boons no longer risks the dice on a miss: **its only cost is the Tier** (a Tier 3 rider lost, a Tier 2 effect lost), which is the choice the finding below wants. The other defaults stand (once a turn; Boons that count; [Weapon] Actions; the die explodes). | "Shouldnt it add to T1 as well? Maybe reducing to d4?" |
| S2 | **The numbers:** Claude's defaults but two. Attributes Appeal or Instinct +1, Body or Mind +1; Health 28 / 14; Rally 6; **Speed Modifier +0** (its speed is in its cards); Modifiers +2 and +1, the player's choice; Armor Training Medium; **Starting Mastery 5 with one Light Melee weapon** of your choice (or a knives group of its own, see S9); skill points 5 at level 1, 2 a raise. | "Defaults except: Speed, Melee Light weapon (or from a knife/dagger group)" |
| S3 | **The second Feature: Boons from where it stands.** A Rule-bender on Chapter 3's Flanking: you flank a creature with any ally who threatens it, wherever the ally stands. Claude's defaults: only you gain the Boon (the ally gains it only if the two of you also stand on opposite sides); you must threaten the creature too; it is Flanking's own Field Boon (on [Melee] Actions, up to 2 with the other Field Boons). Sketch: **Gang Up** (Scoundrel Feature, Passive): "You flank a creature with any ally who threatens it, wherever the ally stands." Flavor: "While a friend holds its eye, you go for whatever it isn't watching." | "A for sure" |
| S1c | **The engine's dice are [R] Psychic:** each Boon given up deals [R] 1d4! Ps more (not the weapon's Vigor subtype). The cut is ordinary; the damage it adds is to the foe's nerve. The Scoundrel's [Weapon] Actions so deal two pools, as Smite does ([V] and [R]); the engine's dice drive a foe toward **Strained**, which the class's Strained lines read. | "I think scouldrels extra damage should be [R] psychic as well" |
| S4a | **The Power Basic attack: a word that opens a gap** (way A). The card: **Needling Word**, below. | "Power: A" |
| S4b | **Every card has Bloodied or Strained entries where they fit** (a reminder of the class rule: the other classes' cards carry them; Chapter 2, Effect Timing: written above the Tiers, the target must already be Bloodied or Strained; after them, it counts once the damage lands). | "And remember, cards should have some strained/bloodied entries." |
| S4c | **The line on the Basic Attack: kick them while they're down** (way A). Sketch: **Low Blow** (Scoundrel Feature, Passive), limited by S4e Flavor: "Once they stagger, you stop pretending this is a fair fight." | "A" |
| S4d | **Needling Word drops [Ranged]** (no Special line; no new trait) and **rolls against the target's Appeal DC** instead of its Ward Defense: "Power vs. Appeal". | "Needling word: Drop it. Also, we might have been underusing a interesting mechanic: why not target the target's Appeal DC with it instead?" |
| S4e | **Low Blow is limited:** once per creature, at most twice a turn. The line: "**Bloodied or Strained:** you can use Dirty Fighting a second time this round on this Action, if its target isn't the creature you used it on first." (Dirty Fighting's own once a round plus this second use: twice at most, never twice on one creature; S1d changed "turn" to "round".) | "I think we should limit of once per creature, twice at most per turn. THe way its written, it feels like it can be used non stop." |
| S5a | **The Hallmark Actions' brief:** the Scoundrel is an annoying foe that makes the enemy angry and distracted, not a slip-and-strike skirmisher (B "stay or slip" set aside). | "Scoundrel in my eyes is more like an annoying foe than a quick slip and attack, one that makes you agry, distracted." |
| S5b | **The pairing: Anger and Distraction.** Anger's tool is **Provoked with a value** (Provoked 2 or 3, or Provoked 3 Fading), a rule change proposed for Chapter 8 (`rules-backlog.md`, "CONDITIONS"); Distraction's is **Staggered** (no Reactions), and perhaps the "which Actions" condition if he takes it. | "I think Taunted should have a value, so we can give Taunted 2-3, Taunted 3 that ticks down (forgot the name). Staggered is also good.." |
| S5c | **The "which Actions" condition is Stifled (X)** (one condition with a parameter: a trait, a Frequency or Reactions); Provoked takes a value (its Banes unnamed, Claude's default). Both for Chapter 8 with the first card that uses them. | "Good, but is barred a good name?", "Lets go with stified" |
| S5d | **Get Under Its Skin's Tier 3 is Provoked 2 (Fading) with [R] 1d10 Ps**, so its Strained line (+1, at most 3) still raises the best result; the rule goes into `creating-features.md` ("A line that raises a value has room on every Tier"). **The two cards' damage differs:** Get Under Its Skin keeps the weapon hit plus a Psychic die (Resolve: it drives the foe toward Strained, which its own line reads); Cheap Distraction becomes all Vigor, a cheap shot (1[W] + 1[D] on Tier 2, 2[W] on Tier 3, no Psychic die: it drives the foe toward Bloodied, which its own line reads). | "Get Under Its Skin: T3 should be Taunted 2, maybe do 1d10 instead of 1d8, so Strained works for it as well; nothing is worse than having an ability not triggering at the highest possible result. Add this to the card building [...] Both actions are good but too similar: same extra damage dice, same damage." |
| S5e | **Which threshold a line reads:** normally the one the card's main damage does not drive; the Scoundrel may read the one it drives, evaluated "really really carefully" (`creating-features.md`, "Which threshold a card's line reads"). | "Normally, an action shouldnt have the strained if its main damage (the highest) is the one who drives it towards it [...] but scoundrel is the class that takes advantage, a bit rules bending." |
| S1d | **Dirty Fighting is once per round** (replaces "once a turn"): once per turn-cycle, Chapter 2's Round (02-turns, Frequency, "Round": "once per turn-cycle, not once per round number [...] A card that says 'once a round' [...] means the same"). It resets when your turn starts, so it works on a [Weapon] Reaction too, but a use between your turns is the one you didn't spend on your own turn. Low Blow reads "a second time this round"; Take the Opening loses its Effect line (S6). | "Change dirty fighting to 'once per round', this already means you can only use once per round-cycle" |
| S6b | **Riled N is the angry foe's condition**, Claude's wording (below). For Chapter 8 with Heckle. And **Sickened is to be split** (`rules-backlog.md`, "CONDITIONS"): today's Body and Instinct Saves Banes are renamed **Winded** ("Winded is good"), without the potion ban; Sickened comes back later as a unique "can't eat or drink" condition. | "Riled is good, and we should likely change the Sickened condition, removing the prevention of potions, changing the name to fit best" |
| S5f | **Stifled is retired; Staggered takes its job** as Staggered (X): X is Reactions, a trait or a Frequency. Claude's defaults: X is always written ("Staggered (Reactions)" for today's Staggered, 4 card files to rename); a Staggered with another X is a separate condition, and several are written together ("Staggered (Reactions, Round)"). Cheap Distraction now reads so. | "what about we retire Stifled, and keep Staggered as the Stifled? It sounds better." |
| S6c | **Riled lowers the Attributes:** "Riled always has a value, such as Riled 1. Your Mind and Appeal are lower by that value, for everything they set" (Checks, Saves, Attribute DCs, Attribute Actions, the Dying and Shattered Tables; Stage increases count, then the value comes off). Replaces the Boons-and-Banes draft. **Not taken: a Bane that lowers a number** (Claude's advice): a Bane would then mean two things, one that cancels and has a cap, one that doesn't; the book already says "reduced by the value" (Exhausted's Speed and Resolve). | "You reduce your Mind and Appeal by the value. This reduces the check, actions, etc right?" |
| S6d | **Heckle is D, with one guard:** "That Action is Doomed against one of its targets, your choice, and the target is Riled 1 (1 round)." The guard (Claude's): against one target, so an Area or a Save Action isn't Doomed against every creature in it (on a Save Action, that one creature's Save is Favored: Chapter 1, turned around). | "D seems good, but make sure it isnt too strong." |
| S6f | **Winded is Riled's twin:** "Winded always has a value, such as Winded 1. Your Body and Instinct are lower by that value, for everything they set." Stronger per point than Riled, so its first card gives less (value and duration are the dial, no scopes); priced then. | "Yes, record it" |
| S6e | **Taunted is renamed Provoked** (with its value: Provoked 2, Provoked 3 Fading; Chapter 8 with these cards). Get Under Its Skin and the drafts read "Provoked" from now on. Staggered (X) and Heckle's one-target guard confirmed. | "Lets go with Provoked", "Good", "Good, I like it." |
| S7 | **The Escalation hook is Lucas's I: Swing and a Miss** (level 2): "Once an encounter, when a creature's [Strike] Action gets a Tier 1 against you, your Escalation increases by 1." Flavor: "It swings wild, and you are already laughing." | "What about: A Strike action against you gets a T1?", then "Yes, good." |
| S7b | **Swing and a Miss also deals damage (2026-12-31):** "..., your Escalation increases by 1, and that creature takes [R] 1dE Ps." The hook gave a Scoundrel only 1 Surge, and no card of theirs read Escalation. The Escalation rises first, so the die is the new one. | "I like both of those. Apply it" |
| S7c | **An enemy's miss, and at Escalation 6 too (2026-12-31):** the card says "an enemy's [Strike] Action" (an ally's or your own side's swing doesn't count), and at Escalation 6, where the raise does nothing, the damage is still dealt, once an encounter. | "Build it" (with both answers proposed) |
| S8 | **Deferred: no Encounter Picks, level 1 only.** The work stops at level 1; the hook (S7) is kept for when level 2 comes. | "No encounter picks yet, remember, just level 1 [...] lets stop here unless there is anything else left for level 1." |
| S10a | **Dirty Fighting is reopened** (the price check's finding 1: giving a Boon up wins about 4 to 1, so the choice is mostly false; Claude's fix, a line on each Hallmark, rejected as confusing in play). The Feature can be remodelled. | "That is a confusing to write in game. Other options that isnt accepting it? We can remodel the feature, no need to keep locked on how it is." |
| S10f | **Dirty Fighting becomes C, a die per Boon:** once per round, a [Weapon] Action with a Light weapon deals [R] 1d4! Ps more for each Boon that counts on its roll; nothing is given up. Its price is being checked again. | "I like C, check the price again." |
| S10b | **Take the Opening has 1 Boon** (Special line). | "Go with the fix." |
| S10c | **The 3 AP Versions:** Get Under Its Skin, "the target's [Strike] Actions against you take 1 Bane (1 round)"; Cheap Distraction, "each ally's next attack against the target this round has 1 Boon". | "Go with the fix." |
| S10d | **Staggered (Round) is watched at the playtest;** Cheap Distraction's Tier 2 reads "Staggered (Reactions)". **Dirty Fighting needs a Light weapon** ("with a Light weapon", as Darting Blade; kept into its remodel). **Gang Up doesn't lift Flanking's Example 5** (a flanker an enemy threatens gains no Boon). | "Ok.", "Yes.", "Ok." |
| S10e | **Withdrawn: the finding "Strained lines rarely fire"** and the note on the Bandit Thug's "Low Blow": both argued from today's creatures, a playtest, or a deprecated card. Price against the whole game. | "again you are taking into consideration only the current enemies and playtest, dont. This should take a higher priorty since it keeps happening (using old examples, taking into consideration only the current classes and monsters, bandi thug doesnt exist anymore etc)" |
| S11d | **Dirty Fighting's wording, confirmed:** "Once per round, when you use a [Weapon] Action with a Light weapon, you can make it deal [R] 1d4! Ps more for each Boon that counts on its roll (against each target, its own Boons)." No further price check. **Level 1 is complete.** | "Confirm, and no need ot run another price run." |
| S11a | **Get Under Its Skin's 3 AP Version: longer anger (B):** "As the 2 AP Version, and its Provoked is Fading, 1 higher (at most 3)." About 3 to 4 [judgment], a little under an AP's 5.1; Binding Light's way. Replaces S10c's Bane. | "Get under: B." |
| S11b | **Cheap Distraction's 3 AP Version: Vulnerable 1 (1 round)** (A). About 5 [judgment]; Smite's Afterglow rider. Replaces S10c's ally Boons. | "Cheap Distraction: Thats good." |
| S11c | **Staggered (Round) becomes Dazed 1** (A): Cheap Distraction's Tier 3 "Staggered (Reactions) and Dazed 1 (1 round)"; its Bloodied line "On a Tier 2, it is Dazed 1 too." Staggered (Round) leaves the class. | "Staggered: A is good." |
| S12a | **The Foundry plan's open rules (2026-12-05).** Dirty Fighting can't be used on a roll with no Boon that counts (written on the card); its dice are dealt on every Tier, a Tier with no damage of its own included (there is no miss: Chapter 2, Effect Timing, "More damage", a new general rule). Staggered (Round) blocks every Round Action, a Round Reaction included (Chapter 8). Cheap Distraction's 3 AP Vulnerable 1 lands on every Tier (an Effect line happens whatever the roll; Foundry's Tier 2+ gate on a Version's `after` is the old rule, to fix). Get Under Its Skin's Strained line stays in its Version (Foundry learns it). Low Blow's line is one: **Bloodied/Strained:** (Chapter 1's labels, Chapter 2). Swing and a Miss waits for level 2. Staggered (X) is one condition whose X is chosen when applied (the new condition window). | "I dont think you can use it on a roll without a boon right? And there is no miss, it dealt damage, period"; "Yes, it blocks any Round"; "Teach foundry"; "One line, can likely do 'Bloodied/Strained'"; "Yes" |
| S13 | **Heckle costs 2R** (was 1R). Lucas, on the v0.0.686 checklist: "Worked, but I think this is a veeeeery strong ability, lets make it 2 or 3 AP." Claude's pick, 2: a Doomed roll on the foe's big Action is worth about 6 on the Standard and more on an Encounter Action (finding 2 above: "Heckle keeps off about 6 a use and fires most rounds"); at 2R it costs half the Scoundrel's next turn (a Strike is 7.5), so it is kept for the Action worth spoiling, not used every round; at 3R the next turn is 1 AP, a whole turn traded for one Doomed roll, used almost never. The Paladin's 2R Interrupt is the precedent. | "lets make it 2 or 3 AP" |
| S14 | **Dirty Fighting is chosen after the roll, before its damage** (playtest 28; the book didn't say). The line: "Once per round, after you roll a [Weapon] Action with a Light weapon and before you roll its damage, you can make it deal [R] 1d4! Ps more for each Boon that counts on its roll [...]". The Boons that count are known either way and the dice are the same on every Tier: it adds only not spending the round's use on a hit that already kills, or keeping it for a Reaction. Foundry: a second damage button on the card (v0.0.710). | "After the roll, proceed" (2026-12-07; his question: "does it mention in the rules if the Scoundrel can choose to use it after seeing the result, but before rolling for damage?") |
| S6a | **The Hallmark Reactions' brief:** no hit-and-Evade (that is the later Rogue's). The Scoundrel takes the opening when someone else hits the target, and taunts a foe as it acts; the taunt can lower the foe's Mind and Appeal DCs and the rolls it makes with them ("because they are angry"). | "lets not do hit and evade, thats the rogue, scoundrel is more someone hits the target, you take the opening opportunity to attack them, you taunt them as they do something, etc. Taunt I dont mean the condition only, we can do something that reduces their Mind and Appeal [...] plus any abilities they use with those." |

## The shape of a class today (rebuilt 2026-12-04 from the book, as CLAUDE.md asks)

The charter's sections 1 to 5 were archived on 2026-12-04 (`archive/old-notes/class-charter-top-2026-11-14.md`) to be rebuilt with the next class. What the book's classes have now (Chapters 12, 13 and 17), and what this class fills:

| Level | Every character of the class has | The player chooses |
|---|---|---|
| 1 | **two Features** (the identity mechanic; a second one) and **two Basic attack cards** (a line added to the Basic Attack; its own Power Basic attack) | a Hallmark Action (of 2), a Hallmark Reaction (of 2), a Skill Talent |
| 2 | the Escalation hook | an Encounter Pick (of 2), a Talent |
| 3 | | a Skill Talent |
| 4 | the Apex, two class upgrades, Stage 1's numbers (talents-design T18) | |

- **Gone since the charter:** the class Arts ("class art is dead", Arts come through skills and Folk: `skills-design.md` A1) and the Escalation Passives' list (the chapters show none).
- **Still binding:** the 23 rules learned (`class-charter.md`), the card Structure, rule 10 on Versions (any number; each AP past the first adds at most half the cheapest Version's worth by numbers), pricing against the Standard (Armor Defense 13, Ward Defense 13, Health 50) and the overall power of a class, not today's roster.
- **The budget's anchors** (the archived section 3, kept as rough anchors until rebuilt): a plain PC's three Weapon Attacks are 100 points; a class about 130 / 140 / 150 at levels 1 / 2 / 3; a Weapon Attack 25, 1 Health 12, 1 Guard 6, an unused AP 12, a 1R Reaction 10 to 15 a turn.
- **For this class only:** a mechanic of its own with its own counter is allowed (Lucas, 2026-12-01, on the Sorcerer: "Classes need new mechanics to feel unique").

## The order of the decisions

1. **S1: the engine** (how Boons become damage). **Decided: C.** Taken before the numbers, as the Sorcerer's Fireblood was, because "a bit less raw damage" is measured against what the engine adds [Claude's order, to revert].
2. S2: the numbers. **Decided.**
3. S3: the two Features. **Decided:** the engine (S1) and Gang Up (Boons from where it stands).
4. S4: the two Basic attack cards.
5. S5: the Hallmark Actions (two): where its own Boons come from (a feint, a dirty trick) and its debuffs.
6. S6: the Hallmark Reactions (two): the opening and the heckle (S6a; the halve-then-Evade dodge is the Rogue's).
7. S7: the Escalation hook. **Decided.** S8: the Encounter Picks (two). **Deferred** (level 1 only).
8. S9: the skills side (K3's 5 and 2; more Skill Talents: talents-design) and **its weapons: a knives group** (Lucas: "or from a knife/dagger group"), redone the bows' way (a record, a reading page, one decision at a time). Until then its cards ask for a Light weapon and the playtest uses the placeholder Dagger (Chapter 15) [Claude's default].

## S1: the engine (decided 2026-12-04: C)

**The question:** how does a Boon on the Scoundrel's attack become damage?

**What the rules give it to work with** (Chapter 1, "Boons and Banes"): each Boon is +1 to the total; Boons and Banes cancel; Boons with the same name (Field, Pressure, Support) count up to 2; at most 4 count after cancelling. Favored and Doomed are not Boons. A Save Action takes none of its own Boons. The ordinary sources: Flanking (1 Field Boon on [Melee] Actions), a target that can't see you (Obscured: 1 Field Boon), Prone, an ally's Support Boon, a card's "1 Boon".

**What a Boon is worth today** (Claude's calculation [judgment]: an Arming Sword Basic Attack, Arms +2, against the Standard's AD 13; the Tiers with Doubles and explosions; the weapon's d4! about 3 on average, d6! about 4):

| Boons that count | Tier 1 / 2 / 3 | The sword's damage | With +1d4! a Boon on a hit (way A) | Total |
|---:|---|---:|---:|---:|
| 0 | 28% / 45% / 27% | 6.9 | 0 | 6.9 |
| 1 | 22% / 46% / 32% | 7.3 | +2.3 | 9.6 |
| 2 | 17% / 47% / 37% | 7.7 | +5.0 | 12.7 |
| 3 | 13% / 44% / 43% | 8.1 | +7.9 | 16.0 |
| 4 | 8% / 42% / 49% | 8.5 | +11.0 | 19.5 |

A Boon alone adds about 0.4 damage to this hit; the engine makes each one worth about 2.5 to 3. Playtest 25's party dealt about 16 a PC turn.

**Three ways (rule 4):**

- **A. A die for each Boon (Claude's pick).** Once a turn, when your [Weapon] Action gets a Tier 2 or 3, it deals +1d4! for each Boon that counts on the roll. Exactly "stack damage through Boons"; allies' Boons feed it (teamwork); enemies answer with Banes, which cancel; nothing new to track. Each Boon counts twice (+1 to hit, a die), which is the point and what the price covers.
- **B. A gate.** Once a turn, a Tier 2 or 3 with at least 1 Boon deals +Xd6! (D&D's Sneak Attack: yes or no). The simplest; a second, third and fourth Boon add nothing, so it doesn't stack.
- **C. Trade Boons for dice.** Before you roll, you may give up any of your Boons: each one you give up is not added to the total and becomes +1d6! damage on a Tier 2 or 3 (once a turn). A decision on every attack (accuracy or damage), the most tactical; one more step at the table.

**Every other candidate the rules offer, and why not as the engine** (some may be cards later):

| Candidate | Why not the engine |
|---|---|
| Damage on a Favored roll | Favored is rare and is not a Boon (Chapter 1); off the brief |
| More against a creature with a condition, more again with two (Pillars of Eternity) | stacks on conditions, not Boons; a good card for S5 |
| An opening: an enemy that moves past you or attacks someone else gives you the bonus | a trigger, not a stack; a good Reaction for S6 |
| A counter (Sorcerer-like stacks) filled by Boons and spent for damage | tracking across turns (rule 21) where "once a turn" does the job |
| Boons past the cap of 4 still count for the engine | a detail of A or C, not an engine; it rewards piling on |
| Extra Tiers instead of dice (a Boon raises the Tier) | the Tier table and Doubles already do this; no visible stack |

**Details that come with A or C, Claude's defaults to revert:** once a turn (a turn, not a round: it never fires on a Reaction outside its own turn unless a card says so); only on a Tier 2 or 3 (a Tier 1 keeps the Basic Attack's [Mod]); only Boons that count (after the limits and cancelling: Banes are the enemy's answer); [Weapon] Actions only (not a Save Action, which takes no Boons of its own); the die explodes like the weapon's.

**Not priced yet:** how often the Scoundrel has 1, 2 or more Boons (it depends on S5's cards and the party); the SIM has no Boon source but Flanking [not priced].

**What C does to the numbers** (Claude's calculation [judgment], the same sword, Arms +2, AD 13; each Boon given up is +1d6!, about 4):

| Boons | Keep all | Give up 1 | Give up 2 | Give up 3 | Give up 4 |
|---:|---|---|---|---|---|
| 1 | 78% hit, 7.3 | 72%, 9.8 | | | |
| 2 | 83%, 7.7 | 78%, 10.4 | 72%, 12.6 | | |
| 3 | 87%, 8.1 | 83%, 11.1 | 78%, 13.5 | 72%, 15.5 | |
| 4 | 92%, 8.5 | 87%, 11.6 | 83%, 14.4 | 78%, 16.6 | 72%, 18.4 |

**The finding that shapes the next cards:** on damage alone, giving up every Boon always wins (a Boon kept is worth about 0.4, a Boon given up about 3). So C's decision is only real when **keeping a Boon buys something the dice don't**: a Tier 3 rider (the debuff that is also the Scoundrel's defense, S0c), the hit itself when a miss costs a turn's plan, a Tier 3 against a creature with high Armor Defense. **So S5's Hallmark Actions put their debuffs on Tier 3** (or Tier 2 and 3), and the class's turn becomes: "do I need the debuff on this foe, or the damage?" [Claude's conclusion, to confirm at S5]. A die smaller than d6! doesn't fix it (any die beats 0.4), so the die stays d6! [Claude's default].

## S2: the numbers (decided 2026-12-04: the defaults but Speed +0 and a Light Melee weapon)

| Line | Paladin / Archer / Sorcerer | **Scoundrel (default)** | Why | Other ways |
|---|---|---|---|---|
| Attributes | Body or Appeal +1, Mind or Instinct +1 / Body or Instinct +1, Mind or Appeal +1 / Appeal or Mind +1, Body or Instinct +1 | **Appeal or Instinct +1, Body or Mind +1** | social (Appeal) or dodging and senses (Instinct) first; the second pair lets a Strength Scoundrel exist (Body) | Appeal +1 fixed, any other +1 |
| Health | 30 / 15; 24 / 12; 24 / 12 | **28 / 14** | a frontliner at AD 13 without a protector's tools; below the Paladin, above the back line | 24 / 12 with Rally 7 (all depth in Rally); 30 / 15 |
| Rally | 6 / 5 / 5 | **6** | the research's "depth, not height": a bad roll costs a Rally Point, not the fight | 5 |
| Speed Modifier | +0 / +1 / +0 | **+1** | "moving around, dodging" | +0, the speed in its cards |
| Modifiers | +2 and +1, the player's choice (all three) | **the same** | the class's damage comes from the engine, not a bigger Modifier | |
| Armor Training | Heavy / Light / Light | **Medium** (S0c) | | |
| Starting Mastery | none / 5 with one Projectile weapon / none | **5 with one Melee weapon of your choice** | its tricks need one weapon it knows well, as the Archer's bow | none |
| Skill points | 3 at level 1, 1 a raise (Skills K3) | **5 at level 1, 2 a raise** (K3's skill monkey) | "more skills" | |
| Escalation hook | at level 2 | S7 | | |

"A bit less raw damage" sits in its weapons and cards, not in these numbers: no Smite, a one-handed weapon (the free hand is the dirty trick's), and the engine's dice paid for by giving up accuracy [not priced until S5].

**S1b and S2 in numbers** (the placeholder Dagger, [V] 0 / 2 + 1d4! / 4 + 1d4!, Arms +2, AD 13, d4! on every Tier [judgment]): no Boons 6.1 (the Arming Sword 6.9); 1 Boon kept 6.5, given up 9.1; 2 kept 6.9, given up 12.1; 4 kept 7.6, given up 18.1. With no Boons the Scoundrel is the weakest hitter at the table: "a bit less raw damage" holds.

## S3: the second Feature (decided 2026-12-04: A)

The first Feature is the engine (S1, "Dirty Fighting" as a sketch). The second is the class's other line. **Three ways:**

- **A. Boons from where it stands (Claude's pick).** A Rule-bender: you flank a creature with any ally who threatens it, wherever the ally stands (Chapter 3's Flanking asks for opposite sides). Its everyday Boon comes from teamwork and position, which is the brief's "moving around"; it is a Field Boon, so it stacks only to 2 with Prone, Obscured and the rest.
- **B. Boons from a trick.** A 0 or 1 AP everyday Action with the free hand (sand, a shove of the shield arm, a feint): the target gives you 1 Boon on your next [Weapon] Action against it this turn. Its Boon is its own, alone or not; it costs part of the turn.
- **C. The skill monkey in the fight.** A Feature that lets one of its skills shape the fight (a feint read on Appeal, a weak spot on Mind) **without rolling the skill's number** (Skills A1's wall: more skill points never mean more combat power). The most "Scoundrel"; the hardest to keep inside the wall.

The ones left for later cards: where its debuffs come from (S5), the dodge (S6).

## S4: the two Basic attack cards (decided: Needling Word and Low Blow)

Every class has a line on the shared Basic Attack (the Paladin's Sworn Blade: on a Strained target, Slide it 1; the Archer's Steady Draw) and its own Power Basic attack (Power vs. Ward Defense, [R] damage with no [Mod], a rider on Tier 2 or 3: the Paladin's Drawing Light pulls; the Archer's Harrying Shot Daunts). Health has two pools: Vigor ([V], Bloodied) and Resolve ([R], Strained).

**The Power Basic attack, three ways:**
- **A. A word that opens a gap (Claude's pick).** Power vs. Ward Defense, melee or close range: a taunt, a lie, a feint that rattles ([R] damage). Tier 2 or 3: your next [Weapon] Action against the target this turn has 1 Boon. The social Scoundrel's own Boon source (S3's way B, on a card): 1 AP for a Boon the engine can trade for 1d4!, or keep for its Tier 3.
- **B. A word that turns it.** The same attack; Tier 2 or 3: the target is Daunted of you, or must spend its next attack on you (a taunt). Defense through the attacker (S0c).
- **C. A thrown blade.** A Light weapon thrown (Arms is already the Basic Attack's), Power only by the Modifier: the least social, closest to the Rogue.

**The line on the Basic Attack, three ways:**
- **A. A step after the cut (Claude's pick).** Bloodied (or on a Tier 2 or 3): you can Evade 1 after the attack. "Moving around": hit and slip to the next flanking square (S3).
- **B. A cut that slows.** Strained target: it is Hindered (EoT). A debuff on the common attack.
- **C. A cut that marks the spot.** Tier 3: the next ally's attack on the target this round has 1 Boon. Teamwork back to the party.

### Needling Word (S4a, decided; Claude's draft of the card)

| | |
|---|---|
| Card | **Needling Word**, Scoundrel Feature, level 1 |
| Flavor | You find the sore spot (a debt, a dead brother, a bad knee) and lean on it. |
| Frequency, cost | At-will, 1 AP |
| Traits | Power, Strike, Scoundrel (no [Ranged]: S4d) |
| Distance, target | 5 sq.; one creature that can hear you |
| Attack | Power vs. Appeal (S4d) |
| Tier 1 | [R] 1d4! Ps. |
| Tier 2 | [R] 1d8! Ps; your next [Weapon] Action against the target this turn has 1 Boon. |
| Tier 3 | [R] 2d6! Ps; your next [Weapon] Action against the target this turn has 1 Boon. |
| Critical | [R] 1d10! Ps. |
| Strained (after the Tiers) | On a Tier 2 or 3, it has 2 Boons instead. |

The dice follow the two Power Basic attacks (Harrying Shot 1d4 / 1d8 / 1d12, Drawing Light 1d4 / 1d8 / 2d6; no [Mod], Lucas). **Its siblings, Claude's note:** the Basic Action **Feint** (Round, 1 AP, vs. Mind, no damage: 1 Boon on a Tier 2, 2 on a Tier 3) and **Demoralize** (Vulnerable: Boons for everyone) are the class's other Boon sources from the shared list; Needling Word is At-will and deals damage, Feint gives more Boons and none of its damage. The turn it makes: Needling Word (1 AP) then a Basic Attack flanking (Gang Up) with 2 or 3 Boons to keep or give up. [not priced: S5 prices the whole level 1 turn]

### The line on the Basic Attack (reopened: "I didnt like any of those, none really fit a scoundrel")

What a scoundrel does that the first three didn't: fights without honor, kicks a foe that is down, taunts, steals. **Three new ways, each with its Bloodied or Strained entry:**

- **A. Kick them while they're down (Claude's pick).** Bloodied or Strained (above the roll): Dirty Fighting works on this Action even if you have used it this turn. A second trade in a turn, only against a foe already hurt, which the engine's [R] dice help make Strained. No honor, a real decision (spend the turn's Boons on the first foe or the hurt one?), nothing new to track. [not priced: a second trade at 2 Boons is about +6]
- **B. A jeer that holds it.** Strained (after the Tiers): on a Tier 2 or 3, the target is Provoked by you (1 round). The social frontliner: a foe whose nerve is gone wants to answer the one mocking it, which is the playtest 25 problem (the Orcs went past everyone to the Archer). Defense through the attacker (S0c).
- **C. Light fingers.** Bloodied (after the Tiers): on a Tier 3, you take an item the target holds in one hand (not a Barehanded weapon) into your free hand, or knock it 1 square away. The thief; it needs the book's first rule for disarming (no word for it yet: the least ambiguity), and a free hand.

**The ones looked at and left, with the reason:** Prone on a Bloodied target (the Basic Action Trip already does it); Pressed (a Bane on its Strikes: weaker than B, which aims it); Dazed (AP loss on the common attack: too strong for At-will); Vulnerable (Demoralize's); Daunted of you (pushes the foe away from a frontliner); Hindered or Slowed (the first B, "didn't fit").

### The Engaged exception (Lucas, 2026-12-04: "This is the second action with that special entry, worth creating a trait just for that or is it ok for now?")

**Claude's answer: neither; drop [Ranged] from Needling Word** [proposed, to confirm]. Only Drawing Light has the entry today (the book and every card file checked). The Doomed comes from the [Ranged] trait (Chapter 3, "Ranged Combat While Engaged"), and a word is not a shot: Demoralize already targets a creature 5 squares away with no [Ranged] trait (Chapter 7: nothing makes a [Strike] Action need [Melee] or [Ranged]). Without [Ranged], Needling Word needs no Special, and it also loses [Ranged]'s 1 Field Bane against a creature Engaged with someone else, which a taunt should not take. Drawing Light (a cord of light, a real ranged effect) keeps its entry. **A trait is worth it at the third card that is truly [Ranged] and fine when Engaged** (a "Close" or "Point-blank" trait, Chapter 7); not before (rule 6: no new word while the book's words do the job).

The card with it: traits **Power, Strike, Scoundrel**; no Special line.

### Needling Word against Appeal (S4d, Claude's reading)

- **The fit:** Appeal is "presence, how others see you; charm, shame, a curse on your name" (Chapter 5, "The Four Attributes"): a taunt lands on that, not on the magic Ward Defense keeps out. A proud, admired foe shrugs it off; a brute rises to it. It also reads differently from the other two Power Basic attacks (both vs. Ward Defense), and the Attribute DCs were only used by the shared Basic Actions (Demoralize, Feint, Shove, Trip, Tumble).
- **The numbers at level 1** [judgment]: the Bestiary's creatures choose each Attribute from −1 to +3, usually +3 or +4 in all, so most Appeal DCs are 10 to 12 (the Goblin Sneak 10, the Wolf, the Grave Wisp 11, the Orc Warrior and the Ogre Chieftain 12) against Ward Defenses of 12 to 14 (the Standard's 13). At Power +1: vs. Ward Defense 13, a Tier 2 or 3 (the Boon) 65% and 4.9 damage; vs. Appeal DC 11, 78% and 5.5. **A little better at Stage 0: about +10% on the Boon, +0.5 damage**; no dice changed.
- **The risk to watch, at later Stages:** a PC's Power Modifier grows (to +4), a Ward Defense grows with the creature's Power Modifier, but an Attribute DC grows only by Stage increases (Chapter 5; Skills' "Saves and Stage increases"). Unless the Bestiary's higher-Stage creatures raise their Attributes (open: `bestiary-design.md`, "Not rebuilt yet: the numbers of Stages 1, 2 and 3 (their Attributes' range ...)"), an attack against an Attribute DC gets easier each Stage. To settle with Stage 1's numbers, not now.
- **Lucas's wider point ("we might have been underusing"):** other Actions could target an Attribute DC the same way (a Power attack vs. Body to knock back, vs. Mind for an illusion). Not taken up for other classes; noted here.

## S5: the Hallmark Actions (brief and pairing decided, S5a and S5b; the cards wait on Provoked's value)

Lucas: "an annoying foe [...] one that makes you agry, distracted." Two shapes of one role (rule 19: a pair differs in shape, not in role, the same size), each putting its debuff on Tier 3 (or 2 and 3) so keeping Boons buys it (S1's finding), each with a Bloodied or Strained line (S4b).

**Claude's pairing: Anger or Distraction.**
- **Anger (it wants you):** the foe's attention is dragged to the Scoundrel; it is Provoked by you, and its anger makes it careless against you. The frontline answer to playtest 25 (the Orcs went past everyone to the Archer).
- **Distraction (it loses its grip):** the foe stops watching the fight; it can't react, or can't use its best move, and its allies' plan falls apart. The party gains, not only the Scoundrel. A first use for the research's "which Actions" lever (`research/conditions-coverage.md`, candidate 1) if Lucas takes it.

**Every candidate the rules offer for an annoying foe, with Claude's reading:**

| Candidate (Chapter 8 and the rest) | Anger | Distraction | Note |
|---|---|---|---|
| Provoked (by you) | yes, the core | | its Actions against others take 1 Bane |
| Staggered (no Reactions) | | yes | allies move and cast past it freely |
| Pressed N (Pressure Banes on its Strikes) | | yes | weaker than Provoked, but against everyone |
| A Bane on its next attack against you | yes, its rider | | careless anger; it protects the Scoundrel (S0c) |
| Pulled toward you (forced movement) | yes | | it lunges at the one jeering |
| Dazed N (AP lost) | | possible | strong; Encounter-sized, not a Hallmark |
| "Which Actions" (not in the book) | | possible | needs the rule first (research candidate 1) |
| Vulnerable N | | | Demoralize's; Boons for everyone |
| Daunted of you | no | | it pushes the foe away from a frontliner |
| Hindered, Slowed, Immobilized | | | movement locks: off the brief ("didn't fit") |
| Prone, Grabbed | | | Trip's and a grab's; not "annoying" |
| Blinded, Half-Blinded | | possible | sand in the eyes; strong, a later card |
| Sickened | | | Saves only; off the brief |
| Guard, Boons for allies | | possible | a Distraction's rider: allies gain from its lapse |

### S5: the two Hallmark Actions (Claude's drafts, 2026-12-04)

Sized on the Paladin's Binding Light (Round, 2 or 3 AP: one weapon hit, a small [R] die, its condition on Tier 2 and 3, a 3 AP Version that does a different thing). Both are [Weapon] Actions, so Dirty Fighting works on them: keep the Boons for the Tier 3 condition, or give them up for [R] 1d4! Ps each (S1's choice, now with something to keep them for).

**Get Under Its Skin (Anger)**

| | |
|---|---|
| Flavor | You laugh at its best swing and cut it where it can see you coming, until it wants nothing but you. |
| Frequency, cost | Round, 2 or 3 AP |
| Traits | Arms, Melee, Strike, Weapon, Scoundrel |
| Distance, target | Weapon; one creature |
| Attack | Arms vs. Armor Defense |
| 2 AP: Tier 1 | [R] 1d6 Ps; Provoked 1 by you (1 round). |
| 2 AP: Tier 2 | [V] 1[W] + [Mod] + [R] 1d6 Ps; Provoked 2 by you (1 round). |
| 2 AP: Tier 3 | [V] 1[W] + [Mod] + [R] 1d10 Ps; Provoked 2 by you (Fading). |
| Strained (after the Tiers) | The Provoked's value is 1 higher (at most 3). |
| 3 AP | As the 2 AP Version, and its Provoked is Fading, 1 higher (at most 3): blind with anger. (S11a) |

**Cheap Distraction (Distraction)**

| | |
|---|---|
| Flavor | A feint at the eyes, a kicked bucket, a shout of its name from the wrong side: it looks, and the moment is gone. |
| Frequency, cost | Round, 2 or 3 AP |
| Traits | Arms, Melee, Strike, Weapon, Scoundrel |
| Distance, target | Weapon; one creature |
| Attack | Arms vs. Armor Defense |
| 2 AP: Tier 1 | [V] 1d4! + [Mod]. |
| 2 AP: Tier 2 | [V] 1[W] + 1[D] + [Mod]; Staggered (Reactions) (1 round). |
| 2 AP: Tier 3 | [V] 2[W] + [Mod]; Staggered (Reactions) and Dazed 1 (1 round). (S11c) |
| Bloodied (above the Tiers, S5e) | On a Tier 2, it is Dazed 1 too. (S11c) |
| 3 AP | As the 2 AP Version, and the target is Vulnerable 1 (1 round). (S11b) |

**Their damage** [judgment] (the placeholder Dagger, Arms +2, AD 13): Get Under Its Skin about 9.6 (part Resolve), Cheap Distraction about 10.2 (all Vigor).

**Analysis (Claude's, short; the full pricing with S6):**
- **The pair (rule 19):** one shape pulls the foe onto the Scoundrel (Anger: its Actions against anyone else take 1 to 3 Banes), the other dulls it for the whole party (Distraction: no Reactions, then no Round Actions: its big move is gone). Same size, same cost.
- **The engine's choice now has teeth:** the condition lives on Tier 3 (Provoked 3 Fading; Staggered and Stifled), so a Boon kept is a Tier 3 bought.
- **Prices** [not priced; judgment]: the weapon hit and its die match Binding Light; Provoked 2 to 3 and Staggered plus Stifled (Round) are judged near Immobilized (1 round), Binding Light's. Stifled (Round) against a creature whose best Action is a Round Action is the strongest line here; against one that only has At-will Actions it does nothing (as Immobilized against an archer).
- **Strained and Bloodied lines:** Anger deals Resolve and grows against a Strained foe; Distraction deals Vigor and grows against a Bloodied one: each card feeds its own line (S5d).
- **Rules touched:** Provoked with a value and Stifled (Chapter 8, with these cards); a card names two conditions on Distraction's Tier 3 (the archived budget's "at most one condition a card"; Claude's judgment that a pair of small locks is one effect).

### S5e applied to the two Hallmark Actions (Claude's evaluation, 2026-12-04)

**The numbers say the opposite of the reading in Lucas's message, and it matters for which card bends the rule.** Get Under Its Skin's main damage is **Vigor**, not Resolve: its Tier 2 is [V] 1[W] + [Mod] (the placeholder Dagger: about 7) against [R] 1d6 Ps (3.5); its Tier 3 [V] about 9 against [R] 1d10 (5.5). So:

| Card | Main damage | Its line | Under the rule |
|---|---|---|---|
| Get Under Its Skin | Vigor (about 7 of 10.5 on a Tier 2) | Strained | **normal:** it reads the threshold its main damage doesn't drive |
| Cheap Distraction | Vigor, all of it | Bloodied, after the Tiers | **the exception:** it feeds itself, in the same roll |

- **Get Under Its Skin needs no change.** If Lucas wants its psychic side to be its main damage (as his message reads it), the dice would swap ([V] [Mod] + [R] 2d6 Ps on a Tier 2), and its line would then have to become Bloodied, or be the Scoundrel's exception. Claude's pick: keep it as it is.
- **Cheap Distraction is the Scoundrel's exception, and it gets the careful look.** Its Bloodied line is after the Tiers, so a Tier 2 that makes the target Bloodied also Stifles it: a 2 AP card that would give Staggered and Stifled (Round), its Tier 3's whole effect, on a Tier 2. **Claude's change: move it above the Tiers** ("**Bloodied** (above the Tiers): on a Tier 2, it is Stifled (Round) too"). The target must already be Bloodied when the card is used: it still takes advantage of a hurt foe (the Scoundrel's mark), but it never feeds itself in one roll. The line adds Stifled (Round) to a Tier 2 once the foe is Bloodied [not measured: when a Standard creature crosses Bloodied is in the playtest logs, to count before pricing]; it never touches Tier 3, which already has it. Against S4e-style limits it needs none: it is one condition, once a round (the card is Round).
- **The engine's Psychic dice:** Dirty Fighting adds [R] to every Scoundrel [Weapon] card, so with Boons given up a Vigor card can make the target Strained too. This does not change a card's main damage under the rule (the engine is a Feature, not the card), but it is why the Scoundrel's Strained lines fire more than other classes'. Watched at playtest.

## S6: the Hallmark Reactions (brief decided, S6a; Claude's drafts)

### A new condition for the angry foe (decided: Riled, S6b; its wording S6c)

> **Riled** always has a value, such as **Riled 1**. Your Mind and Appeal are lower by that value, for everything they set.

(The first draft, kept as history: "Actions against your Mind DC or your Appeal DC gain that many Boons, and your Mind and Appeal Rolls take that many Banes.")

- **Why Boons and Banes, not a lower DC:** the book already lowers a creature by Boons (Vulnerable N: Boons on every Action against it) and a roll by Banes (Sickened N: Banes on Body and Instinct Saves); a moving DC would be a second way to say the same thing. Riled is Vulnerable narrowed to Mind and Appeal, plus Sickened's twin on the other two Attributes, in one condition (the twin the conditions research asked for: `rules-backlog.md`, "CONDITIONS").
- **What it feeds:** Needling Word (vs. Appeal), the shared Feint (vs. Mind) and Demoralize (vs. Appeal) gain the Boons; a Riled creature's own Feint, Demoralize and Mind or Appeal Saves take the Banes. Its Boons are unnamed, as Vulnerable's.
- **The name: Riled** (Lucas, 2026-12-04: "Riled is good").

### The two Reactions (Claude's drafts)

**Take the Opening** (the opening)

| | |
|---|---|
| Flavor | Your friend's blow turns it half around, and you are already in the gap it left. |
| Frequency, cost | Round, 1R |
| Traits | Arms, Melee, Strike, Weapon, Scoundrel |
| Trigger | An ally's [Strike] Action makes the target Bloodied or Strained. |
| Distance, target | Weapon; the triggering creature |
| Special | This Action has 1 Boon. (S10b) |
| Attack | Arms vs. Armor Defense |
| Tier 1 | [V] [Mod]. |
| Tier 2 | [V] 1[W]. |
| Tier 3 | [V] 1[W] + [Mod]. |

**Heckle** (the taunt as it acts)

| | |
|---|---|
| Flavor | You call out its mother, its master and its aim, just as it swings. |
| Frequency, cost | Round, 1R |
| Traits | Scoundrel |
| Interrupt | The target would use a Round or Encounter Action. |
| Distance, target | 5 squares; one creature that can hear you |
| Effect | That Action is Doomed against one of its targets, your choice, and the target is Riled 1 (1 round) (S6d). |

**Take the Opening's Effect line is gone (S1d):** Dirty Fighting is once per round now, and it already works on any [Weapon] Action, a Reaction included. The opening spends the round's one use: if you used it on your own turn, the opening goes without it. Holding it back for an ally's blow is now a choice on your turn.

**Is Heckle as good as Take the Opening? No (Lucas asked, 2026-12-04).** Priced at level 1 (Arms or Power +2; scratch odds with doubles and explosions):

| | Average a use | How |
|---|---|---|
| Take the Opening, Dirty Fighting spent | 4.7 [SIM-style odds] | Dagger vs. AD 13: Tier 1 28%, Tier 2 45%, Tier 3 27% |
| Take the Opening, 1 Boon given up | 7.7 | +[R] 1d4! Ps on every Tier |
| Take the Opening, 2 Boons given up | 10.7 | flanked by Gang Up and helped |
| Heckle as drafted | about 1.5 [judgment] | 1 Bane on a foe's +3 or +4 attack saves about 0.65 damage; a bigger Round or Encounter Action and its rider maybe twice that; Riled 1 for a round about 0.3 to 0.5 [judgment: it pays only if an ally rolls vs. Mind or Appeal, or the foe's Action is such a roll] |

Heckle fires more often (a foe with a Round Action uses it most rounds) [not measured], but not three times as often, and a trigger that fires every round is what rule 16 warns about. **Three ways to lift it:**
- **A. 2 Banes.** About 2.2 a use. Still the weaker card, and a cancelled Action is no fun to be on the other side of.
- **B. Damage instead of the Bane (Claude's pick).** "The target takes [R] 1d6! Ps and is Riled 1 (1 round)." About 4.6 a use (1d6! averages 4.2), level with Take the Opening without the engine. The Paladin's Rebuke is the same shape ([R] 1d6! Ho and Pressed 1). One main thing (the damage) and one rider (Riled), as a Reaction should be; and as an Interrupt, Riled lands before the Action, so a Mind or Appeal roll the foe is making takes its Bane anyway. The Psychic damage feeds Strained, which the kit reads.
- **C. Damage and the Bane, Riled dropped.** About 4.8; but three things in one Reaction, and the brief's "reduces their Mind and Appeal" would leave the card.

**More Banes or Doomed? (Lucas, 2026-12-04: "What about more banes? or doomed?")** Priced on a foe's +4 attack vs. AD 13 (Tier 2 8, Tier 3 12: 8.1 a use): 1 Bane saves 0.6, 2 Banes 1.3, 3 Banes 2.0, **Doomed 2.8** (its hit chance falls from 83% to 60%, its Tier 3 from 37% to 13%, and no Doubles). A Round or Encounter Action hits harder and carries a Tier 3 rider, so scale by about 1.5 [judgment]: 2 Banes about 2, 3 Banes about 3, **Doomed about 4.2**, plus Riled 1. Banes also cancel against the foe's Boons and meet the cap of 4; Doomed does neither. **Claude's pick changes to D: "That Action is Doomed, and the target is Riled 1 (1 round)."** About 4.5 to 5, level with Take the Opening; its worth grows with the size of the move it spoils (what "taunt them as they do something" asks), not with the Scoundrel's numbers; one main thing, one rider. On a Save Action it turns around: the targets' Saves are Favored (Chapter 1).

**Is D too strong? (S6d)** Against one target, D is level with the other classes' Reactions: Doomed saves about 2.8 on a +4 attack, about 4.2 on a bigger Round or Encounter Action [judgment ×1.5], plus Riled 1; Rebuke is [R] 1d6! (4.2) plus Pressed 1, Shield of Faith halves one [Strike] (about 4) plus Provoked, Take the Opening 4.7 to 7.7. Where it would be too strong: an Area or a Save Action with several targets, where Doomed would count against each (Chapter 1, Several Targets: each target has its own Doomed): three targets, about 12 [judgment]. Hence the guard, one target. Watched at playtest: it fires most rounds (a foe with a Round Action uses one each turn), where Take the Opening fires once or twice an encounter [not measured]; the Scoundrel has one Reaction a round, so it is Heckle by default and Take the Opening when it comes, which is the class norm (Rebuke and Shield of Faith fire as often).

**Analysis (Claude's, short):**
- **The triggers are rare on purpose (rule 16).** "An ally hits a creature near you" would fire most rounds; the moment a foe crosses Bloodied or Strained comes at most twice a creature, and the Scoundrel's whole kit reads those thresholds (S4b, S5e). Heckle answers the foe's big move (a Round or Encounter Action), not every swing. [not priced: the ruler's `reactions.md` measures movement triggers, not these; to count from the playtest logs]
- **One main thing, one rider (CLAUDE.md):** Take the Opening is an attack, its engine the round's one Dirty Fighting (S1d). Heckle is a Bane on the Action, its rider Riled 1; on a Save Action the Bane is turned around (Chapter 1: each Bane left gives every target 1 Boon on its Save).
- **The pair (rule 19):** one hits back for an ally, the other spoils the foe's turn; same cost, same frequency, different shape (an attack, a curse with no roll).
- **The threshold rule (S5e):** Take the Opening's trigger reads either threshold, made by an ally's damage, not its own: the normal rule's spirit (a card never feeds itself).
- **Heckle needs no Line of Effect by sight:** "can hear you" is its line, as Needling Word's.

## S7: the Escalation hook (decided 2026-12-04: Lucas's I, Swing and a Miss)

**The rule (Chapter 2, Escalation):** each class names one more event that, once an encounter, raises its Escalation by 1; gained at level 2. Taken: the Paladin's (an ally becomes Bloodied or goes Down, Kindled Wrath) and the Archer's (an enemy you have damaged goes Down, Thrill of the Kill); the Sorcerer has none yet. The Paladin's Decision 17 rule holds: an effect that only reads an event needs no range or Line of Effect unless it says so. Worth about a few points a fight [judgment]; it matters most for the Apex (level 4) and the dE cards, since levels 1 to 3 have no Escalation abilities now.

**Every candidate (each with its reason):**

| | The event | For | Against |
|---|---|---|---|
| **A** (Claude's pick) | **The bait taken:** a creature with a condition you gave it uses an Action whose targets include you. | The brief itself (S5a: the annoying foe that makes you angry); a frontliner that survives by debuffs is rewarded for drawing the blow; a choice for the GM: attack the Scoundrel (it escalates) or someone else (Provoked's Banes, Riled's lower DCs); every build has a source (Get Under Its Skin's Provoked, Cheap Distraction's Staggered, Heckle's Riled) | Fires early (round 1 or 2) [not measured]; the GM can refuse it, at a price |
| B | **A nerve broken:** a creature you have damaged becomes Strained. | The engine's [R] Psychic dice drive it (S1c); the class's threshold | The kit already reads Strained everywhere (Low Blow, Get Under Its Skin, Take the Opening): a fourth reward on the same moment |
| C | **It whiffs:** a creature's Action you Heckled gets a Tier 1. | Ties to Heckle's Doomed | Only for those who picked Heckle (Hallmarks are a choice of two); hangs on the dice |
| D | **Cornered:** you become Bloodied or Strained. | A scoundrel fights dirtiest when cornered | Rewards being hit for a class without high AD; near the Paladin's in feel |
| E | **The opening:** an ally makes a creature you threaten Bloodied or Strained. | Teamwork | Take the Opening's trigger; the Paladin's is ally-based already |
| F | **The jab lands:** your Action against Mind or Appeal gets a Tier 3. | The social side | Hangs on one roll; Needling Word or Feint only |
| G | An enemy you have damaged goes Down. | Simple | The Archer's |
| H | You give up Boons with Dirty Fighting for the first time. | The engine | No event: it fires in round 1 every fight, a flat +1 |

**A as a card (Claude's draft):**

> **Takes the Bait** · Scoundrel Feature · level 2
> *It knows it shouldn't. It comes for you anyway.*
> Once an encounter, when a creature with a condition you gave it uses an Action whose targets include you, your Escalation increases by 1.

- **"A condition you gave it":** any condition from your Action or Feature (Provoked by you, Riled, Staggered (X), Hindered...), not one an ally gave. Its targets include you as Provoked's own line reads (an area that catches you counts).
- **Heckle and A:** Heckle Interrupts the Action and gives Riled 1 first, so a Heckled Action against you fires the hook at once; once an encounter, so it costs nothing more.

### Lucas's candidate I (2026-12-04: "What about: A Strike action against you gets a T1?")

**I. It swings and misses:** a creature's [Strike] Action gets a Tier 1 against you. **Claude: take it over A. Decided ("Yes, good").**
- **How often** (scratch odds, two Strikes at the Scoundrel a round, AD 13): a foe at +4 gets a Tier 1 17% of the time: the hook has fired by the end of round 1 in 31% of fights, round 2 52%, round 3 67%; at +3, 40 / 63 / 78%; at +5, 23 / 41 / 55%. Heckle's Doomed lifts that Strike's Tier 1 to 40%.
- **For:** simpler than A (no "a condition you gave it" to track); every build; it is the class's survival through debuffs, made visible (Heckle's Doomed, Low Blow's and Get Under Its Skin's Banes make the misses); a frontliner is rewarded for standing where the blows come; fiction: the annoying foe that makes the enemy swing wild.
- **Against:** it hangs on the foe's dice: about a third of fights at +4 it hasn't fired by round 3 [not measured in play], where the Paladin's and the Archer's nearly always fire. Accepted: it is once an encounter and a few points [judgment].
- **Reading:** "against you" is the Tier against you (Chapter 1, Several Targets: each target has its own Tier), so an area Strike that misses you and hits an ally counts. Not a Save Action (not a roll against you; and a [Strike] Save Action's Tier is the target's Save).

> **Swing and a Miss** · Scoundrel Feature · level 2
> *It swings wild, and you are already laughing.*
> Once an encounter, when a creature's [Strike] Action gets a Tier 1 against you, your Escalation increases by 1.

## The level 1 price check (2026-12-04, run on Fable at Lucas's ask; the full report: `scoundrel-price-check.md`)

**Verdict: on budget, on the high side.** On one ruler (a build's round against its own plain PC's turn, ×100; prevention ×1.5 [judgment]): Get Under Its Skin + Take the Opening 140, Cheap Distraction + Take the Opening 150, the Heckle builds 152 and 163; the Paladin 128 to 142, the Archer 131 to 149. Every total ±10 at least. "A bit less raw damage" holds: 22 dealt a round against the Longsword Paladin's 28 to 30, level with the Archer's 21. Claude checked the claims it rests on: the Standard's +2 and its 2 AP Round Action of 15 / 23½ (Chapter 14), Flanking's Example 5 (an enemy-threatened flanker gains no Boon), Line of Effect "always" (Chapter 2: only "(no Line of Effect needed)" lifts it), and the Bandit Thug's deprecated "Low Blow".

**The findings, with Claude's pick for each (Lucas's answers: S10a to S10e):**
1. **Dirty Fighting has little choice in it:** a Boon given up is +3.0 damage, a Boon kept +0.5 to 0.6 and a little rider: giving up wins about 4 to 1 on every card. A: accept ("a die a Boon"). B: on each Hallmark, "If you gave up no Boons on this Action, its condition lasts 1 more round." **Pick: B**, so the tactical choice S1 was taken for is real.
2. **The Reactions run the other way from the record:** priced on the Standard's real numbers, Heckle keeps off about 6 a use and fires most rounds; Take the Opening deals 5.2 about once a fight, adding about nothing. **Pick: Take the Opening gains "This Action has 1 Boon"** (it also feeds Dirty Fighting); **Heckle stays, watched** (3 Banes, 4.0, is the step down if it must).
3. **Both 3 AP Versions are never worth the AP** (about 0.7 for an AP worth 5 or more). **Pick:** Get Under Its Skin: "the target's [Strike] Actions against you take 1 Bane (1 round)"; Cheap Distraction: "each ally's next attack against the target this round has 1 Boon".
4. **Cheap Distraction's Staggered (Round) is the hottest line** (30 to 40% of a Standard's turn; on a Bloodied foe it lands on 72% of rolls; nothing against a creature with no Round Action). **Pick: watch it at the playtest.** Wording: its Tier 2 writes "Staggered (Reactions)" (S5f).
5. **No card asks for a Light weapon:** with a Longsword a standing turn outdoes the Paladin's. **Pick:** Dirty Fighting says "with a Light weapon" (as Darting Blade does), as S2 meant.
6. **Gang Up and Example 5:** say whether it lifts "an enemy-threatened flanker gains no Boon" (about +5 on the index). **Pick: it doesn't** (the card reads Flanking's other rules as they are).
7. Needling Word then a Basic Attack makes the Basic Doomed (one At-will [Strike] count): the Boon belongs on the Hallmark. No fix.
8. ~~Strained lines seldom fire against a 25 / 25 creature in a mixed party.~~ **Withdrawn (S10e):** argued from one creature's split and one party; across the game's creatures and parties it says nothing.
9. **Heckle's and Needling Word's Line of Effect:** "can hear you" is an extra need, not an exemption: both need Line of Effect as usual (Claude's earlier note, "Heckle needs no Line of Effect by sight", was wrong). Heckle's Interrupt: "a Round or Encounter Action (not a Reaction)"; an Action with no roll gets only Riled.
10. **Stale numbers above** (kept as history): the Dagger Basic Attack is 7.5 (not 6.1), Take the Opening 5.2 (not 4.7), Heckle's Doomed about 6 on the Standard (not 2.8 to 4.2); the "1R Reaction 10 to 15" anchor is superseded by `book/reactions-design.md`.
11. ~~"Low Blow" is also a deprecated Bandit Thug card.~~ **Withdrawn (S10e):** the Bandit Thug doesn't exist anymore.

## The second price check, with Dirty Fighting C (2026-12-05, Fable; full report: `scoundrel-price-check-2.md`)

- **C itself is small:** a Boon on the round's Dirty Fighting Action is worth 3.6 damage (the die plus the +1 kept) against 3.0 before; about +3 on the index. Take the Opening's Boon adds about +4 to its builds (it now deals about 8.1 a use and pays for itself). A Charge Boon missed in the first check adds about +5 to every build under either engine.
- **The four builds (×1.5, ±10):** Get Under Its Skin + Take the Opening 147 (151 with Charge), + Heckle 155 (163); Cheap Distraction + Take the Opening 158 (162), + Heckle 167 (172). The Paladin 128 to 142, the Archer 131 to 149. A little over; the Heckle builds' excess is Heckle's.
- **Buying Boons with AP doesn't beat attacking** (Needling Word level with a Basic Attack, ahead or behind by the target's Appeal DC against its Armor Defense; Feint behind).
- **A party feeding Boons:** linear to the cap of 4 (index 136 with none, 213 with 4 every round). In damage the fully fed Scoundrel reaches a fed Longsword turn (40.7 against 41.7) and doesn't pass it. **A rule for later cards:** a Boon given to an ally is worth about 3.6 damage whenever a Scoundrel can take it.
- **Trims, priced (only if wanted):** a plain d4 (no explosion) takes back exactly what C added (−2 to −3); at most 3 dice cuts the fed ceiling 213 to 196, at most 2 to 179, costing nothing in ordinary play.
- **Claude's pick: keep C as decided.** It is +3 inside a ±10 ruler, and a fed Scoundrel stays at a fed heavy weapon's damage. If a later Boon-giving class makes it run away, "at most 3 dice" is the step (it keeps the stacking). Two wording points for the card: "you can" choose which [Weapon] Action carries it in the round; for an Action with several targets, each target's own Boons count and it takes its own dice (Chapter 1, Several Targets).
- **Unchanged:** the 3 AP Versions are still worth a little less than an AP (no fix proposed); Cheap Distraction's lock lands more often now that Boons are kept (Tier 3 27% with none, 49% with four), on the watch list.

**Dirty Fighting as C (the card, Claude's wording):**
> **Dirty Fighting** · Scoundrel Feature · Passive
> *You stop aiming for the clean hit and go for the eyes, the knee, the gap in the mail.*
> Once per round, when you use a [Weapon] Action with a Light weapon, you can make it deal [R] 1d4! Ps more for each Boon that counts on its roll (against each target, its own Boons).

## Fixes for the 3 AP Versions and Staggered (Round) (decided 2026-12-05: B, A, A; S11a to S11c)

The yardsticks: an AP otherwise deals about 5.1 (a Doomed Basic Attack, Dagger); rule 10 lets a 3 AP Version add at most half the 2 AP Version's worth (about 6 here); the Standard's turn deals about 17 (Chapter 14), its 2 AP Round Action 13.1 on average against AD 13 [computed]. The book's own 3 AP Versions: Smite adds a die and Afterglow (Vulnerable 1); Binding Light makes its Immobilized last until the target Breaks Free.

**Get Under Its Skin, 3 AP** (today: its [Strike] Actions against you take 1 Bane, about 1.5 to 2.0):
- **A (Claude's pick): add damage.** "As the 2 AP Version, it deals [R] 1d6! Ps more, and the target's [Strike] Actions against you take 1 Bane (1 round)." About 4.2 + 1.5 to 2.0 = about 6, at rule 10's limit; the die is Resolve, so the card's Strained line fires more. Smite's way.
- B: a longer anger. "As the 2 AP Version, and its Provoked is Fading, 1 higher (at most 3)." About 3 to 4 [judgment]: Banes on its attacks away from you for 2 or 3 rounds. Binding Light's way; no new number.
- C: Riled 1 as well. Too small: it only pays against Mind and Appeal rolls.

**Cheap Distraction, 3 AP** (today: each ally's next attack has 1 Boon, about 1.3):
- **A (Claude's pick): Vulnerable 1 (1 round).** "As the 2 AP Version, and the target is Vulnerable 1 (1 round)." Every Action against it has 1 Boon, yours included: your next turn's Dirty Fighting takes it (3.6) and each ally's attack gains about 0.6: about 5 [judgment]. Smite's Afterglow is the same rider; shorter to read than today's.
- B: add damage, 1[W] more. About 3 with a Dagger: too small, and the card's siblings already split damage from debuff.

**Staggered (Round)** (Tier 3, and Tier 2 on a Bloodied target; takes 30 to 40% of a Standard's turn, 6.1 to 9.6 [first price check], nothing against a creature with no Round Action; on a Bloodied target it lands 72% of the time):
- **A (Claude's pick): Dazed 1 instead.** Tier 3: "Staggered (Reactions) and Dazed 1 (1 round)"; the Bloodied line: "on a Tier 2, it is Dazed 1 too". Dazed takes 1 AP at once (from its next turn's AP when used off its turn): about a quarter of any creature's turn, about 4 against a Standard [judgment], the same against every creature (one with no Round Action, an Elite, a Boss), never a lock. Fiction: it loses a beat. Steady where Staggered (Round) swings between 0 and 10.
- B: Staggered (Round) on Tier 3 only; the Bloodied line goes. Keeps the lock, cuts how often it lands (27% with no Boon to 49% with four, not 72%); still 0 or 6 to 10.
- C: "its Round Actions take 2 Banes (1 round)". Saves about 2.7 on a Standard's Round Action [computed]; still nothing against a creature with no Round Action, and close to Heckle.

## Applied to the book (2026-12-05; Lucas: "Go for it")

Level 1 and level 2's hook are in the book as a trial: `rules-src/16-scoundrel.md` (its own document, `scoundrel.html`), the cards in `stage0/scoundrel.json`, the class trait in Chapter 7 and the Glossary. Chapter 8 has Provoked N, Staggered (X), Riled N and Winded N; Sickened left (its unique return is open). The cards that wrote Taunted or Staggered write Provoked 1 or Staggered (Reactions). Foundry waits for its pass (`foundry/foundry-backlog.md`, "THE SCOUNDREL AND THE NEW CONDITIONS").

