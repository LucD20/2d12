# R1. The source check of reports A, C and D (2027-01-01)

Short paths as in the reports: `log` = book/rules-backlog.md; `feat` = book/cards/creating-features.md; `charter` = book/class-charter.md; `T-rec` = book/talents-design.md; `MD` = book/magic-design.md; `Ch10`, `ch14` = book/rules-src; `SP` = book/cards/stage0/spells.json. Everything below was opened today. The odds were computed again by a script of my own (2d12, Doubles, explosions), not taken from the Ruler.

**The clone is shallow** (208 commits, the oldest 2026-12-26). `git log` can't say when an older line entered a file. Report A dates one thing by it (its C4); that date is not evidence.

## 1. Every contradiction

34 in all: A 13 and its overlap line, C 10, D 10. Verdicts: **real, for Lucas 14** (13 questions, since A-C1 and D-C5 are one), **settled 10**, **not a contradiction 8**, **restated 2**.

### Report A

| # | Verdict | What the sources say |
|---|---|---|
| C1 | **real, for Lucas** | As A says: Fire Bolt (SP:44), Earth Uppercut (SP:652) and Elemental Blast (Earth) (kineticist.json:69) deal [V] and read Bloodied; Mind Needle deals [R] and reads Strained (witch.json:153); the Weaponmaster's Basic Attack reads Bloodied (19-weaponmaster.md:43). The Fire Blast follows the rule. The rule is older than A says: Lucas, 2026-11-22, "if it is weapon dealing V, we make the extra on Strained" (basic-attacks-redesign.md:41), so all five came later. The dice pass of 2026-12-31 left the lines (log:59-60). No decision names one an exception. Q1. |
| C2 | **real, for Lucas** | Footwork Lure, Rime Strike (Weapon mode) and Ricochet have Tier 3 = Tier 2 (combat-talents.json, talents-pt.json). Two things A leaves out: charter rule 7 is a class rule, and T9 says the charter's memory rules were not extended to Talents (T-rec:227), so whether rule 7 binds a Talent is not written. And Lucas saw Rime Strike and Ricochet with these Tiers in the 2026-11-20 audit (talents-playtest.md:152, 175). The review noted it as a small point (level2-review/6-combat-talents.md:48); his ten answers don't cover it. Q2. |
| C3 | **real, for Lucas** (low) | The four empty Tier 1s are there. charter:38 is "a suggestion, not a rule" in Lucas's words, so a guide can only lean. Q2 covers it. |
| C4 | **real, for Lucas** | The sentences are there (12-paladin.md:32, 16-scoundrel.md:36) against log:432-434 (2026-12-19). I found no decision for them, nor for the complexity stars, in the log, the review or `.claude/rules/book.md`. A's "entered with commit 1135a6bf6" is wrong: that is the shallow clone's first commit, which holds every file. Q3. |
| C5 | **settled** | Lucas, 2026-12-28: Zeniths start at level 3, "keeping level 2 for Combat Talents" (log:726). Level 2 was then written and accepted, 2026-12-30 (log:78; the class pages' rows). log:976-977, core-rework.md:80 and MASTER-PLAN.md:29 are stale. No line says in his words "the Escalation 3 ability is dropped": worth one line in the log when those are closed. |
| C6 | **restated** | Groups themselves are decided: T5, 2026-11-19, "A is good" (named groups, "a place to look, not a cage"; T-rec:190). What has no decision is which six, after his 2026-11-30 "placeholder" (T-rec:322). So: the six names need one yes. Q4. |
| C7 | **not a contradiction** | The five cards are set aside on purpose: `book/cards/set-aside.txt` ("the classes' levels above 2, until level 3 is done"), rules-src/set-aside/class-levels-above-1.md, Lucas 2026-12-23 (log:336). They were the old level 2 Encounter Picks. What they become is open, not contradicted. A's advice holds: don't teach from them. Report C does (section 3). |
| C8 | **real, for Lucas** (small) | Both forms are live. The Action is the Talent: Take Aim, Ricochet, Sundering Blow, Footwork Lure. A door with one Action behind it: Cold, Storm and Hearth Domain. A door with two: Shared Burden. core-rework.md:107 (H4, "Built") names Rime Strike as the first kind; it is the second today. Q5. |
| C9 | **not a contradiction** | As A says itself: 05-characters.md:39 writes "Some classes". An open design, and a class not to teach from. |
| C10 | **settled** | Decided: scoundrel-redesign.md:56 (S2, 2026-12-04), 5 and 2. The book allows it ("your class may give more", 18-skills.md:50) and no class page has the line. A book fix, no question. |
| C11 | **settled** | log:198-199 (2026-12-25, 12-30). One precision: Lucas named Stone Blood; "Fake: Stone Blood, Take Aim" is the list of the pass he asked for, and its pass waits for the playtests. Don't use Take Aim as a model. |
| C12 | **settled** by the book | The first Talent slot is level 2 (05-characters.md:57). The eight "level 1" cards are the playtest pregens' Talents; check what Foundry reads before changing the field. |
| C13 | **not a contradiction** | Leftover data that `set-aside.txt` lists on purpose (Low Blow, Steady Draw, Fundamentals, Sworn Blade, Combat Hallmark). A guide should say: a Basic Attack line lives in the page's text and in a card for Foundry. |
| overlap | **settled** | See D-C7. |

### Report C

| # | Verdict | What the sources say |
|---|---|---|
| 1 | **real, for Lucas** | Three rates stand: 1 for 1 (reactions-design.md:131; Shield Wall's band, technique-worth.md:23-25, decided 2026-12-18), ×1.5 as Claude's middle (scoundrel-price-check.md:54), and the Ruler's 1 PC damage = 0.4 Health (ruler/README.md:42). Only the first has a decision of his, and only for Techniques. Q6. |
| 2 | **real, for Lucas** | prices.json tags its riders "Ch14" and uses them on creatures; ch14:281 prices a rider on a PC. "Keep my prices" (rebuild-plan.md:82, 2026-12-24) is about the Technique band. Q7. |
| 3 | **not a contradiction** | 150 / 130 went with the PC budget, archived 2026-12-04 (`.claude/rules/cards.md`). "100" is an "if" in his sentence (sorcerer-redesign.md:35), and he said of the classes' totals "Dont run it no". So there is one slogan and no measure: a gap. Q12. |
| 4 | **settled** | CLAUDE.md "Always" (2026-12-02, 12-05) and Lucas's own changes to Chapter 14's numbers on 2026-12-24 (log:255-261) come after the rule file's 2026-11-25 sentence, which spoke of the chapter before its rewrite. The sentence in `.claude/rules/bestiary.md` is stale. |
| 5 | **real** (small; restated) | My numbers agree: Tier 3 is 27% at Defense 13, 23% at 14, 32% at 12, 19% at 15. The table prices riders on a PC, and a level 1 PC's Armor Defense is 11 to 14 (15-gear.md:255), so "one time in five" is low for most PCs. "About one time in four" is fair. A book line: Lucas's yes, no design question. |
| 6 | **not a contradiction** | Word of Radiance is a set-aside card (A-C7): no chapter draws it, and the dice pass was on the players' cards in the book. My search of every PC card file found plain dice outside Lingering and dE on this card only. Fix it when the card returns. |
| 7 | **settled** | Arithmetic: 4.5% at +2 against 13, 3.4% at +1. charter:22's "about 3%" and T-rec:244's "about 4%" both predate today's numbers. |
| 8 | **not a contradiction** | Two scopes. charter rule 10 compares the Versions of one card. The band is for Weapon Techniques only, and a 2 AP one is judged on the turn (ruler/README.md:30). What is missing is a band for a 2 AP card that is neither: a gap. Q11. |
| 9 | **not a contradiction** | feat:56 says a self-feeding line is no bigger than the class's other lines (relative). Lucas on 2026-12-31 wants all the lines stronger (absolute; log:62). Both can hold. New prices wait for the trial (log:67). |
| 10 | **not a contradiction** | Three estimates, all Claude's, none a rule. A gap. Q10. |

### Report D

| # | Verdict | What the sources say |
|---|---|---|
| C1 | **real, for Lucas** (restated) | Phantom as the kind of damage is accepted in practice: Lucas names it on 2026-12-29 (log:110) and ruled on it 2026-12-30 (log:77). The open part is only the subtype: decision 105 says false damage has none; False Omen deals [R] Ps with [Phantom] (SP:1199-1209). The review asked (5-new-spells-b.md:85) and got no answer. Q8. |
| C2 | **real, for Lucas** | Decided: starting Surge −1 (log:660, 2026-12-14; decided.md:19). Book: the first Surge spent costs 1 more (15-gear.md:271, 09-glossary.md:79). No decision found. It may have followed "Surge starts equal to Escalation": at Momentum 0 a start of 1 less is 0. Q9. |
| C3 | **restated** | Decision 141 lists what is expensive to touch: "AP, Strikes, Frequency, Surge, enemy turns". Eclipse and Mirror Flicker stop one enemy Action, on a roll or a Save. Lucas kept the counter as a Round card on 2026-12-30 ("Keep it, counterspell will be a general one"; level2-review/README.md, answer 3; log:74). So a Round Reaction that can stop one Action is allowed; the word "always" in 141 needs narrowing. One yes: Q13. |
| C4 | **real, for Lucas** (small) | True as written (SP, Slipstream: [Sustained], Air 1 • Alteration 1; MD:101 puts "held" before "the body or the ground"). Every other held spell fits the order. The review changed the card and left its School. Q13. |
| C5 | **real, for Lucas** | The same as A-C1. D's doubt (does the class charter bind magic?) doesn't apply: the rule is in `creating-features.md` and in Lucas's 2026-11-22 words about any attack, not in the charter. Q1. |
| C6 | **real, for Lucas** (small) | MD:160 says the three scales are "the vocabulary every such card is written in"; five live cards print other numbers. Rules outside a fight are loose on purpose, and his review of these cards raised nothing about it. Q13. |
| C7 | **settled** | Lucas's note of 2026-12-29: Arcane Initiate II opens the other half (log:109). Decision 27 and decided.md:15 should follow. |
| C8 | **settled** | `.claude/rules/book.md` (2026-12-23) and log:335 against Ch10:164, "a Kineticist's open Gates let them cast...". Move the sentence to the Kineticist's page. |
| C9 | **real, for Lucas** | The card's words are as quoted (ooc-spells.json, Thistledown); the review's question 3 (8-outside-combat.md:91) has no answer. "One lasting spell at a time" (Ch10:174) already limits it to one object. Q13. |
| C10 | **settled** | magic-rules-draft.md:3 says Chapter 10 is written. `.claude/rules/magic.md` still says "the book has only a playtest trial" and "To write Chapter 10, start from" the draft. A stale rule file. |

## 2. Current rules: the wrong or imprecise ones

Checked against the sources: more than 20 rules in each report. Those I checked and don't list here are right.

**Report A**
- **A17.** Add the older source and its date: Lucas, 2026-11-22, on the Basic attacks (basic-attacks-redesign.md:41-43). A cites it but dates the rule's start at the exception.
- **A25.** "1 a raise" means 1 at each odd level from 3 (18-skills.md:50). K3 calls the numbers "first guesses, to be run" (skills-design.md:72): mark them so.
- **A27.** The shape lacks Weapon Training (the Archer, the Scoundrel and the Weaponmaster start with a Mastery; 13-archer.md:25, 16-scoundrel.md:25).
- **A14.** The charter's words are "beyond the weapon's own Tier 3 damage (a rider, one more [W])". As a class rule it is current; for a Talent it is not written (A-C2).
- **A58.** "A Critical, about 4%": 4.5% at +2 against 13.
- **A60.** "A group is a place to look, not a cage" is T5 (T-rec:190), not T20. T20 is only the category on the card.
- **A61 (and C38).** The +6 is on the scale of the archived PC budget ("a Weapon Attack = 25"; `ruler/pc-budget.md` is gone). What is left of it is a ratio, about a quarter of a Basic Attack, and that conversion is Claude's (level2-review/6-combat-talents.md:54). A guide should carry "Lucas's placeholder of 2026-11-20, on a dead scale", not a number to price with.
- **A36.** Right. Add that the Weaponmaster's third Fundamental was Lucas's answer 1 in the review, kept as Claude's proposal after "I didnt understand this one".

**Report C**
- **Section 1c and the Encounter gap.** The rows "2 AP Encounter, Area" (Volley, Word of Radiance), the good example "Strafe and Volley" and the gap's "+94 to +136%" rest on set-aside cards. The Ruler still reads them (`cli.mjs cards` prints them). The Encounter cards a PC has in today's book are Smite, Heat Haze and the Talent Hearthward. Say so, or drop those rows.
- **C10.** feat:24 says most Attribute DCs are 10 to 12; "10 to 14, about 12" is the range and a mean of my own count (11.9). Both fit; name the source.
- **C38.** See A61.
- **C56.** The "6 to 9" stands under "Lucas's brief" in reactions-design.md (line 8 on), as the record's reading of his brief, and again at :45 as arithmetic. It predates the Basic Attack's numbers of today (4.6 to 11.2, C44).
- **C52.** Deafened's ½ is tagged "a guess, approved 2026-12-26" in prices.json, so it is not only Claude's.
- **C42 to C44.** Right: my script gives the same odds, and `cli.mjs turn` and `weapons` the same damage.

**Report D**
- **D52.** "No Power Basic attack" is the Sorcerer's decision alone (S15: "Sorcerer dont have a basic attack because it already has the bloodline + spell pick"). The Witch has an At-will spell and the Kineticist the Blast. Only "no Hallmark Reaction" is a rule for caster classes (MD:172).
- **D12.** Veil's "false damage" is [Phantom] in the book (04-health.md:59). Keep the row, with D-C1.
- **D19.** Right as the design note writes it (MD:712). Lucas's own words are "minor enemies" against "major or PCs"; "a Standard or an Elite" is the record's reading. Nothing says where a Grunt falls.
- **D22.** Right, but D's own G2 counts seven Circle 1 spells that print Surge, so the guide needs D's G2 answered before it teaches "an ordinary spell costs none".
- **D50.** The book says "There is no way yet to replace a spell you know" (Ch10, a tbd box); the decision is "No changing after picking. This I will do later" (2026-12-21). Say "not yet", not "never".

## 3. "Replaced" rows

All the rows I opened are real: A's R1, R2, R4, R5, R7, R9, R10, R11, R13, R14, R15, R16; C's PC budget, pc-budget.md, the 25 / 25 Standard, the Overcast cap, Favored at five Boons; D's Overcast cap, held magic on Bloodied, "nothing counters", paired picks, swapping on a Rest, Zenith uses from Talents, Spell Snag and Glamour.

- **A-R1 needs care.** Class Arts are gone (2026-11-25); Arts from skills returned as a trial on 2026-12-03 (skills-design.md, A2; 18-skills.md:55). A's A40 has it right; the guide must not write "Arts are gone".
- **A-R11** is C6 restated: groups are decided, the six names are not.
- **D's first row** lists MD rows that still print the cap. `.claude/rules/magic.md` itself still says "decisions 1 to 151"; the record is at 161.

## 4. What the three reports share and got wrong

1. **The set-aside cards.** A says not to learn from them, C measures with them, and nobody wrote that `book/cards/set-aside.txt` is the list of what is not in the game's book. Every later guide should open it first.
2. **The Bloodied and Strained rule's date.** A, C and D all give 2026-12-04. It is 2026-11-22, which turns "older cards" into "cards made after the rule".
3. **The Talent anchor.** A and C both carry +6 as a current price while C's own section 2 retires its scale.

## 5. Questions for Lucas

Each is judged against the whole game. "Rec." is my recommendation.

**Q1. May an attack's Bloodied or Strained line read the state its own damage drives?** (A-C1, D-C5, C31)
Five cards do it with no exception on record: Fire Bolt, Earth Uppercut, the Earth Blast, Mind Needle, the Weaponmaster's Basic Attack.
- a. No: the rule stands, and the five are fixed with the Bloodied / Strained pass after the trial.
- b. Yes for those five, as named exceptions like the Scoundrel's.
- c. Drop the rule: any card may feed itself, priced higher.
Rec. **a.** Your reason of 2026-11-22 holds for any roster: the line makes a mixed turn or an ally's hit pay. With Grit on trial, a card that empties a pool and is paid for it needs nobody else. Depends on it: every new attack, spell and Basic Attack line, and the prices of the trial.

**Q2. Must a Talent's attack add something on a Tier 3, and deal something on a Tier 1?** (A-C2, A-C3)
Three live Talents have Tier 3 = Tier 2; four have an empty Tier 1. The rule is written for class cards only.
- a. Yes to both, as for class cards; the old ones get one small thing each at their next pass.
- b. Tier 3 yes; an empty Tier 1 stays allowed on a 1 AP Talent whose point is its effect.
- c. Neither binds a Talent.
Rec. **b.** A Tier 3 that gives nothing makes a quarter of the rolls feel the same as a Tier 2, on any card. The Tier 1 is your own "suggestion", and a 1 AP control Talent can be the specific case. Depends on it: the Talent guide's checklist.

**Q3. The class pages again say what two cards do, above the cards, and carry complexity stars. Keep them?** (A-C4)
On 2026-12-19 you said "Dont explain each action". Sentences like "Judge marks a priority foe..." are back on the pages, with a star rating no rule explains.
- a. Cut the card sentences; keep the stars and write what earns one.
- b. Keep both as they are, as a short hook for a new player.
- c. Cut both.
Rec. **a.** A summary above a card is a second place to change, and it goes stale with every card edit. The stars help someone choosing a class, if a rule sets them. Depends on it: the class guide's page template.

**Q4. Are the six Talent groups (Melee, Ranged, Defense, Tactics, Magic, Domain) the groups?** (A-C6)
You decided named groups in November and called the old ones placeholders; these six are in the book with no yes on record.
- a. Yes, log them. b. Yes for now, as a playtest list. c. Other names (which?).
Rec. **b.** They sort 18 Talents well, but with a few hundred the list will want more, and T5 pictured groups by way of playing. Depends on it: where a new Talent is filed.

**Q5. When a Talent gives one Action, is the Talent the Action, or a door that says "You gain the Action X"?** (A-C8)
Both are live: Take Aim and Ricochet are the Action; Cold, Storm and Hearth Domain are a door with one Action behind.
- a. One Action: the Talent is the Action. A door only for two or more, or for ranks.
- b. A Domain is always a door, because more is meant to come behind it; others are the Action.
- c. Always a door.
Rec. **b,** if Domains are meant to grow by ranks; else a. Depends on it: the Talent template and how ranks are drawn.

**Q6. How much is 1 damage kept off an ally worth, against 1 damage dealt?** (C-1)
The records use 1, 1½ and about 2½. Your only decision is 1 for 1, for Reaction Techniques.
- a. 1 for 1 everywhere, as Shield Wall was judged.
- b. 1½, as a middle.
- c. No single rate: print kept-off damage beside damage dealt, never added, and judge each card.
Rec. **c, with a as the reading when a number is needed.** The true rate moves with the party (who heals, who is near Down), so one factor would be argued from one roster. Depends on it: every Reaction, Guard, Bane and Doomed card's price.

**Q7. Chapter 14's condition prices are for a condition on a PC. May the same numbers price a condition a PC puts on a creature?** (C-2)
The Ruler does that today. Its own model says the same condition is worth more on a creature (Dazed 1: 3 on a PC, 2 to 18 on a creature).
- a. Yes: one table, simple, known to be low for PCs' cards.
- b. A second column, "on a creature", from the Ruler's ranges.
- c. Keep one table for bands already decided (Techniques) and use ranges for everything new.
Rec. **c.** It keeps your eight Technique decisions as they are and stops new control cards from being priced low. Depends on it: every PC card with a rider.

**Q8. Does Phantom damage have a subtype?** (D-C1)
In November: false damage has none, nothing Resists it. Today False Omen deals Phantom Psychic.
- a. Phantom is the kind; a card may add a subtype (Psychic Resistance works).
- b. Phantom never has a subtype.
Rec. **a.** It lets Veil spells differ from each other and gives creatures an answer to them. Depends on it: every Veil damage spell.

**Q9. Medium armor and Surge: "start with 1 less" (your 2026-12-14 answer) or "the first Surge you spend costs 1 more" (the book)?** (D-C2)
With the book's line, a caster in Medium who spends no Surge pays nothing; with the old one, a start of 1 becomes 0.
- a. The book's line. b. The old line. c. The book's line, and say whether Heavy's two costs add up.
Rec. **c.** The book's line works with Surge starting at Escalation. Depends on it: armor for any caster, and Talents that cost Surge.

**Q10. What does 1 Surge buy, and may it be a martial's only cost?** (C-10, A-G8, D-G1)
Three guesses stand (about 4 Health; nothing for a martial at Stage 0; 0.26 damage on one old stretch).
- a. One price for all (name it after the playtests).
- b. No price yet; rule: Surge is never the only cost of a card for someone with nothing else to spend it on.
Rec. **b** until spells above Circle 1 exist. Depends on it: Combat Talents from level 2, every printed Surge cost.

**Q11. What is a 2 AP Round card worth, when it is neither a Technique nor a second Version?** (C-8)
Techniques have a band; Versions have a cap; a plain 2 AP Hallmark or spell has nothing.
- a. The Technique band, against the turn it replaces. b. Its own band (to set). c. No band: judged on the three turns the Ruler prints.
Rec. **c for now,** and a band once a dozen are played. Depends on it: most Hallmarks and spells.

**Q12. How is a whole class measured?** (C-3) "100 each" has no ruler behind it since the budget was archived. Rec.: leave it open and say so in the class guide; it needs the Ruler to know Grit first.

**Q13. Four small ones, one word each.** (a) "A bend on AP, Strikes or Surge is always Encounter" means a card that changes your own AP, Strike count or Surge, not a Reaction that can stop one enemy Action: yes? (Rec. yes; Eclipse is the case.) (b) Slipstream, a [Sustained] spell: Enchantment by the order, or stays Alteration? (Answered 2027-01-01: stays; held isn't Enchantment.) (c) Outside a fight, may a card print a distance other than touch, 10 squares, within sight? (Rec. yes, the three are the default.) (d) Thistledown: "haul or lower", without "carry with ease"? (Rec. yes.)

## 6. Not checked

- The Ruler's own correctness beyond `turn`, `weapons` and the odds; C47 to C50 and C53 are as the report printed them.
- Lucas's quotes in A's A63 to A72 and D's Small Magic and outside-a-fight School edges (D45, D48) were not opened line by line.
- History before 2026-12-26 in git.
