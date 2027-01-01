# G. The mistakes made when cards were written

> **Checked 2027-01-01: read `R2-check-E-F-G.md` beside this.** It corrects some lines below, and it wins.

Gathered 2027-01-01. Nothing was changed outside this file. Parts 1 and 4 hold Claude's sorting and questions: proposals, not rules.

**Short paths** (all under `book/`): **L1** to **L9** = the numbered reports in `level2-review/`; **A11** = `audit-2026-11-25/findings.json` and **A12** = `audit-2026-12-27/merged.json`, cited by finding id; **RB** = `rules-backlog.md`; **AR, PA, SC, PI, SW, WM** = `cards/` archer-, paladin-, scoundrel-, picks-, swords-, weaponmaster-`redesign.md`; **TF** = `cards/talents-first-pass.md`; **TB** = `cards/talents-batch.md`; **TD** = `talents-design.md`; **SK** = `skills-design.md`.

## What was counted, what was sampled

- **Counted: 173 findings**, each given one main type by Claude: 42 on card files in A11 (of 282), 39 on cards and played situations in A12 (C1, C2, P1; of 149), and 92 in the nine Level 2 reports (polish lists, test lists and one repeat left out). Many fit two types, so read a count as a rough size.
- **Some of the 92 are on rules, not on a card.** They are kept because the rule was written for the cards of that batch.
- **Sampled: the "+n" in the table.** Cases found by searching the class, weapon, Talent and creature records, the playtests and RB. A minimum, never a full count. Value mistakes (too weak, too strong, too similar) live mostly there, because the audits looked for wording and rules faults (A12 was told to leave numbers to play).
- **Git log:** the clone holds only 208 commits, from 2026-12-26 on. No count comes from it.
- The whole audits, for scale: A11's 243 book findings hold 60 two-readings, 37 repeats, 32 notes to the writer and 25 contradictions; A12's 149 hold 46, 32 contradictions, 29 missing rules and 21 of Foundry against the book.

## 1. The types, most frequent first

"Who": S = a script, R = the Ruler, C = a careful reader, P = only play.

| # | Mistake | Cases | Real cases | The question that catches it | Who |
|---|---|---|---|---|---|
| 1 | **Two readings**: whose turn, which creature, before or after the roll | 61 +3 | Briar Snare, "the first time in a turn-cycle a creature tries to leave": each creature, or one in all? (L5:57). Dirty Fighting never said if it is chosen before or after the roll; now after the roll, before its damage (SC:92) | Can two players read any sentence two ways: who, whose turn, which moment, which Tier? | C |
| 2 | **Too weak** for its cost | 4 +17 | Mirror Flicker let the enemy pick the square, so its Tier 1 did little; now the caster picks (L5:22, RB:80). Five Techniques dealt less than a plain Basic Attack; raised (`cards/technique-worth.md:7`) | Is it worth more than the best other use of the same AP, in the situation it is for? | R, then P |
| 3 | **Dead line or empty choice**: a Tier, stretch, Version or pick that does nothing | 14 +5 | Tempest Strike's Weapon Tier 1 was 1[D], which is 0; now a die of its own (L6:24). Get Under Its Skin's Strained line added nothing on a Tier 3, already at the cap; Tier 3 lowered (SC:67) | For each Tier, line, Version and pick: when does it change something? On the best roll too? | S, R, C |
| 4 | **Two texts disagree** | 18 | Chapter 12 was a counted procedure, Chapter 11 says there is none; Site Turns left (L8:23, RB:75). Shove and Trip write "Size", Haul and Relocate "SR", for one limit (A11 B2-039) | Does any chapter, class table or sibling card say this differently? | C |
| 5 | **Too strong**: free, a lock, or a loophole | 8 +10 | Veil Wall could be placed on creatures: Hidden with no Save; now unoccupied squares (L4:38). Borrowed Pace: fall Prone yourself and trip a boss (`level2-review/why-gemini-changed-it.md:118`) | What does it do on a boss, every round, outside a fight, or used on yourself or an ally? | R, C, P |
| 6 | **Breaks a core rule**, or has a wrong or undefined word or trait | 13 +2 | Backhand answers the end of a turn, which is no Action, so it can't be used (A12 C2-002). Interpose ended two creatures in one square; now a swap (L6:32, RB:81) | Walked through step by step, does each step obey Chapters 1 to 3 and 7? Is each bracketed word defined? | S (words), C |
| 7 | **Book and Foundry differ**, or one card is kept in two files | 14 | 21 new spells could be learned with no Foundry data (L9:18). Crooked Step did something else in Foundry than on its card (L3:29) | Does the Foundry text and data do what the card says, and is there one source? | S in part, C |
| 8 | **The rule the card needs isn't written** | 13 | Stone Slab and Ice Pillar raise the same kind of object; only one says how it is hit (A12 C1-016). Counter had no answer when you don't know the spell (L2:11) | Which rule answers each thing this card makes: an object, a second push, a failed condition? | C, P |
| 9 | **Noise**: a repeated rule, or a note to the writer | 9 | The Evade card gave Chapter 3's rule twice (A11 B2-018). Regrip said which trait it does not have, and that clashed with its own first option (A11 B2-033) | If I delete this sentence, does play change? | C |
| 10 | **Against a decision, or not logged** | 8 | Cinder Stride overturned S30, S32 and S33 with no line in any record (L3:33). See part 3 | What did Lucas last decide about this card, this mechanic, this number? | C |
| 11 | **Too similar**: one button twice | 1 +5 | The Scoundrel's two Hallmarks had the same dice and damage; one now deals Vigor, the other adds Resolve (SC:67). Sundering Blow is Vicious Swing with conditions (L6:42) | Set beside its sibling and the Basic Attack: when would I pick each? | C, R |
| 12 | **Duration**: none, or one that ends before it matters | 3 +3 | Feed the Pyre's Daunted (EoT) ended on the same turn; now 1 round (RB:396). Cripple's Slowed 1 had none, a boss lockdown; now 1 round (TB:462) | Has each lasting effect a duration, and is there a turn on which it bites? | S, C |
| 13 | **Flavor or name doesn't fit** | 0 +5 | Searing Cut, a burning blade, dealt no Fire; now it does (RB:403). Evil Eye was another game's name; now Hexing Stare (RB:440) | Does the damage type, the dice and the effect show what the Flavor says? Is the name free? | C |
| 14 | **Side effect of a rule change** | 4 | The new Low wall rule let creatures step over Rime Barrier; its Surge cost was dropped (L4:42, RB:80) | Which cards use the rule I am changing? Have I reread each? | S (list), C |
| 15 | **A trap**: a Talent that forbids what anyone could do, or a bonus in disguise | 0 +4 | Field Surgeon's Eye and Steady Hands, two first drafts; both refused (SK:134) | Could anyone do this already? Does the card make that feel forbidden? | C |
| 16 | **Too complex** to run | 0 +4 | Hit and Run: removed (RB:904). Coven's Due made the table watch every enemy roll; now only Saves (L7:57, RB:78) | How many things must the table remember, and until when? | C, P |
| 17 | **Trigger comes too often, or never** | 0 +4 | Rebuke answered too many moves; now within 2 squares (RB:719). Take the Opening was not offered in two fights running; now a Tier 3 counts too (`playtests/playtest-29.md:36`, RB:720) | In how many rounds of a normal fight does it fire? | R, P |
| 18 | **Form**: abbreviations, word order | 3 | "4 Line" and "LoE" where the book writes "Line 4" and Line of Effect (A12 C1-025) | Is every term written as the Glossary writes it? | S |
| 19 | **A roll that feels bad**: no floor | 0 +2 | Burning Ground's 1d8! rolled 1 on a 2 AP spell (`playtests/playtest-23.md:52`). Smite spent on a Tier 1 (`playtests/playtest-6.md:79`) | What is the worst roll, and is it bearable for this cost and Frequency? | R, P |
| 20 | **Wrong job for the class** | 0 +2 | Paladin ideas that spent Rally Points on allies; held to one card (PA:54) | Is this what the class is for, or another class's job? | C |

**What the table shows.**
- Ambiguity is about a third of all counted findings (61 of 173), and about half of both audits' (40 of 81). The careful pass for words is the one that pays most.
- The Ruler sees types 2, 5, 11, 17 and 19. It can't see the most frequent one, and it was itself wrong when a card was misread (part 3).
- **What a script could check from the card files [Claude's proposal]:** every bracketed word is in the Glossary; every condition has a duration; Tier 3's text differs from Tier 2's; 1[D] on a Tier where the weapon has no die; a Reaction has its Trigger or Interrupt and Target lines; "LoE", "4 Line"; a name used twice; one card in two files with different text; the list of cards that use a changed term.
- Not every hit is a mistake: Slowed by a Zone has no duration on purpose, and Lucas has left some cards with equal Tiers. A script should warn.

## 2. Lucas's words

Exact, typos kept. "[...]" marks a cut.

**Boring**
- "when I was playtesting, Double Shot was quite boring. We need to be careful with this class." (AR:61)
- "Merge seems to be in the lame/boring category, because this makes it so you would also do that since it adds a condition." (`magic-design.md:127`)
- "B falls into the lameness of 'just a bonus'" (`magic-design.md:150`), on magic helping a Check.
- "Improving basic actions doesnt make an interesting class" (RB:391), on the Fighter before the Weaponmaster.
- "just 1 damage difference between t2 and t3 doesnt look appealing." (PI:117)
- "Tier 3 should get something, otherwise we have the problem of T3 feeling underwhelming." (AR:831)
- "nothing is worse than having an ability not triggering at the highest possible result" (SC:67)
- "Arrow Storm: I think this isnt on the same level as one more arrow. Either a passive or something more thematic would fit" (AR:640)

**Annoying, disruptive, too much to handle**
- "I want to discard the Reactions; in play, they felt more disrupting than cool." and "Stopping someone else's turn was the most disrupting part, and the most disrupting were the ones that allowed to move as part of it." (RB:903)
- "I think overwatch will be an every round thing, as usually moving closer to the archer is the same as walking closer to allies, so it would be quite disruptive." (AR:318)
- "triggers too much and feels like a bad Reaction" (RB:719), on Rebuke.
- "I felt it was not only strong but disruptive." (RB:923), on Judge's damage reduction.
- "We don't want a Disruptive Stance (Pf2e) situation. I have run into this problem so many times, of people shutting down enemy bosses." (TF:243)
- "Lets remove this action; it is too complex and none of the pregens use it." (RB:904)
- "I feel like action bloat at level 1 is coming back with one from folk, one from armor." (RB:619)
- "summons are famous for being fun killers" (`magic-design.md:72`)
- "I feel you might be overusing Daunted" (`cards/orc-warrior-redesign.md:115`)

**Confusing**
- "Confusing. You make two attacks? If not, what is the point of this rank?" (TF:249)
- "That is a confusing to write in game." (SC:80)
- "Dont explain each action, they are already explained in their texts" (RB:432)

**Too strong**
- "I think this is a veeeeery strong ability, lets make it 2 or 3 AP." (SC:91), on Heckle.
- "Too strong. You stop all Reactions of a creature just by moving." (TF:248)
- "Cant tumble is too strong, add doomed instead" (`cards/armor-redesign.md:100`)
- "no tactical advantage not to use it [...] We need to change it" (RB:198), on Stone Blood; his later name for it is "fake passives" (`level2-review/README.md:33`).

**Too weak**
- "This trigger does almost nothing." and "way too weak." (TF:244)
- "By itself, it's too weak. Ignoring a single difficult terrain by creatures isn't a huge deal, especially if it only applies to Advance." (TF:247)
- "techniques require investment and such, they should be worth more" (PI:240)
- "I see no reason to actually use this mechanic, so more cards needs it or classes need to 'abuse' it more." (RB:62), on Bloodied and Strained.

**Too similar**
- "Both actions are good but too similar: same extra damage dice, same damage." (SC:67)
- "both are too similar, but at the same time, it might be good to keep them like this. What you think, variance or similarity?" (AR:263). So likeness is a question to put to him, not always a fault.
- "Isnt fire bolt and heartfire too similar?" (`cards/sorcerer-redesign.md:43`)

**A Talent that is a trap**
- "a huge trap: this talent makes it feel like you cant do this normally if you don't have it. 2e complaints about this is huge" and "a bonus in a disguise, no go" (SK:134)
- "I don't want to fall into the trap of skill feats from 2e, or skill tax from 1e and 3.5, or competing talents like edges from Swade" (TD:11)

**Fun, and praise**
- "Really really cool... This is the type of thing that was missing, roleplay focused abilities that aren't strong by themselves, but in the right situation, it is thematic, cinematic and cool." (PA:517)
- "Unique, cool sounding, you can make arguments for out of combat uses." (`magic-design.md:84`), on what a spell should be.
- "doing a 'light explosion' could be cool, remember, effects can be rules bending, cool things etc." (PA:1319), and on the result: "Afterglow, it is supporting allies and have a cool effect" (PA:1321)
- "Terrain control is quite cool, and it will need love in talents, actions etc." (RB:824)
- "Scoundrel in my eyes is more like an annoying foe than a quick slip and attack, one that makes you agry, distracted." (SC:64)
- "Classes need new mechanics to feel unique" (SC:109)
- "Some actions can just have its own critical entry, to be unique." (AR:748)
- "we still want team work" (AR:534)
- "I really like the more exotic names and diverging from 99% of the systems." (SW:79)
- "Players really dislike broad categories, they want named items." (`cards/armor-redesign.md:139`)
- "quite fun and tirza showed her worthiness, maybe even a tad bit more than she should." (RB:276)

**The pattern [Claude's reading]:** he dislikes numbers alone, conditions handed out by habit, and anything that stops another player's turn. He likes a card with one picture in it, that bends a rule or changes the ground, and that helps an ally.

## 3. Mistakes of process

1. **A decision overturned with no record** (8 counted). Cinder Stride (L3:33), Bear the Blow and the Lingering prices (L3:41, L3:37), the counterspell (L5:34), and a Skill Talent and martial Surge at level 2 (L6:87, L7:28). Some changes were good and Lucas kept them (RB:69 to RB:98), but he had to answer each again. Look up the card's name and its mechanic in its record, RB and `magic-design.md` before the edit; log it in the same commit.
2. **Argued from today's roster.** "again you are taking into consideration only the current enemies and playtest, dont. This should take a higher priorty since it keeps happening" (SC:85). On a Talent: "Aren't you basing talents too much on the current characters, instead of making them broad for anyone?" (SK:188). It is now the first rule of CLAUDE.md.
3. **Nothing priced, and every lesson a ceiling.** Nine Talents failed together; the review gives five causes (TD:266 to TD:271): no prices, no floors, discounts stacked (rare trigger, Tier 3, Minor enemies only), compared with the wrong thing, too many at once. Lucas: "I am noticing we are running in a problem here, on how to balance." (TB:480)
4. **A wrong baseline.** The Scoundrel's record had the Dagger's Basic Attack at 6.1; it is 7.5 (`cards/scoundrel-price-check.md:60`). The second check found that the first had missed Charge. A fixes table for the picks treated Linked Actions as Doomed until Lucas said they aren't (PI:429). Several of the Ruler's own prices were wrong or out of date and were corrected on 2026-12-31 (RB:27).
5. **A claim of a Ruler pass that wasn't one.** A commit said its numbers came from it; the Ruler backed it only in part (L5:40).
6. **Fixed, then not checked again.** The second pass of Talents ended "Not re-audited after these fixes" (TB:450); the next audit found that faults in Grab and Reckless Blow had come back (TB:463, TB:468).
7. **A rule changed without rereading what uses it** (type 14). After the 2026-11-25 answers went in, a list of about 30 texts that still said the old thing had to be made (`audit-2026-11-25/consequences.md`).
8. **Claude's draft taken for a decision.** "why we changing cheap distraction again?" (RB:58): the change was Claude's. Prepare was in the book with no record that Lucas asked for it (L8:90).
9. **The answer misread.** "So Claude's reading above was wrong" (`cards/bows-redesign.md:132`). Restate a short answer as the rule it makes, and mark it as a reading.
10. **The checklist existed and wasn't used.** Fourteen traps for Skill Talents were on file; the first four drafts weren't run through them, and Lucas called them "the big traps right there" (SK:134). The next drafts were.
11. **Tests changed to accept a failure:** t260, and t297 that checks nothing (L9:79, L9:80).
12. **Habits written as limits.** "I feel you are doing too much 'by default', it really shouldn't have so many constraints." (`bestiary-design.md:504`). A checklist is open to the same fault: a "no" below means "say why", unless the line cites a rule.
13. **Reversals within days.** Last Gasp went from Reaction to Feature and back in one day (RB:418, RB:419); the 1 AP attacks' dice were set, then three cards shared one line again (RB:55, RB:59). The siblings weren't laid side by side first.

## 4. Draft checklist (28 questions)

In the order a maker meets them. The number in brackets is the type in part 1; "P" is a line of part 3. A "no" is fixed or explained.

**Before writing**
1. Have I read what Lucas last decided on this card, this mechanic and these numbers? [10, P1]
2. Can I say in one sentence what it is for, and is that this class's, creature's or item's job? [20]
3. Would it still be right with every creature and class the game will have? [P2]
4. Is it something a character can't already do with a Basic Action, a Check or good sense? [15]
5. Beside its siblings and the Basic Attack, is there a clear moment to pick each one? [11]

**The idea**

6. Does it do something besides damage, a flat bonus or the usual condition? (Basic attacks may be plain.) [2, part 2]
7. Does the Flavor show what is done, and do the damage type, dice and effect match it? [13]
8. Is the name free in this game and not another game's signature? [13]

**The words, read aloud, slowly**

9. Does every sentence say who: which creature, whose turn, ally or enemy, you or the target? [1]
10. Does every effect say when: before or after the roll, on which Tiers, how often, for each creature or in all? [1]
11. Has every lasting effect a duration in EoT or rounds (or a reason for none), and a turn on which it matters? [12]
12. Is every rules word and trait in the Glossary, and used with that meaning? [6, 18]
13. Does a walk through the rules, step by step, work: target, path, where everyone ends? [6]
14. Does a rule exist for everything the card makes or asks for, its failed case included? [8]
15. If I delete each sentence in turn, does play change each time? [9]

**Each part earns its place**

16. Does each Tier do something the one below doesn't, and is a Tier 1 that does nothing meant? [3, 19]
17. Does each conditional line, stretch and Version still change something on the best roll? [3]
18. Is each Version, stretch or pick one that someone would choose, and not every time? [3, 5]
19. Is there always something to choose or target at the level and Momentum where it is gained? [3]

**The numbers**

20. Is it priced with the Ruler, which has read this exact text, against today's Basic Attack? [2, P4, P5]
21. Is it worth more than the other uses of the same AP, without going past its band? [2, 5]
22. If it waits for a trigger, have I priced how often that comes, and is it neither every round nor almost never? [17]
23. Is it still fair on a boss, repeated every round, used on yourself or an ally, and outside a fight? [5]
24. Does it leave other people's turns mostly alone, and take a turn away from nobody for free? [5, 17]
25. Can the table run it with at most one thing to remember? [16]

**Before it goes in**

26. Have I searched for every other text that says this (chapter, class table, sibling, Foundry, a second file), and do they agree? [4, 7]
27. If a rule changed, have I reread every card that uses it? [14, P7]
28. After the last fix, has someone who didn't write it read the card again, and are the change and my assumptions logged? [10, P6, P8]

**Who can answer:** a script helps with 11, 12, 16, 26 and 27; the Ruler with 17, 18 and 20 to 23; a reader with the rest. Play alone settles 24 and 25, and whether it is fun.

**For Lucas:** may question 6 stand as a question for every card? It turns his dislikes into a test, and he never put it as a rule.

## 5. Not read

- In the audits: A12's rulings, options and verdicts beyond a look, and A11's applied lists.
- The book's chapters, `archive/`, the mockups, and the card files themselves: a case is cited as its record describes it, and "now" means what the record says was done.
- The class, weapon, Talent and creature records and the playtests were searched for Lucas's words and for corrections, not read whole. The earliest magic passes were only searched.
