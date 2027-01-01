# E: creatures and Reactions, the current rules

> **Checked 2027-01-01: read `R2-check-E-F-G.md` beside this.** It corrects some lines below, and it wins.

Paths cut short: **B14** = `book/rules-src/14-bestiary.md` · **B2** = `book/rules-src/02-turns.md` · **B4**, **B7**, **B8**, **B10** = the chapters 04, 07, 08, 10 there · **BD** = `book/bestiary-design.md` · **RD** = `book/reactions-design.md` · **RB** = `book/rules-backlog.md` · **CC** = `book/class-charter.md` · **S0** = `book/cards/stage0/`. "For:" is creature unless a line says otherwise. Lines marked **(origin/pack-premades, not merged)** are newer than main. Every creature number is a playtest value (B14:354, B14:401): an anchor, never a law.

## 1. Current rules

### Frame, rank, level
- E1. Build from a rank's default: Minion, Grunt, Standard or Elite. Write a Boss for nobody: it isn't a rank yet. [book] (B14:72, B14:136; parked by Lucas 2026-11-25, BD:473)
- E2. Write the creature's own Actions; never copy a PC's card. Their weapon and armor give no number. [decision, book] (2026-11-25, BD:9; B14:4)
- E3. Never size a creature against today's classes or line-up; leave a margin for what any class adds. The margin has no number. [decision] (2026-11-26, BD:505, BD:531)
- E4. Level adds options (Actions, riders, Features), never a number on a roll, a Defense or a DC. [decision, book] (2026-11-25, BD:14; B14:146)
- E5. A rank never moves Defenses (13 / 13) or Modifiers (+2 / +2). Ratings may. [decision, book] (2026-11-25, BD:307; B14:81)
- E6. Defaults: Minion CV 30, 3 ticks, 3 AP; Grunt CV 50, Health 24, 3 AP; Standard CV 100, Health 50, 4 AP; Elite CV 200, Health 99, 4 AP. [book] (B14:74-79; ticks 2026-11-30, BD:982; Health 2026-11-28, BD:699)
- E7. Basic attack default, Tier 2 / Tier 3: Minion and Grunt 1d10 / 1 + 1d12; Standard and Elite 1 + 1d10! / 7 + 1d12!. [decision, book] (2026-11-28, BD:724; B14:76-79)
- E8. Reference for a 2 AP Round Action: Grunt 11½ / 18 to one or 5½ / 9½ to each of two; Standard 15 / 23½ or 11 / 17. A reference, not a shape the card must have. [book] (B14:111, B14:124; 2026-11-26, BD:511)
- E9. Give every Elite one Encounter Action of their own, worth about one extra turn (about 17 damage to Health, or the like in effect). The size is the rank's, the form the creature's. [decision, book] (2026-11-25, BD:440; B14:132)
- E10. Let enemies of one rank be worth different CVs. By ratings alone a Standard runs 60 to 140. [decision; the range is Claude's arithmetic] (2026-12-03, BD:1034-1036)

### Ratings, Health, Attributes, CV
- E11. Rate Health, damage, each Defense, each Modifier and Speed Low, Moderate or High; leave Moderate what the idea doesn't touch. [decision, book] (2026-12-01 and 12-03, BD:915, BD:1029; B14:150)
- E12. A step moves the CV: Health or damage ±12%, a Defense ±2%, a Modifier ±3%, Speed ±5%. Add the steps, then round to 5. [decision, book] (2026-12-03, BD:1029; B14:152-162)
- E13. Keep Speed from 3 to 8. Flying, climbing, burrowing and teleporting are Features. [decision, book] (2026-12-03, BD:1040; B14:163)
- E14. Damage Low or High moves the **average** of every damage line, riders included (×0.8, ×1.25). Any dice that land on the average are fine. [decision, book] (2026-12-03, BD:1020; B14:165)
- E15. Split Health between Vigor and Resolve as you like (no floor of a third: that is PCs only); then move a third of each, rounded down, into Grit, and print the three. [decision, book] (2026-12-04, RB:782; Grit 2026-12-31, RB:63; B14:141-143)
- E16. A Minion takes the other ratings only: no Health, no Grit. [book] (B14:143, B14:166)
- E17. Choose Attributes freely from −1 to +3 at no CV. At level 1 they usually add up to +3 or +4. [decision; the range is Claude's] (2026-12-04, BD:1050; B14:144)
- E18. Size, Steadiness, Reach and a point moved between the two Defenses are free. [book] (B14:162, B14:194, B14:323)
- E19. Resistance, Weakness and Immunity don't change the CV. Write the word first ("Resistance Fire 2"). [decision, book] (2026-12-01, BD:951; word order 2026-11-19, BD:391; B14:275)

### Role
- E20. Give one role or none. It is a job and a label, never preset numbers. [decision, book] (2026-12-01, BD:943; B14:175)
- E21. Write the job into the Actions: a Soldier's Reaction punishes moving; Artillery is ranged or an Area; a Controller's conditions come on a Save, so they land. [book; the Save part is the Priest's reason] (B14:186; BD:1085)

### Actions
- E22. Give two Basic attacks by default, 1 AP, At-will, on one shared count: one melee and one ranged, or one against each Defense. Two melee ones are allowed. [decision, book] (2026-11-25, BD:391; B14:244)
- E23. For each attack choose three things apart: the Defense attacked, the Modifier rolled, the pool damaged. [book] (B14:229-235)
- E24. Write damage whole: no [Mod], no [W]. [book] (B14:145; `book/rules-src/README.md:23`)
- E25. A Tier 1 deals nothing unless the card says so. Leaving it empty is fine for an enemy. [decision, book] (2026-11-25, BD:15; 2026-11-28, CC:38, rule 23; B14:223)
- E26. Any AP cost, any Frequency, any number of cards: the limit is the Action's power against the creature's others. [decision, book] (2026-11-26, BD:502-504; B14:258)
- E27. An [Area] that deals damage is an Encounter Action or costs 3 AP. A 2 AP Round Action hits one creature, or up to two. [decision, book] (2026-12-01, RB:848; B14:260)
- E28. Price an Area as hitting two creatures. If it will usually catch three or more, deal about two-thirds to each. [decision, book] (2026-12-01, BD:888-894; B14:262)
- E29. Give every creature an answer to the back line. [book] (B14:225; `book/core-rework.md:64`)
- E30. Write at least one Action that isn't just damage. Lucas: "NPCs need either more varied actions that arent just damage". [decision, as a direction] (2026-12-20, BD:1089)
- E31. Shape the dice from the Flavor and keep the average. Lean to a flat number plus dice; a flat number with a d4 is for a Minion's or a Grunt's small attack only. [book and guide] (B14:246; `book/dice-guide.md:101`)
- E32. Never write a damage line that is a flat number alone, except rarely. [book] (B14:224; 2026-11-25, BD:383)
- E33. No Critical row by default. Write one on a Basic attack if you want it; today every one prints 1d10!. Minions can crit. [decision] (2026-11-26, BD:503, BD:513)
- E34. Name a real Gear weapon for each armed creature. The first one written is the main hand; a second takes the off hand's Banes. An Action linked to a weapon needs it in hand. [decision, book] (2026-12-18 and 12-24, RB:554, RB:140; B14:238)
- E35. Name the armor for its material only. A bare hide takes Natural Armor (material), which is free. [decision; "free" is Claude's] (2026-12-18, RB:521-522; B14:198-204)
- E36. A Feature can lift the off hand's Banes at no cost when the attack was priced without them (the orc's Either Hand, a second Feature, CV 100 kept). [decision] (2026-12-31, origin/pack-premades, not merged: `rules-backlog.md`, "THE PREMADES, CHECKED")

### Spells on a creature
- E37. A creature's Affinity in a Path or School is the highest their spells write. Name a higher one only where no spell of theirs uses it: a spare Affinity allows Overcast. [book; the last part is Claude's] (B14:239; 2026-12-24, BD:1101-1102)
- E38. A caster without another line starts with 1 Surge and gains 1 a round; they have no Escalation. [book] (B10:100)
- E39. Small casters carry at most two spells (said of the Acolyte). A spell works by what anyone could have (Fire Resistance), never by a Tag; a Tag belongs on an ability. [decision] (2026-12-20, BD:1092-1093)

### What is free and what is priced
- E40. One Reaction and one Feature at the rank's size are free. Price the next ones. [decision, book] (2026-12-01, BD:947; B14:270)
- E41. X more damage in a fight multiplies the CV by √(1 + X ÷ the rank's: 7, 21, 26, 58). Y more Health by √(1 + Y ÷ their Health). [decision, book] (2026-12-01; numbers 2026-12-24, RB:261; B14:272-273)
- E42. A rider costs its worth times its chance to land (a Tier 3 about one in five). The table is a margin, not a target. [decision, book] (2026-12-01, BD:949; B14:281-298)
- E43. No cap on extras. [decision] (2026-12-03, BD:1041)

### The stat block
- E44. Write the Assess line (skill and DC 13, or 16 if rare; never by rank or level) and a Common knowledge line. [book] (B14:208-213). The magic skill is **Spellcraft**, not Arcana. [decision] (2026-12-31, origin/pack-premades, not merged)
- E45. Write Tags, and name allies by Tag ("a Goblin ally"). [decision, book] (2026-11-27, RD:557; B14:302)
- E46. The creature is "they" in every line; Flavor lines are free. [decision] (2026-12-26, `book/rules-src/README.md:29`)
- E47. An NPC has no Rally Points, never breaks and never surrenders by rule: Down, they die or fall Unconscious by Lethal and Nonlethal. [decision, book] (2026-12-31, RB:65; B4:73-77)

### Ticks, for whoever writes a card that hits Minions
- E48. An Action removes its Tier in ticks, only if that Tier deals damage; a Save turned over; damage with no Tier 1 tick; half damage half the ticks, rounded up. Each roll counts when an Action rolls twice. For: all. [book] (B14:92-98; 2026-12-26 review, RB:144-145)

### Any Reaction: whether to write one
- E49. No creature has a Reaction by default: design it. For: all. [decision, book] (B2:98; B14:266; `book/core-rework.md:91`)
- E50. No family is banned and no general cap exists; each card limits itself by Frequency and trigger. For: all. [decision] (2026-11-27, RD:15, RD:96)
- E51. Still, treat stopping a turn, and moving in the middle of one, as the costly kinds. Lucas: "Stopping someone else's turn was the most disrupting part, and the most disrupting were the ones that allowed to move as part of it." For: all. [decision, as a test] (2026-11-27, RD:11)
- E52. A caster class gives no Hallmark Reaction; its Reactions are spells. A martial class offers two and the player takes one. For: class. [decision, book] (`magic-design.md:172`; `05-characters.md:42-44`)
- E53. A Talent may add a new Reaction or a new trigger; it never changes a class's own Reaction. For: Talent. [decision] (`talents-design.md:227`, T9)
- E54. Armor gives no Reaction or button. For: item. [decision] (2026-12-14, RB:629)

### Any Reaction: cost and Frequency
- E55. Pay with AP: 1R costs 1 AP of the next turn (on your own turn, of this one). No Reaction Point. For: all. [decision, book] (2026-11-27, B2:96, B2:72)
- E56. So make 1R worth about 1 AP at its moment, about a Strike; for a creature, about one Basic attack. For: all. [decision: "now Reactions should be worth much closer to a normal AP"; the size is Claude's] (2026-11-27, RD:98; RD:45, RD:489)
- E57. Use 2R when it answers a whole big Action (Heckle went from 1R to 2R). For: all. [decision on one card] (`cards/scoundrel-redesign.md:91`, S13)
- E58. A Weapon Technique's Reaction takes the Techniques' band, 10 to 35% over a Basic Attack, measured against the Standard's Strikes. For: item. [decision] (2026-12-18, RB:534; `cards/technique-worth.md:23-25`)
- E59. Use 0R when AP is no real price (a Last Gasp) or the moment is rare. Its Frequency still limits it. For: all. [book for 0R; the reason is Claude's, accepted] (B2:94; RD:523, RD:550)
- E60. Always print a Frequency. Turn means once on each creature's turn; Round means once between your own turns. For: all. [book] (B2:352-356; B14:266)
- E61. Choose a trigger that doesn't fire most rounds. For: all. [guide] (CC:29, rule 16)
- E62. One main thing and at most one rider. For: all. [guide] (`.claude/rules/cards.md`, "Designing cards")

### Any Reaction: Interrupt or Trigger
- E63. Interrupt = before the moment ("would"). Trigger = after it. Every Interrupt resolves before any Trigger. For: all. [book] (B2:99-101)
- E64. Use only a moment from Chapter 2's table. If the table has none, the rule is written first. For: all. [book; CLAUDE.md on undefined words] (B2:120-138)
- E65. No Interrupt exists on a turn's start or end, a roll's result, or becoming Bloodied, Strained or Down; use a Trigger, or Interrupt the damage ("would take them Down"). For: all. [book] (B2:128-133)
- E66. To change a roll, answer the Action's **use** ("uses a [Strike] Action against the target"): AP paid, not rolled. "Would damage" comes after the roll and can't change it. For: all. [book; 2026-12-12, RB:682] (B2:99, B2:130)
- E67. Never write "after the Strike resolves" as a trigger; write "damages you". For: all. [decision] (2026-12-12, RB:681)
- E68. It disrupts only if the card says so. For: all. [book] (B2:166)
- E69. Damage that Guard and reductions take whole triggers nothing. Later damage (a Lingering, a zone) isn't the Action damaging. For: all. [decision, book] (2026-12-14, RB:675; B2:140-141)
- E70. Movement moments read only the creature's own Move Action, never Evade, Forced Movement or Reposition. "Within N" means a step that leaves a square within N. For: all. [decision, book] (2026-11-27, RD:356; B2:176, B2:202-207)
- E71. You react once to an Action, however many creatures it hits. A Move Action is one trigger. For: all. [book] (B2:103-104, B2:168)
- E72. Your own Action sets off your Reaction only if its Trigger says "On your turn, your...". For: all. [decision, book] (2026-12-31, RB:35; B2:94)
- E73. If the Effect starts with your own movement, it can't be used while Immobilized (or Prone, for an Evade). Put the movement in a Setup if it should be optional. For: all. [decision; the Immobilized part is Claude's] (RB:192; B2:269)
- E74. Print a Target line; the user needs Line of Effect to it and must perceive it and the triggering creature. No triggering creature, no use. For: all. [book] (B2:145-147)
- E75. A Reaction on its user's own fall is a Trigger with [Last Gasp]: it goes off by itself, and Staggered (Reactions) stops it. For: all. [decision, book] (2026-12-20, RB:419; B7:54-56)
- E76. A "When..." Feature goes off by itself and nothing stops it. Keep it for a death with no will behind it; it takes both free places, Reaction and Feature. [decision, book] (2026-12-20, BD:1096; B14:221, B14:270)
- E77. Don't restate a rule on the card ("with no AP"). For: all. [decision] (2026-11-27, RD:479)
- E78. A short effect given on the enemy's own turn must outlive it: EoT ends with that turn. Use "1 round" when it must reach the next one (Feed the Pyre was fixed for this). For: all. [decision on the card; B2:440] (2026-12-21, BD:1086)
- E79. In Foundry store the moment as `trigger: { moment, when }`, never a card-name check. For: all. [guide] (`.claude/rules/effects.md:27`)

## 2. Replaced: looks current but isn't

| The old rule | What replaced it | Where it still stands |
|---|---|---|
| A Minion has 2 ticks | 3 (2026-11-30, BD:982) | BD:38, `rules-src/README.md:23`, the goblin's record |
| Squads of up to 3 | 2 (2026-11-25, BD:397) | BD:40 |
| Minions have no Reactions | They can; paid in AP (BD:397, B14:363) | BD:48; `core-rework.md:135`, `:139`, `:168`; `magic-design.md:477-492` |
| Five ratings (Terrible to Extreme); roles as ready sets | Three ratings (2026-12-01); a role is a label | BD:32-33; the option text at BD:928 |
| A fast creature pays with a downside | Speed is a rating (2026-12-03) | BD:52 |
| CV 100 a PC is the normal fight | Score about 38: three Standards for four PCs (2026-12-01) | BD:259, BD:482, BD:536 |
| A Minion past one a PC counts 0.15 | Every Minion counts whole (2026-12-24) | RB:859 (marked), BD:900 (marked) |
| Other Actions are 2 AP and Round; "Special" | No default shape (2026-11-26) | BD:372-376, BD:483, the four records |
| A Standard must have one Special and one Reaction | No fixed number of cards (2026-11-25, BD:391) | BD:383 |
| Minor enemies' dice never explode | A die explodes where ! is written (2026-11-26) | BD:389, BD:406 |
| Neither pool under a third, for a creature | PCs only (2026-12-04, RB:782) | BD:601, `orc-warrior-redesign.md:168` |
| A Standard adds 42 damage in a fight, an Elite 85 | 26 and 58 (2026-12-24) | RB:856 |
| War Howl; Choking Smoke; Shriek and Scatter | Cleaving Arc; Censer Smoke; Goblin Shriek | BD and the records |
| A Reaction Point; a free 1R; Guard for unspent AP | AP regained at the end of the turn (2026-11-27) | RD's first tables; the four records; `magic-design.md:511` |
| A death effect is an Interrupt, or a Feature | A Last Gasp Trigger at 0R (2026-12-14, then 12-20) | RD:554; RB:418; BD:1091 ("its one free Feature") |
| Two Hallmark Reactions share a trigger | Set aside by Lucas (2026-11-27, RD:292); they differ in shape (CC rule 19) | RD:52; the archived charter |
| Opportunity Attack is set aside | A level 1 Combat Talent (`talents-party1.json:6`) | `rules-src/README.md:23` |

## 3. Contradictions

- **C1. Are Chapter 14's numbers usable?** `.claude/rules/bestiary.md` (2026-11-25): tables, CV steps and prices "are placeholders until replaced: never argue from one"; `rules-src/README.md:23`: ratings, roles and pricing "are open boxes". But all were decided 2026-12-01 to 12-24 (BD:817-1050). What depends on it: every creature built. Recommend: rewrite both lines as "playtest values, used as the reference". **Clear** (the December decisions).
- **C2. Encounter bands.** `HANDOFF.md:14` and `MASTER-PLAN.md:20` say the edges wait on playtests and the normal fight's line-up waits for Lucas. Decided 2026-12-01 (BD:804, BD:837) and printed (B14:20-25). **Clear.**
- **C3. NPC Dominant Damage at Down.** `HANDOFF.md:24` lists it as "not yet"; Lucas said no on 2026-12-31 (RB:65, RB:555). **Clear.**
- **C4. "Its Interrupt or Trigger is written about the target"** (B2:145; CC:29) against the cards. Bulwark, Shield of Faith and Snap Shot do it. Backhand, Slip Away, Rebuke and Not One Step write "an enemy ..." with Target "The triggering creature"; Shield the Faithful writes Target "The ally" and repeats its 2 squares in the Interrupt; Opportunity Attack writes "The triggering enemy". B2:157's own example is the second form. Recommend: allow two forms, "the target" when you pick one, "The triggering creature" when the moment does; fix Shield the Faithful to the first. **Lucas** (wording).
- **C5. "Every Reaction has a Target line"** (B2:145). Kindling has none (`bestiary.json:1234`, B14:413): it changes a square. Recommend: say "unless it affects only squares". **Lucas.**
- **C6. The Attributes guide (+3 or +4 in all)** against the live ones: Goblin Sneak +1, Grave Wisp +2, Ash Acolyte +2, Wolf +2 (said to be "a little under", B14:326); the Standards and Elites follow it. All four low ones are Minor enemies. Recommend: print the guide for Standard and Elite, and +1 or +2 for Minor enemies. **Lucas.**
- **C7. A second Feature is priced** (B14:270, B14:333), yet the orc gets Either Hand as a second one at no cost (2026-12-31, origin/pack-premades, not merged). Not a real clash if the guide says a Feature that only restores the priced number is worth 0. **Clear** (Lucas's ruling), but Chapter 14 doesn't say it.
- **C8. A part that waits until after the Action.** B2:99 allows "after the damage, they are Slid 1", and Bulwark of Faith uses it (`paladin.json:508`). Lucas asked to remove "after the Strike" from "the whole system" (RB:681), about Triggers. Bulwark is also the one old design left: its rebuild is open (RB:905). Recommend: keep B2:99 until Bulwark is rebuilt, and copy it in no new card. **Lucas.**
- **C9. Rare triggers.** CC rule 16 wants a trigger that doesn't fire most rounds. Rebuke (Turn, an enemy within 2 squares moves), Not One Step (Turn, the same, Reach 2) and Opportunity Attack (any step out of a threatened square) answer ordinary movement. Each was approved by Lucas; Rebuke was cut from 3 squares to 2 for it (2026-12-08, RB:719). Recommend: state the rule as "ask how often, and pay for it with Frequency, range or cost". **Lucas.**
- **C10. One main thing and one rider** against Interpose (`combat-talents.json:62`): Advance, swap, take the Action over, reduce it by 3. Recommend: let a guide name it as the exception (one idea in three steps), not a model. **Lucas.**
- **C11. Evidence that moved.** CC:14 (rule 3) sends a maker to `book/ruler/reactions.md` for how often triggers fire. The file is in `archive/ruler-old/legacy-2026-11/`, measured on old rules. Recommend: drop the pointer. **Clear** (the file is gone).
- **C12. Summons (overlap: magic).** B10:150 gives a summon "no Reactions", which stands as the summon's own rule; the reason in `magic-design.md:479` ("a Minion has none") doesn't. **Clear.**

**The live cards checked.** Followed by all eight creatures and the Wolf: printed Health sums and Grit, CV from ratings, Defenses and Modifiers, two Basic attacks, the Area rule, at most one Reaction each. The cards' body lines match Chapter 14's text. Followed by the live Reactions: a printed Frequency, a moment from the table.

**Live numbers off their reference, with no reason printed:**
- Hurled Goblin (B14:394) costs 2 AP and averages about 7 / 11, where the Standard's reference is 15 / 23½; the throw's placement is the rest of its price.
- Knife in the Back (B14:362) is a Grunt's Round Action on a Minion: the method gives CV 39. Lucas kept 30 and watches it (2026-12-01, BD:953).
- Feed the Pyre (B14:429) spends 1 AP for Daunted alone. By B14:281's Boon price that looks like less than a Basic attack [judgment]; Lucas approved it.

## 4. Gaps

- The Boss: turns, Health, protection from shutdown. Three proposals, none chosen (BD:444-473).
- Levels 2 and up: how many more Actions or Features, and their price (B14:190, BD:1041). Later Stages' Attributes, Saves and DCs (BD:1046).
- How many Reactions a fight can carry. Chapter 14 prices the second one on a creature; nobody limits how many different triggers the GM watches. Claude's proposal (one a creature, two a PC; RD:581) was never answered.
- A price for a Reaction that isn't damage: Provoked and Daunted for a round, a halved hit, a disrupted Action. B14:283's table has no Daunted, Pressed, Riled, Winded, Pushed or disrupted.
- How often each moment fires under today's rules: no current measure (C11).
- When an enemy's die explodes outside a Basic attack. Great Sweep is plain, Hurled Goblin and Sweep the Legs explode; no rule says why.
- Which traits a Reaction prints when its Effect deals damage or moves with no roll: Backhand, Feed the Pyre and Blood for Blood print none; Rebuke prints [Divine, Focus].
- A Feature the creature chooses to use ("After the wolf uses Bite, they can Evade 1", B14:347): Chapter 14 defines only the "When..." kind.
- The list of Tags (B7:157). The Grave Wisp has none, though their Common knowledge calls them dead.
- A "how it fights" line on the stat block: noted for later (BD:955); play moved one line-up from 19% to 51%.
- Climb is a shared creature Feature in `bestiary.json:874`, but Chapter 14 never lists it.
- Losing a weapon: disarming and breaking unwritten (B14:251).

## 5. Good examples

1. **The Wolf** (B14:304-350): the whole method, each step with its reason and its arithmetic. Start here.
2. **Backhand** (`bestiary.json:826`; RD:498-517): the same idea moved from mid-move to "ends their turn", so it keeps the ogre's character and leaves the PC's turn whole.
3. **Bulwark of Faith's Interrupt line only** (`paladin.json:508`): "An enemy's [Strike] Action would damage the target." Short, about the target, a table moment. Don't copy its Slide (C8).
4. **Dying Flare** (`bestiary.json:545`): a Last Gasp done right: Trigger, 0R, Encounter, an Area and a Save; players can Assess it and Stagger it.
5. **The Pyre Guard** (B14:433-444): a role written into cards. Ratings (Health High, damage Low), Reach 2 and a Reaction on movement all say Soldier, and the CV shows its sum.

## 6. Not read

- RD lines 125 to 486 (the Paladin's and Archer's batches): only lines naming Lucas, a decision or a rule.
- The four creature records: by grep and short parts; their numbers are all replaced.
- BD lines 112 to 163 (research summaries), and long lines cut at about 900 characters.
- RB: by grep for Reaction, Interrupt, Trigger, NPC, Minion, creature, with the sections those hit; the archived backlogs not at all.
- The playtest logs, the Foundry code (the NPC Builder included) and the archive, except card rules 20 to 35 and one path. `research/reactions.md` read in its takeaways only.
- origin/pack-premades: only the Chapter 14, `bestiary.json` and backlog diffs.
