# A. Principles, classes, Talents (gathered 2027-01-01)

> **Checked 2027-01-01: read `R1-check-A-C-D.md` beside this.** It corrects some lines below, and it wins.

Short paths: `charter` = book/class-charter.md; `creating` = book/cards/creating-features.md; `T-rec` = book/talents-design.md; `decided` = book/decided.md; `log` = book/rules-backlog.md; `ch5` = book/rules-src/05-characters.md; `cards.md` = .claude/rules/cards.md; `core` = book/core-rework.md; `scou` / `sorc` / `basic` = the book/cards/ `scoundrel-`, `sorcerer-` and `basic-attacks-redesign.md` records.

## 1. Current rules

### Principles for every card (For: all)
- **A1.** Judge worth against the Standard and everything the game will have; today's roster is only a margin. Ask "would this still hold with every creature and class?" before writing a finding. [decision] (2026-12-02, 12-05; CLAUDE.md:7, creating:58, cards.md:18)
- **A2.** Aim for fun, engaging, tactical, least ambiguity. If a card needs a word the rules don't define, write the rule. Combat only: Skill Talents and rules outside a fight stay loose. [decision] (2026-11-15, 12-03; CLAUDE.md:8; the loose half: book/skills-design.md:186)
- **A3.** Complex is fine, intuitive is required. Levels give options; only Stages change numbers. [decision, book] (T-rec:30, ch5:48)
- **A4.** No best button: several Round cards build a turn; one roll that hits several beats several rolls. [decision] (2026-11-16; charter:33) For: class, Talent.
- **A5.** A Round Action or a Reaction does one main thing and at most one rider. [decision] (2026-11-14; log:1124, cards.md:18) For: Action, Reaction. (An Encounter card's two riders: Claude's proposal, archived.)
- **A6.** An Action may have any number of Versions. A costlier one does a different thing first and may be slightly bigger; each AP past the first adds at most half the cheapest Version's worth in numbers. [decision] (2026-12-02; charter:23, cards.md:18) For: Action, Talent, spell.
- **A7.** No silent bonus, and nothing tracked across turns if "this turn" or "once a round" will do. [decision] (2026-11-15; charter:36) For: class, Talent. A class's own counter is allowed: A26.
- **A8.** No fake passives: a 0R or 0 AP card with no reason to wait or refuse is a passive in disguise. Give it a real cost or choice. [decision] (2026-12-25, 12-30: "we dont want 'fake passives'"; log:198-199, book/level2-review/README.md:33) For: Action, Reaction, Talent, item.
- **A9.** A cost of the class's range or role (Cover, Doomed while Engaged) is never erased free; a card lifts it for a price. [decision] (2026-11-16; charter:37; for Talents T14, A46)
- **A10.** Never shut a boss down: an effect that stops an enemy must not land often enough to lock a major one. Class cards may come closer than Talents, never all the way. [decision] (2026-11-20, 11-21; T-rec:243, book/bestiary-design.md:17) For: class, Talent, spell.
- **A11.** No ability removes the roll or its cost, or simply knows, senses or works. [decision T19] (2026-12-03; T-rec:341)
- **A12.** Nothing bypasses outside a fight: no use repeatable without limit, no lasting cost cleared by quick free tries. [decision T2] (2026-11-19; T-rec:187) For: class, Talent, spell, item.
- **A13.** A PC's combat Action does something on a Tier 1, except in a very specific case. A suggestion ("As a suggestion yeah"); an enemy's may be empty. [decision] (2026-11-28; charter:38)
- **A14.** A Tier 3 adds something beyond the weapon's bigger number. [decision] (charter:20)
- **A15.** The roll targets the Defense the fiction hits: Armor, Ward, or Body / Instinct / Mind / Appeal DC. Who rolls follows the trait ([Arms] or [Power]). [decision] (2026-12-04; creating:18-26) For: Action, Talent, spell.
- **A16.** Give cards Bloodied / Strained lines where they fit. Above the Tiers the target must already be so; after them it counts once the damage lands. [decision] (2026-12-04; creating:28, scou:60)
- **A17.** The line reads the state its own main damage does NOT drive: a [V] card reads Strained, an [R] card Bloodied. Exception: a class's own mark, only where Lucas says so (the Scoundrel), weighed "really really carefully". [decision] (2026-11-22, 12-04; basic:43, creating:47-56)
- **A18.** A line that raises a capped value must still improve the Tier 3; if not, lower the Tier 3 and pay it back elsewhere. [decision] (2026-12-04; creating:36-41)
- **A19.** A line that repeats a once-a-turn effect says how often and, where it fits, never twice on one creature. [decision] (2026-12-04; creating:32)
- **A20.** Average first, then a dice shape from the Flavor; never one ladder on several cards. [decision] (2026-12-31; cards.md:23, book/dice-guide.md:3) Numbers agent.
- **A21.** "When you use a Reaction / your Actions" is too broad: name a trait. [decision] (2026-11-15; book/cards/paladin-redesign.md:685) For: class, Talent, item.

### Classes: identity and level 1 (For: class)
- **A22.** Every class has the same overall power ("If each class has an overall power of 100, thats our margin"); never balance by copying another class's card or a pregen's seat. [decision] (2026-12-01; sorc:35)
- **A23.** The class fixes the role; Talents decide the style. [decision T3] (2026-11-19; T-rec:188)
- **A24.** The stat box: Attributes (two +1, to different ones), high / low Health, Rally, Speed Modifier, Modifiers +2 and +1, Defense points, and Magic for a caster. The player orders the Modifiers unless the class fixes them. [book] (ch5:95-99; rules-src/12-paladin.md:9-17, 21-witch.md:17)
- **A25.** Skill points: 3 at level 1 and 1 a raise; a skill monkey 5 and 2, maybe more Skill Talents. [decision K3; book says "your class may give more"] (2026-12-03; book/skills-design.md:72, rules-src/18-skills.md:50) See C10.
- **A26.** Give a class a mechanic of its own; it may have its own counter. "Classes need new mechanics to feel unique." [decision] (2026-12-01; creating:16, scou:109)
- **A27.** Shape of a weapon class: two Features, a line on the shared Basic Attack, a Power Basic attack, a Hallmark Action of 2, a Hallmark Reaction of 2, a Skill Talent. Seen on the Paladin, Archer, Scoundrel. [book by example; creating:11] The Basic Attack itself is shared. [decision] (2026-11-22; basic:66)
- **A28.** A Power Basic attack breaks the format: dice only, no [Mod], a rider of its own. [decision] (2026-11-22; basic:68)
- **A29.** A caster class gives no Hallmark Reaction (its Reactions are spells). [book, decision 136] (2026-12-01; ch5:44, book/magic-design.md:172). The Sorcerer also has no Power Basic attack. [decision S15] (sorc:41) The Witch has no Hallmark either; the Kineticist's Elemental Blast fills the Basic's place. [book by example]
- **A30.** The two cards of a pair differ in shape, not role, are the same size, and differ in damage too (pool, die or shape). [decision] (2026-11-16, 12-04; charter:34, creating:43)
- **A31.** Some teamwork even in a class that stands alone. [decision] (2026-11-16; charter:35)
- **A32.** Every Action a class gives carries the class's name as a trait. [book, T10] (rules-src/07-traits.md:32)
- **A33.** A class grants an Action directly, never through a Feature that only says "you gain X". [decision, 2026-11-14; now only in the archived charter, archive/old-notes/class-charter-top-2026-11-14.md, section 2 rule 7; live classes follow it]
- **A34.** One use of Escalation a class, each different ([E] the number, dE the die); casters use it as Surge. [guide from a decision] (2026-12-31; cards.md:22, log:16-22)
- **A35.** No Art and no Escalation Passive at level 1, and none as a class list. [decision] (2026-11-25, 12-03; log:973, creating:16)

### Classes: levels 2 to 4 (For: class)
- **A36.** Level 2 gives the hook, a Combat Talent and one extra that fits the class: a Skill Talent (Paladin, Archer, Scoundrel), an Out-of-Combat Spell (Sorcerer, Witch, Kineticist), a third Fundamental (Weaponmaster). [book; the extra Skill Talent allowed by Lucas's "Ok"] (2026-12-30; the class pages' level tables, T-rec:340)
- **A37.** The hook: one event that, once an encounter, raises Escalation by 1; at 6 it does nothing and isn't used up. [book] (2026-12-30; rules-src/02-turns.md:463-464)
- **A38.** Write the hook on a moment the whole table sees, after the event resolves: not at a choice, not a watch over every enemy roll. [Claude's, from the review fixes Lucas applied] (2026-12-30; book/level2-review/7-classes.md finding 7, log:78)
- **A39.** A raise also gives 1 Surge. A class with no card that reads Escalation gets little from it: give it one. [book; decision for the Scoundrel and Weaponmaster] (2026-12-31; rules-src/10-magic.md, Surge; log:97)
- **A40.** Level 3 holds a Skill Talent, an Art (levels 3, 7, 11, 15), a skill point, and Zeniths can start here. [decisions, no list written] (2026-12-03, 12-28; rules-src/18-skills.md:50-55, 02-turns.md:376, log:726)
- **A41.** Zenith uses are set by each class's level list. No level 1 card becomes a Zenith. [decision] (2026-12-28; log:726)
- **A42.** Level 4: the Apex (Escalation 6), two class upgrades, a Talent, Stage 1's numbers. Upgrades come two at a time at 4, 8, 12 and change the class's own cards; some cost Surge. [decision T18] (2026-12-03; T-rec:340; out of the book until written: rules-src/set-aside/core-later-levels.md)

### The class page (For: class)
- **A43.** Page text says what kind of choice each section is, never what one card does. [decision] (2026-12-19: "Dont explain each action"; log:434) See C4.
- **A44.** Every choice opens "**Choose one.** *Quick build: X.*" A Basic Attack line is written as text under Basic Attacks, not as a card. [book] (2026-12-22; rules-src/12-paladin.md:38-46, log:351)
- **A45.** Core chapters name no class and no class card. [decision] (2026-12-23; log:335)

### Combat Talents (For: Talent)
- **A46.** A Talent adds a verb, changes a rule or lifts a limit; never a bare number. A penalty is lifted or a cost lowered only by an Action with AP and a Frequency; passive lifted limits are fine. An attack Talent is a Strike. [decision T1, T14] (2026-11-19, 11-20; T-rec:186, 252)
- **A47.** Anyone can take any Talent; none is written for one class. [decision T3, T15] (T-rec:188, 264; ch5:57)
- **A48.** A Talent never changes or replaces a class's own card, and never does what one already does ("Near is fine, overlap no"). Class cards keyed on a trait do reach Talents. [decision T9, T10, T14] (T-rec:227-228, 252)
- **A49.** A trait Talents key on must have more than one source. [Claude's guard, taken with T10] (T-rec:228)
- **A50.** A combat Talent may have uses outside a fight under A12. A Skill Talent gives nothing usable in an encounter. [decision T2] (T-rec:187)
- **A51.** One size of pick. Up to three ranks; a rank is a pick, worth one alone, never a bigger number; ranks branch into up to three. Not every Talent needs ranks. [decision T4, T11-T13] (T-rec:189, 238-240)
- **A52.** It may require a minimum Stage and the trait or thing it works on; never another Talent, except its own ranks. [decision T5] (T-rec:190)
- **A53.** Not the obvious pick of its Stage; compare it with what else the pick could buy. [decision T6] (T-rec:191, 270)
- **A54.** Talents may be wide: new Reactions, new triggers, new specialties; no memory limit. It may do what a spell does ("more innovative, bend rules, be unique"); each new thing gets its rule. [decision T9 and 2026-11-20] (T-rec:227, 316)
- **A55.** Test against three traps: permission (anyone should be able to try it), tax (keeps a number usable), competition (combat against non-combat in one slot). [decision] (2026-11-19; T-rec:20-26)
- **A56.** Basic Action or Talent: take T22's five questions in order. Everyone could try it, or would take it: Basic. A surer, wider or stranger form, or a style: Talent. [decision T22] (2026-12-25; T-rec:344)
- **A57.** It may change a Basic Action's reach, targets, duration or moment, never its roll, damage or Defense. [decision T21] (2026-12-25; T-rec:343)
- **A58.** Floors too: a rare trigger (a Critical, about 4%) can't carry a pick; don't stack discounts (rare trigger, Tier 3 only, Minor only). Use "threatened" where a Long weapon should work. [lessons; the floor is Claude's reading Lucas agreed with] (2026-11-20; T-rec:244-246, 266-271)
- **A59.** It may cost Surge from level 2. [decision] (2026-12-30; T-rec:340, ch5:61)
- **A60.** Write the category on the card; file it in one of the six groups: Melee, Ranged, Defense, Tactics, Magic, Domain. A group is a place to look, not a cage. [decision T20; groups: book] (2026-12-19, 12-29; T-rec:342, rules-src/22-talents.md:13-59) See C6.
- **A61.** Price each pick about +6 points a turn over the best other use of the same AP (a Weapon Attack = 25). [placeholder, Lucas: "As a placeholder yes."] (2026-11-20; T-rec:314, re-anchored 318) An anchor, not a rule.
- **A62.** One pick at each even level; a class can add one. No change after picking. [decision T6, 2026-12-21] (T-rec:191, 41; ch5:57)

### Working with Lucas (For: all)
- **A63.** His brief first, in his words, with a table of its lines against the cards. Then research, then one decision at a time. [decision] (charter:12, cards.md:18)
- **A64.** A record and a reading page a class, with "What I need from you now" on top; update both at every decision. [decision] (charter:13)
- **A65.** A structural choice is offered three ways. A card's choices list every candidate the rules offer, the rejected ones with reasons; a bad price is shown, never a reason to leave one out. [decision] (2026-11-14; charter:15, cards.md:18)
- **A66.** When he asks about a mechanic: rules and book/research/ first, the web only for what they lack. Put the argument in the message, not behind a file name. [decision] (2026-11-14; charter:14, cards.md:18)
- **A67.** Each drafted card gets the analysis format: lines priced and tagged [SIM] / [Lucas] / [judgment] / [not priced], a total, then the decision it gives, siblings, table feel. [decision] (2026-11-14; cards.md:18, book/cards/paladin-analyses.md)
- **A68.** "Proposed" means yes. Nothing enters the book until he says so; then the book first, Foundry after. [decision] (charter:16, CLAUDE.md:20)
- **A69.** Few at once; calibrate one first as the reference. [Claude's reading, Lucas: "Yeah"] (2026-11-20; T-rec:266-273)
- **A70.** Number card and branch lists Talent.Branch.Rank. [decision] (2026-11-20; T-rec:275)
- **A71.** Lucas doesn't write Flavor: the maker writes it, as what is done and seen. [decision] (CLAUDE.md:24, charter:30)
- **A72.** Run book/research/ai-writing-signs.md on all text; log the change and tick its open item in the same commit; list assumptions at the end. [decision] (CLAUDE.md, How to work)

### The charter's 23 rules against today's book

| Rule | Verdict |
|---|---|
| 1 | Method holds; its list (Arts, the Escalation ladder, Encounter Picks) is dead: R1 |
| 2-5 | Hold (A63-A68) |
| 6, 8, 13, 14, 15 | Hold (wording agent) |
| 7 | Holds; three live Talents break it: C2. Its Art exception is dead |
| 9 | Half: [Basic] attacks, Trip and Shove do have Critical rows now (rules-src/01-roll.md:45) |
| 10 | Holds as changed 2026-12-02 |
| 11 | Moot: no Escalation Passives. A gate is "Escalation N" on the bar |
| 12 | Too narrow: R4 |
| 16 | Holds: every card with an R cost has a Target. Some write "The triggering enemy" and not "the target" (creatures agent) |
| 17-22 | Hold |
| 23 | Holds as a suggestion; four live Talents have an empty Tier 1: C3 |

## 2. Replaced: looks current but isn't
- **R1.** Class Arts, Escalation Passives and Encounter Picks as class slots. Cut 2026-11-25 and 2026-12-03; level 2's own row since 2026-12-30 has no Pick. Still at charter:12, creating:12, rules-src/README.md:27.
- **R2.** creating:7-14, the level table "from the book's three classes". There are seven, level 2 differs (A36), level 3 lacks the Art and Zenith (A40), level 4 lacks the Talent.
- **R3.** creating:26 "Proposed: Harrying Shot vs. Instinct". Applied 2026-12-15 (log:761).
- **R4.** "Durations are EoT or rounds only" (charter:25). The book also has EoE, Fading, Toggle, "while woven / sustained", "until the target Breaks Free" (rules-src/02-turns.md:427-449, .claude/rules/book.md). What stays dead: "until your next turn", "save ends".
- **R5.** An Action has at most two Versions (log:1124). Replaced 2026-12-02 (A6).
- **R6.** "Nothing new to track" for a class. Removed 2026-12-01 (A26).
- **R7.** T8, free retraining in Stage 0 (T-rec:226). Replaced 2026-12-21: no changing after picking (T-rec:41).
- **R8.** A lower cost never allowed in a Talent (2026-11-19; T-rec:211). Revised by T14 the next day.
- **R9.** T15 "for the two current classes only" (T-rec:264, decided:76). The level 2 set of 2026-12-29 serves all seven. Its "open to anyone" half stands.
- **R10.** Martial Surge only from level 4 (T18 as first written). Amended 2026-12-30.
- **R11.** Talent groups removed, only Skill sure to exist (2026-11-30; T-rec:322). Six groups are in the book.
- **R12.** "Every slot is empty", "a Stage Talent at level 4" (T-rec:38), "Nothing here is decided" (T-rec:5). History.
- **R13.** A separate Reaction AP, and Guard for unspent AP, in older records: changed 2026-11-27 (log:888-891).
- **R14.** core:112 (H9) says the boss rule isn't a class rule yet. Answered 2026-11-21 (book/bestiary-design.md:17).
- **R15.** rules-src/README.md:27: headings "Level 1: Features", one line per option before the cards. The pages use neither; the per-option lines went on 2026-12-19 (log:434).
- **R16.** T18's "the levels between give one pick each", and the Glossary's "Skill Talent: a Talent of the odd levels" (09-glossary.md:246). A class can add one (ch5:57).

## 3. Contradictions
- **C1. Five live lines read the state their own damage drives (against A17).** Fire Bolt, Earth Uppercut, Elemental Blast (Earth): [V] with Bloodied. Mind Needle: [R] with Strained. The Weaponmaster's Basic Attack: Bloodied (19-weaponmaster.md:43). Against creating:47-56 (2026-12-04), whose only exception is the Scoundrel. Depends: every new attack card, and the Bloodied / Strained trial (log:62-67). Recommend: keep the rule, settle the five with the trial's card pass. **Lucas** (fix, or name them exceptions).
- **C2. Tier 3 equal to Tier 2.** Footwork Lure, Rime Strike (Weapon mode), Ricochet against charter:20; the review saw it (level2-review/6-combat-talents.md finding 9). Recommend: a Talent follows A14; each of the three gets one small thing. **Lucas.**
- **C3. Empty Tier 1.** Footwork Lure, Rime Strike, Ricochet ("0."), Goading Mark ("No effect.") against charter:38, a suggestion. Recommend: new Talents deal something; the review already fixed Tempest Strike's. **Lucas** (is a 1 AP Talent a "very specific case"?).
- **C4. Class pages explain cards again.** 12-paladin.md:32 "[[Judge]] marks a priority foe...", 13-archer.md:36, 16-scoundrel.md:36, and the paragraphs under the stat boxes, against "Dont explain each action" (2026-12-19; log:434). They entered with commit 1135a6bf6 (2026-12-30); I found no decision for them. Recommend: cut the card summaries. **Lucas.**
- **C5. An Escalation 3 ability at level 2.** log:976, core:80 and MASTER-PLAN.md:29 still plan it. The 2026-12-28 Zenith decision keeps "level 2 for Combat Talents" (log:726) and the book has none. **Clear:** the later one wins; the old lines should be closed.
- **C6. The six groups have no T decision.** Lucas called groups open (T-rec:322, 2026-11-30); the book prints six. The review said "Keep" and noted no record. Recommend: log them as T23. **Lucas** (one yes).
- **C7. What happens to the old Encounter Picks.** Five cards (Bulwark of Faith, Consecrated Ground, Word of Radiance, Volley, Covering Fire) sit at level 2 in paladin.json and archer.json; no chapter shows them, and log:726 rules out only level 1 cards as Zeniths. Recommend: move them out as text, reuse ideas for level 3 Zeniths. **Lucas.** Until then don't learn from them.
- **C8. A Talent as a door or as the Action.** core:107 (H4, built) says a Talent can be just an Action, with Rime Strike as the case; the live files use a Passive, "You gain the Action Rime Strike" (talents-pt.json, and Storm and Hearth Domain). Recommend: one Action = the Talent is the Action; a door only when it gives two or more, or has branches. **Lucas.**
- **C9. The Weaponmaster doesn't have the class shape.** No Hallmarks, no Power Basic attack, all Passives on Basic Actions (19-weaponmaster.md). Its record (2026-12-30) proposes a remake; nothing decided, and Lucas kept the six Fundamentals at level 2. ch5:39 says only "some classes" give Hallmarks, so no rule is broken. Recommend: don't teach from it. **Lucas** (the record waits).
- **C10. The Scoundrel's 5 skill points aren't in the book.** Decided 2026-12-04 (scou:56); 16-scoundrel.md has no skill point line, and no class page does. **Clear:** add the line, and give the stat box a "Skill points" row when it isn't 3.
- **C11. Take Aim is a named fake passive** (log:199) and still 0 AP, one of the four reference Talents. Its pass waits for the playtests. Recommend: don't use it as a model. **Clear** (A8), its new text is Lucas's.
- **C12. Talent level in the data.** The first eight cards (talents-pt, talents-party1) say level 1, the newer ones level 2; the first slot is level 2 (ch5:57). Recommend: level 2. **Clear** unless level 1 was meant for playtests.
- **C13. Leftover data.** Combat Hallmark and Fundamentals are in fighter.json and not on the page; Combat Hallmark also lowers a cost by a daily choice, against T14's spirit. Sworn Blade, Steady Draw and Low Blow are data whose text the page prints itself: two places to change. **Clear:** say it in the guide.
- Overlap, in one line: magic decision 27 opens a Path and a School, Arcane Initiate opens one (magic agent).

## 4. Gaps
- **G1. No level 1 load budget.** Lucas's direction (4), a stated count of decisions and Encounter uses a PC has, is open (log:632). Measured 2026-12-14: 6 to 8 decisions at level 1. Nobody has recounted with level 2's hook, Talent and Surge.
- **G2. No rule for the complexity stars.** Five-star ratings (Low / Moderate / High) are on every page since 2026-12-30; nothing says what earns a star.
- **G3. No rule for a class's numbers.** Health runs 24 / 12 to 30 / 15, Rally 5 to 7, Defense points 1 to 3, with no written way to trade them.
- **G4. Which classes count as casters.** The Kineticist has spells, no Hallmark and no sentence saying why; the others say "As a caster class".
- **G5. A class's power target is a slogan** (100 each), with no current way to measure a whole class: the archived 130 / 140 / 150 was for another game state. Numbers agent.
- **G6. No rule for the level 2 extra:** how much combat power it may hold. The Weaponmaster's is the only one used in a fight.
- **G7. No list of hook events used,** or test of how often one should fire. The review put Coven's Due's old text near certain and had it narrowed; no target rate is written.
- **G8. Talents and Surge.** The review found 1 Surge costs a martial nothing in Stage 0 (Claude's count). No rule says when a Talent should print it.
- **G9. No Talent template:** the order of a door and its cards, how ranks and branches are drawn (T11), how an unwritten rank is shown. No ranked Talent is live.
- **G10. A way into [Divine]** for non-Paladins (decided:102, asked) is partly answered by the Domains, never closed.
- **G11. No class upgrade, Apex, Zenith or Art is written,** so nothing above level 2 can be taught by example.
- **G12. Pairs:** nothing says how the Hallmark Reactions should relate (the "share a trigger, differ by the rider" rule was archived, and live pairs don't follow it).

## 5. Good examples
1. **Scoundrel record, S1 to S14** (scou:51-93): brief to finished class, prices that changed cards, findings withdrawn for arguing from today's roster.
2. **Get Under Its Skin and Cheap Distraction** (scoundrel.json): a pair with different damage, different control, room above Tier 3, and 3 AP Versions that add a different thing.
3. **Swing and a Miss** (scoundrel.json): a hook on a moment the table sees, in the class's voice, still worth something at Escalation 6.
4. **Drawing Light** (paladin.json): a Power Basic attack: dice only, its own rider, a Bloodied line that [R] damage doesn't drive, no empty Tier.
5. **Cleave Through** (combat-talents.json): a Talent that is a verb, open to any melee build, a visible trigger, a limit of once a round.

## 6. Not read
- The Paladin, Archer, Sorcerer and Scoundrel records were searched for general rules, not read whole; the Kineticist's Air Gate drafts, the playtests and the progression map page not at all.
- T-rec's long rows were cut at about 1,100 characters in sections 7 and 8; talents-batch, first-pass and second-pass were not opened (history).
- rules-backlog beyond line 941 by search only.
- Level 2 reviews: only 6, 7 and the README read.
- Spell, folk, gear and creature cards only by a script for the Bloodied / Strained and Reaction Target checks.
