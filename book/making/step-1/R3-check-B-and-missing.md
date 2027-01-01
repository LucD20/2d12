# R3. The source check of report B, and what all seven reports miss

Checked 2027-01-01 on main. Paths: `src/` = `book/rules-src/`, `log` = `book/rules-backlog.md`, `struct` = `book/cards/card-structure.md`, `charter` = `book/class-charter.md`, `s0/` = `book/cards/stage0/`, `RD` = `book/reactions-design.md`. Report ids are written "B-X3", "A-C1", "C-3" (C's third contradiction), "E-C4".

## Part 1. Report B against its sources

### 1a. The 19 contradictions

Counts: **settled 9, restated 5, real for Lucas 3, not a contradiction 2.**

| Id | Verdict | Why |
|---|---|---|
| X1 Talent category printed | **restated** | T20 (Lucas, 2026-12-19, log:486-488) is later than struct:121 and wins: a Talent has a category. But the book's card prints none: `cards/README.md:20` says `category` is "data, never printed", and `build_rules.py` never reads it; the chapter heading carries it. Only src/05-characters.md:61 says "written on its card". One small question is left (Q1) |
| X2 A Reaction about "the target" | **restated** | Both forms are Lucas's. "Targets the triggering creature, no Distance: the Interrupt says it" is his own convention (`cards/paladin-redesign.md:977`; log:1230, 2026-11-06), and the Reactions drafted with him on 2026-11-27 use it (RD:269-428). src/02-turns.md:145 is narrower than his practice. Blood for Blood mixes the two: Target "The triggering creature", Trigger "The target deals..." (Q2) |
| X3 A Tier that does nothing | **real, for Lucas** (small) | Leaving it out is approved: "Keep the sentence" (2026-12-16, log:567). Nothing picks between that, "No effect." (12 cards by B's count, 17 lines in the Basic Actions) and "0." (Footwork Lure, Rime Strike twice, Ricochet). Merged with A-C2 and A-C3 (Q3) |
| X4 "On a Tier 2" | **settled** | The book's form (src/02-turns.md:290); six cards slip. No decision needed |
| X5 The side of a lasting area | **not a contradiction** | src/03-movement.md:596: an area "affects every creature in it unless the Action says otherwise". Charter rule 14 says where to name a side when there is one (in the sentence, not on the Target line; `cards/archer-redesign.md:894`). Fault Line's terrain is for everyone, allies too. No side named means everyone |
| X6 "Advance up to N" | **real, for Lucas** (minor) | src/03-movement.md:46 against the book's own Setup line, src/02-turns.md:223 ("You Advance up to 5 squares"). Only Cleave Through and Press the Advantage write it in s0, and Shove among the Basic Actions. A convention, not a rule question |
| X7 Zenith refused by the check | **settled** | src/02-turns.md:338, 366; `release-check.mjs:19` has five frequencies. The book wins (2026-12-28, log:726) |
| X8 Hammer Then Beak | **settled** | Confirmed, `s0/gear.json` "Up to two creatures". Lucas, 2026-12-26, log:188 |
| X9 "it" for a creature | **settled** | Confirmed on Swing and a Miss ("it still takes the damage") and src/09-glossary.md:43. Lucas, 2026-12-26, log:161-165 |
| X10 "3 Guard" | **settled** | The form is "Guard 6" (src/04-health.md:131); the other cards write "gain Guard 3". "ignores 3 Guard" (04-health.md:145) is another construction and is right |
| X11 Special about the roll, placed last | **settled** | Confirmed on Drawing Light and Boss Punch. Lucas, 2026-11-17, struct:158 |
| X12 Tempest Strike's Effect above its Modes | **settled** | Confirmed. The card-level field `after` exists for it (`book/cards.py:119`, "the lines below the blocks") |
| X13 Fault Line's Tiers twice | **settled** | Confirmed. Lucas, 2026-12-02, struct:129 |
| X14 "Until the end of your turn" | **restated** | EoT is the end of the turn of the **affected** creature (src/02-turns.md:438). Feint's Critical puts the effect on the target until **your** turn ends, and Lean adds "or until you leave your square": neither can be EoT. Only Light Step and Take Aim (which writes both) could shorten. Not a banned phrase |
| X15 An Action inside a Special | **real, for Lucas** | Confirmed on Living Stone and Judge. No decision says a card each; Judge's shape was written his way, and the 0R pass lists it as a real choice (log:199). (Q4) |
| X16 Class trait on class-page spells | **settled** | B sent it to Lucas; he answered on 2026-12-19: "Crooked Step has Witch trait, it is just a spell so it shouldnt have it" (log:440). A grid spell (category Spell) carries no class trait; the class's own cards do (Hexing Stare, Heartfire, Blood Bloom: Features or Hallmarks, all [Innate]). src/07-traits.md:32 ("Every Action a class gives you") needs "of its own" |
| X17 Flavors off the rule | **not a contradiction** | B54 is for new cards; old ones change when redone (CLAUDE.md: corrections apply going forward) |
| X18 Bold inside card text | **restated** | B calls it clear. Its source (`cards/card-look.md:205`) is about the book's running text and was "decided by research only" (src/README.md:26). No rule covers bold in a card. A convention to approve |
| X19 "(Chapter 3, ...)" in a card | **restated** | B51's source (log:432) is about class pages. No rule asks for a `[[link]]` on a card. A convention to approve |

### 1b. Current rules: the wrong or imprecise ones (about 30 checked)

- **B19** drops half of charter rule 7: a Tier 3 adds something "beyond the weapon's own Tier 3 damage (a rider, one more [W])". One more [W] counts, so "not only more damage" is wrong. Fix: "more than the weapon's own Tier 3 number: a rider or one more [W]".
- **B40** is too short. The book also has **"until" an event** (src/02-turns.md:403: "Hindered until they use a Move Action"), **"your next Action"** with its own deadline (:407), "this turn" (src/01-roll.md:324) and the pair "until it makes a Strike (EoT)" (Lucas, 2026-11-27, RD:348). What is dead is only "until your next turn" and "save ends".
- **B37** states the narrow sentence as the rule (see X2).
- **B4** is right for the book's print; add X1's verdict.
- **B15**: add the default (see X5).
- **B48**: "1, rarely 2, never +1 per X" is from src/README.md:25 and is about unnamed **bonuses** (exception: "+1 per Stage"), not from the 2026-12-14 decision. Add src/README.md:60: a Boon has a name only when the card writes it, "never deduced".
- **B51** cites a decision about class pages. The card half stands on Lucas's "doubling down a rule makes people thing this rule isnt true overall" (2026-11-27, RD:479).
- **The script list** must drop "until the end of your turn" from its sure results (X14) and move "bold in a sentence" out of the clear faults (X18).

### 1c. "Replaced" rows

R1 to R4, R6, R8 and R9 are real. R7 is real as a decision, but three class pages explain cards again since 2026-12-30 (A-C4): B should have listed that as a contradiction.

### 1d. Questions for Lucas from report B

- **Q1 (X1).** Should a Talent's card show "Combat Talent" on its face? (a) No: the chapter heading and Foundry show it, and the book's sentence becomes "every Talent has a category". (b) Yes, on Talents only. **Recommend (a):** nothing is printed today and no card has been misread; it keeps "category off the face" as one rule. Depends on it: one builder change and one sentence.
- **Q2 (X2, E-C4, E-C5).** May a Reaction be written two ways: "Target: One ally" with a moment about "the target" when you choose whom it is for, and "Target: The triggering creature" when the moment picks the creature? And none at all when it only changes squares (Kindling)? **Recommend yes to both:** it is what he approved, and src/01-roll.md:259 already lets a ground-only Action go without a Target. Depends on it: every new Reaction, and fixes to Blood for Blood and Shield the Faithful.
- **Q3 (X3, A-C2, A-C3).** How is a Tier that does nothing written? (a) Left out on a Strike, "No effect." on a Save or a card with no damage, never "0.". (b) Always written. **Recommend (a).** The larger half is A's: may a new 1 AP Talent have an empty Tier 1 and a Tier 3 equal to its Tier 2? **Recommend no for new ones** (his own words: "Tier 3 should get something").
- **Q4 (X15).** When a Feature also gives an Action or a Reaction, is that a card of its own? **Recommend yes** for anything with a cost, a Frequency and a Trigger: the table and Foundry find it. Depends on it: Living Stone, Judge, and how every "door" Feature is written (with A-C8).
- **Conventions to approve in one pass, not one by one:** X6, X14, X18, X19 and B's U1 to U11.

## Part 2. What nobody caught

### 2a. Four test cards (a test of the rules, not proposals for the game)

Drafted from the reports alone. Each numbered line is a moment with no rule, two rules, an undefined word or no price.

**Test 1: a 2 AP Round Action, a martial class's Hallmark Action**
> **Shoulder Through** · Round · 2 AP · *You drive your shoulder in behind the blow and walk your foe backward.* · [Arms, Melee, Strike, Weapon, (class)] · Distance: Weapon · Target: One creature · Attack: Arms vs. Armor Defense · Tier 1: [V] [Mod]. · Tier 2: [V] 1[W] + [Mod]; Pushed 1. · Tier 3: [V] 1[W] + 1[D] + [Mod]; Pushed 2. · Strained: Hindered (1 round).

1. **Which traits?** No report lists the traits and what each brings (2b, item 1). I guessed.
2. **How much damage?** Two rules and neither fits: C23 (at most 150% of the 1 AP Version; there is none) and C24 (110 to 135% of two Basic Attacks; Techniques only). C's own table shows live cards at 133% of one. C-8 asked; it is the first wall every maker hits.
3. **How many [W] and [D] may a class card write?** F22 says a Technique writes 1[W]; nothing for a class card. No report gives the weapon rows, so an average can't become "1[W] + 1[D]" without the Ruler.
4. **What is a Push worth on a creature?** C52: 1½ then 1 a square, a guess, in the wrong currency (C-2).
5. **The Strained line:** its size has no price (C57) and the rule is pulling two ways (C-9).
6. **How big may a class's whole level 1 be?** No budget (A-G1, C-3).

**Test 2: a Reaction, the same class's Hallmark Reaction**
> **Turn the Blade** · Round · 1R · *You knock the blow off its line as it comes in.* · [(class)] · Target: One ally · Interrupt: An enemy uses a [Melee, Strike] Action against the target, within your Reach. · Effect: That Action takes 2 Banes.

1. **Turn or Round?** Both defined (E60); nothing says how to choose.
2. **Distance:** Lucas's convention is none ("the Interrupt says it"); Shield Wall and the spells differ. No report says.
3. **Which traits** when there is no roll (E's gap), and whether a class Reaction needs [Focus] or the like.
4. **Do the 2 Banes take a name?** Pressure fits ("an effect that hinders you"), and then a second Pressure Bane does nothing. No report carries the names' meanings (2b, item 2).
5. **Is it worth 1 AP?** 2 Banes keep 2.6 off a Standard's Round Action (C48). The yardstick is 6 to 9 (E56, Claude's). At one for one it is far too weak; at 2½ it is right (C-1). **The price can't be known until Lucas picks the rate.**
6. **A damage cut or not?** Lucas turned Shield of Faith away from reducing damage (2b, item 7); no report says so, and I nearly wrote "takes half".

**Test 3: a Circle 1 spell** (the task said "rank 1"; D3 forbids the word)
> **Undertow** · Water 1 • Alteration 1 · Round · 2 AP · *A current rises from nowhere and drags them off their feet toward you.* · [Power, Save, Spell] · Distance: 6 sq. · Target: One creature · Save: Body · Tier 1: [V] 1d8! Co; Pulled 2 and Hindered (1 round). · Tier 2: [V] 1d6! Co; Pulled 1. · Tier 3: [V] 1d4! Co. · Overcast: Carry. +1 Surge: Pulled 1 more on Tiers 1 and 2.

1. **At-will or Round, 1 or 2 AP?** No rule says how a spell gets its Frequency and cost.
2. **How much damage?** No band for a spell (C's gap). D54's "90% of a weapon user's round 1" is a class measure.
3. **What Distance?** D9 covers three-band spells; one number has no usual value.
4. **[Focus] or not?** No test (D-G13).
5. **Does "one main thing and one rider" bind a spell?** A5 says Action and Reaction; D16 says the charter doesn't bind magic; A5 isn't from the charter. Two readings. My Tier 1 has two riders.
6. **Must the target's Tier 3 still do something?** A13 is written for an attack roll.
7. **Which stretches to list, and what 1 Surge buys** (D-G1, D-G4). I listed Carry with no price.
8. **Pulled and Steadiness:** no report covers Forced Movement at all.

**Test 4: a level 2 Combat Talent**
> **Hook the Ankle** · Combat Talent (Melee) · Round · 1 AP · *You catch their heel with the back of your weapon as you pass.* · [Arms, Melee, Strike, Weapon] · Distance: Weapon · Target: One creature · Attack: Arms vs. Armor Defense · Tier 1: [V] 1d4!. · Tier 2: [V] 1[W] + [Mod]; Slowed 1 (1 round). · Tier 3: [V] 1[W] + [Mod]; Slowed 1 (1 round), and your next [Move] Action this turn doesn't trigger their Reactions.

1. **Is the Talent the Action, or a Passive that gives it?** A-C8, open.
2. **What must it be worth?** "+6 points where a Basic Attack is 25" is in a dead unit; C reads it as +24% of a Basic Attack. Over what? C46 says a Round Strike replaces a **Doomed** Basic Attack (7.0 with a Longsword), which gives about 9.7; live 1 AP Round cards sit at 0.96 of a first Basic Attack. Two readings, 30% apart.
3. **Slowed 1 on a creature:** 3 (C51) or 2.2 to 17.9 (C53). Is "Slowed 1 (1 round)" on a Round card a lock on a boss (A10)? No number says when it is.
4. **A caster can't use it.** A47 says no Talent is written for one class, yet an [Arms, Weapon] Strike serves martials. The answer in the live cards is [Split] (Rime Strike, Tempest Strike). No report mentions it (2b, item 3).
5. **Overlap:** A48 forbids doing what a class card does; no list of what each class's cards do exists.
6. **Should it cost Surge?** Allowed (A59); its worth is disputed (C-10).

**What the test shows.** Wording held. Numbers failed on all four cards at the same places: no band outside Techniques, conditions priced in the wrong currency, the rate for damage kept off, Surge. The frame failed first: nobody gathered the traits.

### 2b. Rules in the sources and in no report

1. **The traits and what each brings** (src/07-traits.md, 32 headings). [Weapon]: needs a weapon, its Distance is the weapon's Range; without [Melee] or [Ranged] it takes the weapon's. [Handle]: needs a free hand. [Ranged]: Doomed while Engaged. [Visual], [Auditory]: can't affect one who can't see or hear you. [Unsighted], [Unfailing], [Subtle], [Move], [Fear], [Nonlethal], [Chain]. Every card starts here.
2. **The six kinds of roll** (src/01-roll.md:95-111): Check, Save, Arms, Power, **Signature** (the higher Modifier; src/05-characters.md:103), Attribute Action. An effect on Actions names a trait ("1 Boon on [Weapon] Actions"); one on an Attribute says Check, Save or Rolls. **Action DC** = 11 + the Modifier used, for Break Free and the like (:136).
3. **[Split]** (src/07-traits.md:106): Weapon mode or Power mode, chosen at each use. The way a Talent attack serves every class.
4. **The names of Boons, Banes and bonuses** and when to use each: Field, Environment, Pressure, Support, Item (src/01-roll.md:57-70). A name is written, "never deduced" (src/README.md:60); Support is "any effect that helps you, when the card says so" (Lucas, 2026-12-27, log R1-018).
5. **Stacking** (src/02-turns.md:311-334): the same effect never stacks, the highest value applies; different effects add; "+1 Defense" raises every Defense; Guard keeps the higher value; two Pushes from one Action, only the highest (log C1-010); an effect is **negative** by what it says (:295).
6. **Guard is not to be handed out freely.** Lucas, 2026-12-30: "i like the guard changes" (log:92): Bear the Blow became a reduction and Iron Grit a Boon, because Guard doesn't stack and sources cancel.
7. **A Reaction's payload.** Lucas, 2026-11-27: "Is reducing damage like this really the way forward? [...] wont Paladin feel the necessity to always reduce it?", then "Lets make it more broad, and less strong. Could be turn, not about reducing damage." (RD:187, 201). And "Easier to understand, easier to trigger, straighforward." (RD:328). An Interrupt on a move gives "Hindered at most": "Immobilized technically disrupts movement" (RD:412).
8. **A [Strike] made as a Reaction on your own turn counts toward that turn's repeats; on another's turn it doesn't** (Lucas: "It does if its on the same turn", RD:571).
9. **The [Basic] trait: decided 2026-12-01, not written** (log:844-845, still "- [ ]"). A class, a folk, a Talent or a creature can give new [Basic] Actions; a Power Basic attack is [Basic, Power, Strike]. A33 and A28 need it.
10. **Which Attribute a Save uses** (src/05-characters.md:18-25): Body what the body endures, Instinct what you get out of the way of, Mind what attacks thoughts and nerve, Appeal what works on who you are. A15 and C9 say "the Defense the fiction hits" without the table.
11. **Escalation also rises once an encounter on a Critical** (src/02-turns.md:462), and Momentum (0 to 4) starts a fight at up to 5. C33 has neither; a card that reads Escalation must be priced from 1 to 6 in round 1.
12. **A roll against a willing creature is Favored; a Save you want to fail is Doomed** (src/02-turns.md:237). An Action is "against" every creature it targets, an ally too (:382; log R2-016). Needed by any card that rolls on an ally.
13. **Several Targets** (src/01-roll.md:220-238): one roll, damage rolled once a Tier, a rule about "the target" asked of each. **A Critical is always optional** (:49). A rider happens even at 0 damage (B26 has this one).
14. **An armor's Boons and Banes carry no Item name.** Lucas, 2026-12-27, audit X1-006: "lets leave armor without item name." src/02-turns.md:334 still lists "an armor's passive" as Item, and F41 follows it. A new contradiction, for the item guide.
15. **A class's role sets its costs.** Lucas: "the paladins Hallmark 'strike' actions should be 2 AP by default, so it doesnt become a Striker" (`cards/paladin-redesign.md:196`). And "we need fire bolt to exist, it is one of the most classic spells" (`cards/sorcerer-redesign.md:44`): classics are wanted at Circle 1 too.
16. **Anchors in `level2-review/README.md`:** Prone "about 7" on a creature (4, and 3 for lost movement); a Talent Reaction level with a class one (Opportunity Attack 9.7, Take the Opening 9.4), kept by Lucas: "Leave them as is."
17. **The Stage table** (src/05-characters.md:66-79): Modifiers +1 at Stage 1, +1 to both at Stage 3, never above +4; Defense points +1 and +2. C says only that Stages change numbers.

### 2c. The reports against each other

1. **Skill Talents "come at odd levels"** is current in F69 and replaced in A-R16 (a class can add one; three classes do at level 2). A is right.
2. **Charter rule 9 (Criticals)** is a replaced row in B-R2 and a current guide in C18. Both halves are true: every Basic attack writes one; "a few" holds for other cards. C18's "one die size" is about damage only: live Criticals also give Pushed 2 or Prone.
3. **"No second Version that is only bigger"** is current in F22; A6, B30 and C23 give the 2026-12-02 form (a little bigger is allowed). F22 is the old form.
4. **The free Reaction.** A8: a 0R with no reason to wait is a fake passive, give it a cost. E59: use 0R when AP is no real price or the moment is rare. F-C2: folk features that answer a moment should happen by themselves. Three rules for one case (Q below).
5. **"Every card with an R cost has a Target"** (A, charter table, rule 16) against E-C5: Kindling has none. E is right (`s0/bestiary.json`).
6. **"A martial class offers two Hallmark Reactions"** (E52) against A-C9 and src/05-characters.md:39 ("Some classes"). The Weaponmaster offers none.
7. **"No Power Basic attack" for every caster** (D52) against A29: that is the Sorcerer's decision (S15); the Kineticist's Elemental Blast is one in all but name.
8. **G's checklist question 11** asks for a duration "in EoT or rounds", the rule B-R1 and A-R4 call replaced.
9. **Versions of the game.** D read main at v0.1.80. E and F also cite `origin/pack-premades`, not merged (Spellcraft, Either Hand, Mastery 10 at level 2, v0.1.84). On main, Spellcraft is still an open idea (log:104). The guides must pick: main only, with a note.

### 2d. The same question in several reports, merged

| # | The question | Ids |
|---|---|---|
| 1 | What is damage kept off worth against damage dealt, and so what must a Reaction, Guard or a Bane be worth? | C-1, C56, E56, E's gap (a Reaction that isn't damage), test 2 |
| 2 | Conditions are priced for a PC as the victim. What are they worth on a creature? | C-2, C51 to C54, E42, tests 1 and 4 |
| 3 | What band does a card take when it isn't a Technique (2 AP Round, spell, Hallmark, Encounter, Talent)? | C-8, C's gaps 1 to 3, A61, C38, A-C7, D-G9, all four tests |
| 4 | What is a class's power target, and how is a whole class measured? | C-3, A-G5, A22, D54, A-G1, A-G3 |
| 5 | What is 1 Surge worth, and when does a card print it? | C-10, A-G8, D-G1, D-G2, D-G12 |
| 6 | Bloodied and Strained lines: does the "other pool" rule bind spells, are the five live breaks exceptions, and how strong is a line? | A-C1, D-C5, C-9, C57 (waits on the Grit trial, log:62-67) |
| 7 | Empty Tier 1, Tier 3 equal to Tier 2, and how to write a Tier that does nothing | A-C2, A-C3, B-X3 |
| 8 | A Reaction's Target wording, and a Reaction with no Target | B-X2, E-C4, E-C5, A's charter table |
| 9 | When is 0R or 0 AP right? | A8, A-C11, E59, E76, F-C2, log:199 |
| 10 | How often may a trigger fire, and who measures it? | E-C9, E-C11, E61, G type 17, C's gap on situations |
| 11 | What Draining costs (F lists it both as replaced, R7, and as open, C10) | D-C2, F-C10, F-R7 |
| 12 | May anyone argue from Chapter 14's numbers? "One time in five" | C-4, E-C1 (both clear); C-5, E42 |
| 13 | Class pages that explain cards again | A-C4, B51, B-R7 |
| 14 | A Talent as a door or as the Action; an Action typed into a Feature | A-C8, B-X15, B-U11, B-G4, A-C13, A-G9 |
| 15 | Something that happens on another's turn without being a Reaction | B-G7, E76, E's gap (the wolf's Feature) |
| 16 | Words with no rule: "hit", Charmed, Control, Confusion, Poison | B-G6, D-G8 |
| 17 | What a script should check | B's part 4, G's part 1 and checklist, X7 |

Rows 1 to 5 block every guide that sets a price. Rows 7, 8, 9 and 14 block the Reaction and Talent guides.

### 2e. The folder

The plan holds, with these changes.

- **Missing: `frame`** (or the first half of `action`): choosing the roll, the Defense, the traits, the name of a Boon, and what stacks. It is 2b's items 1 to 5 and 10 to 13, which no gatherer owned. A map of Chapters 1, 2 and 7: it links, it doesn't restate.
- **Missing: `file-and-foundry`:** the JSON fields (B58 to B61, B-G1, still with no full list), the Effects gate, the ratings, the build steps (F72 to F84). A maker needs it last, for every kind of card.
- **Missing: the process** (A63 to A72, G's part 3): it belongs in the README.
- **Split `item`:** weapon and Technique (rich: F1 to F25), armor and shield (F26 to F39). **Magic items can't be written:** no rule in the book, no format, no price (F-G1).
- **Split `talent`:** Combat Talent (tight, priced) and Skill Talent (loose on purpose, traps instead of prices: F59 to F71). One file would blur the two standards. The **folk feature** (F48 to F58) is a small third guide, or a section here.
- **`spell`:** two parts in one file, combat and out-of-combat (D39 to D48); they share only the bar.
- **`class`:** writable for levels 1 and 2 only. Nothing above exists (A-G11), so no Art, Zenith, upgrade or Apex section yet. It should also hold the Feature, the hook and the Power Basic attack, which have no guide in the plan.
- **`creature`:** Chapter 14 already teaches it step by step with the Wolf, so the guide is a page of pointers; the Boss can't be written (E1).
- **`3-numbers` can't be finished:** it can give the method (the Ruler's three turns, average first, the dice limits) and the anchors, marked as anchors. Its bands wait for rows 1 to 5 of 2d.
- **From memory** (the GM-voice note, 2026-12-03): Lucas asked that a step-by-step guide in the book explain each step, then show it done on one running example. If these guides follow it, each takes one card through every step.

**Order to write:** (1) `2-wording`, the most settled and where a third of all past mistakes were, with its lint script. (2) `frame`. (3) `4-checklist`, from G's draft, cut to what cites a rule. (4) `1-principles` and the README. (5) `action`, then `reaction`, which need Q2 and rows 8 and 9. (6) `creature`, then weapon and armor. (7) `talent` and `spell`. (8) `class`. (9) `file-and-foundry`. (10) `3-numbers`: method and anchors now, bands after Lucas answers.

## Not read

- Report B's U1 to U11, R10, B56 and B57: not checked.
- `log` before 2026-12-15 by search only; lines 204 to 560 by headings. The class records: only Lucas's quoted lines in four of them.
- Reports A and C to G were read whole; their sources were not checked (two other reviewers do that).
- Nothing was built or run, except two scans of the card files.
